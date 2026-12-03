import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBoards } from './store/slices/boardSlice';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { items: boards } = useSelector((state) => state.boards);

    useEffect(() => {
        dispatch(fetchBoards({ page: 0, size: 10 }));
    }, [dispatch]);

    const username = user?.username || 'Alice';

    return (
        <div style={{ padding: '30px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '30px' }}>
                <div>
                    <h1 style={{ margin: '0 0 5px 0', color: '#0f172a' }}>Project Workspace</h1>
                    <span style={{ color: '#64748b', fontSize: '15px' }}>
                        {`Welcome back, ${username}!`}
                    </span>
                </div>
                <button 
                    className="btn-primary-flex"
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        boxShadow: '0 2px 4px rgba(59, 130, 246, 0.3)'
                    }}
                >
                    + New Board
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <div style={{ padding: '20px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: 0, color: '#64748b', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Total Active Boards
                    </h3>
                    <p style={{ margin: '10px 0 0 0', fontSize: '28px', fontWeight: 'bold', color: '#0f172a' }}>
                        {boards ? boards.length : 0}
                    </p>
                </div>
                <div style={{ padding: '20px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: 0, color: '#64748b', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Total Notes Collected
                    </h3>
                    <p style={{ margin: '10px 0 0 0', fontSize: '28px', fontWeight: 'bold', color: '#0f172a' }}>
                        0
                    </p>
                </div>
            </div>

            {(!boards || boards.length === 0) && (
                <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: 'white', border: '1px dashed #cbd5e1', borderRadius: '8px', color: '#64748b' }}>
                    Your workspace is empty. Create a board to start brainstorming.
                </div>
            )}
        </div>
    );
};

export default Dashboard;