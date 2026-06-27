import React, { useState, useEffect } from 'react';
import { adminService, complaintService } from '../services/api';
import Sidebar from '../components/Sidebar';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  // Stats & Complaints state
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listLoading, setListLoading] = useState(false);
  const [error, setError] = useState('');

  // Filters State
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const departments = ['Hostel', 'Academic', 'Transport', 'Library', 'Laboratory', 'Sports', 'Canteen', 'Electricity', 'Internet', 'Others'];
  const categories = ['Water', 'Electricity', 'Internet', 'Furniture', 'Food', 'Washroom', 'Cleaning', 'Security', 'Maintenance', 'Others'];
  const priorities = ['Low', 'Medium', 'High', 'Urgent'];
  const statuses = ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'];

  const fetchDashboardStats = async () => {
    try {
      const statsRes = await adminService.getDashboardData();
      if (statsRes.success) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    }
  };

  const fetchComplaintsList = async () => {
    try {
      setListLoading(true);
      const params = {};
      if (search) params.search = search;
      if (deptFilter) params.department = deptFilter;
      if (catFilter) params.category = catFilter;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const listRes = await complaintService.getComplaints(params);
      if (listRes.success) {
        setComplaints(listRes.data);
      }
    } catch (err) {
      console.error('Error fetching complaints list:', err);
      setError('Could not retrieve complaints list.');
    } finally {
      setListLoading(false);
    }
  };

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError('');
      await Promise.all([fetchDashboardStats(), fetchComplaintsList()]);
    } catch (err) {
      setError('Connection error, could not load admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Trigger complaints list update when filters change
  useEffect(() => {
    if (!loading) {
      fetchComplaintsList();
    }
  }, [search, deptFilter, catFilter, statusFilter, priorityFilter]);

  // Inline Status Update
  const handleStatusChange = async (complaintId, statusVal) => {
    try {
      const response = await adminService.updateStatus(complaintId, statusVal, `Status updated to "${statusVal}" from Admin Dashboard`);
      if (response.success) {
        // Update local state list
        setComplaints(prev => prev.map(c => c._id === complaintId ? { ...c, status: statusVal } : c));
        // Refresh global stats
        fetchDashboardStats();
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error updating status');
    }
  };

  // Inline Priority Update
  const handlePriorityChange = async (complaintId, priorityVal) => {
    try {
      const response = await adminService.updatePriority(complaintId, priorityVal);
      if (response.success) {
        // Update local state list
        setComplaints(prev => prev.map(c => c._id === complaintId ? { ...c, priority: priorityVal } : c));
        // Refresh global stats
        fetchDashboardStats();
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error updating priority');
    }
  };

  // Inline Delete
  const handleDelete = async (complaintId) => {
    if (!window.confirm('Are you sure you want to delete this complaint permanently?')) {
      return;
    }
    try {
      const response = await adminService.deleteComplaint(complaintId);
      if (response.success) {
        setComplaints(prev => prev.filter(c => c._id !== complaintId));
        fetchDashboardStats();
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting complaint');
    }
  };

  const getStatusColor = (s) => {
    switch (s) {
      case 'Pending': return '#8a6d45';
      case 'Under Review': return 'var(--info-blue)';
      case 'In Progress': return 'var(--primary-navy)';
      case 'Resolved': return 'var(--success-green)';
      case 'Rejected': return 'var(--danger-burgundy)';
      default: return 'var(--text-light)';
    }
  };

  if (loading) return <div className="admin-layout"><div className="spinner" style={{ margin: '15% auto' }}></div></div>;

  return (
    <div className="admin-layout">
      {/* Admin Sidebar */}
      <Sidebar stats={stats} />

      {/* Admin Dashboard Main Workspace */}
      <main className="admin-main">
        {error && (
          <div style={{ backgroundColor: 'rgba(128, 0, 32, 0.08)', color: 'var(--danger-burgundy)', border: '1px solid rgba(128, 0, 32, 0.2)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginBottom: '0.2rem' }}>
            Academic Resolutions Overview
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '0.95rem' }}>
            Audit portal registrations, monitor timelines, assign priority levels, and process campus complaints.
          </p>
        </div>

        {/* Dashboard Cards Grid */}
        {stats && (
          <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.6, fontWeight: '600' }}>Total Registrations</span>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-sans)', color: 'var(--primary-navy)' }}>{stats.totalComplaints}</h2>
            </div>
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', borderLeft: '4px solid #8a6d45' }}>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.6, fontWeight: '600' }}>Pending Audit</span>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-sans)', color: '#8a6d45' }}>{stats.pendingComplaints}</h2>
            </div>
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', borderLeft: '4px solid var(--success-green)' }}>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.6, fontWeight: '600' }}>Resolved Dossiers</span>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-sans)', color: 'var(--success-green)' }}>{stats.resolvedComplaints}</h2>
            </div>
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', borderLeft: '4px solid var(--danger-burgundy)' }}>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.6, fontWeight: '600' }}>Urgent Bottlenecks</span>
              <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-sans)', color: 'var(--danger-burgundy)' }}>{stats.urgentComplaints}</h2>
            </div>
          </div>
        )}

        {/* Most Voted Complaint Display */}
        {stats && stats.mostVoted && (
          <div className="glass-panel" style={{
            padding: '1.5rem 2rem',
            marginBottom: '2.5rem',
            border: '1px solid rgba(197, 168, 128, 0.45)',
            position: 'relative'
          }}>
            <div style={{
              position: 'absolute',
              top: '12px',
              right: '20px',
              backgroundColor: 'rgba(197, 168, 128, 0.15)',
              border: '1px solid var(--accent-gold)',
              borderRadius: '4px',
              padding: '0.2rem 0.6rem',
              fontSize: '0.75rem',
              fontWeight: '700',
              color: 'var(--primary-navy)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              Most Affected Issue
            </div>

            <h3 style={{ fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent-gold)', marginBottom: '0.5rem', fontFamily: 'var(--font-sans)', fontWeight: '700' }}>
              Critical Campus Bottleneck
            </h3>
            
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', marginBottom: '0.5rem', color: 'var(--primary-navy)' }}>
              {stats.mostVoted.title}
            </h2>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'center', fontSize: '0.9rem', color: 'var(--text-charcoal)' }}>
              <div>
                <span>Votes / Affected Students: </span>
                <strong style={{ fontSize: '1.2rem', color: 'var(--danger-burgundy)' }}>{stats.mostVoted.voteCount}</strong>
              </div>
              <div>
                <span>Department: </span>
                <strong>{stats.mostVoted.department}</strong>
              </div>
              <div>
                <span>Status: </span>
                <span style={{ color: getStatusColor(stats.mostVoted.status), fontWeight: '700' }}>{stats.mostVoted.status}</span>
              </div>
              <Link to={`/admin/complaints/${stats.mostVoted._id}`} className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', marginLeft: 'auto' }}>
                Audit Dossier
              </Link>
            </div>
          </div>
        )}

        {/* Complaints List Table with Search Filters */}
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(197, 168, 128, 0.2)', paddingBottom: '0.5rem' }}>
            Complaint Registration Audit Log
          </h3>

          {/* Filters Bar */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
            gap: '1rem',
            marginBottom: '2rem',
            alignItems: 'end'
          }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Keyword Search</label>
              <input
                type="text"
                className="form-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Title / Description..."
                style={{ fontSize: '0.85rem', padding: '0.5rem' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Department</label>
              <select
                className="form-select"
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                style={{ fontSize: '0.85rem', padding: '0.5rem' }}
              >
                <option value="">All</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Category</label>
              <select
                className="form-select"
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                style={{ fontSize: '0.85rem', padding: '0.5rem' }}
              >
                <option value="">All</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Status</label>
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ fontSize: '0.85rem', padding: '0.5rem' }}
              >
                <option value="">All</option>
                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Priority</label>
              <select
                className="form-select"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                style={{ fontSize: '0.85rem', padding: '0.5rem' }}
              >
                <option value="">All</option>
                {priorities.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          {/* List display */}
          {listLoading ? (
            <div className="spinner"></div>
          ) : complaints.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.6 }}>
              <p>No complaints matched the filter criteria.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {complaints.map(complaint => (
                <div
                  key={complaint._id}
                  className="glass-panel"
                  style={{
                    padding: '1.2rem 1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1.5rem',
                    flexWrap: 'wrap',
                    borderLeft: `5px solid ${getStatusColor(complaint.status)}`
                  }}
                >
                  {/* Left Side Info */}
                  <div style={{ flex: 1, minWidth: '280px' }}>
                    <div style={{ fontSize: '0.8rem', opacity: 0.7, marginBottom: '0.2rem' }}>
                      <strong>{complaint.department}</strong> &bull; {complaint.category} &bull; Voted: <strong style={{ color: 'var(--danger-burgundy)' }}>{complaint.voteCount}</strong>
                    </div>
                    <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.1rem', fontWeight: '600', color: 'var(--primary-navy)', marginBottom: '0.4rem' }}>
                      {complaint.title}
                    </h4>
                    <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>
                      Submitted: {new Date(complaint.createdAt).toLocaleDateString()} &bull; Owner: {complaint.isAnonymous ? 'Anonymous' : (complaint.createdBy?.name || 'Unknown')}
                    </div>
                  </div>

                  {/* Right Side Controls (Inline selectors) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    {/* Status Select */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.6, fontWeight: '700', marginBottom: '0.2rem' }}>Status</span>
                      <select
                        className="form-select"
                        value={complaint.status}
                        onChange={(e) => handleStatusChange(complaint._id, e.target.value)}
                        style={{ fontSize: '0.8rem', padding: '0.35rem 0.5rem', minWidth: '110px' }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Under Review">Under Review</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>

                    {/* Priority Select */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.6, fontWeight: '700', marginBottom: '0.2rem' }}>Priority</span>
                      <select
                        className="form-select"
                        value={complaint.priority}
                        onChange={(e) => handlePriorityChange(complaint._id, e.target.value)}
                        style={{ fontSize: '0.8rem', padding: '0.35rem 0.5rem', minWidth: '100px' }}
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Urgent">Urgent</option>
                      </select>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '0.4rem', alignSelf: 'end' }}>
                      <Link to={`/admin/complaints/${complaint._id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                        Details
                      </Link>
                      <button onClick={() => handleDelete(complaint._id)} className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
