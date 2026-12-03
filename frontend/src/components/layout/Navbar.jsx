import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import SearchCommand from '../common/SearchCommand';

const Navbar = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useSelector((state) => state.auth);
    
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const notifRef = useRef(null);

    useEffect(() => {
        const handleOpenSearch = () => setIsSearchOpen(true);
        document.addEventListener('open-search', handleOpenSearch);
        return () => document.removeEventListener('open-search', handleOpenSearch);
    }, []);

    // Close notifications when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (notifRef.current && !notifRef.current.contains(event.target)) {
                setIsNotifOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const userInitial = (user?.username?.charAt(0) || 'U').toUpperCase();

    return (
        <>
            <nav className="navbar kb-topbar" role="navigation">
                <div className="navbar-brand">
                    <Link to="/" className="kb-brand-wrap">
                        <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect width="32" height="32" rx="8" fill="#0052CC"/>
                            <path d="M10 16C10 12.6863 12.6863 10 16 10C19.3137 10 22 12.6863 22 16C22 19.3137 19.3137 22 16 22" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                            <circle cx="11" cy="21" r="2.5" fill="#36B37E"/>
                            <circle cx="21" cy="21" r="2.5" fill="#FFAB00"/>
                            <circle cx="16" cy="10" r="2" fill="white"/>
                        </svg>
                        <span className="kb-brand-title">KnotBoard</span>
                    </Link>
                </div>
                
                <div className="navbar-menu kb-user-section">
                    {isAuthenticated && user ? (
                        <>
                            {/* Global Search Trigger */}
                            <button 
                                onClick={() => setIsSearchOpen(true)}
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: 'var(--kb-background)', border: '1px solid var(--kb-border)', borderRadius: '6px', cursor: 'pointer', color: 'var(--kb-text-subtle)', fontSize: '13px', fontWeight: 500, transition: 'all 0.15s ease' }}
                                onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--kb-border-focus)'; e.currentTarget.style.color = 'var(--kb-text-heading)'; }}
                                onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--kb-border)'; e.currentTarget.style.color = 'var(--kb-text-subtle)'; }}
                            >
                                🔍 Search... <kbd style={{ padding: '2px 4px', background: 'var(--kb-surface)', borderRadius: '4px', border: '1px solid var(--kb-border)', fontSize: '10px' }}>⌘K</kbd>
                            </button>

                            <div style={{ height: '24px', width: '1px', backgroundColor: 'var(--kb-border)', margin: '0 4px' }} />

                            {/* Notification Bell UI Shell */}
                            <div ref={notifRef} style={{ position: 'relative' }}>
                                <button 
                                    onClick={() => setIsNotifOpen(!isNotifOpen)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', color: 'var(--kb-text-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '6px', transition: 'background-color 0.15s ease' }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--kb-background)'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    aria-label="Notifications"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                                        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                                    </svg>
                                </button>

                                {isNotifOpen && (
                                    <div style={{
                                        position: 'absolute', top: '100%', right: '0', marginTop: '8px', width: '300px',
                                        backgroundColor: 'var(--kb-surface)', border: '1px solid var(--kb-border)', borderRadius: '12px',
                                        boxShadow: '0 12px 24px -6px rgba(9, 30, 66, 0.15), 0 0 1px rgba(9, 30, 66, 0.2)', zIndex: 200,
                                        animation: 'kbFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)', overflow: 'hidden'
                                    }}>
                                        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--kb-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--kb-text-heading)' }}>Notifications</span>
                                        </div>
                                        <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                                            <div style={{ fontSize: '24px', marginBottom: '8px' }}>📭</div>
                                            <p style={{ margin: 0, fontSize: '13px', color: 'var(--kb-text-heading)', fontWeight: 600 }}>You're all caught up!</p>
                                            <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--kb-text-subtle)' }}>New board invites will appear here.</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div style={{ height: '24px', width: '1px', backgroundColor: 'var(--kb-border)', margin: '0 4px' }} />

                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginLeft: '4px' }}>
                                <div className="kb-avatar" aria-hidden="true">
                                    {userInitial}
                                </div>
                                <span style={{ fontSize: '13.5px', color: 'var(--kb-text-subtle)', fontWeight: 500 }}>
                                    Signed in as <strong style={{ color: 'var(--kb-text-heading)' }}>{user.username}</strong>
                                </span>
                            </div>
                            
                            {user.role === 'FACILITATOR' && (
                                <Link to="/admin" className="kb-header-btn">
                                    Settings
                                </Link>
                            )}
                            
                            <button 
                                onClick={handleLogout}
                                className="kb-header-btn danger"
                                style={{ backgroundColor: 'var(--kb-danger)', color: '#FFFFFF', fontWeight: 600, padding: '6px 14px', borderRadius: '6px' }}
                            >
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="kb-primary-cta" style={{ height: '36px', padding: '0 16px', width: 'auto' }}>
                            Sign In
                        </Link>
                    )}
                </div>
            </nav>

            <SearchCommand isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
        </>
    );
};

export default Navbar;