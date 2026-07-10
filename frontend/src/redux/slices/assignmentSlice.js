import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  assignments: [],
  totalCount: 0,
  totalPages: 1,
  currentPage: 1,
  limit: 10,
  warnings: [],
  isLoading: false,
  error: null
};

const assignmentSlice = createSlice({
  name: 'assignments',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setAssignments: (state, action) => {
      const { assignments, totalCount, totalPages, currentPage, limit } = action.payload;
      state.assignments = assignments;
      state.totalCount = totalCount;
      state.totalPages = totalPages;
      state.currentPage = currentPage;
      state.limit = limit;
      state.isLoading = false;
      state.error = null;
    },
    setWarnings: (state, action) => {
      state.warnings = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    }
  }
});

export const { setLoading, setAssignments, setError, setWarnings } = assignmentSlice.actions;
export default assignmentSlice.reducer;
