import api from './axiosInstance';

export const EXAM_TYPES = [
  { id: 'midterm', label: 'Midterm Exam' },
  { id: 'final', label: 'Final Exam' },
  { id: 'quiz', label: 'Class Quiz' },
  { id: 'practical', label: 'Practical Lab' },
  { id: 'assignment', label: 'Assignment Evaluation' },
];

export const academicAPI = {
  // Enrolled Courses (Task 1)
  getEnrolledCourses:    (stId = 'me') => api.get(`/academic/student-courses/${stId}`),

  // Attendance
  markAttendance:        (data)        => api.post('/academic/attendance', data),
  getCourseAttendance:   (cId, params) => api.get(`/academic/attendance/course/${cId}`, { params }),
  getStudentAttendance:  (stId)        => api.get(`/academic/attendance/student/${stId}`),

  // Assignments
  createAssignment:      (data)        => api.post('/academic/assignments', data),
  getAssignments:        (params)      => api.get('/academic/assignments', { params }),
  getAssignmentById:     (id)          => api.get(`/academic/assignments/${id}`),
  submitAssignment:      (id, data)    => api.post(`/academic/assignments/${id}/submit`, data),
  gradeSubmission:       (subId, data) => api.put(`/academic/assignments/submissions/${subId}/grade`, data),

  // Exams & Marks
  createExam:            (data)        => api.post('/academic/exams', data),
  getExams:              (params)      => api.get('/academic/exams', { params }),
  getExamById:           (id)          => api.get(`/academic/exams/${id}`),
  saveExamMarks:         (examId, data)=> api.post(`/academic/exams/${examId}/marks`, data),
  getStudentMarks:       (stId)        => api.get(`/academic/marks/student/${stId}`),
};
