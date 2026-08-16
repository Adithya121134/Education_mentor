const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth');
const {
  getStudentEnrolledCourses,
  markAttendance,
  getCourseAttendance,
  getStudentAttendance,
  createAssignment,
  getAssignments,
  getAssignmentById,
  submitAssignment,
  gradeSubmission,
  createExam,
  getExams,
  getExamById,
  saveExamMarks,
  getStudentMarks,
} = require('../controllers/academicController');

router.use(protect);

router.get('/student-courses/:studentId', getStudentEnrolledCourses);

// ─── Attendance ───────────────────────────────────────────────────────────────
router.post('/attendance', requireRole('admin', 'teacher'), markAttendance);
router.get('/attendance/course/:courseId', getCourseAttendance);
router.get('/attendance/student/:studentId', getStudentAttendance);

// ─── Assignments & Submissions ────────────────────────────────────────────────
router.post('/assignments', requireRole('admin', 'teacher'), createAssignment);
router.get('/assignments', getAssignments);
router.get('/assignments/:id', getAssignmentById);
router.post('/assignments/:assignmentId/submit', submitAssignment);
router.put('/assignments/submissions/:subId/grade', requireRole('admin', 'teacher'), gradeSubmission);

// ─── Exams & Marks ────────────────────────────────────────────────────────────
router.post('/exams', requireRole('admin', 'teacher'), createExam);
router.get('/exams', getExams);
router.get('/exams/:id', getExamById);
router.post('/exams/:examId/marks', requireRole('admin', 'teacher'), saveExamMarks);
router.get('/marks/student/:studentId', getStudentMarks);

module.exports = router;
