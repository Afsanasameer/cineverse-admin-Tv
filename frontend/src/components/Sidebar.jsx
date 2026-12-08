import {
  IconBell,
  IconClose,
  IconDashboard,
  IconFilm,
  IconLogout,
  IconSettings,
} from './Icons.jsx';
import '../styles/sidebar.css';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: IconDashboard },
  { id: 'catalog', label: 'Catalog & Streams', icon: IconFilm },
  { id: 'notifications', label: 'Notifications', icon: IconBell },
  { id: 'settings', label: 'Settings & Docs', icon: IconSettings },
];

export default function Sidebar({ activePage, username, onNavigate, onLogout, open, onClose }) {
  const displayName = username || 'admin';
  const initials = displayName.slice(0, 2).toUpperCase();

  const handleNav = (id) => {
    onNavigate(id);
    if (onClose) onClose();
  };

  return (
    <>
      {open && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="sidebar-brand-left">
            <img src="/cineverse_logo.png" alt="Cineverse" className="sidebar-logo" />
            <div className="sidebar-brand-title">
              <strong>Cineverse</strong>
              <span className="admin-badge">Admin</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <IconClose size={16} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`sidebar-nav-btn ${activePage === id ? 'active' : ''}`}
              aria-current={activePage === id ? 'page' : undefined}
              onClick={() => handleNav(id)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar" aria-hidden="true">
              {initials}
            </div>
            <div className="sidebar-user-meta">
              <span className="sidebar-user-name">{displayName}</span>
              <span className="sidebar-user-role">Administrator</span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary sidebar-logout-btn"
            onClick={onLogout}
          >
            <IconLogout size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
