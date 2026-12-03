import React from 'react';

const CapacityBar = ({ current, max }) => {
    const percent = Math.min((current / max) * 100, 100);
    
    let color = '#10b981'; // Green (Safe)
    if (percent > 90) color = '#ef4444'; // Red (Critical)
    else if (percent > 70) color = '#f59e0b'; // Amber (Warning)

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                <span style={{ color: '#64748b', fontWeight: 500 }}>Board Capacity</span>
                <span style={{ color: color, fontWeight: 'bold' }}>{current} / {max}</span>
            </div>
            <div style={{ height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ 
                    width: `${percent}%`, 
                    backgroundColor: color, 
                    height: '100%', 
                    transition: 'width 0.5s ease-out' 
                }} />
            </div>
        </div>
    );
};

export default CapacityBar;