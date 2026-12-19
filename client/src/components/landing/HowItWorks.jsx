import React from 'react';

const steps = [
    {
        num: '01',
        title: 'Create or join a room',
        desc: 'Each room gets a shareable URL backed by MongoDB, storing both code buffers, whiteboard objects, and chat messages.',
    },
    {
        num: '02',
        title: 'Work in your own view',
        desc: 'Stay on the whiteboard while someone else edits main.cpp or main.py. Unread dots flag background changes as they arrive.',
    },
    {
        num: '03',
        title: 'Run and explain inline',
        desc: 'Compile and execute via Wandbox, then click Explain to break down selected lines or the latest stderr in a collapsible panel.',
    },
];

export default function HowItWorks() {
    return (
        <section
            id="how-it-works"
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
                <div style={{ marginBottom: '48px', maxWidth: '520px' }}>
                    <h2
                        style={{
                            fontSize: 'clamp(28px, 3.5vw, 36px)',
                            fontWeight: 700,
                            color: '#F1F5F9',
                            letterSpacing: '-0.02em',
                            lineHeight: 1.2,
                            marginBottom: '12px',
                        }}
                    >
                        How a session runs
                    </h2>
                    <p style={{ fontSize: '15px', color: '#94A3B8', lineHeight: 1.6 }}>
                        Everything runs in the browser with no local IDE plugins or desktop clients.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: '16px' }}>
                    {steps.map((s) => (
                        <div
                            key={s.num}
                            style={{
                                padding: '24px',
                                borderRadius: '8px',
                                border: '1px solid #262A34',
                                backgroundColor: '#0F1115',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '12px',
                            }}
                        >
                            <span
                                style={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '12px',
                                    color: '#64748B',
                                }}
                            >
                                {s.num}
                            </span>
                            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#F1F5F9' }}>
                                {s.title}
                            </h3>
                            <p style={{ fontSize: '14px', color: '#94A3B8', lineHeight: 1.65 }}>
                                {s.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
