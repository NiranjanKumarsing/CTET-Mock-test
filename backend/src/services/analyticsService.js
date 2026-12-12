const prisma = require('../config/prisma');

async function getUserExamHistory(userId) {
  const results = await prisma.examResult.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    include: {
      attempt: {
        select: {
          id: true,
          paperType: true,
          languageOne: true,
          languageTwo: true,
          paperIISubjectGroup: true,
          status: true,
          startedAt: true,
          submittedAt: true,
        },
      },
    },
  });

  // Compute progression and subject/topic trends
  const scoreProgression = results.map((r, idx) => ({
    attemptIndex: idx + 1,
    attemptId: r.attemptId,
    date: r.createdAt,
    paperType: r.attempt.paperType,
    score: r.score,
    maxScore: r.maxScore,
    percentage: r.percentage,
    correctCount: r.correctCount,
    incorrectCount: r.incorrectCount,
    unattemptedCount: r.unattemptedCount,
    timeTakenSeconds: r.timeTakenSeconds,
  }));

  const subjectTrendMap = new Map();
  const topicAggregateMap = new Map();

  for (const r of results) {
    const subjArr = Array.isArray(r.subjectBreakdown) ? r.subjectBreakdown : [];
    for (const s of subjArr) {
      if (!subjectTrendMap.has(s.subjectName)) {
        subjectTrendMap.set(s.subjectName, []);
      }
      subjectTrendMap.get(s.subjectName).push({
        date: r.createdAt,
        percentage: s.percentage,
        score: s.correct,
        total: s.total,
      });
    }

    const topicArr = Array.isArray(r.topicBreakdown) ? r.topicBreakdown : [];
    for (const t of topicArr) {
      if (!topicAggregateMap.has(t.topicName)) {
        topicAggregateMap.set(t.topicName, {
          topicId: t.topicId,
          topicName: t.topicName,
          subjectName: t.subjectName,
          attempts: 0,
          totalQuestions: 0,
          correct: 0,
          incorrect: 0,
          history: [],
        });
      }
      const agg = topicAggregateMap.get(t.topicName);
      agg.attempts += 1;
      agg.totalQuestions += t.total;
      agg.correct += t.correct;
      agg.incorrect += t.incorrect;
      agg.history.push({ date: r.createdAt, accuracy: t.accuracy });
    }
  }

  const weakTopics = Array.from(topicAggregateMap.values())
    .map((t) => ({
      ...t,
      avgAccuracy: t.totalQuestions ? Number(((t.correct / t.totalQuestions) * 100).toFixed(1)) : 0,
      improvement:
        t.history.length >= 2
          ? Number((t.history[t.history.length - 1].accuracy - t.history[0].accuracy).toFixed(1))
          : 0,
    }))
    .sort((a, b) => a.avgAccuracy - b.avgAccuracy)
    .slice(0, 10);

  return {
    attempts: [...scoreProgression].reverse(),
    scoreProgression,
    subjectTrends: Array.from(subjectTrendMap.entries()).map(([subjectName, points]) => ({
      subjectName,
      points,
    })),
    weakTopics,
    summary: {
      totalAttempts: results.length,
      bestScore: results.length ? Math.max(...results.map((r) => r.score)) : 0,
      averageScore: results.length
        ? Number((results.reduce((acc, r) => acc + r.score, 0) / results.length).toFixed(1))
        : 0,
      latestScore: results.length ? results[results.length - 1].score : 0,
      averageAccuracy: results.length
        ? Number((results.reduce((acc, r) => acc + r.percentage, 0) / results.length).toFixed(1))
        : 0,
    },
  };
}

async function getPYQAnalytics() {
  const [refs, questions, subjects] = await Promise.all([
    prisma.pYQReference.findMany({
      include: {
        subject: { select: { name: true, code: true } },
        topic: { select: { name: true } },
        _count: { select: { questions: true } },
      },
    }),
    prisma.question.findMany({
      where: { validationStatus: 'APPROVED' },
      select: {
        difficulty: true,
        subject: { select: { name: true } },
        topic: { select: { name: true } },
        pyqReference: { select: { year: true, isVerified: true } },
      },
    }),
    prisma.subject.findMany({
      orderBy: { displayOrder: 'asc' },
      select: { name: true, code: true },
    }),
  ]);

  const topicFreq = new Map();
  const conceptYears = new Map();
  const yearDifficulty = new Map();
  const subjectCounts = new Map();

  for (const r of refs) {
    const tName = r.topic?.name || 'General';
    topicFreq.set(tName, (topicFreq.get(tName) || 0) + 1);

    if (r.isVerified && r.year) {
      if (!conceptYears.has(r.testedConcept)) {
        conceptYears.set(r.testedConcept, { concept: r.testedConcept, subject: r.subject?.name, years: new Set() });
      }
      conceptYears.get(r.testedConcept).years.add(r.year);
    }
  }

  for (const q of questions) {
    const sName = q.subject.name;
    subjectCounts.set(sName, (subjectCounts.get(sName) || 0) + 1);

    const yr = q.pyqReference?.isVerified && q.pyqReference?.year ? String(q.pyqReference.year) : 'Syllabus-Bank';
    if (!yearDifficulty.has(yr)) {
      yearDifficulty.set(yr, { year: yr, EASY: 0, MODERATE: 0, DIFFICULT: 0 });
    }
    yearDifficulty.get(yr)[q.difficulty] += 1;
  }

  return {
    topTopics: Array.from(topicFreq.entries())
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12),
    repeatedConcepts: Array.from(conceptYears.values())
      .map((c) => ({ concept: c.concept, subject: c.subject, years: Array.from(c.years).sort() }))
      .filter((c) => c.years.length > 0)
      .sort((a, b) => b.years.length - a.years.length)
      .slice(0, 10),
    difficultyByYear: Array.from(yearDifficulty.values()).sort((a, b) => a.year.localeCompare(b.year)),
    subjectDistribution: subjects.map((s) => ({
      subject: s.name,
      count: subjectCounts.get(s.name) || 0,
    })),
    totalVerifiedReferences: refs.filter((r) => r.isVerified).length,
    totalReferences: refs.length,
  };
}

module.exports = {
  getUserExamHistory,
  getPYQAnalytics,
};
