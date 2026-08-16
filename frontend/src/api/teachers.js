import api from './axiosInstance';

export const DESIGNATIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Lecturer',
  'Head of Department',
  'Adjunct Professor',
];

export const teacherAPI = {
  getAll:   (params)   => api.get('/teachers', { params }),
  getById:  (id)       => api.get(`/teachers/${id}`),
  create:   (data)     => api.post('/teachers', data),
  update:   (id, data) => api.put(`/teachers/${id}`, data),
  delete:   (id)       => api.delete(`/teachers/${id}`),
  getStats: ()         => api.get('/teachers/stats'),
};
