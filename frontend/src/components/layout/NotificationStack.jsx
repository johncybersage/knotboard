// src/components/layout/NotificationStack.jsx
import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearError } from '../../store/slices/noteSlice';

const NotificationStack = () => {
    const { error: notesError } = useSelector((state) => state.notes);
    const { error: authError } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    const activeError = notesError || authError;

    // Auto-clear the error toast after 5 seconds
    useEffect(() => {
        if (notesError) {
            const timer = setTimeout(() => {
                dispatch(clearError());
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [notesError, dispatch]);

    if (!activeError) return null;

    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 5000,
            backgroundColor: '#ef4444', // Strict SRS constraint
            color: 'white',
            padding: '12px 24px',
            borderRadius: '6px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        }}>
            <span>⚠️</span> {activeError}
        </div>
    );
};

export default NotificationStack;