import React from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { FlaskConical, Landmark, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useExamSetup } from '../context/ExamSetupContext';

export default function PaperIISubjectPage() {
  const { setup, selectPaperIISubject } = useExamSetup();
  const navigate = useNavigate();

  if (setup.paperType !== 'PAPER_II') {
    return <Navigate to={setup.paperType === 'PAPER_I' ? '/instructions' : '/papers'} replace />;
  }
  if (setup.languages.length !== 2) {
    return <Navigate to="/languages" replace />;
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-electric-600">
            Step 3 of 4 — Paper II Only
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-navy-900">
            Select Paper II Subject Discipline
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Section IV carries 60 questions (60 marks) from your chosen discipline.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <button
            type="button"
            onClick={() => selectPaperIISubject('MATH_SCIENCE')}
            className={`card-surface text-left p-7 relative transition-all ${
              setup.paperIISubjectGroup === 'MATH_SCIENCE'
                ? 'border-2 border-electric-500 ring-4 ring-electric-500/15'
                : 'hover:border-slate-300'
            }`}
          >
            {setup.paperIISubjectGroup === 'MATH_SCIENCE' && (
              <CheckCircle2 className="h-6 w-6 text-electric-500 absolute top-5 right-5" />
            )}
            <div className="h-12 w-12 rounded-2xl bg-navy-900 text-electric-400 flex items-center justify-center mb-4">
              <FlaskConical className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-navy-900">
              Mathematics and Science
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              60 questions covering Upper Primary Algebra, Geometry, Number System, Physics, Chemistry, Biology, and Pedagogy.
            </p>
          </button>

          <button
            type="button"
            onClick={() => selectPaperIISubject('SOCIAL_STUDIES')}
            className={`card-surface text-left p-7 relative transition-all ${
              setup.paperIISubjectGroup === 'SOCIAL_STUDIES'
                ? 'border-2 border-electric-500 ring-4 ring-electric-500/15'
                : 'hover:border-slate-300'
            }`}
          >
            {setup.paperIISubjectGroup === 'SOCIAL_STUDIES' && (
              <CheckCircle2 className="h-6 w-6 text-electric-500 absolute top-5 right-5" />
            )}
            <div className="h-12 w-12 rounded-2xl bg-electric-500 text-white flex items-center justify-center mb-4">
              <Landmark className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-navy-900">
              Social Studies / Social Science
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              60 questions covering History, Geography, Social & Political Life, and Pedagogical Issues.
            </p>
          </button>
        </div>

        <div className="mt-10 flex items-center justify-between">
          <button type="button" onClick={() => navigate('/languages')} className="btn-secondary">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            type="button"
            disabled={!setup.paperIISubjectGroup}
            onClick={() => navigate('/instructions')}
            className="btn-primary px-8"
          >
            Continue to Instructions
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
