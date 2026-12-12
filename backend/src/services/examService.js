const prisma = require('../config/prisma');
const { AppError } = require('../middleware/errorHandler');
const {
  EXAM_PATTERNS,
  OFFICIAL_CTET_LANGUAGES,
  DEFAULT_DIFFICULTY_DISTRIBUTION,
  LOW_SCORE_THRESHOLD,
  LOW_SCORE_MESSAGE,
  DISPLAY_LABELS,
} = require('../constants/ctet');
const { shuffleArray, computeDifficultyTargets } = require('../utils/shuffle');
const { generatePerformanceAnalysis } = require('./aiService');

/**
 * Select `needed` approved questions for a subject, avoiding recently attempted
 * questions by this user and matching difficulty targets (30/50/20).
 */
async function selectQuestionsForSection({ subjectCode, needed, recentQuestionIds, difficultyDist, preferredLanguages = [] }) {
  const subject = await prisma.subject.findUnique({ where: { code: subjectCode } });
  if (!subject) {
    throw new AppError(`Subject ${subjectCode} not configured in database.`, 500);
  }

  let pool = await prisma.question.findMany({
    where: {
      subjectId: subject.id,
      validationStatus: 'APPROVED',
    },
    include: { options: true },
  });

  if (pool.length < needed) {
    throw new AppError(
      `Insufficient approved questions for ${subject.name} (found ${pool.length}, need ${needed}). Please seed or approve more questions.`,
      409
    );
  }

  // Prefer matching language if enough questions exist, otherwise fall back gracefully
  if (preferredLanguages.length > 0) {
    const langMatched = pool.filter((q) => preferredLanguages.includes(q.language));
    if (langMatched.length >= needed) {
      pool = langMatched;
    } else {
      // Put language-matched questions ahead in sorting pool
      const otherLang = pool.filter((q) => !preferredLanguages.includes(q.language));
      pool = [...langMatched, ...otherLang];
    }
  }

  // Separate unseen vs recently seen
  const unseen = pool.filter((q) => !recentQuestionIds.has(q.id));
  const seen = pool.filter((q) => recentQuestionIds.has(q.id));
  const orderedPool = [...shuffleArray(unseen), ...shuffleArray(seen)];

  const targets = computeDifficultyTargets(needed, difficultyDist);
  const picked = [];
  const pickedIds = new Set();

  // Group candidates by topicId so we sample evenly across all topics in the subject
  const pickSpreadByTopic = (candidates, limit) => {
    const byTopic = new Map();
    for (const q of candidates) {
      if (!byTopic.has(q.topicId)) byTopic.set(q.topicId, []);
      byTopic.get(q.topicId).push(q);
    }
    const topicQueues = shuffleArray(Array.from(byTopic.values()));
    const result = [];
    let progress = true;
    while (result.length < limit && progress) {
      progress = false;
      for (const queue of topicQueues) {
        if (result.length >= limit) break;
        if (queue.length > 0) {
          result.push(queue.shift());
          progress = true;
        }
      }
    }
    return result;
  };

  for (const diff of ['EASY', 'MODERATE', 'DIFFICULT']) {
    const target = targets[diff];
    const candidates = orderedPool.filter((q) => q.difficulty === diff && !pickedIds.has(q.id));
    const chosen = pickSpreadByTopic(candidates, target);
    for (const q of chosen) {
      picked.push(q);
      pickedIds.add(q.id);
    }
  }

  // Fill any remaining shortfall, still spreading across topics
  if (picked.length < needed) {
    const remaining = orderedPool.filter((q) => !pickedIds.has(q.id));
    const chosen = pickSpreadByTopic(remaining, needed - picked.length);
    for (const q of chosen) {
      picked.push(q);
      pickedIds.add(q.id);
    }
  }

  return shuffleArray(picked.slice(0, needed));
}

/**
 * Create a new live examination attempt with an immutable question & option snapshot.
 */
async function startExamAttempt({
  userId,
  paperType,
  languageOne,
  languageTwo,
  paperIISubjectGroup,
  instructionsAccepted,
}) {
  if (!instructionsAccepted) {
    throw new AppError('You must read and accept all examination instructions first.', 400);
  }
  if (!['PAPER_I', 'PAPER_II'].includes(paperType)) {
    throw new AppError('Invalid paper selection.', 400);
  }
  if (!OFFICIAL_CTET_LANGUAGES.includes(languageOne) || !OFFICIAL_CTET_LANGUAGES.includes(languageTwo)) {
    throw new AppError('Please select two valid official CTET languages.', 400);
  }
  if (languageOne === languageTwo) {
    throw new AppError('Language I and Language II must be different.', 400);
  }
  if (paperType === 'PAPER_II' && !['MATH_SCIENCE', 'SOCIAL_STUDIES'].includes(paperIISubjectGroup)) {
    throw new AppError('Paper II requires selecting Mathematics and Science or Social Studies.', 400);
  }

  const settings = await prisma.examSetting.findUnique({ where: { id: 'default' } });
  const durationMinutes = settings?.durationMinutes || 150;
  const difficultyDist = {
    EASY: settings?.easyPercentage ?? DEFAULT_DIFFICULTY_DISTRIBUTION.EASY,
    MODERATE: settings?.moderatePercentage ?? DEFAULT_DIFFICULTY_DISTRIBUTION.MODERATE,
    DIFFICULT: settings?.difficultPercentage ?? DEFAULT_DIFFICULTY_DISTRIBUTION.DIFFICULT,
  };

  // Get recently attempted question IDs (last 2 attempts) to avoid repeats
  const recentAttempts = await prisma.examAttempt.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 2,
    include: { questions: { select: { questionId: true } } },
  });
  const recentQuestionIds = new Set();
  for (const att of recentAttempts) {
    for (const q of att.questions) {
      recentQuestionIds.add(q.questionId);
    }
  }

  const patternKey =
    paperType === 'PAPER_I'
      ? 'PAPER_I'
      : paperIISubjectGroup === 'MATH_SCIENCE'
      ? 'PAPER_II_MATH_SCIENCE'
      : 'PAPER_II_SOCIAL_STUDIES';

  const sections = EXAM_PATTERNS[patternKey];
  const snapshotRows = [];
  const usedAcrossExam = new Set();
  let questionNumber = 1;

  for (const section of sections) {
    let preferredLanguages = [];
    let displaySectionName = section.name;

    if (section.code === 'LANG_I') {
      preferredLanguages = [languageOne];
      displaySectionName = `Language I (${languageOne})`;
    } else if (section.code === 'LANG_II') {
      preferredLanguages = [languageTwo];
      displaySectionName = `Language II (${languageTwo})`;
    } else {
      preferredLanguages = [languageOne, languageTwo, 'English'];
    }

    const pickedQuestions = await selectQuestionsForSection({
      subjectCode: section.code,
      needed: section.count,
      recentQuestionIds: new Set([...recentQuestionIds, ...usedAcrossExam]),
      difficultyDist,
      preferredLanguages,
    });

    for (const q of pickedQuestions) {
      usedAcrossExam.add(q.id);
      const shuffledOpts = shuffleArray(q.options);
      const optionOrderJson = shuffledOpts.map((opt, idx) => ({
        displayLabel: DISPLAY_LABELS[idx],
        optionId: opt.id,
      }));

      snapshotRows.push({
        questionId: q.id,
        questionNumber,
        sectionName: displaySectionName,
        sectionOrder: section.order,
        optionOrderJson,
      });
      questionNumber += 1;
    }
  }

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + durationMinutes * 60 * 1000);

  const attempt = await prisma.$transaction(async (tx) => {
    const created = await tx.examAttempt.create({
      data: {
        userId,
        paperType,
        languageOne,
        languageTwo,
        paperIISubjectGroup: paperType === 'PAPER_II' ? paperIISubjectGroup : null,
        status: 'IN_PROGRESS',
        totalQuestions: snapshotRows.length,
        durationMinutes,
        startedAt,
        expiresAt,
        instructionsAccepted: true,
      },
    });

    await tx.examAttemptQuestion.createMany({
      data: snapshotRows.map((row) => ({
        ...row,
        attemptId: created.id,
      })),
    });

    // Mark question 1 as visited immediately
    if (snapshotRows[0]) {
      await tx.candidateAnswer.create({
        data: {
          attemptId: created.id,
          questionId: snapshotRows[0].questionId,
          isVisited: true,
        },
      });
    }

    return created;
  });

  return {
    attemptId: attempt.id,
    paperType: attempt.paperType,
    languageOne: attempt.languageOne,
    languageTwo: attempt.languageTwo,
    paperIISubjectGroup: attempt.paperIISubjectGroup,
    totalQuestions: attempt.totalQuestions,
    durationMinutes: attempt.durationMinutes,
    startedAt: attempt.startedAt,
    expiresAt: attempt.expiresAt,
    serverNow: new Date(),
  };
}

/**
 * Load active exam attempt safely WITHOUT exposing correct answers or explanations.
 * Auto-submits if the server deadline has passed.
 */
async function getLiveAttempt(attemptId, userId) {
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      user: { select: { fullName: true, username: true } },
      questions: {
        orderBy: { questionNumber: 'asc' },
        include: {
          question: {
            select: {
              id: true,
              questionCode: true,
              statement: true,
              language: true,
              difficulty: true,
              options: {
                select: {
                  id: true,
                  text: true,
                  // NEVER expose isCorrect during live exam!
                },
              },
            },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt) throw new AppError('Examination attempt not found.', 404);
  if (attempt.userId !== userId) throw new AppError('You do not have access to this examination.', 403);

  const serverNow = new Date();
  if (attempt.status === 'IN_PROGRESS' && serverNow >= attempt.expiresAt) {
    await finalizeAttempt(attempt.id, userId, true);
    return {
      id: attempt.id,
      status: 'AUTO_SUBMITTED',
      isLocked: true,
      autoSubmitted: true,
      serverNow,
    };
  }

  const answerMap = new Map(attempt.answers.map((a) => [a.questionId, a]));

  const formattedQuestions = attempt.questions.map((snap) => {
    const optById = new Map(snap.question.options.map((o) => [o.id, o]));
    const order = Array.isArray(snap.optionOrderJson) ? snap.optionOrderJson : [];
    const options = order
      .map((entry) => {
        const found = optById.get(entry.optionId);
        return found ? { id: found.id, label: entry.displayLabel, text: found.text } : null;
      })
      .filter(Boolean);

    const ans = answerMap.get(snap.questionId);
    return {
      questionNumber: snap.questionNumber,
      questionId: snap.questionId,
      sectionName: snap.sectionName,
      sectionOrder: snap.sectionOrder,
      statement: snap.question.statement,
      language: snap.question.language,
      options,
      selectedOptionId: ans?.selectedOptionId || null,
      isVisited: ans?.isVisited || false,
      isMarkedForReview: ans?.isMarkedForReview || false,
    };
  });

  const remainingSeconds = Math.max(0, Math.floor((attempt.expiresAt.getTime() - serverNow.getTime()) / 1000));

  return {
    id: attempt.id,
    candidateName: attempt.user.fullName,
    paperType: attempt.paperType,
    languageOne: attempt.languageOne,
    languageTwo: attempt.languageTwo,
    paperIISubjectGroup: attempt.paperIISubjectGroup,
    status: attempt.status,
    isLocked: attempt.isLocked,
    totalQuestions: attempt.totalQuestions,
    durationMinutes: attempt.durationMinutes,
    startedAt: attempt.startedAt,
    expiresAt: attempt.expiresAt,
    serverNow,
    remainingSeconds,
    questions: formattedQuestions,
  };
}

/**
 * Save candidate answer / visited / mark-for-review state atomically.
 */
async function saveAnswerState({ attemptId, userId, questionId, selectedOptionId, isVisited, isMarkedForReview }) {
  const attempt = await prisma.examAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt) throw new AppError('Examination attempt not found.', 404);
  if (attempt.userId !== userId) throw new AppError('Unauthorized.', 403);

  const serverNow = new Date();
  if (attempt.isLocked || attempt.status !== 'IN_PROGRESS') {
    throw new AppError('Examination is already submitted and locked.', 409);
  }
  if (serverNow >= attempt.expiresAt) {
    await finalizeAttempt(attemptId, userId, true);
    throw new AppError('Time has expired. Examination has been automatically submitted.', 409);
  }

  // Verify question belongs to this attempt snapshot
  const snapshot = await prisma.examAttemptQuestion.findUnique({
    where: { attemptId_questionId: { attemptId, questionId } },
  });
  if (!snapshot) throw new AppError('Question does not belong to this examination attempt.', 400);

  // Verify option belongs to this question if provided
  if (selectedOptionId !== undefined && selectedOptionId !== null) {
    const validOpt = await prisma.questionOption.findFirst({
      where: { id: selectedOptionId, questionId },
    });
    if (!validOpt) throw new AppError('Invalid option selected for this question.', 400);
  }

  const updateData = {};
  if (selectedOptionId !== undefined) {
    updateData.selectedOptionId = selectedOptionId;
    updateData.answeredAt = selectedOptionId ? serverNow : null;
  }
  if (isVisited !== undefined) updateData.isVisited = Boolean(isVisited);
  if (isMarkedForReview !== undefined) updateData.isMarkedForReview = Boolean(isMarkedForReview);

  const saved = await prisma.candidateAnswer.upsert({
    where: { attemptId_questionId: { attemptId, questionId } },
    create: {
      attemptId,
      questionId,
      selectedOptionId: selectedOptionId || null,
      isVisited: isVisited !== undefined ? Boolean(isVisited) : true,
      isMarkedForReview: Boolean(isMarkedForReview),
      answeredAt: selectedOptionId ? serverNow : null,
    },
    update: updateData,
  });

  const remainingSeconds = Math.max(0, Math.floor((attempt.expiresAt.getTime() - serverNow.getTime()) / 1000));

  return { answer: saved, remainingSeconds, serverNow };
}

/**
 * Lock, evaluate, and persist final ExamResult inside a DB transaction.
 * Safe against concurrent / duplicate submissions.
 */
async function finalizeAttempt(attemptId, userId, isAutoSubmit = false) {
  const result = await prisma.$transaction(async (tx) => {
    const attempt = await tx.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        questions: {
          orderBy: { questionNumber: 'asc' },
          include: {
            question: {
              include: {
                subject: true,
                topic: true,
                options: true,
              },
            },
          },
        },
        answers: true,
      },
    });

    if (!attempt) throw new AppError('Examination attempt not found.', 404);
    if (attempt.userId !== userId) throw new AppError('Unauthorized.', 403);

    // Return existing result safely if already finalized
    if (attempt.isLocked || attempt.status !== 'IN_PROGRESS') {
      const existingResult = await tx.examResult.findUnique({ where: { attemptId } });
      if (existingResult) return { attempt, result: existingResult, alreadySubmitted: true };
    }

    // Conditional update prevents race conditions between concurrent submit requests
    const submittedAt = new Date();
    const lockResult = await tx.examAttempt.updateMany({
      where: { id: attemptId, status: 'IN_PROGRESS', isLocked: false },
      data: {
        status: isAutoSubmit ? 'AUTO_SUBMITTED' : 'SUBMITTED',
        isLocked: true,
        submittedAt,
        timeTakenSeconds: Math.min(
          attempt.durationMinutes * 60,
          Math.max(1, Math.floor((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000))
        ),
      },
    });

    if (lockResult.count === 0) {
      const existingResult = await tx.examResult.findUnique({ where: { attemptId } });
      return { attempt, result: existingResult, alreadySubmitted: true };
    }

    const answerMap = new Map(attempt.answers.map((a) => [a.questionId, a]));

    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;

    const subjectStats = new Map();
    const topicStats = new Map();

    for (const snap of attempt.questions) {
      const q = snap.question;
      const correctOpt = q.options.find((o) => o.isCorrect);
      const ans = answerMap.get(q.id);
      const selectedId = ans?.selectedOptionId || null;

      let status = 'UNATTEMPTED';
      if (!selectedId) {
        unattemptedCount += 1;
      } else if (correctOpt && selectedId === correctOpt.id) {
        correctCount += 1;
        status = 'CORRECT';
      } else {
        incorrectCount += 1;
        status = 'INCORRECT';
      }

      // Subject breakdown
      if (!subjectStats.has(snap.sectionName)) {
        subjectStats.set(snap.sectionName, {
          subjectName: snap.sectionName,
          total: 0,
          correct: 0,
          incorrect: 0,
          unattempted: 0,
        });
      }
      const sEntry = subjectStats.get(snap.sectionName);
      sEntry.total += 1;
      if (status === 'CORRECT') sEntry.correct += 1;
      else if (status === 'INCORRECT') sEntry.incorrect += 1;
      else sEntry.unattempted += 1;

      // Topic breakdown
      const topicKey = `${q.subject.name}::${q.topic.name}`;
      if (!topicStats.has(topicKey)) {
        topicStats.set(topicKey, {
          topicId: q.topicId,
          topicName: q.topic.name,
          subjectName: snap.sectionName,
          total: 0,
          attempted: 0,
          correct: 0,
          incorrect: 0,
          unattempted: 0,
        });
      }
      const tEntry = topicStats.get(topicKey);
      tEntry.total += 1;
      if (status === 'CORRECT') {
        tEntry.attempted += 1;
        tEntry.correct += 1;
      } else if (status === 'INCORRECT') {
        tEntry.attempted += 1;
        tEntry.incorrect += 1;
      } else {
        tEntry.unattempted += 1;
      }
    }

    const subjectBreakdown = Array.from(subjectStats.values()).map((s) => ({
      ...s,
      percentage: s.total ? Number(((s.correct / s.total) * 100).toFixed(1)) : 0,
    }));

    const topicBreakdown = Array.from(topicStats.values())
      .map((t) => ({
        ...t,
        accuracy: t.total ? Number(((t.correct / t.total) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.incorrect - a.incorrect || a.accuracy - b.accuracy);

    const sortedSubjects = [...subjectBreakdown].sort((a, b) => b.percentage - a.percentage);
    const strongestSubject = sortedSubjects[0]?.subjectName || null;
    const weakestSubject = sortedSubjects[sortedSubjects.length - 1]?.subjectName || null;

    const score = correctCount; // 1 mark each, no negative marking
    const maxScore = attempt.totalQuestions;
    const percentage = maxScore ? Number(((score / maxScore) * 100).toFixed(2)) : 0;
    const timeTakenSeconds = Math.min(
      attempt.durationMinutes * 60,
      Math.max(1, Math.floor((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000))
    );

    const specialMessage = score < LOW_SCORE_THRESHOLD ? LOW_SCORE_MESSAGE : null;

    const createdResult = await tx.examResult.create({
      data: {
        attemptId,
        userId,
        totalQuestions: attempt.totalQuestions,
        correctCount,
        incorrectCount,
        unattemptedCount,
        score,
        maxScore,
        percentage,
        timeTakenSeconds,
        strongestSubject,
        weakestSubject,
        subjectBreakdown,
        topicBreakdown,
        specialMessage,
      },
    });

    return { attempt, result: createdResult, alreadySubmitted: false };
  });

  // Trigger AI performance analysis asynchronously after transaction commits
  if (result.result) {
    await generatePerformanceAnalysis(attemptId).catch((err) => {
      console.error('[AI ANALYSIS ERROR]', err.message);
    });
  }

  return result;
}

/**
 * Get complete exam result and AI analysis for owning candidate (or admin).
 */
async function getAttemptResult(attemptId, requestingUser) {
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      user: { select: { id: true, fullName: true, username: true } },
      result: true,
      performanceAnalysis: true,
    },
  });

  if (!attempt) throw new AppError('Examination attempt not found.', 404);
  if (attempt.userId !== requestingUser.id && requestingUser.role !== 'ADMIN') {
    throw new AppError('You are not authorized to view this result.', 403);
  }
  if (!attempt.result) {
    throw new AppError('Result is not available yet. Submit the examination first.', 400);
  }

  let analysis = attempt.performanceAnalysis;
  if (!analysis) {
    analysis = await generatePerformanceAnalysis(attemptId);
  }

  return {
    attemptId: attempt.id,
    candidateName: attempt.user.fullName,
    paperType: attempt.paperType,
    languageOne: attempt.languageOne,
    languageTwo: attempt.languageTwo,
    paperIISubjectGroup: attempt.paperIISubjectGroup,
    status: attempt.status,
    submittedAt: attempt.submittedAt,
    result: attempt.result,
    analysis,
  };
}

/**
 * Read-only complete question review after submission.
 */
async function getAttemptReview(attemptId, requestingUser) {
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      user: { select: { fullName: true } },
      questions: {
        orderBy: { questionNumber: 'asc' },
        include: {
          question: {
            include: {
              subject: { select: { name: true, code: true } },
              topic: { select: { id: true, name: true } },
              options: true,
              pyqReference: { select: { year: true, session: true, testedConcept: true, isVerified: true } },
            },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt) throw new AppError('Examination attempt not found.', 404);
  if (attempt.userId !== requestingUser.id && requestingUser.role !== 'ADMIN') {
    throw new AppError('You are not authorized to review this examination.', 403);
  }
  if (!attempt.isLocked) {
    throw new AppError('Review is available only after submitting the examination.', 403);
  }

  const answerMap = new Map(attempt.answers.map((a) => [a.questionId, a]));

  const items = attempt.questions.map((snap) => {
    const q = snap.question;
    const ans = answerMap.get(q.id);
    const optById = new Map(q.options.map((o) => [o.id, o]));
    const order = Array.isArray(snap.optionOrderJson) ? snap.optionOrderJson : [];

    const options = order
      .map((entry) => {
        const found = optById.get(entry.optionId);
        return found
          ? {
              id: found.id,
              label: entry.displayLabel,
              text: found.text,
              isCorrect: found.isCorrect,
            }
          : null;
      })
      .filter(Boolean);

    const correctOpt = options.find((o) => o.isCorrect);
    const selectedOpt = options.find((o) => o.id === ans?.selectedOptionId) || null;

    let status = 'UNATTEMPTED';
    if (selectedOpt) {
      status = selectedOpt.isCorrect ? 'CORRECT' : 'INCORRECT';
    }

    return {
      questionNumber: snap.questionNumber,
      questionId: q.id,
      questionCode: q.questionCode,
      sectionName: snap.sectionName,
      subjectName: q.subject.name,
      topicName: q.topic.name,
      difficulty: q.difficulty,
      language: q.language,
      statement: q.statement,
      explanation: q.explanation,
      options,
      selectedOptionId: selectedOpt?.id || null,
      selectedLabel: selectedOpt?.label || null,
      correctOptionId: correctOpt?.id || null,
      correctLabel: correctOpt?.label || null,
      status,
      pyqReference: q.pyqReference
        ? {
            year: q.pyqReference.isVerified ? q.pyqReference.year : null,
            session: q.pyqReference.session,
            testedConcept: q.pyqReference.testedConcept,
            isVerified: q.pyqReference.isVerified,
          }
        : null,
    };
  });

  return {
    attemptId: attempt.id,
    candidateName: attempt.user.fullName,
    paperType: attempt.paperType,
    submittedAt: attempt.submittedAt,
    items,
  };
}

/**
 * List candidate's own in-progress attempt(s) so refresh/return resumes cleanly.
 */
async function getActiveAttempt(userId) {
  const active = await prisma.examAttempt.findFirst({
    where: { userId, status: 'IN_PROGRESS', isLocked: false },
    orderBy: { startedAt: 'desc' },
    select: {
      id: true,
      paperType: true,
      languageOne: true,
      languageTwo: true,
      startedAt: true,
      expiresAt: true,
      totalQuestions: true,
    },
  });
  if (!active) return null;
  if (new Date() >= active.expiresAt) {
    await finalizeAttempt(active.id, userId, true);
    return null;
  }
  return active;
}

module.exports = {
  startExamAttempt,
  getLiveAttempt,
  saveAnswerState,
  finalizeAttempt,
  getAttemptResult,
  getAttemptReview,
  getActiveAttempt,
};
