export default function StatusBadge({ label, tone = 'neutral', dot = false }) {
  return (
    <span className={`status-badge status-tone-${tone}`}>
      {dot && <span className="status-badge-dot" aria-hidden="true" />}
      {label}
    </span>
  );
}
