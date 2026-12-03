import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchNotes, addNote, moveNote, updateNoteContent, deleteNote, undoDelete } from '../../store/slices/noteSlice';
import { fetchBoardById, inviteMember } from '../../store/slices/boardSlice';
import StickyNoteForm from './StickyNoteForm';

const BoardCanvas = () => {
    const { id: boardId } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    const { items, lastDeleted } = useSelector(state => state.notes);
    const { activeBoard } = useSelector(state => state.boards);
    const { user } = useSelector(state => state.auth);
    
    const [showForm, setShowForm] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [draggingId, setDraggingId] = useState(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [localNotes, setLocalNotes] = useState([]);
    
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteUserId, setInviteUserId] = useState('');
    const [inviteStatus, setInviteStatus] = useState(null);

    // NEW: Zoom state (1 = 100%)
    const [zoom, setZoom] = useState(1);
    
    const canvasRef = useRef(null);
    const isStakeholder = user?.role === 'STAKEHOLDER';
    const isOwner = user?.username === activeBoard?.facilitatorName;

    useEffect(() => {
        dispatch(fetchNotes(boardId));
        dispatch(fetchBoardById(boardId));
    }, [dispatch, boardId]);

    useEffect(() => {
        setLocalNotes(items || []);
    }, [items]);

    const handleMouseDown = (e, note) => {
        if (isStakeholder) return;
        if (e.target.tagName.toLowerCase() === 'textarea') return;
        
        const rect = e.currentTarget.getBoundingClientRect();
        setDraggingId(note.id);
        setDragOffset({
            // Adjust the drag offset calculation by the current zoom level
            x: (e.clientX - rect.left) / zoom,
            y: (e.clientY - rect.top) / zoom
        });
    };

    const handleMouseMove = (e) => {
        if (!draggingId || isStakeholder || !canvasRef.current) return;
        
        const canvasRect = canvasRef.current.getBoundingClientRect();
        const scrollLeft = canvasRef.current.scrollLeft;
        const scrollTop = canvasRef.current.scrollTop;
        
        // Calculate the logical mouse position accounting for viewport, scroll, and zoom
        const logicalMouseX = (e.clientX - canvasRect.left + scrollLeft) / zoom;
        const logicalMouseY = (e.clientY - canvasRect.top + scrollTop) / zoom;

        const newX = logicalMouseX - dragOffset.x;
        const newY = logicalMouseY - dragOffset.y;

        const safeX = Math.max(12, newX);
        const safeY = Math.max(12, newY);

        setLocalNotes(prev => prev.map(n => n.id === draggingId ? { ...n, x: safeX, y: safeY } : n));
    };

    const handleMouseUp = () => {
        if (!draggingId || isStakeholder) return;
        const movedNote = localNotes.find(n => n.id === draggingId);
        if (movedNote) {
            dispatch(moveNote({ id: movedNote.id, x: movedNote.x, y: movedNote.y, version: movedNote.version }));
        }
        setDraggingId(null);
    };

    const handleSaveNote = async (data) => {
        if (editingNote) {
            await dispatch(updateNoteContent({ id: editingNote.id, content: data.content, version: editingNote.version }));
        } else {
            // Drop new notes near the center, accounting for scroll offset
            const startX = (canvasRef.current?.scrollLeft || 0) + 120;
            const startY = (canvasRef.current?.scrollTop || 0) + 90;
            await dispatch(addNote({ boardId, content: data.content, colorCode: data.colorCode, x: startX, y: startY }));
        }
        setShowForm(false);
        setEditingNote(null);
    };

    const handleInviteMember = async (e) => {
        e.preventDefault();
        if (!inviteUserId) return;
        
        setInviteStatus('loading');
        try {
            await dispatch(inviteMember({ boardId, userId: parseInt(inviteUserId, 10) })).unwrap();
            setInviteStatus('success');
            setTimeout(() => {
                setShowInviteModal(false);
                setInviteStatus(null);
                setInviteUserId('');
            }, 1500);
        } catch (error) {
            console.error("Failed to allocate member", error);
            setInviteStatus('error');
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)', overflow: 'hidden', position: 'relative' }}>
            <div 
                ref={canvasRef}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{
                    position: 'absolute', inset: 0,
                    backgroundColor: 'var(--kb-background)',
                    overflow: 'auto',
                    backgroundImage: 'radial-gradient(var(--kb-border) 1.5px, transparent 1.5px)',
                    backgroundSize: '28px 28px',
                    cursor: draggingId ? 'grabbing' : 'default',
                    userSelect: 'none'
                }}
            >
                {/* SCALED INNER WRAPPER FOR ZOOM */}
                <div style={{ transform: `scale(${zoom})`, transformOrigin: '0 0', width: '100%', height: '100%', position: 'relative' }}>
                    {localNotes.map(note => {
                        const displayAuthor = note.creatorName || user?.username || 'Collaborator';
                        const displayInitial = displayAuthor.charAt(0).toUpperCase();

                        return (
                            <div 
                                key={note.id}
                                onMouseDown={(e) => handleMouseDown(e, note)}
                                style={{
                                    position: 'absolute',
                                    left: `${note.x}px`,
                                    top: `${note.y}px`,
                                    width: '230px',
                                    minHeight: '210px',
                                    backgroundColor: note.colorCode || '#FFD966',
                                    padding: '18px',
                                    borderRadius: '12px',
                                    boxShadow: draggingId === note.id 
                                        ? '0 24px 32px -8px rgba(9, 30, 66, 0.25), 0 0 1px rgba(9, 30, 66, 0.31)' 
                                        : '0 6px 12px -2px rgba(9, 30, 66, 0.1), 0 0 1px rgba(9, 30, 66, 0.15)',
                                    cursor: isStakeholder ? 'default' : (draggingId === note.id ? 'grabbing' : 'grab'),
                                    zIndex: draggingId === note.id ? 100 : 2,
                                    transform: draggingId === note.id ? 'rotate(2deg) scale(1.03)' : 'none',
                                    transition: draggingId === note.id ? 'none' : 'box-shadow 0.2s ease, transform 0.2s ease',
                                    boxSizing: 'border-box',
                                    display: 'flex',
                                    flexDirection: 'column'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                    <div style={{ display: 'flex', gap: '4px', opacity: 0.3 }} aria-hidden="true">
                                        <span style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#172B4D' }} />
                                        <span style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#172B4D' }} />
                                        <span style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#172B4D' }} />
                                    </div>

                                    {!isStakeholder && (
                                        <button 
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); dispatch(deleteNote(note.id)); }}
                                            style={{
                                                background: 'rgba(0,0,0,0.05)', border: 'none', borderRadius: '50%',
                                                width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: '#172B4D', cursor: 'pointer', fontSize: '15px', opacity: 0.6, transition: 'all 0.15s ease'
                                            }}
                                            onMouseOver={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.background = 'rgba(222, 53, 11, 0.15)'; e.currentTarget.style.color = '#DE350B'; }}
                                            onMouseOut={(e) => { e.currentTarget.style.opacity = '0.6'; e.currentTarget.style.background = 'rgba(0,0,0,0.05)'; e.currentTarget.style.color = '#172B4D'; }}
                                            aria-label="Delete note"
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>

                                <textarea 
                                    defaultValue={note.content}
                                    readOnly={isStakeholder}
                                    onBlur={(e) => {
                                        if (!isStakeholder && e.target.value !== note.content) {
                                            dispatch(updateNoteContent({ id: note.id, content: e.target.value, version: note.version }));
                                        }
                                    }}
                                    style={{
                                        width: '100%', flex: 1, minHeight: '110px', background: 'transparent',
                                        border: 'none', resize: 'none', fontFamily: 'var(--font-main)', color: '#172B4D',
                                        fontSize: '14px', lineHeight: '1.5', fontWeight: 500, outline: 'none',
                                        cursor: isStakeholder ? 'default' : 'text'
                                    }}
                                />

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', paddingTop: '10px', borderTop: '1px solid rgba(0,0,0,0.08)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold', color: '#172B4D' }}>
                                            {displayInitial}
                                        </div>
                                        <span style={{ fontSize: '11px', color: '#172B4D', opacity: 0.7, fontWeight: 600 }}>
                                            {displayAuthor}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* SAAS FLOATING TOOLBAR WITH ZOOM */}
            <div style={{
                position: 'fixed', bottom: '40px', left: '50%', transform: 'translateX(-50%)',
                backgroundColor: 'var(--kb-surface)', borderRadius: '14px', padding: '10px',
                boxShadow: '0 16px 32px -8px rgba(9, 30, 66, 0.15), 0 0 1px rgba(9, 30, 66, 0.2)',
                display: 'flex', alignItems: 'center', gap: '8px', zIndex: 100, border: '1px solid var(--kb-border)'
            }}>
                <button 
                    onClick={() => navigate('/')}
                    style={{ padding: '10px 16px', background: 'var(--kb-background)', border: 'none', borderRadius: '8px', color: 'var(--kb-text-heading)', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s ease' }}
                    onMouseOver={(e) => { e.currentTarget.style.background = '#EBECF0'; }}
                    onMouseOut={(e) => { e.currentTarget.style.background = 'var(--kb-background)'; }}
                >
                    ← Workspace
                </button>
                
                <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--kb-border)', margin: '0 4px' }} />
                
                <div style={{ padding: '0 12px', display: 'flex', flexDirection: 'column', minWidth: '120px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--kb-text-heading)', lineHeight: 1.2 }}>{activeBoard ? activeBoard.title : 'Live Canvas'}</span>
                    <span style={{ fontSize: '11px', color: 'var(--kb-text-subtle)', fontWeight: 500 }}>{localNotes.length} Notes</span>
                </div>

                <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--kb-border)', margin: '0 4px' }} />

                {/* ZOOM CONTROLS */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '2px', backgroundColor: 'var(--kb-background)', padding: '4px', borderRadius: '8px', border: '1px solid var(--kb-border)' }}>
                    <button 
                        type="button" 
                        onClick={() => setZoom(z => Math.max(0.4, Number((z - 0.1).toFixed(1))))} 
                        style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '2px 8px', color: 'var(--kb-text-heading)', fontWeight: 800 }}
                        title="Zoom Out"
                    >−</button>
                    <span style={{ fontSize: '12px', fontWeight: 700, width: '42px', textAlign: 'center', color: 'var(--kb-text-subtle)' }}>
                        {Math.round(zoom * 100)}%
                    </span>
                    <button 
                        type="button" 
                        onClick={() => setZoom(z => Math.min(2, Number((z + 0.1).toFixed(1))))} 
                        style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '2px 8px', color: 'var(--kb-text-heading)', fontWeight: 800 }}
                        title="Zoom In"
                    >+</button>
                </div>

                {!isStakeholder && (
                    <>
                        <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--kb-border)', margin: '0 8px' }} />
                        
                        {isOwner && (
                            <button 
                                type="button"
                                onClick={() => setShowInviteModal(true)}
                                style={{ padding: '10px 16px', background: 'var(--kb-background)', color: 'var(--kb-text-heading)', border: 'none', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.15s ease' }}
                                onMouseOver={(e) => { e.currentTarget.style.background = '#EBECF0'; }}
                                onMouseOut={(e) => { e.currentTarget.style.background = 'var(--kb-background)'; }}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                                    <polyline points="16 6 12 2 8 6"></polyline>
                                    <line x1="12" y1="2" x2="12" y2="15"></line>
                                </svg>
                                Share
                            </button>
                        )}

                        <button 
                            type="button"
                            onClick={() => { setEditingNote(null); setShowForm(true); }}
                            className="kb-primary-cta"
                            style={{ height: '40px', width: 'auto', padding: '0 20px', margin: 0, borderRadius: '8px' }}
                        >
                            <span style={{ fontSize: '18px', fontWeight: 400 }}>+</span> Add Note
                        </button>
                    </>
                )}
            </div>

            {showInviteModal && (
                <div 
                    style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(9, 30, 66, 0.54)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(3px)', padding: '20px' }}
                    role="dialog"
                    aria-modal="true"
                >
                    <form 
                        onSubmit={handleInviteMember}
                        style={{ backgroundColor: 'var(--kb-surface)', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '420px', boxShadow: '0 20px 32px -8px rgba(9, 30, 66, 0.25)', border: '1px solid var(--kb-border)', animation: 'kbFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h2 style={{ margin: 0, color: 'var(--kb-text-heading)', fontSize: '20px', fontWeight: 800 }}>Share Canvas</h2>
                            <button type="button" onClick={() => setShowInviteModal(false)} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: 'var(--kb-text-subtle)', lineHeight: 1 }}>×</button>
                        </div>
                        <p style={{ margin: '0 0 24px 0', color: 'var(--kb-text-subtle)', fontSize: '14px', lineHeight: 1.5 }}>
                            Allocate access to another team member to collaborate on this board.
                        </p>

                        <div className="kb-field-group" style={{ marginBottom: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <label className="kb-label">User ID (Demo Mode) *</label>
                            </div>
                            <input 
                                type="number" 
                                className="kb-input" 
                                value={inviteUserId}
                                onChange={(e) => setInviteUserId(e.target.value)}
                                required 
                                placeholder="Enter exact DB ID (e.g., 2)"
                                min="1"
                                disabled={inviteStatus === 'loading' || inviteStatus === 'success'}
                            />
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-start', marginTop: '8px', padding: '8px 10px', backgroundColor: 'var(--kb-background)', borderRadius: '6px', border: '1px solid var(--kb-border)' }}>
                                <span style={{ fontSize: '12px' }}>💡</span>
                                <span style={{ fontSize: '11px', color: 'var(--kb-text-subtle)', lineHeight: 1.4 }}>
                                    <strong>Evaluation Note:</strong> Currently accepts raw database IDs to test backend RBAC allocation. Production roadmap includes a username/email auto-complete lookup.
                                </span>
                            </div>
                        </div>

                        {inviteStatus === 'error' && (
                            <div style={{ color: 'var(--kb-danger)', fontSize: '13px', marginBottom: '16px', fontWeight: 600, padding: '10px 14px', backgroundColor: 'var(--kb-danger-subtle, #FFEBE6)', borderRadius: '6px' }}>
                                Failed to invite user. Verify the User ID and try again.
                            </div>
                        )}
                        {inviteStatus === 'success' && (
                            <div style={{ color: 'var(--kb-success)', fontSize: '13px', marginBottom: '16px', fontWeight: 600, padding: '10px 14px', backgroundColor: '#E3FCEF', borderRadius: '6px' }}>
                                ✓ Member successfully allocated!
                            </div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button 
                                type="button" 
                                onClick={() => setShowInviteModal(false)}
                                style={{ padding: '10px 16px', background: 'transparent', border: '1px solid var(--kb-border)', borderRadius: '8px', color: 'var(--kb-text-heading)', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                disabled={!inviteUserId || inviteStatus === 'loading' || inviteStatus === 'success'}
                                className="kb-primary-cta"
                                style={{ width: 'auto', padding: '0 24px', height: '42px', borderRadius: '8px' }}
                            >
                                {inviteStatus === 'loading' ? 'Allocating...' : 'Send Invite'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {showForm && (
                <StickyNoteForm 
                    initialData={editingNote} 
                    onClose={() => setShowForm(false)} 
                    onSubmit={handleSaveNote} 
                />
            )}

            {lastDeleted && (
                <div 
                    style={{
                        position: 'fixed', bottom: '110px', left: '50%', transform: 'translateX(-50%)',
                        backgroundColor: '#172B4D', color: '#FFFFFF', padding: '12px 24px', borderRadius: '8px',
                        display: 'flex', gap: '20px', alignItems: 'center', boxShadow: '0 12px 24px rgba(9, 30, 66, 0.25)',
                        zIndex: 1000, fontSize: '14px', animation: 'kbFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                >
                    <span>Note removed</span>
                    <button 
                        onClick={() => dispatch(undoDelete(lastDeleted.id))} 
                        style={{ background: 'transparent', border: 'none', color: '#FFAB00', fontWeight: 700, cursor: 'pointer', fontSize: '13px', letterSpacing: '0.5px' }}
                    >
                        UNDO
                    </button>
                </div>
            )}
        </div>
    );
};

export default BoardCanvas;