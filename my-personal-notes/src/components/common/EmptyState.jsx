import React from 'react';

function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  dataTestId,
}) {
  return (
    <div className="state-box" data-testid={dataTestId}>
      {Icon && (
        <span className="state-box__icon" aria-hidden="true">
          <Icon size={22} strokeWidth={1.8} />
        </span>
      )}
      <h2 className="state-box__title">{title}</h2>
      <p className="state-box__desc">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn--primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
