import { useEffect, useMemo, useRef, useState } from 'react';
import { adminApi } from '../api/adminApi.js';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { IconBell, IconPlus, IconSearch, IconSend, IconTrash } from '../components/Icons.jsx';
import '../styles/notifications.css';

const TITLE_MAX = 80;
const MESSAGE_MAX = 200;

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function NotificationsPage() {
  const titleInputRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(null);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [historySearch, setHistorySearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
      setBackendOnline(true);
    } catch (err) {
      setError(err.message);
      setBackendOnline(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedTitle = title.trim();
    const trimmedMessage = message.trim();
    if (!trimmedTitle || !trimmedMessage) {
      setError('Both notification title and message are required.');
      return;
    }

    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await adminApi.createNotification({
        title: trimmedTitle,
        message: trimmedMessage,
        targetType: 'ALL',
        active: true,
      });
      setTitle('');
      setMessage('');
      setSuccess('Notification broadcast sent to Cineverse TV.');
      await loadNotifications();
    } catch (err) {
      setError(err.message || 'Unable to send notification.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setSuccess('');
    try {
      await adminApi.deleteNotification(deleteTarget.id);
      setSuccess(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadNotifications();
    } catch (err) {
      setError(err.message || 'Unable to delete notification.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredNotifications = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return notifications.filter((item) => {
      if (q && !(`${item.title || ''} ${item.message || ''}`.toLowerCase().includes(q))) {
        return false;
      }
      if (statusFilter === 'active' && item.active === false) return false;
      if (statusFilter === 'inactive' && item.active !== false) return false;
      return true;
    });
  }, [notifications, historySearch, statusFilter]);

  const previewTitle = title.trim() || 'Holiday Special Release: Stream Now';
  const previewMessage =
    message.trim() ||
    'Type a notification on the left to preview how it appears inside the Cineverse Android TV overlay.';

  return (
    <section className="notifications-page">
      <header className="page-header">
        <div>
          <div className="page-title-inline">
            <h1>Notifications</h1>
            <span className="page-breadcrumb">Dashboard / Notifications</span>
          </div>
          <p>Broadcast system alerts and announcements to the Android TV application</p>
        </div>
        <div className="page-header-actions">
          <StatusBadge
            label={
              backendOnline === true
                ? 'Connected to TV App'
                : backendOnline === false
                  ? 'Backend Offline'
                  : 'Checking...'
            }
            tone={backendOnline === true ? 'success' : backendOnline === false ? 'danger' : 'neutral'}
            dot
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => titleInputRef.current?.focus()}
          >
            <IconPlus size={15} />
            <span>Add Quick Alert</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="success-banner" role="status">
          {success}
        </div>
      )}

      <div className="notifications-grid">
        <form className="card compose-card" onSubmit={handleSubmit} noValidate>
          <div>
            <h2 className="card-title">Compose Notification</h2>
            <p className="card-subtitle">Send real-time broadcast alert to active Android TV devices</p>
          </div>

          <label className="form-field">
            <span>Notification Title</span>
            <input
              ref={titleInputRef}
              className="input"
              type="text"
              maxLength={TITLE_MAX}
              placeholder="e.g. New Weekend Premieres"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <label className="form-field">
            <span>Message</span>
            <textarea
              className="textarea"
              rows="4"
              maxLength={MESSAGE_MAX}
              placeholder="Write a short announcement for TV viewers..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <span className="char-hint">
              {message.length}/{MESSAGE_MAX}
            </span>
          </label>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <IconSend size={15} />
            <span>{submitting ? 'Sending...' : 'Send Notification'}</span>
          </button>
        </form>

        <div className="card tv-preview-card">
          <div>
            <h2 className="card-title">Live TV Bell Preview</h2>
            <p className="card-subtitle">Simulated Android TV HUD overlay appearance</p>
          </div>

          <div className="tv-hud-frame" aria-label="Android TV notification preview">
            <div className="tv-hud-mock-bg" aria-hidden="true">
              <div className="tv-hud-nav">
                <span>Home</span>
                <span>Movies</span>
                <span>TV Shows</span>
                <span>My List</span>
              </div>
              <div className="tv-hud-hero-text">
                <strong>TV Home</strong>
                <span>Featured banner &amp; continue watching row on Android TV</span>
              </div>
            </div>

            <div className="tv-hud-tiles tv-hud-mock-bg" aria-hidden="true">
              <div className="tv-hud-tile" />
              <div className="tv-hud-tile" />
              <div className="tv-hud-tile" />
              <div className="tv-hud-tile" />
            </div>

            <div className="tv-bell-toast">
              <div className="tv-bell-circle" aria-hidden="true">
                <IconBell size={16} />
              </div>
              <div className="tv-bell-body">
                <strong>{previewTitle}</strong>
                <p>{previewMessage}</p>
                <span className="tv-bell-meta">Just now • Cineverse TV</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width Notification History Table */}
      <div className="card">
        <div className="history-toolbar">
          <div>
            <h2 className="card-title">Notification History</h2>
            <p className="card-subtitle">Previous broadcast alerts delivered to Android TV devices</p>
          </div>

          <div className="history-filters">
            <div className="search-input-wrap">
              <span className="search-input-icon">
                <IconSearch size={14} />
              </span>
              <input
                className="input"
                type="text"
                placeholder="Search"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                aria-label="Search notifications"
              />
            </div>

            <div className="segmented-group" role="group" aria-label="Filter notifications by status">
              <button
                type="button"
                className={`segmented-btn ${statusFilter === 'all' ? 'active' : ''}`}
                aria-pressed={statusFilter === 'all'}
                onClick={() => setStatusFilter('all')}
              >
                All Alerts
              </button>
              <button
                type="button"
                className={`segmented-btn ${statusFilter === 'active' ? 'active' : ''}`}
                aria-pressed={statusFilter === 'active'}
                onClick={() => setStatusFilter('active')}
              >
                Active
              </button>
              <button
                type="button"
                className={`segmented-btn ${statusFilter === 'inactive' ? 'active' : ''}`}
                aria-pressed={statusFilter === 'inactive'}
                onClick={() => setStatusFilter('inactive')}
              >
                Inactive
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading notification history..." />
        ) : notifications.length === 0 ? (
          <EmptyState
            variant="notifications"
            title="No notifications sent yet"
            description="Alerts you send above will appear in this table and sync with the TV app."
          />
        ) : filteredNotifications.length === 0 ? (
          <EmptyState
            variant="search"
            title="No matching notifications"
            description="Try clearing your search or status filter."
            actionLabel="Clear Filters"
            onAction={() => {
              setHistorySearch('');
              setStatusFilter('all');
            }}
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="notif-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Message</th>
                    <th>Sent Date &amp; Time</th>
                    <th>Targeted Devices</th>
                    <th>Active Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredNotifications.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.title}</strong>
                      </td>
                      <td className="notif-msg-cell">{item.message}</td>
                      <td className="notif-date-cell">{formatDateTime(item.createdAt)}</td>
                      <td>
                        {item.targetType === 'ALL' || !item.targetType
                          ? 'All TV Devices'
                          : item.targetType}
                      </td>
                      <td>
                        <StatusBadge
                          label={item.active === false ? 'INACTIVE' : 'ACTIVE'}
                          tone={item.active === false ? 'gold' : 'success'}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-action-btn danger"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.title}`}
                        >
                          <IconTrash size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="notif-footer">
              <span>
                Showing {filteredNotifications.length} of {notifications.length} notification
                {notifications.length === 1 ? '' : 's'}
              </span>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Notification"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.title}" from the TV notification feed?`
            : ''
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </section>
  );
}
