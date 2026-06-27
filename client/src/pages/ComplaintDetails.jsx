import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { complaintService, adminService } from '../services/api';
import TimelineView from '../components/TimelineView';

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  // State
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Admin Controls State
  const [newStatus, setNewStatus] = useState('');
  const [statusRemarks, setStatusRemarks] = useState('');
  const [newPriority, setNewPriority] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  const fetchComplaint = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await complaintService.getComplaintById(id);
      if (response.success) {
        setComplaint(response.data);
        setNewStatus(response.data.status);
        setNewPriority(response.data.priority);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve complaint details. It may have been deleted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  // Vote handler
  const handleVoteToggle = async () => {
    if (isAdmin) return;
    try {
      let response;
      if (complaint.hasVoted) {
        response = await complaintService.removeVote(complaint._id);
      } else {
        response = await complaintService.voteComplaint(complaint._id);
      }

      if (response.success) {
        setComplaint(prev => ({
          ...prev,
          voteCount: response.voteCount,
          hasVoted: response.hasVoted
        }));
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error updating vote');
    }
  };

  // Admin Status Update
  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setUpdateLoading(true);

    try {
      const response = await adminService.updateStatus(complaint._id, newStatus, statusRemarks);
      if (response.success) {
        setStatusRemarks('');
        await fetchComplaint(); // Reload details
        alert('Status updated successfully');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error updating status');
    } finally {
      setUpdateLoading(false);
    }
  };

  // Admin Priority Update
  const handlePriorityUpdate = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setUpdateLoading(true);

    try {
      const response = await adminService.updatePriority(complaint._id, newPriority);
      if (response.success) {
        await fetchComplaint(); // Reload details
        alert('Priority level updated successfully');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error updating priority');
    } finally {
      setUpdateLoading(false);
    }
  };

  // Admin Delete
  const handleDeleteComplaint = async () => {
    if (!window.confirm('Are you sure you want to delete this complaint permanently?')) {
      return;
    }
    try {
      setUpdateLoading(true);
      const response = isAdmin 
        ? await adminService.deleteComplaint(complaint._id)
        : await complaintService.deleteComplaint(complaint._id);

      if (response.success) {
        alert('Complaint deleted successfully');
        navigate(isAdmin ? '/admin' : '/dashboard');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting complaint');
    } finally {
      setUpdateLoading(false);
    }
  };

  if (loading) return <div className="main-content"><div className="spinner"></div></div>;
  if (error || !complaint) {
    return (
      <div className="main-content">
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <h2 style={{ color: 'var(--danger-burgundy)' }}>Error</h2>
          <p>{error || 'Complaint not found'}</p>
          <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const getPriorityBadgeClass = (p) => {
    switch (p) {
      case 'Low': return 'badge-priority-low';
      case 'Medium': return 'badge-priority-medium';
      case 'High': return 'badge-priority-high';
      case 'Urgent': return 'badge-priority-urgent';
      default: return 'badge-priority-medium';
    }
  };

  const getStatusBadgeClass = (s) => {
    switch (s) {
      case 'Pending': return 'badge-status-pending';
      case 'Under Review': return 'badge-status-review';
      case 'In Progress': return 'badge-status-progress';
      case 'Resolved': return 'badge-status-resolved';
      case 'Rejected': return 'badge-status-rejected';
      default: return 'badge-status-pending';
    }
  };

  const imageUrl = complaint.image ? `http://localhost:5000${complaint.image}` : null;
  const formattedDate = new Date(complaint.createdAt).toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="main-content">
      {/* Back button */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to={isAdmin ? '/admin' : '/dashboard'} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: '600', color: 'var(--primary-navy)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
          </svg>
          Back to Dashboard
        </Link>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: isAdmin || user._id === complaint.createdBy?._id ? '2fr 1fr' : '1.5fr 1fr',
        gap: '2.5rem'
      }}>
        {/* Left Section: Complaint Details, Attachment, and Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Main Details Panel */}
          <div className="glass-panel" style={{ padding: '2.5rem 2rem', position: 'relative' }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              backgroundColor: complaint.priority === 'Urgent' ? 'var(--danger-burgundy)' : 'var(--accent-gold)'
            }}></div>

            {/* Header info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--accent-gold)', letterSpacing: '0.05em' }}>
                  {complaint.department} &bull; {complaint.category}
                </span>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', marginTop: '0.2rem', lineHeight: '1.2' }}>
                  {complaint.title}
                </h1>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className={`badge ${getPriorityBadgeClass(complaint.priority)}`} style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}>{complaint.priority}</span>
                <span className={`badge ${getStatusBadgeClass(complaint.status)}`} style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}>{complaint.status}</span>
              </div>
            </div>

            {/* Date and Submitted By */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(197, 168, 128, 0.2)', paddingBottom: '1.2rem', marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--text-light)', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span>Registered: <strong>{formattedDate}</strong></span>
              <span>Lodge Method: <strong>{complaint.isAnonymous ? 'Anonymous Student' : (complaint.createdBy?.name || 'Unknown')}</strong></span>
            </div>

            {/* Description */}
            <div style={{ marginBottom: '2.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.8rem', fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary-navy)' }}>
                Detailed Statement
              </h3>
              <p style={{ whiteSpace: 'pre-wrap', color: 'var(--text-charcoal)', fontSize: '1.05rem', lineHeight: '1.7' }}>
                {complaint.description}
              </p>
            </div>

            {/* Attachment preview if exists */}
            {imageUrl && (
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.8rem', fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary-navy)' }}>
                  Uploaded Attachment
                </h3>
                <div style={{
                  maxWidth: '100%',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '1px solid rgba(197, 168, 128, 0.25)',
                  boxShadow: 'var(--glass-shadow)',
                  display: 'inline-block'
                }}>
                  <img
                    src={imageUrl}
                    alt={complaint.title}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '450px',
                      display: 'block',
                      objectFit: 'contain'
                    }}
                  />
                </div>
              </div>
            )}

            {/* Student Voting Widget */}
            {!isAdmin && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.2rem 1.5rem',
                backgroundColor: 'rgba(26, 47, 76, 0.03)',
                border: '1px solid rgba(197, 168, 128, 0.2)',
                borderRadius: '8px',
                marginTop: '2rem'
              }}>
                <div>
                  <h4 style={{ fontSize: '0.9rem', color: 'var(--primary-navy)', fontWeight: '700' }}>Are you experiencing this same issue?</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Vote to report yourself as an affected student and help admin identify critical bottlenecks.</p>
                </div>
                <button
                  onClick={handleVoteToggle}
                  className="btn"
                  style={{
                    backgroundColor: complaint.hasVoted ? 'var(--primary-navy)' : 'transparent',
                    color: complaint.hasVoted ? 'var(--bg-cream)' : 'var(--primary-navy)',
                    border: '1px solid var(--primary-navy)',
                    padding: '0.6rem 1.2rem',
                    fontSize: '0.9rem'
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill={complaint.hasVoted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                  </svg>
                  {complaint.hasVoted ? 'Remove Vote' : 'Upvote Issue'}
                </button>
              </div>
            )}
          </div>

          {/* Timeline View */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(197, 168, 128, 0.2)', paddingBottom: '0.5rem' }}>
              Resolution Progression History
            </h3>
            <TimelineView timeline={complaint.timeline} />
          </div>
        </div>

        {/* Right Section: Sidebar Stats & Admin Control Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Side stats card */}
          <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.6, fontWeight: '600' }}>Students Affected</span>
            <h2 style={{ fontSize: '3rem', color: 'var(--primary-navy)', fontFamily: 'var(--font-sans)', fontWeight: '700', marginTop: '0.2rem', marginBottom: '0.2rem' }}>
              {complaint.voteCount}
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', borderTop: '1px solid rgba(197, 168, 128, 0.2)', paddingTop: '0.75rem', marginTop: '0.75rem' }}>
              This priority is currently set to <strong>{complaint.priority}</strong>.
            </p>
          </div>

          {/* Admin Controls Panel */}
          {isAdmin && (
            <div className="glass-panel-heavy" style={{ padding: '1.5rem', border: '1px solid rgba(197, 168, 128, 0.35)' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary-navy)', borderBottom: '1px solid rgba(197, 168, 128, 0.25)', paddingBottom: '0.4rem' }}>
                Admin Operations
              </h3>

              {/* Status Update Form */}
              <form onSubmit={handleStatusUpdate} style={{ marginBottom: '2rem' }}>
                <div className="form-group" style={{ marginBottom: '0.8rem' }}>
                  <label className="form-label" htmlFor="statusSelect">Transition Status</label>
                  <select
                    id="statusSelect"
                    className="form-select"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    style={{ fontSize: '0.9rem', padding: '0.5rem' }}
                    required
                  >
                    <option value="Pending">Pending</option>
                    <option value="Under Review">Under Review</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label" htmlFor="remarksInput">Status Remarks / Update Log</label>
                  <textarea
                    id="remarksInput"
                    className="form-textarea"
                    value={statusRemarks}
                    onChange={(e) => setStatusRemarks(e.target.value)}
                    placeholder="Enter remarks for the student timeline (optional)..."
                    style={{ fontSize: '0.85rem', minHeight: '80px', padding: '0.5rem' }}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={updateLoading || newStatus === complaint.status}
                  style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem' }}
                >
                  Update Status
                </button>
              </form>

              {/* Priority Update Form */}
              <form onSubmit={handlePriorityUpdate} style={{ marginBottom: '2rem', borderTop: '1px solid rgba(197, 168, 128, 0.2)', paddingTop: '1.5rem' }}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label" htmlFor="prioritySelect">Override Priority</label>
                  <select
                    id="prioritySelect"
                    className="form-select"
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    style={{ fontSize: '0.9rem', padding: '0.5rem' }}
                    required
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-secondary"
                  disabled={updateLoading || newPriority === complaint.priority}
                  style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem' }}
                >
                  Change Priority
                </button>
              </form>

              {/* Delete Complaint Button (Admin or Owner) */}
              <div style={{ borderTop: '1px solid rgba(197, 168, 128, 0.2)', paddingTop: '1.5rem' }}>
                <button
                  onClick={handleDeleteComplaint}
                  className="btn btn-danger"
                  disabled={updateLoading}
                  style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem' }}
                >
                  Delete Complaint File
                </button>
              </div>
            </div>
          )}

          {/* Delete Button for Student Owner (if pending) */}
          {!isAdmin && user._id === complaint.createdBy?._id && complaint.status === 'Pending' && (
            <div className="glass-panel" style={{ padding: '1.5rem', border: '1px solid rgba(128, 0, 32, 0.25)' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--danger-burgundy)', fontWeight: '700', marginBottom: '0.5rem' }}>Withdraw Complaint</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '1rem' }}>You can delete this complaint because it is still pending admin review.</p>
              <button
                onClick={handleDeleteComplaint}
                className="btn btn-danger"
                disabled={updateLoading}
                style={{ width: '100%', padding: '0.5rem', fontSize: '0.85rem' }}
              >
                Delete Complaint
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetails;
