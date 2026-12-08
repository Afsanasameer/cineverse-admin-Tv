import { useEffect, useState } from 'react';

const API_ADMIN = '/api/admin';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('cineverse_admin_token') || '');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [catalog, setCatalog] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [tmdbQuery, setTmdbQuery] = useState('');
  const [tmdbResults, setTmdbResults] = useState([]);
  const [titleForm, setTitleForm] = useState({
    tmdbId: '',
    title: '',
    mediaType: 'movie',
    streamUrl: '',
    featured: false,
    kidsSafe: false
  });
  const [notifForm, setNotifForm] = useState({ title: '', message: '' });

  const loadData = async () => {
    try {
      const [catRes, notifRes] = await Promise.all([
        fetch(`${API_ADMIN}/catalog`),
        fetch(`${API_ADMIN}/notifications`)
      ]);
      if (catRes.ok) setCatalog(await catRes.json());
      if (notifRes.ok) setNotifications(await notifRes.json());
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('cineverse_admin_token', data.token);
        setToken(data.token);
      } else {
        setLoginError(data.error || 'Login failed');
      }
    } catch {
      setLoginError('Cannot reach backend server');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('cineverse_admin_token');
    setToken('');
  };

  const handleTmdbSearch = async (e) => {
    e.preventDefault();
    if (!tmdbQuery.trim()) return;
    const res = await fetch(`${API_ADMIN}/tmdb/search?query=${encodeURIComponent(tmdbQuery)}`);
    if (res.ok) {
      const data = await res.json();
      setTmdbResults((data.results || []).slice(0, 5));
    }
  };

  const handleImportTmdb = (item) => {
    setTitleForm({
      ...titleForm,
      tmdbId: String(item.id),
      title: item.title || item.name || '',
      mediaType: item.media_type === 'tv' ? 'tv' : 'movie'
    });
    setTmdbResults([]);
    setTmdbQuery('');
  };

  const handleAddTitle = async (e) => {
    e.preventDefault();
    if (!titleForm.title.trim()) return;
    await fetch(`${API_ADMIN}/catalog`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...titleForm,
        tmdbId: titleForm.tmdbId ? Number(titleForm.tmdbId) : null
      })
    });
    setTitleForm({ tmdbId: '', title: '', mediaType: 'movie', streamUrl: '', featured: false, kidsSafe: false });
    loadData();
  };

  const handleToggleFlag = async (item, field) => {
    await fetch(`${API_ADMIN}/catalog/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, [field]: !item[field] })
    });
    loadData();
  };

  const handleDeleteTitle = async (id) => {
    await fetch(`${API_ADMIN}/catalog/${id}`, { method: 'DELETE' });
    loadData();
  };

  const handleAddNotification = async (e) => {
    e.preventDefault();
    if (!notifForm.title.trim() || !notifForm.message.trim()) return;
    await fetch(`${API_ADMIN}/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...notifForm, active: true })
    });
    setNotifForm({ title: '', message: '' });
    loadData();
  };

  const handleDeleteNotification = async (id) => {
    await fetch(`${API_ADMIN}/notifications/${id}`, { method: 'DELETE' });
    loadData();
  };

  if (!token) {
    return (
      <div className="login-wrap">
        <form onSubmit={handleLogin} className="card login-card">
          <h1>Cineverse Admin</h1>
          <p className="muted">Sign in to manage TV catalog &amp; notifications</p>
          {loginError && <p className="error-text">{loginError}</p>}
          <input
            type="text"
            placeholder="Username"
            required
            value={loginForm.username}
            onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            required
            value={loginForm.password}
            onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
          />
          <button type="submit">Sign In</button>
        </form>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Cineverse Admin</h1>
          <span className="badge">TV Catalog &amp; Notifications</span>
        </div>
        <button className="secondary" onClick={handleLogout}>Logout</button>
      </header>

      <div className="grid">
        <section className="card">
          <h2>Curated Catalog &amp; Streams</h2>

          <form onSubmit={handleTmdbSearch} className="search-row">
            <input
              type="text"
              placeholder="Search TMDB to import..."
              value={tmdbQuery}
              onChange={(e) => setTmdbQuery(e.target.value)}
            />
            <button type="submit" className="secondary">Search</button>
          </form>

          {tmdbResults.length > 0 && (
            <ul className="list tmdb-dropdown">
              {tmdbResults.map((r) => (
                <li key={r.id} className="list-item">
                  <span>{r.title || r.name} ({r.media_type || 'movie'})</span>
                  <button type="button" className="secondary" onClick={() => handleImportTmdb(r)}>Import</button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleAddTitle} className="form">
            <input
              type="number"
              placeholder="TMDB ID (optional)"
              value={titleForm.tmdbId}
              onChange={(e) => setTitleForm({ ...titleForm, tmdbId: e.target.value })}
            />
            <input
              type="text"
              placeholder="Title"
              required
              value={titleForm.title}
              onChange={(e) => setTitleForm({ ...titleForm, title: e.target.value })}
            />
            <select
              value={titleForm.mediaType}
              onChange={(e) => setTitleForm({ ...titleForm, mediaType: e.target.value })}
            >
              <option value="movie">Movie</option>
              <option value="tv">TV Show</option>
            </select>
            <input
              type="url"
              placeholder="Stream URL (MP4 / HLS)"
              value={titleForm.streamUrl}
              onChange={(e) => setTitleForm({ ...titleForm, streamUrl: e.target.value })}
            />
            <div className="checkboxes">
              <label>
                <input
                  type="checkbox"
                  checked={titleForm.featured}
                  onChange={(e) => setTitleForm({ ...titleForm, featured: e.target.checked })}
                />
                Featured Banner
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={titleForm.kidsSafe}
                  onChange={(e) => setTitleForm({ ...titleForm, kidsSafe: e.target.checked })}
                />
                Kids Safe
              </label>
            </div>
            <button type="submit">Add Title</button>
          </form>

          <ul className="list">
            {catalog.map((item) => (
              <li key={item.id} className="list-item">
                <div>
                  <strong>{item.title}</strong> ({item.mediaType})
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className={item.featured ? 'tag-btn active' : 'tag-btn'}
                    onClick={() => handleToggleFlag(item, 'featured')}
                  >
                    Featured
                  </button>
                  <button
                    type="button"
                    className={item.kidsSafe ? 'tag-btn active' : 'tag-btn'}
                    onClick={() => handleToggleFlag(item, 'kidsSafe')}
                  >
                    Kids
                  </button>
                  <button className="danger" onClick={() => handleDeleteTitle(item.id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>TV Notifications</h2>
          <form onSubmit={handleAddNotification} className="form">
            <input
              type="text"
              placeholder="Notification Title"
              required
              value={notifForm.title}
              onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
            />
            <textarea
              placeholder="Message for TV viewers"
              required
              rows={3}
              value={notifForm.message}
              onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
            />
            <button type="submit">Send Notification</button>
          </form>

          <ul className="list">
            {notifications.map((n) => (
              <li key={n.id} className="list-item">
                <div>
                  <strong>{n.title}</strong>
                  <p>{n.message}</p>
                </div>
                <button className="danger" onClick={() => handleDeleteNotification(n.id)}>Delete</button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
