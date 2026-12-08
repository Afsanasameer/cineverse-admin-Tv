function EmptyIllustration({ variant = 'catalog' }) {
  if (variant === 'notifications') {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="6" y="6" width="36" height="36" rx="10" fill="#1B2032" stroke="#24293D" />
        <path d="M30 21a6 6 0 1 0-12 0c0 6-2.5 8-2.5 8h17S30 27 30 21z" stroke="#94A3B8" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M26 32a2 2 0 0 1-4 0" stroke="#00E5FF" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (variant === 'featured') {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="6" y="6" width="36" height="36" rx="10" fill="#1B2032" stroke="#24293D" />
        <polygon points="24 14 27.1 20.3 34 21.3 29 26.2 30.2 33 24 29.8 17.8 33 19 26.2 14 21.3 20.9 20.3 24 14" stroke="#E5A93C" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  if (variant === 'search') {
    return (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="6" y="6" width="36" height="36" rx="10" fill="#1B2032" stroke="#24293D" />
        <circle cx="22" cy="22" r="7" stroke="#94A3B8" strokeWidth="1.8" />
        <line x1="27" y1="27" x2="33" y2="33" stroke="#00E5FF" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="36" height="36" rx="10" fill="#1B2032" stroke="#24293D" />
      <rect x="14" y="16" width="20" height="16" rx="2.5" stroke="#94A3B8" strokeWidth="1.8" />
      <line x1="19" y1="16" x2="19" y2="32" stroke="#24293D" strokeWidth="1.5" />
      <line x1="29" y1="16" x2="29" y2="32" stroke="#24293D" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="2.5" stroke="#00E5FF" strokeWidth="1.5" />
    </svg>
  );
}

export default function EmptyState({ variant = 'catalog', title, description, actionLabel, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <EmptyIllustration variant={variant} />
      </div>
      {title && <h3 className="empty-state-title">{title}</h3>}
      {description && <p className="empty-state-desc">{description}</p>}
      {actionLabel && onAction && (
        <button type="button" className="btn btn-secondary empty-state-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
