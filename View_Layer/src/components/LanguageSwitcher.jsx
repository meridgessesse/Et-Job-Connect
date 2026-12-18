import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const LanguageSwitcher = ({ variant = 'light', compact = false }) => {
    const { language, setLanguage, isTranslating } = useLanguage();

    const isDarkBg = variant === 'dark';

    return (
        <div
            className="language-switcher-wrapper d-inline-flex align-items-center"
            data-no-translate="true"
            role="group"
            aria-label="Language switcher"
        >
            <div
                className={`d-inline-flex align-items-center rounded-pill p-1 shadow-sm ${
                    isDarkBg
                        ? 'bg-white bg-opacity-10 border border-white border-opacity-25'
                        : 'bg-light border'
                }`}
                style={{ minHeight: '38px' }}
            >
                <span
                    className={`d-none d-sm-inline-flex align-items-center ps-2 pe-1 ${
                        isDarkBg ? 'text-white-50' : 'text-muted'
                    }`}
                    title="Select Language"
                >
                    {isTranslating ? (
                        <span
                            className="spinner-border spinner-border-sm text-success"
                            style={{ width: '14px', height: '14px' }}
                            role="status"
                        />
                    ) : (
                        <i className="bi bi-translate" style={{ fontSize: '0.9rem', color: '#078930' }}></i>
                    )}
                </span>

                <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`btn btn-sm rounded-pill border-0 px-2 px-sm-3 py-1 fw-semibold transition-all ${
                        language === 'en'
                            ? 'text-white shadow-sm'
                            : isDarkBg
                            ? 'text-white-50 bg-transparent'
                            : 'text-dark bg-transparent'
                    }`}
                    style={{
                        fontSize: '0.78rem',
                        minHeight: '30px',
                        padding: compact ? '4px 10px' : '4px 12px',
                        background:
                            language === 'en'
                                ? 'linear-gradient(135deg, #078930 0%, #16a085 100%)'
                                : 'transparent',
                        boxShadow: 'none',
                    }}
                    aria-pressed={language === 'en'}
                >
                    {compact ? 'EN' : 'English'}
                </button>

                <button
                    type="button"
                    onClick={() => setLanguage('am')}
                    className={`btn btn-sm rounded-pill border-0 px-2 px-sm-3 py-1 fw-semibold transition-all ${
                        language === 'am'
                            ? 'text-dark shadow-sm'
                            : isDarkBg
                            ? 'text-white-50 bg-transparent'
                            : 'text-dark bg-transparent'
                    }`}
                    style={{
                        fontSize: '0.78rem',
                        minHeight: '30px',
                        padding: compact ? '4px 10px' : '4px 12px',
                        background:
                            language === 'am'
                                ? 'linear-gradient(135deg, #FCDD09 0%, #f59e0b 100%)'
                                : 'transparent',
                        boxShadow: 'none',
                    }}
                    aria-pressed={language === 'am'}
                >
                    {compact ? 'አማ' : 'አማርኛ'}
                </button>
            </div>
        </div>
    );
};

export default LanguageSwitcher;
