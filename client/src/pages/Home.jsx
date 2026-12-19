import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import Hero from '../components/landing/Hero';
import Features from '../components/landing/Features';
import HowItWorks from '../components/landing/HowItWorks';
import WhyVoxa from '../components/landing/WhyVoxa';
import CTA from '../components/landing/CTA';
import Footer from '../components/landing/Footer';
import Logo from '../components/Logo';

const navLinkStyle = {
    fontSize: '14px',
    fontWeight: 500,
    color: '#94A3B8',
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'color 150ms ease',
};

const navBtnStyle = {
    fontSize: '13px',
    fontWeight: 500,
    color: '#F1F5F9',
    padding: '8px 16px',
    borderRadius: '6px',
    border: '1px solid #262A34',
    backgroundColor: '#161920',
    transition: 'border-color 150ms ease, background-color 150ms ease',
    cursor: 'pointer',
};

export default function Home() {
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        if (user) navigate('/dashboard');
    }, [user, navigate]);

    return (
        <div
            style={{
                position: 'relative',
                width: '100%',
                minHeight: '100vh',
                backgroundColor: '#0F1115',
                color: '#F1F5F9',
                fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif",
            }}
        >
            {/* Navbar */}
            <header
                style={{
                    width: '100%',
                    borderBottom: '1px solid #262A34',
                    backgroundColor: '#0F1115',
                }}
            >
                <div
                    style={{
                        width: '100%',
                        maxWidth: '1200px',
                        marginInline: 'auto',
                        paddingInline: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        height: '64px',
                    }}
                >
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        style={{
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                        }}
                    >
                        <Logo style={{ height: '32px', width: 'auto' }} />
                    </button>

                    <nav style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                        <a
                            href="#features"
                            className="hidden md:block"
                            style={navLinkStyle}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#F1F5F9'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = '#94A3B8'; }}
                        >
                            Features
                        </a>
                        <a
                            href="#how-it-works"
                            className="hidden md:block"
                            style={navLinkStyle}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#F1F5F9'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = '#94A3B8'; }}
                        >
                            Workflow
                        </a>
                        <a
                            href="#why-voxa"
                            className="hidden md:block"
                            style={navLinkStyle}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#F1F5F9'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = '#94A3B8'; }}
                        >
                            Details
                        </a>
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            style={navBtnStyle}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#353B48';
                                e.currentTarget.style.backgroundColor = '#1C2029';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = '#262A34';
                                e.currentTarget.style.backgroundColor = '#161920';
                            }}
                        >
                            Sign in
                        </button>
                    </nav>
                </div>
            </header>

            <main>
                <Hero onGetStarted={() => navigate('/signup')} />
                <Features />
                <HowItWorks />
                <WhyVoxa />
                <CTA onGetStarted={() => navigate('/signup')} />
            </main>

            <Footer />
        </div>
    );
}
