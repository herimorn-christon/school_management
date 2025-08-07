import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Teacher {
  id: string;
  employeeId: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  department: string;
  designation: string;
  subjects: string[];
  qualifications: string;
  experienceYears: number;
  hireDate: string;
  salary: number;
  bankAccount: string;
  pfNumber: string;
  esiNumber: string;
  specialization: string;
  classTeacherOf: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  avatar: string;
  status: 'active' | 'inactive' | 'terminated';
  documents: any[];
}

interface TeacherState {
  teachers: Teacher[];
  currentTeacher: Teacher | null;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  filters: {
    department: string;
    designation: string;
    status: string;
    search: string;
  };
}

const initialState: TeacherState = {
  teachers: [],
  currentTeacher: null,
  isLoading: false,
  error: null,
  totalCount: 0,
  filters: {
    department: '',
    designation: '',
    status: 'active',
    search: '',
  },
};

export const fetchTeachers = createAsyncThunk(
  'teachers/fetchTeachers',
  async (params: { page?: number; limit?: number; filters?: any } = {}) => {
    const response = await api.get('/teachers', { params });
    return response.data;
  }
);

export const fetchTeacherById = createAsyncThunk(
  'teachers/fetchTeacherById',
  async (id: string) => {
    const response = await api.get(`/teachers/${id}`);
    return response.data;
  }
);

export const createTeacher = createAsyncThunk(
  'teachers/createTeacher',
  async (teacherData: Partial<Teacher>) => {
    const response = await api.post('/teachers', teacherData);
    return response.data;
  }
);

export const updateTeacher = createAsyncThunk(
  'teachers/updateTeacher',
  async ({ id, data }: { id: string; data: Partial<Teacher> }) => {
    const response = await api.put(`/teachers/${id}`, data);
    return response.data;
  }
);

export const deleteTeacher = createAsyncThunk(
  'teachers/deleteTeacher',
  async (id: string) => {
    await api.delete(`/teachers/${id}`);
    return id;
  }
);

export const generateSalarySlip = createAsyncThunk(
  'teachers/generateSalarySlip',
  async ({ teacherId, month, year }: { teacherId: string; month: number; year: number }) => {
    const response = await api.post(`/teachers/${teacherId}/salary-slip`, { month, year });
    return response.data;
  }
);

export const recordAttendance = createAsyncThunk(
  'teachers/recordAttendance',
  async (data: { teacherId: string; date: string; status: string; notes?: string }) => {
    const response = await api.post('/teachers/attendance', data);
    return response.data;
  }
);

export const applyLeave = createAsyncThunk(
  'teachers/applyLeave',
  async (data: { teacherId: string; startDate: string; endDate: string; reason: string; type: string }) => {
    const response = await api.post('/teachers/leave', data);
    return response.data;
  }
);

const teacherSlice = createSlice({
  name: 'teachers',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentTeacher: (state) => {
      state.currentTeacher = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeachers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTeachers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.teachers = action.payload.teachers;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchTeachers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch teachers';
      })
      .addCase(fetchTeacherById.fulfilled, (state, action) => {
        state.currentTeacher = action.payload;
      })
      .addCase(createTeacher.fulfilled, (state, action) => {
        state.teachers.unshift(action.payload);
        state.totalCount += 1;
      })
      .addCase(updateTeacher.fulfilled, (state, action) => {
        const index = state.teachers.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.teachers[index] = action.payload;
        }
        if (state.currentTeacher?.id === action.payload.id) {
          state.currentTeacher = action.payload;
        }
      })
      .addCase(deleteTeacher.fulfilled, (state, action) => {
        state.teachers = state.teachers.filter(t => t.id !== action.payload);
        state.totalCount -= 1;
      });
  },
});

export const { setFilters, clearCurrentTeacher, clearError } = teacherSlice.actions;
export default teacherSlice.reducer;