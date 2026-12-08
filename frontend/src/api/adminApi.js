const API_ADMIN = '/api/admin';

export async function loginAdmin(username, password) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (!res.ok || !data.token) {
    throw new Error(data.error || 'Invalid username or password');
  }
  return data;
}

export async function fetchCatalog() {
  const res = await fetch(`${API_ADMIN}/catalog`);
  if (!res.ok) throw new Error('Failed to load catalog');
  return res.json();
}

export async function createCatalogItem(item) {
  const res = await fetch(`${API_ADMIN}/catalog`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item)
  });
  return res.json();
}

export async function updateCatalogItem(id, item) {
  const res = await fetch(`${API_ADMIN}/catalog/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item)
  });
  return res.json();
}

export async function deleteCatalogItem(id) {
  await fetch(`${API_ADMIN}/catalog/${id}`, { method: 'DELETE' });
}

export async function searchTmdb(query) {
  const res = await fetch(`${API_ADMIN}/tmdb/search?query=${encodeURIComponent(query)}`);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.results || []).slice(0, 5);
}

export async function fetchNotifications() {
  const res = await fetch(`${API_ADMIN}/notifications`);
  if (!res.ok) throw new Error('Failed to load notifications');
  return res.json();
}

export async function createNotification(notification) {
  const res = await fetch(`${API_ADMIN}/notifications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(notification)
  });
  return res.json();
}

export async function deleteNotification(id) {
  await fetch(`${API_ADMIN}/notifications/${id}`, { method: 'DELETE' });
}
