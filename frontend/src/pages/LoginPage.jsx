import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, User, ArrowRight, AlertCircle, ShieldCheck, UserPlus, LogIn, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [targetPaper, setTargetPaper] = useState('Paper I');
  const [reason, setReason] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [appealSuccess, setAppealSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setAppealSuccess('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(username, password);
        navigate('/dashboard', { replace: true });
      } else {
        const res = await register({
          username,
          fullName,
          email,
          phone,
          targetPaper,
          reason,
          password,
        });
        setAppealSuccess(
          res.message ||
            'Your account appeal has been submitted! Please wait for the admin to admit your account.'
        );
        setUsername('');
        setFullName('');
        setEmail('');
        setPhone('');
        setReason('');
        setPassword('');
      }
    } catch (err) {
      if (mode === 'login') {
        setError(err.message || 'Invalid credentials. Please check your name and password.');
      } else {
        setError(err.message || 'Unable to submit account appeal.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 text-white relative overflow-hidden flex flex-col justify-center items-center px-4 py-10">
      {/* Subtle futuristic grid & electric-blue radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.12) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[720px] rounded-full bg-electric-500/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center">
        {/* PRIMARY BRANDING HEADING */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center mb-8 sm:mb-10"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-electric-400/30 bg-electric-500/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-electric-300 mb-5">
            <ShieldCheck className="h-3.5 w-3.5" />
            Official Computer-Based Test Simulation
          </div>
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight">
            CTET AI Mock Test by{' '}
            <span className="text-electric-400 drop-shadow-[0_0_20px_rgba(56,189,248,0.45)]">
              Niranjan
            </span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            Authentic 150-minute CBT examination portal with AI-powered PYQ question generation,
            automated evaluation, and topic-wise error diagnostics.
          </p>
        </motion.div>

        {/* LOGIN CARD */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="w-full max-w-md rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden"
        >
          <div className="flex border-b border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setAppealSuccess('');
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition ${
                  mode === 'login'
                    ? 'bg-white text-navy-900 border-b-2 border-electric-500'
                    : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                <LogIn className="h-4 w-4" />
                Candidate Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setAppealSuccess('');
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition ${
                  mode === 'register'
                    ? 'bg-white text-navy-900 border-b-2 border-electric-500'
                    : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                <UserPlus className="h-4 w-4" />
                Make an Appeal
              </button>
            </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
            {appealSuccess && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-green-600" />
                <span>{appealSuccess}</span>
              </div>
            )}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="username" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                {mode === 'login' ? 'Candidate Name / Username' : 'Username'}
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={mode === 'login' ? 'Enter your name or username' : 'Choose a username'}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-electric-500 focus:bg-white focus:ring-2 focus:ring-electric-500/20"
                />
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-electric-500 focus:bg-white focus:ring-2 focus:ring-electric-500/20"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="candidate@example.com"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-electric-500 focus:bg-white focus:ring-2 focus:ring-electric-500/20"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-electric-500 focus:bg-white focus:ring-2 focus:ring-electric-500/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="targetPaper" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                      Target CTET Paper
                    </label>
                    <select
                      id="targetPaper"
                      value={targetPaper}
                      onChange={(e) => setTargetPaper(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-electric-500 focus:bg-white focus:ring-2 focus:ring-electric-500/20"
                    >
                      <option value="Paper I">Paper I (Classes I–V)</option>
                      <option value="Paper II">Paper II (Classes VI–VIII)</option>
                      <option value="Both Papers">Both Paper I &amp; II</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="reason" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                    Appeal Note / Purpose
                  </label>
                  <textarea
                    id="reason"
                    required
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Briefly introduce yourself and why you are requesting access"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-electric-500 focus:bg-white focus:ring-2 focus:ring-electric-500/20"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-electric-500 focus:bg-white focus:ring-2 focus:ring-electric-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 text-sm mt-2"
            >
              {submitting
                ? mode === 'login'
                  ? 'Authenticating...'
                  : 'Submitting Appeal...'
                : mode === 'login'
                ? 'Login to Examination Portal'
                : 'Make an Appeal for Account'}
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="pt-3 border-t border-slate-100 text-center text-[11px] text-slate-500">
              Secure backend-verified session • Multi-candidate isolated attempts
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
