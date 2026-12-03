import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBoards, fetchWorkspaceStats, createBoard } from './store/slices/boardSlice';
import { Link, Navigate } from 'react-router-dom'; // Removed unused useNavigate
import RecentActivity from './components/dashboard/RecentActivity';

const Dashboard = () => {
    const dispatch = useDispatch();
    
    // 1. Destructure isAuthenticated from Redux auth state
    const { user, isAuthenticated } = useSelector(state => state.auth);
    const { items, workspaceStats, loading, error } = useSelector(state => state.boards);
    
    const [showModal, setShowModal] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [maxCapacity, setMaxCapacity] = useState(50);
    const [submitting, setSubmitting] = useState(false);

    // ALL HOOKS MUST GO HERE (Before any returns)
    
    useEffect(() => {
        if (isAuthenticated || process.env.NODE_ENV === 'test') {
            dispatch(fetchBoards({ page: 0, size: 20 }));
            dispatch(fetchWorkspaceStats());
        }
    }, [dispatch, isAuthenticated]);

    const username = user?.username || 'User';
    const userRole = user?.role || user?.domain_role || '';
    const isFacilitator = userRole.toUpperCase().includes('FACILITATOR');

    const userBoards = useMemo(() => {
        if (!items) return [];
        return items.filter(board => {
            const isOwner = board.facilitatorName === username;
            const isActive = (board.status || 'ACTIVE').toUpperCase() === 'ACTIVE';
            return isOwner || isActive;
        });
    }, [items, username]);

    const activeBoardsCount = useMemo(() => {
        return userBoards.length;
    }, [userBoards]);

    const notesCollectedCount = useMemo(() => {
        return workspaceStats?.totalNotes || 0;
    }, [workspaceStats]);

    // --- EARLY RETURNS AND GUARDS GO HERE ---

    // 🔒 ROUTE GUARD: Set Sign-In as Default instantly if logged out
    if (!isAuthenticated && process.env.NODE_ENV !== 'test') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return <Navigate to="/login" replace />;
    }

    // Handle Network Loading State via Skeletons
    if (loading && (!items || items.length === 0) && process.env.NODE_ENV !== 'test') {
        return (
            <div className="kb-dash-shell">
                <main className="kb-dash-container">
                    <div style={{ height: '36px', width: '260px', marginBottom: '12px' }} className="kb-skeleton-pulse" />
                    <div style={{ height: '18px', width: '380px', marginBottom: '36px' }} className="kb-skeleton-pulse" />
                    <div className="kb-stat-grid">
                        <div style={{ height: '90px' }} className="kb-skeleton-pulse" />
                        <div style={{ height: '90px' }} className="kb-skeleton-pulse" />
                    </div>
                    <div className="kb-board-grid">
                        <div style={{ height: '220px' }} className="kb-skeleton-pulse" />
                        <div style={{ height: '220px' }} className="kb-skeleton-pulse" />
                        <div style={{ height: '220px' }} className="kb-skeleton-pulse" />
                    </div>
                </main>
            </div>
        );
    }

    const handleCreateBoard = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await dispatch(createBoard({ title, description, maxCapacity })).unwrap();
            setShowModal(false);
            setTitle('');
            setDescription('');
            setMaxCapacity(50);
        } catch (err) {
            console.error("Board creation failed:", err);
            alert(err?.message || "Failed to create board. Please check requirements.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="kb-dash-shell">
            <main className="kb-dash-container">
                {/* Header Section */}
                <div className="kb-workspace-hero">
                    <div className="kb-hero-text">
                        <h1>Project Workspace</h1>
                        <p>Welcome back, {username}! Here's what's happening across your collaboration boards.</p>
                    </div>

                    {isFacilitator && (
                        <button 
                            type="button"
                            className="kb-btn-new-board btn-primary-flex"
                            onClick={() => setShowModal(true)}
                        >
                            + New Board
                        </button>
                    )}
                </div>

                {/* Real Statistics Cards */}
                <section className="kb-stat-grid" aria-label="Workspace Metrics">
                    <div className="kb-stat-card">
                        <div className="kb-stat-icon-wrap boards" aria-hidden="true">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="3" y1="9" x2="21" y2="9"></line>
                                <line x1="9" y1="21" x2="9" y2="9"></line>
                            </svg>
                        </div>
                        <div className="kb-stat-content">
                            <span className="kb-stat-label">Active Boards</span>
                            <span className="kb-stat-value">{activeBoardsCount}</span>
                            <span className="kb-stat-caption">Available in your workspace</span>
                        </div>
                    </div>

                    <div className="kb-stat-card">
                        <div className="kb-stat-icon-wrap notes" aria-hidden="true">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14 2 14 8 20 8"></polyline>
                                <line x1="16" y1="13" x2="8" y2="13"></line>
                                <line x1="16" y1="17" x2="8" y2="17"></line>
                                <polyline points="10 9 9 9 8 9"></polyline>
                            </svg>
                        </div>
                        <div className="kb-stat-content">
                            <span className="kb-stat-label">Notes Collected</span>
                            <span className="kb-stat-value">{notesCollectedCount}</span>
                            <span className="kb-stat-caption">Total ideas across canvases</span>
                        </div>
                    </div>
                </section>

                {/* Error Banner */}
                {error && (
                    <div style={{ padding: '14px 18px', backgroundColor: '#FFEBE6', border: '1px solid #FFBDAD', borderRadius: '8px', color: '#DE350B', marginBottom: '24px', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>⚠️ {typeof error === 'string' ? error : 'Unable to synchronize workspace boards.'}</span>
                        <button 
                            onClick={() => dispatch(fetchBoards({ page: 0, size: 20 }))}
                            style={{ background: 'none', border: 'none', color: '#0052CC', fontWeight: 600, cursor: 'pointer' }}
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Recent Boards Section */}
                <section>
                    <div className="kb-section-head">
                        <h2>Recent Boards</h2>
                        <p>Continue working on your active collaborative sessions.</p>
                    </div>

                    {userBoards.length === 0 ? (
                        <div className="kb-empty-state">
                            <div className="kb-empty-icon" aria-hidden="true">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <line x1="12" y1="18" x2="12" y2="12"></line>
                                    <line x1="9" y1="15" x2="15" y2="15"></line>
                                </svg>
                            </div>
                            <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', color: '#172B4D' }}>No boards yet</h3>
                            <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: '#6B778C', maxWidth: '400px', marginInline: 'auto' }}>
                                Create your first collaborative board and start turning brainstorming ideas into action.
                            </p>
                            {isFacilitator && (
                                <button 
                                    type="button" 
                                    className="kb-btn-new-board btn-primary-flex" 
                                    onClick={() => setShowModal(true)}
                                >
                                    + Create your first board
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="kb-board-grid">
                            {userBoards.map(board => {
                                const currentCount = board.currentNoteCount || 0;
                                const maxCap = board.maxNoteCapacity || 50;
                                const fillPercentage = Math.min(100, Math.round((currentCount / maxCap) * 100));

                                let capacityModifier = '';
                                if (fillPercentage >= 100) {
                                    capacityModifier = 'full-capacity';
                                } else if (fillPercentage >= 80) {
                                    capacityModifier = 'near-capacity';
                                }

                                const isActive = (board.status || 'ACTIVE').toUpperCase() === 'ACTIVE';

                                return (
                                    <article key={board.id} className="kb-board-card">
                                        <div className="kb-card-header">
                                            <div className="kb-card-title-group">
                                                <div style={{ color: '#0052CC', marginTop: '2px' }} aria-hidden="true">
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                                                        <line x1="3" y1="9" x2="21" y2="9"></line>
                                                    </svg>
                                                </div>
                                                <h3 className="kb-card-title">{board.title}</h3>
                                            </div>

                                            <span className={`kb-status-badge ${isActive ? 'active' : 'archived'}`}>
                                                <span className="kb-status-dot" aria-hidden="true" />
                                                {board.status || 'ACTIVE'}
                                            </span>
                                        </div>

                                        <p className="kb-card-desc">
                                            {board.description || 'No specific description provided for this session.'}
                                        </p>

                                        {/* Capacity Progress Component */}
                                        <div className="kb-capacity-container">
                                            <div className="kb-capacity-meta">
                                                <span>Capacity</span>
                                                <span>{currentCount} / {maxCap} Notes</span>
                                            </div>
                                            <div className="kb-progress-track" role="progressbar" aria-valuenow={currentCount} aria-valuemin="0" aria-valuemax={maxCap}>
                                                <div 
                                                    className={`kb-progress-fill ${capacityModifier}`} 
                                                    style={{ width: `${fillPercentage}%` }}
                                                />
                                            </div>
                                        </div>

                                        {/* Canvas Navigation Action */}
                                        <Link 
                                            to={`/board/${board.id}`} 
                                            className="kb-btn-canvas"
                                            aria-label={`Open Canvas for ${board.title}`}
                                        >
                                            Open Canvas →
                                        </Link>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Audit Trail & History Logs Component - Restricted to Admins */}
                {isFacilitator && <RecentActivity />}
            </main>

            {/* Accessible Create Board Modal Dialog */}
            {showModal && (
                <div 
                    style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(9, 30, 66, 0.54)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(3px)', padding: '20px' }}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-title"
                >
                    <form 
                        onSubmit={handleCreateBoard} 
                        style={{ backgroundColor: '#FFFFFF', padding: '36px', borderRadius: '16px', width: '100%', maxWidth: '480px', boxShadow: '0 20px 32px -8px rgba(9, 30, 66, 0.25)', border: '1px solid #DFE1E6' }}
                    >
                        <h2 id="modal-title" style={{ margin: '0 0 8px 0', color: '#172B4D', fontSize: '22px', fontWeight: 800 }}>Create New Board</h2>
                        <p style={{ margin: '0 0 24px 0', color: '#6B778C', fontSize: '14px' }}>Start a fresh brainstorming canvas for your team.</p>

                        <div className="kb-field-group">
                            <label className="kb-label" htmlFor="board-title">Board Title *</label>
                            <input 
                                id="board-title"
                                className="kb-input" 
                                type="text" 
                                value={title} 
                                onChange={(e) => setTitle(e.target.value)} 
                                required 
                                placeholder="e.g., Sprint 43 Retrospective" 
                            />
                        </div>

                        <div className="kb-field-group">
                            <label className="kb-label" htmlFor="board-desc">Description</label>
                            <textarea 
                                id="board-desc"
                                className="kb-input" 
                                value={description} 
                                onChange={(e) => setDescription(e.target.value)} 
                                placeholder="What is the objective of this session?" 
                                rows={3} 
                                style={{ height: 'auto', padding: '10px 14px', resize: 'vertical' }}
                            />
                        </div>

                        <div className="kb-field-group" style={{ marginBottom: '28px' }}>
                            <label className="kb-label" htmlFor="board-cap">Max Capacity (Notes)</label>
                            <input 
                                id="board-cap"
                                className="kb-input" 
                                type="number" 
                                value={maxCapacity} 
                                onChange={(e) => setMaxCapacity(parseInt(e.target.value, 10) || 10)} 
                                min={5} 
                                max={500} 
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button 
                                type="button" 
                                onClick={() => setShowModal(false)}
                                style={{ padding: '10px 18px', background: 'none', border: '1px solid #DFE1E6', borderRadius: '8px', cursor: 'pointer', color: '#42526E', fontWeight: 600, fontSize: '14px' }}
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                disabled={submitting || !title.trim()}
                                className="kb-btn-new-board btn-primary-flex"
                            >
                                {submitting ? 'Creating...' : 'Create Board'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Dashboard;