import React, { useState, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import Editor from '@monaco-editor/react';
import { useTheme } from '../../theme/ThemeContext';
import { useEnvironment, getMonacoLanguageForEnvironment, getStarterCodeForEnvironment, getFilenameForEnvironment } from '../../context/EnvironmentContext';
import { configureMonacoThemes } from '../../utils/monacoTheme';
import { exercisesApi, submissionsApi } from '../../api/services';
import { Skeleton } from '../../components/Skeleton';
import { ErrorAlert } from '../../components/ErrorAlert';
import { Badge } from '../../components/Badge';
import { getErrorMessage } from '../../api/client';
import type { Submission } from '../../api/types';
import {
  ChevronLeft, Play, Loader2, CheckCircle2, XCircle, AlertTriangle,
  Sparkles, ChevronDown, ChevronUp, Terminal, FileCode2, Binary, Check,
  FolderTree, ShieldCheck,
} from 'lucide-react';

export const ExerciseDetailPage: React.FC = () => {
  const { resolvedTheme } = useTheme();
  const monacoTheme = resolvedTheme === 'eye' ? 'eye-theme' : resolvedTheme === 'light' ? 'light' : 'vs-dark';
  const { id } = useParams<{ id: string }>();
  const exerciseId = Number(id);

  const { environments, selectedEnvironment } = useEnvironment();

  const [code, setCode] = useState<string>('');
  const [codeInitialized, setCodeInitialized] = useState(false);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [showAI, setShowAI] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: exercise, isLoading, error } = useQuery({
    queryKey: ['exercise', exerciseId],
    queryFn: () => exercisesApi.get(exerciseId),
    enabled: !isNaN(exerciseId),
  });

  // Resolve active environment for this exercise
  const activeEnv = useMemo(() => {
    if (exercise?.environment_id) {
      const found = environments.find(e => e.id === exercise.environment_id);
      if (found) return found;
    }
    return selectedEnvironment;
  }, [exercise, environments, selectedEnvironment]);

  const isLinux = activeEnv?.slug === 'linux';
  const monacoLang = useMemo(() => getMonacoLanguageForEnvironment(activeEnv), [activeEnv]);
  const defaultFilename = useMemo(() => getFilenameForEnvironment(activeEnv), [activeEnv]);

  // Command limits for Linux command practice mode
  const lineCount = useMemo(() => (code ? code.split('\n').length : 0), [code]);
  const byteCount = useMemo(() => new Blob([code]).size, [code]);
  const isLimitExceeded = isLinux && (lineCount > 20 || byteCount > 2048);

  // Set initial code from starter or language template once exercise loads
  if (exercise && !codeInitialized) {
    const starter = exercise.starter_code || getStarterCodeForEnvironment(activeEnv);
    setCode(starter);
    setCodeInitialized(true);
  }

  const submitMutation = useMutation({
    mutationFn: () => submissionsApi.submit(exerciseId, code, activeEnv?.slug || 'python'),
    onSuccess: (data) => {
      setSubmission(data);
      setAiExplanation(null);
      setShowAI(false);
      setSubmitError(null);
    },
    onError: (err) => {
      setSubmitError(getErrorMessage(err));
    },
  });

  const fetchAI = useCallback(async () => {
    if (!submission) return;
    setAiLoading(true);
    setAiError(null);
    setShowAI(true);
    try {
      const res = await submissionsApi.getAiExplanation(submission.id);
      setAiExplanation(res.explanation);
    } catch (err) {
      setAiError(getErrorMessage(err));
    } finally {
      setAiLoading(false);
    }
  }, [submission]);

  if (isLoading) return <ExerciseDetailSkeleton />;
  if (error) return <ErrorAlert message={getErrorMessage(error)} />;
  if (!exercise) return null;

  const visibleTests = (exercise.test_cases || exercise.sample_test_cases || []).filter(t => !t.is_hidden);
  const isRunning = submitMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Link to="/exercises" className="flex items-center gap-1 text-sm text-[var(--color-text-muted)] hover:text-primary transition-colors">
          <ChevronLeft className="w-4 h-4" /> Exercises
        </Link>
        <span className="text-[var(--color-border-subtle)]">/</span>
        <span className="text-sm text-[var(--color-text-main)] truncate font-medium">Problem #{exercise.id}</span>
      </div>

      {/* Title Row */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-main)]">{exercise.title}</h1>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge variant={exercise.difficulty as 'beginner' | 'intermediate' | 'advanced'}>
              {exercise.difficulty}
            </Badge>
            <span className="text-xs text-[var(--color-text-muted)] border border-[var(--color-border-subtle)] rounded-full px-2.5 py-0.5">
              {exercise.topic}
            </span>
            <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-2.5 py-0.5 flex items-center gap-1">
              <Terminal className="w-3 h-3" />
              {activeEnv?.name || 'Python 3'}
            </span>
            {isLinux && (
              <span className="text-xs font-mono text-violet-400 bg-violet-500/10 border border-violet-500/20 rounded-full px-2.5 py-0.5">
                Command Practice Mode
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Left: Problem description + starting file tree + test cases */}
        <div className="xl:col-span-2 space-y-4">
          <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-2xl p-5 shadow-sm">
            <h2 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-3">Task Description</h2>
            <p className="text-[var(--color-text-main)] text-sm leading-relaxed whitespace-pre-wrap">{exercise.description}</p>
          </div>

          {/* Starting Filesystem Preview for Linux Command Practice */}
          {isLinux && exercise.file_tree_preview && (
            <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-3">
                <FolderTree className="w-4 h-4 text-cyan-400" />
                <span>Starting Filesystem</span>
              </div>
              <pre className="bg-[var(--color-bg-base)] border border-[var(--color-border-subtle)] rounded-xl p-3 text-xs text-themed font-mono overflow-x-auto whitespace-pre leading-relaxed">
                {exercise.file_tree_preview}
              </pre>
            </div>
          )}

          {/* Target Checks / Sample Test Cases */}
          {visibleTests.length > 0 && (
            <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-2xl p-5 shadow-sm">
              <h2 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-3">
                {isLinux ? 'Target Verification Checks' : 'Sample Test Cases'}
              </h2>
              <div className="space-y-3">
                {visibleTests.map((tc, i) => (
                  <div key={tc.id} className="bg-[var(--color-bg-base)] border border-[var(--color-border-subtle)] rounded-xl p-3 text-xs font-mono space-y-1.5">
                    {isLinux ? (
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-[var(--color-text-main)]">
                            {tc.description || `Check #${i + 1}`}
                          </span>
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20">
                            {tc.check_type || 'stdout_equals'}
                          </span>
                        </div>
                        {tc.target_path && (
                          <div className="text-[11px] text-[var(--color-text-muted)]">
                            Target: <span className="text-cyan-400">{tc.target_path}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <div>
                          <span className="text-[var(--color-text-muted)]">Input {i + 1}: </span>
                          <span className="text-[var(--color-text-main)]">{tc.input || tc.input_text || '(none)'}</span>
                        </div>
                        <div>
                          <span className="text-[var(--color-text-muted)]">Expected: </span>
                          <span className="text-emerald-400">{tc.expected_output}</span>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submission results panel */}
          {submission && (
            <SubmissionPanel
              submission={submission}
              isLinux={isLinux}
              aiExplanation={aiExplanation}
              aiLoading={aiLoading}
              aiError={aiError}
              showAI={showAI}
              onFetchAI={fetchAI}
              onToggleAI={() => setShowAI(v => !v)}
            />
          )}
        </div>

        {/* Right: Terminal Editor or Monaco Editor + submit button */}
        <div className="xl:col-span-3 space-y-4">
          {isLinux ? (
            /* Terminal-Styled Command Editor for Linux */
            <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-2xl overflow-hidden shadow-lg">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--color-border-subtle)] bg-[#0d1117] text-white">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-violet-400" />
                  <span className="text-xs font-mono font-semibold">{defaultFilename}</span>
                  <span className="text-[11px] text-gray-400 font-mono">({activeEnv?.name})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[11px] font-mono ${lineCount > 20 ? 'text-rose-400 font-bold' : 'text-gray-400'}`}>
                    {lineCount}/20 lines
                  </span>
                  <span className={`text-[11px] font-mono ${byteCount > 2048 ? 'text-rose-400 font-bold' : 'text-gray-400'}`}>
                    {byteCount}/2048 B
                  </span>
                  <div className="flex gap-1.5 ml-2">
                    <span className="w-2.5 h-2.5 bg-red-500/60 rounded-full" />
                    <span className="w-2.5 h-2.5 bg-amber-500/60 rounded-full" />
                    <span className="w-2.5 h-2.5 bg-emerald-500/60 rounded-full" />
                  </div>
                </div>
              </div>

              <div className="bg-[#090d16] p-4 font-mono text-sm min-h-[400px]">
                <div className="flex gap-3">
                  {/* Line numbers + prompt */}
                  <div className="select-none text-gray-600 text-right font-mono text-xs leading-6 pr-2 border-r border-white/10 shrink-0">
                    {Array.from({ length: Math.max(lineCount, 14) }).map((_, i) => (
                      <div key={i} className="flex items-center justify-end gap-1.5">
                        <span className="text-gray-600 w-4">{i + 1}</span>
                        <span className="text-violet-400/70">$</span>
                      </div>
                    ))}
                  </div>
                  {/* Plain-text terminal command textarea */}
                  <textarea
                    data-testid="linux-command-editor"
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    rows={Math.max(lineCount, 14)}
                    placeholder="# Type your bash commands here (e.g. ls -la, pwd)..."
                    className="w-full bg-transparent text-emerald-300 font-mono text-xs md:text-sm leading-6 resize-none focus:outline-none placeholder:text-gray-600 min-h-[350px]"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Monaco Editor for Code Environments (Python, C, Java) */
            <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-2xl overflow-hidden shadow-lg">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-base)]">
                <div className="flex items-center gap-2">
                  <FileCode2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-[var(--color-text-main)] font-mono font-semibold">{defaultFilename}</span>
                  <span className="text-[11px] text-[var(--color-text-muted)] font-mono">({activeEnv?.name})</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 bg-red-500/50 rounded-full" />
                  <span className="w-2.5 h-2.5 bg-amber-500/50 rounded-full" />
                  <span className="w-2.5 h-2.5 bg-emerald-500/50 rounded-full" />
                </div>
              </div>
              <Editor
                height="450px"
                language={monacoLang}
                value={code}
                onChange={v => setCode(v ?? '')}
                theme={monacoTheme}
                beforeMount={configureMonacoThemes}
                options={{
                  fontSize: 14,
                  minimap: { enabled: false },
                  lineNumbers: 'on',
                  wordWrap: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 4,
                }}
              />
            </div>
          )}

          {isLimitExceeded && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Command script exceeds limits: maximum 20 lines and 2 KB allowed.</span>
            </div>
          )}

          {submitError && (
            <ErrorAlert message={submitError} onDismiss={() => setSubmitError(null)} />
          )}

          <button
            onClick={() => submitMutation.mutate()}
            disabled={isRunning || !code.trim() || isLimitExceeded}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-2xl shadow-lg transition-all"
          >
            {isRunning ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> {isLinux ? 'Executing in Linux Sandbox…' : 'Compiling & Running tests…'}</>
            ) : (
              <><Play className="w-5 h-5" /> {isLinux ? 'Run Commands' : 'Submit & Grade'}</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

interface SubmissionPanelProps {
  submission: Submission;
  isLinux?: boolean;
  aiExplanation: string | null;
  aiLoading: boolean;
  aiError: string | null;
  showAI: boolean;
  onFetchAI: () => void;
  onToggleAI: () => void;
}

const SubmissionPanel: React.FC<SubmissionPanelProps> = ({
  submission, isLinux, aiExplanation, aiLoading, aiError, showAI, onFetchAI, onToggleAI
}) => {
  const passed = submission.status === 'passed';
  const isCompileError = submission.status === 'compile_error';
  const isError = submission.status === 'error' || submission.status === 'timeout';

  const hasCompileOutput = Boolean(submission.compile_output || isCompileError);
  const [activeTab, setActiveTab] = useState<'run' | 'compile'>(isCompileError ? 'compile' : 'run');
  const [linuxTab, setLinuxTab] = useState<'stdout' | 'stderr'>('stdout');

  return (
    <div className={`bg-[var(--color-bg-surface)] border rounded-2xl p-5 space-y-4 shadow-lg ${
      passed ? 'border-emerald-500/40' : isCompileError ? 'border-amber-500/50' : 'border-rose-500/40'
    }`}>
      {/* Status banner */}
      <div className={`flex items-center gap-2 ${
        passed ? 'text-emerald-400' : isCompileError ? 'text-amber-400' : isError ? 'text-amber-400' : 'text-rose-400'
      }`}>
        {passed ? (
          <CheckCircle2 className="w-5 h-5" />
        ) : isCompileError ? (
          <Binary className="w-5 h-5" />
        ) : isError ? (
          <AlertTriangle className="w-5 h-5" />
        ) : (
          <XCircle className="w-5 h-5" />
        )}
        <span className="font-semibold capitalize">
          {submission.status === 'compile_error' ? 'Compilation Error' : submission.status}
        </span>
        <span className="ml-auto text-xs text-[var(--color-text-muted)]">
          {submission.passed_count}/{submission.total_count} {isLinux ? 'checks passed' : 'tests passed'}
        </span>
      </div>

      {/* Linux Per-Check Results */}
      {isLinux && submission.check_results && submission.check_results.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide font-semibold">
            Verification Results
          </p>
          <div className="space-y-2">
            {submission.check_results.map((check, idx) => (
              <div
                key={check.id || idx}
                className={`p-3 rounded-xl border text-xs font-mono space-y-1 ${
                  check.passed
                    ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/5 border-rose-500/20 text-rose-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold">
                    {check.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                    <span>{check.description}</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/5 border border-white/10 shrink-0">
                    {check.check_type}
                  </span>
                </div>
                {check.target_path && (
                  <div className="text-[11px] text-[var(--color-text-muted)] pl-6">
                    Path: <span className="text-cyan-400">{check.target_path}</span>
                  </div>
                )}
                {check.message && (
                  <div className="text-[11px] text-themed-muted pl-6 italic">
                    {check.message}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Output Sections */}
      {isLinux ? (
        /* Linux Output Tabs (stdout vs stderr) */
        <div className="space-y-2 pt-2 border-t border-[var(--color-border-subtle)]">
          <div className="flex border-b border-[var(--color-border-subtle)] gap-2">
            <button
              onClick={() => setLinuxTab('stdout')}
              className={`pb-2 text-xs font-semibold px-2 border-b-2 transition-colors ${
                linuxTab === 'stdout'
                  ? 'border-primary text-[var(--color-text-main)]'
                  : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
              }`}
            >
              Command Output (stdout)
            </button>
            <button
              onClick={() => setLinuxTab('stderr')}
              className={`pb-2 text-xs font-semibold px-2 border-b-2 transition-colors flex items-center gap-1.5 ${
                linuxTab === 'stderr'
                  ? 'border-primary text-[var(--color-text-main)]'
                  : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
              }`}
            >
              <span>Error Output (stderr)</span>
              {Boolean(submission.stderr?.trim()) && (
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
              )}
            </button>
          </div>

          {linuxTab === 'stdout' ? (
            <pre className="bg-[#090d16] border border-white/10 rounded-xl p-3 text-xs text-emerald-400 overflow-x-auto whitespace-pre-wrap font-mono max-h-48 leading-relaxed">
              {submission.stdout?.trim() || '(No standard output)'}
            </pre>
          ) : (
            <pre className="bg-[#090d16] border border-white/10 rounded-xl p-3 text-xs text-rose-300 overflow-x-auto whitespace-pre-wrap font-mono max-h-48 leading-relaxed">
              {submission.stderr?.trim() || '(No standard error)'}
            </pre>
          )}
        </div>
      ) : (
        /* Code Environment (Python, C, Java) Tabs: Run Output vs Compile Output */
        <>
          {hasCompileOutput && (
            <div className="flex border-b border-[var(--color-border-subtle)] gap-2">
              <button
                onClick={() => setActiveTab('run')}
                className={`pb-2 text-xs font-semibold px-2 border-b-2 transition-colors ${
                  activeTab === 'run'
                    ? 'border-primary text-[var(--color-text-main)]'
                    : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
                }`}
              >
                Run Output
              </button>
              <button
                onClick={() => setActiveTab('compile')}
                className={`pb-2 text-xs font-semibold px-2 border-b-2 transition-colors flex items-center gap-1 ${
                  activeTab === 'compile'
                    ? 'border-primary text-[var(--color-text-main)]'
                    : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
                }`}
              >
                <span>Compile Output</span>
                {isCompileError && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                )}
              </button>
            </div>
          )}

          {activeTab === 'compile' && hasCompileOutput ? (
            <div data-testid="compile-output-pane">
              <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide mb-1 font-semibold">Compiler Diagnostics</p>
              <pre className="bg-[var(--color-bg-base)] border border-[var(--color-border-subtle)] rounded-xl p-3 text-xs text-amber-300 overflow-x-auto whitespace-pre-wrap font-mono max-h-48 leading-relaxed">
                {submission.compile_output || submission.output || 'No compiler errors recorded.'}
              </pre>
            </div>
          ) : (
            submission.output && (
              <div data-testid="run-output-pane">
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide mb-1 font-semibold">Standard Output / Details</p>
                <pre className="bg-[var(--color-bg-base)] border border-[var(--color-border-subtle)] rounded-xl p-3 text-xs text-[var(--color-text-main)] overflow-x-auto whitespace-pre-wrap font-mono max-h-48 leading-relaxed">
                  {submission.output}
                </pre>
              </div>
            )
          )}
        </>
      )}

      {/* AI Explanation */}
      {(!passed) && (
        <div className="pt-2 border-t border-[var(--color-border-subtle)]">
          <button
            onClick={aiExplanation ? onToggleAI : onFetchAI}
            className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            {aiLoading ? 'Analyzing error with AI…' : 'AI Error Explanation'}
            {aiExplanation && (showAI ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
          </button>

          {showAI && (
            <div className="mt-3">
              {aiLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-3 w-3/5" />
                </div>
              ) : aiError ? (
                <ErrorAlert message={aiError} variant="warning" />
              ) : aiExplanation ? (
                <div className="bg-primary-950/40 border border-primary-500/40 rounded-xl p-4 text-sm text-primary-100 leading-relaxed">
                  {aiExplanation}
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const ExerciseDetailSkeleton: React.FC = () => (
  <div className="space-y-6 animate-pulse">
    <Skeleton className="h-4 w-40" />
    <Skeleton className="h-8 w-2/3" />
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
      <div className="xl:col-span-2 space-y-4">
        <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-2xl p-5 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-3 w-full" />)}
        </div>
      </div>
      <div className="xl:col-span-3">
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    </div>
  </div>
);

export default ExerciseDetailPage;

