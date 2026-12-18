import React, { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import AuthService from '../services/AuthService';
import FeedbackBanner from './FeedbackBanner';
import { useFeedback } from '../context/FeedbackContext';

const ChangePassword = ({ title = 'Change Password', subtitle = 'Keep your ET Job Connect account secure by using a strong password.' }) => {
    const { showFeedback } = useFeedback();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [banner, setBanner] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setBanner(null);

        if (!currentPassword || !newPassword || !confirmNewPassword) {
            setBanner({
                type: 'warning',
                title: 'Missing Fields',
                message: 'Please fill in your current password, new password, and confirmation.',
            });
            return;
        }

        if (newPassword.length < 6) {
            setBanner({
                type: 'warning',
                title: 'Password Too Short',
                message: 'Your new password must be at least 6 characters long.',
            });
            return;
        }

        if (newPassword !== confirmNewPassword) {
            setBanner({
                type: 'error',
                title: 'Passwords Do Not Match',
                message: 'New password and confirm new password must match.',
            });
            return;
        }

        if (currentPassword === newPassword) {
            setBanner({
                type: 'warning',
                title: 'Choose a Different Password',
                message: 'Your new password must be different from your current password.',
            });
            return;
        }

        try {
            setSubmitting(true);
            const res = await AuthService.changePassword(currentPassword, newPassword, confirmNewPassword);
            const msg = res?.data?.message || 'Your password has been updated successfully.';
            setCurrentPassword('');
            setNewPassword('');
            setConfirmNewPassword('');
            setBanner({
                type: 'success',
                title: 'Password Updated',
                message: msg,
            });
            showFeedback({
                type: 'success',
                title: 'Password Changed',
                message: msg,
            });
        } catch (error) {
            const errMsg =
                error.response?.data?.message ||
                (typeof error.response?.data === 'string' ? error.response.data : null) ||
                'Failed to change password. Please try again.';
            setBanner({
                type: 'error',
                title: 'Unable to Change Password',
                message: errMsg,
            });
            showFeedback({
                type: 'error',
                title: 'Password Change Failed',
                message: errMsg,
                actions: [{ label: 'Try Again', primary: true }],
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="content-card shadow-sm border-0 p-4 rounded-4 bg-white mt-4">
            <div className="d-flex align-items-center gap-2 mb-2">
                <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{ width: '36px', height: '36px', backgroundColor: '#ecfdf5', color: '#078930' }}
                >
                    <i className="bi bi-shield-lock-fill"></i>
                </span>
                <div>
                    <h5 className="fw-bold mb-0">{title}</h5>
                    <p className="text-muted small mb-0">{subtitle}</p>
                </div>
            </div>

            <hr className="my-3" />

            {banner && (
                <FeedbackBanner
                    type={banner.type}
                    title={banner.title}
                    message={banner.message}
                    onClose={() => setBanner(null)}
                />
            )}

            <form onSubmit={handleSubmit} className="row g-3" style={{ maxWidth: '540px' }}>
                <div className="col-12">
                    <label className="form-label small fw-bold">Current Password</label>
                    <div className="input-group">
                        <input
                            type={showCurrent ? 'text' : 'password'}
                            className="form-control"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="Enter current password"
                            required
                        />
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => setShowCurrent(!showCurrent)}
                            aria-label="Toggle current password visibility"
                        >
                            {showCurrent ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>
                </div>

                <div className="col-12">
                    <label className="form-label small fw-bold">New Password</label>
                    <div className="input-group">
                        <input
                            type={showNew ? 'text' : 'password'}
                            className="form-control"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Minimum 6 characters"
                            required
                        />
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => setShowNew(!showNew)}
                            aria-label="Toggle new password visibility"
                        >
                            {showNew ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>
                </div>

                <div className="col-12">
                    <label className="form-label small fw-bold">Confirm New Password</label>
                    <div className="input-group">
                        <input
                            type={showConfirm ? 'text' : 'password'}
                            className="form-control"
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            placeholder="Re-enter new password"
                            required
                        />
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => setShowConfirm(!showConfirm)}
                            aria-label="Toggle confirm password visibility"
                        >
                            {showConfirm ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>
                </div>

                <div className="col-12 pt-2">
                    <button
                        type="submit"
                        className="btn btn-teal text-white fw-bold px-4 rounded-pill"
                        disabled={submitting}
                    >
                        {submitting ? 'Updating...' : 'Update Password'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChangePassword;
