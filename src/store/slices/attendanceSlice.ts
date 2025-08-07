import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes: string;
  recordedBy: string;
  recordedAt: string;
}

interface AttendanceState {
  records: AttendanceRecord[];
  dailyAttendance: any[];
  attendanceStats: any;
  isLoading: boolean;
  error: string | null;
  filters: {
    date: string;
    courseId: string;
    gradeLevel: string;
    section: string;
    status: string;
  };
}

const initialState: AttendanceState = {
  records: [],
  dailyAttendance: [],
  attendanceStats: null,
  isLoading: false,
  error: null,
  filters: {
    date: new Date().toISOString().split('T')[0],
    courseId: '',
    gradeLevel: '',
    section: '',
    status: '',
  },
};

export const fetchAttendance = createAsyncThunk(
  'attendance/fetchAttendance',
  async (params: { 
    date?: string; 
    courseId?: string; 
    studentId?: string; 
    gradeLevel?: string;
    section?: string;
  } = {}) => {
    const response = await api.get('/attendance', { params });
    return response.data;
  }
);

export const markAttendance = createAsyncThunk(
  'attendance/markAttendance',
  async (data: {
    courseId: string;
    date: string;
    attendance: Array<{
      studentId: string;
      status: 'present' | 'absent' | 'late' | 'excused';
      notes?: string;
    }>;
  }) => {
    const response = await api.post('/attendance', data);
    return response.data;
  }
);

export const updateAttendanceRecord = createAsyncThunk(
  'attendance/updateAttendanceRecord',
  async ({ id, data }: { 
    id: string; 
    data: { status: string; notes?: string } 
  }) => {
    const response = await api.put(`/attendance/${id}`, data);
    return response.data;
  }
);

export const getAttendanceStats = createAsyncThunk(
  'attendance/getAttendanceStats',
  async (params: { 
    studentId?: string; 
    courseId?: string; 
    startDate?: string; 
    endDate?: string 
  } = {}) => {
    const response = await api.get('/attendance/stats', { params });
    return response.data;
  }
);

export const generateAttendanceReport = createAsyncThunk(
  'attendance/generateAttendanceReport',
  async (params: {
    gradeLevel?: string;
    section?: string;
    startDate: string;
    endDate: string;
    format: 'pdf' | 'excel';
  }) => {
    const response = await api.post('/attendance/report', params);
    return response.data;
  }
);

export const detectAbsencePatterns = createAsyncThunk(
  'attendance/detectAbsencePatterns',
  async (params: { gradeLevel?: string; section?: string; threshold?: number }) => {
    const response = await api.get('/attendance/patterns', { params });
    return response.data;
  }
);

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearError: (state) => {
      state.error = null;
    },
    resetAttendance: (state) => {
      state.records = [];
      state.dailyAttendance = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.records = action.payload.records;
        state.dailyAttendance = action.payload.dailyAttendance;
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch attendance';
      })
      .addCase(markAttendance.fulfilled, (state, action) => {
        state.records = [...state.records, ...action.payload];
      })
      .addCase(updateAttendanceRecord.fulfilled, (state, action) => {
        const index = state.records.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.records[index] = action.payload;
        }
      })
      .addCase(getAttendanceStats.fulfilled, (state, action) => {
        state.attendanceStats = action.payload;
      });
  },
});

export const { setFilters, clearError, resetAttendance } = attendanceSlice.actions;
export default attendanceSlice.reducer;