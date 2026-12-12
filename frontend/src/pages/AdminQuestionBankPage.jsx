import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { OFFICIAL_CTET_LANGUAGES } from '../constants/ctet';
import { api } from '../api/client';

const EMPTY_FORM = {
  subjectId: '',
  topicId: '',
  difficulty: 'MODERATE',
  language: 'English',
  paperType: '',
  statement: '',
  explanation: '',
  options: [
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ],
};

export default function AdminQuestionBankPage() {
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [subjects, setSubjects] = useState([]);
  const [filters, setFilters] = useState({
    subjectId: '',
    difficulty: '',
    validationStatus: '',
    search: '',
    page: 1,
  });
  const [error, setError] = useState('');

  // Create modal
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadSubjects = async () => {
    try {
      const res = await api.get('/admin/subjects');
      setSubjects(res.subjects || []);
      if (res.subjects?.length && !form.subjectId) {
        setForm((prev) => ({
          ...prev,
          subjectId: res.subjects[0].id,
          topicId: res.subjects[0].topics?.[0]?.id || '',
        }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.subjectId) params.set('subjectId', filters.subjectId);
      if (filters.difficulty) params.set('difficulty', filters.difficulty);
      if (filters.validationStatus) params.set('validationStatus', filters.validationStatus);
      if (filters.search) params.set('search', filters.search);
      params.set('page', String(filters.page));
      params.set('limit', '15');

      const res = await api.get(`/admin/questions?${params.toString()}`);
      setQuestions(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [filters.subjectId, filters.difficulty, filters.validationStatus, filters.page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setFilters((f) => ({ ...f, page: 1 }));
    loadQuestions();
  };

  const handleStatusChange = async (id, validationStatus) => {
    try {
      await api.put(`/admin/questions/${id}`, { validationStatus });
      loadQuestions();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/questions/${id}`);
      loadQuestions();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/admin/questions', {
        ...form,
        paperType: form.paperType || null,
      });
      setShowModal(false);
      setForm((prev) => ({
        ...EMPTY_FORM,
        subjectId: prev.subjectId,
        topicId: prev.topicId,
      }));
      loadQuestions();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const selectedFormSubject = subjects.find((s) => s.id === form.subjectId);

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin Center
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
              Question Bank ({pagination.total})
            </h1>
          </div>
          <button type="button" onClick={() => setShowModal(true)} className="btn-accent">
            <Plus className="h-4 w-4" />
            Add Question
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Filters */}
        <form onSubmit={handleSearchSubmit} className="card-surface p-4 grid gap-3 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search statement or code..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>

          <select
            value={filters.subjectId}
            onChange={(e) => setFilters({ ...filters, subjectId: e.target.value, page: 1 })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={filters.difficulty}
            onChange={(e) => setFilters({ ...filters, difficulty: e.target.value, page: 1 })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MODERATE">Moderate</option>
            <option value="DIFFICULT">Difficult</option>
          </select>

          <select
            value={filters.validationStatus}
            onChange={(e) =>
              setFilters({ ...filters, validationStatus: e.target.value, page: 1 })
            }
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </form>

        {/* Questions List */}
        {loading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading question bank..." />
          </div>
        ) : questions.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500">
            No questions match your filters.
          </div>
        ) : (
          <div className="space-y-3">
            {questions.map((q) => (
              <div key={q.id} className="card-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-500">
                      {q.questionCode}
                    </span>
                    <span className="rounded bg-navy-900 px-2 py-0.5 font-semibold text-white">
                      {q.subject?.name}
                    </span>
                    <span className="rounded bg-electric-50 px-2 py-0.5 font-semibold text-electric-700">
                      {q.topic?.name}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {q.difficulty} • {q.language}
                    </span>
                    {q.isAIGenerated && (
                      <span className="rounded bg-purple-100 px-2 py-0.5 font-semibold text-purple-700">
                        AI
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        q.validationStatus === 'APPROVED'
                          ? 'bg-green-100 text-green-700'
                          : q.validationStatus === 'PENDING'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {q.validationStatus}
                    </span>
                    {q.validationStatus !== 'APPROVED' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(q.id, 'APPROVED')}
                        title="Approve"
                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    )}
                    {q.validationStatus !== 'REJECTED' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(q.id, 'REJECTED')}
                        title="Reject"
                        className="p-1 text-amber-600 hover:bg-amber-50 rounded"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(q.id)}
                      title="Delete"
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm font-semibold text-slate-900">{q.statement}</p>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options?.map((o) => (
                    <div
                      key={o.id}
                      className={`rounded-lg border px-3 py-1.5 text-xs ${
                        o.isCorrect
                          ? 'border-green-300 bg-green-50 font-semibold text-green-900'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="font-bold mr-1.5">{o.label}.</span>
                      {o.text}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              className="btn-secondary"
            >
              Previous
            </button>
            <span className="text-xs font-semibold text-slate-600">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              className="btn-secondary"
            >
              Next
            </button>
          </div>
        )}
      </main>

      {/* Create Question Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Add New CTET Question"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateQuestion} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Subject</label>
              <select
                value={form.subjectId}
                onChange={(e) => {
                  const s = subjects.find((item) => item.id === e.target.value);
                  setForm({
                    ...form,
                    subjectId: e.target.value,
                    topicId: s?.topics?.[0]?.id || '',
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
                value={form.topicId}
                onChange={(e) => setForm({ ...form, topicId: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {(selectedFormSubject?.topics || []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <select
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="EASY">Easy</option>
              <option value="MODERATE">Moderate</option>
              <option value="DIFFICULT">Difficult</option>
            </select>
            <select
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              {OFFICIAL_CTET_LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            <select
              value={form.paperType}
              onChange={(e) => setForm({ ...form, paperType: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Both Papers</option>
              <option value="PAPER_I">Paper I</option>
              <option value="PAPER_II">Paper II</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Question Statement
            </label>
            <textarea
              required
              rows={3}
              value={form.statement}
              onChange={(e) => setForm({ ...form, statement: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-600">
              Options (select the correct answer)
            </label>
            {form.options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctOption"
                  checked={opt.isCorrect}
                  onChange={() =>
                    setForm({
                      ...form,
                      options: form.options.map((o, i) => ({ ...o, isCorrect: i === idx })),
                    })
                  }
                />
                <span className="text-xs font-bold w-5">{['A', 'B', 'C', 'D'][idx]}.</span>
                <input
                  type="text"
                  required
                  value={opt.text}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      options: form.options.map((o, i) =>
                        i === idx ? { ...o, text: e.target.value } : o
                      ),
                    })
                  }
                  placeholder={`Option ${['A', 'B', 'C', 'D'][idx]}`}
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Explanation
            </label>
            <textarea
              required
              rows={2}
              value={form.explanation}
              onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Create Question'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
