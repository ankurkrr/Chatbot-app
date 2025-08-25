import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import ENV from '../config/env';

// Configure this based on your backend setup
const API_BASE_URL = ENV.API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (email: string, password: string, name: string) => {
    const response = await api.post('/auth/register', { email, password, name });
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  logout: async () => {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('userId');
  }
};

// Users API
export const usersAPI = {
  getUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  }
};

// Messages API
export const messagesAPI = {
  getConversationMessages: async (conversationId: string) => {
    const response = await api.get(`/conversations/${conversationId}/messages`);
    return response.data;
  }
};

// Storage helpers
export const storage = {
  setAuthToken: (token: string) => AsyncStorage.setItem('authToken', token),
  getAuthToken: () => AsyncStorage.getItem('authToken'),
  setUserId: (userId: string) => AsyncStorage.setItem('userId', userId),
  getUserId: () => AsyncStorage.getItem('userId'),
  clearAuth: async () => {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('userId');
  }
};

export default api;
