import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  Send,
  Menu,
  X,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../api/client';
import { formatDuration } from '../constants/ctet';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';

function computeQuestionStats(list) {
  let answered = 0;
  let notAnswered = 0;
  let notVisited = 0;
  let markedForReview = 0;
  let answeredAndMarked = 0;

  for (const q of list) {
    if (q.selectedOptionId && q.isMarkedForReview) {
      answeredAndMarked += 1;
      answered += 1;
      markedForReview += 1;
    } else if (q.selectedOptionId) {
      answered += 1;
    } else if (q.isMarkedForReview) {
      markedForReview += 1;
      notAnswered += 1;
    } else if (q.isVisited) {
      notAnswered += 1;
    } else {
      notVisited += 1;
    }
  }

  return {
    total: list.length,
    answered,
    notAnswered,
    notVisited,
    markedForReview,
    answeredAndMarked,
  };
}

export default function LiveExamPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(9000);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveIndicator, setSaveIndicator] = useState('');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);

  const serverOffsetRef = useRef(0);
  const expiresAtMsRef = useRef(null);
  const autoSubmittedRef = useRef(false);

  const handleFinalize = useCallback(
    async (isAuto = false) => {
      if (autoSubmittedRef.current && isAuto) return;
      if (isAuto) autoSubmittedRef.current = true;
      setSubmitting(true);
      try {
        await api.post(`/exams/${attemptId}/submit`, { autoSubmit: isAuto });
        navigate(`/result/${attemptId}`, { replace: true });
      } catch (err) {
        setError(err.message || 'Submission failed.');
        setSubmitting(false);
      }
    },
    [attemptId, navigate]
  );

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get(`/exams/${attemptId}`)
      .then((data) => {
        if (!mounted) return;
        if (data.isLocked || data.autoSubmitted || data.status !== 'IN_PROGRESS') {
          navigate(`/result/${attemptId}`, { replace: true });
          return;
        }
        setExam(data);
        setQuestions(data.questions || []);
        const serverNowMs = new Date(data.serverNow).getTime();
        serverOffsetRef.current = serverNowMs - Date.now();
        expiresAtMsRef.current = new Date(data.expiresAt).getTime();
        setRemainingSeconds(data.remainingSeconds);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err.message || 'Unable to load examination.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [attemptId, navigate]);

  // Backend-anchored countdown ticker
  useEffect(() => {
    if (!exam || !expiresAtMsRef.current) return;
    const timer = setInterval(() => {
      const approxServerNow = Date.now() + serverOffsetRef.current;
      const secs = Math.max(0, Math.floor((expiresAtMsRef.current - approxServerNow) / 1000));
      setRemainingSeconds(secs);
      if (secs === 0 && !autoSubmittedRef.current) {
        clearInterval(timer);
        handleFinalize(true);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [exam, handleFinalize]);

  const persistState = useCallback(
    async (questionId, patch) => {
      setSaving(true);
      try {
        const res = await api.put(`/exams/${attemptId}/answer`, {
          questionId,
          ...patch,
        });
        if (typeof res.remainingSeconds === 'number') {
          setRemainingSeconds(res.remainingSeconds);
        }
        setSaveIndicator('Saved');
        setTimeout(() => setSaveIndicator(''), 1200);
      } catch (err) {
        if (err.status === 409) {
          navigate(`/result/${attemptId}`, { replace: true });
        }
      } finally {
        setSaving(false);
      }
    },
    [attemptId, navigate]
  );

  const navigateToQuestion = useCallback(
    (index) => {
      if (index < 0 || index >= questions.length) return;
      const target = questions[index];
      setCurrentIndex(index);
      setMobilePaletteOpen(false);
      if (!target.isVisited) {
        setQuestions((prev) =>
          prev.map((q, i) => (i === index ? { ...q, isVisited: true } : q))
        );
        persistState(target.questionId, { isVisited: true });
      }
    },
    [questions, persistState]
  );

  const currentQuestion = questions[currentIndex];
  const activeSectionName = currentQuestion?.sectionName || '';

  // Sections with answered counts for visible section tabs
  const sections = useMemo(() => {
    const map = new Map();
    questions.forEach((q, idx) => {
      if (!map.has(q.sectionName)) {
        map.set(q.sectionName, {
          name: q.sectionName,
          firstIndex: idx,
          total: 0,
          answered: 0,
        });
      }
      const entry = map.get(q.sectionName);
      entry.total += 1;
      if (q.selectedOptionId) entry.answered += 1;
    });
    return Array.from(map.values());
  }, [questions]);

  // Only questions belonging to the currently active subject section
  const activeSectionItems = useMemo(() => {
    return questions
      .map((q, idx) => ({ q, idx }))
      .filter((item) => item.q.sectionName === activeSectionName);
  }, [questions, activeSectionName]);

  const currentSectionPos = useMemo(() => {
    return activeSectionItems.findIndex((item) => item.idx === currentIndex);
  }, [activeSectionItems, currentIndex]);

  const overallStats = useMemo(() => computeQuestionStats(questions), [questions]);
  const sectionStats = useMemo(
    () => computeQuestionStats(activeSectionItems.map((item) => item.q)),
    [activeSectionItems]
  );

  const handleSelectOption = (optionId) => {
    if (!currentQuestion) return;
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === currentIndex ? { ...q, selectedOptionId: optionId, isVisited: true } : q
      )
    );
    persistState(currentQuestion.questionId, { selectedOptionId: optionId, isVisited: true });
  };

  const handleClearResponse = () => {
    if (!currentQuestion || !currentQuestion.selectedOptionId) return;
    setQuestions((prev) =>
      prev.map((q, i) => (i === currentIndex ? { ...q, selectedOptionId: null } : q))
    );
    persistState(currentQuestion.questionId, { selectedOptionId: null, isVisited: true });
  };

  const handleToggleMarkReview = () => {
    if (!currentQuestion) return;
    const nextVal = !currentQuestion.isMarkedForReview;
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === currentIndex ? { ...q, isMarkedForReview: nextVal, isVisited: true } : q
      )
    );
    persistState(currentQuestion.questionId, { isMarkedForReview: nextVal, isVisited: true });
  };

  const handlePrevInSection = () => {
    if (currentSectionPos > 0) {
      navigateToQuestion(activeSectionItems[currentSectionPos - 1].idx);
    }
  };

  const handleSaveAndNext = () => {
    if (!currentQuestion) return;
    persistState(currentQuestion.questionId, {
      selectedOptionId: currentQuestion.selectedOptionId,
      isVisited: true,
      isMarkedForReview: currentQuestion.isMarkedForReview,
    });
    if (currentSectionPos >= 0 && currentSectionPos < activeSectionItems.length - 1) {
      navigateToQuestion(activeSectionItems[currentSectionPos + 1].idx);
    }
  };

  const timerWarningState =
    remainingSeconds <= 300 ? 'critical' : remainingSeconds <= 900 ? 'warning' : 'normal';

  const getPaletteButtonClass = (q, isCurrent) => {
    const ring = isCurrent ? 'ring-2 ring-electric-500 ring-offset-1' : '';
    if (q.selectedOptionId && q.isMarkedForReview) {
      return `bg-purple-600 text-white border-purple-700 ${ring}`;
    }
    if (q.isMarkedForReview) {
      return `bg-purple-600 text-white border-purple-700 ${ring}`;
    }
    if (q.selectedOptionId) {
      return `bg-green-600 text-white border-green-700 ${ring}`;
    }
    if (q.isVisited) {
      return `bg-white text-slate-900 border-slate-400 ${ring}`;
    }
    return `bg-slate-300 text-slate-800 border-slate-400/70 ${ring}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <LoadingSpinner label="Loading live CBT examination..." />
      </div>
    );
  }

  if (error && !exam) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas p-4">
        <div className="card-surface p-8 max-w-md text-center">
          <AlertTriangle className="h-10 w-10 text-red-500 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-navy-900">Unable to Open Exam</h2>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary mt-5">
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isFirstInSection = currentSectionPos <= 0;
  const isLastInSection = currentSectionPos >= activeSectionItems.length - 1;

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      {/* A. TOP NAVIGATION BAR (Mobile-first) */}
      <header className="sticky top-0 z-30 bg-navy-900 text-white shadow-md">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          {/* Left: Brand & Candidate */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-electric-500/20 border border-electric-400/40 text-electric-400 font-display font-bold text-sm">
              C
            </div>
            <div className="min-w-0">
              <div className="font-display text-xs sm:text-base font-bold leading-tight truncate">
                CTET AI Mock Test
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                {exam.candidateName} •{' '}
                <span className="text-electric-300 font-semibold">
                  {exam.paperType === 'PAPER_I' ? 'Paper I' : 'Paper II'}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Save indicator, Timer, Submit, and Burger Menu (top-right on phone) */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {saveIndicator && (
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold text-green-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {saveIndicator}
              </span>
            )}

            {/* TIMER */}
            <div
              className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 sm:px-3.5 font-mono text-xs sm:text-base font-bold border transition ${
                timerWarningState === 'critical'
                  ? 'bg-red-600 text-white border-red-400 animate-pulse-critical'
                  : timerWarningState === 'warning'
                  ? 'bg-amber-500 text-navy-950 border-amber-300 animate-pulse-warning'
                  : 'bg-navy-800 text-electric-300 border-electric-400/40'
              }`}
              title="Server-controlled examination timer"
            >
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>{formatDuration(remainingSeconds)}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-2.5 py-1.5 sm:px-3 text-xs sm:text-sm font-bold text-white transition hover:bg-green-700"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Submit Exam</span>
              <span className="sm:hidden">Submit</span>
            </button>

            {/* Burger Menu for Question Palette on Phone / Tablet (Top-Right) */}
            <button
              type="button"
              onClick={() => setMobilePaletteOpen(true)}
              aria-label="Open Question Palette"
              className="lg:hidden inline-flex items-center justify-center rounded-lg bg-white/10 border border-white/15 p-2 text-white hover:bg-white/20 active:scale-95 transition"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Prominent Subject Section Tabs */}
        <div className="bg-navy-950/95 border-t border-white/15 px-3 py-2 sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            {sections.map((sec) => {
              const isActive = activeSectionName === sec.name;
              return (
                <button
                  key={sec.name}
                  type="button"
                  onClick={() => navigateToQuestion(sec.firstIndex)}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition-all ${
                    isActive
                      ? 'bg-electric-500 text-white shadow-md ring-2 ring-electric-300/60'
                      : 'bg-white/10 text-slate-200 border border-white/10 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  <span>{sec.name}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-mono ${
                      isActive ? 'bg-navy-900/40 text-white' : 'bg-black/25 text-slate-300'
                    }`}
                  >
                    {sec.answered}/{sec.total}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* MAIN BODY */}
      <div className="flex-1 mx-auto w-full max-w-[1600px] grid lg:grid-cols-[1fr_340px] gap-4 p-2.5 sm:p-5">
        {/* B. MAIN QUESTION PANEL (ONE QUESTION AT A TIME) */}
        <section className="card-surface flex flex-col justify-between overflow-hidden min-h-[calc(100vh-150px)] lg:min-h-[540px]">
          {currentQuestion && (
            <>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 sm:px-5 sm:py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-navy-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                      Q. {currentSectionPos + 1} / {activeSectionItems.length}
                    </span>
                    <span className="rounded-lg bg-electric-50 border border-electric-200 px-2.5 py-1 text-xs font-semibold text-electric-700">
                      {currentQuestion.sectionName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <span className="text-green-700 bg-green-50 border border-green-200 rounded px-2 py-0.5">
                      +1 Mark
                    </span>
                    <span className="hidden sm:inline text-slate-600 bg-slate-100 rounded px-2 py-0.5">
                      No Negative
                    </span>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuestion.questionId}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.16 }}
                    className="p-4 sm:p-7"
                  >
                    <p className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed whitespace-pre-line">
                      {currentQuestion.statement}
                    </p>

                    <div className="mt-5 sm:mt-6 space-y-2.5 sm:space-y-3">
                      {currentQuestion.options.map((opt) => {
                        const isSelected = currentQuestion.selectedOptionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectOption(opt.id)}
                            className={`w-full flex items-start gap-3 rounded-xl border-2 px-3.5 py-3 sm:px-4 sm:py-3.5 text-left transition-all active:scale-[0.99] ${
                              isSelected
                                ? 'border-electric-500 bg-electric-50/70 shadow-sm'
                                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold border transition ${
                                isSelected
                                  ? 'bg-electric-500 text-white border-electric-600'
                                  : 'bg-slate-100 text-slate-700 border-slate-300'
                              }`}
                            >
                              {opt.label}
                            </span>
                            <span className="pt-0.5 text-sm sm:text-base text-slate-800 leading-snug">
                              {opt.text}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Action Bar (Sticky at bottom on phone for easy thumb reach) */}
              <div className="sticky bottom-0 z-10 border-t border-slate-200 bg-slate-50/95 backdrop-blur px-3 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    disabled={isFirstInSection}
                    onClick={handlePrevInSection}
                    className="btn-secondary !py-2 !px-3 text-xs sm:text-sm"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Previous Question</span>
                    <span className="sm:hidden">Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleMarkReview}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold transition ${
                      currentQuestion.isMarkedForReview
                        ? 'bg-purple-600 text-white border-purple-700 hover:bg-purple-700'
                        : 'bg-white text-purple-700 border-purple-300 hover:bg-purple-50'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {currentQuestion.isMarkedForReview ? 'Unmark Review' : 'Mark for Review'}
                    </span>
                    <span className="sm:hidden">
                      {currentQuestion.isMarkedForReview ? 'Unmark' : 'Review'}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={!currentQuestion.selectedOptionId}
                    onClick={handleClearResponse}
                    className="btn-secondary !py-2 !px-2.5 sm:!px-3 text-xs sm:text-sm"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Clear
                  </button>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  {saving && (
                    <span className="hidden sm:inline text-[11px] text-slate-400">Syncing...</span>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveAndNext}
                    className="btn-primary !py-2 !px-4 sm:!px-5 text-xs sm:text-sm"
                  >
                    {isLastInSection ? 'Save Answer' : 'Save & Next'}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        {/* C. QUESTION NAVIGATION PANEL (Desktop Sidebar — Current Subject Only) */}
        <aside className="hidden lg:flex flex-col card-surface overflow-hidden max-h-[calc(100vh-140px)] sticky top-[120px]">
          <PaletteContent
            sectionName={activeSectionName}
            items={activeSectionItems}
            currentIndex={currentIndex}
            stats={sectionStats}
            onSelect={navigateToQuestion}
            getClass={getPaletteButtonClass}
            onSubmit={() => setShowSubmitModal(true)}
          />
        </aside>
      </div>

      {/* Collapsible Mobile Palette Drawer (Opened from Top-Right Burger Menu) */}
      <AnimatePresence>
        {mobilePaletteOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-navy-950/60"
              onClick={() => setMobilePaletteOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative z-10 w-80 max-w-[90vw] bg-white h-full flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-4 py-3 bg-navy-900 text-white">
                <div className="min-w-0 pr-2">
                  <span className="font-display text-sm font-bold block">Question Palette</span>
                  <span className="text-[11px] text-electric-300 truncate block">
                    {activeSectionName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobilePaletteOpen(false)}
                  aria-label="Close Question Palette"
                  className="p-1.5 rounded-lg hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <PaletteContent
                sectionName={activeSectionName}
                items={activeSectionItems}
                currentIndex={currentIndex}
                stats={sectionStats}
                onSelect={navigateToQuestion}
                getClass={getPaletteButtonClass}
                onSubmit={() => {
                  setMobilePaletteOpen(false);
                  setShowSubmitModal(true);
                }}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Submission Confirmation Modal (Shows Overall 150-Question Summary) */}
      <Modal
        isOpen={showSubmitModal}
        onClose={() => !submitting && setShowSubmitModal(false)}
        title="Submit Examination Confirmation"
      >
        <div className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}
          <p className="text-sm text-slate-600">
            Are you sure you want to submit your examination? Once submitted, your answers will be locked and evaluated immediately.
          </p>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-green-50 border border-green-200 p-3">
              <div className="font-display text-2xl font-bold text-green-700">
                {overallStats.answered}
              </div>
              <div className="text-xs font-medium text-green-800">Answered (of {overallStats.total})</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-300 p-3">
              <div className="font-display text-2xl font-bold text-slate-700">
                {overallStats.notAnswered}
              </div>
              <div className="text-xs font-medium text-slate-600">Unanswered</div>
            </div>
            <div className="rounded-xl bg-slate-100 border border-slate-200 p-3">
              <div className="font-display text-2xl font-bold text-slate-600">
                {overallStats.notVisited}
              </div>
              <div className="text-xs font-medium text-slate-500">Not Visited</div>
            </div>
            <div className="rounded-xl bg-purple-50 border border-purple-200 p-3">
              <div className="font-display text-2xl font-bold text-purple-700">
                {overallStats.markedForReview}
              </div>
              <div className="text-xs font-medium text-purple-800">Marked for Review</div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setShowSubmitModal(false)}
              className="btn-secondary"
            >
              Cancel &amp; Return
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleFinalize(false)}
              className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Confirm Final Submit'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function PaletteContent({ sectionName, items, currentIndex, stats, onSelect, getClass, onSubmit }) {
  return (
    <>
      <div className="p-4 border-b border-slate-200 bg-slate-50">
        <p className="text-xs font-bold text-navy-900 mb-2 truncate">{sectionName}</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex justify-between rounded-lg bg-white border border-slate-200 px-2.5 py-1.5">
            <span className="text-slate-500">Section Qs</span>
            <strong className="text-navy-900">{stats.total}</strong>
          </div>
          <div className="flex justify-between rounded-lg bg-green-50 border border-green-200 px-2.5 py-1.5">
            <span className="text-green-700">Answered</span>
            <strong className="text-green-800">{stats.answered}</strong>
          </div>
          <div className="flex justify-between rounded-lg bg-white border border-slate-300 px-2.5 py-1.5">
            <span className="text-slate-600">Not Ans.</span>
            <strong className="text-slate-800">{stats.notAnswered}</strong>
          </div>
          <div className="flex justify-between rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1.5">
            <span className="text-slate-500">Not Visit</span>
            <strong className="text-slate-700">{stats.notVisited}</strong>
          </div>
          <div className="col-span-2 flex justify-between rounded-lg bg-purple-50 border border-purple-200 px-2.5 py-1.5">
            <span className="text-purple-700">Marked for Review</span>
            <strong className="text-purple-800">{stats.markedForReview}</strong>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5">
        <div className="grid grid-cols-5 gap-2">
          {items.map(({ q, idx }, pos) => (
            <button
              key={q.questionId}
              type="button"
              onClick={() => onSelect(idx)}
              className={`relative h-10 rounded-lg border text-xs font-bold transition hover:scale-105 ${getClass(
                q,
                idx === currentIndex
              )}`}
            >
              {pos + 1}
              {q.selectedOptionId && q.isMarkedForReview && (
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-green-400 border border-white" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
        <div className="grid grid-cols-2 gap-1.5 text-[10px] font-medium text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded bg-slate-300 border border-slate-400" /> Not Visited
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded bg-white border border-slate-400" /> Not Answered
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded bg-green-600" /> Answered
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded bg-purple-600" /> Review
          </div>
          <div className="col-span-2 flex items-center gap-1.5">
            <span className="relative h-3.5 w-3.5 rounded bg-purple-600">
              <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-green-400 border border-white" />
            </span>
            Answered &amp; Marked for Review
          </div>
        </div>
        <button
          type="button"
          onClick={onSubmit}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 py-2.5 text-xs font-bold text-white hover:bg-green-700"
        >
          <Send className="h-3.5 w-3.5" />
          Submit Examination
        </button>
      </div>
    </>
  );
}
