import { useEffect, useMemo, useRef, useState } from 'react';
import { adminApi } from '../api/adminApi.js';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { IconEdit, IconPlus, IconSearch, IconTrash } from '../components/Icons.jsx';
import '../styles/catalog.css';

const EMPTY_FORM = {
  tmdbId: '',
  title: '',
  mediaType: 'movie',
  streamUrl: '',
  featured: false,
  kidsSafe: false,
  active: true,
};

function isValidUrl(value) {
  if (!value || value.trim() === '') return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getReleaseYear(item) {
  const raw = item.release_date || item.first_air_date || '';
  return raw ? String(raw).slice(0, 4) : '';
}

function getPosterUrl(item) {
  if (item?.posterPath) {
    return item.posterPath.startsWith('http')
      ? item.posterPath
      : `https://image.tmdb.org/t/p/w92${item.posterPath}`;
  }
  if (item?.poster_path) {
    return `https://image.tmdb.org/t/p/w92${item.poster_path}`;
  }
  return null;
}

export default function CatalogPage() {
  const formRef = useRef(null);
  const [titles, setTitles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [tmdbQuery, setTmdbQuery] = useState('');
  const [tmdbResults, setTmdbResults] = useState([]);
  const [tmdbLoading, setTmdbLoading] = useState(false);
  const [tmdbWarning, setTmdbWarning] = useState('');

  const [tableSearch, setTableSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getCatalog();
      setTitles(Array.isArray(data) ? data : []);
      setBackendOnline(true);
    } catch (err) {
      setError(err.message);
      setBackendOnline(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  useEffect(() => {
    const trimmed = tmdbQuery.trim();
    if (trimmed.length < 2) {
      setTmdbResults([]);
      setTmdbWarning('');
      setTmdbLoading(false);
      return undefined;
    }

    const timer = setTimeout(async () => {
      setTmdbLoading(true);
      setTmdbWarning('');
      try {
        const data = await adminApi.searchTmdb(trimmed);
        setTmdbResults(Array.isArray(data?.results) ? data.results : []);
        if (data?.warning) setTmdbWarning(data.warning);
      } catch (err) {
        setTmdbWarning(err.message || 'Unable to reach TMDB search endpoint.');
        setTmdbResults([]);
      } finally {
        setTmdbLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [tmdbQuery]);

  const handleTmdbSubmit = async (e) => {
    e.preventDefault();
    const trimmed = tmdbQuery.trim();
    if (!trimmed) return;
    setTmdbLoading(true);
    setTmdbWarning('');
    try {
      const data = await adminApi.searchTmdb(trimmed);
      setTmdbResults(Array.isArray(data?.results) ? data.results : []);
      if (data?.warning) setTmdbWarning(data.warning);
    } catch (err) {
      setTmdbWarning(err.message || 'TMDB search failed.');
    } finally {
      setTmdbLoading(false);
    }
  };

  const scrollToForm = () => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleImportTmdb = (item) => {
    setError('');
    setSuccess('');
    const mediaType = item.media_type === 'tv' ? 'tv' : 'movie';
    const existing = titles.find(
      (t) => Number(t.tmdbId) === Number(item.id) && (t.mediaType || 'movie') === mediaType
    );

    if (existing) {
      setEditingId(existing.id);
      setForm({
        tmdbId: String(existing.tmdbId),
        title: existing.title || '',
        mediaType: existing.mediaType || 'movie',
        streamUrl: existing.streamUrl || '',
        featured: Boolean(existing.featured),
        kidsSafe: Boolean(existing.kidsSafe),
        active: existing.active !== false,
      });
      setTmdbWarning(`"${existing.title}" is already in your catalog. Loaded for editing.`);
    } else {
      setEditingId(null);
      setForm({
        tmdbId: String(item.id),
        title: item.title || item.name || '',
        mediaType,
        streamUrl: '',
        featured: false,
        kidsSafe: false,
        active: true,
      });
      setSuccess(`Imported "${item.title || item.name}" into the form.`);
    }
    setTmdbResults([]);
    scrollToForm();
  };

  const handleEditRow = (item) => {
    setError('');
    setSuccess('');
    setEditingId(item.id);
    setForm({
      tmdbId: String(item.tmdbId || ''),
      title: item.title || '',
      mediaType: item.mediaType || 'movie',
      streamUrl: item.streamUrl || '',
      featured: Boolean(item.featured),
      kidsSafe: Boolean(item.kidsSafe),
      active: item.active !== false,
    });
    scrollToForm();
  };

  const handleReset = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.tmdbId || Number.isNaN(Number(form.tmdbId)) || Number(form.tmdbId) <= 0) {
      setError('Please provide a valid numeric TMDB ID.');
      return;
    }
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    const normalizedStreamUrl =
      form.streamUrl.trim().toLowerCase() === 'sample-30s.mp4' ? '' : form.streamUrl.trim();
    if (!isValidUrl(normalizedStreamUrl)) {
      setError('Stream URL must start with http:// or https:// (or leave blank for sample-30s.mp4).');
      return;
    }

    const payload = {
      tmdbId: Number(form.tmdbId),
      title: form.title.trim(),
      mediaType: form.mediaType,
      streamUrl: normalizedStreamUrl,
      featured: Boolean(form.featured),
      kidsSafe: Boolean(form.kidsSafe),
      active: form.active !== false,
    };

    setSaving(true);
    try {
      if (editingId !== null) {
        await adminApi.updateCatalogTitle(editingId, payload);
        setSuccess(`Updated "${payload.title}".`);
      } else {
        await adminApi.saveCatalogTitle(payload);
        setSuccess(`Added "${payload.title}" to the catalog.`);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadCatalog();
    } catch (err) {
      setError(err.message || 'Unable to save title.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item, field) => {
    setError('');
    try {
      await adminApi.updateCatalogTitle(item.id, { ...item, [field]: !item[field] });
      await loadCatalog();
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setSuccess('');
    try {
      await adminApi.deleteCatalogTitle(deleteTarget.id);
      if (editingId === deleteTarget.id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      setSuccess(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadCatalog();
    } catch (err) {
      setError(err.message || 'Unable to delete title.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredTitles = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return titles.filter((item) => {
      if (q && !(`${item.title || ''} ${item.tmdbId || ''}`.toLowerCase().includes(q))) {
        return false;
      }
      if (typeFilter !== 'all' && (item.mediaType || 'movie') !== typeFilter) {
        return false;
      }
      return true;
    });
  }, [titles, tableSearch, typeFilter]);

  return (
    <section className="catalog-page">
      <header className="page-header">
        <div>
          <div className="page-title-inline">
            <h1>Catalog &amp; Streams</h1>
            <span className="page-breadcrumb">Admin / Catalog</span>
          </div>
          <p>Manage streaming movies, TV shows, and custom stream URLs</p>
        </div>
        <div className="page-header-actions">
          <StatusBadge
            label={
              backendOnline === true
                ? 'Backend Connected'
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
            onClick={() => {
              handleReset();
              scrollToForm();
            }}
          >
            <IconPlus size={15} />
            <span>Add Title</span>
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

      {/* Prominent TMDB Search with vertical dropdown rows */}
      <div className="card tmdb-search-card">
        <form className="tmdb-search-bar" onSubmit={handleTmdbSubmit}>
          <div className="search-input-wrap">
            <span className="search-input-icon">
              <IconSearch size={15} />
            </span>
            <input
              className="input"
              type="text"
              placeholder="Search TMDB to import movie or TV series..."
              value={tmdbQuery}
              onChange={(e) => setTmdbQuery(e.target.value)}
              aria-label="Search TMDB"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={tmdbLoading}>
            {tmdbLoading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {tmdbWarning && (
          <div className="tmdb-message-pad">
            <div className="warning-banner" style={{ marginTop: 0 }}>
              {tmdbWarning}
            </div>
          </div>
        )}

        {tmdbLoading && (
          <div className="tmdb-message-pad">
            <LoadingState label="Searching TMDB..." />
          </div>
        )}

        {!tmdbLoading && tmdbResults.length > 0 && (
          <div className="tmdb-vertical-list">
            {tmdbResults.slice(0, 6).map((item) => {
              const year = getReleaseYear(item);
              const poster = getPosterUrl(item);
              return (
                <div key={`${item.media_type || 'movie'}-${item.id}`} className="tmdb-row">
                  {poster ? (
                    <img src={poster} alt={item.title || item.name} className="tmdb-poster" />
                  ) : (
                    <div className="tmdb-poster-placeholder">No Art</div>
                  )}
                  <div className="tmdb-row-info">
                    <strong>{item.title || item.name}</strong>
                    {year && <span className="tmdb-year">({year})</span>}
                    <StatusBadge
                      label={item.media_type === 'tv' ? 'TV SERIES' : 'MOVIE'}
                      tone="neutral"
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleImportTmdb(item)}
                  >
                    <IconPlus size={13} />
                    <span>Import</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Title Form matching mockup 2-column layout */}
      <form ref={formRef} className="card" onSubmit={handleSave} noValidate>
        <div className="catalog-form-head">
          <h2 className="card-title">{editingId !== null ? 'Edit Title' : 'Add / Edit Title'}</h2>
          {editingId !== null && <StatusBadge label="Editing Mode" tone="gold" />}
        </div>

        <div className="catalog-form-two-col">
          <div className="catalog-form-col">
            <label className="form-field">
              <span>
                TMDB ID<span className="required-mark">*</span>
              </span>
              <input
                className="input"
                type="number"
                placeholder="e.g. 550"
                value={form.tmdbId}
                onChange={(e) => setForm({ ...form, tmdbId: e.target.value })}
                required
              />
            </label>
            <label className="form-field">
              <span>
                Title<span className="required-mark">*</span>
              </span>
              <input
                className="input"
                type="text"
                placeholder="Movie or TV series name"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </label>
            <div className="form-field">
              <span>Media Type</span>
              <div className="media-type-selector" role="group" aria-label="Select media type">
                <button
                  type="button"
                  className={`media-type-btn ${form.mediaType === 'movie' ? 'active' : ''}`}
                  aria-pressed={form.mediaType === 'movie'}
                  onClick={() => setForm({ ...form, mediaType: 'movie' })}
                >
                  Movie
                </button>
                <button
                  type="button"
                  className={`media-type-btn ${form.mediaType === 'tv' ? 'active' : ''}`}
                  aria-pressed={form.mediaType === 'tv'}
                  onClick={() => setForm({ ...form, mediaType: 'tv' })}
                >
                  TV Series
                </button>
              </div>
            </div>

            <div className="catalog-form-buttons">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editingId !== null ? 'Update Title' : 'Save Title'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
                disabled={saving}
              >
                Reset
              </button>
              {editingId !== null && (
                <button type="button" className="btn btn-secondary" onClick={handleReset}>
                  Cancel
                </button>
              )}
            </div>
          </div>

          <div className="catalog-form-col">
            <label className="form-field">
              <span>Stream URL (optional)</span>
              <input
                className="input"
                type="url"
                placeholder="Leave blank for sample-30s.mp4, or paste https://..."
                value={form.streamUrl}
                onChange={(e) => setForm({ ...form, streamUrl: e.target.value })}
              />
            </label>

            <div className="catalog-form-toggle-row">
              <span>Featured on TV Home</span>
              <label className="switch-control">
                <input
                  type="checkbox"
                  className="switch-input"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                <span className="switch-track" aria-hidden="true" />
              </label>
            </div>

            <div className="catalog-form-toggle-row">
              <span>Kids Safe</span>
              <label className="switch-control switch-control-green">
                <input
                  type="checkbox"
                  className="switch-input"
                  checked={form.kidsSafe}
                  onChange={(e) => setForm({ ...form, kidsSafe: e.target.checked })}
                />
                <span className="switch-track" aria-hidden="true" />
              </label>
            </div>
          </div>
        </div>
      </form>

      {/* Content Catalog Table */}
      <div className="card">
        <div className="table-toolbar">
          <h2 className="card-title">Content Catalog ({filteredTitles.length} Titles)</h2>

          <div className="table-toolbar-right">
            <div className="segmented-group" role="group" aria-label="Filter by media type">
              <button
                type="button"
                className={`segmented-btn ${typeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setTypeFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                className={`segmented-btn ${typeFilter === 'movie' ? 'active' : ''}`}
                onClick={() => setTypeFilter('movie')}
              >
                Movies
              </button>
              <button
                type="button"
                className={`segmented-btn ${typeFilter === 'tv' ? 'active' : ''}`}
                onClick={() => setTypeFilter('tv')}
              >
                TV Shows
              </button>
            </div>

            <div className="table-search-wrap">
              <span className="search-input-icon">
                <IconSearch size={14} />
              </span>
              <input
                className="input"
                type="text"
                placeholder="Search"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                aria-label="Search catalog titles"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading catalog..." />
        ) : titles.length === 0 ? (
          <EmptyState
            variant="catalog"
            title="No catalog titles yet"
            description="Search TMDB above or fill in the Add / Edit Title form to curate your catalog."
            actionLabel="Add Title"
            onAction={scrollToForm}
          />
        ) : filteredTitles.length === 0 ? (
          <EmptyState
            variant="search"
            title="No matching titles"
            description="Try clearing your search or media type filter."
            actionLabel="Clear Filters"
            onAction={() => {
              setTableSearch('');
              setTypeFilter('all');
            }}
          />
        ) : (
          <div className="table-wrap">
            <table className="catalog-table">
              <thead>
                <tr>
                  <th>Poster</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Stream</th>
                  <th>Featured</th>
                  <th>Kids Safe</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTitles.map((item) => {
                  const hasCustom = item.streamUrl && item.streamUrl.trim() !== '';
                  const poster = getPosterUrl(item);
                  return (
                    <tr key={item.id}>
                      <td>
                        {poster ? (
                          <img src={poster} alt={item.title} className="table-poster" />
                        ) : (
                          <div className="table-poster-placeholder">
                            <img src="/cineverse_logo.png" alt="" aria-hidden="true" />
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="title-cell">
                          <strong>{item.title}</strong>
                          <small>ID: {item.tmdbId}</small>
                        </div>
                      </td>
                      <td>
                        <StatusBadge
                          label={item.mediaType === 'tv' ? 'TV SERIES' : 'MOVIE'}
                          tone="neutral"
                        />
                      </td>
                      <td>
                        <StatusBadge
                          label={hasCustom ? 'Custom Stream' : 'Fallback Stream (sample-30s.mp4)'}
                          tone={hasCustom ? 'cyan' : 'gold'}
                        />
                      </td>
                      <td>
                        <label
                          className="switch-control"
                          aria-label={`Toggle featured for ${item.title}`}
                        >
                          <input
                            type="checkbox"
                            className="switch-input"
                            checked={Boolean(item.featured)}
                            onChange={() => handleToggle(item, 'featured')}
                          />
                          <span className="switch-track" aria-hidden="true" />
                        </label>
                      </td>
                      <td>
                        <label
                          className="switch-control switch-control-green"
                          aria-label={`Toggle Kids Safe for ${item.title}`}
                        >
                          <input
                            type="checkbox"
                            className="switch-input"
                            checked={Boolean(item.kidsSafe)}
                            onChange={() => handleToggle(item, 'kidsSafe')}
                          />
                          <span className="switch-track" aria-hidden="true" />
                        </label>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-action-btn"
                            onClick={() => handleEditRow(item)}
                            aria-label={`Edit ${item.title}`}
                          >
                            <IconEdit size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-action-btn danger"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.title}`}
                          >
                            <IconTrash size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Catalog Title"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.title}" from the Cineverse TV catalog? This cannot be undone.`
            : ''
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </section>
  );
}
