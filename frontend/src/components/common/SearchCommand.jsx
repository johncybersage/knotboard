import React, { useEffect, useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const SearchCommand = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const inputRef = useRef(null);
    
    // Safely pull existing loaded boards for local searching
    const { items } = useSelector(state => state.boards);
    const { user } = useSelector(state => state.auth);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                isOpen ? onClose() : document.dispatchEvent(new CustomEvent('open-search'));
            }
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            setTimeout(() => inputRef.current.focus(), 50);
            setQuery('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    // Frontend-only filtering (Safe, no backend API changes)
    const filteredBoards = items?.filter(board => {
        const matchesQuery = board.title.toLowerCase().includes(query.toLowerCase()) || 
                             (board.description && board.description.toLowerCase().includes(query.toLowerCase()));
        const isOwner = board.facilitatorName === user?.username;
        return matchesQuery && isOwner;
    }) || [];

    return (
        <div 
            style={{
                position: 'fixed', inset: 0, zIndex: 9999, 
                backgroundColor: 'rgba(9, 30, 66, 0.4)', backdropFilter: 'blur(4px)',
                display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '12vh'
            }} 
            onClick={onClose}
        >
            <div 
                style={{
                    width: '100%', maxWidth: '600px', backgroundColor: 'var(--kb-surface)',
                    borderRadius: '12px', boxShadow: '0 20px 40px -8px rgba(9, 30, 66, 0.25)',
                    border: '1px solid var(--kb-border)', overflow: 'hidden', display: 'flex', flexDirection: 'column',
                    animation: 'kbFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onClick={e => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
            >
                <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--kb-border)' }}>
                    <span style={{ marginRight: '12px', color: 'var(--kb-text-subtle)' }}>🔍</span>
                    <input 
                        ref={inputRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search your boards..."
                        style={{ flex: 1, border: 'none', outline: 'none', fontSize: '16px', color: 'var(--kb-text-heading)', background: 'transparent', fontFamily: 'var(--font-main)' }}
                    />
                    <div style={{ display: 'flex', gap: '6px' }}>
                        <kbd style={{ backgroundColor: 'var(--kb-background)', border: '1px solid var(--kb-border)', borderRadius: '4px', padding: '2px 6px', fontSize: '11px', color: 'var(--kb-text-subtle)', fontWeight: 600 }}>ESC</kbd>
                    </div>
                </div>

                <div style={{ maxHeight: '340px', overflowY: 'auto', padding: '8px 0' }}>
                    {query.length > 0 && filteredBoards.length === 0 ? (
                        <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--kb-text-subtle)', fontSize: '14px' }}>
                            No results found for "{query}"
                        </div>
                    ) : (
                        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                            {filteredBoards.map(board => (
                                <li key={board.id}>
                                    <button
                                        onClick={() => { onClose(); navigate(`/board/${board.id}`); }}
                                        style={{
                                            width: '100%', textAlign: 'left', background: 'none', border: 'none',
                                            padding: '12px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px',
                                            transition: 'background-color 0.15s ease'
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--kb-background)'}
                                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <div style={{ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: 'var(--kb-primary-light)', color: 'var(--kb-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700 }}>
                                            {board.title.charAt(0).toUpperCase()}
                                        </div>
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--kb-text-heading)' }}>{board.title}</span>
                                            {board.description && <span style={{ fontSize: '12px', color: 'var(--kb-text-subtle)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '400px' }}>{board.description}</span>}
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SearchCommand;