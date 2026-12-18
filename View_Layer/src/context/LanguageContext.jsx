import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import TranslationService from '../services/TranslationService';

const LanguageContext = createContext(null);

const LANG_STORAGE_KEY = 'et_job_connect_lang';
const CACHE_STORAGE_KEY = 'et_job_connect_translation_cache_v1';
const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'SVG']);

const hasLetters = (str) => /[A-Za-z]{2,}/.test(str);
const looksLikeEmailOrUrl = (str) => {
    const t = str.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) || /^https?:\/\//i.test(t) || /^www\./i.test(t);
};

const shouldTranslateText = (str) => {
    if (!str) return false;
    const trimmed = str.trim();
    if (trimmed.length < 2) return false;
    if (!hasLetters(trimmed)) return false;
    if (looksLikeEmailOrUrl(trimmed)) return false;
    return true;
};

const loadStoredCache = () => {
    try {
        const raw = localStorage.getItem(CACHE_STORAGE_KEY);
        if (!raw) return new Map();
        const parsed = JSON.parse(raw);
        return new Map(Object.entries(parsed));
    } catch {
        return new Map();
    }
};

const saveStoredCache = (map) => {
    try {
        // Cap stored cache at 2500 entries to stay well within localStorage quota
        const entries = Array.from(map.entries());
        const trimmed = entries.length > 2500 ? entries.slice(entries.length - 2500) : entries;
        localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(Object.fromEntries(trimmed)));
    } catch {
        // Ignore storage quota errors
    }
};

export const LanguageProvider = ({ children }) => {
    const [language, setLanguageState] = useState(() => {
        try {
            const saved = localStorage.getItem(LANG_STORAGE_KEY);
            return saved === 'am' ? 'am' : 'en';
        } catch {
            return 'en';
        }
    });
    const [isTranslating, setIsTranslating] = useState(false);
    const [cacheVersion, setCacheVersion] = useState(0);

    const cacheRef = useRef(loadStoredCache());
    const inFlightRef = useRef(new Set());
    const textMetaRef = useRef(new WeakMap());
    const attrMetaRef = useRef(new WeakMap());
    const trackedNodesRef = useRef(new Set());
    const trackedElementsRef = useRef(new Set());
    const titleOriginalRef = useRef(document.title);
    const applyingRef = useRef(false);
    const observerRef = useRef(null);
    const debounceTimerRef = useRef(null);
    const pendingCallbacksRef = useRef([]);

    const setLanguage = useCallback((nextLang) => {
        const normalized = nextLang === 'am' ? 'am' : 'en';
        setLanguageState(normalized);
        try {
            localStorage.setItem(LANG_STORAGE_KEY, normalized);
        } catch {
            // Ignore storage errors
        }
    }, []);

    const toggleLanguage = useCallback(() => {
        setLanguage(language === 'en' ? 'am' : 'en');
    }, [language, setLanguage]);

    const getCachedTranslation = useCallback((text, lang = language) => {
        if (!text || lang === 'en') return text;
        const key = `am:${text.trim()}`;
        const hit = cacheRef.current.get(key);
        if (!hit) return null;
        // Preserve leading/trailing spaces
        const leading = text.match(/^\s*/)?.[0] || '';
        const trailing = text.match(/\s*$/)?.[0] || '';
        return `${leading}${hit}${trailing}`;
    }, [language]);

    const fetchTranslations = useCallback(async (rawTexts) => {
        const uniqueTrimmed = [];
        const seen = new Set();
        for (const t of rawTexts) {
            if (!shouldTranslateText(t)) continue;
            const trimmed = t.trim();
            const key = `am:${trimmed}`;
            if (!cacheRef.current.has(key) && !inFlightRef.current.has(key) && !seen.has(trimmed)) {
                seen.add(trimmed);
                uniqueTrimmed.push(trimmed);
                inFlightRef.current.add(key);
            }
        }

        if (uniqueTrimmed.length === 0) return;

        setIsTranslating(true);
        try {
            // Batch in chunks of 35 so payloads stay fast and reliable
            for (let i = 0; i < uniqueTrimmed.length; i += 35) {
                const chunk = uniqueTrimmed.slice(i, i + 35);
                const res = await TranslationService.translateBatch(chunk, 'am', 'en');
                const translations = res?.data?.translations || {};
                for (const src of chunk) {
                    const tr = translations[src];
                    if (tr && tr.trim()) {
                        cacheRef.current.set(`am:${src}`, tr.trim());
                    }
                    inFlightRef.current.delete(`am:${src}`);
                }
            }
            saveStoredCache(cacheRef.current);
            setCacheVersion((v) => v + 1);
        } catch (err) {
            console.error('Translation API batch error:', err);
            for (const src of uniqueTrimmed) {
                inFlightRef.current.delete(`am:${src}`);
            }
        } finally {
            setIsTranslating(false);
        }
    }, []);

    const translateText = useCallback(async (text, targetLang = language) => {
        if (!text || targetLang === 'en' || !shouldTranslateText(text)) return text;
        const cached = getCachedTranslation(text, targetLang);
        if (cached) return cached;
        await fetchTranslations([text]);
        return getCachedTranslation(text, targetLang) || text;
    }, [language, getCachedTranslation, fetchTranslations]);

    const t = useCallback((text) => {
        if (!text || language === 'en') return text;
        const cached = getCachedTranslation(text, 'am');
        if (cached) return cached;
        if (shouldTranslateText(text)) {
            fetchTranslations([text]);
        }
        return text;
    }, [language, cacheVersion, getCachedTranslation, fetchTranslations]);

    const isInsideSkippedElement = (node) => {
        let el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
        while (el) {
            if (SKIP_TAGS.has(el.tagName)) return true;
            if (el.getAttribute && el.getAttribute('data-no-translate') === 'true') return true;
            if (el.isContentEditable) return true;
            el = el.parentElement;
        }
        return false;
    };

    const restoreAllToEnglish = useCallback(() => {
        applyingRef.current = true;
        try {
            if (titleOriginalRef.current) {
                document.title = titleOriginalRef.current;
            }
            trackedNodesRef.current.forEach((node) => {
                if (!node.isConnected) {
                    trackedNodesRef.current.delete(node);
                    return;
                }
                const meta = textMetaRef.current.get(node);
                if (meta && meta.en !== undefined && node.nodeValue !== meta.en) {
                    node.nodeValue = meta.en;
                    meta.translated = null;
                }
            });
            trackedElementsRef.current.forEach((el) => {
                if (!el.isConnected) {
                    trackedElementsRef.current.delete(el);
                    return;
                }
                const attrMap = attrMetaRef.current.get(el);
                if (attrMap) {
                    Object.entries(attrMap).forEach(([attr, meta]) => {
                        if (meta && meta.en !== undefined) {
                            el.setAttribute(attr, meta.en);
                            meta.translated = null;
                        }
                    });
                }
            });
            if (observerRef.current) observerRef.current.takeRecords();
        } finally {
            applyingRef.current = false;
        }
    }, []);

    const translateDocument = useCallback(async () => {
        if (language !== 'am' || !document.body) return;

        const missingStrings = [];
        const nodesToApply = [];
        const attrsToApply = [];

        // 1. Document title
        if (titleOriginalRef.current && shouldTranslateText(titleOriginalRef.current)) {
            const trTitle = getCachedTranslation(titleOriginalRef.current, 'am');
            if (trTitle) {
                document.title = trTitle;
            } else {
                missingStrings.push(titleOriginalRef.current);
            }
        }

        // 2. Walk text nodes
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode: (node) => {
                if (isInsideSkippedElement(node)) return NodeFilter.FILTER_REJECT;
                if (!shouldTranslateText(node.nodeValue)) return NodeFilter.FILTER_SKIP;
                return NodeFilter.FILTER_ACCEPT;
            }
        });

        let currentNode;
        while ((currentNode = walker.nextNode())) {
            const currentVal = currentNode.nodeValue;
            let meta = textMetaRef.current.get(currentNode);
            if (!meta) {
                meta = { en: currentVal, translated: null };
                textMetaRef.current.set(currentNode, meta);
                trackedNodesRef.current.add(currentNode);
            } else if (meta.translated !== currentVal && currentVal !== meta.en) {
                // React updated this text node with fresh dynamic content
                meta.en = currentVal;
                meta.translated = null;
            }

            const tr = getCachedTranslation(meta.en, 'am');
            if (tr) {
                if (currentVal !== tr) {
                    nodesToApply.push({ node: currentNode, meta, tr });
                }
            } else {
                missingStrings.push(meta.en);
            }
        }

        // 3. Walk element attributes (placeholder, title, aria-label, alt)
        const elements = document.body.querySelectorAll('[placeholder],[title],[aria-label],[alt]');
        elements.forEach((el) => {
            if (isInsideSkippedElement(el)) return;
            let attrMap = attrMetaRef.current.get(el);
            if (!attrMap) {
                attrMap = {};
                attrMetaRef.current.set(el, attrMap);
                trackedElementsRef.current.add(el);
            }
            TRANSLATABLE_ATTRS.forEach((attr) => {
                if (!el.hasAttribute(attr)) return;
                const val = el.getAttribute(attr);
                if (!shouldTranslateText(val)) return;

                if (!attrMap[attr]) {
                    attrMap[attr] = { en: val, translated: null };
                } else if (attrMap[attr].translated !== val && val !== attrMap[attr].en) {
                    attrMap[attr].en = val;
                    attrMap[attr].translated = null;
                }

                const tr = getCachedTranslation(attrMap[attr].en, 'am');
                if (tr) {
                    if (val !== tr) {
                        attrsToApply.push({ el, attr, meta: attrMap[attr], tr });
                    }
                } else {
                    missingStrings.push(attrMap[attr].en);
                }
            });
        });

        // Apply cached translations immediately
        if (nodesToApply.length > 0 || attrsToApply.length > 0) {
            applyingRef.current = true;
            try {
                nodesToApply.forEach(({ node, meta, tr }) => {
                    if (node.isConnected) {
                        node.nodeValue = tr;
                        meta.translated = tr;
                    }
                });
                attrsToApply.forEach(({ el, attr, meta, tr }) => {
                    if (el.isConnected) {
                        el.setAttribute(attr, tr);
                        meta.translated = tr;
                    }
                });
                if (observerRef.current) observerRef.current.takeRecords();
            } finally {
                applyingRef.current = false;
            }
        }

        // Fetch any uncached strings from backend translation API
        if (missingStrings.length > 0) {
            await fetchTranslations(missingStrings);
        }
    }, [language, getCachedTranslation, fetchTranslations]);

    // Sync html[lang], document direction, and run translation / restoration
    useEffect(() => {
        document.documentElement.lang = language === 'am' ? 'am' : 'en';
        if (language === 'en') {
            restoreAllToEnglish();
        } else {
            translateDocument();
        }
    }, [language, cacheVersion, restoreAllToEnglish, translateDocument]);

    // Watch DOM mutations so newly loaded / dynamically generated content translates automatically
    useEffect(() => {
        if (language !== 'am' || !document.body) {
            if (observerRef.current) {
                observerRef.current.disconnect();
                observerRef.current = null;
            }
            return;
        }

        const scheduleTranslation = () => {
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = setTimeout(() => {
                translateDocument();
            }, 60);
        };

        const observer = new MutationObserver((mutations) => {
            if (applyingRef.current) return;
            const hasRelevantMutation = mutations.some(
                (m) => m.type === 'childList' || m.type === 'characterData' || m.type === 'attributes'
            );
            if (hasRelevantMutation) {
                scheduleTranslation();
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: TRANSLATABLE_ATTRS,
        });
        observerRef.current = observer;

        // Initial pass
        scheduleTranslation();

        return () => {
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
            observer.disconnect();
            observerRef.current = null;
        };
    }, [language, translateDocument]);

    // Localize native HTML5 constraint validation popups when Amharic is active
    useEffect(() => {
        const handleInvalid = (e) => {
            const el = e.target;
            if (!el || typeof el.setCustomValidity !== 'function') return;
            el.setCustomValidity('');
            if (language !== 'am') return;

            const validity = el.validity;
            if (validity.valueMissing) {
                el.setCustomValidity('እባክዎ ይህንን መስክ ይሙሉ።');
            } else if (validity.typeMismatch && el.type === 'email') {
                el.setCustomValidity('እባክዎ ትክክለኛ የኢሜይል አድራሻ ያስገቡ።');
            } else if (validity.typeMismatch && el.type === 'url') {
                el.setCustomValidity('እባክዎ ትክክለኛ ድረ-ገጽ (URL) ያስገቡ።');
            } else if (validity.tooShort) {
                el.setCustomValidity(`እባክዎ ቢያንስ ${el.minLength} ቁምፊዎችን ያስገቡ።`);
            } else if (validity.rangeUnderflow) {
                el.setCustomValidity(`እባክዎ ${el.min} ወይም ከዚያ በላይ ዋጋ ያስገቡ።`);
            }
        };

        const clearValidity = (e) => {
            if (e.target && typeof e.target.setCustomValidity === 'function') {
                e.target.setCustomValidity('');
            }
        };

        document.addEventListener('invalid', handleInvalid, true);
        document.addEventListener('input', clearValidity, true);
        document.addEventListener('change', clearValidity, true);

        return () => {
            document.removeEventListener('invalid', handleInvalid, true);
            document.removeEventListener('input', clearValidity, true);
            document.removeEventListener('change', clearValidity, true);
        };
    }, [language]);

    return (
        <LanguageContext.Provider
            value={{
                language,
                setLanguage,
                toggleLanguage,
                isTranslating,
                translateText,
                t,
                pendingCallbacksRef,
            }}
        >
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const ctx = useContext(LanguageContext);
    if (!ctx) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return ctx;
};
