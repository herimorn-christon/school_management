import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Grade {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  assignmentName: string;
  assignmentType: 'homework' | 'quiz' | 'exam' | 'project' | 'participation';
  pointsEarned: number;
  pointsPossible: number;
  percentage: number;
  letterGrade: string;
  dateGraded: string;
  teacherId: string;
  teacherName: string;
  notes: string;
  isPublished: boolean;
}

interface Exam {
  id: string;
  examName: string;
  courseId: string;
  courseName: string;
  examDate: string;
  startTime: string;
  endTime: string;
  duration: number;
  totalMarks: number;
  passingMarks: number;
  examType: 'midterm' | 'final' | 'quiz' | 'unit_test';
  instructions: string;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
}

interface GradeState {
  grades: Grade[];
  exams: Exam[];
  currentGrade: Grade | null;
  currentExam: Exam | null;
  gradeStats: any;
  isLoading: boolean;
  error: string | null;
  filters: {
    studentId: string;
    courseId: string;
    assignmentType: string;
    dateRange: { start: string; end: string };
  };
}

const initialState: GradeState = {
  grades: [],
  exams: [],
  currentGrade: null,
  currentExam: null,
  gradeStats: null,
  isLoading: false,
  error: null,
  filters: {
    studentId: '',
    courseId: '',
    assignmentType: '',
    dateRange: { start: '', end: '' },
  },
};

export const fetchGrades = createAsyncThunk(
  'grades/fetchGrades',
  async (params: { 
    studentId?: string; 
    courseId?: string; 
    assignmentType?: string;
    startDate?: string;
    endDate?: string;
  } = {}) => {
    const response = await api.get('/grades', { params });
    return response.data;
  }
);

export const createGrade = createAsyncThunk(
  'grades/createGrade',
  async (gradeData: Partial<Grade>) => {
    const response = await api.post('/grades', gradeData);
    return response.data;
  }
);

export const updateGrade = createAsyncThunk(
  'grades/updateGrade',
  async ({ id, data }: { id: string; data: Partial<Grade> }) => {
    const response = await api.put(`/grades/${id}`, data);
    return response.data;
  }
);

export const deleteGrade = createAsyncThunk(
  'grades/deleteGrade',
  async (id: string) => {
    await api.delete(`/grades/${id}`);
    return id;
  }
);

export const fetchExams = createAsyncThunk(
  'grades/fetchExams',
  async (params: { courseId?: string; status?: string } = {}) => {
    const response = await api.get('/exams', { params });
    return response.data;
  }
);

export const createExam = createAsyncThunk(
  'grades/createExam',
  async (examData: Partial<Exam>) => {
    const response = await api.post('/exams', examData);
    return response.data;
  }
);

export const updateExam = createAsyncThunk(
  'grades/updateExam',
  async ({ id, data }: { id: string; data: Partial<Exam> }) => {
    const response = await api.put(`/exams/${id}`, data);
    return response.data;
  }
);

export const generateReportCard = createAsyncThunk(
  'grades/generateReportCard',
  async ({ studentId, termId }: { studentId: string; termId: string }) => {
    const response = await api.post(`/grades/report-card`, { studentId, termId });
    return response.data;
  }
);

export const calculateGPA = createAsyncThunk(
  'grades/calculateGPA',
  async ({ studentId, termId }: { studentId: string; termId?: string }) => {
    const response = await api.get(`/grades/gpa/${studentId}`, { 
      params: { termId } 
    });
    return response.data;
  }
);

export const getGradeStats = createAsyncThunk(
  'grades/getGradeStats',
  async (params: { courseId?: string; gradeLevel?: string; termId?: string }) => {
    const response = await api.get('/grades/stats', { params });
    return response.data;
  }
);

const gradeSlice = createSlice({
  name: 'grades',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentGrade: (state) => {
      state.currentGrade = null;
    },
    clearCurrentExam: (state) => {
      state.currentExam = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGrades.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchGrades.fulfilled, (state, action) => {
        state.isLoading = false;
        state.grades = action.payload.grades;
      })
      .addCase(fetchGrades.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch grades';
      })
      .addCase(createGrade.fulfilled, (state, action) => {
        state.grades.unshift(action.payload);
      })
      .addCase(updateGrade.fulfilled, (state, action) => {
        const index = state.grades.findIndex(g => g.id === action.payload.id);
        if (index !== -1) {
          state.grades[index] = action.payload;
        }
      })
      .addCase(deleteGrade.fulfilled, (state, action) => {
        state.grades = state.grades.filter(g => g.id !== action.payload);
      })
      .addCase(fetchExams.fulfilled, (state, action) => {
        state.exams = action.payload.exams;
      })
      .addCase(createExam.fulfilled, (state, action) => {
        state.exams.unshift(action.payload);
      })
      .addCase(updateExam.fulfilled, (state, action) => {
        const index = state.exams.findIndex(e => e.id === action.payload.id);
        if (index !== -1) {
          state.exams[index] = action.payload;
        }
      })
      .addCase(getGradeStats.fulfilled, (state, action) => {
        state.gradeStats = action.payload;
      });
  },
});

export const { setFilters, clearCurrentGrade, clearCurrentExam, clearError } = gradeSlice.actions;
export default gradeSlice.reducer;