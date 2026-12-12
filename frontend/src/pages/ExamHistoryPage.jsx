import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, FileSearch, Award, TrendingUp, PlayCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { ScoreTrendChart } from '../components/Charts';
import api from '../api/client';
import { formatTimeTaken } from '../constants/ctet';

export default function ExamHistoryPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/history')
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Loading your examination history..." />;

  const summary = data?.summary || {};
  const attempts = data?.attempts || [];
  const weakTopics = data?.weakTopics || [];

  return (
    <div className="min-h-screen bg-canvas pb-14">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
              My Performance & Exam History
            </h1>
            <p className="text-sm text-slate-600">
              Private longitudinal tracking of all your CTET mock test attempts.
            </p>
          </div>
          <Link to="/dashboard" className="btn-accent">
            <PlayCircle className="h-4 w-4" /> Take New Mock Exam
          </Link>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="card-surface p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">Total Attempts</div>
            <div className="mt-1 font-display text-3xl font-extrabold text-navy-900">
              {summary.totalAttempts || 0}
            </div>
          </div>
          <div className="card-surface p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">Best Score</div>
            <div className="mt-1 font-display text-3xl font-extrabold text-emerald-600">
              {summary.bestScore || 0}<span className="text-sm text-slate-400">/150</span>
            </div>
          </div>
          <div className="card-surface p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">Average Score</div>
            <div className="mt-1 font-display text-3xl font-extrabold text-electric-600">
              {summary.averageScore || 0}
            </div>
          </div>
          <div className="card-surface p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">Average Accuracy</div>
            <div className="mt-1 font-display text-3xl font-extrabold text-navy-900">
              {summary.averageAccuracy || 0}%
            </div>
          </div>
        </div>

        {/* Trend Chart */}
        <div className="card-surface mt-6 p-6">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-electric-600" />
            <h2 className="font-display text-lg font-bold text-navy-900">Score Progression Over Attempts</h2>
          </div>
          <ScoreTrendChart points={data?.scoreProgression || []} />
        </div>

        {/* Attempts Table */}
        <div className="card-surface mt-6 overflow-hidden">
          <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-4">
            <History className="h-5 w-5 text-navy-700" />
            <h2 className="font-display text-lg font-bold text-navy-900">Previous Examination Attempts</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-4 py-3">Paper</th>
                  <th className="px-4 py-3 text-center">Score</th>
                  <th className="px-4 py-3 text-center">%</th>
                  <th className="px-4 py-3 text-center text-emerald-700">Correct</th>
                  <th className="px-4 py-3 text-center text-red-700">Incorrect</th>
                  <th className="px-4 py-3 text-center">Time</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts.map((a) => (
                  <tr key={a.attemptId} className="hover:bg-slate-50">
                    <td className="px-6 py-3 text-xs text-slate-600">
                      {new Date(a.date).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-semibold text-navy-900">
                      {a.paperType === 'PAPER_I' ? 'Paper I' : 'Paper II'}
                    </td>
                    <td className="px-4 py-3 text-center font-mono font-bold text-navy-900">
                      {a.score}/{a.maxScore}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-xs font-bold text-electric-700">
                      {a.percentage}%
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-xs text-emerald-600">{a.correctCount}</td>
                    <td className="px-4 py-3 text-center font-mono text-xs text-red-600">{a.incorrectCount}</td>
                    <td className="px-4 py-3 text-center text-xs text-slate-600">
                      {formatTimeTaken(a.timeTakenSeconds)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <Link
                          to={`/result/${a.attemptId}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                        >
                          <Award className="h-3.5 w-3.5" /> Result
                        </Link>
                        <Link
                          to={`/review/${a.attemptId}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <FileSearch className="h-3.5 w-3.5" /> Review
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
                {attempts.length === 0 && (
                  <tr>
                    <td colSpan="8" className="px-6 py-10 text-center text-sm text-slate-500">
                      You have not completed any mock examinations yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Weak Topics Improvement Tracker */}
        {weakTopics.length > 0 && (
          <div className="card-surface mt-6 p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">Recurring Weak Topics Tracker</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {weakTopics.slice(0, 6).map((t) => (
                <div key={t.topicName} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-bold text-navy-900">{t.topicName}</div>
                  <div className="text-xs text-slate-500">{t.subjectName}</div>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Avg Acc: {t.avgAccuracy}%</span>
                    <span
                      className={`font-bold ${
                        t.improvement >= 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {t.improvement >= 0 ? '+' : ''}{t.improvement}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
