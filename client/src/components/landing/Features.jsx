import React from 'react';

const features = [
    {
        tag: 'main.cpp · main.py',
        title: 'Dual-language editor with Wandbox runs',
        desc: 'Separate synced Monaco buffers for C++ (gcc-head) and Python (CPython 3.x), with stdin support, abortable runs, and shared console output.',
    },
    {
        tag: 'whiteboard + code',
        title: 'Independent views with background sync',
        desc: 'Switch between the Whiteboard and Code editor without pulling teammates off their view. Canvas and code listeners stay live with presence badges and unread dots.',
    },
    {
        tag: 'POST /api/ai/explain',
        title: 'Inline Groq explanations',
        desc: 'Highlight a selection or send the active file along with the latest stderr. Explanations appear beside the console without overwriting either buffer.',
    },
    {
        tag: 'WebRTC · Socket.IO',
        title: 'Built-in voice and room chat',
        desc: 'Talk through diagrams and debug output in the same browser tab using peer-to-peer WebRTC voice and persistent room chat history.',
    },
];

export default function Features() {
    return (
        <section
            id="features"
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
                <div style={{ marginBottom: '48px', maxWidth: '560px' }}>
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
                        What is inside a room
                    </h2>
                    <p style={{ fontSize: '15px', color: '#94A3B8', lineHeight: 1.6 }}>
                        Four tools wired to the same room ID, synced in real time over WebSockets.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: '16px' }}>
                    {features.map((f) => (
                        <div
                            key={f.title}
                            style={{
                                padding: '24px',
                                borderRadius: '8px',
                                border: '1px solid #262A34',
                                backgroundColor: '#161920',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '12px',
                            }}
                        >
                            <span
                                style={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '12px',
                                    color: '#10B981',
                                }}
                            >
                                {f.tag}
                            </span>
                            <h3
                                style={{
                                    fontSize: '18px',
                                    fontWeight: 600,
                                    color: '#F1F5F9',
                                    lineHeight: 1.3,
                                }}
                            >
                                {f.title}
                            </h3>
                            <p style={{ fontSize: '14px', color: '#94A3B8', lineHeight: 1.65 }}>
                                {f.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
