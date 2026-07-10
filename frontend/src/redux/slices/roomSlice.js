import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  rooms: [],
  totalCount: 0,
  totalPages: 1,
  currentPage: 1,
  limit: 10,
  isLoading: false,
  error: null
};

const roomSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setRooms: (state, action) => {
      const { rooms, totalCount, totalPages, currentPage, limit } = action.payload;
      state.rooms = rooms;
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

export const { setLoading, setRooms, setError } = roomSlice.actions;
export default roomSlice.reducer;
