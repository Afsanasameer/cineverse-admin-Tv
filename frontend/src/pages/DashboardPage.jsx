import { useEffect, useState } from 'react';
import { adminApi } from '../api/adminApi.js';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import {
  IconBell,
  IconDatabase,
  IconEdit,
  IconFilm,
  IconKey,
  IconLink,
  IconPlus,
  IconRefresh,
  IconShield,
  IconStar,
} from '../components/Icons.jsx';
import '../styles/dashboard.css';

function formatRelative(value) {
  if (!value) return 'Recently';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function getPosterUrl(item) {
  if (item?.posterPath) {
    return item.posterPath.startsWith('http')
      ? item.posterPath
      : `https://image.tmdb.org/t/p/w342${item.posterPath}`;
  }
  if (item?.poster_path) {
    return `https://image.tmdb.org/t/p/w342${item.poster_path}`;
  }
  return null;
}

export default function DashboardPage({ onNavigate }) {
  const [catalog, setCatalog] = useState(null);
  const [notifications, setNotifications] = useState(null);
  const [systemStatus, setSystemStatus] = useState({
    backend: 'checking',
    tvFeed: 'checking',
    tmdbConfigured: null,
    databaseMode: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');

    const [catalogRes, notifRes, statusRes] = await Promise.allSettled([
      adminApi.getCatalog(),
      adminApi.getNotifications(),
      adminApi.getSystemStatus(),
    ]);

    const errors = [];
    if (catalogRes.status === 'fulfilled') {
      setCatalog(Array.isArray(catalogRes.value) ? catalogRes.value : []);
    } else {
      setCatalog(null);
      errors.push(`Catalog unavailable: ${catalogRes.reason?.message || 'request failed'}`);
    }

    if (notifRes.status === 'fulfilled') {
      setNotifications(Array.isArray(notifRes.value) ? notifRes.value : []);
    } else {
      setNotifications(null);
      errors.push(`Notifications unavailable: ${notifRes.reason?.message || 'request failed'}`);
    }

    if (statusRes.status === 'fulfilled') {
      setSystemStatus(statusRes.value);
    }

    if (errors.length > 0) setError(errors.join(' • '));
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const totalTitles = catalog ? catalog.length : '--';
  const featuredTitles = catalog ? catalog.filter((item) => item.featured) : [];
  const featuredCount = catalog ? featuredTitles.length : '--';
  const kidsSafeCount = catalog ? catalog.filter((item) => item.kidsSafe).length : '--';
  const customStreamsCount = catalog
    ? catalog.filter((item) => item.streamUrl && item.streamUrl.trim() !== '').length
    : '--';
  const activeNotifCount = notifications
    ? notifications.filter((item) => item.active !== false).length
    : '--';

  const featuredLead = featuredTitles[0] || null;
  const featuredPoster = featuredLead ? getPosterUrl(featuredLead) : null;
  const recentNotifications = notifications ? notifications.slice(0, 4) : [];

  const backendTone =
    systemStatus.backend === 'online'
      ? 'success'
      : systemStatus.backend === 'checking'
        ? 'neutral'
        : 'danger';
  const backendLabel =
    systemStatus.backend === 'online'
      ? 'Backend Online'
      : systemStatus.backend === 'checking'
        ? 'Checking...'
        : 'Backend Offline';

  const kpis = [
    {
      label: 'Total Titles',
      value: totalTitles,
      desc: 'Movies & TV series imported',
      icon: IconFilm,
      tone: 'cyan',
    },
    {
      label: 'Featured Content',
      value: featuredCount,
      desc: 'Active on TV Home carousel',
      icon: IconStar,
      tone: 'gold',
    },
    {
      label: 'Kids Safe',
      value: kidsSafeCount,
      desc: 'Approved for Kids profile',
      icon: IconShield,
      tone: 'green',
    },
    {
      label: 'Custom Streams',
      value: customStreamsCount,
      desc: 'Configured external URLs',
      icon: IconLink,
      tone: 'cyan',
    },
    {
      label: 'Active Notifications',
      value: activeNotifCount,
      desc: 'Live broadcast TV alerts',
      icon: IconBell,
      tone: 'gold',
    },
  ];

  return (
    <section className="dashboard-page">
      <header className="dash-hero">
        <div className="dash-hero-bg" aria-hidden="true" />
        <div className="dash-hero-left">
          <div className="dash-title-row">
            <h1>Dashboard</h1>
            <StatusBadge label={backendLabel} tone={backendTone} dot />
          </div>
          <p>Overview of your Cineverse TV platform</p>
        </div>
        <div className="dash-hero-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('catalog')}
          >
            <IconPlus size={15} />
            <span>Add Title</span>
          </button>
          <button
            type="button"
            className="btn btn-outline-cyan"
            onClick={() => onNavigate('notifications')}
          >
            <IconPlus size={15} />
            <span>Send Notification</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <div className="kpi-grid">
        {kpis.map(({ label, value, desc, icon: Icon, tone }, idx) => (
          <div
            key={label}
            className={`dash-kpi dash-kpi-${tone}`}
            style={{ '--stagger-index': idx }}
          >
            <div className="dash-kpi-head">
              <span className="dash-kpi-icon">
                <Icon size={15} />
              </span>
              <span>{label}</span>
            </div>
            <div className="dash-kpi-value">{value}</div>
            <span className="dash-kpi-desc">{desc}</span>
          </div>
        ))}
      </div>

      <div className="dashboard-main-grid">
        <div className="card">
          <div className="section-card-head">
            <h2 className="card-title">Featured TV Preview</h2>
          </div>

          {loading ? (
            <LoadingState label="Loading featured title..." />
          ) : featuredLead ? (
            <div className="featured-preview">
              <div className="featured-poster-wrap">
                {featuredPoster ? (
                  <img
                    src={featuredPoster}
                    alt={featuredLead.title}
                    className="featured-poster-img"
                  />
                ) : (
                  <div className="featured-poster-fallback">
                    <img src="/cineverse_logo.png" alt="Cineverse placeholder" />
                    <span>No TMDB poster</span>
                  </div>
                )}
              </div>
              <div className="featured-details">
                <div>
                  <h3>{featuredLead.title}</h3>
                  <p className="featured-meta">
                    <StatusBadge
                      label={featuredLead.mediaType === 'tv' ? 'TV SERIES' : 'MOVIE'}
                      tone="neutral"
                    />
                  </p>
                </div>
                <div className="featured-badges">
                  <StatusBadge label="★ Featured" tone="gold" />
                  <StatusBadge
                    label={featuredLead.kidsSafe ? 'Kids Safe' : 'General'}
                    tone={featuredLead.kidsSafe ? 'success' : 'neutral'}
                  />
                  <StatusBadge
                    label={
                      featuredLead.streamUrl && featuredLead.streamUrl.trim() !== ''
                        ? 'Custom Stream'
                        : 'Fallback MP4'
                    }
                    tone={
                      featuredLead.streamUrl && featuredLead.streamUrl.trim() !== ''
                        ? 'cyan'
                        : 'neutral'
                    }
                    dot
                  />
                </div>
                <p className="featured-meta">
                  TMDB #{featuredLead.tmdbId} — synced via{' '}
                  <code>/api/tv/home-config</code>.
                </p>
                <div className="featured-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onNavigate('catalog')}
                  >
                    <IconEdit size={13} />
                    <span>Edit Title</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onNavigate('catalog')}
                  >
                    <IconRefresh size={13} />
                    <span>Change Featured</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              variant="featured"
              title="No featured title pinned"
              description="Pin a movie or TV series in Catalog & Streams to preview it here."
              actionLabel="Pin Featured Title"
              onAction={() => onNavigate('catalog')}
            />
          )}
        </div>

        <div className="card">
          <div className="section-card-head">
            <h2 className="card-title">Recent Notifications</h2>
            <button
              type="button"
              className="link-cyan"
              onClick={() => onNavigate('notifications')}
            >
              View All
            </button>
          </div>

          {loading ? (
            <LoadingState label="Loading notifications..." />
          ) : recentNotifications.length === 0 ? (
            <EmptyState
              variant="notifications"
              title="No notifications yet"
              description="Send a broadcast alert to see it listed here."
              actionLabel="Compose Alert"
              onAction={() => onNavigate('notifications')}
            />
          ) : (
            <div className="recent-notif-list">
              {recentNotifications.map((item) => (
                <div key={item.id} className="recent-notif-item">
                  <div className="recent-notif-top">
                    <div className="recent-notif-title-group">
                      <strong>{item.title}</strong>
                      <StatusBadge
                        label={item.active === false ? 'Inactive' : 'Active'}
                        tone={item.active === false ? 'neutral' : 'success'}
                      />
                    </div>
                    <span className="recent-notif-date">{formatRelative(item.createdAt)}</span>
                  </div>
                  <p>{item.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="section-card-head" style={{ marginBottom: '0.8rem' }}>
          <h2 className="card-title">System Overview</h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={loadDashboard}
            disabled={loading}
          >
            <IconRefresh size={13} />
            <span>Refresh</span>
          </button>
        </div>
        <div className="system-overview-grid">
          <div className="system-tile">
            <span
              className={`system-dot ${
                systemStatus.backend === 'online'
                  ? 'online'
                  : systemStatus.backend === 'checking'
                    ? 'neutral'
                    : 'offline'
              }`}
              aria-hidden="true"
            />
            <div className="system-tile-text">
              <span className="system-tile-label">
                Backend API:{' '}
                {systemStatus.backend === 'online'
                  ? 'Connected'
                  : systemStatus.backend === 'checking'
                    ? 'Checking'
                    : 'Offline'}
              </span>
              <span className="system-tile-sub">(http://localhost:8080)</span>
            </div>
          </div>

          <div className="system-tile">
            <span
              className={`system-dot ${
                systemStatus.tvFeed === 'online'
                  ? 'online'
                  : systemStatus.tvFeed === 'checking'
                    ? 'neutral'
                    : 'offline'
              }`}
              aria-hidden="true"
            />
            <div className="system-tile-text">
              <span className="system-tile-label">
                TV Feed Endpoint:{' '}
                {systemStatus.tvFeed === 'online'
                  ? 'Operational'
                  : systemStatus.tvFeed === 'checking'
                    ? 'Checking'
                    : 'Offline'}
              </span>
              <span className="system-tile-sub">(GET /api/tv/home-config)</span>
            </div>
          </div>

          <div className="system-tile">
            <span className="system-tile-icon">
              <IconDatabase size={15} />
            </span>
            <div className="system-tile-text">
              <span className="system-tile-label">
                Database Mode: {systemStatus.databaseMode ? 'Active' : 'Not exposed'}
              </span>
              <span className="system-tile-sub">
                ({systemStatus.databaseMode || 'H2 / MySQL / PostgreSQL'})
              </span>
            </div>
          </div>

          <div className="system-tile">
            <span className="system-tile-icon">
              <IconKey size={15} />
            </span>
            <div className="system-tile-text">
              <span className="system-tile-label">TMDB Integration</span>
              <span className="system-tile-sub">
                (
                {systemStatus.tmdbConfigured === true
                  ? 'Configured'
                  : systemStatus.tmdbConfigured === false
                    ? 'Missing Key'
                    : 'Not exposed'}
                )
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
