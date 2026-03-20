import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
  withCredentials: true, // Send httpOnly cookies
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor: auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (
      error.response?.status === 401 &&
      error.response?.data?.error?.code === 'TOKEN_EXPIRED' &&
      !original._retry
    ) {
      original._retry = true;
      try {
        await api.post('/api/auth/refresh');
        return api(original);
      } catch {
        // Refresh failed: redirect to login
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// ── Typed API helpers ─────────────────────────────────────────────────────────

export const authApi = {
  register: (data: { email: string; password: string; name: string }) =>
    api.post('/api/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/login', data),
  logout: () => api.post('/api/auth/logout'),
  me: () => api.get('/api/auth/me'),
};

export const foldersApi = {
  root: () => api.get('/api/folders'),
  get: (id: string) => api.get(`/api/folders/${id}`),
  create: (data: { name: string; parentId?: string | null }) =>
    api.post('/api/folders', data),
  update: (id: string, data: { name?: string; parentId?: string | null }) =>
    api.patch(`/api/folders/${id}`, data),
  delete: (id: string) => api.delete(`/api/folders/${id}`),
};

export const filesApi = {
  init: (data: { name: string; mimeType: string; sizeBytes: number; folderId?: string | null }) =>
    api.post('/api/files/init', data),
  complete: (data: { fileId: string; parts?: Array<{ partNumber: number; etag: string }>; checksum?: string }) =>
    api.post('/api/files/complete', data),
  get: (id: string) => api.get(`/api/files/${id}`),
  update: (id: string, data: { name?: string; folderId?: string | null }) =>
    api.patch(`/api/files/${id}`, data),
  delete: (id: string) => api.delete(`/api/files/${id}`),
  versions: (id: string) => api.get(`/api/files/${id}/versions`),
};

export const sharesApi = {
  create: (data: { resourceType: string; resourceId: string; granteeUserId: string; role: string }) =>
    api.post('/api/shares', data),
  list: (resourceType: string, resourceId: string) =>
    api.get(`/api/shares/${resourceType}/${resourceId}`),
  delete: (id: string) => api.delete(`/api/shares/${id}`),
};

export const linkSharesApi = {
  create: (data: { resourceType: string; resourceId: string; expiresAt?: string; password?: string }) =>
    api.post('/api/link-shares', data),
  list: (resourceType: string, resourceId: string) =>
    api.get(`/api/link-shares/${resourceType}/${resourceId}`),
  delete: (id: string) => api.delete(`/api/link-shares/${id}`),
  resolve: (token: string, password?: string) =>
    api.get(`/api/link/${token}`, { params: password ? { password } : {} }),
};

export const searchApi = {
  search: (q: string, type?: string) =>
    api.get('/api/search', { params: { q, type } }),
};

export const starsApi = {
  list: () => api.get('/api/stars'),
  add: (data: { resourceType: string; resourceId: string }) =>
    api.post('/api/stars', data),
  remove: (data: { resourceType: string; resourceId: string }) =>
    api.delete('/api/stars', { data }),
};

export const trashApi = {
  list: () => api.get('/api/trash'),
  restore: (data: { resourceType: string; resourceId: string }) =>
    api.post('/api/trash/restore', data),
  purge: (resourceType: string, resourceId: string) =>
    api.delete(`/api/trash/purge/${resourceType}/${resourceId}`),
};
