import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useSelector((state) => state.auth);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    return (
        <nav className="navbar" role="navigation" style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 30px', backgroundColor: '#fff', borderBottom: '1px solid #e2e8f0' }}>
            <div className="navbar-brand">
                <Link to="/" style={{ fontWeight: 'bold', textDecoration: 'none', color: '#0f172a' }}>KnotBoard</Link>
            </div>
            
            <div className="navbar-menu" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                {isAuthenticated && user ? (
                    <>
                        <span style={{ fontSize: '14px', color: '#64748b' }}>
                            {`Signed in as ${user.username}`}
                        </span>
                        
                        {user.role === 'FACILITATOR' && (
                            <Link to="/admin" style={{ textDecoration: 'none', color: '#3b82f6', fontSize: '14px' }}>Settings</Link>
                        )}
                        
                        <button 
                            onClick={handleLogout}
                            style={{ padding: '6px 12px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}
                        >
                            Sign Out
                        </button>
                    </>
                ) : (
                    <Link to="/login" style={{ textDecoration: 'none', color: '#3b82f6', fontSize: '14px' }}>Sign In</Link>
                )}
            </div>
        </nav>
    );
};

export default Navbar;