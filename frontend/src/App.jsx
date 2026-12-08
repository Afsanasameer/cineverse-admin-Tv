import { useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import { IconMenu } from './components/Icons.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

const AUTH_STORAGE_KEY = 'cineverse_admin_user';

function readStoredUser() {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (typeof parsed === 'string') {
      return { token: parsed, username: 'admin' };
    }
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(readStoredUser);
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLoginSuccess = (authData) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
    setUser(authData);
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    setSidebarOpen(false);
    setActivePage('dashboard');
  };

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActivePage} />;
      case 'catalog':
        return <CatalogPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        username={user.username}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNavigate={setActivePage}
        onLogout={handleLogout}
      />
      <div className="main-shell">
        <div className="mobile-topbar">
          <div className="mobile-brand">
            <img src="/cineverse_logo.png" alt="Cineverse" />
            <span>Cineverse Admin</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <IconMenu size={18} />
          </button>
        </div>
        <main className="main-content">
          <div key={activePage} className="page-transition">
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  );
}
