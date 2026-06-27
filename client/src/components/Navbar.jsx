import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userJson = localStorage.getItem('user');
  let user = null;

  if (token && userJson) {
    try {
      user = JSON.parse(userJson);
    } catch (e) {
      // Ignore
    }
  }

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <nav className="glass-panel" style={{
      margin: '1rem 2rem 0 2rem',
      padding: '0.8rem 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      zIndex: 100,
      borderBottom: '1px solid rgba(197, 168, 128, 0.3)'
    }}>
      {/* Brand logo / crest */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-gold)' }}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M12 8v4" />
          <path d="M12 16h.01" />
        </svg>
        <span style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.4rem',
          fontWeight: '700',
          letterSpacing: '-0.02em',
          color: 'var(--primary-navy)'
        }}>
          VERITAS <span style={{ color: 'var(--accent-gold)', fontSize: '0.9rem', fontStyle: 'italic', display: 'block', marginTop: '-0.4rem', fontWeight: '500', fontFamily: 'var(--font-sans)', letterSpacing: '0.15em' }}>RESOLVE</span>
        </span>
      </Link>

      {/* Nav Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        {user ? (
          <>
            {user.role === 'student' ? (
              <>
                <Link to="/dashboard" style={{ fontWeight: '600', color: 'var(--primary-navy)', fontSize: '0.95rem' }}>
                  Dashboard
                </Link>
                <Link to="/profile" style={{ fontWeight: '600', color: 'var(--primary-navy)', fontSize: '0.95rem' }}>
                  Profile
                </Link>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.4rem 0.8rem',
                  background: 'rgba(26, 47, 76, 0.05)',
                  border: '1px solid rgba(197, 168, 128, 0.25)',
                  borderRadius: '50px',
                  fontSize: '0.85rem'
                }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-gold)' }}></div>
                  <span style={{ fontWeight: '600', color: 'var(--primary-navy)' }}>{user.name}</span>
                  <span style={{ opacity: 0.7, fontSize: '0.75rem' }}>({user.department})</span>
                </div>
              </>
            ) : (
              <>
                <Link to="/admin" style={{ fontWeight: '600', color: 'var(--primary-navy)', fontSize: '0.95rem' }}>
                  Admin Dashboard
                </Link>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.4rem 0.8rem',
                  background: 'rgba(128, 0, 32, 0.05)',
                  border: '1px solid rgba(128, 0, 32, 0.2)',
                  borderRadius: '50px',
                  fontSize: '0.85rem'
                }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--danger-burgundy)' }}></div>
                  <span style={{ fontWeight: '700', color: 'var(--danger-burgundy)' }}>ADMIN PANEL</span>
                </div>
              </>
            )}
            <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '0.5rem 1.2rem', fontSize: '0.85rem' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.5rem 1.2rem', fontSize: '0.85rem' }}>
              Login
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '0.5rem 1.2rem', fontSize: '0.85rem' }}>
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
