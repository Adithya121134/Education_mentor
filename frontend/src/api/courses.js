import api from './axiosInstance';

export const MATERIAL_TYPES = [
  { id: 'pdf', label: 'PDF Document', icon: '📄' },
  { id: 'notes', label: 'Lecture Notes', icon: '📝' },
  { id: 'video', label: 'Video Lecture', icon: '🎥' },
  { id: 'assignment', label: 'Assignment', icon: '📋' },
  { id: 'other', label: 'Other Resource', icon: '🔗' },
];

export const courseAPI = {
  getAll:         (params)       => api.get('/courses', { params }),
  getById:        (id)           => api.get(`/courses/${id}`),
  create:         (data)         => api.post('/courses', data),
  update:         (id, data)     => api.put(`/courses/${id}`, data),
  delete:         (id)           => api.delete(`/courses/${id}`),
  assignTeacher:  (id, teacherId) => api.put(`/courses/${id}/assign-teacher`, { teacherId }),
  addMaterial:    (id, data)     => api.post(`/courses/${id}/materials`, data),
  deleteMaterial: (id, matId)    => api.delete(`/courses/${id}/materials/${matId}`),
  getStats:       ()             => api.get('/courses/stats'),
};
