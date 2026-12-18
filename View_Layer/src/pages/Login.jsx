import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useFeedback } from '../context/FeedbackContext'
import AuthService from '../services/AuthService'
import FeedbackBanner from '../components/FeedbackBanner'
import BrandLogo from '../components/BrandLogo'

import { FaEye, FaEyeSlash } from 'react-icons/fa'

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const { showFeedback } = useFeedback();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const user = await AuthService.login(email, password);
            console.log('Login response:', user);
            login(user);

            // Redirection logic (use the same logic as normalizeUser or just check the raw role)
            const rawRole = user.role || (user.roles && user.roles[0]) || '';
            const normalizedRole = rawRole.toString().replace('ROLE_', '').toLowerCase();

            console.log('Raw role:', rawRole);
            console.log('Normalized role:', normalizedRole);

            // Redirect based on role
            if (normalizedRole === 'admin') {
                console.log('Redirecting to admin dashboard');
                navigate('/dashboard/admin');
            } else if (normalizedRole === 'employer') {
                console.log('Redirecting to employer dashboard');
                navigate('/dashboard/employer');
            } else if (normalizedRole === 'jobseeker') {
                console.log('Redirecting to jobseeker dashboard');
                navigate('/dashboard/jobseeker');
            } else {
                console.log('Unknown role, redirecting to home');
                navigate('/');
            }
        } catch (error) {
            const resMessage =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                'Invalid email or password. Please check your credentials and try again.';
            setError(resMessage);
            showFeedback({
                type: 'error',
                title: 'Login Failed',
                message: resMessage,
                actions: [
                    { label: 'Try Again', primary: true },
                ],
            });
        }
    };

    return (
        <div className="container py-5 mt-5">
            <div className="row justify-content-center">
                <div className="col-12 col-sm-10 col-md-7 col-lg-5">
                    <div className="card border-0 shadow p-4 p-sm-5 rounded-4">
                        <div className="text-center mb-4">
                            <BrandLogo size="lg" showSubtext />
                        </div>
                        <h3 className="fw-bold text-center mb-4">Welcome Back</h3>

                        {error && (
                            <FeedbackBanner
                                type="error"
                                title="Authentication Failed"
                                message={error}
                                onClose={() => setError('')}
                            />
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    className="form-control form-control-lg"
                                    value={email}
                                    placeholder="e.g. dawit.tadesse@email.et"
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Password</label>
                                <div className="input-group">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        className="form-control form-control-lg"
                                        value={password}
                                        placeholder="••••••••"
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        className="btn btn-outline-secondary"
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={{ zIndex: 0 }}
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary w-100 btn-lg mb-4 mt-2">Login</button>

                            <p className="text-center text-muted mb-0">Don&apos;t have an account? <Link to="/register" className='text-decoration-none fw-bold'>Sign up</Link></p>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login
