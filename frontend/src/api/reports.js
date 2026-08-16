import api from './axiosInstance';

export const reportAPI = {
  getAttendance:    (params) => api.get('/reports/attendance', { params }),
  getMarks:         ()       => api.get('/reports/marks'),
  getAssignments:   ()       => api.get('/reports/assignments'),
  getInstitutional: ()       => api.get('/reports/institutional'),
};
