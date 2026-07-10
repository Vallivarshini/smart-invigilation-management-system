import api from './api.js';

export const leaveService = {
  getLeaves: async (params = {}) => {
    const response = await api.get('/leaves', { params });
    return response.data;
  },

  applyLeave: async (leaveData) => {
    const response = await api.post('/leaves', leaveData);
    return response.data;
  },

  updateLeaveStatus: async (id, status, adminComments = '') => {
    const response = await api.put(`/leaves/${id}/status`, { status, adminComments });
    return response.data;
  },

  checkConflicts: async (teacherId, startDate, endDate) => {
    const response = await api.get('/leaves/conflicts', {
      params: { teacher: teacherId, startDate, endDate }
    });
    return response.data;
  }
};

export default leaveService;
