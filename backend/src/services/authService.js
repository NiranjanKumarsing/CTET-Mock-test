const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const config = require('../config/env');
const { AppError } = require('../middleware/errorHandler');

const INVALID_CREDENTIAL_MSG = 'Invalid credentials. Please check your name and password.';

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      username: user.username,
      role: user.role,
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

async function login({ username, password }) {
  const normalized = String(username || '').trim();
  if (!normalized || !password) {
    throw new AppError(INVALID_CREDENTIAL_MSG, 401);
  }

  // Allow login by username OR fullName (case-insensitive)
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { username: { equals: normalized, mode: 'insensitive' } },
        { fullName: { equals: normalized, mode: 'insensitive' } },
      ],
    },
  });

  if (!user) {
    const appeal = await prisma.accountAppeal.findFirst({
      where: {
        OR: [
          { username: { equals: normalized, mode: 'insensitive' } },
          { fullName: { equals: normalized, mode: 'insensitive' } },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });
    if (appeal?.status === 'PENDING') {
      throw new AppError('Your account appeal is pending admin approval. Please wait for review.', 403);
    }
    if (appeal?.status === 'REJECTED') {
      throw new AppError(
        appeal.reviewNote
          ? `Your account appeal was rejected: ${appeal.reviewNote}`
          : 'Your account appeal was rejected by the administrator.',
        403
      );
    }
    throw new AppError(INVALID_CREDENTIAL_MSG, 401);
  }

  if (!user.isActive) {
    throw new AppError(INVALID_CREDENTIAL_MSG, 401);
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError(INVALID_CREDENTIAL_MSG, 401);
  }

  const token = signToken(user);

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    },
  };
}

async function register({ username, fullName, email, phone, targetPaper, reason, password }) {
  const cleanUsername = String(username || '').trim().toLowerCase();
  const cleanName = String(fullName || username || '').trim();
  const cleanEmail = email ? email.trim().toLowerCase() : null;

  if (cleanUsername.length < 3) {
    throw new AppError('Username must be at least 3 characters.', 400);
  }
  if (!password || password.length < 6) {
    throw new AppError('Password must be at least 6 characters.', 400);
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { username: cleanUsername },
        ...(cleanEmail ? [{ email: cleanEmail }] : []),
      ],
    },
  });

  if (existingUser) {
    throw new AppError('An account with this username or email already exists.', 409);
  }

  const existingAppeal = await prisma.accountAppeal.findFirst({
    where: {
      status: 'PENDING',
      OR: [
        { username: cleanUsername },
        ...(cleanEmail ? [{ email: cleanEmail }] : []),
      ],
    },
  });

  if (existingAppeal) {
    throw new AppError('An account appeal for this username or email is already pending admin review.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const appeal = await prisma.accountAppeal.create({
    data: {
      username: cleanUsername,
      fullName: cleanName,
      email: cleanEmail,
      phone: phone ? String(phone).trim() : null,
      targetPaper: targetPaper ? String(targetPaper).trim() : null,
      reason: reason ? String(reason).trim() : null,
      passwordHash,
      status: 'PENDING',
    },
    select: {
      id: true,
      username: true,
      fullName: true,
      email: true,
      phone: true,
      targetPaper: true,
      reason: true,
      status: true,
      createdAt: true,
    },
  });

  return {
    pendingApproval: true,
    message: 'Your account appeal has been submitted! An administrator will review your details and admit or reject your request.',
    appeal,
  };
}

module.exports = {
  login,
  register,
  INVALID_CREDENTIAL_MSG,
};
