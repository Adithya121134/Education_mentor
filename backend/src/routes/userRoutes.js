const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth');
const {
  getMe,
  updateMe,
  changePassword,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
} = require('../controllers/userController');

// ─── Current user routes (all authenticated users) ───────────────────────────
// @route   GET /api/users/me
router.get('/me', protect, getMe);

// @route   PUT /api/users/me
router.put('/me', protect, updateMe);

// @route   PUT /api/users/me/change-password
router.put('/me/change-password', protect, changePassword);

// ─── Admin-only routes ───────────────────────────────────────────────────────
// @route   GET /api/users
router.get('/', protect, requireRole('admin'), getAllUsers);

// @route   PUT /api/users/:id/role
router.put('/:id/role', protect, requireRole('admin'), updateUserRole);

// @route   PUT /api/users/:id/status
router.put('/:id/status', protect, requireRole('admin'), toggleUserStatus);

module.exports = router;
