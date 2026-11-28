import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { quizzesApi } from '../../api/services';
import { Skeleton } from '../../components/Skeleton';
import { ErrorAlert } from '../../components/ErrorAlert';
import { getErrorMessage } from '../../api/client';
import type { QuizAttemptStart, QuizAttemptResult } from '../../api/types';
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export const QuizAttemptPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const quizId = Number(id);

  const [attempt, setAttempt] = useState<QuizAttemptStart | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const startMutation = useMutation({
    mutationFn: () => quizzesApi.startAttempt(quizId),
    onSuccess: (data) => setAttempt(data),
    onError: (err) => setStartError(getErrorMessage(err)),
  });

  const submitMutation = useMutation({
    mutationFn: () => quizzesApi.submitAttempt(quizId, attempt!.attempt_id, answers),
    onSuccess: (data) => setResult(data),
    onError: (err) => setSubmitError(getErrorMessage(err)),
  });

  useEffect(() => {
    startMutation.mutate();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  if (startMutation.isPending) return (
    <div className="max-w-2xl mx-auto space-y-4 py-10">
      <Skeleton className="h-6 w-1/2" />
      {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}
    </div>
  );

  if (startError) return (
    <div className="max-w-2xl mx-auto space-y-4 py-10">
      <Link to="/quizzes" className="flex items-center gap-1 text-sm text-slate-400 hover:text-indigo-400">
        <ChevronLeft className="w-4 h-4" /> Quizzes
      </Link>
      <ErrorAlert message={startError} />
    </div>
  );

  if (result) return (
    <QuizResults
      result={result}
      onRetry={() => {
        setResult(null);
        setAttempt(null);
        setAnswers({});
        setCurrentQ(0);
        startMutation.mutate();
      }}
    />
  );

  if (!attempt) return null;

  const q = attempt.questions[currentQ];
  const total = attempt.questions.length;
  const answered = Object.keys(answers).length;
  const allAnswered = answered === total;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link to="/quizzes" className="flex items-center gap-1 text-sm text-slate-400 hover:text-indigo-400">
        <ChevronLeft className="w-4 h-4" /> Quizzes
      </Link>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Question {currentQ + 1} of {total}</span>
          <span>{answered} answered</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-2">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQ + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
        <p className="text-lg font-medium text-slate-100 leading-snug">{q.prompt || q.question_text}</p>
        <div className="space-y-2">
          {(q.choices || q.options || []).map((choice, idx) => {
            const selected = answers[q.id] === idx;
            return (
              <button
                key={idx}
                onClick={() => setAnswers(prev => ({ ...prev, [q.id]: idx }))}
                className={`w-full text-left rounded-xl px-4 py-3 text-sm border transition-all ${
                  selected
                    ? 'border-indigo-500 bg-indigo-950/60 text-indigo-200'
                    : 'border-slate-700 bg-slate-800/40 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                }`}
              >
                <span className={`inline-block w-6 h-6 rounded-full border text-center text-xs leading-5 mr-3 font-semibold ${
                  selected ? 'border-indigo-400 bg-indigo-600 text-white' : 'border-slate-600 text-slate-500'
                }`}>
                  {String.fromCharCode(65 + idx)}
                </span>
                {choice}
              </button>
            );
          })}
        </div>
      </div>

      {submitError && <ErrorAlert message={submitError} onDismiss={() => setSubmitError(null)} />}

      {/* Nav buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => setCurrentQ(c => c - 1)}
          disabled={currentQ === 0}
          className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Prev
        </button>

        {currentQ < total - 1 ? (
          <button
            onClick={() => setCurrentQ(c => c + 1)}
            className="flex-1 flex items-center justify-center gap-1 px-4 py-2 rounded-xl text-sm bg-indigo-700 hover:bg-indigo-600 text-white transition-colors"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => submitMutation.mutate()}
            disabled={!allAnswered || submitMutation.isPending}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors font-semibold"
          >
            {submitMutation.isPending
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting…</>
              : 'Submit Quiz'}
          </button>
        )}
      </div>
    </div>
  );
};

const QuizResults: React.FC<{ result: QuizAttemptResult; onRetry: () => void }> = ({ result, onRetry }) => {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link to="/quizzes" className="flex items-center gap-1 text-sm text-slate-400 hover:text-indigo-400">
        <ChevronLeft className="w-4 h-4" /> All Quizzes
      </Link>

      {/* Score banner */}
      <div className={`rounded-2xl p-6 text-center space-y-2 border ${
        result.passed ? 'bg-emerald-950/30 border-emerald-700' : 'bg-red-950/30 border-red-800'
      }`}>
        <div className={`text-5xl font-bold ${result.passed ? 'text-emerald-400' : 'text-red-400'}`}>
          {Math.round(result.score_percent)}%
        </div>
        <div className={`text-lg font-semibold ${result.passed ? 'text-emerald-300' : 'text-red-300'}`}>
          {result.passed ? '🎉 Passed!' : '😕 Not quite — keep practicing!'}
        </div>
        <p className="text-sm text-slate-400">
          {result.questions.filter(q => q.is_correct).length} / {result.questions.length} correct
        </p>
      </div>

      {/* Per-question feedback */}
      <div className="space-y-3">
        {result.questions.map((qf, i) => (
          <div
            key={qf.question_id}
            className={`bg-slate-900 border rounded-xl overflow-hidden ${
              qf.is_correct ? 'border-emerald-800' : 'border-red-900'
            }`}
          >
            <button
              className="w-full flex items-center justify-between p-4 text-left"
              onClick={() => setExpanded(expanded === i ? null : i)}
            >
              <div className="flex items-center gap-3 min-w-0">
                {qf.is_correct
                  ? <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  : <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />}
                <span className="text-sm text-slate-200 truncate">Question {i + 1}</span>
              </div>
              <span className="text-xs text-slate-500 flex-shrink-0">
                Your: {String.fromCharCode(65 + (qf.selected_idx ?? qf.selected_option ?? 0))} · Correct: {String.fromCharCode(65 + (qf.correct_idx ?? qf.correct_option ?? 0))}
              </span>
            </button>
            {expanded === i && qf.explanation && (
              <div className="px-4 pb-4">
                <div className="bg-slate-800/60 rounded-xl p-3 text-sm text-slate-300">
                  {qf.explanation}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onRetry}
          className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-indigo-700 hover:bg-indigo-600 text-white transition-colors"
        >
          Try Again
        </button>
        <Link
          to="/quizzes"
          className="flex-1 text-center py-2.5 rounded-xl text-sm font-semibold border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
        >
          All Quizzes
        </Link>
      </div>
    </div>
  );
};

export default QuizAttemptPage;
