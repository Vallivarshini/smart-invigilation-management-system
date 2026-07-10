import api from './api.js';

export const examService = {
  getExams: async (params = {}) => {
    const response = await api.get('/exams', { params });
    return response.data;
  },

  getExam: async (id) => {
    const response = await api.get(`/exams/${id}`);
    return response.data;
  },

  createExam: async (examData) => {
    const response = await api.post('/exams', examData);
    return response.data;
  },

  updateExam: async (id, examData) => {
    const response = await api.put(`/exams/${id}`, examData);
    return response.data;
  },

  deleteExam: async (id) => {
    const response = await api.delete(`/exams/${id}`);
    return response.data;
  },

  importExams: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/exams/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};

export default examService;
