import api from './axiosInstance';

export const aiAPI = {
  getPerformanceAnalysis: (studentId) => api.get(`/ai/performance-analysis/${studentId}`),
  getRecommendations:     (studentId) => api.get(`/ai/recommendations/${studentId}`),
  sendMessage:            (data)      => api.post('/ai/chat', data),
  getChatHistory:         ()          => api.get('/ai/chat/history'),
};
