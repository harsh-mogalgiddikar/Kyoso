import React from 'react';

export default function Logo({ className = '', style = {} }) {
    return (
        <svg
            width="160"
            height="40"
            viewBox="0 0 160 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            style={{ display: 'block', ...style }}
        >
            {/* Flat icon mark */}
            <rect
                x="0"
                y="2"
                width="36"
                height="36"
                rx="6"
                fill="#161920"
                stroke="#262A34"
                strokeWidth="1.5"
            />

            {/* Crisp geometric mark */}
            <path
                d="M10 12 L18 27 L26 12"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="18" cy="27" r="2.25" fill="#10B981" />

            {/* Wordmark */}
            <text
                x="48"
                y="26"
                fontFamily="'Space Grotesk', system-ui, sans-serif"
                fontSize="20"
                fontWeight="600"
                fill="#F1F5F9"
                letterSpacing="-0.02em"
            >
                Kyōsō
            </text>
        </svg>
    );
}
