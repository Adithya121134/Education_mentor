import api from './axiosInstance';

export const departmentAPI = {
  getAll: (params)   => api.get('/departments', { params }),
  create: (data)     => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id)       => api.delete(`/departments/${id}`),
};
