const { z } = require('zod');
const authService = require('../services/authService');

const loginSchema = z.object({
  username: z.string().min(1, 'Name / username is required'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  username: z.string().min(3).max(40),
  fullName: z.string().min(2).max(80),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().max(30).optional().or(z.literal('')),
  targetPaper: z.string().max(40).optional().or(z.literal('')),
  reason: z.string().max(500).optional().or(z.literal('')),
  password: z.string().min(6).max(100),
});

async function login(req, res, next) {
  try {
    const parsed = loginSchema.parse(req.body);
    const result = await authService.login(parsed);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

async function register(req, res, next) {
  try {
    const parsed = registerSchema.parse(req.body);
    const result = await authService.register(parsed);
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

async function me(req, res) {
  return res.json({ user: req.user });
}

async function logout(_req, res) {
  return res.json({ message: 'Logged out successfully.' });
}

module.exports = { login, register, me, logout };
