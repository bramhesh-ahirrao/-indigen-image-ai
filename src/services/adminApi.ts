import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: `${API_BASE_URL}/admin`,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const adminApi = {
  // Auth
  adminLogin: (credentials: { username: string; password: string }) =>
    api.post('/auth/login', credentials),
  
  getCurrentAdmin: () =>
    api.get('/auth/me'),

  // API Keys
  getApiKeys: () =>
    api.get('/api-keys'),
  
  createApiKey: (data: any) =>
    api.post('/api-keys', data),
  
  updateApiKey: (id: number, data: any) =>
    api.put(`/api-keys/${id}`, data),
  
  deleteApiKey: (id: number) =>
    api.delete(`/api-keys/${id}`),

  // Token Packages
  getTokenPackages: () =>
    api.get('/token-packages'),
  
  createTokenPackage: (data: any) =>
    api.post('/token-packages', data),
  
  updateTokenPackage: (id: number, data: any) =>
    api.put(`/token-packages/${id}`, data),
  
  deleteTokenPackage: (id: number) =>
    api.delete(`/token-packages/${id}`),

  // Users
  getUsers: (params?: any) =>
    api.get('/users', { params }),
  
  getUser: (id: number) =>
    api.get(`/users/${id}`),
  
  updateUser: (id: number, data: any) =>
    api.put(`/users/${id}`, data),
  
  deleteUser: (id: number) =>
    api.delete(`/users/${id}`),

  // Payments
  getPayments: (params?: any) =>
    api.get('/payments', { params }),
  
  getPayment: (id: number) =>
    api.get(`/payments/${id}`),

  // System Settings
  getSettings: () =>
    api.get('/settings'),
  
  updateSettings: (data: any) =>
    api.put('/settings', data),

  // Analytics
  getAnalytics: () =>
    api.get('/analytics'),
  
  getDashboardStats: () =>
    api.get('/analytics/dashboard'),
};