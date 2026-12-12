const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const questionBankService = require('../services/questionBankService');
const analyticsService = require('../services/analyticsService');
const aiService = require('../services/aiService');
const { AppError } = require('../middleware/errorHandler');

async function getOverview(_req, res, next) {
  try {
    const [
      totalCandidates,
      activeCandidates,
      totalAttempts,
      submittedAttempts,
      bankSummary,
      pyqAnalytics,
      settings,
      recentAttempts,
      generationLogs,
      pendingAppeals,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'CANDIDATE' } }),
      prisma.user.count({ where: { role: 'CANDIDATE', isActive: true } }),
      prisma.examAttempt.count(),
      prisma.examAttempt.count({ where: { isLocked: true } }),
      questionBankService.getBankSummary(),
      analyticsService.getPYQAnalytics(),
      prisma.examSetting.findUnique({ where: { id: 'default' } }),
      prisma.examAttempt.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { fullName: true, username: true } },
          result: { select: { score: true, maxScore: true, percentage: true } },
        },
      }),
      prisma.questionGenerationLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.accountAppeal.count({ where: { status: 'PENDING' } }),
    ]);

    return res.json({
      stats: {
        totalCandidates,
        activeCandidates,
        totalAttempts,
        submittedAttempts,
        bankSummary,
        pendingAppeals,
      },
      pyqAnalytics,
      settings,
      recentAttempts,
      generationLogs,
    });
  } catch (err) {
    return next(err);
  }
}

async function listCandidates(_req, res, next) {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { examAttempts: true, examResults: true } },
        examResults: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { score: true, percentage: true, createdAt: true },
        },
      },
    });
    return res.json({ candidates: users });
  } catch (err) {
    return next(err);
  }
}

async function createCandidate(req, res, next) {
  try {
    const { username, fullName, email, password, role = 'CANDIDATE' } = req.body;
    if (!username || !fullName || !password) {
      throw new AppError('Username, full name, and password are required.', 400);
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const created = await prisma.user.create({
      data: {
        username: username.trim().toLowerCase(),
        fullName: fullName.trim(),
        email: email ? email.trim().toLowerCase() : null,
        passwordHash,
        role: role === 'ADMIN' ? 'ADMIN' : 'CANDIDATE',
        isActive: true,
      },
      select: { id: true, username: true, fullName: true, email: true, role: true, isActive: true, createdAt: true },
    });
    return res.status(201).json({ candidate: created });
  } catch (err) {
    return next(err);
  }
}

async function toggleCandidateStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    const updated = await prisma.user.update({
      where: { id },
      data: { isActive: Boolean(isActive) },
      select: { id: true, username: true, fullName: true, isActive: true },
    });
    return res.json({ candidate: updated });
  } catch (err) {
    return next(err);
  }
}

async function listQuestions(req, res, next) {
  try {
    const data = await questionBankService.listQuestions(req.query);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

async function createQuestion(req, res, next) {
  try {
    const q = await questionBankService.createQuestion(req.body);
    return res.status(201).json({ question: q });
  } catch (err) {
    return next(err);
  }
}

async function updateQuestion(req, res, next) {
  try {
    const q = await questionBankService.updateQuestion(req.params.id, req.body);
    return res.json({ question: q });
  } catch (err) {
    return next(err);
  }
}

async function deleteQuestion(req, res, next) {
  try {
    const data = await questionBankService.deleteQuestion(req.params.id);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

async function listSubjectsAndTopics(_req, res, next) {
  try {
    const subjects = await prisma.subject.findMany({
      orderBy: { displayOrder: 'asc' },
      include: {
        topics: {
          orderBy: { name: 'asc' },
          include: { _count: { select: { questions: true } } },
        },
        _count: { select: { questions: true } },
      },
    });
    return res.json({ subjects });
  } catch (err) {
    return next(err);
  }
}

async function createTopic(req, res, next) {
  try {
    const { subjectId, name, description, syllabusRef } = req.body;
    if (!subjectId || !name) throw new AppError('Subject and topic name are required.', 400);
    const topic = await prisma.topic.create({
      data: { subjectId, name: name.trim(), description, syllabusRef },
    });
    return res.status(201).json({ topic });
  } catch (err) {
    return next(err);
  }
}

async function generateAIQuestions(req, res, next) {
  try {
    const { subjectId, topicId, difficulty, language, count, paperType } = req.body;
    if (!subjectId || !topicId) throw new AppError('Subject and topic are required.', 400);
    const result = await aiService.generateQuestionsPipeline({
      subjectId,
      topicId,
      difficulty: difficulty || 'MODERATE',
      language: language || 'English',
      count: Math.min(Math.max(Number(count) || 5, 1), 15),
      paperType: paperType || null,
      requestedById: req.user.id,
    });
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

async function listGenerationLogs(_req, res, next) {
  try {
    const logs = await prisma.questionGenerationLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return res.json({ logs });
  } catch (err) {
    return next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const { durationMinutes, easyPercentage, moderatePercentage, difficultPercentage, aiProvider, autoApproveAI } =
      req.body;
    const sum = Number(easyPercentage) + Number(moderatePercentage) + Number(difficultPercentage);
    if (sum !== 100) {
      throw new AppError('Difficulty distribution percentages must sum to exactly 100%.', 400);
    }
    const settings = await prisma.examSetting.upsert({
      where: { id: 'default' },
      create: {
        id: 'default',
        durationMinutes: Number(durationMinutes) || 150,
        easyPercentage: Number(easyPercentage),
        moderatePercentage: Number(moderatePercentage),
        difficultPercentage: Number(difficultPercentage),
        aiProvider: aiProvider || 'gemini',
        autoApproveAI: Boolean(autoApproveAI),
      },
      update: {
        durationMinutes: Number(durationMinutes) || 150,
        easyPercentage: Number(easyPercentage),
        moderatePercentage: Number(moderatePercentage),
        difficultPercentage: Number(difficultPercentage),
        aiProvider: aiProvider || 'gemini',
        autoApproveAI: Boolean(autoApproveAI),
      },
    });
    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
}

async function uploadPYQDocument(req, res, next) {
  try {
    if (!req.file) throw new AppError('No document uploaded.', 400);
    const doc = await prisma.pYQDocument.create({
      data: {
        title: req.body.title || req.file.originalname,
        fileName: req.file.originalname,
        filePath: req.file.path,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        paperType: req.body.paperType || null,
        year: req.body.year ? Number(req.body.year) : null,
        notes: req.body.notes || null,
        uploadedById: req.user.id,
      },
    });
    return res.status(201).json({ document: doc });
  } catch (err) {
    return next(err);
  }
}

async function listPYQDocuments(_req, res, next) {
  try {
    const documents = await prisma.pYQDocument.findMany({ orderBy: { createdAt: 'desc' } });
    return res.json({ documents });
  } catch (err) {
    return next(err);
  }
}

async function listAppeals(_req, res, next) {
  try {
    const appeals = await prisma.accountAppeal.findMany({
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        phone: true,
        targetPaper: true,
        reason: true,
        status: true,
        reviewNote: true,
        reviewedAt: true,
        createdAt: true,
      },
    });
    return res.json({ appeals });
  } catch (err) {
    return next(err);
  }
}

async function admitAppeal(req, res, next) {
  try {
    const { id } = req.params;
    const { reviewNote } = req.body || {};

    const result = await prisma.$transaction(async (tx) => {
      const appeal = await tx.accountAppeal.findUnique({ where: { id } });
      if (!appeal) throw new AppError('Account appeal not found.', 404);
      if (appeal.status !== 'PENDING') {
        throw new AppError(`This appeal has already been ${appeal.status.toLowerCase()}.`, 400);
      }

      const conflict = await tx.user.findFirst({
        where: {
          OR: [
            { username: appeal.username },
            ...(appeal.email ? [{ email: appeal.email }] : []),
          ],
        },
      });
      if (conflict) {
        throw new AppError('A user with this username or email already exists.', 409);
      }

      const user = await tx.user.create({
        data: {
          username: appeal.username,
          fullName: appeal.fullName,
          email: appeal.email,
          passwordHash: appeal.passwordHash,
          role: 'CANDIDATE',
          isActive: true,
        },
        select: {
          id: true,
          username: true,
          fullName: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });

      const updatedAppeal = await tx.accountAppeal.update({
        where: { id },
        data: {
          status: 'APPROVED',
          reviewNote: reviewNote || null,
          reviewedAt: new Date(),
        },
        select: {
          id: true,
          username: true,
          fullName: true,
          status: true,
          reviewedAt: true,
        },
      });

      return { user, appeal: updatedAppeal };
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

async function rejectAppeal(req, res, next) {
  try {
    const { id } = req.params;
    const { reviewNote } = req.body || {};

    const appeal = await prisma.accountAppeal.findUnique({ where: { id } });
    if (!appeal) throw new AppError('Account appeal not found.', 404);
    if (appeal.status !== 'PENDING') {
      throw new AppError(`This appeal has already been ${appeal.status.toLowerCase()}.`, 400);
    }

    const updated = await prisma.accountAppeal.update({
      where: { id },
      data: {
        status: 'REJECTED',
        reviewNote: reviewNote ? String(reviewNote).trim() : null,
        reviewedAt: new Date(),
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        status: true,
        reviewNote: true,
        reviewedAt: true,
      },
    });

    return res.json({ appeal: updated });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getOverview,
  listCandidates,
  createCandidate,
  toggleCandidateStatus,
  listAppeals,
  admitAppeal,
  rejectAppeal,
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  listSubjectsAndTopics,
  createTopic,
  generateAIQuestions,
  listGenerationLogs,
  updateSettings,
  uploadPYQDocument,
  listPYQDocuments,
};
