import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, MinusCircle, Filter, BookOpen } from 'lucide-react';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../api/client';

export default function ReviewPage() {
  const { attemptId } = useParams();
  const [searchParams] = useSearchParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [topicFilter, setTopicFilter] = useState(searchParams.get('topic') || 'ALL');

  useEffect(() => {
    api
      .get(`/exams/${attemptId}/review`)
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, [attemptId]);

  const items = data?.items || [];

  const subjects = useMemo(
    () => Array.from(new Set(items.map((i) => i.sectionName))),
    [items]
  );

  const topics = useMemo(
    () => Array.from(new Set(items.map((i) => i.topicName))).sort(),
    [items]
  );

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (subjectFilter !== 'ALL' && item.sectionName !== subjectFilter) return false;
      if (topicFilter !== 'ALL' && item.topicName !== topicFilter) return false;
      return true;
    });
  }, [items, statusFilter, subjectFilter, topicFilter]);

  if (loading) return <LoadingSpinner fullScreen label="Loading complete question review..." />;

  return (
    <div className="min-h-screen bg-canvas pb-14">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to={`/result/${attemptId}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric-700 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Result
            </Link>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Complete Question Review (Read-Only)
            </h1>
            <p className="text-xs text-slate-500">
              Showing {filtered.length} of {items.length} questions
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="card-surface mb-6 flex flex-wrap items-center gap-3 p-4">
          <Filter className="h-4 w-4 text-slate-500" />
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'INCORRECT', 'CORRECT', 'UNATTEMPTED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  statusFilter === st
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-electric-500"
          >
            <option value="ALL">All Subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-electric-500"
          >
            <option value="ALL">All Topics</option>
            {topics.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Question Cards */}
        <div className="space-y-5">
          {filtered.map((q) => {
            const borderColor =
              q.status === 'CORRECT'
                ? 'border-l-emerald-500'
                : q.status === 'INCORRECT'
                ? 'border-l-red-500'
                : 'border-l-slate-400';

            return (
              <div
                key={q.questionId}
                className={`card-surface border-l-4 p-5 sm:p-6 ${borderColor}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-navy-900 px-2 py-0.5 font-mono font-bold text-white">
                      Q{q.questionNumber}
                    </span>
                    <span className="font-semibold text-electric-700">{q.sectionName}</span>
                    <span className="text-slate-400">•</span>
                    <span className="font-medium text-slate-600">{q.topicName}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                      {q.difficulty}
                    </span>
                  </div>

                  {q.status === 'CORRECT' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                    </span>
                  )}
                  {q.status === 'INCORRECT' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 font-bold text-red-700">
                      <XCircle className="h-3.5 w-3.5" /> Incorrect
                    </span>
                  )}
                  {q.status === 'UNATTEMPTED' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-slate-600">
                      <MinusCircle className="h-3.5 w-3.5" /> Unattempted
                    </span>
                  )}
                </div>

                <p className="mt-3 text-sm font-semibold leading-relaxed text-slate-900 sm:text-base">
                  {q.statement}
                </p>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const isSelected = opt.id === q.selectedOptionId;
                    const isCorrect = opt.isCorrect;

                    let style = 'border-slate-200 bg-white text-slate-700';
                    if (isCorrect) style = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold';
                    else if (isSelected && !isCorrect) style = 'border-red-400 bg-red-50 text-red-900';

                    return (
                      <div key={opt.id} className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs sm:text-sm ${style}`}>
                        <span className="font-mono font-bold">{opt.label}.</span>
                        <span className="flex-1">{opt.text}</span>
                        {isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                        {isSelected && !isCorrect && <XCircle className="h-4 w-4 shrink-0 text-red-600" />}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 rounded-xl border border-electric-100 bg-electric-50/50 p-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  <div className="flex items-center gap-1.5 font-bold text-navy-900">
                    <BookOpen className="h-4 w-4 text-electric-600" />
                    Explanation
                  </div>
                  <p className="mt-1">{q.explanation}</p>
                  {q.pyqReference && (
                    <div className="mt-2 text-[11px] font-medium text-slate-500">
                      Concept Reference: {q.pyqReference.testedConcept}
                      {q.pyqReference.isVerified && q.pyqReference.year
                        ? ` (Verified PYQ ${q.pyqReference.year})`
                        : ''}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="card-surface p-10 text-center text-sm text-slate-500">
              No questions match your current filters.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
