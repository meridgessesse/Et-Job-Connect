import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';
import LanguageSwitcher from './LanguageSwitcher';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Auto-close mobile drawer on route change
    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname, location.search]);

    const handleLogout = () => {
        logout();
        setIsOpen(false);
        navigate('/');
    };

    const getDashboardLink = () => {
        if (!user) return '/';
        if (user.role === 'jobseeker') return '/dashboard/jobseeker';
        if (user.role === 'employer') return '/dashboard/employer';
        if (user.role === 'admin') return '/dashboard/admin';
        return '/';
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar navbar-expand-lg fixed-top navbar-transparent">
            <div className="container">
                <Link className="navbar-brand d-flex align-items-center gap-2 py-0" to="/">
                    <BrandLogo size="md" />
                </Link>

                {/* Mobile controls: always-visible compact language switcher + hamburger */}
                <div className="d-flex align-items-center gap-2 d-lg-none">
                    <LanguageSwitcher compact />
                    <button
                        className="navbar-toggler border-0 shadow-none p-2 d-flex align-items-center justify-content-center"
                        type="button"
                        onClick={() => setIsOpen(!isOpen)}
                        aria-controls="navbarNav"
                        aria-expanded={isOpen}
                        aria-label="Toggle navigation"
                        style={{ minWidth: '44px', minHeight: '44px' }}
                    >
                        <i className={`bi ${isOpen ? 'bi-x-lg' : 'bi-list'} fs-3 text-dark`}></i>
                    </button>
                </div>

                <div className={`collapse navbar-collapse ${isOpen ? 'show' : ''}`} id="navbarNav">
                    <ul className="navbar-nav mx-auto pt-3 pt-lg-0">
                        <li className="nav-item">
                            <Link className={`nav-link ${isActive('/') ? 'active' : ''}`} to="/">Home</Link>
                        </li>
                        <li className="nav-item">
                            <Link className={`nav-link ${isActive('/jobs') ? 'active' : ''}`} to="/jobs">Find Jobs</Link>
                        </li>
                        <li className="nav-item">
                            <Link className={`nav-link ${isActive('/companies') ? 'active' : ''}`} to="/companies">Companies</Link>
                        </li>
                        <li className="nav-item">
                            <Link className={`nav-link ${isActive('/about') ? 'active' : ''}`} to="/about">About Us</Link>
                        </li>
                        {user && (
                            <li className="nav-item">
                                <Link
                                    className={`nav-link ${location.pathname.startsWith('/dashboard') ? 'active' : ''}`}
                                    to={getDashboardLink()}
                                >
                                    Dashboard
                                </Link>
                            </li>
                        )}
                        <li className="nav-item">
                            <Link className={`nav-link ${isActive('/blog') ? 'active' : ''}`} to="/blog">Blog</Link>
                        </li>
                        <li className="nav-item">
                            <Link className={`nav-link ${isActive('/contact') ? 'active' : ''}`} to="/contact">Contact</Link>
                        </li>
                    </ul>

                    <div className="d-flex align-items-stretch align-items-lg-center flex-column flex-lg-row gap-2 mt-3 mt-lg-0 pb-3 pb-lg-0">
                        <div className="d-none d-lg-flex align-items-center me-1">
                            <LanguageSwitcher />
                        </div>

                        {user ? (
                            <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2 gap-lg-3">
                                <span className="fw-medium text-dark small text-center text-lg-start">
                                    Welcome, <span className="fw-bold text-teal">{user.name || user.firstName || 'User'}</span>
                                </span>
                                <button
                                    onClick={handleLogout}
                                    className="btn btn-sm btn-outline-danger rounded-pill px-3 py-2 py-lg-1"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="d-flex flex-column flex-lg-row gap-2">
                                <Link to="/login" className="btn btn-nav-login-new rounded-pill px-4 fw-bold">
                                    Login
                                </Link>
                                <Link to="/register" className="btn btn-nav-register-new rounded-pill px-4 fw-bold shadow-teal">
                                    <i className="bi bi-person-plus me-2"></i>Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
