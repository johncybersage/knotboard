import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBoards } from '../../store/slices/boardSlice';
import boardService from '../../services/boardService';
import { useNavigate } from 'react-router-dom';

const FacilitatorSettings = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items, loading } = useSelector(state => state.boards);
    const { user } = useSelector(state => state.auth);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        if (user?.role !== 'FACILITATOR') {
            navigate('/');
            return;
        }
        dispatch(fetchBoards({ page: 0, size: 50 }));
    }, [dispatch, user, navigate]);

    const showToast = (msg, isError = false) => {
        setToast({ msg, isError });
        setTimeout(() => setToast(null), 3000);
    };

    const handleUpdateCapacity = async (boardId, capacity) => {
        try {
            await boardService.updateSettings(boardId, capacity, null);
            showToast("Capacity updated successfully!");
            dispatch(fetchBoards({ page: 0, size: 50 }));
        } catch (error) {
            showToast("Failed to update capacity", true);
        }
    };

    const handleArchiveBoard = async (board) => {
        try {
            const currentCap = board.maxNoteCapacity || 50;
            await boardService.updateSettings(board.id, currentCap, "ARCHIVED");
            showToast("Board archived!");
            dispatch(fetchBoards({ page: 0, size: 50 }));
        } catch (error) {
            showToast("Failed to archive board", true);
        }
    };

    const handleDeleteBoard = async (boardId, title) => {
        if (!window.confirm(`Are you sure you want to permanently delete "${title}"? This cannot be undone.`)) {
            return;
        }

        try {
            if (boardService.deleteBoard) {
                await boardService.deleteBoard(boardId);
            } else {
                // Direct fallback call if service method isn't declared
                await fetch(`http://localhost:8081/api/boards/${boardId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
            }
            showToast(`Board "${title}" deleted permanently!`);
            dispatch(fetchBoards({ page: 0, size: 50 }));
        } catch (error) {
            console.error("Delete failed:", error);
            showToast("Failed to delete board", true);
        }
    };

    if (loading && items.length === 0) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading settings...</div>;

    return (
        <div style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h1 style={{ color: '#0f172a', margin: 0 }}>Facilitator Controls</h1>
                <button 
                    onClick={() => navigate('/')} 
                    style={{ padding: '8px 16px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
                >
                    ← Back to Dashboard
                </button>
            </div>
            
            <div style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                        <tr>
                            <th style={{ padding: '16px', color: '#475569', fontSize: '14px', fontWeight: 600 }}>Board Title</th>
                            <th style={{ padding: '16px', color: '#475569', fontSize: '14px', fontWeight: 600 }}>Notes Count</th>
                            <th style={{ padding: '16px', color: '#475569', fontSize: '14px', fontWeight: 600 }}>Max Capacity</th>
                            <th style={{ padding: '16px', color: '#475569', fontSize: '14px', fontWeight: 600 }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(board => (
                            <tr key={board.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <td style={{ padding: '16px', color: '#0f172a', fontWeight: 500 }}>{board.title}</td>
                                <td style={{ padding: '16px', color: '#64748b' }}>{board.currentNoteCount}</td>
                                <td style={{ padding: '16px' }}>
                                    <input 
                                        type="number" 
                                        defaultValue={board.maxNoteCapacity} 
                                        onBlur={(e) => handleUpdateCapacity(board.id, parseInt(e.target.value, 10))}
                                        style={{ width: '80px', padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                                    />
                                </td>
                                <td style={{ padding: '16px' }}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {board.status !== 'ARCHIVED' && (
                                            <button 
                                                className="btn-danger-soft" 
                                                onClick={() => handleArchiveBoard(board)}
                                                style={{ padding: '8px 14px', backgroundColor: '#fef3c7', color: '#b45309', border: '1px solid #fde68a', borderRadius: '6px', cursor: 'pointer', fontWeight: 500 }}
                                            >
                                                Archive
                                            </button>
                                        )}
                                        <button 
                                            onClick={() => handleDeleteBoard(board.id, board.title)}
                                            style={{ padding: '8px 14px', backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
                                            title="Permanently Delete Board"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {toast && (
                <div style={{ 
                    position: 'fixed', bottom: '30px', right: '30px', padding: '12px 24px', 
                    backgroundColor: toast.isError ? '#ef4444' : '#10b981', color: 'white', 
                    borderRadius: '6px', zIndex: 5000, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' 
                }}>
                    {toast.msg}
                </div>
            )}
        </div>
    );
};

export default FacilitatorSettings;
