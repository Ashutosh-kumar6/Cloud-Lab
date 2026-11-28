import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { filesApi } from '../../api/services';
import { Skeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import { ErrorAlert } from '../../components/ErrorAlert';
import { getErrorMessage } from '../../api/client';
import type { ProjectFile } from '../../api/types';
import { Upload, Trash2, Download, FolderOpen, Loader2, FileIcon } from 'lucide-react';

const MAX_SIZE_BYTES = 1024 * 1024; // 1 MB
const ALLOWED_EXTS = ['.py', '.txt', '.md', '.json', '.csv', '.pdf', '.png', '.jpg', '.jpeg'];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const FilesPage: React.FC = () => {
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [mutError, setMutError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const { data: files, isLoading, error } = useQuery({
    queryKey: ['files'],
    queryFn: filesApi.list,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ['files'] });

  const uploadMut = useMutation({
    mutationFn: (file: File) => filesApi.upload(file, pct => setUploadProgress(pct)),
    onSuccess: () => {
      invalidate();
      setUploadProgress(null);
      setUploadError(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    onError: (e) => {
      setUploadError(getErrorMessage(e));
      setUploadProgress(null);
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => filesApi.delete(id),
    onSuccess: () => { invalidate(); setConfirmDelete(null); },
    onError: (e) => setMutError(getErrorMessage(e)),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_EXTS.includes(ext)) {
      setUploadError(`File type "${ext}" is not allowed. Allowed: ${ALLOWED_EXTS.join(', ')}`);
      e.target.value = '';
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setUploadError(`File is too large (${formatBytes(file.size)}). Maximum allowed: 1 MB.`);
      e.target.value = '';
      return;
    }
    uploadMut.mutate(file);
  };

  const handleDownload = async (file: ProjectFile) => {
    setDownloadingId(file.id);
    try {
      await filesApi.download(file.id, file.filename);
    } catch (e) {
      setMutError(getErrorMessage(e));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Project Files</h1>
          <p className="text-slate-400 mt-1">Upload and manage your project files (max 1 MB each).</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadMut.isPending}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
        >
          {uploadMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          Upload File
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={ALLOWED_EXTS.join(',')}
          onChange={handleFileChange}
        />
      </div>

      {/* Upload Progress Bar */}
      {uploadProgress !== null && (
        <div className="bg-slate-900 border border-indigo-700 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-300">Uploading…</span>
            <span className="text-indigo-400 font-semibold">{uploadProgress}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {uploadError && <ErrorAlert message={uploadError} onDismiss={() => setUploadError(null)} variant="warning" />}
      {mutError && <ErrorAlert message={mutError} onDismiss={() => setMutError(null)} />}
      {error && <ErrorAlert message={getErrorMessage(error)} />}

      {/* Allowed extensions info */}
      <div className="flex flex-wrap gap-1.5">
        {ALLOWED_EXTS.map(ext => (
          <span key={ext} className="text-xs bg-slate-800 text-slate-500 border border-slate-700 rounded px-2 py-0.5">
            {ext}
          </span>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
              <Skeleton className="w-10 h-10 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : files?.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No files uploaded"
          description="Upload your first file using the button above."
          action={
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm transition-colors"
            >
              <Upload className="w-4 h-4" /> Upload File
            </button>
          }
        />
      ) : (
        <div className="space-y-2">
          {files?.map(file => (
            <div key={file.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              {confirmDelete === file.id ? (
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <p className="text-sm text-slate-300">
                    Delete <span className="font-semibold">"{file.filename}"</span>?
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setConfirmDelete(null)}
                      className="px-3 py-1 rounded-lg text-sm border border-slate-700 text-slate-300 hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => deleteMut.mutate(file.id)}
                      disabled={deleteMut.isPending}
                      className="flex items-center gap-1 px-3 py-1 rounded-lg text-sm bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white"
                    >
                      {deleteMut.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileIcon className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-200 truncate">{file.filename}</p>
                    <p className="text-xs text-slate-500">
                      {formatBytes(file.size_bytes)}
                      {file.created_at && ` · ${new Date(file.created_at).toLocaleDateString()}`}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleDownload(file)}
                      disabled={downloadingId === file.id}
                      className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-indigo-400 disabled:opacity-50 transition-colors"
                      aria-label="Download file"
                    >
                      {downloadingId === file.id
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <Download className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => setConfirmDelete(file.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-red-400 transition-colors"
                      aria-label="Delete file"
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

export default FilesPage;
