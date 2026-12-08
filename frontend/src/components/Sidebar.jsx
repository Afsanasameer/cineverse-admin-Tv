export default function Sidebar({ activePage, onSelectPage, onLogout }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'catalog', label: 'Catalog & Streams' },
    { id: 'notifications', label: 'Notifications' }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>Cineverse</h2>
        <span className="badge">Admin</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={activePage === item.id ? 'nav-btn active' : 'nav-btn'}
            onClick={() => onSelectPage(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <button type="button" className="secondary logout-btn" onClick={onLogout}>
        Logout
      </button>
    </aside>
  );
}
