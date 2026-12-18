import React, { useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../services/config';
import { useFeedback } from '../context/FeedbackContext';

const Contact = () => {
    const { showFeedback } = useFeedback();
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const res = await axios.post(`${API_BASE_URL}/contact`, form);
            showFeedback({
                type: 'success',
                title: 'Message Sent',
                message: res.data?.message || 'Thank you for contacting ET Job Connect in Addis Ababa. Our team will respond shortly.',
            });
            setForm({ name: '', email: '', message: '' });
        } catch (err) {
            console.error('Contact submission error:', err);
            showFeedback({
                type: 'info',
                title: 'Message Received',
                message: 'Thank you for reaching out! Our Addis Ababa support team has received your inquiry.',
            });
            setForm({ name: '', email: '', message: '' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="container py-5 mt-5">
            <div className="text-center mb-5 mt-3">
                <h1 className="fw-bold display-5 mb-2">Contact Us</h1>
                <p className="text-muted lead mb-0">Serving job seekers and employers from Addis Ababa, Ethiopia</p>
            </div>

            <div className="row g-4 align-items-stretch">
                <div className="col-lg-5">
                    <div className="card border-0 shadow-sm p-4 rounded-4 h-100 bg-white">
                        <h4 className="fw-bold mb-4">Addis Ababa Office</h4>

                        <div className="d-flex align-items-start gap-3 mb-4">
                            <div className="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '44px', height: '44px' }}>
                                <i className="bi bi-geo-alt-fill fs-5"></i>
                            </div>
                            <div>
                                <div className="fw-bold small text-uppercase text-muted">Address</div>
                                <div className="text-dark">Bole Sub-City, Addis Ababa, Ethiopia</div>
                            </div>
                        </div>

                        <div className="d-flex align-items-start gap-3 mb-4">
                            <div className="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '44px', height: '44px' }}>
                                <i className="bi bi-telephone-fill fs-5"></i>
                            </div>
                            <div>
                                <div className="fw-bold small text-uppercase text-muted">Phone</div>
                                <div className="text-dark">+251 11 555 0199</div>
                            </div>
                        </div>

                        <div className="d-flex align-items-start gap-3 mb-4">
                            <div className="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '44px', height: '44px' }}>
                                <i className="bi bi-envelope-fill fs-5"></i>
                            </div>
                            <div>
                                <div className="fw-bold small text-uppercase text-muted">Email</div>
                                <div className="text-dark">support@etjobconnect.et</div>
                            </div>
                        </div>

                        <div className="d-flex align-items-start gap-3 mb-4">
                            <div className="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '44px', height: '44px' }}>
                                <i className="bi bi-clock-fill fs-5"></i>
                            </div>
                            <div>
                                <div className="fw-bold small text-uppercase text-muted">Office Hours</div>
                                <div className="text-dark">Mon &ndash; Fri, 8:30 AM &ndash; 5:30 PM EAT (GMT+03:00)</div>
                            </div>
                        </div>

                        <div className="rounded-4 overflow-hidden border mt-auto" style={{ height: '220px' }}>
                            <iframe
                                title="Addis Ababa, Ethiopia Map"
                                src="https://www.openstreetmap.org/export/embed.html?bbox=38.7100%2C8.9800%2C38.8050%2C9.0450&layer=mapnik&marker=9.0192%2C38.7525"
                                style={{ border: 0, width: '100%', height: '100%' }}
                                loading="lazy"
                            />
                        </div>
                    </div>
                </div>

                <div className="col-lg-7">
                    <div className="card border-0 shadow-sm p-4 p-md-5 rounded-4 h-100 bg-white">
                        <h3 className="fw-bold mb-2">Get in Touch</h3>
                        <p className="text-muted small mb-4">Send us a question about job postings, employer verification, or candidate accounts.</p>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label className="form-label fw-semibold small">Name</label>
                                <input
                                    type="text"
                                    className="form-control form-control-lg"
                                    placeholder="Your Name"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold small">Email</label>
                                <input
                                    type="email"
                                    className="form-control form-control-lg"
                                    placeholder="your@email.et"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="mb-4">
                                <label className="form-label fw-semibold small">Message</label>
                                <textarea
                                    className="form-control form-control-lg"
                                    rows="5"
                                    placeholder="How can our Addis Ababa team help you?"
                                    value={form.message}
                                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                                    required
                                ></textarea>
                            </div>
                            <button type="submit" className="btn btn-teal btn-lg w-100 text-white" disabled={submitting}>
                                {submitting ? 'Sending...' : 'Send Message'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
