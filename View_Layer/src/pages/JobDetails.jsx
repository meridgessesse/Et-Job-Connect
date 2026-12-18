import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFeedback } from '../context/FeedbackContext';
import JobService from '../services/JobService';
import ApplicationService from '../services/ApplicationService';
import JobSeekerService from '../services/JobSeekerService';
import { formatSalary } from '../utils/formatSalary';

const JobDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const { showFeedback, showConfirm } = useFeedback();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applied, setApplied] = useState(false);
    const [isApplying, setIsApplying] = useState(false);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [coverLetter, setCoverLetter] = useState("I am interested in this position and believe my skills align perfectly with the requirements.");
    const [userCVs, setUserCVs] = useState([]);
    const [selectedCV, setSelectedCV] = useState(null);

    useEffect(() => {
        fetchJobDetails();
    }, [id]);

    const isJobSeeker = () => {
        const userRole = (user?.roles?.[0]?.name || user?.role || '').toString().toUpperCase();
        return userRole === 'ROLE_JOBSEEKER' || userRole === 'JOBSEEKER';
    };

    const fetchJobDetails = async () => {
        try {
            setLoading(true);
            const res = await JobService.getJobById(id);
            if (res.data) {
                setJob(res.data);
                if (user && isJobSeeker()) {
                    if (res.data.hasApplied) {
                        setApplied(true);
                    } else {
                        try {
                            const appsRes = await ApplicationService.getAppliedJobIds();
                            const hasApplied = Array.isArray(appsRes.data) && appsRes.data.includes(parseInt(id, 10));
                            setApplied(hasApplied);
                        } catch (err) {
                            console.error("Error checking application status:", err);
                        }
                    }

                    // Fetch user CVs
                    try {
                        const cvRes = await JobSeekerService.getCVs();
                        if (cvRes && cvRes.data) {
                            const cvList = Array.isArray(cvRes.data) ? cvRes.data : [];
                            setUserCVs(cvList);
                            const defCV = cvList.find(c => c.isDefault);
                            if (defCV) {
                                setSelectedCV(defCV.id);
                            } else if (cvList.length > 0) {
                                setSelectedCV(cvList[0].id);
                            }
                        } else {
                            setUserCVs([]);
                        }
                    } catch (err) {
                        console.error("Error fetching CVs:", err);
                        setUserCVs([]);
                    }
                } else {
                    setApplied(false);
                }
            }
        } catch (error) {
            console.error("Error fetching job details:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async () => {
        if ((!userCVs || userCVs.length === 0) && !selectedCV) {
            const confirmed = await showConfirm({
                title: 'Apply Without a CV?',
                message: 'Employers typically prefer candidates with an attached CV. Are you sure you want to submit without one?',
                confirmLabel: 'Submit Anyway',
                cancelLabel: 'Add a CV First',
                variant: 'warning',
            });
            if (!confirmed) return;
        }
        try {
            setIsApplying(true);
            await ApplicationService.applyForJob(id, coverLetter, selectedCV);
            setApplied(true);
            setShowApplyModal(false);
            showFeedback({
                type: 'success',
                title: 'Application Submitted!',
                message: `Your application for "${job.title}" has been sent to ${job.company?.name || 'the employer'}.`,
                actions: [
                    { label: 'View My Applications', primary: true, onClick: () => navigate('/dashboard/jobseeker/applied') },
                    { label: 'Continue Browsing' },
                ],
            });
        } catch (error) {
            console.error("Error applying for job:", error);
            const errMsg =
                error.response?.data?.message ||
                (typeof error.response?.data === 'string' ? error.response.data : null) ||
                'Failed to submit application.';
            const isDuplicate = error.response?.status === 409 || errMsg.toLowerCase().includes('already applied');
            if (isDuplicate) {
                setApplied(true);
                setShowApplyModal(false);
                showFeedback({
                    type: 'warning',
                    title: 'Already Applied',
                    message: 'You have already applied for this job.',
                    actions: [
                        { label: 'View My Applications', primary: true, onClick: () => navigate('/dashboard/jobseeker/applied') },
                        { label: 'Close' },
                    ],
                });
            } else {
                showFeedback({
                    type: 'error',
                    title: 'Application Failed',
                    message: errMsg,
                });
            }
        } finally {
            setIsApplying(false);
        }
    };

    const openApplyModal = () => {
        if (!user) {
            showFeedback({
                type: 'info',
                title: 'Login Required',
                message: 'Please log in as a Job Seeker to apply for this position.',
                actions: [
                    { label: 'Go to Login', primary: true, onClick: () => navigate('/login') },
                    { label: 'Cancel' },
                ],
            });
            return;
        }

        if (!isJobSeeker()) {
            showFeedback({
                type: 'warning',
                title: 'Job Seeker Account Required',
                message: 'Only Job Seekers can apply for job listings.',
            });
            return;
        }

        if (applied) {
            showFeedback({
                type: 'info',
                title: 'Already Applied',
                message: 'You have already applied for this job.',
            });
            return;
        }
        setShowApplyModal(true);
    };

    if (loading) {
        return (
            <div className="container py-5 mt-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="container py-5 mt-5 text-center">
                <h3>Job Not Found</h3>
                <button className="btn btn-primary mt-3" onClick={() => navigate('/jobs')}>Back to Listings</button>
            </div>
        );
    }

    return (
        <div className="container py-5 mt-5">
            <div className="row justify-content-center">
                <div className="col-lg-10">
                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                        <div className="bg-primary p-4 text-white d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
                            <div>
                                <h2 className="fw-bold mb-1">{job.title}</h2>
                                <p className="mb-0 opacity-75">{job.company?.name || 'Private Company'} &bull; {job.location || 'Addis Ababa, Ethiopia'}</p>
                            </div>
                            <div className="d-flex flex-wrap gap-2 w-100 w-md-auto justify-content-md-end">
                                <button className="btn btn-light shadow-none" onClick={() => navigate(-1)}>Back</button>
                                {!applied ? (
                                    <button
                                        className="btn btn-teal text-white fw-bold px-4 shadow-none"
                                        onClick={openApplyModal}
                                    >
                                        Apply Now
                                    </button>
                                ) : (
                                    <button className="btn btn-success fw-bold px-4 shadow-none" disabled>Applied ✓</button>
                                )}
                            </div>
                        </div>

                        <div className="card-body p-lg-5">
                            <div className="row mb-5 g-4">
                                <div className="col-6 col-md-3 border-end-md">
                                    <div className="ps-2">
                                        <label className="text-muted small fw-bold text-uppercase d-block mb-1">Salary Range</label>
                                        <p className="fw-bold text-success mb-0">
                                            {formatSalary(job)}
                                        </p>
                                    </div>
                                </div>
                                <div className="col-6 col-md-3 border-end-md">
                                    <div className="ps-2">
                                        <label className="text-muted small fw-bold text-uppercase d-block mb-1">Job Type</label>
                                        <p className="fw-bold mb-0">{job.jobType}</p>
                                    </div>
                                </div>
                                <div className="col-6 col-md-3 border-end-md">
                                    <div className="ps-2">
                                        <label className="text-muted small fw-bold text-uppercase d-block mb-1">Posted On</label>
                                        <p className="fw-bold mb-0">{new Date(job.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="col-6 col-md-3">
                                    <div className="ps-2">
                                        <label className="text-muted small fw-bold text-uppercase d-block mb-1">Openings</label>
                                        <p className="fw-bold mb-0">{job.openings} Position(s)</p>
                                    </div>
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-lg-8">
                                    <h5 className="fw-bold mb-3 border-bottom pb-2">Job Description</h5>
                                    <div className="job-description mb-5 lh-lg text-dark">
                                        {job.description}
                                    </div>

                                    <h5 className="fw-bold mb-3 border-bottom pb-2">Requirements</h5>
                                    <div className="job-requirements mb-5 lh-lg text-dark">
                                        {job.requirements}
                                    </div>
                                </div>
                                <div className="col-lg-4">
                                    <div className="card border p-4 rounded-4 bg-light mb-4">
                                        <h6 className="fw-bold mb-3">Required Skills</h6>
                                        <div className="d-flex flex-wrap gap-2">
                                            {job.skillsRequired ? job.skillsRequired.split(',').map(skill => (
                                                <span key={skill} className="badge bg-white text-dark border px-3 py-2 fw-normal small shadow-sm">{skill.trim()}</span>
                                            )) : <span className="text-muted">Not specified</span>}
                                        </div>
                                    </div>

                                    <div className="card border p-4 rounded-4 bg-white shadow-sm">
                                        <div className="d-flex align-items-center mb-3">
                                            <div className="bg-light rounded-3 p-2 me-3" style={{ width: '60px', height: '60px' }}>
                                                {job.company?.logo ? (
                                                    <img
                                                        src={job.company.logo}
                                                        alt="Logo"
                                                        className="w-100 h-100 object-fit-contain"
                                                        onError={(e) => { e.target.src = "https://via.placeholder.com/60?text=Logo"; }}
                                                    />
                                                ) : (
                                                    <div className="w-100 h-100 d-flex align-items-center justify-content-center">
                                                        <i className="bi bi-building text-primary fs-3"></i>
                                                    </div>
                                                )}
                                            </div>
                                            <h6 className="fw-bold mb-0">About {job.company?.name || 'the Company'}</h6>
                                        </div>
                                        <p className="mb-0 small text-muted lh-base">
                                            {job.company?.description || 'This company has not provided a description yet.'}
                                        </p>
                                        {job.company && (
                                            <div className="mt-3">
                                                <Link to={`/companies/${job.company.id}`} className="text-primary small fw-bold text-decoration-none">View Company Profile →</Link>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Apply Modal */}
            {showApplyModal && (
                <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setShowApplyModal(false)}>
                    <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content border-0 rounded-4 shadow-lg">
                            <div className="modal-header border-0 pb-0 p-4">
                                <div>
                                    <h5 className="fw-bold mb-1">Apply for {job.title}</h5>
                                    <p className="text-muted small mb-0">Complete the form below to submit your application</p>
                                </div>
                                <button type="button" className="btn-close" onClick={() => setShowApplyModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                {/* CV Selection Section */}
                                <div className="mb-4">
                                    <label className="form-label fw-bold small text-uppercase text-muted mb-2">
                                        <i className="bi bi-file-earmark-person me-2"></i>
                                        Select CV
                                    </label>
                                    <select
                                        className="form-select form-select-lg shadow-none"
                                        value={selectedCV || ''}
                                        onChange={(e) => setSelectedCV(e.target.value ? parseInt(e.target.value) : null)}
                                        disabled={!userCVs || userCVs.length === 0}
                                    >
                                        <option value="" disabled>Select a CV</option>
                                        {Array.isArray(userCVs) && userCVs.map(cv => (
                                            <option key={cv.id} value={cv.id}>
                                                {cv.title || cv.fileName || `CV ${cv.id}`}
                                                {cv.isDefault ? ' (Default)' : ''}
                                            </option>
                                        ))}
                                    </select>

                                    {/* CV Status Messages */}
                                    {(!userCVs || userCVs.length === 0) ? (
                                        <div className="alert alert-warning mt-3 mb-0 d-flex align-items-start">
                                            <i className="bi bi-exclamation-triangle-fill me-2 mt-1"></i>
                                            <div className="flex-grow-1">
                                                <strong className="d-block mb-1">No saved CVs found!</strong>
                                                <p className="small mb-2">You can upload a new CV below or create one in your profile.</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="alert alert-success mt-3 mb-0 d-flex align-items-center">
                                            <i className="bi bi-check-circle-fill me-2"></i>
                                            <span className="small">
                                                <strong>{userCVs.length}</strong> CV{userCVs.length > 1 ? 's' : ''} available
                                                {selectedCV && ` • Selected: ${userCVs.find(cv => cv.id === parseInt(selectedCV))?.title || 'Default'}`}
                                            </span>
                                        </div>
                                    )}

                                    {/* Quick Upload CV */}
                                    <div className="mt-3">
                                        <p className="small text-muted mb-2 fw-bold">OR UPLOAD A NEW CV</p>
                                        <div className="input-group">
                                            <input
                                                type="file"
                                                className="form-control shadow-none"
                                                id="quickCVUpload"
                                                accept=".pdf,.doc,.docx"
                                                onChange={async (e) => {
                                                    const file = e.target.files[0];
                                                    if (!file) return;

                                                    try {
                                                        const confirmUpload = await showConfirm({
                                                            title: 'Upload & Attach CV',
                                                            message: `Upload "${file.name}" and attach it to this job application?`,
                                                            confirmLabel: 'Upload CV',
                                                            cancelLabel: 'Cancel',
                                                            variant: 'info',
                                                        });
                                                        if (!confirmUpload) {
                                                            e.target.value = '';
                                                            return;
                                                        }

                                                        const title = `CV for ${job.title.substring(0, 20)}...`;
                                                        const res = await JobSeekerService.uploadCV(file, title);

                                                        if (res && res.data) {
                                                            showFeedback({
                                                                type: 'success',
                                                                title: 'CV Uploaded',
                                                                message: 'Your CV was uploaded and selected for this application.',
                                                            });
                                                            const newCV = res.data;
                                                            setUserCVs(prev => [...prev, newCV]);
                                                            setSelectedCV(newCV.id);
                                                            e.target.value = '';
                                                        }
                                                    } catch (err) {
                                                        console.error("Upload failed", err);
                                                        showFeedback({
                                                            type: 'error',
                                                            title: 'Upload Failed',
                                                            message: 'Failed to upload CV. Please check the file format and try again.',
                                                        });
                                                    }
                                                }}
                                            />
                                        </div>
                                        <div className="form-text small">Supported formats: PDF, DOC, DOCX. Max 5MB.</div>
                                    </div>
                                </div>

                                {/* Cover Letter Section */}
                                <div className="mb-3">
                                    <label className="form-label fw-bold small text-uppercase text-muted mb-2">
                                        <i className="bi bi-envelope me-2"></i>
                                        Cover Letter / Note to Employer
                                    </label>
                                    <textarea
                                        className="form-control shadow-none"
                                        rows="5"
                                        placeholder="Explain why you are a perfect fit for this role. Highlight your relevant experience and skills..."
                                        value={coverLetter}
                                        onChange={(e) => setCoverLetter(e.target.value)}
                                        style={{ resize: 'vertical' }}
                                    ></textarea>
                                    <div className="form-text small">
                                        <i className="bi bi-lightbulb me-1"></i>
                                        Tip: Personalize your cover letter to stand out from other applicants
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer border-0 pt-0 p-4 bg-light">
                                <button
                                    className="btn btn-light px-4 py-2 rounded-pill fw-bold"
                                    onClick={() => setShowApplyModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn btn-teal text-white px-4 py-2 rounded-pill fw-bold"
                                    onClick={handleApply}
                                    disabled={isApplying}
                                >
                                    {isApplying ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-send me-2"></i>
                                            Submit Application
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .modal.show {
                    display: block;
                    overflow-y: auto;
                }
                .modal-dialog {
                    margin: 1.75rem auto;
                }
                @media (max-width: 576px) {
                    .modal-dialog {
                        margin: 0.5rem;
                        max-width: calc(100% - 1rem);
                    }
                    .modal-body {
                        padding: 1rem !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default JobDetails;
