import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  Sparkles,
  FileSearch,
  BarChart3,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { DonutChart, HorizontalBarChart } from '../components/Charts';
import api from '../api/client';
import { formatTimeTaken } from '../constants/ctet';

export default function ResultPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/exams/${attemptId}/result`)
      .then((res) => setData(res))
      .catch((err) => setError(err.message || 'Could not load result.'))
      .finally(() => setLoading(false));
  }, [attemptId]);

  if (loading) return <LoadingSpinner fullScreen label="Calculating result & AI analysis..." />;
  if (error || !data) {
    return (
      <div className="min-h-screen bg-canvas">
        <Navbar />
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <AlertTriangle className="mx-auto h-12 w-12 text-red-500" />
          <h1 className="mt-3 font-display text-xl font-bold text-navy-900">Result Unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link to="/dashboard" className="btn-primary mt-6">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const { result, analysis, candidateName, paperType, submittedAt } = data;
  const isLowScore = result.score < 50;

  const subjectBars = (result.subjectBreakdown || []).map((s) => ({
    label: s.subjectName,
    value: s.correct,
    max: s.total,
    displayValue: `${s.correct}/${s.total} (${s.percentage}%)`,
    color: s.percentage >= 60 ? 'bg-emerald-500' : s.percentage >= 40 ? 'bg-amber-500' : 'bg-red-500',
  }));

  const topicBreakdown = result.topicBreakdown || [];

  return (
    <div className="min-h-screen bg-canvas pb-14">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* SPECIAL SCORE-BASED MESSAGE (ONLY BELOW 50) */}
        {isLowScore && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 animate-score-flash rounded-2xl border-2 border-red-400 bg-red-600 px-6 py-5 text-center text-white shadow-xl"
          >
            <div className="text-xs font-bold uppercase tracking-widest text-red-100">
              Performance Alert
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold sm:text-4xl">
              Teacher nahi student banna chahiye!
            </div>
          </motion.div>
        )}

        {/* Header Score Card */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-3xl bg-navy-900 p-7 text-white shadow-xl sm:p-9"
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-500/20 px-3 py-1 text-xs font-semibold text-electric-300">
                <Award className="h-3.5 w-3.5" />
                {paperType === 'PAPER_I' ? 'CTET Paper I Result' : 'CTET Paper II Result'}
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold">{candidateName}</h1>
              <p className="mt-1 text-sm text-slate-300">
                Submitted on {new Date(submittedAt).toLocaleString()} • Time Taken: {formatTimeTaken(result.timeTakenSeconds)}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to={`/review/${attemptId}`} className="btn-accent">
                  <FileSearch className="h-4 w-4" />
                  Review All 150 Questions
                </Link>
                <Link
                  to={`/analytics/${attemptId}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <BarChart3 className="h-4 w-4" />
                  Full Analytics
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-6 rounded-2xl border border-white/15 bg-white/5 px-6 py-5 backdrop-blur">
              <div className="text-center">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">Final Score</div>
                <div className="font-display text-4xl font-extrabold text-electric-300 sm:text-5xl">
                  {result.score}
                  <span className="text-xl text-slate-400">/{result.maxScore}</span>
                </div>
                <div className="mt-1 text-sm font-bold text-white">{result.percentage}%</div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Key Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="card-surface p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Correct
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-emerald-600">
              {result.correctCount}
            </div>
          </div>
          <div className="card-surface p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-red-700">
              <XCircle className="h-4 w-4" /> Incorrect
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-red-600">
              {result.incorrectCount}
            </div>
          </div>
          <div className="card-surface p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-600">
              <MinusCircle className="h-4 w-4" /> Unattempted
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-slate-700">
              {result.unattemptedCount}
            </div>
          </div>
          <div className="card-surface p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-navy-700">
              <Clock className="h-4 w-4" /> Time Taken
            </div>
            <div className="mt-2 font-display text-xl font-extrabold text-navy-900 sm:text-2xl">
              {formatTimeTaken(result.timeTakenSeconds)}
            </div>
          </div>
        </div>

        {/* Visual Charts Row */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="card-surface p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">Response Breakdown</h2>
            <div className="mt-5">
              <DonutChart
                correct={result.correctCount}
                incorrect={result.incorrectCount}
                unattempted={result.unattemptedCount}
              />
            </div>
            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-emerald-700">
                  <TrendingUp className="h-4 w-4" /> Strongest Subject
                </span>
                <span className="font-bold text-navy-900">{result.strongestSubject || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium text-red-600">
                  <TrendingDown className="h-4 w-4" /> Weakest Subject
                </span>
                <span className="font-bold text-navy-900">{result.weakestSubject || '—'}</span>
              </div>
            </div>
          </div>

          <div className="card-surface p-6 lg:col-span-2">
            <h2 className="font-display text-lg font-bold text-navy-900">Subject-Wise Scores</h2>
            <div className="mt-5">
              <HorizontalBarChart items={subjectBars} />
            </div>
          </div>
        </div>

        {/* AI Performance Analysis */}
        {analysis && (
          <section className="mt-6 rounded-2xl border border-electric-200 bg-gradient-to-br from-white to-electric-50/40 p-6 shadow-card sm:p-7">
            <div className="flex items-center gap-2 text-electric-700">
              <Sparkles className="h-5 w-5" />
              <h2 className="font-display text-xl font-bold text-navy-900">AI Performance Analysis</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{analysis.summary}</p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-bold text-red-700">Key Weak Areas & Conceptual Gaps</h3>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                  {(analysis.recurringMistakes || []).map((m, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-bold text-navy-900">Recommended Study Plan</h3>
                <div className="mt-2.5 space-y-2 text-xs text-slate-700">
                  {(analysis.studyPlan || []).slice(0, 4).map((p, i) => (
                    <div key={i} className="rounded-lg bg-slate-50 px-3 py-2">
                      <span className="font-bold text-electric-700">{p.day}:</span>{' '}
                      <span className="font-semibold text-navy-900">{p.focus}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Topic-Wise Error Analysis Table */}
        <section className="card-surface mt-6 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-bold text-navy-900">Topic-Wise Error Analysis</h2>
              <p className="text-xs text-slate-500">Click any topic to jump directly to its questions in Review mode.</p>
            </div>
            <BookOpen className="h-5 w-5 text-electric-600" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-6 py-3">Topic</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3 text-center">Attempted</th>
                  <th className="px-4 py-3 text-center text-emerald-700">Correct</th>
                  <th className="px-4 py-3 text-center text-red-700">Incorrect</th>
                  <th className="px-4 py-3 text-center">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topicBreakdown.map((t, idx) => (
                  <tr
                    key={`${t.topicName}-${idx}`}
                    onClick={() =>
                      navigate(`/review/${attemptId}?topic=${encodeURIComponent(t.topicName)}&status=INCORRECT`)
                    }
                    className="cursor-pointer transition hover:bg-electric-50/50"
                  >
                    <td className="px-6 py-3 font-semibold text-navy-900">{t.topicName}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{t.subjectName}</td>
                    <td className="px-4 py-3 text-center font-mono text-xs">{t.attempted}/{t.total}</td>
                    <td className="px-4 py-3 text-center font-mono text-xs font-bold text-emerald-600">{t.correct}</td>
                    <td className="px-4 py-3 text-center font-mono text-xs font-bold text-red-600">{t.incorrect}</td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          t.accuracy >= 70
                            ? 'bg-emerald-50 text-emerald-700'
                            : t.accuracy >= 45
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {t.accuracy}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
