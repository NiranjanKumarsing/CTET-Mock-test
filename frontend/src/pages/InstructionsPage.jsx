import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Clock, FileText, Award, ShieldAlert, ArrowLeft, Play, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useExamSetup } from '../context/ExamSetupContext';
import { api } from '../api/client';

export default function InstructionsPage() {
  const { setup } = useExamSetup();
  const navigate = useNavigate();
  const [accepted, setAccepted] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  if (!setup.paperType) return <Navigate to="/papers" replace />;
  if (setup.languages.length !== 2) return <Navigate to="/languages" replace />;
  if (setup.paperType === 'PAPER_II' && !setup.paperIISubjectGroup) {
    return <Navigate to="/paper-ii-subject" replace />;
  }

  const handleStart = async () => {
    if (!accepted) return;
    setError('');
    setStarting(true);
    try {
      const res = await api.post('/exams/start', {
        paperType: setup.paperType,
        languageOne: setup.languages[0],
        languageTwo: setup.languages[1],
        paperIISubjectGroup: setup.paperType === 'PAPER_II' ? setup.paperIISubjectGroup : null,
        instructionsAccepted: true,
      });
      navigate(`/exam/${res.attemptId}`, { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to start examination. Please try again.');
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="card-surface overflow-hidden">
          <div className="bg-navy-900 px-6 py-6 text-white">
            <p className="text-xs font-bold uppercase tracking-widest text-electric-400">
              General Examination Instructions
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold">
              {setup.paperType === 'PAPER_I' ? 'CTET Paper I (Classes I–V)' : 'CTET Paper II (Classes VI–VIII)'}
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Language I: <strong className="text-white">{setup.languages[0]}</strong> • Language II:{' '}
              <strong className="text-white">{setup.languages[1]}</strong>
              {setup.paperType === 'PAPER_II' && (
                <>
                  {' '}• Discipline:{' '}
                  <strong className="text-white">
                    {setup.paperIISubjectGroup === 'MATH_SCIENCE'
                      ? 'Mathematics and Science'
                      : 'Social Studies / Social Science'}
                  </strong>
                </>
              )}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Summary chips */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center">
                <Clock className="h-5 w-5 text-electric-600 mx-auto mb-1" />
                <div className="font-display text-xl font-bold text-navy-900">150 Min</div>
                <div className="text-[11px] text-slate-500">Total Duration</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center">
                <FileText className="h-5 w-5 text-electric-600 mx-auto mb-1" />
                <div className="font-display text-xl font-bold text-navy-900">150</div>
                <div className="text-[11px] text-slate-500">Total Questions</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center">
                <Award className="h-5 w-5 text-green-600 mx-auto mb-1" />
                <div className="font-display text-xl font-bold text-navy-900">150</div>
                <div className="text-[11px] text-slate-500">Maximum Marks</div>
              </div>
            </div>

            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              <h2 className="font-display text-base font-bold text-navy-900">
                Please read the following instructions carefully:
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Total examination duration is <strong>150 minutes</strong> controlled by the server clock.</li>
                <li>There are <strong>150 compulsory questions</strong> carrying <strong>1 mark each</strong> (Maximum marks: 150).</li>
                <li><strong>There is NO negative marking</strong> for incorrect answers.</li>
                <li>Each question contains four options (A, B, C, D); only one option can be selected.</li>
                <li>You can change your selected answers at any time before submission.</li>
                <li>You can navigate freely between questions and mark questions for review.</li>
                <li>Answers are saved automatically to the server. Refreshing the page will <strong>not</strong> reset the timer.</li>
                <li>The examination will <strong>automatically submit</strong> when the timer reaches 00:00.</li>
                <li>You may submit the examination early using the Submit Examination button.</li>
              </ul>
            </div>

            {/* Color Legend preview */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-3">
                Question Palette Status Legend
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-medium text-slate-700">
                <div className="flex items-center gap-2"><span className="h-5 w-5 rounded bg-slate-300 border border-slate-400" /> Not Visited</div>
                <div className="flex items-center gap-2"><span className="h-5 w-5 rounded bg-white border border-slate-400" /> Visited, Not Answered</div>
                <div className="flex items-center gap-2"><span className="h-5 w-5 rounded bg-green-600" /> Answered</div>
                <div className="flex items-center gap-2"><span className="h-5 w-5 rounded bg-purple-600" /> Marked for Review</div>
                <div className="flex items-center gap-2">
                  <span className="relative h-5 w-5 rounded bg-purple-600">
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-green-400 border border-white" />
                  </span>
                  Answered &amp; Marked for Review
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <label className="flex items-start gap-3 rounded-xl border-2 border-slate-200 bg-white p-4 cursor-pointer hover:border-electric-400 transition">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-electric-600 rounded"
              />
              <span className="text-sm font-semibold text-navy-900">
                I have read and understood all the instructions.
              </span>
            </label>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => navigate(setup.paperType === 'PAPER_II' ? '/paper-ii-subject' : '/languages')}
                className="btn-secondary"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <button
                type="button"
                disabled={!accepted || starting}
                onClick={handleStart}
                className="btn-accent px-8 py-3 text-sm"
              >
                <Play className="h-4 w-4" />
                {starting ? 'Preparing Examination...' : 'Start Examination'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
