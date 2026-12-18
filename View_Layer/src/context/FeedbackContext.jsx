import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

const FeedbackContext = createContext(null);

const VARIANT_META = {
    success: {
        accent: '#078930',
        softBg: '#ecfdf5',
        badgeText: 'Success',
        icon: 'bi-check-circle-fill',
        btnClass: 'btn-success',
    },
    error: {
        accent: '#DA121A',
        softBg: '#fef2f2',
        badgeText: 'Action Failed',
        icon: 'bi-x-octagon-fill',
        btnClass: 'btn-danger',
    },
    warning: {
        accent: '#d97706',
        softBg: '#fffbeb',
        badgeText: 'Attention Needed',
        icon: 'bi-exclamation-triangle-fill',
        btnClass: 'btn-warning text-dark',
    },
    info: {
        accent: '#16a085',
        softBg: '#f0fdfa',
        badgeText: 'Notice',
        icon: 'bi-info-circle-fill',
        btnClass: 'btn-teal text-white',
    },
};

export const FeedbackProvider = ({ children }) => {
    const [modalState, setModalState] = useState(null);
    const [confirmState, setConfirmState] = useState(null);
    const confirmResolverRef = useRef(null);

    const closeFeedback = useCallback(() => {
        setModalState(null);
    }, []);

    const showFeedback = useCallback(({ type = 'info', title, message, actions }) => {
        setModalState({
            type,
            title: title || VARIANT_META[type]?.badgeText || 'Notice',
            message,
            actions: actions && actions.length > 0 ? actions : null,
        });
    }, []);

    const showConfirm = useCallback(({ title = 'Confirm Action', message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', variant = 'warning' }) => {
        return new Promise((resolve) => {
            confirmResolverRef.current = resolve;
            setConfirmState({ title, message, confirmLabel, cancelLabel, variant });
        });
    }, []);

    const handleConfirmChoice = (accepted) => {
        const resolve = confirmResolverRef.current;
        confirmResolverRef.current = null;
        setConfirmState(null);
        if (resolve) resolve(accepted);
    };

    const meta = modalState ? (VARIANT_META[modalState.type] || VARIANT_META.info) : null;
    const confirmMeta = confirmState ? (VARIANT_META[confirmState.variant] || VARIANT_META.warning) : null;

    return (
        <FeedbackContext.Provider value={{ showFeedback, closeFeedback, showConfirm }}>
            {children}

            {modalState && meta && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(3px)', zIndex: 2050 }}
                >
                    <div className="modal-dialog modal-dialog-centered" role="document" style={{ maxWidth: '460px' }}>
                        <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden bg-white">
                            <div
                                style={{
                                    height: '5px',
                                    background: 'linear-gradient(90deg, #078930 0%, #FCDD09 50%, #DA121A 100%)',
                                }}
                            />
                            <div className="modal-body p-4 text-center">
                                <div
                                    className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                    style={{
                                        width: '64px',
                                        height: '64px',
                                        backgroundColor: meta.softBg,
                                        color: meta.accent,
                                    }}
                                >
                                    <i className={`bi ${meta.icon} fs-2`}></i>
                                </div>
                                <h5 className="fw-bold text-dark mb-2">{modalState.title}</h5>
                                <p className="text-muted mb-4" style={{ lineHeight: 1.6 }}>
                                    {modalState.message}
                                </p>
                                <div className="d-flex justify-content-center flex-wrap gap-2">
                                    {modalState.actions ? (
                                        modalState.actions.map((act, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                className={`btn rounded-pill px-4 fw-semibold ${
                                                    act.primary ? meta.btnClass : 'btn-outline-secondary'
                                                }`}
                                                onClick={() => {
                                                    closeFeedback();
                                                    if (act.onClick) act.onClick();
                                                }}
                                            >
                                                {act.label}
                                            </button>
                                        ))
                                    ) : (
                                        <button
                                            type="button"
                                            className={`btn rounded-pill px-5 fw-semibold ${meta.btnClass}`}
                                            onClick={closeFeedback}
                                        >
                                            Continue
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {confirmState && confirmMeta && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(3px)', zIndex: 2060 }}
                >
                    <div className="modal-dialog modal-dialog-centered" role="document" style={{ maxWidth: '450px' }}>
                        <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden bg-white">
                            <div
                                style={{
                                    height: '5px',
                                    background: 'linear-gradient(90deg, #078930 0%, #FCDD09 50%, #DA121A 100%)',
                                }}
                            />
                            <div className="modal-body p-4 text-center">
                                <div
                                    className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                    style={{
                                        width: '60px',
                                        height: '60px',
                                        backgroundColor: confirmMeta.softBg,
                                        color: confirmMeta.accent,
                                    }}
                                >
                                    <i className={`bi ${confirmMeta.icon} fs-2`}></i>
                                </div>
                                <h5 className="fw-bold text-dark mb-2">{confirmState.title}</h5>
                                <p className="text-muted mb-4" style={{ lineHeight: 1.6 }}>
                                    {confirmState.message}
                                </p>
                                <div className="d-flex justify-content-center gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary rounded-pill px-4 fw-semibold"
                                        onClick={() => handleConfirmChoice(false)}
                                    >
                                        {confirmState.cancelLabel}
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn rounded-pill px-4 fw-semibold ${confirmMeta.btnClass}`}
                                        onClick={() => handleConfirmChoice(true)}
                                    >
                                        {confirmState.confirmLabel}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </FeedbackContext.Provider>
    );
};

export const useFeedback = () => {
    const ctx = useContext(FeedbackContext);
    if (!ctx) {
        throw new Error('useFeedback must be used within a FeedbackProvider');
    }
    return ctx;
};
