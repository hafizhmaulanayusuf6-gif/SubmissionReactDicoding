import React from 'react';

function LoadingState({ label = 'Loading your notes...' }) {
  return (
    <div role="status" aria-live="polite" aria-label={label}>
      <p className="sr-only">{label}</p>
      <div className="skeleton-grid" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <div key={index} className="skeleton-card">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="skeleton-line skeleton-line--title" />
              <div className="skeleton-line" />
              <div className="skeleton-line" style={{ width: '85%' }} />
            </div>
            <div className="skeleton-line skeleton-line--short" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default LoadingState;
