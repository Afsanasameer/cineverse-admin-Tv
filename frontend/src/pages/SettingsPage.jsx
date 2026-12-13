import { useEffect, useState } from 'react';
import { adminApi } from '../api/adminApi.js';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import {
  IconDatabase,
  IconEye,
  IconEyeOff,
  IconRefresh,
  IconServer,
  IconTv,
} from '../components/Icons.jsx';
import '../styles/settings.css';

const DB_EXAMPLES = {
  h2: {
    label: 'H2 (Local)',
    file: 'backend/src/main/resources/application.properties',
    code: `spring.datasource.url=jdbc:h2:file:./data/cineverse
spring.datasource.driverClassName=org.h2.Driver
spring.jpa.hibernate.ddl-auto=update`,
  },
  mysql: {
    label: 'MySQL',
    file: 'backend/src/main/resources/application.properties',
    code: `spring.datasource.url=jdbc:mysql://localhost:3306/cineverse
spring.datasource.username=your_user
spring.datasource.password=your_password`,
  },
  postgres: {
    label: 'PostgreSQL',
    file: 'backend/src/main/resources/application.properties',
    code: `spring.datasource.url=jdbc:postgresql://localhost:5432/cineverse
spring.datasource.username=your_user
spring.datasource.password=your_password`,
  },
};

const SETTING_LABELS = {
  'tmdb.apiKey': 'TMDB API Key',
  'tv.appName': 'TV App Display Name',
  'db.mode': 'Database Mode',
};

export default function SettingsPage() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState(null);
  const [revealedKeys, setRevealedKeys] = useState({});
  const [activeTab, setActiveTab] = useState('database');
  const [selectedDb, setSelectedDb] = useState('h2');
  const [copiedId, setCopiedId] = useState('');
  const [systemStatus, setSystemStatus] = useState({
    backend: 'checking',
    tvFeed: 'checking',
    tmdbConfigured: null,
    databaseMode: null,
  });
  const [error, setError] = useState('');
  const [savedMessage, setSavedMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    const [settingsRes, statusRes] = await Promise.allSettled([
      adminApi.getSettings(),
      adminApi.getSystemStatus(),
    ]);

    if (settingsRes.status === 'fulfilled') {
      setSettings(Array.isArray(settingsRes.value) ? settingsRes.value : []);
    } else {
      setError(settingsRes.reason?.message || 'Unable to load runtime settings.');
    }

    if (statusRes.status === 'fulfilled') {
      setSystemStatus(statusRes.value);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (item) => {
    setError('');
    setSavedMessage('');
    setSavingKey(item.settingKey);
    try {
      await adminApi.saveSetting(item.settingKey, item.settingValue, item.description);
      setSavedMessage(`Saved "${SETTING_LABELS[item.settingKey] || item.settingKey}".`);
      await loadData();
    } catch (err) {
      setError(err.message || `Failed to save "${item.settingKey}".`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleValueChange = (key, value) => {
    setSettings((prev) =>
      prev.map((item) => (item.settingKey === key ? { ...item, settingValue: value } : item))
    );
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const toggleReveal = (key) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const backendTone =
    systemStatus.backend === 'online'
      ? 'success'
      : systemStatus.backend === 'checking'
        ? 'neutral'
        : 'danger';

  const tvTone =
    systemStatus.tvFeed === 'online'
      ? 'success'
      : systemStatus.tvFeed === 'checking'
        ? 'neutral'
        : 'danger';

  const dbExample = DB_EXAMPLES[selectedDb];

  return (
    <section className="settings-page">
      <header className="page-header">
        <div>
          <div className="page-title-inline">
            <h1>Settings &amp; Docs</h1>
            <span className="page-breadcrumb">Dashboard / Settings</span>
          </div>
          <p>Manage runtime configuration, system health, and Android TV integration docs</p>
        </div>
        <div className="page-header-actions">
          <StatusBadge
            label={
              systemStatus.backend === 'online'
                ? 'Backend Online'
                : systemStatus.backend === 'checking'
                  ? 'Checking...'
                  : 'Backend Offline'
            }
            tone={backendTone}
            dot
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadData}
            disabled={loading}
          >
            <IconRefresh size={14} />
            <span>Check Status</span>
          </button>
        </div>
      </header>

      <div className="status-grid">
        <div className="card status-card status-card-green">
          <div className="status-card-top">
            <span className="status-card-label">
              <span className="status-card-icon"><IconServer size={15} /></span>
              Backend API
            </span>
            <StatusBadge
              label={
                systemStatus.backend === 'online'
                  ? 'Online'
                  : systemStatus.backend === 'checking'
                    ? 'Checking'
                    : 'Offline'
              }
              tone={backendTone}
              dot
            />
          </div>
          <strong className="status-value">http://localhost:8080</strong>
          <span className="status-meta">Spring Boot admin &amp; TV REST API</span>
        </div>

        <div className="card status-card">
          <div className="status-card-top">
            <span className="status-card-label">
              <span className="status-card-icon"><IconTv size={15} /></span>
              TV Feed Endpoint
            </span>
            <StatusBadge
              label={
                systemStatus.tvFeed === 'online'
                  ? 'Reachable'
                  : systemStatus.tvFeed === 'checking'
                    ? 'Checking'
                    : 'Offline'
              }
              tone={tvTone}
              dot
            />
          </div>
          <strong className="status-value">GET /api/tv/home-config</strong>
          <span className="status-meta">Featured titles, streams &amp; notifications</span>
        </div>

        <div className="card status-card status-card-gold">
          <div className="status-card-top">
            <span className="status-card-label">
              <span className="status-card-icon"><IconDatabase size={15} /></span>
              Database Mode
            </span>
            <StatusBadge
              label={systemStatus.databaseMode ? 'Configured' : 'Not exposed'}
              tone={systemStatus.databaseMode ? 'gold' : 'neutral'}
            />
          </div>
          <strong className="status-value">
            {systemStatus.databaseMode || 'H2 / MySQL / PostgreSQL'}
          </strong>
          <span className="status-meta">Switchable via application.properties</span>
        </div>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}
      {savedMessage && (
        <div className="success-banner" role="status">
          {savedMessage}
        </div>
      )}

      {/* Runtime Settings */}
      <div className="card">
        <div className="settings-section-head">
          <div>
            <h2 className="card-title">Runtime Settings</h2>
            <p className="card-subtitle">
              Edit backend-stored values without rebuilding the application
            </p>
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading settings..." />
        ) : settings.length === 0 ? (
          <p className="status-meta">No runtime settings returned by the backend.</p>
        ) : (
          <div className="settings-list">
            {settings.map((item) => {
              const isSecret = item.settingKey === 'tmdb.apiKey';
              const isRevealed = Boolean(revealedKeys[item.settingKey]);
              return (
                <div key={item.id || item.settingKey} className="setting-row">
                  <div className="setting-info">
                    <div className="setting-key-row">
                      <strong>{SETTING_LABELS[item.settingKey] || item.settingKey}</strong>
                      <span className="setting-key-tag">{item.settingKey}</span>
                    </div>
                    <small>{item.description || 'Configuration value'}</small>
                  </div>

                  <div className="setting-controls">
                    <div className="setting-input-wrap">
                      <input
                        className="input"
                        type={isSecret && !isRevealed ? 'password' : 'text'}
                        value={item.settingValue || ''}
                        onChange={(e) => handleValueChange(item.settingKey, e.target.value)}
                        aria-label={item.settingKey}
                      />
                      {isSecret && (
                        <button
                          type="button"
                          className="setting-eye-btn"
                          onClick={() => toggleReveal(item.settingKey)}
                          aria-label={isRevealed ? 'Hide API key' : 'Show API key'}
                        >
                          {isRevealed ? <IconEyeOff size={15} /> : <IconEye size={15} />}
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handleSave(item)}
                      disabled={savingKey === item.settingKey}
                    >
                      {savingKey === item.settingKey ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tabbed Integration Guide */}
      <div className="card">
        <div className="docs-header">
          <div>
            <h2 className="card-title">Integration Guide</h2>
            <p className="card-subtitle">Setup reference for database, TMDB, and Android TV</p>
          </div>
          <div className="docs-tabs" role="tablist" aria-label="Integration documentation tabs">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'database'}
              className={`docs-tab-btn ${activeTab === 'database' ? 'active' : ''}`}
              onClick={() => setActiveTab('database')}
            >
              Database Setup
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tmdb'}
              className={`docs-tab-btn ${activeTab === 'tmdb' ? 'active' : ''}`}
              onClick={() => setActiveTab('tmdb')}
            >
              TMDB Integration
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tv'}
              className={`docs-tab-btn ${activeTab === 'tv' ? 'active' : ''}`}
              onClick={() => setActiveTab('tv')}
            >
              Android TV
            </button>
          </div>
        </div>

        {activeTab === 'database' && (
          <div className="docs-panel" role="tabpanel">
            <div className="db-selector-row">
              <div className="db-pills">
                {Object.entries(DB_EXAMPLES).map(([id, cfg]) => (
                  <button
                    key={id}
                    type="button"
                    className={`db-pill-btn ${selectedDb === id ? 'active' : ''}`}
                    onClick={() => setSelectedDb(id)}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
              <span className="docs-note">Example snippets only — not live DB credentials.</span>
            </div>

            <div className="snippet-box">
              <div className="snippet-head">
                <span>{dbExample.file}</span>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => handleCopy(`db-${selectedDb}`, dbExample.code)}
                >
                  {copiedId === `db-${selectedDb}` ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre className="snippet-code">{dbExample.code}</pre>
            </div>
          </div>
        )}

        {activeTab === 'tmdb' && (
          <div className="docs-panel" role="tabpanel">
            <div className="docs-summary-row">
              <div className="docs-mini-card">
                <strong>1. Backend-Only Key</strong>
                <p>
                  Store your TMDB v3 key in Runtime Settings above or via{' '}
                  <code>TMDB_API_KEY</code> on the server.
                </p>
              </div>
              <div className="docs-mini-card">
                <strong>2. Proxied Search</strong>
                <p>
                  The Catalog page calls <code>/api/admin/tmdb/search</code> so keys never reach
                  the browser.
                </p>
              </div>
              <div className="docs-mini-card">
                <strong>3. Metadata Sync</strong>
                <p>
                  Imported items save <code>tmdbId</code>, title, and type for TV poster &amp;
                  detail lookup.
                </p>
              </div>
            </div>

            <div className="snippet-box">
              <div className="snippet-head">
                <span>Backend Environment Variable</span>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => handleCopy('tmdb-env', 'export TMDB_API_KEY=your_tmdb_v3_key')}
                >
                  {copiedId === 'tmdb-env' ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre className="snippet-code">export TMDB_API_KEY=your_tmdb_v3_key</pre>
            </div>
          </div>
        )}

        {activeTab === 'tv' && (
          <div className="docs-panel" role="tabpanel">
            <div className="docs-summary-row">
              <div className="docs-mini-card">
                <strong>Emulator Base URL</strong>
                <p>
                  Point Retrofit to <code>http://10.0.2.2:8080/</code> when running the Android TV
                  emulator locally.
                </p>
              </div>
              <div className="docs-mini-card">
                <strong>Home Config Feed</strong>
                <p>
                  Calls <code>GET /api/tv/home-config</code> to pull notifications and stream
                  overrides.
                </p>
              </div>
              <div className="docs-mini-card">
                <strong>Default Playback</strong>
                <p>
                  Titles without a custom stream URL automatically fall back to{' '}
                  <code>sample-30s.mp4</code>.
                </p>
              </div>
            </div>

            <div className="snippet-box">
              <div className="snippet-head">
                <span>GET /api/tv/home-config</span>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() =>
                    handleCopy(
                      'tv-endpoint',
                      'curl http://localhost:8080/api/tv/home-config'
                    )
                  }
                >
                  {copiedId === 'tv-endpoint' ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre className="snippet-code">curl http://localhost:8080/api/tv/home-config</pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
