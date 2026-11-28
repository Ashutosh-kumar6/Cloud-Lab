import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quizzesApi } from '../../api/services';
import { useEnvironment } from '../../context/EnvironmentContext';
import { Skeleton, CardSkeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import { ErrorAlert } from '../../components/ErrorAlert';
import { Badge } from '../../components/Badge';
import { getErrorMessage } from '../../api/client';
import type { QuizSummary, QuizDetailTeacher, QuestionTeacher, QuizAttemptAdmin } from '../../api/types';
import {
  Plus, Pencil, Trash2, GraduationCap, Users, CheckCircle2,
  X, Save, Loader2, AlertTriangle, ChevronRight, HelpCircle
} from 'lucide-react';

interface QuestionFormState {
  id?: number;
  question_text: string;
  options: string[];
  correct_option: number;
  explanation: string;
}

interface QuizFormState {
  id?: number;
  title: string;
  topic: string;
  description: string;
  environment_id?: number | null;
  questions: QuestionFormState[];
}

const DEFAULT_QUIZ_FORM: QuizFormState = {
  title: '',
  topic: 'Python',
  description: '',
  environment_id: null,
  questions: [
    {
      question_text: '',
      options: ['', '', '', ''],
      correct_option: 0,
      explanation: '',
    },
  ],
};

const TOPICS = [
  'Cloud Computing',
  'AWS',
  'GCP',
  'Docker & Containers',
  'Kubernetes',
  'Python',
  'System Design',
  'Databases',
];

export const TeacherQuizzesPage: React.FC = () => {
  const qc = useQueryClient();
  const { environments, selectedEnvironment } = useEnvironment();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<QuizFormState>(DEFAULT_QUIZ_FORM);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [mutError, setMutError] = useState<string | null>(null);

  // Attempts drawer state
  const [attemptsQuiz, setAttemptsQuiz] = useState<QuizSummary | null>(null);

  const { data: quizzes, isLoading, error } = useQuery({
    queryKey: ['teacher-quizzes'],
    queryFn: () => quizzesApi.list(),
  });

  const { data: attempts, isLoading: attemptsLoading, error: attemptsError } = useQuery({
    queryKey: ['quiz-attempts', attemptsQuiz?.id],
    queryFn: () => (attemptsQuiz ? quizzesApi.getQuizAttempts(attemptsQuiz.id) : Promise.resolve([])),
    enabled: Boolean(attemptsQuiz),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['teacher-quizzes'] });
    qc.invalidateQueries({ queryKey: ['quizzes'] });
  };

  const createMut = useMutation({
    mutationFn: (data: QuizFormState) =>
      quizzesApi.create({
        title: data.title.trim(),
        topic: data.topic,
        description: data.description.trim(),
        environment_id: data.environment_id || null,
        questions: data.questions.map(q => ({
          question_text: q.question_text.trim(),
          options: q.options.map(o => o.trim()).filter(Boolean),
          correct_option: q.correct_option,
          explanation: q.explanation.trim() || null,
        })),
      }),
    onSuccess: () => {
      invalidate();
      closeForm();
    },
    onError: err => setMutError(getErrorMessage(err)),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: QuizFormState }) =>
      quizzesApi.update(id, {
        title: data.title.trim(),
        topic: data.topic,
        description: data.description.trim(),
        environment_id: data.environment_id || null,
        questions: data.questions.map(q => ({
          question_text: q.question_text.trim(),
          options: q.options.map(o => o.trim()).filter(Boolean),
          correct_option: q.correct_option,
          explanation: q.explanation.trim() || null,
        })),
      }),
    onSuccess: () => {
      invalidate();
      closeForm();
    },
    onError: err => setMutError(getErrorMessage(err)),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => quizzesApi.delete(id),
    onSuccess: () => {
      invalidate();
      setConfirmDelete(null);
    },
    onError: err => setMutError(getErrorMessage(err)),
  });

  const openCreate = () => {
    setEditingId(null);
    const activeEnvId = selectedEnvironment?.id || (environments.find(e => e.is_active)?.id ?? 1);
    setForm({
      ...DEFAULT_QUIZ_FORM,
      environment_id: activeEnvId,
    });
    setFormErrors([]);
    setMutError(null);
    setFormOpen(true);
  };

  const openEdit = async (quiz: QuizSummary) => {
    setEditingId(quiz.id);
    setFormErrors([]);
    setMutError(null);
    try {
      const full: QuizDetailTeacher = await quizzesApi.get(quiz.id);
      const questions: QuestionFormState[] = (full.questions || []).map(q => ({
        id: q.id,
        question_text: q.question_text || q.prompt || '',
        options: q.options || q.choices || ['', ''],
        correct_option: q.correct_option ?? q.correct_answer_idx ?? 0,
        explanation: q.explanation || '',
      }));

      const envId = full.environment_id ?? quiz.environment_id ?? null;
      setForm({
        id: quiz.id,
        title: full.title || quiz.title,
        topic: full.topic || quiz.topic || 'Python',
        description: full.description || quiz.description || '',
        environment_id: envId,
        questions: questions.length > 0 ? questions : DEFAULT_QUIZ_FORM.questions,
      });
      setFormOpen(true);
    } catch (e) {
      setMutError(getErrorMessage(e));
    }
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setFormErrors([]);
    setMutError(null);
  };

  const addQuestion = () => {
    setForm(prev => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          question_text: '',
          options: ['', '', '', ''],
          correct_option: 0,
          explanation: '',
        },
      ],
    }));
  };

  const removeQuestion = (qIdx: number) => {
    if (form.questions.length <= 1) return;
    setForm(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== qIdx),
    }));
  };

  const updateQuestion = (qIdx: number, patch: Partial<QuestionFormState>) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => (i === qIdx ? { ...q, ...patch } : q)),
    }));
  };

  const addOption = (qIdx: number) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === qIdx && q.options.length < 6 ? { ...q, options: [...q.options, ''] } : q
      ),
    }));
  };

  const removeOption = (qIdx: number, optIdx: number) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => {
        if (i !== qIdx || q.options.length <= 2) return q;
        const newOptions = q.options.filter((_, oI) => oI !== optIdx);
        const newCorrect =
          q.correct_option >= newOptions.length ? 0 : q.correct_option === optIdx ? 0 : q.correct_option;
        return { ...q, options: newOptions, correct_option: newCorrect };
      }),
    }));
  };

  const updateOptionText = (qIdx: number, optIdx: number, text: string) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => {
        if (i !== qIdx) return q;
        const newOpts = [...q.options];
        newOpts[optIdx] = text;
        return { ...q, options: newOpts };
      }),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: string[] = [];

    if (!form.title.trim()) errors.push('Quiz title is required.');
    if (form.questions.length === 0) errors.push('At least one question is required.');

    form.questions.forEach((q, i) => {
      if (!q.question_text.trim()) {
        errors.push(`Question #${i + 1} prompt cannot be empty.`);
      }
      const validOptions = q.options.map(o => o.trim()).filter(Boolean);
      if (validOptions.length < 2) {
        errors.push(`Question #${i + 1} must have at least 2 non-empty choices.`);
      }
      if (q.correct_option < 0 || q.correct_option >= q.options.length) {
        errors.push(`Question #${i + 1} must have a valid correct answer selected.`);
      }
    });

    if (errors.length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors([]);
    if (editingId) {
      updateMut.mutate({ id: editingId, data: form });
    } else {
      createMut.mutate(form);
    }
  };

  const isSubmitting = createMut.isPending || updateMut.isPending;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-white">Manage Quizzes</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950 border border-emerald-800 text-emerald-300">
              Teacher & Admin
            </span>
          </div>
          <p className="text-slate-400 mt-1">
            Build multiple-choice quizzes, define correct answers, and inspect student attempt metrics.
          </p>
        </div>
        {!formOpen && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-indigo-600/20"
          >
            <Plus className="w-4 h-4" /> Create Quiz
          </button>
        )}
      </div>

      {mutError && <ErrorAlert message={mutError} onDismiss={() => setMutError(null)} />}
      {error && <ErrorAlert message={getErrorMessage(error)} />}

      {/* Quiz Form (Create / Edit) */}
      {formOpen && (
        <div className="bg-slate-900 border border-indigo-700/80 rounded-2xl p-6 shadow-2xl space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">
                {editingId ? 'Edit Quiz & Answer Key' : 'Create New Quiz'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Students will only see the questions and choices. Correct answers & explanations are hidden until submission.
              </p>
            </div>
            <button
              onClick={closeForm}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {formErrors.length > 0 && (
            <div className="bg-red-950/40 border border-red-800 rounded-xl p-4 text-xs text-red-300 space-y-1">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                Please correct the following:
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {formErrors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                  Quiz Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AWS Cloud Architecture Fundamentals"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                  Topic
                </label>
                <select
                  value={form.topic}
                  onChange={e => setForm(f => ({ ...f, topic: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  {TOPICS.map(t => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                  Environment
                </label>
                <select
                  value={form.environment_id || ''}
                  onChange={e =>
                    setForm(f => ({
                      ...f,
                      environment_id: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  {environments.map(env => (
                    <option key={env.id} value={env.id} disabled={!env.is_active}>
                      {env.name} {!env.is_active ? '(Coming soon)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                Description / Overview
              </label>
              <textarea
                rows={2}
                placeholder="Brief summary of quiz objectives..."
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            {/* Questions Builder */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-200">
                    Questions ({form.questions.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Mark the radio button next to the correct answer choice.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addQuestion}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 rounded-lg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Question
                </button>
              </div>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {form.questions.map((q, qIdx) => (
                  <div
                    key={qIdx}
                    className="p-5 rounded-xl border border-slate-700/80 bg-slate-800/40 text-xs space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-bold text-slate-300 text-sm">
                        Question #{qIdx + 1}
                      </span>
                      {form.questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeQuestion(qIdx)}
                          className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                          title="Remove question"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">
                        Question Prompt *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Which AWS service is best suited for serverless event-driven computing?"
                        value={q.question_text}
                        onChange={e => updateQuestion(qIdx, { question_text: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Choices List */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-slate-400 font-semibold">
                        <span>Answer Choices (Select radio for Correct Answer)</span>
                        {q.options.length < 6 && (
                          <button
                            type="button"
                            onClick={() => addOption(qIdx)}
                            className="text-[11px] text-indigo-400 hover:text-indigo-300"
                          >
                            + Add Option
                          </button>
                        )}
                      </div>

                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isCorrect = q.correct_option === optIdx;
                          return (
                            <div
                              key={optIdx}
                              className={`flex items-center gap-2 p-2 rounded-lg border transition-colors ${
                                isCorrect
                                  ? 'bg-emerald-950/30 border-emerald-700/80 text-emerald-200'
                                  : 'bg-slate-900/60 border-slate-700 text-slate-300'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`correct_option_${qIdx}`}
                                checked={isCorrect}
                                onChange={() => updateQuestion(qIdx, { correct_option: optIdx })}
                                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-slate-600 bg-slate-800 cursor-pointer"
                                title="Mark as correct answer"
                              />

                              <span className="font-mono text-xs text-slate-500 w-4">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>

                              <input
                                type="text"
                                required
                                placeholder={`Choice ${String.fromCharCode(65 + optIdx)}`}
                                value={opt}
                                onChange={e => updateOptionText(qIdx, optIdx, e.target.value)}
                                className="flex-1 bg-transparent border-0 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-0"
                              />

                              {isCorrect && (
                                <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider pr-1">
                                  Correct
                                </span>
                              )}

                              {q.options.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => removeOption(qIdx, optIdx)}
                                  className="p-1 text-slate-500 hover:text-red-400"
                                  title="Delete option"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Explanation */}
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">
                        Explanation (Shown to students after completing attempt)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Explain why this choice is correct..."
                        value={q.explanation}
                        onChange={e => updateQuestion(qIdx, { explanation: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={closeForm}
                className="px-4 py-2 rounded-xl text-sm border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold transition-colors shadow-md shadow-indigo-600/20"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {editingId ? 'Save Changes' : 'Publish Quiz'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quizzes Grid */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : !quizzes || quizzes.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No quizzes available"
          description="Author multiple choice quizzes to test students' comprehension."
          action={
            <button
              onClick={openCreate}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" /> Create Quiz
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {quizzes.map(quiz => {
            const questionCount = quiz.total_questions ?? quiz.question_count ?? 0;
            return (
              <div
                key={quiz.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded font-mono">
                        {quiz.topic}
                      </span>
                      {(() => {
                        const envObj = environments.find(e => e.id === quiz.environment_id);
                        return envObj ? (
                          <span className="text-xs text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-2 py-0.5 rounded font-mono">
                            {envObj.name}
                          </span>
                        ) : null;
                      })()}
                    </div>
                    <span className="text-xs text-indigo-400 font-semibold">
                      {questionCount} question{questionCount !== 1 ? 's' : ''}
                    </span>
                  </div>

                  <h3 className="font-semibold text-slate-100 text-lg">{quiz.title}</h3>
                  <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                    {quiz.description || 'No description provided.'}
                  </p>
                </div>

                {confirmDelete === quiz.id ? (
                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-2 bg-red-950/20 p-2.5 rounded-lg border border-red-900/40">
                    <span className="text-xs text-red-200">Delete this quiz?</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setConfirmDelete(null)}
                        className="px-2.5 py-1 text-xs border border-slate-700 text-slate-300 rounded hover:bg-slate-800"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => deleteMut.mutate(quiz.id)}
                        disabled={deleteMut.isPending}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs bg-red-700 hover:bg-red-600 text-white rounded font-medium disabled:opacity-50"
                      >
                        {deleteMut.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Confirm'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <button
                      onClick={() => setAttemptsQuiz(quiz)}
                      className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                    >
                      <Users className="w-3.5 h-3.5" />
                      View Student Attempts
                      <ChevronRight className="w-3 h-3" />
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(quiz)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
                        title="Edit quiz & questions"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(quiz.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                        title="Delete quiz"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Student Attempts Modal */}
      {attemptsQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-white text-lg flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-400" />
                  Student Attempts: {attemptsQuiz.title}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Overview of student submissions, scores, and completion timestamps.
                </p>
              </div>
              <button
                onClick={() => setAttemptsQuiz(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {attemptsError && <ErrorAlert message={getErrorMessage(attemptsError)} />}

              {attemptsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="p-4 bg-slate-800/40 rounded-xl space-y-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : !attempts || attempts.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No student attempts yet"
                  description="When students complete this quiz, their scores and results will appear here."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-800/60 text-xs uppercase text-slate-400 border-b border-slate-700">
                      <tr>
                        <th className="px-4 py-3">Student</th>
                        <th className="px-4 py-3">Score</th>
                        <th className="px-4 py-3">Correct</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {attempts.map(att => {
                        const scorePct = Math.round(att.score ?? 0);
                        const passed = scorePct >= 70;
                        return (
                          <tr key={att.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="px-4 py-3">
                              <span className="font-medium text-slate-200">
                                {att.user_email || `Student #${att.user_id || att.id}`}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`font-bold font-mono ${
                                  passed ? 'text-emerald-400' : 'text-amber-400'
                                }`}
                              >
                                {scorePct}%
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-400">
                              {att.correct_answers}/{att.total_questions}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                                  passed
                                    ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800'
                                    : 'bg-amber-950/40 text-amber-300 border-amber-800'
                                }`}
                              >
                                {passed ? 'Passed' : 'Review'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-500">
                              {att.completed_at || att.created_at
                                ? new Date(att.completed_at || att.created_at!).toLocaleString()
                                : 'Recent'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setAttemptsQuiz(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherQuizzesPage;
