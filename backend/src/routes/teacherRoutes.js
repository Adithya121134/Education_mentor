const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth');
const {
  getAllTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getTeacherStats,
} = require('../controllers/teacherController');

router.use(protect);

router.get('/stats', getTeacherStats);
router.get('/', getAllTeachers);
router.get('/:id', getTeacherById);

// Admin-only management
router.post('/', requireRole('admin'), createTeacher);
router.put('/:id', requireRole('admin'), updateTeacher);
router.delete('/:id', requireRole('admin'), deleteTeacher);

module.exports = router;
