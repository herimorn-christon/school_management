import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Student {
  id: string;
  studentId: string;
  admissionNumber: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  gradeLevel: string;
  section: string;
  rollNumber: string;
  parentId: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  address: string;
  medicalInfo: string;
  allergies: string;
  specialNeeds: string;
  transportRequired: boolean;
  hostelRequired: boolean;
  previousSchool: string;
  transferCertificate: string;
  documents: any[];
  status: 'active' | 'graduated' | 'transferred' | 'expelled';
  admissionDate: string;
  avatar: string;
}

interface StudentState {
  students: Student[];
  currentStudent: Student | null;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  filters: {
    gradeLevel: string;
    section: string;
    status: string;
    search: string;
  };
}

const initialState: StudentState = {
  students: [],
  currentStudent: null,
  isLoading: false,
  error: null,
  totalCount: 0,
  filters: {
    gradeLevel: '',
    section: '',
    status: 'active',
    search: '',
  },
};

export const fetchStudents = createAsyncThunk(
  'students/fetchStudents',
  async (params: { page?: number; limit?: number; filters?: any } = {}) => {
    const response = await api.get('/students', { params });
    return response.data;
  }
);

export const fetchStudentById = createAsyncThunk(
  'students/fetchStudentById',
  async (id: string) => {
    const response = await api.get(`/students/${id}`);
    return response.data;
  }
);

export const createStudent = createAsyncThunk(
  'students/createStudent',
  async (studentData: Partial<Student>) => {
    const response = await api.post('/students', studentData);
    return response.data;
  }
);

export const updateStudent = createAsyncThunk(
  'students/updateStudent',
  async ({ id, data }: { id: string; data: Partial<Student> }) => {
    const response = await api.put(`/students/${id}`, data);
    return response.data;
  }
);

export const deleteStudent = createAsyncThunk(
  'students/deleteStudent',
  async (id: string) => {
    await api.delete(`/students/${id}`);
    return id;
  }
);

export const promoteStudents = createAsyncThunk(
  'students/promoteStudents',
  async (data: { studentIds: string[]; newGradeLevel: string; newSection: string }) => {
    const response = await api.post('/students/promote', data);
    return response.data;
  }
);

export const generateIdCard = createAsyncThunk(
  'students/generateIdCard',
  async (studentId: string) => {
    const response = await api.post(`/students/${studentId}/id-card`);
    return response.data;
  }
);

export const generateTransferCertificate = createAsyncThunk(
  'students/generateTransferCertificate',
  async (studentId: string) => {
    const response = await api.post(`/students/${studentId}/transfer-certificate`);
    return response.data;
  }
);

const studentSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentStudent: (state) => {
      state.currentStudent = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.students = action.payload.students;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch students';
      })
      .addCase(fetchStudentById.fulfilled, (state, action) => {
        state.currentStudent = action.payload;
      })
      .addCase(createStudent.fulfilled, (state, action) => {
        state.students.unshift(action.payload);
        state.totalCount += 1;
      })
      .addCase(updateStudent.fulfilled, (state, action) => {
        const index = state.students.findIndex(s => s.id === action.payload.id);
        if (index !== -1) {
          state.students[index] = action.payload;
        }
        if (state.currentStudent?.id === action.payload.id) {
          state.currentStudent = action.payload;
        }
      })
      .addCase(deleteStudent.fulfilled, (state, action) => {
        state.students = state.students.filter(s => s.id !== action.payload);
        state.totalCount -= 1;
      });
  },
});

export const { setFilters, clearCurrentStudent, clearError } = studentSlice.actions;
export default studentSlice.reducer;