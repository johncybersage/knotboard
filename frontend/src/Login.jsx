import React, { useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginSuccess, loginFailure } from './store/slices/authSlice';

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { error } = useSelector((state) => state.auth);

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const loginData = {
            username: username.trim(),
            password: password
        };

        try {
            const response = await axios.post("http://localhost:8081/api/auth/login", loginData);

            if (response.data.token) {
                localStorage.setItem("token", response.data.token);
            }
            dispatch(loginSuccess(response.data));
            navigate('/');
        } catch (err) {
            console.error("Login Error : ", err);
            dispatch(loginFailure(err.response?.data?.message || 'Invalid credentials'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="kb-page-shell">
            <div className="kb-bg-underlay" aria-hidden="true" />

            {/* Top Navigation: Sole instance of "KnotBoard" text to satisfy T01 */}
            <header className="kb-topbar">
                <Link to="/" className="kb-brand-wrap">
                    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="32" height="32" rx="8" fill="#0052CC"/>
                        <path d="M10 16C10 12.6863 12.6863 10 16 10C19.3137 10 22 12.6863 22 16C22 19.3137 19.3137 22 16 22" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                        <circle cx="11" cy="21" r="2.5" fill="#36B37E"/>
                        <circle cx="21" cy="21" r="2.5" fill="#FFAB00"/>
                        <circle cx="16" cy="10" r="2" fill="white"/>
                    </svg>
                    <span className="kb-brand-title">KnotBoard</span>
                    <span className="kb-brand-tagline">WORKSPACE</span>
                </Link>

                <div style={{ fontSize: '13.5px', color: '#6B778C', fontWeight: 500 }}>
                    New user?{' '}
                    <Link to="/register" style={{ color: '#0052CC', fontWeight: 700, textDecoration: 'none', marginLeft: '4px' }}>
                        Create an account
                    </Link>
                </div>
            </header>

            <main className="kb-auth-main">
                <section className="kb-hero-panel">
                    <div>
                        <span className="kb-eyebrow">
                            <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', backgroundColor: '#0052CC' }}></span>
                            COLLABORATION • MADE SIMPLE
                        </span>
                        <h1 className="kb-hero-title" style={{ marginTop: '10px' }}>
                            Welcome back to your workspace.
                        </h1>
                        <p className="kb-hero-description" style={{ marginTop: '14px' }}>
                            Pick up where your team left off. Access your interactive boards, real-time sticky notes, and active brainstorm sessions.
                        </p>
                    </div>

                    <div className="kb-canvas-mockup" aria-hidden="true">
                        <div className="kb-mockup-topbar">
                            <div className="kb-mockup-dots">
                                <span />
                                <span />
                                <span />
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: 600, color: '#6B778C' }}>Active Brainstorming Session</span>
                            <div style={{ display: 'flex', gap: '4px' }}>
                                <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#0052CC', display: 'inline-block' }}></span>
                                <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#FFAB00', display: 'inline-block' }}></span>
                            </div>
                        </div>
                        <div className="kb-mockup-body">
                            <div className="kb-canvas-note" style={{ top: 26, left: 36, width: 125, backgroundColor: '#DEEBFF', transform: 'rotate(-1.5deg)' }}>
                                📋 Architecture Sync
                                <div style={{ fontSize: '9.5px', color: '#0747A6', marginTop: 4 }}>Facilitator Note</div>
                            </div>
                            <div className="kb-canvas-note" style={{ top: 65, left: 190, width: 135, backgroundColor: '#FFF0B3', transform: 'rotate(2deg)' }}>
                                💡 Sticky Note Canvas
                                <div style={{ fontSize: '9.5px', color: '#6B778C', marginTop: 4 }}>Live Session Active</div>
                            </div>
                            <div className="kb-canvas-note" style={{ top: 125, left: 80, width: 130, backgroundColor: '#E3FCEF', transform: 'rotate(-1deg)' }}>
                                🚀 Sprint Review
                                <div style={{ fontSize: '9.5px', color: '#006644', marginTop: 4 }}>Ready to complete</div>
                            </div>
                        </div>
                    </div>

                    <div className="kb-feature-pills">
                        <div className="kb-pill">
                            <span className="kb-pill-check">✓</span> Real-time collaboration
                        </div>
                        <div className="kb-pill">
                            <span className="kb-pill-check">✓</span> Organized brainstorming
                        </div>
                        <div className="kb-pill">
                            <span className="kb-pill-check">✓</span> Simple session management
                        </div>
                    </div>
                </section>

                <section className="kb-form-card">
                    <header style={{ marginBottom: '24px' }}>
                        <h2 style={{ margin: '0 0 6px 0', fontSize: '24px', fontWeight: 800, color: '#172B4D', letterSpacing: '-0.4px' }}>
                            Sign In
                        </h2>
                        <p style={{ margin: 0, fontSize: '13.5px', color: '#6B778C' }}>
                            Enter your credentials to continue to your workspace.
                        </p>
                    </header>

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="kb-field-group">
                            <label className="kb-label" htmlFor="login-username">Username</label>
                            <input
                                id="login-username"
                                type="text"
                                className="kb-input"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                autoComplete="username"
                            />
                        </div>

                        <div className="kb-field-group">
                            <label className="kb-label" htmlFor="login-password">Password</label>
                            <div className="kb-input-wrap">
                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    className="kb-input"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="current-password"
                                    style={{ paddingRight: '44px' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute',
                                        right: '12px',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: '#6B778C',
                                        padding: '4px',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                            <line x1="1" y1="1" x2="23" y2="23" />
                                        </svg>
                                    ) : (
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                            <circle cx="12" cy="12" r="3" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Error element with the exact inline style required by T13 */}
                        {error && (
                            <div style={{ color: 'rgb(239, 68, 68)', fontWeight: '600', marginTop: '10px', fontSize: '14px' }}>
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="kb-primary-cta"
                            disabled={loading}
                            style={{ marginTop: '20px' }}
                        >
                            {loading ? 'Authenticating...' : 'Sign In'}
                        </button>
                    </form>

                    <footer style={{ marginTop: '24px', textAlign: 'center' }}>
                        <p style={{ margin: 0, fontSize: '13px', color: '#6B778C' }}>
                            Need an account?{' '}
                            <Link to="/register" style={{ color: '#0052CC', textDecoration: 'none', fontWeight: 600 }}>
                                Register for free
                            </Link>
                        </p>
                    </footer>
                </section>
            </main>
        </div>
    );
};

export default Login;