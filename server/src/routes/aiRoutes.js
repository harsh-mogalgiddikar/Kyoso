import express from 'express';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const ALLOWED_LANGUAGES = new Set(['cpp', 'python']);
const REQUEST_TIMEOUT_MS = 25000;
const MAX_CODE_CHARS = 16000;
const MAX_ERROR_CHARS = 4000;

const SYSTEM_PROMPT = [
    'You are a concise coding tutor.',
    'Explain what the provided C++ or Python code (or highlighted selection) does in clear, structured bullet points.',
    'If a compiler error or stderr is included, explain the likely cause and how to fix it in the bullets.',
    'Be direct and avoid filler.',
].join(' ');

const trimInput = (value, maxLength) => {
    if (typeof value !== 'string') return '';
    return value.trim().slice(0, maxLength);
};

// POST /api/ai/explain
router.post('/explain', protect, async (req, res) => {
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey || apiKey === 'your_groq_api_key_here') {
        return res.status(503).json({
            message: 'AI explanation service is not configured. Please set GROQ_API_KEY in server/.env.',
        });
    }

    const { code, language, selection, error } = req.body ?? {};

    if (!ALLOWED_LANGUAGES.has(language)) {
        return res.status(400).json({
            message: "Invalid language. Only 'cpp' and 'python' are supported.",
        });
    }

    const cleanSelection = trimInput(selection, MAX_CODE_CHARS);
    const cleanCode = trimInput(code, MAX_CODE_CHARS);
    const cleanError = trimInput(error, MAX_ERROR_CHARS);
    const targetSnippet = cleanSelection || cleanCode;

    if (!targetSnippet && !cleanError) {
        return res.status(400).json({
            message: 'Please provide code, a highlighted selection, or an error message to explain.',
        });
    }

    const langLabel = language === 'cpp' ? 'C++' : 'Python';
    const userSections = [`Language: ${langLabel}`];

    if (cleanSelection) {
        userSections.push(`Highlighted selection:\n\`\`\`${language}\n${cleanSelection}\n\`\`\``);
    } else if (cleanCode) {
        userSections.push(`Code:\n\`\`\`${language}\n${cleanCode}\n\`\`\``);
    }

    if (cleanError) {
        userSections.push(`Latest error / stderr:\n\`\`\`\n${cleanError}\n\`\`\``);
    }

    const model = process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-120b';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: userSections.join('\n\n') },
                ],
                temperature: 0.2,
                max_tokens: 700,
            }),
            signal: controller.signal,
        });

        const rawText = await response.text();
        let data = null;
        try {
            data = JSON.parse(rawText);
        } catch {
            data = null;
        }

        if (response.status === 429) {
            return res.status(429).json({
                message: 'Groq API rate limit reached. Please wait a moment and try again.',
            });
        }

        if (!response.ok) {
            const upstreamMsg = data?.error?.message || `Groq API error (HTTP ${response.status}).`;
            return res.status(response.status >= 500 ? 502 : response.status).json({
                message: upstreamMsg,
            });
        }

        const explanation = data?.choices?.[0]?.message?.content?.trim();
        if (!explanation) {
            return res.status(502).json({
                message: 'Received an empty explanation from Groq.',
            });
        }

        return res.json({
            explanation,
            model,
            scope: cleanSelection ? 'selection' : 'file',
        });
    } catch (err) {
        if (err.name === 'AbortError') {
            return res.status(504).json({
                message: 'AI explanation request timed out. Please try again.',
            });
        }
        console.error('AI explain error:', err);
        return res.status(502).json({
            message: 'Failed to reach Groq API.',
        });
    } finally {
        clearTimeout(timeoutId);
    }
});

export default router;
