import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  teachers: [],
  totalCount: 0,
  totalPages: 1,
  currentPage: 1,
  limit: 10,
  isLoading: false,
  error: null,
  selectedTeacher: null,
  departments: [],
  subjects: []
};

const teacherSlice = createSlice({
  name: 'teachers',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setTeachers: (state, action) => {
      const { teachers, totalCount, totalPages, currentPage, limit } = action.payload;
      state.teachers = teachers;
      state.totalCount = totalCount;
      state.totalPages = totalPages;
      state.currentPage = currentPage;
      state.limit = limit;
      state.isLoading = false;
      state.error = null;
    },
    setSelectedTeacher: (state, action) => {
      state.selectedTeacher = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    setMeta: (state, action) => {
      const { departments, subjects } = action.payload;
      state.departments = departments || state.departments;
      state.subjects = subjects || state.subjects;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearSelectedTeacher: (state) => {
      state.selectedTeacher = null;
    }
  }
});

export const {
  setLoading,
  setTeachers,
  setSelectedTeacher,
  setMeta,
  setError,
  clearSelectedTeacher
} = teacherSlice.actions;

export default teacherSlice.reducer;
