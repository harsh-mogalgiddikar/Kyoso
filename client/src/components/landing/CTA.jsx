import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function CTA({ onGetStarted }) {
    return (
        <section style={{ width: '100%', paddingBlock: '80px' }}>
            <div
                style={{
                    width: '100%',
                    maxWidth: '1200px',
                    marginInline: 'auto',
                    paddingInline: '24px',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '24px',
                        padding: '32px',
                        borderRadius: '8px',
                        border: '1px solid #262A34',
                        backgroundColor: '#161920',
                    }}
                >
                    <div style={{ maxWidth: '520px' }}>
                        <h2
                            style={{
                                fontSize: '24px',
                                fontWeight: 700,
                                color: '#F1F5F9',
                                letterSpacing: '-0.02em',
                                marginBottom: '8px',
                            }}
                        >
                            Start a room in your browser
                        </h2>
                        <p style={{ fontSize: '14px', color: '#94A3B8', lineHeight: 1.6 }}>
                            Sign up, create a room link, and open the shared editor and whiteboard immediately.
                        </p>
                    </div>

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
            </div>
        </section>
    );
}
