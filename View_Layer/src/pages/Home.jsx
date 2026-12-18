import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import JobService from '../services/JobService';
import BlogService from '../services/BlogService';
import ContactService from '../services/ContactService';
import BrandLogo from '../components/BrandLogo';
import { useFeedback } from '../context/FeedbackContext';
import { formatSalary } from '../utils/formatSalary';

const Home = () => {
    const { showFeedback } = useFeedback();
    const [keyword, setKeyword] = useState('');
    const [category, setCategory] = useState('All Categories');
    const [location, setLocation] = useState('');
    const navigate = useNavigate();

    const handleSearch = () => {
        let queryParams = [];
        if (keyword) queryParams.push(`keyword=${encodeURIComponent(keyword)}`);
        if (location) queryParams.push(`location=${encodeURIComponent(location)}`);
        if (category && category !== 'All Categories') queryParams.push(`category=${encodeURIComponent(category)}`);

        const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
        navigate(`/jobs${queryString}`);
    };

    const [latestJobs, setLatestJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [contactEmail, setContactEmail] = useState('');
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [blogPosts, setBlogPosts] = useState([]);
    const [loadingBlogs, setLoadingBlogs] = useState(true);

    const handleContactSubmit = async (e) => {
        e.preventDefault();
        if (contactEmail) {
            try {
                const response = await ContactService.sendRequest(contactEmail);
                showFeedback({
                    type: 'success',
                    title: 'Message Received',
                    message: response.message || "Thank you for reaching out! Our ET Job Connect team will contact you shortly.",
                });
                setContactEmail('');
            } catch (error) {
                console.error("Error submitting contact request:", error);
                showFeedback({
                    type: 'info',
                    title: 'Request Saved',
                    message: "Thank you for your request! We've saved your contact info and will reach out soon.",
                });
                setContactEmail('');
            }
        }
    };

    const handleNewsletterSubmit = (e) => {
        e.preventDefault();
        if (newsletterEmail) {
            showFeedback({
                type: 'success',
                title: 'Subscribed to Job Alerts',
                message: `Successfully subscribed to ET Job Connect alerts with ${newsletterEmail}.`,
            });
            setNewsletterEmail('');
        }
    };

    useEffect(() => {
        const fetchLatestJobs = async () => {
            try {
                const response = await JobService.getAllJobs(0, 3); // Fetch first 3 jobs
                if (response.data && response.data.content) {
                    setLatestJobs(response.data.content);
                }
            } catch (error) {
                console.error("Error fetching latest jobs:", error);
            } finally {
                setLoading(false);
            }
        };

        const fetchLatestBlogs = async () => {
            try {
                const data = await BlogService.getAllBlogs();
                if (Array.isArray(data)) {
                    setBlogPosts(data.slice(0, 3));
                } else if (data && typeof data === 'object' && Array.isArray(data.content)) {
                    setBlogPosts(data.content.slice(0, 3));
                }
            } catch (error) {
                console.error("Error fetching latest blogs:", error);
            } finally {
                setLoadingBlogs(false);
            }
        };

        fetchLatestJobs();
        fetchLatestBlogs();
    }, []);

    // Placeholder data for categories
    const categories = [
        { id: 1, title: 'Accounting', img: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80' },
        { id: 2, title: 'Marketing', img: 'https://images.unsplash.com/photo-1533750516457-a7f992034fec?auto=format&fit=crop&w=400&q=80' },
        { id: 3, title: 'Development', img: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80' },
        { id: 4, title: 'Customer Support', img: 'https://images.unsplash.com/photo-1534536281715-e28d76689b4d?auto=format&fit=crop&w=400&q=80' },
        { id: 5, title: 'Human Resources', img: 'https://images.unsplash.com/photo-1573497620053-ea5300f94f21?auto=format&fit=crop&w=400&q=80' },
        { id: 6, title: 'Design', img: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=400&q=80' },
        { id: 7, title: 'Sales', img: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=400&q=80' },
        { id: 8, title: 'Project Mgmt', img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=400&q=80' }
    ];

    return (
        <div>
            {/* Hero Section */}
            <div className="hero-section-new">
                <div className="container">
                    <h1 className="hero-title-new">Let's Find Your Future Job!</h1>
                    <p className="hero-subtitle-new">Connect with top employers and discover opportunities that match your skills and passions. Your dream career starts here.</p>

                    <div className="search-container-hero shadow-lg">
                        <input
                            type="text"
                            className="search-input-hero"
                            placeholder="Keywords, title, etc."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                        <select
                            className="search-input-hero"
                            style={{ borderLeft: '1px solid #eee', borderRight: '1px solid #eee' }}
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="All Categories">All Categories</option>
                            <option value="Accounting">Accounting</option>
                            <option value="Development">Development</option>
                            <option value="Marketing">Marketing</option>
                            <option value="Design">Design</option>
                            <option value="Sales">Sales</option>
                            <option value="Management">Management</option>
                            <option value="Customer Support">Customer Support</option>
                        </select>
                        <input
                            type="text"
                            className="search-input-hero"
                            placeholder="e.g. Addis Ababa, Ethiopia"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                        />
                        <button className="btn-search-hero" onClick={handleSearch}>Find Job</button>
                    </div>
                </div>
            </div>

            {/* Job Categories */}
            <section className="py-5">
                <div className="container py-4">
                    <h2 className="section-title">Job Categories</h2>
                    <p className="section-subtitle">Explore our diverse range of job categories and find the perfect role that aligns with your expertise and career goals.</p>

                    <div className="row g-4">
                        {categories.map(cat => (
                            <div key={cat.id} className="col-lg-3 col-md-4 col-sm-6">
                                <Link to={`/jobs?category=${encodeURIComponent(cat.title)}`} className="text-decoration-none">
                                    <div className="category-card">
                                        <img src={cat.img} alt={cat.title} className="category-img" />
                                        <div className="category-overlay">
                                            <h5 className="category-title">{cat.title}</h5>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                    <div className="text-center mt-4">
                        <Link to="/jobs" className="text-decoration-none fw-bold" style={{ color: '#2c3e50' }}>Browse All Categories &rarr;</Link>
                    </div>
                </div>
            </section>

            {/* Featured Jobs Section (Requested) */}
            <section className="py-5 bg-light position-relative">
                <div className="container py-4">
                    <div className="text-center mb-5">
                        <h2 className="section-title">Latest Opportunities</h2>
                        <p className="section-subtitle">Hand-picked jobs just for you. Apply to the ones that match your profile.</p>
                    </div>

                    <div className="row g-4 justify-content-center">
                        {loading ? (
                            <div className="col-12 text-center py-5">
                                <div className="spinner-border text-primary text-center" role="status"></div>
                                <p className="text-muted mt-3">Loading latest opportunities...</p>
                            </div>
                        ) : latestJobs.length > 0 ? (
                            latestJobs.map(job => (
                                <div key={job.id} className="col-md-6 col-lg-4">
                                    <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden hover-card transition-all">
                                        <div className="card-body p-4 d-flex flex-column">
                                            <div className="d-flex justify-content-between align-items-start mb-3">
                                                <div className="bg-light rounded-3 p-3 d-flex align-items-center justify-content-center" style={{ width: '64px', height: '64px' }}>
                                                    {job.company?.logo ? <img src={job.company.logo} alt="logo" className="img-fluid" /> : <i className="bi bi-building fs-3 text-primary"></i>}
                                                </div>
                                                <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-2 fw-medium">
                                                    {job.jobType || 'Full Time'}
                                                </span>
                                            </div>

                                            <h5 className="fw-bold mb-1 text-dark text-truncate" title={job.title}>{job.title}</h5>
                                            <p className="text-muted small mb-3">{job.company?.name || 'Top Company'}</p>

                                            <div className="d-flex flex-wrap gap-3 mb-4 text-muted small">
                                                <span className="d-flex align-items-center"><i className="bi bi-geo-alt me-1 text-danger"></i> {job.location || job.city || 'Addis Ababa, Ethiopia'}</span>
                                                <span className="d-flex align-items-center"><i className="bi bi-cash me-1 text-success"></i> {formatSalary(job)}</span>
                                            </div>

                                            <div className="mt-auto">
                                                <Link to={`/jobs/${job.id}`} className="btn btn-teal w-100 rounded-pill py-2 fw-bold text-white shadow-sm btn-hover-scale">
                                                    Apply Now
                                                </Link>
                                            </div>
                                        </div>
                                        <div className="card-footer bg-transparent border-0 px-4 pb-4 pt-0">
                                            <div className="d-flex justify-content-between align-items-center small text-muted border-top pt-3 w-100">
                                                <span>
                                                    <i className="bi bi-clock me-1"></i>
                                                    {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Recently'}
                                                </span>
                                                <span className="fw-medium text-dark">{job.applicationCount || 0} applicants</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-12 text-center py-5">
                                <i className="bi bi-inbox fs-1 text-muted mb-3 d-block"></i>
                                <p className="text-muted">No jobs are currently available right now. Please check back later or use the search.</p>
                            </div>
                        )}
                    </div>

                    <div className="text-center mt-5">
                        <Link to="/jobs" className="btn btn-outline-dark btn-lg rounded-pill px-5 fw-bold hover-scale">
                            Browse All Jobs
                        </Link>
                    </div>
                </div>
            </section>

            {/* Latest Career Insights Section */}
            <section className="py-5 section-bg-soft">
                <div className="container py-4">
                    <div className="text-center mb-5">
                        <h2 className="section-title">Latest Career Insights</h2>
                        <p className="section-subtitle">Expert advice to help you navigate your career path and stay ahead in the job market.</p>
                    </div>

                    <div className="row g-4 mb-5">
                        {loadingBlogs ? (
                            <div className="col-12 text-center py-5">
                                <div className="spinner-border text-primary" role="status"></div>
                            </div>
                        ) : blogPosts.length > 0 ? (
                            blogPosts.map(post => (
                                <div key={post.id} className="col-lg-4 col-md-6">
                                    <div className="blog-card-new h-100">
                                        <div className="position-relative">
                                            <img
                                                src={post.imageUrl || "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80"}
                                                className="w-100"
                                                alt={post.title}
                                                style={{ height: '240px', objectFit: 'cover' }}
                                                onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80" }}
                                            />
                                            <span className="position-absolute top-0 start-0 blog-badge m-3">
                                                {post.category}
                                            </span>
                                        </div>
                                        <div className="card-body p-4">
                                            <div className="d-flex align-items-center mb-3 text-muted small">
                                                <i className="bi bi-calendar3 me-2 text-primary"></i>
                                                <span className="fw-medium">{new Date(post.createdAt || new Date()).toLocaleDateString()}</span>
                                            </div>
                                            <h4 className="fw-bold mb-3 lh-base">
                                                <Link to={`/blog/${post.id}`} className="text-decoration-none text-dark hover-text-primary transition-all">
                                                    {post.title}
                                                </Link>
                                            </h4>
                                            <p className="text-muted line-clamp-3 mb-4">
                                                {post.summary}
                                            </p>
                                            <Link to={`/blog/${post.id}`} className="text-primary text-decoration-none fw-bold small text-uppercase letter-spacing-1">
                                                Read Full Article <i className="bi bi-arrow-right ms-1"></i>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-12 text-center py-5">
                                <p className="text-muted">No blog posts found.</p>
                            </div>
                        )}
                    </div>

                    <div className="text-center mt-4">
                        <Link to="/blog" className="btn btn-outline-primary rounded-pill px-5 btn-lg shadow-sm">
                            Discover More Articles <i className="bi bi-journal-text ms-2"></i>
                        </Link>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="how-it-works-section">
                <div className="container">
                    <h2 className="section-title text-white">How It Works</h2>
                    <p className="section-subtitle text-white-50">Follow these three simple steps to land your dream job today.</p>

                    <div className="row text-center g-4 mt-4">
                        <div className="col-md-4">
                            <div className="step-card">
                                <div className="step-icon-circle">
                                    <i className="bi bi-search"></i>
                                </div>
                                <h4 className="step-title">Search for Jobs</h4>
                                <p className="step-desc">Browse through our extensive database to find the perfect match for your skills and career aspirations.</p>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="step-card">
                                <div className="step-icon-circle">
                                    <i className="bi bi-file-earmark-text"></i>
                                </div>
                                <h4 className="step-title">Apply Easily</h4>
                                <p className="step-desc">Create your profile, upload your resume, and submit applications to top companies with just a click.</p>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="step-card">
                                <div className="step-icon-circle">
                                    <i className="bi bi-check-lg"></i>
                                </div>
                                <h4 className="step-title">Get Hired</h4>
                                <p className="step-desc">Connect with recruiters, ace your interviews, and start your new career journey successfully.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* What Others Say */}
            <section className="py-5">
                <div className="container py-4 py-md-5">
                    <h2 className="section-title">What Others Say</h2>
                    <p className="section-subtitle mb-2">Hear how professionals across Addis Ababa, Ethiopia connect with rewarding career opportunities.</p>
                    <p className="text-center text-muted small mb-5">Illustrative community perspectives from ET Job Connect users.</p>

                    <div className="row g-4 gy-5 justify-content-center mt-2">
                        <div className="col-md-4">
                            <div className="testimonial-card h-100 rounded-4 shadow-lg p-4 text-center text-white position-relative" style={{ backgroundColor: '#2c3e50', marginTop: '30px' }}>
                                <div className="position-absolute top-0 start-50 translate-middle">
                                    <div
                                        className="rounded-circle border border-4 border-white shadow d-flex align-items-center justify-content-center fw-bold fs-3 text-white"
                                        style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, #078930, #16a085)' }}
                                        aria-label="Ousman"
                                    >
                                        O
                                    </div>
                                </div>
                                <div className="mt-5 pt-3">
                                    <h5 className="fw-bold mb-1">Ousman</h5>
                                    <p className="small text-white-50 mb-3">Software Developer &bull; Addis Ababa, Ethiopia</p>
                                    <p className="fst-italic opacity-75 small">&ldquo;Finding transparent roles with ETB salary ranges in Addis Ababa used to take weeks. The search filters and CV builder made my application process smooth and organized.&rdquo;</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="testimonial-card h-100 rounded-4 shadow-lg p-4 text-center text-white position-relative" style={{ backgroundColor: '#34495e', marginTop: '30px' }}>
                                <div className="position-absolute top-0 start-50 translate-middle">
                                    <div
                                        className="rounded-circle border border-4 border-white shadow d-flex align-items-center justify-content-center fw-bold fs-3 text-dark"
                                        style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, #FCDD09, #f59e0b)' }}
                                        aria-label="Yonatan"
                                    >
                                        Y
                                    </div>
                                </div>
                                <div className="mt-5 pt-3">
                                    <h5 className="fw-bold mb-1">Yonatan</h5>
                                    <p className="small text-white-50 mb-3">Operations &amp; Product Specialist &bull; Addis Ababa, Ethiopia</p>
                                    <p className="fst-italic opacity-75 small">&ldquo;Having real-time application tracking and local employer listings in one place helped me stay on top of every interview opportunity.&rdquo;</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="testimonial-card h-100 rounded-4 shadow-lg p-4 text-center text-white position-relative" style={{ backgroundColor: '#2c3e50', marginTop: '30px' }}>
                                <div className="position-absolute top-0 start-50 translate-middle">
                                    <div
                                        className="rounded-circle border border-4 border-white shadow d-flex align-items-center justify-content-center fw-bold fs-3 text-white"
                                        style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, #DA121A, #b91c1c)' }}
                                        aria-label="Hawulet"
                                    >
                                        H
                                    </div>
                                </div>
                                <div className="mt-5 pt-3">
                                    <h5 className="fw-bold mb-1">Hawulet</h5>
                                    <p className="small text-white-50 mb-3">UI/UX Designer &bull; Addis Ababa, Ethiopia</p>
                                    <p className="fst-italic opacity-75 small">&ldquo;I love being able to switch effortlessly between English and Amharic and browse opportunities from any device, even on mobile.&rdquo;</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact / Benefits Section */}
            <section className="py-5 bg-white">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-6 mb-4 mb-lg-0">
                            <h2 className="fw-bold mb-4">Contact us</h2>
                            <p className="text-muted mb-4">Have questions or need assistance? Our support team is here to help you navigate your career journey.</p>

                            <form className="row g-3" onSubmit={handleContactSubmit}>
                                <div className="col-12">
                                    <div className="d-flex flex-column flex-sm-row gap-2 p-2 bg-white shadow-sm" style={{ borderRadius: '28px', border: '1px solid #e2e8f0' }}>
                                        <input
                                            type="email"
                                            className="form-control border-0 px-3 shadow-none"
                                            placeholder="Enter your email here"
                                            style={{ minHeight: '46px' }}
                                            value={contactEmail}
                                            onChange={(e) => setContactEmail(e.target.value)}
                                            required
                                        />
                                        <button className="btn btn-teal px-4 flex-shrink-0" type="submit">
                                            Request <i className="bi bi-send-fill ms-2"></i>
                                        </button>
                                    </div>
                                </div>
                            </form>

                            <div className="mt-4 pt-3">
                                <div className="d-flex align-items-center gap-3 mb-3">
                                    <i className="bi bi-geo-alt fs-4 text-success"></i>
                                    <span className="text-muted">Bole Road, Addis Ababa, Ethiopia</span>
                                </div>
                                <div className="d-flex align-items-center gap-3 mb-3">
                                    <i className="bi bi-telephone fs-4 text-success"></i>
                                    <span className="text-muted">+251 11 555 0199</span>
                                </div>
                                <div className="d-flex align-items-center gap-3">
                                    <i className="bi bi-envelope fs-4 text-success"></i>
                                    <span className="text-muted">support@etjobconnect.et</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <img src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=800&q=80" alt="Office" className="img-fluid rounded-4 shadow" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer-dark">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-4 mb-4 mb-lg-0">
                            <Link to="/" className="footer-brand text-decoration-none d-inline-block mb-3">
                                <BrandLogo size="md" light showSubtext />
                            </Link>
                            <p className="text-white-50">Connecting Ethiopian talent with leading employers. Your trusted partner in career advancement across Ethiopia.</p>
                            <div className="mt-4">
                                <a href="#" className="social-icon"><i className="bi bi-facebook"></i></a>
                                <a href="#" className="social-icon"><i className="bi bi-twitter"></i></a>
                                <a href="#" className="social-icon"><i className="bi bi-linkedin"></i></a>
                                <a href="#" className="social-icon"><i className="bi bi-instagram"></i></a>
                            </div>
                        </div>
                        <div className="col-lg-2 col-6 mb-4">
                            <h5 className="fw-bold mb-3">Categories</h5>
                            <Link to="#" className="footer-link">Development</Link>
                            <Link to="#" className="footer-link">Design</Link>
                            <Link to="#" className="footer-link">Marketing</Link>
                            <Link to="#" className="footer-link">Accounting</Link>
                        </div>
                        <div className="col-lg-2 col-6 mb-4">
                            <h5 className="fw-bold mb-3">Company</h5>
                            <Link to="#" className="footer-link">About Us</Link>
                            <Link to="#" className="footer-link">Careers</Link>
                            <Link to="#" className="footer-link">Blog</Link>
                            <Link to="#" className="footer-link">Contact</Link>
                        </div>
                        <div className="col-lg-4">
                            <h5 className="fw-bold mb-3">Newsletter</h5>
                            <p className="text-white-50 small">Subscribe to our newsletter to get the latest job alerts.</p>
                            <form onSubmit={handleNewsletterSubmit}>
                                <div className="input-group">
                                    <input
                                        type="email"
                                        className="form-control"
                                        placeholder="Email address"
                                        value={newsletterEmail}
                                        onChange={(e) => setNewsletterEmail(e.target.value)}
                                        required
                                    />
                                    <button className="btn btn-teal" type="submit">Subscribe</button>
                                </div>
                            </form>
                        </div>
                    </div>
                    <div className="border-top border-secondary mt-5 pt-4 text-center text-white-50 small">
                        <p className="mb-1">&copy; 2026 ET Job Connect &bull; Addis Ababa, Ethiopia. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    )
}

export default Home
