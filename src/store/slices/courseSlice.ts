import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Course {
  id: string;
  courseCode: string;
  courseName: string;
  description: string;
  credits: number;
  gradeLevel: string;
  department: string;
  teacherId: string;
  teacherName: string;
  schedule: any;
  maxStudents: number;
  enrolledStudents: number;
  status: 'active' | 'inactive' | 'completed';
  syllabus: string;
  prerequisites: string[];
  learningObjectives: string[];
  assessmentMethods: string[];
  resources: any[];
  startDate: string;
  endDate: string;
}

interface CourseState {
  courses: Course[];
  currentCourse: Course | null;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  filters: {
    gradeLevel: string;
    department: string;
    status: string;
    search: string;
  };
}

const initialState: CourseState = {
  courses: [],
  currentCourse: null,
  isLoading: false,
  error: null,
  totalCount: 0,
  filters: {
    gradeLevel: '',
    department: '',
    status: 'active',
    search: '',
  },
};

export const fetchCourses = createAsyncThunk(
  'courses/fetchCourses',
  async (params: { page?: number; limit?: number; filters?: any } = {}) => {
    const response = await api.get('/courses', { params });
    return response.data;
  }
);

export const fetchCourseById = createAsyncThunk(
  'courses/fetchCourseById',
  async (id: string) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  }
);

export const createCourse = createAsyncThunk(
  'courses/createCourse',
  async (courseData: Partial<Course>) => {
    const response = await api.post('/courses', courseData);
    return response.data;
  }
);

export const updateCourse = createAsyncThunk(
  'courses/updateCourse',
  async ({ id, data }: { id: string; data: Partial<Course> }) => {
    const response = await api.put(`/courses/${id}`, data);
    return response.data;
  }
);

export const deleteCourse = createAsyncThunk(
  'courses/deleteCourse',
  async (id: string) => {
    await api.delete(`/courses/${id}`);
    return id;
  }
);

export const enrollStudents = createAsyncThunk(
  'courses/enrollStudents',
  async ({ courseId, studentIds }: { courseId: string; studentIds: string[] }) => {
    const response = await api.post(`/courses/${courseId}/enroll`, { studentIds });
    return response.data;
  }
);

export const unenrollStudent = createAsyncThunk(
  'courses/unenrollStudent',
  async ({ courseId, studentId }: { courseId: string; studentId: string }) => {
    const response = await api.delete(`/courses/${courseId}/enroll/${studentId}`);
    return response.data;
  }
);

export const generateTimetable = createAsyncThunk(
  'courses/generateTimetable',
  async (data: { gradeLevel: string; constraints?: any }) => {
    const response = await api.post('/courses/timetable/generate', data);
    return response.data;
  }
);

const courseSlice = createSlice({
  name: 'courses',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentCourse: (state) => {
      state.currentCourse = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.courses = action.payload.courses;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch courses';
      })
      .addCase(fetchCourseById.fulfilled, (state, action) => {
        state.currentCourse = action.payload;
      })
      .addCase(createCourse.fulfilled, (state, action) => {
        state.courses.unshift(action.payload);
        state.totalCount += 1;
      })
      .addCase(updateCourse.fulfilled, (state, action) => {
        const index = state.courses.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.courses[index] = action.payload;
        }
        if (state.currentCourse?.id === action.payload.id) {
          state.currentCourse = action.payload;
        }
      })
      .addCase(deleteCourse.fulfilled, (state, action) => {
        state.courses = state.courses.filter(c => c.id !== action.payload);
        state.totalCount -= 1;
      });
  },
});

export const { setFilters, clearCurrentCourse, clearError } = courseSlice.actions;
export default courseSlice.reducer;