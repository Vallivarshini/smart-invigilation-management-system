import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import teacherReducer from './slices/teacherSlice.js';
import departmentReducer from './slices/departmentSlice.js';
import roomReducer from './slices/roomSlice.js';
import examReducer from './slices/examSlice.js';
import assignmentReducer from './slices/assignmentSlice.js';
import leaveReducer from './slices/leaveSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    teachers: teacherReducer,
    departments: departmentReducer,
    rooms: roomReducer,
    exams: examReducer,
    assignments: assignmentReducer,
    leaves: leaveReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false
    })
});
