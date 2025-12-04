import axios from 'axios';
import { Produit, Fournisseur, Message, Notification } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor with retry logic
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Network errors - silent in production
    if (error.code === 'ECONNREFUSED' || error.message === 'Network Error') {
      if (process.env.NODE_ENV === 'development') {
        console.warn('⚠️ Backend non disponible');
      }
      return Promise.reject({ isMockMode: true, ...error });
    }
    
    // Timeout errors
    if (error.code === 'ECONNABORTED') {
      return Promise.reject({ isTimeout: true, ...error });
    }
    
    // 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      localStorage.removeItem('token');
      window.location.href = '/login';
      return Promise.reject(error);
    }
    
    return Promise.reject(error);
  }
);



export const apiService = {
  // Produits
  getProduits: () => api.get<Produit[]>('/produits'),
  getProduit: (id: string) => api.get<Produit>(`/produits/${id}`),
  searchProduits: (query: string) => api.get<Produit[]>(`/produits/search?q=${query}`),
  getProductsByCategory: (category: string) => api.get<Produit[]>(`/produits/category/${category}`),
  incrementVues: (id: string) => api.patch(`/produits/${id}/vues`),
  addProduct: (productData: any) => api.post('/produits', productData),
  getMyProducts: () => api.get('/fournisseurs/my-products'),
  updateProduct: (id: string, productData: any) => api.put(`/fournisseurs/products/${id}`, productData),
  deleteProduct: (id: string) => api.delete(`/fournisseurs/products/${id}`),
  updateStock: (id: string, stock: number) => api.patch(`/produits/${id}/stock`, { stock }),
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  uploadImages: (files: File[]) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    return api.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  uploadVideo: (file: File) => {
    const formData = new FormData();
    formData.append('video', file);
    return api.post('/upload/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  // Fournisseurs
  getFournisseur: (id: string) => api.get<Fournisseur>(`/fournisseurs/${id}`),
  
  // Clients
  getClient: (id: string) => api.get(`/clients/${id}`),
  
  // Messages (deprecated - use conversations instead)
  getMessages: () => api.get<Message[]>('/messages'),
  markAsRead: (messageId: string) => api.patch(`/messages/${messageId}/read`),

  // Notifications
  getNotifications: () => api.get<Notification[]>('/notifications'),
  getUnreadNotificationCount: () => api.get('/notifications/unread-count'),
  markNotificationAsRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllNotificationsAsRead: () => api.patch('/notifications/mark-all-read'),
  deleteNotification: (id: string) => api.delete(`/notifications/${id}`),

  // Analytics
  logAnalytics: (data: any) => api.post('/analytics/log', data),
  getNewProducts: () => api.get<Produit[]>('/analytics/new-products'),
  getFilterOptions: () => api.get('/analytics/filters'),

  // Auth
  login: (email: string, password: string) => 
    api.post('/auth/login', { email, motDePasse: password }),
  register: (userData: any) => 
    api.post('/auth/register', userData),

  // Dashboard
  getDashboardData: () => api.get('/dashboard/data'),
  getRecommendations: () => api.get('/dashboard/recommendations'),
  getMarketStats: () => api.get('/dashboard/market-stats'),
  getRecentActivity: () => api.get('/dashboard/activity'),
  
  // Market Analysis
  getMarketAnalysis: () => api.get('/market/analysis'),
  getSupplierLocations: () => api.get('/market/suppliers/locations'),
  
  // Supplier Dashboard
  getSupplierStats: () => api.get('/supplier/stats'),
  updateProductStock: (productId: string, stock: number) => api.patch(`/supplier/products/${productId}/stock`, { stock }),
  deleteSupplierProduct: (productId: string) => api.delete(`/supplier/products/${productId}`),
  
  // Real-time Analytics
  getRealTimeProductAnalysis: (productId: string) => api.get(`/analytics/product/${productId}`),
  updateProductView: (productId: string) => api.patch(`/analytics/product/${productId}/view`),
  
  // Conversations
  getConversations: () => api.get('/conversations'),
  getConversationMessages: (contactId: string) => api.get(`/conversations/${contactId}/messages`),
  sendConversationMessage: (destinataireId: string, contenu: string, fichierJoint?: any) => api.post('/conversations/send', { destinataireId, contenu, fichierJoint }),
  deleteMessage: (messageId: string) => api.delete(`/messages/${messageId}`),
  editMessage: (messageId: string, contenu: string) => api.patch(`/messages/${messageId}`, { contenu }),
  uploadFile: (formData: FormData) => api.post('/upload/file', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};