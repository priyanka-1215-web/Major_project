import React from 'react';
import { Link } from 'react-router-dom';

const ComplaintCard = ({ complaint, currentUserId, userRole, onVoteToggle }) => {
  const {
    _id,
    title,
    department,
    category,
    priority,
    status,
    image,
    voteCount,
    createdAt,
    createdBy,
    isAnonymous,
    hasVoted // Passed from parent API results
  } = complaint;

  const formattedDate = new Date(createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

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

  // Build the image source URL
  const imageUrl = image ? `http://localhost:5000${image}` : null;

  return (
    <div className="glass-panel" style={{
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: '1rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Accent Top Border */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        backgroundColor: priority === 'Urgent' ? 'var(--danger-burgundy)' : 'var(--accent-gold)'
      }}></div>

      <div>
        {/* Header - Department and Date */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', fontSize: '0.8rem', opacity: 0.8 }}>
          <span style={{ fontWeight: '600', color: 'var(--primary-navy)' }}>{department} &bull; {category}</span>
          <span style={{ color: 'var(--text-light)' }}>{formattedDate}</span>
        </div>

        {/* Title */}
        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem', lineHeight: '1.3', color: 'var(--primary-navy)', fontFamily: 'var(--font-sans)', fontWeight: '600' }}>
          {title}
        </h3>

        {/* Image Preview & Details Row */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'flex-start' }}>
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              style={{
                width: '75px',
                height: '75px',
                objectFit: 'cover',
                borderRadius: '8px',
                border: '1px solid rgba(197, 168, 128, 0.25)'
              }}
            />
          ) : (
            <div style={{
              width: '75px',
              height: '75px',
              borderRadius: '8px',
              background: 'rgba(26, 47, 76, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(197, 168, 128, 0.15)'
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.4, color: 'var(--primary-navy)' }}>
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
          )}

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {/* Badges Container */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className={`badge ${getPriorityBadgeClass(priority)}`}>{priority}</span>
              <span className={`badge ${getStatusBadgeClass(status)}`}>{status}</span>
            </div>

            {/* Author details */}
            <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
              Submitted by: <span style={{ fontWeight: '500' }}>
                {isAnonymous ? 'Anonymous Student' : (createdBy?.name || 'Unknown')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer - Vote Count & Action Buttons */}
      <div style={{
        borderTop: '1px solid rgba(197, 168, 128, 0.15)',
        paddingTop: '1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 'auto'
      }}>
        {/* Vote count (Students Affected) */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.6, fontWeight: '600' }}>
            Students Affected
          </span>
          <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--primary-navy)' }}>
            {voteCount}
          </span>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {/* Vote Button (only for student users) */}
          {userRole === 'student' && onVoteToggle && (
            <button
              onClick={() => onVoteToggle(_id, hasVoted)}
              className="btn"
              style={{
                padding: '0.4rem 0.8rem',
                fontSize: '0.8rem',
                backgroundColor: hasVoted ? 'var(--primary-navy)' : 'rgba(26, 47, 76, 0.05)',
                color: hasVoted ? 'var(--bg-cream)' : 'var(--primary-navy)',
                border: '1px solid var(--primary-navy)'
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill={hasVoted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
              </svg>
              {hasVoted ? 'Voted' : 'Vote'}
            </button>
          )}

          {/* Details Link */}
          <Link
            to={userRole === 'admin' ? `/admin/complaints/${_id}` : `/complaints/${_id}`}
            className="btn btn-secondary"
            style={{
              padding: '0.4rem 0.8rem',
              fontSize: '0.8rem',
              borderColor: 'rgba(197, 168, 128, 0.5)'
            }}
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ComplaintCard;
