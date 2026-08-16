import api from './axiosInstance';

export const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Comm.',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Data Science',
  'Business Administration',
];

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export const studentAPI = {
  getAll:   (params) => api.get('/students', { params }),
  getById:  (id)     => api.get(`/students/${id}`),
  create:   (data)   => api.post('/students', data),
  update:   (id, data) => api.put(`/students/${id}`, data),
  delete:   (id)     => api.delete(`/students/${id}`),
  getStats: ()       => api.get('/students/stats'),
};
