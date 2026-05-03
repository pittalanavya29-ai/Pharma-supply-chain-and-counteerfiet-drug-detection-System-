import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('pharmaUser') || '{}');
  if (user.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

// Auth
export const loginUser = (data) => API.post('/auth/login', data);
export const registerUser = (data) => API.post('/auth/register', data);
export const getProfile = () => API.get('/auth/profile');

// Drugs
export const getDrugs = () => API.get('/drugs');
export const getDrug = (id) => API.get(`/drugs/${id}`);
export const createDrug = (data) => API.post('/drugs', data);
export const updateDrug = (id, data) => API.put(`/drugs/${id}`, data);
export const deleteDrug = (id) => API.delete(`/drugs/${id}`);

// Batches
export const getBatches = () => API.get('/batches');
export const getBatch = (batchId) => API.get(`/batches/${batchId}`);
export const createBatch = (data) => API.post('/batches', data);
export const verifyBatch = (batchId) => API.post(`/batches/verify/${batchId}`);
export const transferBatch = (batchId, data) => API.put(`/batches/transfer/${batchId}`, data);
export const getSupplyChain = (batchId) => API.get(`/batches/supply-chain/${batchId}`);

// Admin
export const getAnalytics = () => API.get('/admin/analytics');
export const getAlerts = () => API.get('/admin/alerts');
export const resolveAlert = (id) => API.put(`/admin/alerts/${id}/resolve`);
export const getUsers = () => API.get('/admin/users');
export const toggleUser = (id) => API.put(`/admin/users/${id}/toggle`);
export const getAuditLogs = () => API.get('/admin/audit-logs');

export default API;
