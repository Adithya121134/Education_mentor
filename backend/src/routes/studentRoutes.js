const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth');
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentStats,
} = require('../controllers/studentController');

// All endpoints require authenticated session
router.use(protect);

// Stats
router.get('/stats', getStudentStats);

// List & Create
router.get('/', getAllStudents);
router.post('/', requireRole('admin', 'teacher'), createStudent);

// Single Student CRUD
router.get('/:id', getStudentById);
router.put('/:id', requireRole('admin', 'teacher'), updateStudent);
router.delete('/:id', requireRole('admin', 'teacher'), deleteStudent);

module.exports = router;
