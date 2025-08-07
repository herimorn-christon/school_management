import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import studentSlice from './slices/studentSlice';
import teacherSlice from './slices/teacherSlice';
import courseSlice from './slices/courseSlice';
import attendanceSlice from './slices/attendanceSlice';
import gradeSlice from './slices/gradeSlice';
import notificationSlice from './slices/notificationSlice';
import feeSlice from './slices/feeSlice';
import librarySlice from './slices/librarySlice';
import transportSlice from './slices/transportSlice';
import aiSlice from './slices/aiSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    students: studentSlice,
    teachers: teacherSlice,
    courses: courseSlice,
    attendance: attendanceSlice,
    grades: gradeSlice,
    notifications: notificationSlice,
    fees: feeSlice,
    library: librarySlice,
    transport: transportSlice,
    ai: aiSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;