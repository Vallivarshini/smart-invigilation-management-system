import api from './api.js';

export const teacherService = {
  getTeachers: async (params = {}) => {
    const response = await api.get('/teachers', { params });
    return response.data;
  },

  getTeacher: async (id) => {
    const response = await api.get(`/teachers/${id}`);
    return response.data;
  },

  createTeacher: async (teacherData) => {
    const response = await api.post('/teachers', teacherData);
    return response.data;
  },

  updateTeacher: async (id, teacherData) => {
    const response = await api.put(`/teachers/${id}`, teacherData);
    return response.data;
  },

  deleteTeacher: async (id) => {
    const response = await api.delete(`/teachers/${id}`);
    return response.data;
  },

  bulkDeleteTeachers: async (ids) => {
    const response = await api.delete('/teachers/bulk', { data: { ids } });
    return response.data;
  },

  importTeachers: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/teachers/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  getDepartments: async () => {
    const response = await api.get('/teachers/meta/departments');
    return response.data;
  },

  getSubjects: async () => {
    const response = await api.get('/teachers/meta/subjects');
    return response.data;
  }
};

export default teacherService;
