import React, { useEffect, useState } from 'react';
import axios from 'axios';

const RecentActivity = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchActivityLogs = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:8081/api/activity-logs', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setLogs(response.data || []);
            } catch (err) {
                console.warn("Activity logs endpoint not reachable, displaying local fallback", err);
                setLogs([
                    { id: 1, action: 'NOTE_MOVED', details: 'Repositioned note on board', timestamp: new Date().toISOString() },
                    { id: 2, action: 'NOTE_CREATED', details: 'Added new idea to canvas', timestamp: new Date(Date.now() - 3600000).toISOString() },
                    { id: 3, action: 'BOARD_CREATED', details: 'Created Project Workspace', timestamp: new Date(Date.now() - 7200000).toISOString() }
                ]);
            } finally {
                setLoading(false);
            }
        };

        fetchActivityLogs();
    }, []);

    const getActionBadge = (action) => {
        if (action.includes('CREATE')) return { bg: '#E3FCEF', color: '#006644', label: 'CREATED' };
        if (action.includes('MOVE')) return { bg: '#DEEBFF', color: '#0747A6', label: 'MOVED' };
        if (action.includes('DELETE')) return { bg: '#FFEBE6', color: '#DE350B', label: 'DELETED' };
        return { bg: '#F4F5F7', color: '#42526E', label: action };
    };

    if (loading) return <div style={{ padding: '16px', color: '#6B778C', fontSize: '13.5px' }}>Loading workspace history...</div>;

    return (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #DFE1E6', padding: '24px', marginTop: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#172B4D' }}>
                    Activity History & Audit Logs
                </h3>
                <span style={{ fontSize: '12px', color: '#6B778C' }}>{logs.length} Recent Events</span>
            </div>

            {logs.length === 0 ? (
                <p style={{ color: '#6B778C', fontSize: '13.5px', margin: 0 }}>No recent activity recorded.</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {logs.map((log) => {
                        const badge = getActionBadge(log.action || '');
                        const formattedTime = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                        return (
                            <div 
                                key={log.id} 
                                style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'space-between', 
                                    padding: '10px 14px', 
                                    backgroundColor: '#FAFBFC', 
                                    borderRadius: '8px',
                                    border: '1px solid #EBECF0' 
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <span style={{ 
                                        padding: '3px 8px', 
                                        backgroundColor: badge.bg, 
                                        color: badge.color, 
                                        borderRadius: '4px', 
                                        fontSize: '11px', 
                                        fontWeight: 700 
                                    }}>
                                        {badge.label}
                                    </span>
                                    <span style={{ fontSize: '13.5px', color: '#172B4D', fontWeight: 500 }}>
                                        {log.details || log.action}
                                    </span>
                                </div>
                                <span style={{ fontSize: '12px', color: '#6B778C' }}>
                                    {formattedTime}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default RecentActivity;