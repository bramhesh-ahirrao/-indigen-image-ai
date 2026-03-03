import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData: { name: string; email: string; password: string }) =>
    api.post('/auth/register', userData),
  
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  
  getCurrentUser: () =>
    api.get('/auth/me'),
};

// Payment API
export const paymentAPI = {
  getTokenPackages: () =>
    api.get('/payments/packages'),
  
  createOrder: (packageId: string) =>
    api.post('/payments/create-order', { packageId }),
  
  verifyPayment: (orderId: string) =>
    api.post('/payments/verify', { orderId }),
  
  getPaymentHistory: () =>
    api.get('/payments/history'),
};

// AI API
export const aiAPI = {
  generateImage: (data: { prompt: string; config: any }) =>
    api.post('/ai/generate-image', data),
  
  generateVideo: (data: { imageUrl: string; prompt: string; ratio: string }) =>
    api.post('/ai/generate-video', data),
  
  generateText: (data: { prompt: string; type: string }) =>
    api.post('/ai/generate-text', data),
  
  getTokenBalance: () =>
    api.get('/ai/balance'),
};

// Token management
export const tokenService = {
  getBalance: async () => {
    try {
      const response = await aiAPI.getTokenBalance();
      return response.data.balance;
    } catch (error) {
      console.error('Error getting token balance:', error);
      return { available: 0, used: 0, totalPurchased: 0 };
    }
  },
  
  hasEnoughTokens: (required: number) => {
    const balance = localStorage.getItem('tokenBalance');
    return balance ? parseInt(balance) >= required : false;
  },
  
  updateBalance: (balance: any) => {
    localStorage.setItem('tokenBalance', balance.available.toString());
  }
};

// Auth helper
export const authService = {
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
  
  getToken: () => {
    return localStorage.getItem('token');
  },
  
  setToken: (token: string) => {
    localStorage.setItem('token', token);
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('tokenBalance');
    window.location.href = '/login';
  }
};

export default api;