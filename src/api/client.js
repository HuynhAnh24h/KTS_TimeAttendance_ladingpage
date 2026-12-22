import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kts_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && !error?.config?.url?.includes('/admin/login')) {
      localStorage.removeItem('kts_admin_token');
      window.dispatchEvent(new CustomEvent('kts:admin-unauthorized'));
    }
    return Promise.reject(error);
  }
);

export const licenseApi = {
  getPackages: () => api.get('/license/packages').then(r => r.data),
  orderLicense: (data) => api.post('/license/order', data).then(r => r.data),
  lookupLicense: (query) => api.get('/license/lookup', { params: { query } }).then(r => r.data),
  checkOnline: (machineId) => api.get('/license/online-check', { params: { machine_id: machineId } }).then(r => r.data),
  submitContact: (data) => api.post('/contact', data).then(r => r.data)
};

export const adminApi = {
  login: (credentials) => api.post('/admin/login', credentials).then(r => r.data),
  getMe: () => api.get('/admin/me').then(r => r.data),
  changeMyPassword: (data) => api.put('/admin/me/password', data).then(r => r.data),
  getStats: () => api.get('/admin/stats').then(r => r.data),
  getAnalytics: () => api.get('/admin/analytics').then(r => r.data),
  getLicenses: (params) => api.get('/admin/licenses', { params }).then(r => r.data),
  createLicense: (data) => api.post('/admin/licenses/create', data).then(r => r.data),
  updateLicense: (id, data) => api.put(`/admin/licenses/${id}`, data).then(r => r.data),
  approveLicense: (id) => api.post(`/admin/licenses/${id}/approve`).then(r => r.data),
  revokeLicense: (id) => api.post(`/admin/licenses/${id}/revoke`).then(r => r.data),
  renewLicense: (id, data) => api.put(`/admin/licenses/${id}/renew`, data).then(r => r.data),
  deleteLicense: (id) => api.delete(`/admin/licenses/${id}`).then(r => r.data),
  getNotifications: () => api.get('/admin/notifications').then(r => r.data),
  markNotificationRead: (id) => api.put(`/admin/notifications/${id}/read`).then(r => r.data),
  markAllNotificationsRead: () => api.put('/admin/notifications/read-all').then(r => r.data),
  getUsers: () => api.get('/admin/users').then(r => r.data),
  createUser: (data) => api.post('/admin/users', data).then(r => r.data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data).then(r => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then(r => r.data),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }).then(r => r.data),
  getSettings: () => api.get('/admin/settings').then(r => r.data),
  updateSettings: (data) => api.put('/admin/settings', data).then(r => r.data)
};

export const updatesApi = {
  check: (version) => api.get('/updates/check', { params: { version } }).then(r => r.data),
  getHistory: () => api.get('/updates/history').then(r => r.data),
  verifyUrls: (data) => api.post('/updates/verify-url', data).then(r => r.data),
  publishRelease: (data) => api.post('/updates/publish', data).then(r => r.data)
};

export default api;
