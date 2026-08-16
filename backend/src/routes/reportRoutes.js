const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getAttendanceReport,
  getMarksReport,
  getAssignmentReport,
  getInstitutionalReport,
} = require('../controllers/reportController');

router.use(protect);

router.get('/attendance', getAttendanceReport);
router.get('/marks', getMarksReport);
router.get('/assignments', getAssignmentReport);
router.get('/institutional', getInstitutionalReport);

module.exports = router;
