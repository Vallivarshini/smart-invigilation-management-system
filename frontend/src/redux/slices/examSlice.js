import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  exams: [],
  totalCount: 0,
  totalPages: 1,
  currentPage: 1,
  limit: 10,
  isLoading: false,
  error: null
};

const examSlice = createSlice({
  name: 'exams',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setExams: (state, action) => {
      const { exams, totalCount, totalPages, currentPage, limit } = action.payload;
      state.exams = exams;
      state.totalCount = totalCount;
      state.totalPages = totalPages;
      state.currentPage = currentPage;
      state.limit = limit;
      state.isLoading = false;
      state.error = null;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    }
  }
});

export const { setLoading, setExams, setError } = examSlice.actions;
export default examSlice.reducer;
