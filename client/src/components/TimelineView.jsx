import React from 'react';

const TimelineView = ({ timeline }) => {
  if (!timeline || timeline.length === 0) {
    return <p style={{ fontStyle: 'italic', opacity: 0.6 }}>No timeline history available.</p>;
  }

  const formatDateTime = (dateStr) => {
    return new Date(dateStr).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return '#8a6d45'; // Gold/Brown
      case 'Under Review': return 'var(--info-blue)';
      case 'In Progress': return 'var(--primary-navy)';
      case 'Resolved': return 'var(--success-green)';
      case 'Rejected': return 'var(--danger-burgundy)';
      default: return 'var(--text-light)';
    }
  };

  return (
    <div style={{ position: 'relative', paddingLeft: '2rem', margin: '1.5rem 0' }}>
      {/* Vertical line connector */}
      <div style={{
        position: 'absolute',
        top: '10px',
        bottom: '10px',
        left: '7px',
        width: '2px',
        background: 'rgba(197, 168, 128, 0.4)'
      }}></div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
        {timeline.map((entry, index) => (
          <div key={entry._id || index} style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            {/* Dot marker */}
            <div style={{
              position: 'absolute',
              left: '-2rem',
              top: '6px',
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              backgroundColor: getStatusColor(entry.status),
              border: '4px solid var(--bg-cream)',
              boxShadow: '0 0 0 2px rgba(197, 168, 128, 0.3)',
              zIndex: 2
            }}></div>

            {/* Content box */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.8rem', flexWrap: 'wrap' }}>
              <span style={{
                fontWeight: '700',
                color: getStatusColor(entry.status),
                fontSize: '0.95rem',
                textTransform: 'uppercase',
                letterSpacing: '0.02em'
              }}>
                {entry.status}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: '500' }}>
                {formatDateTime(entry.changedAt)}
              </span>
            </div>

            {entry.remarks && (
              <p style={{
                fontSize: '0.9rem',
                color: 'var(--text-charcoal)',
                background: 'rgba(255, 255, 255, 0.3)',
                padding: '0.5rem 0.8rem',
                borderRadius: '6px',
                border: '1px solid rgba(197, 168, 128, 0.15)',
                marginTop: '0.25rem',
                width: 'fit-content'
              }}>
                {entry.remarks}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimelineView;
