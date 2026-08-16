import api from './axiosInstance';

export const notificationAPI = {
  getAll:        ()      => api.get('/notifications'),
  markAsRead:    (id)    => api.put(`/notifications/${id}/read`),
  markAllAsRead: ()      => api.put('/notifications/read-all'),
  send:          (data)  => api.post('/notifications', data),
};
