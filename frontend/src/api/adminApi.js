import {
  initialMockCatalog,
  initialMockNotifications,
  initialMockSettings,
  mockTmdbCatalog,
} from './mockData.js';

const API_BASE_URL = '/api';

// Set to false before production deployment so offline errors surface directly.
const ENABLE_MOCK_FALLBACK = false;

let mockCatalog = initialMockCatalog.map((item) => ({ ...item }));
let mockNotifications = initialMockNotifications.map((item) => ({ ...item }));
let mockSettings = initialMockSettings.map((item) => ({ ...item }));
let nextCatalogId = Math.max(...mockCatalog.map((i) => i.id)) + 1;
let nextNotifId = Math.max(...mockNotifications.map((i) => i.id)) + 1;

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

async function withMockFallback(apiCall, fallbackFn) {
  try {
    return await apiCall();
  } catch (err) {
    if (!ENABLE_MOCK_FALLBACK) {
      throw err;
    }
    return fallbackFn();
  }
}

export function loginAdmin(username, password) {
  return withMockFallback(
    () =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
    () => ({
      token: 'demo-preview-token',
      username: username || 'admin',
      demo: true,
    })
  );
}

export const adminApi = {
  login(username, password) {
    return loginAdmin(username, password);
  },

  getCatalog() {
    return withMockFallback(
      async () => {
        const data = await request('/admin/catalog');
        if (ENABLE_MOCK_FALLBACK && Array.isArray(data) && data.length === 0) {
          return mockCatalog.map((item) => ({ ...item }));
        }
        return data;
      },
      () => mockCatalog.map((item) => ({ ...item }))
    );
  },

  saveCatalogTitle(title) {
    return withMockFallback(
      () =>
        request('/admin/catalog', {
          method: 'POST',
          body: JSON.stringify(title),
        }),
      () => {
        const created = { ...title, id: nextCatalogId++ };
        mockCatalog = [created, ...mockCatalog];
        return { ...created };
      }
    );
  },

  updateCatalogTitle(id, title) {
    return withMockFallback(
      () =>
        request(`/admin/catalog/${id}`, {
          method: 'PUT',
          body: JSON.stringify(title),
        }),
      () => {
        mockCatalog = mockCatalog.map((item) =>
          item.id === id ? { ...item, ...title, id } : item
        );
        return mockCatalog.find((item) => item.id === id) || null;
      }
    );
  },

  deleteCatalogTitle(id) {
    return withMockFallback(
      () =>
        request(`/admin/catalog/${id}`, {
          method: 'DELETE',
        }),
      () => {
        mockCatalog = mockCatalog.filter((item) => item.id !== id);
        return null;
      }
    );
  },

  searchTmdb(query) {
    return withMockFallback(
      async () => {
        const data = await request(`/admin/tmdb/search?query=${encodeURIComponent(query)}`);
        if (ENABLE_MOCK_FALLBACK && (!data?.results || data.results.length === 0)) {
          const q = query.trim().toLowerCase();
          const matches = mockTmdbCatalog.filter((item) =>
            `${item.title || ''} ${item.name || ''}`.toLowerCase().includes(q)
          );
          return {
            results: matches.length > 0 ? matches : mockTmdbCatalog.slice(0, 4),
            warning: 'Showing preview TMDB results (no live results returned).',
          };
        }
        return data;
      },
      () => {
        const q = query.trim().toLowerCase();
        const matches = mockTmdbCatalog.filter((item) =>
          `${item.title || ''} ${item.name || ''}`.toLowerCase().includes(q)
        );
        return {
          results: matches.length > 0 ? matches : mockTmdbCatalog.slice(0, 4),
          warning: 'Showing preview TMDB results (backend offline).',
        };
      }
    );
  },

  getNotifications() {
    return withMockFallback(
      async () => {
        const data = await request('/admin/notifications');
        if (ENABLE_MOCK_FALLBACK && Array.isArray(data) && data.length === 0) {
          return mockNotifications.map((item) => ({ ...item }));
        }
        return data;
      },
      () => mockNotifications.map((item) => ({ ...item }))
    );
  },

  createNotification(notification) {
    return withMockFallback(
      () =>
        request('/admin/notifications', {
          method: 'POST',
          body: JSON.stringify(notification),
        }),
      () => {
        const created = {
          ...notification,
          id: nextNotifId++,
          createdAt: new Date().toISOString(),
        };
        mockNotifications = [created, ...mockNotifications];
        return { ...created };
      }
    );
  },

  updateNotification(id, notification) {
    return withMockFallback(
      () =>
        request(`/admin/notifications/${id}`, {
          method: 'PUT',
          body: JSON.stringify(notification),
        }),
      () => {
        mockNotifications = mockNotifications.map((item) =>
          item.id === id ? { ...item, ...notification, id } : item
        );
        return mockNotifications.find((item) => item.id === id) || null;
      }
    );
  },

  deleteNotification(id) {
    return withMockFallback(
      () =>
        request(`/admin/notifications/${id}`, {
          method: 'DELETE',
        }),
      () => {
        mockNotifications = mockNotifications.filter((item) => item.id !== id);
        return null;
      }
    );
  },

  getSettings() {
    return withMockFallback(
      async () => {
        const data = await request('/admin/settings');
        if (ENABLE_MOCK_FALLBACK && Array.isArray(data) && data.length === 0) {
          return mockSettings.map((item) => ({ ...item }));
        }
        return data;
      },
      () => mockSettings.map((item) => ({ ...item }))
    );
  },

  saveSetting(key, settingValue, description) {
    return withMockFallback(
      () =>
        request(`/admin/settings/${encodeURIComponent(key)}`, {
          method: 'PUT',
          body: JSON.stringify({ settingValue, description }),
        }),
      () => {
        mockSettings = mockSettings.map((item) =>
          item.settingKey === key
            ? { ...item, settingValue, description: description || item.description }
            : item
        );
        return mockSettings.find((item) => item.settingKey === key) || null;
      }
    );
  },

  getTvHomeConfig() {
    return withMockFallback(
      () => request('/tv/home-config'),
      () => ({
        featuredTitles: mockCatalog.filter((item) => item.featured),
        notifications: mockNotifications.filter((item) => item.active !== false),
        streamOverrides: mockCatalog.reduce((acc, item) => {
          if (item.streamUrl && item.streamUrl.trim() !== '') {
            acc[String(item.tmdbId)] = item.streamUrl;
          }
          return acc;
        }, {}),
      })
    );
  },

  async getSystemStatus() {
    const result = {
      backend: 'offline',
      tvFeed: 'offline',
      tmdbConfigured: null,
      databaseMode: null,
      error: null,
    };

    try {
      await request('/tv/home-config');
      result.backend = 'online';
      result.tvFeed = 'online';
    } catch (err) {
      if (ENABLE_MOCK_FALLBACK) {
        return {
          backend: 'online',
          tvFeed: 'online',
          tmdbConfigured: true,
          databaseMode: 'H2 (Preview)',
          error: null,
        };
      }
      result.error = err.message;
    }

    try {
      const settings = await request('/admin/settings');
      if (Array.isArray(settings)) {
        result.backend = 'online';
        const tmdbSetting = settings.find((s) => s.settingKey === 'tmdb.apiKey');
        if (tmdbSetting !== undefined) {
          result.tmdbConfigured = Boolean(
            tmdbSetting.settingValue && tmdbSetting.settingValue.trim() !== ''
          );
        }
        const dbSetting = settings.find((s) => s.settingKey === 'db.mode');
        if (dbSetting && dbSetting.settingValue) {
          result.databaseMode = dbSetting.settingValue;
        }
      }
    } catch {
      // Settings endpoint unavailable; keep unverified state as null
    }

    return result;
  },
};
