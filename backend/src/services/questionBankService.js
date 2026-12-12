const prisma = require('../config/prisma');
const { AppError } = require('../middleware/errorHandler');

async function listQuestions({
  subjectId,
  topicId,
  difficulty,
  language,
  validationStatus,
  paperType,
  search,
  page = 1,
  limit = 20,
}) {
  const where = {};
  if (subjectId) where.subjectId = subjectId;
  if (topicId) where.topicId = topicId;
  if (difficulty) where.difficulty = difficulty;
  if (language) where.language = language;
  if (validationStatus) where.validationStatus = validationStatus;
  if (paperType) where.paperType = paperType;
  if (search) {
    where.OR = [
      { statement: { contains: search, mode: 'insensitive' } },
      { questionCode: { contains: search, mode: 'insensitive' } },
      { subtopic: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const take = Math.min(Number(limit), 100);

  const [items, total] = await Promise.all([
    prisma.question.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        subject: { select: { id: true, code: true, name: true } },
        topic: { select: { id: true, name: true } },
        options: { orderBy: { label: 'asc' } },
        pyqReference: { select: { id: true, year: true, session: true, testedConcept: true, isVerified: true } },
      },
    }),
    prisma.question.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: Number(page),
      limit: take,
      total,
      totalPages: Math.ceil(total / take),
    },
  };
}

async function createQuestion(data) {
  if (!Array.isArray(data.options) || data.options.length !== 4) {
    throw new AppError('Every question must have exactly four options.', 400);
  }
  const correctCount = data.options.filter((o) => o.isCorrect === true).length;
  if (correctCount !== 1) {
    throw new AppError('Every question must have exactly one correct answer.', 400);
  }

  const subject = await prisma.subject.findUnique({ where: { id: data.subjectId } });
  if (!subject) throw new AppError('Subject not found.', 404);

  const code = `Q-${subject.code}-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;

  return prisma.question.create({
    data: {
      questionCode: code,
      subjectId: data.subjectId,
      topicId: data.topicId,
      subtopic: data.subtopic || null,
      paperType: data.paperType || null,
      difficulty: data.difficulty || 'MODERATE',
      language: data.language || 'English',
      statement: data.statement,
      explanation: data.explanation,
      syllabusMapping: data.syllabusMapping || `${subject.name}`,
      testingObjective: data.testingObjective || null,
      isAIGenerated: false,
      validationStatus: data.validationStatus || 'APPROVED',
      options: {
        create: data.options.map((opt, idx) => ({
          label: ['A', 'B', 'C', 'D'][idx],
          text: opt.text,
          isCorrect: Boolean(opt.isCorrect),
        })),
      },
    },
    include: { options: true, subject: true, topic: true },
  });
}

async function updateQuestion(id, data) {
  const existing = await prisma.question.findUnique({ where: { id }, include: { options: true } });
  if (!existing) throw new AppError('Question not found.', 404);

  if (data.options) {
    if (data.options.length !== 4) throw new AppError('Exactly four options are required.', 400);
    if (data.options.filter((o) => o.isCorrect).length !== 1) {
      throw new AppError('Exactly one option must be marked correct.', 400);
    }
  }

  return prisma.$transaction(async (tx) => {
    if (data.options) {
      await tx.questionOption.deleteMany({ where: { questionId: id } });
      await tx.questionOption.createMany({
        data: data.options.map((opt, idx) => ({
          questionId: id,
          label: ['A', 'B', 'C', 'D'][idx],
          text: opt.text,
          isCorrect: Boolean(opt.isCorrect),
        })),
      });
    }

    return tx.question.update({
      where: { id },
      data: {
        ...(data.statement !== undefined ? { statement: data.statement } : {}),
        ...(data.explanation !== undefined ? { explanation: data.explanation } : {}),
        ...(data.difficulty !== undefined ? { difficulty: data.difficulty } : {}),
        ...(data.language !== undefined ? { language: data.language } : {}),
        ...(data.subtopic !== undefined ? { subtopic: data.subtopic } : {}),
        ...(data.syllabusMapping !== undefined ? { syllabusMapping: data.syllabusMapping } : {}),
        ...(data.validationStatus !== undefined ? { validationStatus: data.validationStatus } : {}),
        ...(data.validationNotes !== undefined ? { validationNotes: data.validationNotes } : {}),
      },
      include: { options: { orderBy: { label: 'asc' } }, subject: true, topic: true },
    });
  });
}

async function deleteQuestion(id) {
  await prisma.question.delete({ where: { id } });
  return { deleted: true };
}

async function getBankSummary() {
  const [total, approved, pending, rejected, aiCount, bySubject] = await Promise.all([
    prisma.question.count(),
    prisma.question.count({ where: { validationStatus: 'APPROVED' } }),
    prisma.question.count({ where: { validationStatus: 'PENDING' } }),
    prisma.question.count({ where: { validationStatus: 'REJECTED' } }),
    prisma.question.count({ where: { isAIGenerated: true } }),
    prisma.subject.findMany({
      orderBy: { displayOrder: 'asc' },
      include: {
        _count: { select: { questions: true, topics: true } },
      },
    }),
  ]);

  return {
    total,
    approved,
    pending,
    rejected,
    aiCount,
    subjects: bySubject.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      questionCount: s._count.questions,
      topicCount: s._count.topics,
    })),
  };
}

module.exports = {
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getBankSummary,
};
