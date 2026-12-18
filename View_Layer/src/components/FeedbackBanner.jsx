import React from 'react';

const TYPE_STYLES = {
    success: {
        bg: '#ecfdf5',
        border: '#078930',
        iconBg: '#d1fae5',
        iconColor: '#078930',
        icon: 'bi-check-circle-fill',
        titleColor: '#065f46',
    },
    error: {
        bg: '#fef2f2',
        border: '#DA121A',
        iconBg: '#fee2e2',
        iconColor: '#DA121A',
        icon: 'bi-exclamation-octagon-fill',
        titleColor: '#991b1b',
    },
    warning: {
        bg: '#fffbeb',
        border: '#d97706',
        iconBg: '#fef3c7',
        iconColor: '#b45309',
        icon: 'bi-exclamation-triangle-fill',
        titleColor: '#92400e',
    },
    info: {
        bg: '#f0fdfa',
        border: '#16a085',
        iconBg: '#ccfbf1',
        iconColor: '#16a085',
        icon: 'bi-info-circle-fill',
        titleColor: '#115e59',
    },
};

const FeedbackBanner = ({ type = 'info', title, message, actions = [], onClose, className = '' }) => {
    if (!message && !title) return null;
    const style = TYPE_STYLES[type] || TYPE_STYLES.info;

    return (
        <div
            className={`rounded-4 p-3 mb-3 shadow-sm ${className}`}
            role="alert"
            style={{
                backgroundColor: style.bg,
                border: `1px solid ${style.border}33`,
                borderLeft: `4px solid ${style.border}`,
            }}
        >
            <div className="d-flex align-items-start gap-3">
                <div
                    className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                        width: '36px',
                        height: '36px',
                        backgroundColor: style.iconBg,
                        color: style.iconColor,
                    }}
                >
                    <i className={`bi ${style.icon} fs-5`}></i>
                </div>
                <div className="flex-grow-1">
                    {title && (
                        <div className="fw-bold small mb-1" style={{ color: style.titleColor }}>
                            {title}
                        </div>
                    )}
                    {message && (
                        <div className="small text-dark" style={{ lineHeight: 1.5 }}>
                            {message}
                        </div>
                    )}
                    {actions.length > 0 && (
                        <div className="d-flex flex-wrap gap-2 mt-2">
                            {actions.map((act, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                                        act.variant === 'primary'
                                            ? 'btn-teal text-white'
                                            : act.variant === 'danger'
                                            ? 'btn-danger'
                                            : 'btn-outline-secondary bg-white'
                                    }`}
                                    onClick={act.onClick}
                                >
                                    {act.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                {onClose && (
                    <button
                        type="button"
                        className="btn-close btn-sm"
                        aria-label="Close"
                        onClick={onClose}
                    ></button>
                )}
            </div>
        </div>
    );
};

export default FeedbackBanner;
