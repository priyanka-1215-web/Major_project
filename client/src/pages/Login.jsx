import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';

const Login = () => {
  const navigate = useNavigate();
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userJson = localStorage.getItem('user');
    if (token && userJson) {
      try {
        const user = JSON.parse(userJson);
        if (user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } catch (e) {
        // Clear corrupt storage
        localStorage.clear();
      }
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let response;
      if (isAdmin) {
        response = await authService.loginAdmin({ email, password });
      } else {
        response = await authService.loginStudent({ email, password });
      }

      if (response.success) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        if (response.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(response.message || 'Login failed. Please check credentials.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Connection error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 'calc(100vh - 120px)',
      padding: '1rem'
    }}>
      <div className="glass-panel-heavy" style={{
        width: '100%',
        maxWidth: '480px',
        padding: '2.5rem 2rem',
        border: '1px solid rgba(197, 168, 128, 0.35)'
      }}>
        {/* Branding header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'rgba(26, 47, 76, 0.05)', border: '1px solid var(--accent-gold)', marginBottom: '0.75rem' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary-navy)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', color: 'var(--primary-navy)', marginBottom: '0.25rem' }}>
            Veritas Resolve
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: '500' }}>
            College Complaint Portal
          </p>
        </div>

        {/* Role Toggle Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '2px solid rgba(197, 168, 128, 0.2)',
          marginBottom: '2rem'
        }}>
          <button
            onClick={() => { setIsAdmin(false); setError(''); }}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              padding: '0.75rem',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.95rem',
              fontWeight: '600',
              cursor: 'pointer',
              color: !isAdmin ? 'var(--primary-navy)' : 'var(--text-light)',
              borderBottom: !isAdmin ? '2px solid var(--primary-navy)' : 'none',
              transition: 'var(--transition)',
              marginBottom: '-2px'
            }}
          >
            Student Access
          </button>
          <button
            onClick={() => { setIsAdmin(true); setError(''); }}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              padding: '0.75rem',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.95rem',
              fontWeight: '600',
              cursor: 'pointer',
              color: isAdmin ? 'var(--primary-navy)' : 'var(--text-light)',
              borderBottom: isAdmin ? '2px solid var(--primary-navy)' : 'none',
              transition: 'var(--transition)',
              marginBottom: '-2px'
            }}
          >
            Admin Panel
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div style={{
            backgroundColor: 'rgba(128, 0, 32, 0.08)',
            border: '1px solid rgba(128, 0, 32, 0.3)',
            borderRadius: 'var(--border-radius)',
            padding: '0.8rem 1rem',
            color: 'var(--danger-burgundy)',
            fontSize: '0.9rem',
            marginBottom: '1.5rem',
            fontWeight: '500'
          }}>
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isAdmin ? 'admin@college.com' : 'student@college.edu'}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label" htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '0.9rem' }}
          >
            {loading ? 'Authenticating...' : `Log In as ${isAdmin ? 'Admin' : 'Student'}`}
          </button>
        </form>

        {/* Student register prompt */}
        {!isAdmin && (
          <p style={{ textAlign: 'center', fontSize: '0.9rem', marginTop: '1.5rem', color: 'var(--text-light)' }}>
            New user?{' '}
            <Link to="/register" style={{ fontWeight: '600', color: 'var(--primary-navy)', textDecoration: 'underline' }}>
              Create student account
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;
