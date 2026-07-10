import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  departments: [],
  isLoading: false,
  error: null
};

const departmentSlice = createSlice({
  name: 'departments',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setDepartments: (state, action) => {
      state.departments = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    }
  }
});

export const { setLoading, setDepartments, setError } = departmentSlice.actions;
export default departmentSlice.reducer;
