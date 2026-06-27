import React, { useState, useEffect } from 'react';
import { profileService } from '../services/api';

const Profile = () => {
  // Core Profile Info
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form Fields state
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [password, setPassword] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState('');
  const [updateError, setUpdateError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const departments = ['Hostel', 'Academic', 'Transport', 'Library', 'Laboratory', 'Sports', 'Canteen', 'Electricity', 'Internet', 'Others'];

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await profileService.getProfile();
      if (response.success) {
        setProfile(response.data);
        setName(response.data.name);
        setDepartment(response.data.department);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve profile data. Connection issues.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdateError('');
    setUpdateSuccess('');
    setFormLoading(true);

    try {
      const updatePayload = { name, department };
      if (password) {
        if (password.length < 6) {
          setUpdateError('Password must be at least 6 characters long');
          setFormLoading(false);
          return;
        }
        updatePayload.password = password;
      }

      const response = await profileService.updateProfile(updatePayload);
      if (response.success) {
        setUpdateSuccess('Profile updated successfully');
        setPassword('');
        
        // Sync local storage user detail so the navbar reflects the new details
        const localUser = JSON.parse(localStorage.getItem('user') || '{}');
        const updatedUser = {
          ...localUser,
          name: response.data.name,
          department: response.data.department
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        // Reload updated statistics
        await fetchProfileData();
      }
    } catch (err) {
      console.error(err);
      setUpdateError(err.response?.data?.message || 'Error updating profile details.');
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) return <div className="main-content"><div className="spinner"></div></div>;

  return (
    <div className="main-content" style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginBottom: '0.2rem' }}>
          Personal Dossier
        </h1>
        <p style={{ color: 'var(--text-light)', fontSize: '0.95rem' }}>
          Manage your collegiate account identity and inspect submission statistics.
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(128, 0, 32, 0.08)', color: 'var(--danger-burgundy)', border: '1px solid rgba(128, 0, 32, 0.2)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {profile && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 2fr',
          gap: '2rem'
        }}>
          {/* Left Column: Profile Card and Stats */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Identity Box */}
            <div className="glass-panel" style={{ padding: '2rem 1.5rem', textAlign: 'center', borderTop: '4px solid var(--accent-gold)' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgba(26, 47, 76, 0.05)',
                border: '1px solid rgba(197, 168, 128, 0.45)',
                marginBottom: '1rem',
                fontSize: '1.5rem',
                fontWeight: '700',
                color: 'var(--primary-navy)'
              }}>
                {profile.name.charAt(0).toUpperCase()}
              </div>

              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--primary-navy)', marginBottom: '0.25rem' }}>
                {profile.name}
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', fontWeight: '500', wordBreak: 'break-all' }}>
                {profile.email}
              </p>
              <span className="badge badge-priority-low" style={{ marginTop: '0.75rem', padding: '0.3rem 0.8rem' }}>
                {profile.department} Dept
              </span>
            </div>

            {/* Metrics Box */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.6, marginBottom: '1.2rem', fontFamily: 'var(--font-sans)', fontWeight: '700' }}>
                Dossier Activity
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-light)', fontWeight: '500' }}>Complaints Lodged</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--primary-navy)' }}>{profile.totalComplaints}</span>
                </div>
                <div style={{ width: '100%', height: '1px', backgroundColor: 'rgba(197, 168, 128, 0.15)' }}></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-light)', fontWeight: '500' }}>Votes Contributed</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--accent-gold)' }}>{profile.totalVotes}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Update Credentials form */}
          <div className="glass-panel-heavy" style={{ padding: '2rem', border: '1px solid rgba(197, 168, 128, 0.35)' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: 'var(--primary-navy)', borderBottom: '1px solid rgba(197, 168, 128, 0.2)', paddingBottom: '0.5rem' }}>
              Manage Account Settings
            </h3>

            {updateSuccess && (
              <div style={{ backgroundColor: 'rgba(44, 94, 67, 0.08)', color: 'var(--success-green)', border: '1px solid rgba(44, 94, 67, 0.2)', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem', fontWeight: '500' }}>
                {updateSuccess}
              </div>
            )}

            {updateError && (
              <div style={{ backgroundColor: 'rgba(128, 0, 32, 0.08)', color: 'var(--danger-burgundy)', border: '1px solid rgba(128, 0, 32, 0.2)', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem', fontWeight: '500' }}>
                {updateError}
              </div>
            )}

            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label className="form-label" htmlFor="profileName">Edit Name</label>
                <input
                  type="text"
                  id="profileName"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profileDept">Edit Department</label>
                <select
                  id="profileDept"
                  className="form-select"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                >
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="profilePassword">New Password (leave blank to keep current)</label>
                <input
                  type="password"
                  id="profilePassword"
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  minLength="6"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={formLoading}
                style={{ width: '100%', padding: '0.8rem' }}
              >
                {formLoading ? 'Applying Changes...' : 'Save Account Settings'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
