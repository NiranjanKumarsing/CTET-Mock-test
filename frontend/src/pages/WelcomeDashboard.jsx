import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  PlayCircle,
  BookOpen,
  Award,
  TrendingUp,
  Clock,
  Target,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

export default function WelcomeDashboard() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [activeAttempt, setActiveAttempt] = useState(null);
  const [historySummary, setHistorySummary] = useState(null);

  useEffect(() => {
    api.get('/exams/active').then((res) => setActiveAttempt(res.active)).catch(() => {});
    api.get('/analytics/history').then((res) => setHistorySummary(res.summary)).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Welcome Hero */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 p-6 sm:p-8 text-white shadow-card mb-8"
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="inline-block rounded-full bg-electric-500/20 border border-electric-400/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-electric-300 mb-3">
                Candidate Portal
              </span>
              <h1 className="font-display text-2xl sm:text-4xl font-bold">
                Welcome, {user?.fullName}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                Ready to take an authentic 150-question, 150-minute CTET Computer-Based Test?
                Select your paper below to begin.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              {activeAttempt && (
                <button
                  onClick={() => navigate(`/exam/${activeAttempt.id}`)}
                  className="btn-accent"
                >
                  <Clock className="h-4 w-4" />
                  Resume Live Exam
                </button>
              )}
              <Link to="/papers" className="btn-secondary !bg-white !text-navy-900 !border-white hover:!bg-electric-50">
                <PlayCircle className="h-4 w-4 text-electric-600" />
                Start New Mock Test
              </Link>
            </div>
          </div>
        </motion.section>

        {/* Quick Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wide">Attempts</span>
              <BookOpen className="h-4 w-4 text-electric-500" />
            </div>
            <p className="font-display text-2xl font-bold text-navy-900">
              {historySummary?.totalAttempts ?? 0}
            </p>
          </div>
          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wide">Best Score</span>
              <Award className="h-4 w-4 text-green-600" />
            </div>
            <p className="font-display text-2xl font-bold text-navy-900">
              {historySummary?.bestScore ?? 0}
              <span className="text-sm font-normal text-slate-400"> / 150</span>
            </p>
          </div>
          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wide">Avg Score</span>
              <TrendingUp className="h-4 w-4 text-electric-600" />
            </div>
            <p className="font-display text-2xl font-bold text-navy-900">
              {historySummary?.averageScore ?? 0}
            </p>
          </div>
          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wide">Avg Accuracy</span>
              <Target className="h-4 w-4 text-purple-600" />
            </div>
            <p className="font-display text-2xl font-bold text-navy-900">
              {historySummary?.averageAccuracy ?? 0}%
            </p>
          </div>
        </section>

        {/* Action Cards */}
        <section className="grid gap-5 md:grid-cols-3">
          <Link to="/papers" className="card-surface p-6 group hover:border-electric-400 transition-all">
            <div className="h-11 w-11 rounded-xl bg-navy-900 text-electric-400 flex items-center justify-center mb-4">
              <PlayCircle className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-navy-900 group-hover:text-electric-600 transition">
              Select CTET Paper
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Choose Paper I (Classes I–V) or Paper II (Classes VI–VIII) with official language pairs.
            </p>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-electric-600">
              Proceed <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>

          <Link to="/history" className="card-surface p-6 group hover:border-electric-400 transition-all">
            <div className="h-11 w-11 rounded-xl bg-electric-50 text-electric-600 flex items-center justify-center mb-4">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-navy-900 group-hover:text-electric-600 transition">
              My Performance & History
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Review past attempts, score progression charts, topic accuracy trends, and solutions.
            </p>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-electric-600">
              View History <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>

          <Link to={isAdmin ? '/admin' : '/practice'} className="card-surface p-6 group hover:border-electric-400 transition-all">
            <div className="h-11 w-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              {isAdmin ? <ShieldCheck className="h-6 w-6" /> : <Target className="h-6 w-6" />}
            </div>
            <h2 className="font-display text-lg font-bold text-navy-900 group-hover:text-electric-600 transition">
              {isAdmin ? 'Admin Control Center' : 'Personalized Practice'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {isAdmin
                ? 'Manage candidates, PYQ trends, question bank approvals, and AI question generation.'
                : 'Drill weak topics, retry previously incorrect questions, and track mastery.'}
            </p>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-electric-600">
              {isAdmin ? 'Open Admin' : 'Start Practice'} <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        </section>
      </main>
    </div>
  );
}
