import { useEffect, useState } from 'react';
import { fetchCatalog, fetchNotifications } from './api/adminApi';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CatalogPage from './pages/CatalogPage';
import NotificationsPage from './pages/NotificationsPage';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('cineverse_admin_token') || '');
  const [activePage, setActivePage] = useState('dashboard');
  const [catalog, setCatalog] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const loadData = async () => {
    try {
      const [catData, notifData] = await Promise.all([
        fetchCatalog(),
        fetchNotifications()
      ]);
      setCatalog(catData);
      setNotifications(notifData);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem('cineverse_admin_token', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('cineverse_admin_token');
    setToken('');
  };

  if (!token) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="layout">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        onLogout={handleLogout}
      />
      <main className="main-content">
        {activePage === 'dashboard' && (
          <DashboardPage
            catalog={catalog}
            notifications={notifications}
            onNavigate={setActivePage}
          />
        )}
        {activePage === 'catalog' && (
          <CatalogPage catalog={catalog} onRefresh={loadData} />
        )}
        {activePage === 'notifications' && (
          <NotificationsPage notifications={notifications} onRefresh={loadData} />
        )}
      </main>
    </div>
  );
}
