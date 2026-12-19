import { useState, useRef, useEffect, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import socket from '../services/socket';
import { explainCode } from '../services/api';
import { Play, Square, Terminal, ChevronDown, ChevronUp, RotateCcw, Sparkles, X } from 'lucide-react';

const DEFAULT_CPP_CODE = `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, Kyōsō!" << endl;
    return 0;
}
`;

const DEFAULT_PYTHON_CODE = `def main():
    print("Hello, Kyōsō!")


if __name__ == "__main__":
    main()
`;

const WANDBOX_URL = 'https://wandbox.org/api/compile.json';
const WANDBOX_LIST_URL = 'https://wandbox.org/api/list.json';

const LANGUAGE_CONFIG = {
    cpp: {
        id: 'cpp',
        filename: 'main.cpp',
        label: 'C++',
        badgeColor: '#38bdf8',
        badgeBg: 'rgba(56,189,248,0.1)',
        badgeBorder: 'rgba(56,189,248,0.2)',
        monacoLang: 'cpp',
        compiler: 'gcc-head',
        fallbackPrefix: 'gcc-',
        compilerLabel: 'gcc-head',
        defaultCode: DEFAULT_CPP_CODE,
        readyMsg: 'System ready. Click "Run" to compile and execute your C++ code. //',
    },
    python: {
        id: 'python',
        filename: 'main.py',
        label: 'Python',
        badgeColor: '#facc15',
        badgeBg: 'rgba(250,204,21,0.1)',
        badgeBorder: 'rgba(250,204,21,0.2)',
        monacoLang: 'python',
        compiler: 'cpython-3.12.7',
        fallbackPrefix: 'cpython-3.',
        compilerLabel: 'cpython-3.12.7',
        defaultCode: DEFAULT_PYTHON_CODE,
        readyMsg: 'System ready. Click "Run" to execute your Python code. #',
    },
};

const LANGUAGES = ['cpp', 'python'];
const normalizeLanguage = (lang) => (lang === 'python' ? 'python' : 'cpp');

const CURSOR_COLORS = ['#f97316', '#06b6d4', '#ec4899', '#84cc16', '#eab308', '#8b5cf6'];
const getUserColor = (name) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return CURSOR_COLORS[Math.abs(hash) % CURSOR_COLORS.length];
};

const getInitialBuffers = (initialData) => {
    const legacyCpp =
        typeof initialData?.codeData === 'string' && initialData.codeData !== '// Start coding here...'
            ? initialData.codeData
            : '';

    return {
        cpp:
            typeof initialData?.codeBuffers?.cpp === 'string'
                ? initialData.codeBuffers.cpp
                : legacyCpp || DEFAULT_CPP_CODE,
        python:
            typeof initialData?.codeBuffers?.python === 'string'
                ? initialData.codeBuffers.python
                : DEFAULT_PYTHON_CODE,
    };
};

const isCompilerMismatchError = (resOk, status, data, rawText) => {
    if (resOk && data && (data.program_output !== undefined || data.compiler_error || data.program_error !== undefined)) {
        return false;
    }
    const text = `${rawText || ''} ${data?.error || ''} ${data?.compiler_message || ''}`.toLowerCase();
    return (
        status === 400 ||
        status === 404 ||
        text.includes('compiler') ||
        text.includes('unknown') ||
        text.includes('not found') ||
        text.includes('invalid')
    );
};

const hasCatatonitError = (data, rawText) => {
    const text = `${data?.program_error || ''} ${data?.compiler_error || ''} ${data?.program_output || ''} ${data?.error || ''} ${rawText || ''}`.toLowerCase();
    return text.includes('catatonit');
};

const parseCompilerVersion = (name) => {
    const match = name.match(/(\d+)\.(\d+)(?:\.(\d+))?/);
    if (!match) return [0, 0, 0];
    return [Number(match[1]), Number(match[2]), Number(match[3] || 0)];
};

const compareVersionsDesc = (a, b) => {
    const va = parseCompilerVersion(a);
    const vb = parseCompilerVersion(b);
    for (let i = 0; i < 3; i++) {
        if (vb[i] !== va[i]) return vb[i] - va[i];
    }
    return b.localeCompare(a);
};

const MAX_WANDBOX_ATTEMPTS = 5;

const extractLatestError = (outputText) => {
    if (typeof outputText !== 'string' || !outputText.trim()) return '';
    if (outputText.includes('⚠️ Stderr:')) {
        return outputText.split('⚠️ Stderr:').slice(1).join('⚠️ Stderr:').trim();
    }
    if (outputText.includes('❌ Compilation Error:')) {
        return outputText.split('❌ Compilation Error:').slice(1).join('❌ Compilation Error:').trim();
    }
    if (outputText.includes('❌ Execution error') || outputText.includes('❌ Unexpected response')) {
        return outputText.trim();
    }
    return '';
};

const isAbortError = (err) =>
    err?.name === 'AbortError' || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED';

const CodeEditor = ({ roomId, userName, initialData }) => {
    const [activeLang, setActiveLang] = useState('cpp');
    const [buffers, setBuffers] = useState(() => getInitialBuffers(initialData));
    const [outputs, setOutputs] = useState({ cpp: '', python: '' });
    const [runningByLang, setRunningByLang] = useState({ cpp: false, python: false });
    const [stdinByLang, setStdinByLang] = useState({ cpp: '', python: '' });
    const [showOutput, setShowOutput] = useState(true);
    const [showExplain, setShowExplain] = useState(false);
    const [explanations, setExplanations] = useState({ cpp: '', python: '' });
    const [explainErrors, setExplainErrors] = useState({ cpp: '', python: '' });
    const [explainMeta, setExplainMeta] = useState({ cpp: null, python: null });
    const [explainingByLang, setExplainingByLang] = useState({ cpp: false, python: false });
    const [typingByLang, setTypingByLang] = useState({ cpp: null, python: null });
    const [compilerByLang, setCompilerByLang] = useState({
        cpp: LANGUAGE_CONFIG.cpp.compiler,
        python: LANGUAGE_CONFIG.python.compiler,
    });

    const activeLangRef = useRef(activeLang);
    const buffersRef = useRef(buffers);
    const outputsRef = useRef(outputs);
    const isRemoteUpdate = useRef(false);
    const emitTimersRef = useRef({ cpp: 0, python: 0 });
    const cursorEmitTimer = useRef(0);
    const editorRef = useRef(null);
    const monacoRef = useRef(null);
    const typingTimeoutsRef = useRef({ cpp: null, python: null });
    const remoteCursorsRef = useRef({ cpp: {}, python: {} });
    const decorationsByLangRef = useRef({ cpp: [], python: [] });
    const abortControllersRef = useRef({ cpp: null, python: null });
    const explainAbortControllersRef = useRef({ cpp: null, python: null });
    const wandboxCompilersRef = useRef(null);

    useEffect(() => {
        activeLangRef.current = activeLang;
    }, [activeLang]);

    useEffect(() => {
        buffersRef.current = buffers;
    }, [buffers]);

    useEffect(() => {
        outputsRef.current = outputs;
    }, [outputs]);

    // Cancel any in-flight execution/explanation requests and typing timers on unmount
    useEffect(() => {
        return () => {
            LANGUAGES.forEach((lang) => {
                if (abortControllersRef.current[lang]) {
                    abortControllersRef.current[lang].abort();
                    abortControllersRef.current[lang] = null;
                }
                if (explainAbortControllersRef.current[lang]) {
                    explainAbortControllersRef.current[lang].abort();
                    explainAbortControllersRef.current[lang] = null;
                }
                if (typingTimeoutsRef.current[lang]) {
                    clearTimeout(typingTimeoutsRef.current[lang]);
                }
            });
        };
    }, []);

    // Render remote cursor decorations for a specific language's active Monaco model
    const renderRemoteCursors = useCallback((lang) => {
        const editor = editorRef.current;
        const monaco = monacoRef.current;
        if (!editor || !monaco || lang !== activeLangRef.current) return;

        const cursorsForLang = remoteCursorsRef.current[lang] || {};
        const newDecorations = [];

        Object.entries(cursorsForLang).forEach(([name, pos]) => {
            const color = getUserColor(name);
            const className = `remote-cursor-${name.replace(/\s/g, '-')}`;

            if (!document.getElementById(`cursor-style-${className}`)) {
                const style = document.createElement('style');
                style.id = `cursor-style-${className}`;
                style.textContent = `
                    .${className} {
                        background: ${color}30;
                        border-left: 2px solid ${color};
                    }
                `;
                document.head.appendChild(style);
            }

            newDecorations.push({
                range: new monaco.Range(pos.line, pos.col, pos.line, pos.col + 1),
                options: {
                    className,
                    stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
                },
            });
        });

        decorationsByLangRef.current[lang] = editor.deltaDecorations(
            decorationsByLangRef.current[lang] || [],
            newDecorations
        );
    }, []);

    // Re-apply remote cursors when switching tabs
    useEffect(() => {
        renderRemoteCursors(activeLang);
    }, [activeLang, renderRemoteCursors]);

    // Store editor reference
    const handleEditorMount = (editor, monaco) => {
        editorRef.current = editor;
        monacoRef.current = monaco;

        editor.onDidChangeCursorPosition((e) => {
            const now = Date.now();
            if (now - cursorEmitTimer.current < 80) return;
            cursorEmitTimer.current = now;
            socket.emit('cursor-change', {
                roomId,
                language: activeLangRef.current,
                userName,
                line: e.position.lineNumber,
                col: e.position.column,
            });
        });

        renderRemoteCursors(activeLangRef.current);
    };

    // Sync code changes for a specific language (throttled independently per tab)
    const emitCode = useCallback((lang, newCode) => {
        const now = Date.now();
        if (now - emitTimersRef.current[lang] < 100) return;
        emitTimersRef.current[lang] = now;
        socket.emit('code-change', { roomId, language: lang, code: newCode, userName });
    }, [roomId, userName]);

    // Handle local code change for the currently active tab only
    const handleCodeChange = (value) => {
        const nextCode = value ?? '';
        const lang = activeLangRef.current;

        setBuffers((prev) => {
            if (prev[lang] === nextCode) return prev;
            return { ...prev, [lang]: nextCode };
        });

        if (!isRemoteUpdate.current) {
            emitCode(lang, nextCode);
        }
    };

    // Receive room buffers, remote edits, outputs, and cursors
    useEffect(() => {
        if (!socket) return;

        const buffersHandler = (data) => {
            setBuffers((prev) => {
                const next = { ...prev };
                if (typeof data?.cpp === 'string') {
                    next.cpp = data.cpp;
                } else if (typeof data?.codeData === 'string' && data.codeData !== '// Start coding here...') {
                    next.cpp = data.codeData;
                }
                if (typeof data?.python === 'string') {
                    next.python = data.python;
                }
                return next;
            });
        };

        const codeHandler = (data) => {
            const lang = normalizeLanguage(data?.language);
            const nextCode = typeof data?.code === 'string' ? data.code : '';

            if (lang === activeLangRef.current && editorRef.current) {
                isRemoteUpdate.current = true;
                const model = editorRef.current.getModel();
                if (model && model.getValue() !== nextCode) {
                    model.setValue(nextCode);
                }
                isRemoteUpdate.current = false;
            }

            setBuffers((prev) => ({ ...prev, [lang]: nextCode }));

            if (data?.userName) {
                setTypingByLang((prev) => ({ ...prev, [lang]: data.userName }));
                clearTimeout(typingTimeoutsRef.current[lang]);
                typingTimeoutsRef.current[lang] = setTimeout(() => {
                    setTypingByLang((prev) => ({ ...prev, [lang]: null }));
                }, 2000);
            }
        };

        const outputHandler = (data) => {
            const lang = normalizeLanguage(data?.language);
            setOutputs((prev) => ({ ...prev, [lang]: data.output ?? '' }));
            setRunningByLang((prev) => ({ ...prev, [lang]: Boolean(data.running) }));
            if (lang === activeLangRef.current) {
                setShowOutput(true);
            }
        };

        const cursorHandler = (data) => {
            if (!data?.userName || data.userName === userName) return;
            const lang = normalizeLanguage(data.language);
            remoteCursorsRef.current[lang] = {
                ...remoteCursorsRef.current[lang],
                [data.userName]: { line: data.line, col: data.col },
            };
            if (lang === activeLangRef.current) {
                renderRemoteCursors(lang);
            }
        };

        socket.on('code-buffers', buffersHandler);
        socket.on('code-change', codeHandler);
        socket.on('code-output', outputHandler);
        socket.on('cursor-change', cursorHandler);

        return () => {
            socket.off('code-buffers', buffersHandler);
            socket.off('code-change', codeHandler);
            socket.off('code-output', outputHandler);
            socket.off('cursor-change', cursorHandler);
        };
    }, [userName, renderRemoteCursors]);

    // Fetch Wandbox compiler list once and return ordered fallback candidates
    const resolveFallbackCandidates = async (lang, triedCompilers, signal) => {
        const cfg = LANGUAGE_CONFIG[lang];
        if (!wandboxCompilersRef.current) {
            const listRes = await fetch(WANDBOX_LIST_URL, { signal });
            if (!listRes.ok) return [];
            wandboxCompilersRef.current = await listRes.json();
        }

        const list = wandboxCompilersRef.current;
        if (!Array.isArray(list)) return [];

        const candidates = list
            .filter((item) => {
                const name = item?.name || '';
                if (!name || triedCompilers.has(name)) return false;
                if (lang === 'python') {
                    return name.startsWith('cpython-') || item?.language?.toLowerCase() === 'python';
                }
                return name.startsWith(cfg.fallbackPrefix) || item?.language?.toLowerCase() === 'c++';
            })
            .map((item) => item.name);

        if (lang === 'python') {
            // Prefer stable versioned cpython-3.* (newest first), then other non-head CPython, then head last
            const stableCpython3 = candidates
                .filter((name) => name.startsWith('cpython-3.') && !name.endsWith('-head'))
                .sort(compareVersionsDesc);
            const otherStablePython = candidates
                .filter((name) => !stableCpython3.includes(name) && !name.endsWith('-head'))
                .sort(compareVersionsDesc);
            const headPython = candidates
                .filter((name) => name.endsWith('-head'));
            return [...stableCpython3, ...otherStablePython, ...headPython];
        }

        const stableCpp = candidates
            .filter((name) => name.startsWith(cfg.fallbackPrefix) && !name.endsWith('-head'))
            .sort(compareVersionsDesc);
        const headCpp = candidates.filter((name) => name.endsWith('-head'));
        const otherCpp = candidates.filter((name) => !stableCpp.includes(name) && !headCpp.includes(name));
        return [...headCpp, ...stableCpp, ...otherCpp];
    };

    const callWandbox = async (compiler, codeToRun, stdin, signal) => {
        const res = await fetch(WANDBOX_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                code: codeToRun,
                compiler,
                options: '',
                stdin,
            }),
            signal,
        });

        const rawText = await res.text();
        let data = null;
        try {
            data = JSON.parse(rawText);
        } catch {
            data = null;
        }
        return { res, data, rawText };
    };

    // Run active tab's code via Wandbox API (with compiler fallback + AbortController)
    const handleRun = async () => {
        const runLang = activeLangRef.current;
        const cfg = LANGUAGE_CONFIG[runLang];
        const codeToRun = buffersRef.current[runLang] ?? '';
        const stdin = stdinByLang[runLang] ?? '';

        if (abortControllersRef.current[runLang]) {
            abortControllersRef.current[runLang].abort();
        }
        const controller = new AbortController();
        abortControllersRef.current[runLang] = controller;

        setRunningByLang((prev) => ({ ...prev, [runLang]: true }));
        setShowOutput(true);
        const runningMsg =
            runLang === 'cpp' ? '⏳ Compiling & running...\n' : '⏳ Running Python...\n';
        setOutputs((prev) => ({ ...prev, [runLang]: runningMsg }));
        socket.emit('code-output', { roomId, language: runLang, output: runningMsg, running: true });

        try {
            const triedCompilers = new Set();
            let compilerToUse = compilerByLang[runLang] || cfg.compiler;
            let res;
            let data;
            let rawText;

            for (let attempt = 0; attempt < MAX_WANDBOX_ATTEMPTS; attempt++) {
                triedCompilers.add(compilerToUse);
                ({ res, data, rawText } = await callWandbox(compilerToUse, codeToRun, stdin, controller.signal));

                const shouldRetry =
                    isCompilerMismatchError(res.ok, res.status, data, rawText) ||
                    hasCatatonitError(data, rawText);

                if (!shouldRetry) {
                    if (compilerByLang[runLang] !== compilerToUse) {
                        setCompilerByLang((prev) => ({ ...prev, [runLang]: compilerToUse }));
                    }
                    break;
                }

                const candidates = await resolveFallbackCandidates(runLang, triedCompilers, controller.signal);
                const nextCompiler = candidates[0];
                if (!nextCompiler) {
                    break;
                }
                compilerToUse = nextCompiler;
                setCompilerByLang((prev) => ({ ...prev, [runLang]: nextCompiler }));
            }

            let finalOutput;
            if (!res.ok && !data?.compiler_error && data?.program_output === undefined) {
                finalOutput = `❌ Execution error (HTTP ${res.status}): ${rawText || 'Unavailable compiler'}`;
            } else if (data?.compiler_error) {
                finalOutput = `❌ Compilation Error:\n${data.compiler_error}`;
            } else if (data?.program_output !== undefined || data?.program_error !== undefined) {
                let result = data.program_output || '';
                if (data.program_error) {
                    result += `${result ? '\n' : ''}⚠️ Stderr:\n${data.program_error}`;
                }
                if (data.status !== '0' && data.signal) {
                    result += `\n⏰ Signal: ${data.signal}`;
                }
                finalOutput = result || '(No output)';
            } else {
                finalOutput = `❌ Unexpected response${data?.error ? `: ${data.error}` : ''}`;
            }

            setOutputs((prev) => ({ ...prev, [runLang]: finalOutput }));
            socket.emit('code-output', { roomId, language: runLang, output: finalOutput, running: false });
        } catch (err) {
            if (err.name === 'AbortError') {
                return;
            }
            const errMsg = `❌ Network error: ${err.message}`;
            setOutputs((prev) => ({ ...prev, [runLang]: errMsg }));
            socket.emit('code-output', { roomId, language: runLang, output: errMsg, running: false });
        } finally {
            if (abortControllersRef.current[runLang] === controller) {
                abortControllersRef.current[runLang] = null;
                setRunningByLang((prev) => ({ ...prev, [runLang]: false }));
            }
        }
    };

    // Stop button cancels the active tab's in-flight Wandbox request
    const handleStop = () => {
        const stopLang = activeLangRef.current;
        if (abortControllersRef.current[stopLang]) {
            abortControllersRef.current[stopLang].abort();
            abortControllersRef.current[stopLang] = null;
        }
        const stoppedOutput = `${outputsRef.current[stopLang] || ''}\n🛑 Stopped`;
        setOutputs((prev) => ({ ...prev, [stopLang]: stoppedOutput }));
        setRunningByLang((prev) => ({ ...prev, [stopLang]: false }));
        socket.emit('code-output', { roomId, language: stopLang, output: stoppedOutput, running: false });
    };

    const abortExplainForLang = useCallback((lang) => {
        if (explainAbortControllersRef.current[lang]) {
            explainAbortControllersRef.current[lang].abort();
            explainAbortControllersRef.current[lang] = null;
        }
        setExplainingByLang((prev) => (prev[lang] ? { ...prev, [lang]: false } : prev));
    }, []);

    const handleTabSwitch = (nextLang) => {
        const currentLang = activeLangRef.current;
        if (nextLang !== currentLang) {
            abortExplainForLang(currentLang);
        }
        setActiveLang(nextLang);
    };

    // Explain selected code (or full active buffer) plus latest error via backend Groq route
    const handleExplain = async () => {
        const lang = activeLangRef.current;
        const editor = editorRef.current;
        const model = editor?.getModel?.();
        const selectionRange = editor?.getSelection?.();
        const rawSelection =
            selectionRange && !selectionRange.isEmpty() && model
                ? model.getValueInRange(selectionRange)
                : '';
        const selection = rawSelection.trim();
        const code = selection ? '' : (buffersRef.current[lang] ?? '');
        const error = extractLatestError(outputsRef.current[lang]);

        abortExplainForLang(lang);
        const controller = new AbortController();
        explainAbortControllersRef.current[lang] = controller;

        setShowExplain(true);
        setExplainingByLang((prev) => ({ ...prev, [lang]: true }));
        setExplainErrors((prev) => ({ ...prev, [lang]: '' }));
        setExplanations((prev) => ({ ...prev, [lang]: '' }));
        setExplainMeta((prev) => ({
            ...prev,
            [lang]: { scope: selection ? 'selection' : 'file', hasError: Boolean(error) },
        }));

        try {
            const data = await explainCode({ code, language: lang, selection, error }, controller.signal);
            setExplanations((prev) => ({ ...prev, [lang]: data?.explanation || '' }));
            setExplainMeta((prev) => ({
                ...prev,
                [lang]: {
                    scope: data?.scope || (selection ? 'selection' : 'file'),
                    model: data?.model,
                    hasError: Boolean(error),
                },
            }));
        } catch (err) {
            if (isAbortError(err)) {
                return;
            }
            const msg =
                err?.response?.data?.message ||
                err?.message ||
                'Failed to generate code explanation.';
            setExplainErrors((prev) => ({ ...prev, [lang]: msg }));
        } finally {
            if (explainAbortControllersRef.current[lang] === controller) {
                explainAbortControllersRef.current[lang] = null;
                setExplainingByLang((prev) => ({ ...prev, [lang]: false }));
            }
        }
    };

    const handleCancelExplain = () => {
        abortExplainForLang(activeLangRef.current);
    };

    // Reset only the active tab's buffer to its starter template
    const handleRefresh = () => {
        const lang = activeLangRef.current;
        const defaultCode = LANGUAGE_CONFIG[lang].defaultCode;

        setBuffers((prev) => ({ ...prev, [lang]: defaultCode }));
        setOutputs((prev) => ({ ...prev, [lang]: '' }));

        if (editorRef.current) {
            const model = editorRef.current.getModel();
            if (model) {
                isRemoteUpdate.current = true;
                model.setValue(defaultCode);
                isRemoteUpdate.current = false;
            }
        }

        socket.emit('code-change', { roomId, language: lang, code: defaultCode, userName });
    };

    const activeConfig = LANGUAGE_CONFIG[activeLang];
    const activeCode = buffers[activeLang];
    const activeOutput = outputs[activeLang];
    const isActiveRunning = runningByLang[activeLang];
    const activeStdin = stdinByLang[activeLang];
    const activeTypingUser = typingByLang[activeLang];
    const activeCompilerLabel = compilerByLang[activeLang] || activeConfig.compilerLabel;
    const activeExplanation = explanations[activeLang];
    const activeExplainError = explainErrors[activeLang];
    const activeExplainMeta = explainMeta[activeLang];
    const isActiveExplaining = explainingByLang[activeLang];
    const hasExplainContent = Boolean(activeExplanation || activeExplainError || isActiveExplaining);

    return (
        <div style={{
            width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
            backgroundColor: '#0c0c11', borderRadius: '16px', overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.06)',
            boxShadow: '0 12px 48px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)',
        }}>
            {/* Top bar — file tabs + compiler badge + run button */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px',
                padding: '8px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)',
                backgroundColor: 'rgba(255,255,255,0.02)',
                backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
                zIndex: 10,
            }}>
                {/* Tabs & language metadata */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '4px',
                        padding: '3px', borderRadius: '9px',
                        backgroundColor: 'rgba(0,0,0,0.28)',
                        border: '1px solid rgba(255,255,255,0.06)',
                    }}>
                        {LANGUAGES.map((lang) => {
                            const cfg = LANGUAGE_CONFIG[lang];
                            const isSelected = activeLang === lang;
                            const isLangRunning = runningByLang[lang];
                            return (
                                <button
                                    key={lang}
                                    type="button"
                                    onClick={() => handleTabSwitch(lang)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '6px',
                                        padding: '5px 12px', borderRadius: '6px', border: 'none',
                                        cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                                        transition: 'all 0.15s ease',
                                        backgroundColor: isSelected ? cfg.badgeBg : 'transparent',
                                        color: isSelected ? cfg.badgeColor : 'rgba(255,255,255,0.4)',
                                        boxShadow: isSelected ? `inset 0 0 0 1px ${cfg.badgeBorder}` : 'none',
                                    }}
                                >
                                    <span>{cfg.filename}</span>
                                    {isLangRunning && (
                                        <span style={{
                                            width: '6px', height: '6px', borderRadius: '50%',
                                            backgroundColor: '#10b981', animation: 'pulse 1s infinite',
                                        }} />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <span style={{
                        fontSize: '11px', color: 'rgba(255,255,255,0.35)',
                        fontFamily: 'system-ui, -apple-system, sans-serif', fontWeight: 500, letterSpacing: '0.02em',
                    }}>
                        {activeCompilerLabel}
                    </span>

                    {/* Typing indicator (scoped to active tab) */}
                    {activeTypingUser && (
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 500,
                            backgroundColor: 'rgba(16,185,129,0.12)', color: '#34d399',
                            border: '1px solid rgba(16,185,129,0.28)',
                            fontFamily: "'JetBrains Mono', monospace",
                        }}>
                            <div style={{
                                width: '6px', height: '6px', borderRadius: '50%',
                                backgroundColor: '#10b981',
                            }} />
                            {activeTypingUser} is typing...
                        </div>
                    )}

                    {/* Refresh button */}
                    <button
                        type="button"
                        onClick={handleRefresh}
                        title={`Reset ${activeConfig.filename} to template`}
                        style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            width: '28px', height: '28px', borderRadius: '8px', border: 'none',
                            background: 'transparent', color: 'rgba(255,255,255,0.3)',
                            cursor: 'pointer', transition: 'all 0.15s cubic-bezier(0.16,1,0.3,1)',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.color = activeConfig.badgeColor; e.currentTarget.style.background = activeConfig.badgeBg; }}
                        onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; e.currentTarget.style.background = 'transparent'; }}
                    >
                        <RotateCcw style={{ width: '14px', height: '14px' }} />
                    </button>
                </div>

                {/* Stdin + Run / Stop */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                        value={activeStdin}
                        onChange={e => {
                            const val = e.target.value;
                            const lang = activeLangRef.current;
                            setStdinByLang((prev) => ({ ...prev, [lang]: val }));
                        }}
                        placeholder={`stdin for ${activeConfig.filename}`}
                        style={{
                            width: '170px', padding: '6px 12px', fontSize: '12px',
                            backgroundColor: 'rgba(0,0,0,0.2)', color: 'rgba(255,255,255,0.9)',
                            border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px',
                            outline: 'none', fontFamily: 'monospace', transition: 'border-color 0.2s, box-shadow 0.2s',
                        }}
                        onFocus={e => { e.target.style.borderColor = activeConfig.badgeBorder; e.target.style.boxShadow = `0 0 0 2px ${activeConfig.badgeBg}`; }}
                        onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
                    />

                    {isActiveRunning ? (
                        <button
                            type="button"
                            onClick={handleStop}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                padding: '6px 16px', borderRadius: '8px', border: '1px solid rgba(248,113,113,0.2)',
                                background: 'rgba(239,68,68,0.1)', color: '#f87171',
                                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                                fontFamily: 'system-ui, -apple-system, sans-serif',
                                transition: 'all 0.15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                        >
                            <Square style={{ width: '12px', height: '12px' }} fill="currentColor" />
                            Stop
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleRun}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                padding: '6px 16px', borderRadius: '8px', border: 'none',
                                background: 'linear-gradient(135deg, #10b981, #059669)',
                                color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                                fontFamily: 'system-ui, -apple-system, sans-serif',
                                boxShadow: '0 2px 12px rgba(16,185,129,0.3)', textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                                transition: 'all 0.15s cubic-bezier(0.16,1,0.3,1)',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(16,185,129,0.4)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(16,185,129,0.3)'; }}
                        >
                            <Play style={{ width: '12px', height: '12px' }} fill="currentColor" />
                            Run
                        </button>
                    )}

                    {isActiveExplaining ? (
                        <button
                            type="button"
                            onClick={handleCancelExplain}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                padding: '6px 12px', borderRadius: '6px', border: '1px solid #353B48',
                                background: '#1C2029', color: '#F1F5F9',
                                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                                fontFamily: "'Space Grotesk', system-ui, sans-serif",
                                transition: 'background-color 150ms ease',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = '#262A34'}
                            onMouseLeave={e => e.currentTarget.style.background = '#1C2029'}
                        >
                            <X style={{ width: '13px', height: '13px' }} />
                            Cancel
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleExplain}
                            title="Explain highlighted selection or active file"
                            style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                padding: '6px 12px', borderRadius: '6px',
                                border: '1px solid #262A34',
                                background: '#161920',
                                color: '#F1F5F9', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                                fontFamily: "'Space Grotesk', system-ui, sans-serif",
                                transition: 'background-color 150ms ease, border-color 150ms ease',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = '#1C2029'; e.currentTarget.style.borderColor = '#353B48'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = '#161920'; e.currentTarget.style.borderColor = '#262A34'; }}
                        >
                            <Sparkles style={{ width: '13px', height: '13px', color: '#10B981' }} />
                            Explain
                        </button>
                    )}
                </div>
            </div>

            {/* Monaco Editor (separate model per tab via path) */}
            <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
                <Editor
                    height="100%"
                    path={activeConfig.filename}
                    language={activeConfig.monacoLang}
                    theme="vs-dark"
                    value={activeCode}
                    onChange={handleCodeChange}
                    onMount={handleEditorMount}
                    options={{
                        fontSize: 14,
                        fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        padding: { top: 16, bottom: 16 },
                        lineNumbers: 'on',
                        lineNumbersMinChars: 3,
                        roundedSelection: true,
                        automaticLayout: true,
                        tabSize: 4,
                        wordWrap: 'on',
                        suggestOnTriggerCharacters: true,
                        quickSuggestions: true,
                        cursorBlinking: 'smooth',
                        cursorSmoothCaretAnimation: 'on',
                        formatOnPaste: true,
                    }}
                />
            </div>

            {/* Output & AI Explanation Panels (scoped to active tab) */}
            <div style={{
                display: 'flex', flexWrap: 'wrap',
                borderTop: '1px solid rgba(255,255,255,0.08)',
                backgroundColor: '#050508',
                boxShadow: '0 -4px 12px rgba(0,0,0,0.2)',
                zIndex: 10,
            }}>
                {/* Console Output */}
                <div style={{
                    flex: '1 1 320px', minWidth: 0,
                    borderRight: hasExplainContent ? '1px solid rgba(255,255,255,0.06)' : 'none',
                }}>
                    <div
                        onClick={() => setShowOutput(!showOutput)}
                        style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '8px 16px', cursor: 'pointer', userSelect: 'none',
                            transition: 'background-color 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Terminal style={{ width: '14px', height: '14px', color: 'rgba(255,255,255,0.4)' }} />
                            <span style={{
                                fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.4)',
                                textTransform: 'uppercase', letterSpacing: '0.08em',
                                fontFamily: 'system-ui, -apple-system, sans-serif',
                            }}>
                                Console Output ({activeConfig.filename})
                            </span>
                            {isActiveRunning && (
                                <div style={{
                                    width: '6px', height: '6px', borderRadius: '50%',
                                    backgroundColor: '#10b981', animation: 'pulse 1s infinite', marginLeft: '4px',
                                }} />
                            )}
                        </div>
                        {showOutput ? (
                            <ChevronDown style={{ width: '16px', height: '16px', color: 'rgba(255,255,255,0.3)' }} />
                        ) : (
                            <ChevronUp style={{ width: '16px', height: '16px', color: 'rgba(255,255,255,0.3)' }} />
                        )}
                    </div>

                    {showOutput && (
                        <pre style={{
                            margin: 0, padding: '12px 16px 16px', fontSize: '13px',
                            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                            color: activeOutput.includes('❌') ? '#f87171' : activeOutput.includes('⚠️') ? '#fbbf24' : '#6ee7b7',
                            whiteSpace: 'pre-wrap', wordBreak: 'break-all',
                            maxHeight: '200px', overflow: 'auto',
                            lineHeight: 1.6,
                        }}>
                            {activeOutput || activeConfig.readyMsg}
                        </pre>
                    )}
                </div>

                {/* Inline AI Explanation Panel */}
                {hasExplainContent && (
                    <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                        <div
                            onClick={() => setShowExplain(!showExplain)}
                            style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                padding: '8px 16px', cursor: 'pointer', userSelect: 'none',
                                transition: 'background-color 0.15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Sparkles style={{ width: '14px', height: '14px', color: '#10B981' }} />
                                <span style={{
                                    fontSize: '11px', fontWeight: 600, color: '#F1F5F9',
                                    textTransform: 'uppercase', letterSpacing: '0.06em',
                                    fontFamily: "'JetBrains Mono', monospace",
                                }}>
                                    AI Explanation ({activeExplainMeta?.scope === 'selection' ? 'Selection' : activeConfig.filename})
                                </span>
                                {isActiveExplaining && (
                                    <div style={{
                                        width: '6px', height: '6px', borderRadius: '50%',
                                        backgroundColor: '#10B981', marginLeft: '4px',
                                    }} />
                                )}
                            </div>
                            {showExplain ? (
                                <ChevronDown style={{ width: '16px', height: '16px', color: 'rgba(255,255,255,0.3)' }} />
                            ) : (
                                <ChevronUp style={{ width: '16px', height: '16px', color: 'rgba(255,255,255,0.3)' }} />
                            )}
                        </div>

                        {showExplain && (
                            <div style={{
                                padding: '12px 16px 16px', fontSize: '13px',
                                fontFamily: 'system-ui, -apple-system, sans-serif',
                                color: activeExplainError ? '#fca5a5' : 'rgba(255,255,255,0.86)',
                                whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                                maxHeight: '200px', overflow: 'auto',
                                lineHeight: 1.6,
                            }}>
                                {isActiveExplaining
                                    ? 'Analyzing code with Groq...'
                                    : activeExplainError || activeExplanation}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
                    50% { opacity: 0.6; box-shadow: 0 0 0 4px rgba(16, 185, 129, 0); }
                }
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(-4px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .monaco-editor .invisible {
                    background: transparent !important;
                }
            `}</style>
        </div>
    );
};

export default CodeEditor;
