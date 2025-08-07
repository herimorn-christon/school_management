import axios from 'axios';

const AI_BASE_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:5000/api/ai';

const aiService = axios.create({
  baseURL: AI_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default {
  getAttendanceRisk: (studentId: string) => 
    aiService.get(`/attendance-risk/${studentId}`),
  
  getPerformancePrediction: (studentId: string) => 
    aiService.get(`/performance-prediction/${studentId}`),
  
  generateTimetable: (data: { class_id: string; constraints?: any }) => 
    aiService.post('/generate-timetable', data),
  
  sendChatMessage: (data: { message: string; context?: any }) => 
    aiService.post('/chat', data),
};