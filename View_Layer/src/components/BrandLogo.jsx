import React, { useId } from 'react';

const BrandLogo = ({ size = 'md', light = false, showSubtext = false, iconOnly = false }) => {
    const uid = useId().replace(/:/g, '');
    const iconSize =
        size === 'sm' ? 34 :
        size === 'lg' ? 48 :
        size === 'xl' ? 56 : 40;
    const titleClass =
        size === 'sm' ? 'fs-6' :
        size === 'lg' ? 'fs-4' :
        size === 'xl' ? 'fs-3' : 'fs-5';

    return (
        <div className="d-inline-flex align-items-center gap-2 user-select-none">
            <div
                className="position-relative d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                style={{
                    width: `${iconSize}px`,
                    height: `${iconSize}px`,
                    borderRadius: size === 'sm' ? '10px' : '12px',
                    overflow: 'hidden',
                }}
            >
                <svg
                    width={iconSize}
                    height={iconSize}
                    viewBox="0 0 64 64"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                >
                    <defs>
                        <linearGradient id={`etBg-${uid}`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#065f46" />
                            <stop offset="55%" stopColor="#078930" />
                            <stop offset="100%" stopColor="#0f766e" />
                        </linearGradient>
                        <linearGradient id={`etGold-${uid}`} x1="16" y1="14" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#FCDD09" />
                            <stop offset="100%" stopColor="#f59e0b" />
                        </linearGradient>
                    </defs>

                    <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#etBg-${uid})`} />
                    <rect
                        x="3"
                        y="3"
                        width="58"
                        height="58"
                        rx="15"
                        stroke="#ffffff"
                        strokeOpacity="0.22"
                        strokeWidth="1.5"
                    />

                    {/* Subtle Ethiopian Tibeb diamond-lattice motif */}
                    <path
                        d="M18 12L22 9L26 12L22 15L18 12ZM28 12L32 9L36 12L32 15L28 12ZM38 12L42 9L46 12L42 15L38 12Z"
                        fill="#FCDD09"
                        fillOpacity="0.92"
                    />

                    {/* Career Connection Bridge & Ascending Check Pathway */}
                    <path
                        d="M17 34C17 25.7157 23.7157 19 32 19C40.2843 19 47 25.7157 47 34"
                        stroke="#FFFFFF"
                        strokeWidth="3.6"
                        strokeLinecap="round"
                    />
                    <path
                        d="M22 36L29.5 43.5L43.5 27.5"
                        stroke={`url(#etGold-${uid})`}
                        strokeWidth="4.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <circle cx="32" cy="19" r="3.2" fill="#FCDD09" />

                    {/* Clean Ethiopian Tri-Color Base Accent */}
                    <path d="M8 54.5H24V58.5C24 59.3 23.3 60 22.5 60H14C10.7 60 8 57.3 8 54.5Z" fill="#078930" />
                    <rect x="24" y="54.5" width="16" height="5.5" fill="#FCDD09" />
                    <path d="M40 54.5H56C56 57.3 53.3 60 50 60H41.5C40.7 60 40 59.3 40 58.5V54.5Z" fill="#DA121A" />
                </svg>
            </div>

            {!iconOnly && (
                <div className="d-flex flex-column lh-1">
                    <span
                        className={`fw-bold ${titleClass}`}
                        data-no-translate="true"
                        style={{
                            letterSpacing: '-0.3px',
                            color: light ? '#FFFFFF' : '#1a252f',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        ET Job <span style={{ color: light ? '#FCDD09' : '#078930' }}>Connect</span>
                    </span>
                    {showSubtext && (
                        <span
                            style={{
                                fontSize: '0.68rem',
                                letterSpacing: '0.35px',
                                color: light ? 'rgba(255,255,255,0.78)' : '#64748b',
                            }}
                        >
                            Addis Ababa • Career Gateway
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

export default BrandLogo;
