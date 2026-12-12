const express = require('express');
const examController = require('../controllers/examController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/config', examController.getConfig);
router.use(authenticate);

router.get('/active', examController.getActive);
router.post('/start', examController.start);
router.get('/:attemptId', examController.getAttempt);
router.put('/:attemptId/answer', examController.saveAnswer);
router.post('/:attemptId/submit', examController.submit);
router.get('/:attemptId/result', examController.getResult);
router.get('/:attemptId/review', examController.getReview);

module.exports = router;
