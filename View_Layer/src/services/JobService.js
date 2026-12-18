import axiosInstance from './axiosInstance';
import API_BASE_URL from './config';

const API_URL = API_BASE_URL + '/jobs';

const getAllJobs = (page = 0, size = 10) => {
    return axiosInstance.get(`${API_URL}?page=${page}&size=${size}`);
};

const getJobById = (id) => {
    return axiosInstance.get(`${API_URL}/${id}`);
};

const searchJobs = (keyword, page = 0, size = 10) => {
    return axiosInstance.get(`${API_URL}/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);
};

const advancedSearch = (params = {}, page = 0, size = 10) => {
    const queryParts = [`page=${page}`, `size=${size}`];
    if (params.keyword) queryParts.push(`keyword=${encodeURIComponent(params.keyword)}`);
    if (params.location) queryParts.push(`location=${encodeURIComponent(params.location)}`);
    if (params.category && params.category !== 'All' && params.category !== 'All Categories') {
        queryParts.push(`category=${encodeURIComponent(params.category)}`);
    }
    if (Array.isArray(params.jobTypes) && params.jobTypes.length > 0) {
        params.jobTypes.forEach((jt) => queryParts.push(`jobTypes=${encodeURIComponent(jt)}`));
    } else if (params.jobType) {
        queryParts.push(`jobType=${encodeURIComponent(params.jobType)}`);
    }
    if (params.workMode) queryParts.push(`workMode=${encodeURIComponent(params.workMode)}`);
    if (params.experienceLevel && params.experienceLevel !== 'Any Experience') {
        queryParts.push(`experienceLevel=${encodeURIComponent(params.experienceLevel)}`);
    }
    if (params.sortBy) queryParts.push(`sortBy=${encodeURIComponent(params.sortBy)}`);

    return axiosInstance.get(`${API_URL}/search/advanced?${queryParts.join('&')}`);
};

const getJobsByCompany = (companyId, page = 0, size = 10) => {
    return axiosInstance.get(`${API_URL}/company/${companyId}?page=${page}&size=${size}`);
};

const JobService = {
    getAllJobs,
    getJobById,
    searchJobs,
    advancedSearch,
    getJobsByCompany
};

export default JobService;
