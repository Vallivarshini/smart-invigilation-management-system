import api from './api.js';

export const authService = {
  login: async (email, password, rememberMe) => {
    const response = await api.post('/auth/login', { email, password, rememberMe });
    return response.data;
  },

  register: async (name, email, password, role) => {
    const response = await api.post('/auth/register', { name, email, password, role });
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token, password) => {
    const response = await api.post(`/auth/reset-password/${token}`, { password });
    return response.data;
  },

  changePassword: async (oldPassword, newPassword) => {
    const response = await api.patch('/auth/change-password', { oldPassword, newPassword });
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  }
};
export default authService;
