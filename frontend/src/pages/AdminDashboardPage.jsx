import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  Sparkles,
  Settings,
  FileUp,
  BarChart3,
  UserPlus,
  CheckCircle2,
  Ban,
  ArrowRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { HorizontalBarList } from '../components/Charts';
import { OFFICIAL_CTET_LANGUAGES } from '../constants/ctet';
import { api } from '../api/client';

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [appeals, setAppeals] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [pyqDocs, setPyqDocs] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Candidate creation
  const [newCandidate, setNewCandidate] = useState({
    username: '',
    fullName: '',
    email: '',
    password: '',
  });

  // AI generation
  const [aiForm, setAiForm] = useState({
    subjectId: '',
    topicId: '',
    difficulty: 'MODERATE',
    language: 'English',
    count: 5,
    paperType: '',
  });
  const [generating, setGenerating] = useState(false);

  // Exam Settings
  const [settingsForm, setSettingsForm] = useState({
    durationMinutes: 150,
    easyPercentage: 30,
    moderatePercentage: 50,
    difficultPercentage: 20,
    aiProvider: 'gemini',
    autoApproveAI: false,
  });

  // PYQ upload
  const [pyqForm, setPyqForm] = useState({
    title: '',
    paperType: 'PAPER_I',
    year: '2024',
    notes: '',
    file: null,
  });
  const [uploading, setUploading] = useState(false);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [ov, cand, appRes, subj, docs] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/candidates'),
        api.get('/admin/appeals'),
        api.get('/admin/subjects'),
        api.get('/admin/pyq-documents'),
      ]);
      setOverview(ov);
      setCandidates(cand.candidates || []);
      setAppeals(appRes.appeals || []);
      setSubjects(subj.subjects || []);
      setPyqDocs(docs.documents || []);

      if (ov.settings) {
        setSettingsForm({
          durationMinutes: ov.settings.durationMinutes,
          easyPercentage: ov.settings.easyPercentage,
          moderatePercentage: ov.settings.moderatePercentage,
          difficultPercentage: ov.settings.difficultPercentage,
          aiProvider: ov.settings.aiProvider || 'gemini',
          autoApproveAI: Boolean(ov.settings.autoApproveAI),
        });
      }
      if (subj.subjects?.length && !aiForm.subjectId) {
        const firstSubj = subj.subjects[0];
        setAiForm((f) => ({
          ...f,
          subjectId: firstSubj.id,
          topicId: firstSubj.topics?.[0]?.id || '',
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const flashNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const handleCreateCandidate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/candidates', newCandidate);
      setNewCandidate({ username: '', fullName: '', email: '', password: '' });
      flashNotice('Candidate account created successfully.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleCandidate = async (id, currentActive) => {
    try {
      await api.patch(`/admin/candidates/${id}/status`, { isActive: !currentActive });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdmitAppeal = async (id) => {
    setError('');
    try {
      await api.post(`/admin/appeals/${id}/admit`, {});
      flashNotice('Candidate appeal admitted and account activated.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRejectAppeal = async (id) => {
    setError('');
    try {
      await api.post(`/admin/appeals/${id}/reject`, {});
      flashNotice('Account appeal rejected.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGenerateAI = async (e) => {
    e.preventDefault();
    setError('');
    setGenerating(true);
    try {
      const res = await api.post('/admin/ai/generate', {
        ...aiForm,
        paperType: aiForm.paperType || null,
      });
      flashNotice(`Generated ${res.generatedCount ?? res.questions?.length ?? 0} questions!`);
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.put('/admin/settings', settingsForm);
      flashNotice('Exam settings saved.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUploadPYQ = async (e) => {
    e.preventDefault();
    if (!pyqForm.file) {
      setError('Please select a file to upload.');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', pyqForm.file);
      fd.append('title', pyqForm.title || pyqForm.file.name);
      fd.append('paperType', pyqForm.paperType);
      fd.append('year', pyqForm.year);
      fd.append('notes', pyqForm.notes);
      await api.post('/admin/pyq-documents', fd);
      setPyqForm({ title: '', paperType: 'PAPER_I', year: '2024', notes: '', file: null });
      flashNotice('PYQ document uploaded.');
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  if (loading && !overview) {
    return (
      <div className="min-h-screen bg-canvas">
        <Navbar />
        <div className="py-24">
          <LoadingSpinner label="Loading Admin Control Center..." />
        </div>
      </div>
    );
  }

  const selectedAISubject = subjects.find((s) => s.id === aiForm.subjectId);
  const stats = overview?.stats || {};
  const bank = stats.bankSummary || {};

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
              Admin Control Center
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Manage candidates, PYQ analytics, AI question generation, and exam settings.
            </p>
          </div>
          <Link to="/admin/questions" className="btn-primary">
            <BookOpen className="h-4 w-4" />
            Manage Question Bank
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {notice && (
          <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {notice}
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Candidates</p>
            <p className="font-display text-2xl font-bold text-navy-900 mt-1">
              {stats.totalCandidates ?? 0}
              <span className="text-xs font-normal text-green-600 ml-2">
                ({stats.activeCandidates ?? 0} active)
              </span>
            </p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Mock Attempts</p>
            <p className="font-display text-2xl font-bold text-navy-900 mt-1">
              {stats.totalAttempts ?? 0}
              <span className="text-xs font-normal text-slate-500 ml-2">
                ({stats.submittedAttempts ?? 0} submitted)
              </span>
            </p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Question Bank</p>
            <p className="font-display text-2xl font-bold text-navy-900 mt-1">
              {bank.total ?? 0}
              <span className="text-xs font-normal text-amber-600 ml-2">
                ({bank.pending ?? 0} pending)
              </span>
            </p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">AI Generated</p>
            <p className="font-display text-2xl font-bold text-navy-900 mt-1">
              {bank.aiCount ?? 0}
            </p>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'overview', label: 'PYQ & Overview', icon: BarChart3 },
            {
              id: 'appeals',
              label: `Account Appeals${
                appeals.filter((a) => a.status === 'PENDING').length
                  ? ` (${appeals.filter((a) => a.status === 'PENDING').length})`
                  : ''
              }`,
              icon: UserPlus,
            },
            { id: 'candidates', label: 'Candidates', icon: Users },
            { id: 'ai', label: 'AI Question Generator', icon: Sparkles },
            { id: 'pyq', label: 'PYQ Documents', icon: FileUp },
            { id: 'settings', label: 'Exam Settings', icon: Settings },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  tab === t.id
                    ? 'bg-navy-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab: Overview & PYQ Trends */}
        {tab === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card-surface p-6">
              <h2 className="font-display text-lg font-bold text-navy-900 mb-4">
                Subject Question Distribution
              </h2>
              <HorizontalBarList
                items={(overview?.pyqAnalytics?.subjectDistribution || []).map((s) => ({
                  label: s.subject,
                  value: s.count,
                }))}
                maxVal={Math.max(
                  10,
                  ...(overview?.pyqAnalytics?.subjectDistribution || []).map((s) => s.count)
                )}
                suffix=" Qs"
              />
            </div>

            <div className="card-surface p-6">
              <h2 className="font-display text-lg font-bold text-navy-900 mb-4">
                Recent Mock Attempts
              </h2>
              <div className="space-y-2.5">
                {(overview?.recentAttempts || []).length === 0 ? (
                  <p className="text-sm text-slate-500">No exam attempts recorded yet.</p>
                ) : (
                  overview.recentAttempts.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-navy-900">{a.user?.fullName}</p>
                        <p className="text-xs text-slate-500">
                          {a.paperType} • {a.languageOne}/{a.languageTwo}
                        </p>
                      </div>
                      <div className="text-right">
                        {a.result ? (
                          <span className="font-bold text-electric-600">
                            {a.result.score}/{a.result.maxScore} ({a.result.percentage}%)
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-amber-600">In Progress</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab: Account Appeals */}
        {tab === 'appeals' && (
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-navy-900">
                New Account Appeals ({appeals.length})
              </h2>
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-3 py-1">
                {appeals.filter((a) => a.status === 'PENDING').length} Pending
              </span>
            </div>

            {appeals.length === 0 ? (
              <p className="text-sm text-slate-500">No account appeals submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {appeals.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                  >
                    <div className="space-y-1.5 text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-navy-900">
                          {a.fullName}
                        </span>
                        <span className="font-mono text-xs text-slate-500">@{a.username}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            a.status === 'PENDING'
                              ? 'bg-amber-100 text-amber-800'
                              : a.status === 'APPROVED'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {a.status === 'APPROVED' ? 'ADMITTED' : a.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-1 text-xs text-slate-600">
                        <div>
                          <strong className="text-slate-800">Email:</strong> {a.email || '—'}
                        </div>
                        <div>
                          <strong className="text-slate-800">Phone:</strong> {a.phone || '—'}
                        </div>
                        <div>
                          <strong className="text-slate-800">Target Paper:</strong>{' '}
                          {a.targetPaper || '—'}
                        </div>
                      </div>

                      {a.reason && (
                        <p className="text-xs text-slate-700 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                          <strong className="text-slate-900">Appeal Note:</strong> {a.reason}
                        </p>
                      )}

                      <p className="text-[11px] text-slate-400">
                        Requested on {new Date(a.createdAt).toLocaleString()}
                      </p>
                    </div>

                    {a.status === 'PENDING' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleAdmitAppeal(a.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-4 py-2 text-xs font-bold text-white hover:bg-green-700 transition"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Admit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectAppeal(a.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition"
                        >
                          <Ban className="h-4 w-4" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Candidates */}
        {tab === 'candidates' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <form onSubmit={handleCreateCandidate} className="card-surface p-6 space-y-4">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-electric-600" />
                <h2 className="font-display text-lg font-bold text-navy-900">Add Candidate</h2>
              </div>
              <input
                type="text"
                required
                placeholder="Username"
                value={newCandidate.username}
                onChange={(e) => setNewCandidate({ ...newCandidate, username: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newCandidate.fullName}
                onChange={(e) => setNewCandidate({ ...newCandidate, fullName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="Email (optional)"
                value={newCandidate.email}
                onChange={(e) => setNewCandidate({ ...newCandidate, email: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={newCandidate.password}
                onChange={(e) => setNewCandidate({ ...newCandidate, password: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button type="submit" className="btn-primary w-full">
                Create Candidate
              </button>
            </form>

            <div className="card-surface p-6 lg:col-span-2 overflow-x-auto">
              <h2 className="font-display text-lg font-bold text-navy-900 mb-4">
                Registered Users ({candidates.length})
              </h2>
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Role</th>
                    <th className="py-2 pr-3">Attempts</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candidates.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-navy-900">{c.fullName}</p>
                        <p className="text-xs text-slate-500">@{c.username}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-xs font-semibold">{c.role}</td>
                      <td className="py-2.5 pr-3">{c._count?.examAttempts ?? 0}</td>
                      <td className="py-2.5 pr-3">
                        {c.isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                            <Ban className="h-3 w-3" /> Disabled
                          </span>
                        )}
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => handleToggleCandidate(c.id, c.isActive)}
                          className="text-xs font-semibold text-electric-600 hover:underline"
                        >
                          {c.isActive ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab: AI Question Generator */}
        {tab === 'ai' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={handleGenerateAI} className="card-surface p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-electric-600" />
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Generate CTET Questions with AI
                </h2>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Subject</label>
                <select
                  value={aiForm.subjectId}
                  onChange={(e) => {
                    const subj = subjects.find((s) => s.id === e.target.value);
                    setAiForm({
                      ...aiForm,
                      subjectId: e.target.value,
                      topicId: subj?.topics?.[0]?.id || '',
                    });
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Topic</label>
                <select
                  value={aiForm.topicId}
                  onChange={(e) => setAiForm({ ...aiForm, topicId: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {(selectedAISubject?.topics || []).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={aiForm.difficulty}
                    onChange={(e) => setAiForm({ ...aiForm, difficulty: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MODERATE">Moderate</option>
                    <option value="DIFFICULT">Difficult</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Language
                  </label>
                  <select
                    value={aiForm.language}
                    onChange={(e) => setAiForm({ ...aiForm, language: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {OFFICIAL_CTET_LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Paper Type
                  </label>
                  <select
                    value={aiForm.paperType}
                    onChange={(e) => setAiForm({ ...aiForm, paperType: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Both Papers</option>
                    <option value="PAPER_I">Paper I</option>
                    <option value="PAPER_II">Paper II</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Count (1-15)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={aiForm.count}
                    onChange={(e) => setAiForm({ ...aiForm, count: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button type="submit" disabled={generating} className="btn-accent w-full">
                <Sparkles className="h-4 w-4" />
                {generating ? 'Generating Questions...' : 'Generate Questions'}
              </button>
            </form>

            <div className="card-surface p-6">
              <h2 className="font-display text-lg font-bold text-navy-900 mb-4">
                Recent AI Generation Logs
              </h2>
              <div className="space-y-3">
                {(overview?.generationLogs || []).length === 0 ? (
                  <p className="text-sm text-slate-500">No AI generation runs yet.</p>
                ) : (
                  overview.generationLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-slate-100 p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-semibold text-navy-900">
                        <span>
                          {log.provider} • {log.difficulty} • {log.language}
                        </span>
                        <span className="text-electric-600">{log.generatedCount} Qs</span>
                      </div>
                      <p className="text-slate-500">
                        Status: {log.status} • {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab: PYQ Documents */}
        {tab === 'pyq' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <form onSubmit={handleUploadPYQ} className="card-surface p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-navy-900">
                Upload PYQ Reference
              </h2>
              <input
                type="text"
                placeholder="Document Title"
                value={pyqForm.title}
                onChange={(e) => setPyqForm({ ...pyqForm, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={pyqForm.paperType}
                  onChange={(e) => setPyqForm({ ...pyqForm, paperType: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="PAPER_I">Paper I</option>
                  <option value="PAPER_II">Paper II</option>
                </select>
                <input
                  type="number"
                  placeholder="Year"
                  value={pyqForm.year}
                  onChange={(e) => setPyqForm({ ...pyqForm, year: e.target.value })}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                placeholder="Notes (optional)"
                value={pyqForm.notes}
                onChange={(e) => setPyqForm({ ...pyqForm, notes: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                rows={2}
              />
              <input
                type="file"
                accept=".pdf,.txt,.json,.doc,.docx"
                onChange={(e) => setPyqForm({ ...pyqForm, file: e.target.files?.[0] || null })}
                className="w-full text-xs text-slate-600"
              />
              <button type="submit" disabled={uploading} className="btn-primary w-full">
                {uploading ? 'Uploading...' : 'Upload Document'}
              </button>
            </form>

            <div className="card-surface p-6 lg:col-span-2">
              <h2 className="font-display text-lg font-bold text-navy-900 mb-4">
                Uploaded PYQ Documents ({pyqDocs.length})
              </h2>
              {pyqDocs.length === 0 ? (
                <p className="text-sm text-slate-500">No PYQ documents uploaded yet.</p>
              ) : (
                <div className="space-y-3">
                  {pyqDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-navy-900">{doc.title}</p>
                        <p className="text-xs text-slate-500">
                          {doc.fileName} • {doc.paperType || 'General'} • {doc.year || 'N/A'}
                        </p>
                      </div>
                      <span className="text-xs text-slate-400">
                        {Math.round((doc.fileSize || 0) / 1024)} KB
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Exam Settings */}
        {tab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="card-surface p-6 max-w-xl space-y-4">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Global Mock Exam Configuration
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Exam Duration (Minutes)
              </label>
              <input
                type="number"
                value={settingsForm.durationMinutes}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, durationMinutes: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Easy %</label>
                <input
                  type="number"
                  value={settingsForm.easyPercentage}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, easyPercentage: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Moderate %
                </label>
                <input
                  type="number"
                  value={settingsForm.moderatePercentage}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, moderatePercentage: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Difficult %
                </label>
                <input
                  type="number"
                  value={settingsForm.difficultPercentage}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      difficultPercentage: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  AI Provider
                </label>
                <select
                  value={settingsForm.aiProvider}
                  onChange={(e) => setSettingsForm({ ...settingsForm, aiProvider: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="openai">OpenAI</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsForm.autoApproveAI}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, autoApproveAI: e.target.checked })
                    }
                    className="rounded border-slate-300"
                  />
                  Auto-approve AI Questions
                </label>
              </div>
            </div>

            <button type="submit" className="btn-primary">
              Save Settings
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
