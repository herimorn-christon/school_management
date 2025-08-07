import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import aiService from '../../services/aiService';

interface AIState {
  attendanceRisk: any;
  performancePrediction: any;
  timetable: any;
  chatMessages: Array<{ message: string; response: string; timestamp: string }>;
  isLoading: boolean;
  error: string | null;
}

const initialState: AIState = {
  attendanceRisk: null,
  performancePrediction: null,
  timetable: null,
  chatMessages: [],
  isLoading: false,
  error: null,
};

export const getAttendanceRisk = createAsyncThunk(
  'ai/getAttendanceRisk',
  async (studentId: string) => {
    const response = await aiService.getAttendanceRisk(studentId);
    return response.data;
  }
);

export const getPerformancePrediction = createAsyncThunk(
  'ai/getPerformancePrediction',
  async (studentId: string) => {
    const response = await aiService.getPerformancePrediction(studentId);
    return response.data;
  }
);

export const generateTimetable = createAsyncThunk(
  'ai/generateTimetable',
  async (data: { class_id: string; constraints?: any }) => {
    const response = await aiService.generateTimetable(data);
    return response.data;
  }
);

export const sendChatMessage = createAsyncThunk(
  'ai/sendChatMessage',
  async (data: { message: string; context?: any }) => {
    const response = await aiService.sendChatMessage(data);
    return { ...response.data, originalMessage: data.message };
  }
);

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearChatMessages: (state) => {
      state.chatMessages = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAttendanceRisk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAttendanceRisk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.attendanceRisk = action.payload;
      })
      .addCase(getAttendanceRisk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to get attendance risk';
      })
      .addCase(getPerformancePrediction.fulfilled, (state, action) => {
        state.performancePrediction = action.payload;
      })
      .addCase(generateTimetable.fulfilled, (state, action) => {
        state.timetable = action.payload;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.chatMessages.push({
          message: action.payload.originalMessage,
          response: action.payload.response,
          timestamp: action.payload.timestamp,
        });
      });
  },
});

export const { clearError, clearChatMessages } = aiSlice.actions;
export default aiSlice.reducer;