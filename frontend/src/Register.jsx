import React, { useState, useMemo } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState('FACILITATOR');
    const [loading, setLoading] = useState(false);

    // Password validation requirements
    const rules = useMemo(() => ({
        length: password.length >= 8,
        upper: /[A-Z]/.test(password),
        lower: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    }), [password]);

    const passedCount = useMemo(() => {
        return Object.values(rules).filter(Boolean).length;
    }, [rules]);

    const isPasswordValid = passedCount === 5;

    // Password strength level calculator
    const strengthLabel = useMemo(() => {
        if (password.length === 0) return { label: '', color: '#DFE1E6', segments: 0 };
        if (passedCount <= 2) return { label: 'Weak', color: '#DE350B', segments: 1 };
        if (passedCount <= 4) return { label: 'Fair', color: '#FFAB00', segments: 2 };
        return { label: 'Strong', color: '#00875A', segments: 3 };
    }, [password, passedCount]);

    const handleRegister = async (e) => {
        e.preventDefault();

        if (!isPasswordValid) {
            alert("Please ensure your password satisfies all security criteria.");
            return;
        }

        setLoading(true);

        const payload = {
            username: username.trim(),
            email: email.trim(),
            password: password,
            role: role
        };

        try {
            await axios.post("http://localhost:8081/api/auth/register", payload);
            alert("Registration Successful! Welcome to KnotBoard.");
            navigate('/login');
        } catch (err) {
            console.error("Registration Error:", err);
            const serverMsg = err.response?.data?.message || err.message || "";
            if (serverMsg.toLowerCase().includes("duplicate") || err.response?.status === 500) {
                alert("Registration Failed: Username or email is already taken!");
            } else {
                alert("Registration Failed: Please verify your submission details.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="kb-page-shell">
            {/* Background Texture Underlay */}
            <div className="kb-bg-underlay" aria-hidden="true" />

            {/* Top Navigation */}
            <header className="kb-topbar">
                <Link to="/" className="kb-brand-wrap">
                    {/* SVG Knot Icon */}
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
                    Already have an account?{' '}
                    <Link to="/login" style={{ color: '#0052CC', fontWeight: 700, textDecoration: 'none', marginLeft: '4px' }}>
                        Sign in
                    </Link>
                </div>
            </header>

            {/* Main Application Container */}
            <main className="kb-auth-main">
                {/* Left Hero Branding Section */}
                <section className="kb-hero-panel">
                    <div>
                        <span className="kb-eyebrow">
                            <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', backgroundColor: '#0052CC' }}></span>
                            COLLABORATION • MADE SIMPLE
                        </span>
                        <h1 className="kb-hero-title" style={{ marginTop: '10px' }}>
                            Turn ideas into action, together.
                        </h1>
                        <p className="kb-hero-description" style={{ marginTop: '14px' }}>
                            Bring your team together, organize ideas, and turn brainstorming sessions into meaningful outcomes with KnotBoard.
                        </p>
                    </div>

                    {/* CSS-Simulated Digital Whiteboard Canvas */}
                    <div className="kb-canvas-mockup" aria-hidden="true">
                        <div className="kb-mockup-topbar">
                            <div className="kb-mockup-dots">
                                <span />
                                <span />
                                <span />
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: 600, color: '#6B778C' }}>Sprint 42 Ideation Canvas</span>
                            <div style={{ display: 'flex', gap: '4px' }}>
                                <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#0052CC', display: 'inline-block' }}></span>
                                <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#36B37E', display: 'inline-block' }}></span>
                            </div>
                        </div>
                        <div className="kb-mockup-body">
                            {/* Sticky Note 1 */}
                            <div className="kb-canvas-note" style={{ top: 24, left: 32, width: 120, backgroundColor: '#FFF0B3', transform: 'rotate(-2deg)' }}>
                                📌 Audit Session Rules
                                <div style={{ fontSize: '9.5px', color: '#6B778C', marginTop: 4 }}>Facilitator Note</div>
                            </div>
                            
                            {/* Sticky Note 2 */}
                            <div className="kb-canvas-note" style={{ top: 70, left: 195, width: 130, backgroundColor: '#E3FCEF', transform: 'rotate(1.5deg)' }}>
                                💡 JWT Auth Guard
                                <div style={{ fontSize: '9.5px', color: '#006644', marginTop: 4 }}>High Priority</div>
                            </div>

                            {/* Sticky Note 3 */}
                            <div className="kb-canvas-note" style={{ top: 120, left: 70, width: 140, backgroundColor: '#DEEBFF', transform: 'rotate(-1deg)' }}>
                                🎯 Dynamic Retrospective
                                <div style={{ fontSize: '9.5px', color: '#0747A6', marginTop: 4 }}>Contributor Active</div>
                            </div>

                            {/* Sticky Note 4 */}
                            <div className="kb-canvas-note" style={{ top: 40, right: 30, width: 110, backgroundColor: '#FFEBE6', transform: 'rotate(2.5deg)' }}>
                                ⚡ Real-Time WebSockets
                                <div style={{ fontSize: '9.5px', color: '#BF2600', marginTop: 4 }}>Ready for review</div>
                            </div>
                        </div>
                    </div>

                    {/* Value Proposition Pills */}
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

                {/* Right Registration Form */}
                <section className="kb-form-card">
                    <header style={{ marginBottom: '22px' }}>
                        <h2 style={{ margin: '0 0 6px 0', fontSize: '24px', fontWeight: 800, color: '#172B4D', letterSpacing: '-0.4px' }}>
                            Create your KnotBoard account
                        </h2>
                        <p style={{ margin: 0, fontSize: '13.5px', color: '#6B778C' }}>
                            Start collaborating with your team in minutes.
                        </p>
                    </header>

                    <form onSubmit={handleRegister} noValidate>
                        {/* Name & Email Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div className="kb-field-group">
                                <label className="kb-label" htmlFor="reg-username">Username</label>
                                <input
                                    id="reg-username"
                                    type="text"
                                    className="kb-input"
                                    placeholder="e.g., Alex"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    autoComplete="username"
                                />
                            </div>

                            <div className="kb-field-group">
                                <label className="kb-label" htmlFor="reg-email">Email (Gmail)</label>
                                <input
                                    id="reg-email"
                                    type="email"
                                    className="kb-input"
                                    placeholder="alex@gmail.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        {/* Password Field + Visibility Toggle */}
                        <div className="kb-field-group">
                            <label className="kb-label" htmlFor="reg-password">Password</label>
                            <div className="kb-input-wrap">
                                <input
                                    id="reg-password"
                                    type={showPassword ? "text" : "password"}
                                    className="kb-input"
                                    placeholder="Create password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="new-password"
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

                            {/* Password Checklist & Strength Display */}
                            {password.length > 0 && (
                                <div className="kb-pwd-panel">
                                    <div className="kb-strength-row">
                                        <span style={{ fontSize: '11px', fontWeight: 600, color: '#42526E' }}>
                                            Strength: <strong style={{ color: strengthLabel.color }}>{strengthLabel.label}</strong>
                                        </span>
                                        <div className="kb-strength-bars">
                                            {[1, 2, 3].map((seg) => (
                                                <div
                                                    key={seg}
                                                    className="kb-strength-segment"
                                                    style={{
                                                        backgroundColor: seg <= strengthLabel.segments ? strengthLabel.color : '#DFE1E6'
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <div className="kb-rule-grid">
                                        <span className="kb-rule-item" style={{ color: rules.length ? '#00875A' : '#6B778C' }}>
                                            {rules.length ? '✓' : '•'} 8+ characters
                                        </span>
                                        <span className="kb-rule-item" style={{ color: rules.upper ? '#00875A' : '#6B778C' }}>
                                            {rules.upper ? '✓' : '•'} Uppercase letter
                                        </span>
                                        <span className="kb-rule-item" style={{ color: rules.lower ? '#00875A' : '#6B778C' }}>
                                            {rules.lower ? '✓' : '•'} Lowercase letter
                                        </span>
                                        <span className="kb-rule-item" style={{ color: rules.number ? '#00875A' : '#6B778C' }}>
                                            {rules.number ? '✓' : '•'} Number
                                        </span>
                                        <span className="kb-rule-item" style={{ color: rules.special ? '#00875A' : '#6B778C', gridColumn: 'span 2' }}>
                                            {rules.special ? '✓' : '•'} Special character (!@#$%^&*)
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Account Type Selection */}
                        <div className="kb-field-group" style={{ marginTop: '6px' }}>
                            <label className="kb-label">Account Role</label>
                            <div className="kb-role-cards">
                                {/* Option 1: Facilitator */}
                                <button
                                    type="button"
                                    className={`kb-role-option ${role === 'FACILITATOR' ? 'selected' : ''}`}
                                    onClick={() => setRole('FACILITATOR')}
                                >
                                    <div className="kb-role-badge-text">
                                        <span>👑</span> Facilitator
                                    </div>
                                    <span className="kb-role-desc">Host & manage workspace sessions</span>
                                </button>

                                {/* Option 2: Contributor */}
                                <button
                                    type="button"
                                    className={`kb-role-option ${role === 'CONTRIBUTOR' ? 'selected' : ''}`}
                                    onClick={() => setRole('CONTRIBUTOR')}
                                >
                                    <div className="kb-role-badge-text">
                                        <span>✍️</span> Contributor
                                    </div>
                                    <span className="kb-role-desc">Add & organize ideas on the board</span>
                                </button>

                                {/* Option 3: Stakeholder */}
                                <button
                                    type="button"
                                    className={`kb-role-option ${role === 'STAKEHOLDER' ? 'selected' : ''}`}
                                    onClick={() => setRole('STAKEHOLDER')}
                                >
                                    <div className="kb-role-badge-text">
                                        <span>👁️</span> Stakeholder
                                    </div>
                                    <span className="kb-role-desc">Review and observe active progress</span>
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="kb-primary-cta"
                            disabled={loading || (password.length > 0 && !isPasswordValid)}
                            style={{ marginTop: '18px' }}
                        >
                            {loading ? (
                                <>
                                    <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid #FFFFFF', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                                    Creating account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>

                    <footer style={{ marginTop: '22px', textAlign: 'center' }}>
                        <p style={{ margin: 0, fontSize: '13px', color: '#6B778C' }}>
                            By joining, you agree to the KnotBoard Collaboration Terms.
                        </p>
                    </footer>
                </section>
            </main>

            {/* Inline Spin Animation Keyframe */}
            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default Register;