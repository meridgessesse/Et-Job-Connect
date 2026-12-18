import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import JobService from '../services/JobService';
import ApplicationService from '../services/ApplicationService';
import { useAuth } from '../context/AuthContext';
import { formatSalary } from '../utils/formatSalary';

const JOB_TYPE_OPTIONS = [
    { id: 'fulltime', label: 'Full-time', matchTokens: ['FULL_TIME', 'FULL-TIME', 'FULLTIME'] },
    { id: 'contract', label: 'Contract', matchTokens: ['CONTRACT'] },
    { id: 'remote', label: 'Remote', matchTokens: ['REMOTE'] },
];

const CATEGORIES = [
    'All',
    'Accounting',
    'Development',
    'Marketing',
    'Design',
    'Sales',
    'Management',
    'Customer Support',
];

const normalizeValue = (val) => (val || '').toString().trim().toUpperCase().replace(/[\s-]+/g, '_');

const Jobs = () => {
    const location = useLocation();
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [filterLocation, setFilterLocation] = useState('');
    const [selectedJobTypes, setSelectedJobTypes] = useState([]);
    const [experienceLevel, setExperienceLevel] = useState('Any Experience');
    const [sortBy, setSortBy] = useState('latest');

    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const [allJobs, setAllJobs] = useState([]);
    const [appliedJobIds, setAppliedJobIds] = useState(new Set());
    const [loading, setLoading] = useState(true);

    const isJobSeeker = useMemo(() => {
        const role = (user?.role || user?.roles?.[0]?.name || user?.roles?.[0] || '').toString().toUpperCase();
        return role === 'JOBSEEKER' || role === 'ROLE_JOBSEEKER';
    }, [user]);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const keyword = params.get('keyword');
        const loc = params.get('location');
        const cat = params.get('category');
        if (keyword !== null) setSearchQuery(keyword);
        if (loc !== null) setFilterLocation(loc);
        if (cat !== null) setFilterCategory(cat === 'All Categories' ? 'All' : cat);
    }, [location.search]);

    useEffect(() => {
        fetchJobs();
    }, []);

    useEffect(() => {
        const fetchApplied = async () => {
            if (!isJobSeeker) {
                setAppliedJobIds(new Set());
                return;
            }
            try {
                const res = await ApplicationService.getAppliedJobIds();
                if (Array.isArray(res.data)) {
                    setAppliedJobIds(new Set(res.data));
                }
            } catch (err) {
                console.error('Error fetching applied job IDs:', err);
            }
        };
        fetchApplied();
    }, [isJobSeeker]);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const response = await JobService.getAllJobs(0, 200);
            if (response.data && response.data.content) {
                setAllJobs(response.data.content);
            } else if (Array.isArray(response.data)) {
                setAllJobs(response.data);
            } else {
                setAllJobs([]);
            }
        } catch (error) {
            console.error('Error fetching jobs:', error);
            setAllJobs([]);
        } finally {
            setLoading(false);
        }
    };

    const toggleJobType = (typeId) => {
        setSelectedJobTypes((prev) =>
            prev.includes(typeId) ? prev.filter((item) => item !== typeId) : [...prev, typeId]
        );
    };

    const handleResetAll = () => {
        setSearchQuery('');
        setFilterLocation('');
        setFilterCategory('All');
        setSelectedJobTypes([]);
        setExperienceLevel('Any Experience');
        setSortBy('latest');
    };

    const filteredAndSortedJobs = useMemo(() => {
        const kw = searchQuery.trim().toLowerCase();
        const loc = filterLocation.trim().toLowerCase();
        const cat = filterCategory.trim().toLowerCase();
        const exp = experienceLevel.trim().toLowerCase();

        const filtered = allJobs.filter((job) => {
            // 1. Keyword filter (title, description, company name, skills, category)
            if (kw) {
                const haystack = [
                    job.title,
                    job.description,
                    job.skillsRequired,
                    job.category,
                    job.company?.name,
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                if (!haystack.includes(kw)) return false;
            }

            // 2. Location filter
            if (loc) {
                const locHaystack = [job.location, job.city, job.state, job.country]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                if (!locHaystack.includes(loc)) return false;
            }

            // 3. Category filter (radio)
            if (cat && cat !== 'all' && cat !== 'all categories') {
                const jobCat = (job.category || '').toLowerCase();
                if (!jobCat.includes(cat)) return false;
            }

            // 4. Job Type multi-select (OR logic among selected checkboxes)
            if (selectedJobTypes.length > 0) {
                const jobTypeNorm = normalizeValue(job.jobType);
                const workModeNorm = normalizeValue(job.workMode);
                const matchesAnySelected = selectedJobTypes.some((typeId) => {
                    const option = JOB_TYPE_OPTIONS.find((o) => o.id === typeId);
                    if (!option) return false;
                    if (typeId === 'remote') {
                        return jobTypeNorm === 'REMOTE' || workModeNorm === 'REMOTE';
                    }
                    return option.matchTokens.includes(jobTypeNorm);
                });
                if (!matchesAnySelected) return false;
            }

            // 5. Experience Level dropdown
            if (exp && exp !== 'any experience') {
                const jobExp = (job.experienceLevel || '').toLowerCase();
                const expPrefix = exp.replace(' level', '').trim();
                if (!jobExp.includes(expPrefix)) return false;
            }

            return true;
        });

        const sorted = [...filtered].sort((a, b) => {
            if (sortBy === 'oldest') {
                return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
            }
            if (sortBy === 'salaryHigh') {
                const salA = Number(a.salaryMax ?? a.salaryMin ?? -1);
                const salB = Number(b.salaryMax ?? b.salaryMin ?? -1);
                return salB - salA;
            }
            if (sortBy === 'salaryLow') {
                const salA = Number(a.salaryMin ?? a.salaryMax ?? Number.MAX_SAFE_INTEGER);
                const salB = Number(b.salaryMin ?? b.salaryMax ?? Number.MAX_SAFE_INTEGER);
                return salA - salB;
            }
            // default: latest
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });

        return sorted;
    }, [allJobs, searchQuery, filterLocation, filterCategory, selectedJobTypes, experienceLevel, sortBy]);

    const handleSearch = (e) => {
        e.preventDefault();
    };

    const formatJobTypeLabel = (jobType, workMode) => {
        const parts = [];
        if (jobType) {
            parts.push(
                jobType
                    .toString()
                    .replace(/_/g, ' ')
                    .toLowerCase()
                    .replace(/\b\w/g, (c) => c.toUpperCase())
            );
        }
        if (workMode && workMode.toString().toUpperCase() === 'REMOTE' && !parts.join(' ').toLowerCase().includes('remote')) {
            parts.push('Remote');
        }
        return parts.join(' • ') || 'Full-time';
    };

    return (
        <div className="container py-5 mt-5">
            <div className="text-center mb-5 mt-4">
                <h1 className="fw-bold display-5 mb-3">Find Your Dream Job in Ethiopia</h1>
                <p className="text-muted lead">Browse verified opportunities from leading Ethiopian employers on ET Job Connect</p>
            </div>

            {/* Search Bar */}
            <div className="card border-0 shadow-sm p-3 mb-5 rounded-4 bg-white mx-auto" style={{ maxWidth: '800px' }}>
                <form onSubmit={handleSearch}>
                    <div className="row g-2">
                        <div className="col-md-5">
                            <div className="input-group">
                                <span className="input-group-text bg-transparent border-end-0">
                                    <i className="bi bi-search text-muted"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control border-start-0 py-3"
                                    placeholder="Job title, skill, or company..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="input-group">
                                <span className="input-group-text bg-transparent border-end-0">
                                    <i className="bi bi-geo-alt text-muted"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control border-start-0 py-3"
                                    placeholder="City (e.g. Addis Ababa, Ethiopia)..."
                                    value={filterLocation}
                                    onChange={(e) => setFilterLocation(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="col-md-3">
                            <button type="submit" className="btn btn-teal w-100 h-100 text-white fw-bold">Search</button>
                        </div>
                    </div>
                </form>
            </div>

            <div className="row">
                {/* Mobile Filter Toggle */}
                <div className="col-12 d-lg-none mb-3">
                    <button
                        type="button"
                        className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-between rounded-4 py-2 px-3 bg-white shadow-sm"
                        onClick={() => setShowMobileFilters(!showMobileFilters)}
                    >
                        <span className="fw-bold"><i className="bi bi-funnel me-2"></i>Filter Jobs</span>
                        <i className={`bi ${showMobileFilters ? 'bi-chevron-up' : 'bi-chevron-down'}`}></i>
                    </button>
                </div>

                {/* Filters Sidebar */}
                <div className={`col-lg-3 ${showMobileFilters ? 'd-block mb-3' : 'd-none d-lg-block'}`}>
                    <div className="card border-0 shadow-sm p-4 rounded-4 sticky-lg-top" style={{ top: '100px' }}>
                        <h5 className="fw-bold mb-4">Filter Jobs</h5>

                        <div className="mb-4">
                            <label className="form-label small fw-bold text-uppercase text-muted">Category</label>
                            <div className="d-flex flex-column gap-2">
                                {CATEGORIES.map((cat) => (
                                    <div key={cat} className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name="category"
                                            id={`cat-${cat}`}
                                            checked={filterCategory === cat || (cat === 'All' && filterCategory === 'All Categories')}
                                            onChange={() => setFilterCategory(cat)}
                                        />
                                        <label className="form-check-label small" htmlFor={`cat-${cat}`}>{cat}</label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="form-label small fw-bold text-uppercase text-muted">Job Type</label>
                            {JOB_TYPE_OPTIONS.map((opt) => (
                                <div key={opt.id} className="form-check">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id={opt.id}
                                        checked={selectedJobTypes.includes(opt.id)}
                                        onChange={() => toggleJobType(opt.id)}
                                    />
                                    <label className="form-check-label small" htmlFor={opt.id}>{opt.label}</label>
                                </div>
                            ))}
                        </div>

                        <div className="mb-4">
                            <label className="form-label small fw-bold text-uppercase text-muted">Experience Level</label>
                            <select
                                className="form-select form-select-sm"
                                value={experienceLevel}
                                onChange={(e) => setExperienceLevel(e.target.value)}
                            >
                                <option value="Any Experience">Any Experience</option>
                                <option value="Entry Level">Entry Level</option>
                                <option value="Mid Level">Mid Level</option>
                                <option value="Senior Level">Senior Level</option>
                            </select>
                        </div>

                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm w-100 mt-2"
                            onClick={handleResetAll}
                        >
                            Reset All
                        </button>
                    </div>
                </div>

                {/* Job Listings */}
                <div className="col-lg-9 mt-4 mt-lg-0">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                        <h5 className="fw-bold mb-0">
                            {loading ? 'Loading...' : `Showing ${filteredAndSortedJobs.length} Job${filteredAndSortedJobs.length === 1 ? '' : 's'}`}
                        </h5>
                        <select
                            className="form-select form-select-sm"
                            style={{ width: 'auto', minWidth: '165px' }}
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="latest">Latest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="salaryHigh">Highest Salary</option>
                            <option value="salaryLow">Lowest Salary</option>
                        </select>
                    </div>

                    <div className="d-grid gap-3">
                        {loading ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-primary" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                            </div>
                        ) : filteredAndSortedJobs.length > 0 ? (
                            filteredAndSortedJobs.map((job) => {
                                const hasApplied = isJobSeeker && (Boolean(job.hasApplied) || appliedJobIds.has(job.id));
                                return (
                                    <div key={job.id} className="card border-0 shadow-sm-hover transition-all p-4 rounded-4 bg-white-hover">
                                        <div className="d-flex flex-column flex-sm-row justify-content-between gap-3">
                                            <div className="d-flex gap-3">
                                                <div className="bg-light rounded p-2 d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '60px', height: '60px' }}>
                                                    {job.company?.logo ? (
                                                        <img
                                                            src={job.company.logo}
                                                            alt="Logo"
                                                            className="w-100 h-100 object-fit-contain"
                                                            onError={(e) => { e.target.src = 'https://via.placeholder.com/60?text=Logo'; }}
                                                        />
                                                    ) : (
                                                        <i className="bi bi-building fs-3 text-secondary"></i>
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
                                                        <h5 className="fw-bold mb-0">{job.title}</h5>
                                                        {hasApplied && (
                                                            <span className="badge rounded-pill bg-success bg-opacity-10 text-success border border-success border-opacity-25">
                                                                <i className="bi bi-check-circle-fill me-1"></i>Applied
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-primary small fw-bold mb-2">{job.company?.name || 'Confidential Employer'}</p>
                                                    <div className="d-flex flex-wrap gap-2 mb-0">
                                                        <span className="badge bg-light text-muted fw-normal">
                                                            <i className="bi bi-geo-alt me-1"></i> {job.location || job.city || 'Addis Ababa, Ethiopia'}
                                                        </span>
                                                        <span className="badge bg-light text-muted fw-normal">
                                                            <i className="bi bi-clock me-1"></i> {formatJobTypeLabel(job.jobType, job.workMode)}
                                                        </span>
                                                        {job.experienceLevel && (
                                                            <span className="badge bg-light text-muted fw-normal">
                                                                <i className="bi bi-briefcase me-1"></i> {job.experienceLevel}
                                                            </span>
                                                        )}
                                                        <span className="badge bg-light text-success fw-bold">
                                                            <i className="bi bi-cash me-1"></i> {formatSalary(job)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-sm-end d-flex flex-sm-column justify-content-between align-items-sm-end">
                                                <div className="text-muted small mb-sm-3">
                                                    {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Recently'}
                                                </div>
                                                <Link to={`/jobs/${job.id}`} className="btn btn-teal text-white px-4 rounded-pill shadow-sm">
                                                    Details
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center py-5 bg-white rounded-4 shadow-sm">
                                <i className="bi bi-search display-4 text-muted mb-3 d-block"></i>
                                <p className="text-muted mb-3">No jobs found matching your criteria.</p>
                                <button type="button" className="btn btn-outline-secondary btn-sm rounded-pill px-4" onClick={handleResetAll}>
                                    Clear Filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Jobs;
