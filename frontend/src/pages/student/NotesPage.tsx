import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notesApi } from '../../api/services';
import { useEnvironment } from '../../context/EnvironmentContext';
import { Skeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import { ErrorAlert } from '../../components/ErrorAlert';
import { getErrorMessage } from '../../api/client';
import type { NoteDetail } from '../../api/types';
import { Plus, Pencil, Trash2, Save, X, FileText, Loader2 } from 'lucide-react';

export const NotesPage: React.FC = () => {
  const qc = useQueryClient();
  const { selectedEnvironment } = useEnvironment();
  const [editing, setEditing] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', content: '' });
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [mutError, setMutError] = useState<string | null>(null);

  const { data: notes, isLoading, error } = useQuery({
    queryKey: ['notes', selectedEnvironment?.id],
    queryFn: () => notesApi.list({ environment_id: selectedEnvironment?.id }),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ['notes'] });

  const createMut = useMutation({
    mutationFn: () => notesApi.create({
      title: form.title,
      content: form.content,
      environment_id: selectedEnvironment?.id,
    }),
    onSuccess: () => {
      invalidate();
      setCreating(false);
      setForm({ title: '', content: '' });
    },
    onError: (e) => setMutError(getErrorMessage(e)),
  });


  const updateMut = useMutation({
    mutationFn: (id: number) => notesApi.update(id, { title: form.title, content: form.content }),
    onSuccess: () => {
      invalidate();
      setEditing(null);
      setForm({ title: '', content: '' });
    },
    onError: (e) => setMutError(getErrorMessage(e)),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => notesApi.delete(id),
    onSuccess: () => { invalidate(); setConfirmDelete(null); },
    onError: (e) => setMutError(getErrorMessage(e)),
  });

  const startEdit = (note: NoteDetail) => {
    setEditing(note.id);
    setCreating(false);
    setForm({ title: note.title, content: note.content });
    setMutError(null);
  };

  const startCreate = () => {
    setEditing(null);
    setCreating(true);
    setForm({ title: '', content: '' });
    setMutError(null);
  };

  const cancel = () => {
    setEditing(null);
    setCreating(false);
    setForm({ title: '', content: '' });
    setMutError(null);
  };

  const isBusy = createMut.isPending || updateMut.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Study Notes</h1>
          <p className="text-slate-400 mt-1">Write and organize your personal notes.</p>
        </div>
        {!creating && editing === null && (
          <button
            onClick={startCreate}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" /> New Note
          </button>
        )}
      </div>

      {/* Create / Edit Form */}
      {(creating || editing !== null) && (
        <div className="bg-slate-900 border border-indigo-700 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-indigo-300 uppercase tracking-wide">
            {creating ? 'New Note' : 'Edit Note'}
          </h2>
          {mutError && <ErrorAlert message={mutError} onDismiss={() => setMutError(null)} />}
          <input
            type="text"
            placeholder="Note title"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          />
          <textarea
            placeholder="Write your notes here…"
            value={form.content}
            rows={8}
            onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 resize-y font-mono"
          />
          <div className="flex gap-3 justify-end">
            <button
              onClick={cancel}
              className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" /> Cancel
            </button>
            <button
              onClick={() => creating ? createMut.mutate() : updateMut.mutate(editing!)}
              disabled={isBusy || !form.title.trim()}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold transition-colors"
            >
              {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {creating ? 'Create' : 'Save Changes'}
            </button>
          </div>
        </div>
      )}

      {error && <ErrorAlert message={getErrorMessage(error)} />}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          ))}
        </div>
      ) : notes?.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No notes yet"
          description="Create your first note to get started."
          action={
            <button
              onClick={startCreate}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm transition-colors"
            >
              <Plus className="w-4 h-4" /> Create Note
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {notes?.map(note => (
            <div
              key={note.id}
              className={`bg-slate-900 border rounded-xl p-5 transition-colors ${
                editing === note.id ? 'border-indigo-700' : 'border-slate-800'
              }`}
            >
              {confirmDelete === note.id ? (
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <p className="text-sm text-slate-300">
                    Delete <span className="font-semibold">"{note.title}"</span>?
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setConfirmDelete(null)}
                      className="px-3 py-1 rounded-lg text-sm border border-slate-700 text-slate-300 hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => deleteMut.mutate(note.id)}
                      disabled={deleteMut.isPending}
                      className="flex items-center gap-1 px-3 py-1 rounded-lg text-sm bg-red-700 hover:bg-red-600 text-white disabled:opacity-50"
                    >
                      {deleteMut.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-100">{note.title}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {note.updated_at ? new Date(note.updated_at).toLocaleDateString() : ''}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => startEdit(note)}
                        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-indigo-400 transition-colors"
                        aria-label="Edit note"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(note.id)}
                        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-red-400 transition-colors"
                        aria-label="Delete note"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400 mt-2 line-clamp-3 whitespace-pre-wrap">{note.content}</p>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotesPage;
