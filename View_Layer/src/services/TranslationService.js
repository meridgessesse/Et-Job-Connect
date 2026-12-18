import axios from 'axios';
import API_BASE_URL from './config';

const translateSingle = (text, targetLang = 'am', sourceLang = 'en') => {
    return axios.post(`${API_BASE_URL}/translate`, {
        text,
        sourceLang,
        targetLang,
    });
};

const translateBatch = (texts, targetLang = 'am', sourceLang = 'en') => {
    return axios.post(`${API_BASE_URL}/translate/batch`, {
        texts,
        sourceLang,
        targetLang,
    });
};

const getLanguages = () => {
    return axios.get(`${API_BASE_URL}/translate/languages`);
};

const TranslationService = {
    translateSingle,
    translateBatch,
    getLanguages,
};

export default TranslationService;
