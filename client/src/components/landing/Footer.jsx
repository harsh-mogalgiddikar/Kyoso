import React from 'react';
import Logo from '../Logo';

export default function Footer() {
    return (
        <footer
            style={{
                width: '100%',
                borderTop: '1px solid #262A34',
                backgroundColor: '#0F1115',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    height: '72px',
                    flexWrap: 'wrap',
                    gap: '16px',
                    width: '100%',
                    maxWidth: '1200px',
                    marginInline: 'auto',
                    paddingInline: '24px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Logo style={{ height: '24px', width: 'auto' }} />
                    <span
                        style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '12px',
                            color: '#64748B',
                        }}
                    >
                        collaborative code & whiteboard
                    </span>
                </div>
                <div style={{ display: 'flex', gap: '24px' }}>
                    <a href="#features" style={{ fontSize: '13px', color: '#94A3B8', textDecoration: 'none' }}>
                        Features
                    </a>
                    <a href="#how-it-works" style={{ fontSize: '13px', color: '#94A3B8', textDecoration: 'none' }}>
                        Workflow
                    </a>
                    <a href="#why-voxa" style={{ fontSize: '13px', color: '#94A3B8', textDecoration: 'none' }}>
                        Details
                    </a>
                </div>
            </div>
        </footer>
    );
}
