import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teacherExercisesApi } from '../../api/services';
import { useEnvironment, getStarterCodeForEnvironment } from '../../context/EnvironmentContext';
import { Skeleton, CardSkeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import { ErrorAlert } from '../../components/ErrorAlert';
import { Badge } from '../../components/Badge';
import { getErrorMessage } from '../../api/client';
import type { ExerciseSummary, ExerciseDetail } from '../../api/types';
import {
  Plus, Pencil, Trash2, Code2, Eye, EyeOff, Save, X, Loader2,
  AlertTriangle, FileCode2, Terminal,
} from 'lucide-react';

interface TestCaseRow {
  input_text: string;
  expected_output: string;
  is_hidden: boolean;
}

interface ExerciseFormState {
  id?: number;
  title: string;
  topic: string;
  difficulty: string;
  description: string;
  starter_code: string;
  environment_id?: number | null;
  test_cases: TestCaseRow[];
}

const DEFAULT_FORM: ExerciseFormState = {
  title: '',
  topic: 'Python',
  difficulty: 'easy',
  description: '',
  starter_code: 'def solution():\n    pass\n',
  environment_id: null,
  test_cases: [
    { input_text: '', expected_output: '', is_hidden: false },
    { input_text: '', expected_output: '', is_hidden: true },
  ],
};

const TOPICS = ['Python', 'C', 'Java', 'Algorithms', 'Data Structures', 'OOP', 'Databases', 'Async'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

export const TeacherExercisesPage: React.FC = () => {
  const qc = useQueryClient();
  const { environments, selectedEnvironment } = useEnvironment();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ExerciseFormState>(DEFAULT_FORM);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [mutError, setMutError] = useState<string | null>(null);

  const { data: exercises, isLoading, error } = useQuery({
    queryKey: ['teacher-exercises'],
    queryFn: teacherExercisesApi.list,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['teacher-exercises'] });
    qc.invalidateQueries({ queryKey: ['exercises'] });
  };

  const createMut = useMutation({
    mutationFn: (data: ExerciseFormState) =>
      teacherExercisesApi.create({
        title: data.title.trim(),
        topic: data.topic,
        difficulty: data.difficulty,
        description: data.description.trim(),
        starter_code: data.starter_code,
        environment_id: data.environment_id || null,
        test_cases: data.test_cases.map(tc => ({
          input_text: tc.input_text,
          expected_output: tc.expected_output,
          is_hidden: tc.is_hidden,
        })),
      }),
    onSuccess: () => {
      invalidate();
      closeForm();
    },
    onError: (err) => setMutError(getErrorMessage(err)),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ExerciseFormState }) =>
      teacherExercisesApi.update(id, {
        title: data.title.trim(),
        topic: data.topic,
        difficulty: data.difficulty,
        description: data.description.trim(),
        starter_code: data.starter_code,
        environment_id: data.environment_id || null,
        test_cases: data.test_cases.map(tc => ({
          input_text: tc.input_text,
          expected_output: tc.expected_output,
          is_hidden: tc.is_hidden,
        })),
      }),
    onSuccess: () => {
      invalidate();
      closeForm();
    },
    onError: (err) => setMutError(getErrorMessage(err)),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => teacherExercisesApi.delete(id),
    onSuccess: () => {
      invalidate();
      setConfirmDelete(null);
    },
    onError: (err) => setMutError(getErrorMessage(err)),
  });

  const openCreate = () => {
    setEditingId(null);
    const activeEnvId = selectedEnvironment?.id || (environments.find(e => e.is_active)?.id ?? 1);
    const activeEnvSlug = environments.find(e => e.id === activeEnvId)?.slug || 'python';
    setForm({
      ...DEFAULT_FORM,
      environment_id: activeEnvId,
      starter_code: getStarterCodeForEnvironment(activeEnvSlug),
    });
    setFormErrors([]);
    setMutError(null);
    setFormOpen(true);
  };

  const openEdit = async (ex: ExerciseSummary) => {
    setEditingId(ex.id);
    setFormErrors([]);
    setMutError(null);
    try {
      const full = await teacherExercisesApi.get(ex.id);
      const testCases: TestCaseRow[] = (full.test_cases || full.sample_test_cases || []).map(tc => ({
        input_text: tc.input || tc.input_text || '',
        expected_output: tc.expected_output || '',
        is_hidden: Boolean(tc.is_hidden),
      }));

      const envId = full.environment_id ?? ex.environment_id ?? null;
      setForm({
        id: ex.id,
        title: ex.title,
        topic: ex.topic || 'Python',
        difficulty: ex.difficulty || 'easy',
        description: full.description || ex.description || '',
        starter_code: full.starter_code || 'def solution():\n    pass\n',
        environment_id: envId,
        test_cases: testCases.length > 0 ? testCases : [{ input_text: '', expected_output: '', is_hidden: false }],
      });
      setFormOpen(true);
    } catch {
      setForm({
        id: ex.id,
        title: ex.title,
        topic: ex.topic || 'Python',
        difficulty: ex.difficulty || 'easy',
        description: ex.description || '',
        starter_code: 'def solution():\n    pass\n',
        environment_id: ex.environment_id ?? null,
        test_cases: [{ input_text: '', expected_output: '', is_hidden: false }],
      });
      setFormOpen(true);
    }
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setFormErrors([]);
    setMutError(null);
  };

  const addTestCase = () => {
    setForm(prev => ({
      ...prev,
      test_cases: [...prev.test_cases, { input_text: '', expected_output: '', is_hidden: true }],
    }));
  };

  const removeTestCase = (idx: number) => {
    if (form.test_cases.length <= 1) return;
    setForm(prev => ({
      ...prev,
      test_cases: prev.test_cases.filter((_, i) => i !== idx),
    }));
  };

  const updateTestCase = (idx: number, patch: Partial<TestCaseRow>) => {
    setForm(prev => ({
      ...prev,
      test_cases: prev.test_cases.map((tc, i) => (i === idx ? { ...tc, ...patch } : tc)),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: string[] = [];

    if (!form.title.trim()) errors.push('Exercise title is required.');
    if (!form.description.trim()) errors.push('Problem description is required.');
    if (form.test_cases.length === 0) errors.push('At least one test case is required.');

    form.test_cases.forEach((tc, i) => {
      if (!tc.expected_output.trim()) {
        errors.push(`Test Case #${i + 1} must have an expected output.`);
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
            <h1 className="text-3xl font-bold text-white">Manage Exercises</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-950 border border-purple-800 text-purple-300">
              Teacher & Admin
            </span>
          </div>
          <p className="text-slate-400 mt-1">
            Create, edit, and configure coding exercises and visible/hidden test cases.
          </p>
        </div>
        {!formOpen && exercises && exercises.length > 0 && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-indigo-600/20"
          >
            <Plus className="w-4 h-4" /> Create Exercise
          </button>
        )}
      </div>

      {mutError && <ErrorAlert message={mutError} onDismiss={() => setMutError(null)} />}
      {error && <ErrorAlert message={getErrorMessage(error)} />}

      {/* Exercise Modal / Form View */}
      {formOpen && (
        <div className="bg-slate-900 border border-indigo-700/80 rounded-2xl p-6 shadow-2xl space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">
                {editingId ? 'Edit Exercise' : 'Create New Exercise'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Hidden test cases are verified in the sandbox but kept concealed from students.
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

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Reverse a Linked List"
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
                  onChange={e => {
                    const newEnvId = e.target.value ? Number(e.target.value) : null;
                    const envObj = environments.find(env => env.id === newEnvId);
                    const newStarter = envObj ? getStarterCodeForEnvironment(envObj.slug) : form.starter_code;
                    setForm(f => ({
                      ...f,
                      environment_id: newEnvId,
                      starter_code: !editingId || f.starter_code.includes('solution') || f.starter_code.includes('main')
                        ? newStarter
                        : f.starter_code,
                    }));
                  }}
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                  Difficulty
                </label>
                <select
                  value={form.difficulty}
                  onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  {DIFFICULTIES.map(d => (
                    <option key={d} value={d}>
                      {d.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                  Starter Code
                </label>
                <textarea
                  rows={3}
                  value={form.starter_code}
                  onChange={e => setForm(f => ({ ...f, starter_code: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">
                Problem Description *
              </label>
              <textarea
                required
                rows={4}
                placeholder="Write the full problem statement, constraints, and instructions..."
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            {/* Test Cases Dynamic Editor */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-200">
                    Test Cases ({form.test_cases.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configure sample (public) and hidden test cases for auto-grading.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addTestCase}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 rounded-lg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Test Case
                </button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {form.test_cases.map((tc, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border text-xs space-y-3 transition-colors ${
                      tc.is_hidden
                        ? 'bg-purple-950/20 border-purple-900/60'
                        : 'bg-slate-800/60 border-slate-700/80'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-300">Case #{idx + 1}</span>
                        {tc.is_hidden ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-900/60 text-purple-300 border border-purple-700">
                            <EyeOff className="w-3 h-3" /> Hidden Test Case
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-900/60 text-emerald-300 border border-emerald-700">
                            <Eye className="w-3 h-3" /> Public Sample
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 select-none">
                          <input
                            type="checkbox"
                            checked={tc.is_hidden}
                            onChange={e => updateTestCase(idx, { is_hidden: e.target.checked })}
                            className="rounded border-slate-600 bg-slate-700 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span>Hide from student</span>
                        </label>

                        {form.test_cases.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeTestCase(idx)}
                            className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                            title="Remove test case"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <span className="text-slate-400 block mb-1 font-mono">Standard Input</span>
                        <textarea
                          rows={2}
                          placeholder="(Optional stdin or parameter input)"
                          value={tc.input_text}
                          onChange={e => updateTestCase(idx, { input_text: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 font-mono text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <span className="text-slate-400 block mb-1 font-mono">Expected Output *</span>
                        <textarea
                          rows={2}
                          required
                          placeholder="e.g. [1, 2, 3] or True"
                          value={tc.expected_output}
                          onChange={e => updateTestCase(idx, { expected_output: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 font-mono text-xs text-emerald-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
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
                {editingId ? 'Save Changes' : 'Create Exercise'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Exercises Table / List */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : !exercises || exercises.length === 0 ? (
        !formOpen ? (
          <EmptyState
            icon={FileCode2}
            title="No exercises created yet"
            description="Click the button above to author your first coding problem with automated test cases."
            action={
              <button
                onClick={openCreate}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" /> Create Exercise
              </button>
            }
          />
        ) : null
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {exercises.map(ex => (
            <div
              key={ex.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={ex.difficulty as any}>{ex.difficulty}</Badge>
                    <span className="text-xs text-slate-500 font-mono">#{ex.id}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                      {ex.topic}
                    </span>
                    {(() => {
                      const envObj = environments.find(e => e.id === ex.environment_id);
                      return envObj ? (
                        <span className="text-xs text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-2 py-0.5 rounded font-mono">
                          {envObj.name}
                        </span>
                      ) : null;
                    })()}
                  </div>
                </div>

                <h3 className="font-semibold text-slate-100 text-lg">{ex.title}</h3>
                <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                  {ex.description || 'No description provided.'}
                </p>
              </div>

              {confirmDelete === ex.id ? (
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-2 bg-red-950/20 p-2.5 rounded-lg border border-red-900/40">
                  <span className="text-xs text-red-200">Delete this exercise?</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setConfirmDelete(null)}
                      className="px-2.5 py-1 text-xs border border-slate-700 text-slate-300 rounded hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => deleteMut.mutate(ex.id)}
                      disabled={deleteMut.isPending}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs bg-red-700 hover:bg-red-600 text-white rounded font-medium disabled:opacity-50"
                    >
                      {deleteMut.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Confirm'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Visible to students in library
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEdit(ex)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
                      title="Edit exercise & test cases"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(ex.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                      title="Delete exercise"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeacherExercisesPage;
