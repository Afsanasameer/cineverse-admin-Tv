import { useState } from 'react';
import {
  createCatalogItem,
  deleteCatalogItem,
  searchTmdb,
  updateCatalogItem
} from '../api/adminApi';

export default function CatalogPage({ catalog, onRefresh }) {
  const [tmdbQuery, setTmdbQuery] = useState('');
  const [tmdbResults, setTmdbResults] = useState([]);
  const [form, setForm] = useState({
    tmdbId: '',
    title: '',
    mediaType: 'movie',
    streamUrl: '',
    featured: false,
    kidsSafe: false
  });

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!tmdbQuery.trim()) return;
    setTmdbResults(await searchTmdb(tmdbQuery));
  };

  const handleImport = (item) => {
    setForm({
      ...form,
      tmdbId: String(item.id),
      title: item.title || item.name || '',
      mediaType: item.media_type === 'tv' ? 'tv' : 'movie'
    });
    setTmdbResults([]);
    setTmdbQuery('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await createCatalogItem({
      ...form,
      tmdbId: form.tmdbId ? Number(form.tmdbId) : null
    });
    setForm({ tmdbId: '', title: '', mediaType: 'movie', streamUrl: '', featured: false, kidsSafe: false });
    onRefresh();
  };

  const handleToggle = async (item, field) => {
    await updateCatalogItem(item.id, { ...item, [field]: !item[field] });
    onRefresh();
  };

  const handleDelete = async (id) => {
    await deleteCatalogItem(id);
    onRefresh();
  };

  return (
    <div className="page">
      <h1 className="page-title">Catalog &amp; Streams</h1>
      <div className="card">
        <form onSubmit={handleSearch} className="search-row">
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
                <button type="button" className="secondary" onClick={() => handleImport(r)}>Import</button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit} className="form">
          <input
            type="number"
            placeholder="TMDB ID (optional)"
            value={form.tmdbId}
            onChange={(e) => setForm({ ...form, tmdbId: e.target.value })}
          />
          <input
            type="text"
            placeholder="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <select
            value={form.mediaType}
            onChange={(e) => setForm({ ...form, mediaType: e.target.value })}
          >
            <option value="movie">Movie</option>
            <option value="tv">TV Show</option>
          </select>
          <input
            type="url"
            placeholder="Stream URL (MP4 / HLS)"
            value={form.streamUrl}
            onChange={(e) => setForm({ ...form, streamUrl: e.target.value })}
          />
          <div className="checkboxes">
            <label>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              Featured Banner
            </label>
            <label>
              <input
                type="checkbox"
                checked={form.kidsSafe}
                onChange={(e) => setForm({ ...form, kidsSafe: e.target.checked })}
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
                {item.streamUrl && <p>{item.streamUrl}</p>}
              </div>
              <div className="actions">
                <button
                  type="button"
                  className={item.featured ? 'tag-btn active' : 'tag-btn'}
                  onClick={() => handleToggle(item, 'featured')}
                >
                  Featured
                </button>
                <button
                  type="button"
                  className={item.kidsSafe ? 'tag-btn active' : 'tag-btn'}
                  onClick={() => handleToggle(item, 'kidsSafe')}
                >
                  Kids
                </button>
                <button className="danger" onClick={() => handleDelete(item.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
