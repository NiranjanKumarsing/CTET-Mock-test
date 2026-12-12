import React, { useEffect, useState } from 'react';
import {
  Target,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
  ArrowLeft,
  Clock,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { api } from '../api/client';

export default function PracticePage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  // Setup state
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [starting, setStarting] = useState(false);

  // Active quiz state
  const [session, setSession] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Result state
  const [result, setResult] = useState(null);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/analytics/practice/recommendations');
      setData(res);
      if (res.subjects?.length && !selectedSubjectId) {
        setSelectedSubjectId(res.subjects[0].id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  const currentSubject = data?.subjects?.find((s) => s.id === selectedSubjectId);

  const startSession = async (payload) => {
    setError('');
    setStarting(true);
    try {
      const res = await api.post('/analytics/practice/start', {
        count: questionCount,
        ...payload,
      });
      setSession(res);
      setCurrentIdx(0);
      setAnswers({});
      setResult(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setStarting(false);
    }
  };

  const handleSelectOption = (questionId, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmitSession = async () => {
    if (!session) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/analytics/practice/submit', {
        mode: session.mode,
        label: session.label,
        topicId: session.topicId,
        questionIds: session.questions.map((q) => q.id),
        answers,
      });
      setResult(res);
      setSession(null);
      loadRecommendations();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-canvas">
        <Navbar />
        <div className="py-24">
          <LoadingSpinner label="Loading personalized practice recommendations..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Active Quiz Player */}
        {session && (
          <div className="space-y-6">
            <div className="card-surface p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-electric-600">
                  {session.mode.replace('_', ' ')}
                </p>
                <h1 className="font-display text-xl font-bold text-navy-900">{session.label}</h1>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  Question {currentIdx + 1} of {session.questions.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSession(null)}
                  className="btn-secondary !py-1.5 !px-3 text-xs"
                >
                  Exit
                </button>
              </div>
            </div>

            {(() => {
              const q = session.questions[currentIdx];
              const selected = answers[q.id];
              return (
                <div className="card-surface p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      {q.subjectName}
                    </span>
                    <span className="rounded-full bg-electric-50 px-2.5 py-0.5 text-[11px] font-semibold text-electric-700">
                      {q.topicName}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {q.difficulty}
                    </span>
                  </div>

                  <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed mb-6">
                    Q{q.number}. {q.statement}
                  </p>

                  <div className="space-y-3">
                    {q.options.map((opt) => {
                      const isSelected = selected === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectOption(q.id, opt.id)}
                          className={`w-full text-left rounded-xl border p-4 transition-all flex items-start gap-3 ${
                            isSelected
                              ? 'border-electric-500 bg-electric-50/70 ring-2 ring-electric-500/20'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                              isSelected
                                ? 'bg-electric-600 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {opt.label}
                          </span>
                          <span className="text-sm text-slate-800 pt-0.5">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      className="btn-secondary"
                    >
                      Previous
                    </button>

                    <div className="flex flex-wrap gap-1.5">
                      {session.questions.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setCurrentIdx(idx)}
                          className={`h-8 w-8 rounded-lg text-xs font-bold transition ${
                            idx === currentIdx
                              ? 'bg-navy-900 text-white'
                              : answers[item.id]
                              ? 'bg-green-100 text-green-800 border border-green-300'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>

                    {currentIdx < session.questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setCurrentIdx((i) => i + 1)}
                        className="btn-primary"
                      >
                        Next
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleSubmitSession}
                        className="btn-accent"
                      >
                        {submitting ? 'Submitting...' : 'Submit Practice'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Practice Result Review */}
        {!session && result && (
          <div className="space-y-6">
            <div className="card-surface p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-electric-600">
                  Practice Completed
                </p>
                <h1 className="font-display text-2xl font-bold text-navy-900 mt-1">
                  {result.record.label}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Score: <span className="font-bold text-navy-900">{result.record.correctCount}</span> /{' '}
                  {result.record.totalQuestions} ({result.record.percentage}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="btn-primary"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Practice Hub
              </button>
            </div>

            <div className="space-y-4">
              {result.review.map((item, idx) => (
                <div key={item.questionId} className="card-surface p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <span className="text-slate-500">Q{idx + 1}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                        {item.subjectName}
                      </span>
                      <span className="rounded bg-electric-50 px-2 py-0.5 text-electric-700">
                        {item.topicName}
                      </span>
                    </div>
                    {item.status === 'CORRECT' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                        <XCircle className="h-3.5 w-3.5" /> {item.status}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-900">{item.statement}</p>
                  <p className="mt-2 text-xs text-green-700 font-semibold">
                    Correct Answer: {item.correctText}
                  </p>
                  {item.explanation && (
                    <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-800">Explanation: </span>
                      {item.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Practice Hub */}
        {!session && !result && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                  Personalized Practice Hub
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Target your weak CTET topics, retry incorrect answers, or drill by subject.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600">Questions:</label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
                >
                  {[5, 10, 15, 20].map((n) => (
                    <option key={n} value={n}>
                      {n} Qs
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Launch Modes */}
            <section className="grid gap-4 md:grid-cols-2">
              <div className="card-surface p-6 flex flex-col justify-between">
                <div>
                  <div className="h-10 w-10 rounded-xl bg-electric-50 text-electric-600 flex items-center justify-center mb-3">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    AI-Curated Weak Areas Quiz
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Mixed practice session drawn from approved syllabus-aligned CTET questions.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={starting}
                  onClick={() => startSession({ mode: 'MIXED' })}
                  className="btn-accent mt-5 w-full sm:w-auto"
                >
                  <Play className="h-4 w-4" /> Start Mixed Quiz
                </button>
              </div>

              <div className="card-surface p-6 flex flex-col justify-between">
                <div>
                  <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                    <RotateCcw className="h-5 w-5" />
                  </div>
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    Retry Previously Incorrect
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Re-attempt questions you answered incorrectly in previous submitted mock exams.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={starting}
                  onClick={() => startSession({ mode: 'INCORRECT_RETRY' })}
                  className="btn-primary mt-5 w-full sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4" /> Retry Mistakes
                </button>
              </div>
            </section>

            {/* Recommended Weak Topics from Latest Mock */}
            {data?.recommendedTopics?.length > 0 && (
              <section className="card-surface p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Target className="h-5 w-5 text-red-500" />
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    Recommended Focus Topics (From Latest Mock)
                  </h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {data.recommendedTopics.map((t) => (
                    <div
                      key={t.topicId || t.topicName}
                      className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-500">{t.subjectName}</p>
                        <p className="font-semibold text-navy-900 mt-0.5">{t.topicName}</p>
                        <p className="text-xs text-red-600 mt-1">
                          Accuracy: {t.accuracy}% ({t.incorrect} incorrect)
                        </p>
                      </div>
                      {t.topicId && (
                        <button
                          type="button"
                          disabled={starting}
                          onClick={() => startSession({ mode: 'TOPIC', topicId: t.topicId })}
                          className="btn-secondary !py-1.5 !px-3 text-xs mt-3"
                        >
                          Practice Topic
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Subject & Topic Drill */}
            <section className="card-surface p-6">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="h-5 w-5 text-electric-600" />
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Subject & Topic Drill
                </h2>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Select Subject
                  </label>
                  <select
                    value={selectedSubjectId}
                    onChange={(e) => {
                      setSelectedSubjectId(e.target.value);
                      setSelectedTopicId('');
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                  >
                    {data?.subjects?.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Select Topic (Optional)
                  </label>
                  <select
                    value={selectedTopicId}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="">All Topics in Subject</option>
                    {currentSubject?.topics?.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t._count?.questions || 0} Qs)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={starting || !selectedSubjectId}
                    onClick={() =>
                      selectedTopicId
                        ? startSession({ mode: 'TOPIC', topicId: selectedTopicId })
                        : startSession({ mode: 'SUBJECT', subjectId: selectedSubjectId })
                    }
                    className="btn-primary w-full"
                  >
                    <Play className="h-4 w-4" />
                    {starting ? 'Preparing...' : 'Start Drill'}
                  </button>
                </div>
              </div>
            </section>

            {/* Recent Practice History */}
            {data?.practiceHistory?.length > 0 && (
              <section className="card-surface p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="h-5 w-5 text-slate-500" />
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    Recent Practice Sessions
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="py-2.5 pr-4">Session</th>
                        <th className="py-2.5 pr-4">Mode</th>
                        <th className="py-2.5 pr-4">Score</th>
                        <th className="py-2.5">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.practiceHistory.map((h) => (
                        <tr key={h.id}>
                          <td className="py-3 pr-4 font-medium text-slate-900">{h.label}</td>
                          <td className="py-3 pr-4 text-xs text-slate-600">{h.mode}</td>
                          <td className="py-3 pr-4 font-semibold text-navy-900">
                            {h.correctCount}/{h.totalQuestions} ({h.percentage}%)
                          </td>
                          <td className="py-3 text-xs text-slate-500">
                            {new Date(h.completedAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
