import React from 'react';

const details = [
    {
        label: 'Editor',
        value: 'Monaco with separate main.cpp & main.py models, remote cursors, and throttled Socket.IO sync.',
    },
    {
        label: 'Execution',
        value: 'Wandbox HTTP API with automatic compiler fallback, stdin input, and AbortController cancel.',
    },
    {
        label: 'Explanations',
        value: 'Server-side Groq proxy protected by JWT auth. Your API key stays strictly inside server/.env.',
    },
    {
        label: 'Persistence',
        value: 'Room code buffers, whiteboard objects, and chat messages persist to MongoDB across reloads.',
    },
];

export default function WhyVoxa() {
    return (
        <section
            id="why-voxa"
            style={{
                width: '100%',
                paddingBlock: '80px',
                borderBottom: '1px solid #262A34',
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '1200px',
                    marginInline: 'auto',
                    paddingInline: '24px',
                }}
            >
                <div className="grid grid-cols-1 lg:grid-cols-12" style={{ gap: '48px', alignItems: 'start' }}>
                    <div className="lg:col-span-5">
                        <h2
                            style={{
                                fontSize: 'clamp(28px, 3.5vw, 36px)',
                                fontWeight: 700,
                                color: '#F1F5F9',
                                letterSpacing: '-0.02em',
                                lineHeight: 1.2,
                                marginBottom: '16px',
                            }}
                        >
                            Built for pairing, reviews, and study sessions
                        </h2>
                        <p style={{ fontSize: '15px', color: '#94A3B8', lineHeight: 1.65, maxWidth: '400px' }}>
                            One browser URL instead of juggling a whiteboard app, a pastebin, a compiler tab, and a separate call.
                        </p>
                    </div>

                    <div
                        className="lg:col-span-7"
                        style={{
                            border: '1px solid #262A34',
                            borderRadius: '8px',
                            backgroundColor: '#161920',
                            overflow: 'hidden',
                        }}
                    >
                        {details.map((item, idx) => (
                            <div
                                key={item.label}
                                className="grid grid-cols-1 sm:grid-cols-12"
                                style={{
                                    padding: '20px 24px',
                                    gap: '12px',
                                    borderBottom: idx < details.length - 1 ? '1px solid #262A34' : 'none',
                                    alignItems: 'baseline',
                                }}
                            >
                                <span
                                    className="sm:col-span-3"
                                    style={{
                                        fontFamily: "'JetBrains Mono', monospace",
                                        fontSize: '12px',
                                        fontWeight: 500,
                                        color: '#F1F5F9',
                                    }}
                                >
                                    {item.label}
                                </span>
                                <span
                                    className="sm:col-span-9"
                                    style={{
                                        fontSize: '14px',
                                        color: '#94A3B8',
                                        lineHeight: 1.6,
                                    }}
                                >
                                    {item.value}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
