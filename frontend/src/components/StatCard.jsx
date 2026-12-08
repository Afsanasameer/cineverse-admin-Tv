export default function StatCard({ label, value, description, icon, accent = 'cyan', index = 0 }) {
  return (
    <div
      className={`stat-card stat-accent-${accent}`}
      style={{ '--stagger-index': index }}
    >
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        {icon && <span className="stat-card-icon">{icon}</span>}
      </div>
      <div className="stat-card-value">{value}</div>
      {description && <p className="stat-card-desc">{description}</p>}
    </div>
  );
}
