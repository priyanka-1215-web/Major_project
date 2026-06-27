import React, { useState, useEffect } from 'react';
import { complaintService, profileService } from '../services/api';
import ComplaintCard from '../components/ComplaintCard';

const StudentDashboard = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Core States
  const [complaints, setComplaints] = useState([]);
  const [profileStats, setProfileStats] = useState({ totalComplaints: 0, totalVotes: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filters State
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' or 'votes'

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newCat, setNewCat] = useState('');
  const [newPriority, setNewPriority] = useState('Medium');
  const [newImage, setNewImage] = useState(null);
  const [newIsAnonymous, setNewIsAnonymous] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const departments = ['Hostel', 'Academic', 'Transport', 'Library', 'Laboratory', 'Sports', 'Canteen', 'Electricity', 'Internet', 'Others'];
  const categories = ['Water', 'Electricity', 'Internet', 'Furniture', 'Food', 'Washroom', 'Cleaning', 'Security', 'Maintenance', 'Others'];
  const priorities = ['Low', 'Medium', 'High', 'Urgent'];
  const statuses = ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'];

  // Fetch Complaints & Stats
  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Get Profile Stats
      const profileData = await profileService.getProfile();
      if (profileData.success) {
        setProfileStats({
          totalComplaints: profileData.data.totalComplaints,
          totalVotes: profileData.data.totalVotes
        });
      }

      // Get Complaints
      const params = {};
      if (search) params.search = search;
      if (deptFilter) params.department = deptFilter;
      if (catFilter) params.category = catFilter;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (sortBy === 'votes') params.sort = 'votes';

      const complaintData = await complaintService.getComplaints(params);
      if (complaintData.success) {
        setComplaints(complaintData.data);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve portal data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, deptFilter, catFilter, statusFilter, priorityFilter, sortBy]);

  // Vote Toggle Handler
  const handleVoteToggle = async (complaintId, alreadyVoted) => {
    try {
      let response;
      if (alreadyVoted) {
        response = await complaintService.removeVote(complaintId);
      } else {
        response = await complaintService.voteComplaint(complaintId);
      }

      if (response.success) {
        // Update local state list
        setComplaints(prev => prev.map(c => {
          if (c._id === complaintId) {
            return {
              ...c,
              voteCount: response.voteCount,
              hasVoted: response.hasVoted
            };
          }
          return c;
        }));

        // Refresh stats
        const statsData = await profileService.getProfile();
        if (statsData.success) {
          setProfileStats({
            totalComplaints: statsData.data.totalComplaints,
            totalVotes: statsData.data.totalVotes
          });
        }
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error updating vote');
    }
  };

  // Handle Form Submission
  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!newDept || !newCat) {
      setFormError('Please select both Department and Category');
      return;
    }

    setFormLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', newTitle);
      formData.append('description', newDesc);
      formData.append('department', newDept);
      formData.append('category', newCat);
      formData.append('priority', newPriority);
      formData.append('isAnonymous', newIsAnonymous);
      if (newImage) {
        formData.append('image', newImage);
      }

      const response = await complaintService.createComplaint(formData);
      if (response.success) {
        // Reset form & close modal
        setNewTitle('');
        setNewDesc('');
        setNewDept('');
        setNewCat('');
        setNewPriority('Medium');
        setNewImage(null);
        setNewIsAnonymous(false);
        setShowModal(false);

        // Refresh dashboard
        fetchData();
      } else {
        setFormError(response.message || 'Error submitting complaint');
      }
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || 'Error submitting complaint. Check parameters.');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="main-content">
      {/* Dashboard Top Stats & Action Header */}
      <div className="glass-panel" style={{
        padding: '1.5rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem',
        marginBottom: '2rem',
        borderBottom: '1px solid rgba(197, 168, 128, 0.3)'
      }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: '0.2rem' }}>
            Student Registry Dashboard
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '0.95rem' }}>
            Lodge complaints, monitor timelines, and vote for common issues.
          </p>
        </div>

        {/* Quick Student Stats */}
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.6, fontWeight: '600' }}>My Complaints</span>
            <h2 style={{ fontSize: '1.8rem', color: 'var(--primary-navy)', fontFamily: 'var(--font-sans)', fontWeight: '700' }}>{profileStats.totalComplaints}</h2>
          </div>
          <div style={{ width: '1px', height: '35px', backgroundColor: 'rgba(197, 168, 128, 0.3)' }}></div>
          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.6, fontWeight: '600' }}>Votes Casted</span>
            <h2 style={{ fontSize: '1.8rem', color: 'var(--accent-gold)', fontFamily: 'var(--font-sans)', fontWeight: '700' }}>{profileStats.totalVotes}</h2>
          </div>
          
          <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '0.8rem 1.5rem' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            File New Complaint
          </button>
        </div>
      </div>

      {/* Main Grid: Filters & Lists */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '320px 1fr',
        gap: '2rem'
      }}>
        {/* Left Side: Filter and Search Panel */}
        <aside className="glass-panel" style={{
          padding: '1.5rem',
          height: 'fit-content',
          position: 'sticky',
          top: '2rem'
        }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.2rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid rgba(197, 168, 128, 0.2)', paddingBottom: '0.5rem' }}>
            Search & Filter
          </h3>

          {/* Search Box */}
          <div className="form-group" style={{ marginBottom: '1.2rem' }}>
            <label className="form-label" htmlFor="search">Search Keywords</label>
            <input
              type="text"
              id="search"
              className="form-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. WiFi, water leaking"
              style={{ fontSize: '0.9rem', padding: '0.6rem 0.8rem' }}
            />
          </div>

          {/* Filters */}
          <div className="form-group" style={{ marginBottom: '1.2rem' }}>
            <label className="form-label" htmlFor="filterDept">Department</label>
            <select
              id="filterDept"
              className="form-select"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              style={{ fontSize: '0.9rem', padding: '0.6rem' }}
            >
              <option value="">All Departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: '1.2rem' }}>
            <label className="form-label" htmlFor="filterCat">Category</label>
            <select
              id="filterCat"
              className="form-select"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              style={{ fontSize: '0.9rem', padding: '0.6rem' }}
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: '1.2rem' }}>
            <label className="form-label" htmlFor="filterStatus">Status</label>
            <select
              id="filterStatus"
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ fontSize: '0.9rem', padding: '0.6rem' }}
            >
              <option value="">All Statuses</option>
              {statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label" htmlFor="filterPriority">Priority</label>
            <select
              id="filterPriority"
              className="form-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              style={{ fontSize: '0.9rem', padding: '0.6rem' }}
            >
              <option value="">All Priorities</option>
              {priorities.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {/* Sort By Toggle */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Sort Complaints</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setSortBy('newest')}
                className="btn"
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  fontSize: '0.8rem',
                  backgroundColor: sortBy === 'newest' ? 'var(--primary-navy)' : 'rgba(26, 47, 76, 0.05)',
                  color: sortBy === 'newest' ? 'var(--bg-cream)' : 'var(--primary-navy)',
                  border: '1px solid var(--primary-navy)'
                }}
              >
                Newest
              </button>
              <button
                onClick={() => setSortBy('votes')}
                className="btn"
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  fontSize: '0.8rem',
                  backgroundColor: sortBy === 'votes' ? 'var(--primary-navy)' : 'rgba(26, 47, 76, 0.05)',
                  color: sortBy === 'votes' ? 'var(--bg-cream)' : 'var(--primary-navy)',
                  border: '1px solid var(--primary-navy)'
                }}
              >
                Most Voted
              </button>
            </div>
          </div>

          {/* Reset Filters */}
          <button
            onClick={() => {
              setSearch('');
              setDeptFilter('');
              setCatFilter('');
              setStatusFilter('');
              setPriorityFilter('');
              setSortBy('newest');
            }}
            className="btn btn-secondary"
            style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem' }}
          >
            Clear Filters
          </button>
        </aside>

        {/* Right Side: Complaints List */}
        <div>
          {error && (
            <div style={{ backgroundColor: 'rgba(128, 0, 32, 0.08)', color: 'var(--danger-burgundy)', border: '1px solid rgba(128, 0, 32, 0.2)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
              {error}
            </div>
          )}

          {loading ? (
            <div className="spinner"></div>
          ) : complaints.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-gold)', marginBottom: '1rem' }}>
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <h3>No Complaints Found</h3>
              <p style={{ marginTop: '0.5rem', fontSize: '0.95rem' }}>Try adjusting your search criteria or register a new complaint above.</p>
            </div>
          ) : (
            <div className="grid-2">
              {complaints.map(complaint => (
                <ComplaintCard
                  key={complaint._id}
                  complaint={complaint}
                  currentUserId={user._id}
                  userRole="student"
                  onVoteToggle={handleVoteToggle}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Slide overlay Modal for Creating Complaint */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(26, 47, 76, 0.3)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem'
        }}>
          <div className="glass-panel-heavy" style={{
            width: '100%',
            maxWidth: '640px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2.5rem 2rem',
            border: '1px solid rgba(197, 168, 128, 0.45)',
            boxShadow: '0 24px 64px rgba(26, 47, 76, 0.25)'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid rgba(197, 168, 128, 0.2)', paddingBottom: '0.75rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem' }}>File Academic / Facility Complaint</h2>
              <button
                onClick={() => { setShowModal(false); setFormError(''); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: 'var(--primary-navy)' }}
              >
                &times;
              </button>
            </div>

            {/* Error Message */}
            {formError && (
              <div style={{ backgroundColor: 'rgba(128, 0, 32, 0.08)', color: 'var(--danger-burgundy)', border: '1px solid rgba(128, 0, 32, 0.2)', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' }}>
                {formError}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleCreateComplaint}>
              <div className="form-group">
                <label className="form-label" htmlFor="title">Title / Issue Summary</label>
                <input
                  type="text"
                  id="title"
                  className="form-input"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. WiFi Connectivity issue in library third floor"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="desc">Detailed Description</label>
                <textarea
                  id="desc"
                  className="form-textarea"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe the problem, location, times, and any other relevant details."
                  required
                />
              </div>

              <div className="grid-3" style={{ marginBottom: '1.2rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="dept">Department</label>
                  <select
                    id="dept"
                    className="form-select"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    required
                  >
                    <option value="">Select Dept</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="cat">Category</label>
                  <select
                    id="cat"
                    className="form-select"
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value)}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="priority">Initial Priority</label>
                  <select
                    id="priority"
                    className="form-select"
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                  >
                    {priorities.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              {/* Image Upload field */}
              <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                <label className="form-label" htmlFor="image">Image Attachment (Local folder upload)</label>
                <input
                  type="file"
                  id="image"
                  accept="image/*"
                  className="form-input"
                  style={{ padding: '0.5rem' }}
                  onChange={(e) => setNewImage(e.target.files[0])}
                />
                <span style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: '0.2rem' }}>Only JPEG, JPG, and PNG up to 5MB are accepted.</span>
              </div>

              {/* Anonymous Checkbox */}
              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={newIsAnonymous}
                    onChange={(e) => setNewIsAnonymous(e.target.checked)}
                  />
                  <span style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--primary-navy)' }}>
                    Lodge this complaint anonymously
                  </span>
                </label>
                <span style={{ fontSize: '0.75rem', opacity: 0.6, marginLeft: '1.6rem', marginTop: '-0.3rem' }}>
                  Your identity will be hidden from other students, but accessible to system administrators.
                </span>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setFormError(''); }}
                  className="btn btn-secondary"
                  disabled={formLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={formLoading}
                >
                  {formLoading ? 'Lodging Complaint...' : 'Submit Complaint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
