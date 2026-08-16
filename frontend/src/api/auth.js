import api from './axiosInstance';

export const authAPI = {
  register:       (data)          => api.post('/auth/register', data),
  login:          (data)          => api.post('/auth/login', data),
  logout:         ()              => api.post('/auth/logout'),
  refreshToken:   ()              => api.post('/auth/refresh-token'),
  forgotPassword: (data)          => api.post('/auth/forgot-password', data),
  resetPassword:  (token, data)   => api.post(`/auth/reset-password/${token}`, data),
};

export const userAPI = {
  getMe:            ()          => api.get('/users/me'),
  updateMe:         (data)      => api.put('/users/me', data),
  changePassword:   (data)      => api.put('/users/me/change-password', data),
  getAllUsers:       (params)    => api.get('/users', { params }),
  updateUserRole:   (id, data)  => api.put(`/users/${id}/role`, data),
  toggleUserStatus: (id)        => api.put(`/users/${id}/status`),
};
