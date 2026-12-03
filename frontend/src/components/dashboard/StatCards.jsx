import React from 'react';

const StatCards = ({ stats }) => {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
            <div style={{ padding: '20px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <h3 style={{ margin: 0, color: '#64748b', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Active Boards</h3>
                <p style={{ margin: '10px 0 0 0', fontSize: '28px', fontWeight: 'bold', color: '#0f172a' }}>{stats.totalBoards || 0}</p>
            </div>
            <div style={{ padding: '20px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <h3 style={{ margin: 0, color: '#64748b', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Notes Collected</h3>
                <p style={{ margin: '10px 0 0 0', fontSize: '28px', fontWeight: 'bold', color: '#0f172a' }}>{stats.totalNotes || 0}</p>
            </div>
        </div>
    );
};

export default StatCards;