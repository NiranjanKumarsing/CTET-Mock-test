import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Languages, ArrowRight, ArrowLeft, Check, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useExamSetup } from '../context/ExamSetupContext';
import { OFFICIAL_CTET_LANGUAGES } from '../constants/ctet';

export default function LanguageSelectionPage() {
  const { setup, toggleLanguage } = useExamSetup();
  const navigate = useNavigate();
  const [warning, setWarning] = useState('');

  if (!setup.paperType) {
    return <Navigate to="/papers" replace />;
  }

  const handleToggle = (lang) => {
    setWarning('');
    const selected = setup.languages;
    if (!selected.includes(lang) && selected.length >= 2) {
      setWarning('You can select exactly two languages. Deselect one first to switch.');
      return;
    }
    toggleLanguage(lang);
  };

  const handleContinue = () => {
    if (setup.languages.length !== 2) {
      setWarning('Please select exactly two distinct languages to continue.');
      return;
    }
    if (setup.paperType === 'PAPER_II') {
      navigate('/paper-ii-subject');
    } else {
      navigate('/instructions');
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-electric-600">
            Step 2 of {setup.paperType === 'PAPER_II' ? '4' : '3'}
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-navy-900">
            Select Exactly Two Languages
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Choose Language I and Language II from the 28 official CTET options. Duplicate selections are prevented.
          </p>
        </div>

        {/* Selected summary bar */}
        <div className="card-surface p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Languages className="h-5 w-5 text-electric-600" />
            <div className="flex flex-wrap gap-2">
              <span className={`rounded-lg px-3 py-1.5 text-xs font-bold ${setup.languages[0] ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-400'}`}>
                Language I: {setup.languages[0] || 'Not Selected'}
              </span>
              <span className={`rounded-lg px-3 py-1.5 text-xs font-bold ${setup.languages[1] ? 'bg-electric-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                Language II: {setup.languages[1] || 'Not Selected'}
              </span>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {setup.languages.length} / 2 Selected
          </span>
        </div>

        {warning && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {warning}
          </div>
        )}

        <div className="card-surface p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {OFFICIAL_CTET_LANGUAGES.map((lang, idx) => {
              const pos = setup.languages.indexOf(lang);
              const isSelected = pos !== -1;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => handleToggle(lang)}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left text-sm font-semibold transition-all ${
                    pos === 0
                      ? 'border-navy-900 bg-navy-900 text-white shadow-md'
                      : pos === 1
                      ? 'border-electric-500 bg-electric-500 text-white shadow-md'
                      : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-electric-400 hover:bg-electric-50'
                  }`}
                >
                  <span>
                    <span className={`mr-1.5 text-[11px] font-mono ${isSelected ? 'opacity-80' : 'text-slate-400'}`}>
                      {idx + 1}.
                    </span>
                    {lang}
                  </span>
                  {isSelected && (
                    <span className="flex items-center gap-1 text-[10px] font-bold uppercase bg-white/20 px-1.5 py-0.5 rounded">
                      <Check className="h-3 w-3" />L{pos + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <button type="button" onClick={() => navigate('/papers')} className="btn-secondary">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            type="button"
            disabled={setup.languages.length !== 2}
            onClick={handleContinue}
            className="btn-primary px-8"
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
