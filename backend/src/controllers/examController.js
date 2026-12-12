const { z } = require('zod');
const examService = require('../services/examService');
const { OFFICIAL_CTET_LANGUAGES } = require('../constants/ctet');

const startExamSchema = z.object({
  paperType: z.enum(['PAPER_I', 'PAPER_II']),
  languageOne: z.string().min(1),
  languageTwo: z.string().min(1),
  paperIISubjectGroup: z.enum(['MATH_SCIENCE', 'SOCIAL_STUDIES']).optional().nullable(),
  instructionsAccepted: z.boolean(),
});

const saveAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedOptionId: z.string().nullable().optional(),
  isVisited: z.boolean().optional(),
  isMarkedForReview: z.boolean().optional(),
});

async function getConfig(_req, res) {
  return res.json({
    languages: OFFICIAL_CTET_LANGUAGES,
  });
}

async function start(req, res, next) {
  try {
    const parsed = startExamSchema.parse(req.body);
    const data = await examService.startExamAttempt({
      userId: req.user.id,
      ...parsed,
    });
    return res.status(201).json(data);
  } catch (err) {
    return next(err);
  }
}

async function getActive(req, res, next) {
  try {
    const active = await examService.getActiveAttempt(req.user.id);
    return res.json({ active });
  } catch (err) {
    return next(err);
  }
}

async function getAttempt(req, res, next) {
  try {
    const data = await examService.getLiveAttempt(req.params.attemptId, req.user.id);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

async function saveAnswer(req, res, next) {
  try {
    const parsed = saveAnswerSchema.parse(req.body);
    const data = await examService.saveAnswerState({
      attemptId: req.params.attemptId,
      userId: req.user.id,
      ...parsed,
    });
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

async function submit(req, res, next) {
  try {
    const isAuto = Boolean(req.body?.autoSubmit);
    const data = await examService.finalizeAttempt(req.params.attemptId, req.user.id, isAuto);
    return res.json({
      attemptId: req.params.attemptId,
      alreadySubmitted: data.alreadySubmitted,
      score: data.result?.score,
      maxScore: data.result?.maxScore,
    });
  } catch (err) {
    return next(err);
  }
}

async function getResult(req, res, next) {
  try {
    const data = await examService.getAttemptResult(req.params.attemptId, req.user);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

async function getReview(req, res, next) {
  try {
    const data = await examService.getAttemptReview(req.params.attemptId, req.user);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getConfig,
  start,
  getActive,
  getAttempt,
  saveAnswer,
  submit,
  getResult,
  getReview,
};
