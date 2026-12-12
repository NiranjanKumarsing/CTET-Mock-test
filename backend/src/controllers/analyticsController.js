const analyticsService = require('../services/analyticsService');
const practiceService = require('../services/practiceService');

async function getHistory(req, res, next) {
  try {
    const data = await analyticsService.getUserExamHistory(req.user.id);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

async function getPracticeRecommendations(req, res, next) {
  try {
    const data = await practiceService.getPracticeRecommendations(req.user.id);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

async function startPractice(req, res, next) {
  try {
    const data = await practiceService.startPracticeSession({
      userId: req.user.id,
      mode: req.body.mode,
      subjectId: req.body.subjectId,
      topicId: req.body.topicId,
      count: req.body.count,
    });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

async function submitPractice(req, res, next) {
  try {
    const data = await practiceService.submitPracticeSession({
      userId: req.user.id,
      mode: req.body.mode,
      label: req.body.label,
      topicId: req.body.topicId,
      questionIds: req.body.questionIds || [],
      answers: req.body.answers || {},
    });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getHistory,
  getPracticeRecommendations,
  startPractice,
  submitPractice,
};
