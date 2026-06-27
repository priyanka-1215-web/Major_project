import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

const Sidebar = ({ stats }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <aside className="glass-panel" style={{
      width: '280px',
      minHeight: 'calc(100vh - 2rem)',
      margin: '1rem',
      padding: '2rem 1.5rem',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      position: 'sticky',
      top: '1rem',
      height: 'fit-content',
      borderRight: '1px solid rgba(197, 168, 128, 0.25)'
    }}>
      <div>
        {/* Crest Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-gold)' }}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <circle cx="12" cy="11" r="3" />
            <path d="M12 14v4" />
          </svg>
          <span style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.2rem',
            fontWeight: '700',
            color: 'var(--primary-navy)',
            lineHeight: 1.1
          }}>
            ADMIN <span style={{ color: 'var(--accent-gold)', display: 'block', fontSize: '0.75rem', fontFamily: 'var(--font-sans)', letterSpacing: '0.1em', fontWeight: '600' }}>PORTAL</span>
          </span>
        </div>

        {/* Navigation links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <Link to="/admin" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.8rem 1rem',
            background: 'rgba(26, 47, 76, 0.05)',
            borderRadius: '8px',
            fontWeight: '600',
            color: 'var(--primary-navy)'
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" /></svg>
            Overview
          </Link>
        </div>

        {/* Quick Stats Summary inside Sidebar */}
        {stats && (
          <div style={{ marginTop: '2rem' }}>
            <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.6, marginBottom: '1rem', fontFamily: 'var(--font-sans)', fontWeight: '700' }}>
              Quick Metrics
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-light)', fontWeight: '500' }}>Total Complaints</span>
                <span style={{ fontWeight: '700', color: 'var(--primary-navy)', background: 'rgba(26, 47, 76, 0.1)', padding: '0.1rem 0.5rem', borderRadius: '4px', minWidth: '24px', textAlign: 'center' }}>
                  {stats.totalComplaints}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-light)', fontWeight: '500' }}>Pending</span>
                <span style={{ fontWeight: '700', color: '#8a6d45', background: 'rgba(138, 109, 69, 0.15)', padding: '0.1rem 0.5rem', borderRadius: '4px', minWidth: '24px', textAlign: 'center' }}>
                  {stats.pendingComplaints}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-light)', fontWeight: '500' }}>Resolved</span>
                <span style={{ fontWeight: '700', color: 'var(--success-green)', background: 'rgba(44, 94, 67, 0.15)', padding: '0.1rem 0.5rem', borderRadius: '4px', minWidth: '24px', textAlign: 'center' }}>
                  {stats.resolvedComplaints}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-light)', fontWeight: '500' }}>Urgent</span>
                <span style={{ fontWeight: '700', color: 'var(--danger-burgundy)', background: 'rgba(128, 0, 32, 0.15)', padding: '0.1rem 0.5rem', borderRadius: '4px', minWidth: '24px', textAlign: 'center' }}>
                  {stats.urgentComplaints}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Admin Session Info */}
      <div style={{ borderTop: '1px solid rgba(197, 168, 128, 0.2)', paddingTop: '1.5rem' }}>
        <div style={{ marginBottom: '1rem', fontSize: '0.85rem' }}>
          <p style={{ opacity: 0.6 }}>Logged in as:</p>
          <p style={{ fontWeight: '600', wordBreak: 'break-all', color: 'var(--primary-navy)' }}>{user.email}</p>
        </div>
        <button onClick={handleLogout} className="btn btn-danger" style={{ width: '100%', padding: '0.6rem' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
          Exit Dashboard
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
