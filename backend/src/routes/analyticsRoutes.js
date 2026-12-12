const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/history', analyticsController.getHistory);
router.get('/practice/recommendations', analyticsController.getPracticeRecommendations);
router.post('/practice/start', analyticsController.startPractice);
router.post('/practice/submit', analyticsController.submitPractice);

module.exports = router;
