import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Sparkles, ArrowLeft, BookOpenCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { HorizontalBarChart } from '../components/Charts';
import api from '../api/client';

export default function AnalyticsPage() {
  const { attemptId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/exams/${attemptId}/result`)
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, [attemptId]);

  if (loading) return <LoadingSpinner fullScreen label="Loading deep analytics..." />;
  if (!data) return null;

  const { result, analysis } = data;
  const topicBars = (result.topicBreakdown || []).slice(0, 12).map((t) => ({
    label: `${t.topicName} (${t.subjectName})`,
    value: t.correct,
    max: t.total || 1,
    displayValue: `${t.accuracy}%`,
    color: t.accuracy >= 70 ? 'bg-emerald-500' : t.accuracy >= 45 ? 'bg-amber-500' : 'bg-red-500',
  }));

  return (
    <div className="min-h-screen bg-canvas pb-14">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to={`/result/${attemptId}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric-700 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Result Summary
            </Link>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Performance Analytics & Study Roadmap
            </h1>
          </div>
          <Link to="/practice" className="btn-accent">
            <BookOpenCheck className="h-4 w-4" />
            Practice Weak Topics
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-surface p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">Topic Accuracy Snapshot</h2>
            <div className="mt-4">
              <HorizontalBarChart items={topicBars} />
            </div>
          </div>

          <div className="space-y-6">
            <div className="card-surface p-6">
              <div className="flex items-center gap-2 text-electric-700">
                <Sparkles className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-navy-900">AI Subject Diagnostics</h2>
              </div>
              <div className="mt-4 space-y-3">
                {(analysis?.subjectAnalysis || []).map((sa, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-sm font-bold text-navy-900">{sa.subject}</div>
                    <p className="mt-1 text-xs text-slate-600">{sa.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-surface p-6">
              <h2 className="font-display text-lg font-bold text-navy-900">Priority Revision Checklist</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {(analysis?.revisionTopics || []).map((topic, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-electric-500" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Personalized 7-Day Plan */}
        {analysis?.studyPlan?.length > 0 && (
          <section className="card-surface mt-6 p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">Personalized Study Plan</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {analysis.studyPlan.map((step, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-electric-300">
                    {step.day}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-navy-900">{step.focus}</h3>
                  <ul className="mt-2 space-y-1 text-xs text-slate-600">
                    {(step.tasks || []).map((task, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-1.5">
                        <AlertCircle className="mt-0.5 h-3 w-3 shrink-0 text-electric-500" />
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
