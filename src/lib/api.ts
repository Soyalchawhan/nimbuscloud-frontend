import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: false,
  headers: { 'Content-Type': 'application/json' },
});

// Add token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auto refresh on 401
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
        const refreshToken = localStorage.getItem('refresh_token');
        const { data } = await axios.post(
          `${API_URL}/api/auth/refresh`,
          {},
          { headers: { Authorization: `Bearer ${refreshToken}` } }
        );
        localStorage.setItem('access_token', data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

export const authApi = {
  register: (data: { email: string; password: string; name: string }) =>
    api.post('/api/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/login', data),
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    return api.post('/api/auth/logout');
  },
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
