const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getPerformanceAnalysis,
  getRecommendations,
  handleChat,
  getChatHistory,
} = require('../controllers/aiController');

router.use(protect);

router.get('/performance-analysis/:studentId', getPerformanceAnalysis);
router.get('/recommendations/:studentId', getRecommendations);
router.post('/chat', handleChat);
router.get('/chat/history', getChatHistory);

module.exports = router;
