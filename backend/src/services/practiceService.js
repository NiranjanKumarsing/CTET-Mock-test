const prisma = require('../config/prisma');
const { AppError } = require('../middleware/errorHandler');
const { shuffleArray } = require('../utils/shuffle');

async function getPracticeRecommendations(userId) {
  const latestResult = await prisma.examResult.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  const subjects = await prisma.subject.findMany({
    orderBy: { displayOrder: 'asc' },
    include: {
      topics: {
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { questions: true },
          },
        },
      },
    },
  });

  const history = await prisma.practiceAttempt.findMany({
    where: { userId },
    orderBy: { completedAt: 'desc' },
    take: 15,
    include: { topic: { select: { name: true } } },
  });

  let recommendedTopics = [];
  if (latestResult && Array.isArray(latestResult.topicBreakdown)) {
    recommendedTopics = latestResult.topicBreakdown
      .filter((t) => t.incorrect > 0 || t.accuracy < 65)
      .slice(0, 6);
  }

  return {
    recommendedTopics,
    subjects,
    practiceHistory: history,
    latestMockPercentage: latestResult?.percentage ?? null,
  };
}

async function startPracticeSession({ userId, mode, subjectId, topicId, count = 10 }) {
  const take = Math.min(Math.max(Number(count) || 10, 5), 30);
  let questions = [];
  let label = 'Mixed Practice Quiz';

  if (mode === 'INCORRECT_RETRY') {
    const incorrectAnswers = await prisma.candidateAnswer.findMany({
      where: {
        attempt: { userId, isLocked: true },
        selectedOptionId: { not: null },
      },
      include: {
        question: {
          include: { options: true, subject: true, topic: true },
        },
      },
      take: 100,
    });

    const wrongQuestionsMap = new Map();
    for (const ans of incorrectAnswers) {
      const correctOpt = ans.question.options.find((o) => o.isCorrect);
      if (correctOpt && ans.selectedOptionId !== correctOpt.id) {
        wrongQuestionsMap.set(ans.question.id, ans.question);
      }
    }
    questions = shuffleArray(Array.from(wrongQuestionsMap.values())).slice(0, take);
    label = 'Previously Incorrect Questions Retry';
    if (questions.length === 0) {
      throw new AppError('No previously incorrect questions found yet. Take a mock exam first!', 400);
    }
  } else if (mode === 'TOPIC' && topicId) {
    const topic = await prisma.topic.findUnique({ where: { id: topicId }, include: { subject: true } });
    if (!topic) throw new AppError('Topic not found.', 404);
    const pool = await prisma.question.findMany({
      where: { topicId, validationStatus: 'APPROVED' },
      include: { options: true, subject: true, topic: true },
    });
    questions = shuffleArray(pool).slice(0, take);
    label = `${topic.subject.name} — ${topic.name}`;
  } else if (mode === 'SUBJECT' && subjectId) {
    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) throw new AppError('Subject not found.', 404);
    const pool = await prisma.question.findMany({
      where: { subjectId, validationStatus: 'APPROVED' },
      include: { options: true, subject: true, topic: true },
    });
    questions = shuffleArray(pool).slice(0, take);
    label = `${subject.name} Drill`;
  } else {
    // AI-Curated Weak Areas Quiz: sample across ALL subjects & prioritize weak topics from latest mock
    const latestResult = await prisma.examResult.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    const weakTopicIds = Array.isArray(latestResult?.topicBreakdown)
      ? latestResult.topicBreakdown
          .filter((t) => t.topicId && (t.incorrect > 0 || t.accuracy < 65))
          .slice(0, 8)
          .map((t) => t.topicId)
      : [];

    const allSubjects = await prisma.subject.findMany({ select: { id: true } });
    const perSubjectTake = Math.max(2, Math.ceil(take / Math.max(1, allSubjects.length)));

    const weakPool = weakTopicIds.length
      ? await prisma.question.findMany({
          where: { validationStatus: 'APPROVED', topicId: { in: weakTopicIds } },
          include: { options: true, subject: true, topic: true },
          take: 60,
        })
      : [];

    const subjectPools = await Promise.all(
      allSubjects.map((s) =>
        prisma.question.findMany({
          where: { validationStatus: 'APPROVED', subjectId: s.id },
          include: { options: true, subject: true, topic: true },
          take: 30,
        })
      )
    );

    const pickedMap = new Map();
    for (const q of shuffleArray(weakPool).slice(0, Math.ceil(take / 2))) {
      pickedMap.set(q.id, q);
    }
    for (const sPool of subjectPools) {
      for (const q of shuffleArray(sPool).slice(0, perSubjectTake)) {
        if (pickedMap.size >= take) break;
        pickedMap.set(q.id, q);
      }
    }
    questions = shuffleArray(Array.from(pickedMap.values())).slice(0, take);
    label = 'AI-Curated Weak Areas Quiz';
  }

  if (questions.length === 0) {
    throw new AppError('Not enough approved questions available for this practice mode.', 404);
  }

  return {
    mode,
    label,
    topicId: topicId || null,
    questions: questions.map((q, idx) => ({
      number: idx + 1,
      id: q.id,
      subjectName: q.subject.name,
      topicName: q.topic.name,
      difficulty: q.difficulty,
      statement: q.statement,
      options: shuffleArray(q.options).map((o, i) => ({
        id: o.id,
        label: ['A', 'B', 'C', 'D'][i],
        text: o.text,
      })),
    })),
  };
}

async function submitPracticeSession({ userId, mode, label, topicId, questionIds, answers }) {
  const questions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    include: { options: true, subject: true, topic: true },
  });

  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const review = questions.map((q) => {
    const selectedId = answers?.[q.id] || null;
    const correctOpt = q.options.find((o) => o.isCorrect);
    let status = 'UNATTEMPTED';
    if (!selectedId) unattemptedCount += 1;
    else if (correctOpt && selectedId === correctOpt.id) {
      correctCount += 1;
      status = 'CORRECT';
    } else {
      incorrectCount += 1;
      status = 'INCORRECT';
    }

    return {
      questionId: q.id,
      statement: q.statement,
      subjectName: q.subject.name,
      topicName: q.topic.name,
      status,
      selectedOptionId: selectedId,
      correctOptionId: correctOpt?.id || null,
      correctText: correctOpt?.text || '',
      explanation: q.explanation,
    };
  });

  const totalQuestions = questions.length;
  const percentage = totalQuestions ? Number(((correctCount / totalQuestions) * 100).toFixed(1)) : 0;

  const record = await prisma.practiceAttempt.create({
    data: {
      userId,
      topicId: topicId || null,
      mode: mode || 'TOPIC',
      label: label || 'Practice Quiz',
      questionIds,
      answersJson: answers || {},
      totalQuestions,
      correctCount,
      incorrectCount,
      unattemptedCount,
      percentage,
    },
  });

  return { record, review };
}

module.exports = {
  getPracticeRecommendations,
  startPracticeSession,
  submitPracticeSession,
};
