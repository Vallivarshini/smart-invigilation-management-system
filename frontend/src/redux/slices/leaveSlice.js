import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  leaves: [],
  totalCount: 0,
  isLoading: false,
  error: null
};

const leaveSlice = createSlice({
  name: 'leaves',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setLeaves: (state, action) => {
      const { leaves, totalCount } = action.payload;
      state.leaves = leaves;
      state.totalCount = totalCount;
      state.isLoading = false;
      state.error = null;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    }
  }
});

export const { setLoading, setLeaves, setError } = leaveSlice.actions;
export default leaveSlice.reducer;
