import axios from 'axios';
import { store } from '../redux/store.js';
import { logout } from '../redux/slices/authSlice.js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add bearer token
api.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration (401 status)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Avoid dispatching logout multiple times or on initial validation fail
      const state = store.getState().auth;
      if (state.isAuthenticated) {
        store.dispatch(logout());
      }
    }
    return Promise.reject(error);
  }
);

export default api;
