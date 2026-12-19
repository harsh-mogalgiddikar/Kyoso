import React from 'react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';

const CPP_LINES = [
    { num: 1, text: '#include <iostream>', color: '#94A3B8' },
    { num: 2, text: '#include <vector>', color: '#94A3B8' },
    { num: 3, text: '', color: '#94A3B8' },
    { num: 4, text: 'int sum(const std::vector<int>& a) {', color: '#F1F5F9' },
    { num: 5, text: '    int total = 0;', color: '#CBD5E1' },
    { num: 6, text: '    for (int x : a) total += x;', color: '#CBD5E1' },
    { num: 7, text: '    return total;', color: '#34D399' },
    { num: 8, text: '}', color: '#F1F5F9' },
    { num: 9, text: '', color: '#94A3B8' },
    { num: 10, text: 'int main() {', color: '#F1F5F9' },
    { num: 11, text: '    std::cout << sum({2, 4, 6});', color: '#CBD5E1' },
    { num: 12, text: '}', color: '#F1F5F9' },
];

function WorkspacePreview() {
    return (
        <div
            aria-label="Kyōsō workspace preview showing code editor and whiteboard"
            style={{
                width: '100%',
                backgroundColor: '#161920',
                border: '1px solid #262A34',
                borderRadius: '8px',
                overflow: 'hidden',
            }}
        >
            {/* Preview Top Bar */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderBottom: '1px solid #262A34',
                    backgroundColor: '#0F1115',
                    gap: '12px',
                    flexWrap: 'wrap',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span
                        style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '12px',
                            color: '#94A3B8',
                        }}
                    >
                        room/a4f2-k9
                    </span>
                    <div
                        style={{
                            display: 'flex',
                            gap: '4px',
                            padding: '2px',
                            border: '1px solid #262A34',
                            borderRadius: '6px',
                            backgroundColor: '#161920',
                        }}
                    >
                        <span
                            style={{
                                fontSize: '12px',
                                fontWeight: 500,
                                color: '#94A3B8',
                                padding: '4px 8px',
                                borderRadius: '4px',
                            }}
                        >
                            Whiteboard
                        </span>
                        <span
                            style={{
                                fontSize: '12px',
                                fontWeight: 500,
                                color: '#10B981',
                                backgroundColor: 'rgba(16,185,129,0.12)',
                                padding: '4px 8px',
                                borderRadius: '4px',
                            }}
                        >
                            Code
                        </span>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                        style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '11px',
                            color: '#94A3B8',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            border: '1px solid #262A34',
                        }}
                    >
                        AK · Code
                    </span>
                    <span
                        style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '11px',
                            color: '#94A3B8',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            border: '1px solid #262A34',
                        }}
                    >
                        MR · Board
                    </span>
                </div>
            </div>

            {/* Split Workspace Body */}
            <div className="grid grid-cols-1 sm:grid-cols-12">
                {/* Left: Code Editor Pane */}
                <div
                    className="sm:col-span-7"
                    style={{
                        borderRight: '1px solid #262A34',
                        display: 'flex',
                        flexDirection: 'column',
                        backgroundColor: '#0F1115',
                    }}
                >
                    {/* File Tabs + Toolbar */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 12px',
                            borderBottom: '1px solid #262A34',
                            backgroundColor: '#161920',
                            gap: '8px',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span
                                style={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '12px',
                                    fontWeight: 500,
                                    color: '#F1F5F9',
                                    backgroundColor: '#0F1115',
                                    border: '1px solid #262A34',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                }}
                            >
                                main.cpp
                            </span>
                            <span
                                style={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '12px',
                                    color: '#64748B',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                }}
                            >
                                main.py
                            </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    color: '#0F1115',
                                    backgroundColor: '#10B981',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                }}
                            >
                                <Play size={10} fill="currentColor" />
                                Run
                            </span>
                            <span
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '11px',
                                    fontWeight: 500,
                                    color: '#F1F5F9',
                                    border: '1px solid #262A34',
                                    backgroundColor: '#1C2029',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                }}
                            >
                                <Sparkles size={10} />
                                Explain
                            </span>
                        </div>
                    </div>

                    {/* Code Lines */}
                    <div
                        style={{
                            padding: '16px',
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '12px',
                            lineHeight: '20px',
                            flex: 1,
                        }}
                    >
                        {CPP_LINES.map((line) => (
                            <div key={line.num} style={{ display: 'flex', gap: '16px' }}>
                                <span
                                    style={{
                                        color: '#475569',
                                        width: '16px',
                                        textAlign: 'right',
                                        userSelect: 'none',
                                        flexShrink: 0,
                                    }}
                                >
                                    {line.num}
                                </span>
                                <span style={{ color: line.color, whiteSpace: 'pre' }}>
                                    {line.text || ' '}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Console Output & Explain Strip */}
                    <div
                        style={{
                            borderTop: '1px solid #262A34',
                            backgroundColor: '#161920',
                            padding: '12px 16px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span
                                style={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '11px',
                                    color: '#64748B',
                                }}
                            >
                                stdout · gcc-head
                            </span>
                            <span
                                style={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '12px',
                                    color: '#34D399',
                                }}
                            >
                                12
                            </span>
                        </div>
                        <div
                            style={{
                                borderTop: '1px solid #262A34',
                                paddingTop: '8px',
                                fontSize: '12px',
                                color: '#94A3B8',
                                lineHeight: '18px',
                            }}
                        >
                            • Passes vector by const reference to avoid copying.<br />
                            • Accumulates elements with a range-based for loop.
                        </div>
                    </div>
                </div>

                {/* Right: Whiteboard Pane */}
                <div
                    className="sm:col-span-5"
                    style={{
                        backgroundColor: '#12151C',
                        backgroundImage: 'radial-gradient(#262A34 1px, transparent 1px)',
                        backgroundSize: '16px 16px',
                        padding: '24px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '280px',
                    }}
                >
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', color: '#64748B' }}>
                        whiteboard · synced
                    </div>

                    <svg
                        viewBox="0 0 240 180"
                        width="100%"
                        style={{ display: 'block' }}
                        aria-hidden="true"
                    >
                        {/* Nodes */}
                        <rect x="12" y="16" width="96" height="40" rx="6" fill="#161920" stroke="#353B48" strokeWidth="1.5" />
                        <text x="60" y="40" textAnchor="middle" fill="#F1F5F9" fontSize="11" fontFamily="JetBrains Mono, monospace">
                            Browser
                        </text>

                        <rect x="132" y="16" width="96" height="40" rx="6" fill="#161920" stroke="#10B981" strokeWidth="1.5" />
                        <text x="180" y="40" textAnchor="middle" fill="#F1F5F9" fontSize="11" fontFamily="JetBrains Mono, monospace">
                            Socket.IO
                        </text>

                        <rect x="12" y="116" width="96" height="40" rx="6" fill="#161920" stroke="#353B48" strokeWidth="1.5" />
                        <text x="60" y="140" textAnchor="middle" fill="#F1F5F9" fontSize="11" fontFamily="JetBrains Mono, monospace">
                            Wandbox
                        </text>

                        <rect x="132" y="116" width="96" height="40" rx="6" fill="#161920" stroke="#353B48" strokeWidth="1.5" />
                        <text x="180" y="140" textAnchor="middle" fill="#F1F5F9" fontSize="11" fontFamily="JetBrains Mono, monospace">
                            Groq API
                        </text>

                        {/* Connectors */}
                        <line x1="108" y1="36" x2="132" y2="36" stroke="#64748B" strokeWidth="1.5" />
                        <line x1="60" y1="56" x2="60" y2="116" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 4" />
                        <line x1="180" y1="56" x2="180" y2="116" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 4" />
                    </svg>

                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '11px',
                            color: '#64748B',
                        }}
                    >
                        <span>4 objects</span>
                        <span>cursor: MR</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Hero({ onGetStarted }) {
    return (
        <section
            style={{
                width: '100%',
                paddingTop: '64px',
                paddingBottom: '80px',
                borderBottom: '1px solid #262A34',
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '1200px',
                    marginInline: 'auto',
                    paddingInline: '24px',
                    display: 'grid',
                    gap: '48px',
                    alignItems: 'center',
                }}
                className="grid-cols-1 lg:grid-cols-12"
            >
                {/* Left-aligned copy */}
                <div
                    className="lg:col-span-5"
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        textAlign: 'left',
                    }}
                >
                    <h1
                        style={{
                            fontSize: 'clamp(36px, 4.5vw, 52px)',
                            fontWeight: 700,
                            lineHeight: 1.1,
                            letterSpacing: '-0.03em',
                            color: '#F1F5F9',
                            marginBottom: '20px',
                        }}
                    >
                        Write code and sketch together in the same room.
                    </h1>

                    <p
                        style={{
                            fontSize: '16px',
                            lineHeight: 1.65,
                            color: '#94A3B8',
                            marginBottom: '32px',
                            maxWidth: '440px',
                        }}
                    >
                        Shared C++ and Python editor with live execution, a collaborative whiteboard, and inline Groq explanations.
                    </p>

                    <button
                        type="button"
                        onClick={onGetStarted}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '12px 20px',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: '#0F1115',
                            backgroundColor: '#10B981',
                            border: '1px solid #10B981',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            transition: 'background-color 150ms ease, border-color 150ms ease',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#059669';
                            e.currentTarget.style.borderColor = '#059669';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#10B981';
                            e.currentTarget.style.borderColor = '#10B981';
                        }}
                    >
                        Create a room
                        <ArrowRight size={16} />
                    </button>
                </div>

                {/* Right: Static Workspace Preview */}
                <div className="lg:col-span-7">
                    <WorkspacePreview />
                </div>
            </div>
        </section>
    );
}
