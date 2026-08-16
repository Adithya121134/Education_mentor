const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth');
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  assignTeacher,
  addMaterial,
  deleteMaterial,
  getCourseStats,
} = require('../controllers/courseController');

router.use(protect);

router.get('/stats', getCourseStats);
router.get('/', getAllCourses);
router.get('/:id', getCourseById);

// Admin & Teacher management
router.post('/', requireRole('admin', 'teacher'), createCourse);
router.put('/:id', requireRole('admin', 'teacher'), updateCourse);
router.delete('/:id', requireRole('admin', 'teacher'), deleteCourse);

// Teacher assignment
router.put('/:id/assign-teacher', requireRole('admin', 'teacher'), assignTeacher);

// Study Materials
router.post('/:id/materials', requireRole('admin', 'teacher'), addMaterial);
router.delete('/:id/materials/:materialId', requireRole('admin', 'teacher'), deleteMaterial);

module.exports = router;
