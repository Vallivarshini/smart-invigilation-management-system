import api from './api.js';

export const assignmentService = {
  getAssignments: async (params = {}) => {
    const response = await api.get('/assignments', { params });
    return response.data;
  },

  generateSchedule: async () => {
    const response = await api.post('/assignments/generate');
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  }
};

export default assignmentService;
