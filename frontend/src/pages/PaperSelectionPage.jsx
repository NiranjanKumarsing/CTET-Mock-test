import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, BookOpenCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useExamSetup } from '../context/ExamSetupContext';
import { PAPER_I_STRUCTURE, PAPER_II_STRUCTURE } from '../constants/ctet';

export default function PaperSelectionPage() {
  const { setup, selectPaper } = useExamSetup();
  const navigate = useNavigate();

  const handleContinue = () => {
    if (!setup.paperType) return;
    navigate('/languages');
  };

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-electric-600">
            Step 1 of {setup.paperType === 'PAPER_II' ? '4' : '3'}
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-navy-900">
            Select Your Examination Paper
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Choose the CTET paper you wish to appear for in this mock examination.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Paper I */}
          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            onClick={() => selectPaper('PAPER_I')}
            className={`card-surface text-left p-7 transition-all relative ${
              setup.paperType === 'PAPER_I'
                ? 'border-2 border-electric-500 ring-4 ring-electric-500/15'
                : 'hover:border-slate-300'
            }`}
          >
            {setup.paperType === 'PAPER_I' && (
              <CheckCircle2 className="h-6 w-6 text-electric-500 absolute top-5 right-5" />
            )}
            <div className="h-12 w-12 rounded-2xl bg-navy-900 text-electric-400 flex items-center justify-center mb-5">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-navy-900">CTET Paper I</h2>
            <p className="text-sm font-semibold text-electric-600 mt-1">
              Classes I to V — Primary Stage.
            </p>
            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              {PAPER_I_STRUCTURE.map((s) => (
                <div key={s.subject} className="flex justify-between">
                  <span>{s.subject}</span>
                  <span className="font-bold text-navy-900">{s.questions} Qs</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-navy-900 text-sm">
                <span>Total</span>
                <span>150 Questions / 150 Marks</span>
              </div>
            </div>
          </motion.button>

          {/* Paper II */}
          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            onClick={() => selectPaper('PAPER_II')}
            className={`card-surface text-left p-7 transition-all relative ${
              setup.paperType === 'PAPER_II'
                ? 'border-2 border-electric-500 ring-4 ring-electric-500/15'
                : 'hover:border-slate-300'
            }`}
          >
            {setup.paperType === 'PAPER_II' && (
              <CheckCircle2 className="h-6 w-6 text-electric-500 absolute top-5 right-5" />
            )}
            <div className="h-12 w-12 rounded-2xl bg-electric-500 text-white flex items-center justify-center mb-5">
              <BookOpenCheck className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-navy-900">CTET Paper II</h2>
            <p className="text-sm font-semibold text-electric-600 mt-1">
              Classes VI to VIII — Elementary Stage.
            </p>
            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              {PAPER_II_STRUCTURE.map((s) => (
                <div key={s.subject} className="flex justify-between gap-2">
                  <span>{s.subject}</span>
                  <span className="font-bold text-navy-900 shrink-0">{s.questions} Qs</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-navy-900 text-sm">
                <span>Total</span>
                <span>150 Questions / 150 Marks</span>
              </div>
            </div>
          </motion.button>
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            disabled={!setup.paperType}
            onClick={handleContinue}
            className="btn-primary px-8 py-3.5 text-sm"
          >
            Continue to Language Selection
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
