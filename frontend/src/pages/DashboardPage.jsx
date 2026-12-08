export default function DashboardPage({ catalog, notifications, onNavigate }) {
  const featuredCount = catalog.filter((item) => item.featured).length;
  const kidsCount = catalog.filter((item) => item.kidsSafe).length;
  const customStreams = catalog.filter((item) => item.streamUrl && item.streamUrl.trim() !== '').length;

  return (
    <div className="page">
      <h1 className="page-title">Dashboard Overview</h1>
      <div className="stats-grid">
        <div className="card stat-card" onClick={() => onNavigate('catalog')}>
          <span className="muted">Curated Titles</span>
          <strong className="stat-value">{catalog.length}</strong>
        </div>
        <div className="card stat-card" onClick={() => onNavigate('catalog')}>
          <span className="muted">Featured Banner</span>
          <strong className="stat-value">{featuredCount}</strong>
        </div>
        <div className="card stat-card" onClick={() => onNavigate('catalog')}>
          <span className="muted">Kids Safe Titles</span>
          <strong className="stat-value">{kidsCount}</strong>
        </div>
        <div className="card stat-card" onClick={() => onNavigate('catalog')}>
          <span className="muted">Custom Stream URLs</span>
          <strong className="stat-value">{customStreams}</strong>
        </div>
        <div className="card stat-card" onClick={() => onNavigate('notifications')}>
          <span className="muted">Active Notifications</span>
          <strong className="stat-value">{notifications.length}</strong>
        </div>
      </div>
    </div>
  );
}
