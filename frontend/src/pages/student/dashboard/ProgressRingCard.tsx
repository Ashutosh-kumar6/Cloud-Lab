import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, AlertCircle } from 'lucide-react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { SectionHeader } from '../../../components/ui/SectionHeader';
import { RingProgress } from '../../../components/ui/RingProgress';
import { progressApi, notesApi, filesApi, quizzesApi } from '../../../api/services';
import { getErrorMessage } from '../../../api/client';

interface LegendItemProps {
  color: string;
  label: string;
  value: string;
}

const LegendItem: React.FC<LegendItemProps> = ({ color, label, value }) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-2 min-w-0">
      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
      <span className="text-xs text-slate-400 truncate">{label}</span>
    </div>
    <span className="text-xs font-semibold text-white flex-shrink-0">{value}</span>
  </div>
);

export const ProgressRingCard: React.FC = () => {
  const { data: progress, isLoading: progLoading, error: progError } = useQuery({
    queryKey: ['progress', 'me'],
    queryFn: () => progressApi.getMyProgress(),
    staleTime: 60_000,
  });

  const { data: notes } = useQuery({
    queryKey: ['notes'],
    queryFn: () => notesApi.list(),
    staleTime: 60_000,
  });

  const { data: files } = useQuery({
    queryKey: ['files'],
    queryFn: filesApi.list,
    staleTime: 60_000,
  });

  const { data: quizzes } = useQuery({
    queryKey: ['quizzes'],
    queryFn: () => quizzesApi.list(),
    staleTime: 60_000,
  });

  const isLoading = progLoading;
  const error = progError;

  // Real data calculations
  // 1. Coding %: percentage of available exercises completed
  const codingPct =
    progress?.per_topic && progress.per_topic.length > 0
      ? Math.round(
          progress.per_topic.reduce(
            (sum, t) =>
              sum + (t.total_exercises > 0 ? t.completed_exercises / t.total_exercises : 0),
            0
          ) / progress.per_topic.length * 100
        )
      : 0;

  // 2. Quiz %: average quiz score across completed quizzes
  const topicsWithQuizzes = progress?.per_topic?.filter((t) => t.quizzes_taken > 0) ?? [];
  const quizPct =
    topicsWithQuizzes.length > 0
      ? Math.round(
          topicsWithQuizzes.reduce((sum, t) => sum + t.average_quiz_score, 0) /
            topicsWithQuizzes.length
        )
      : 0;

  // 3. Real counts
  const notesCount = notes?.length ?? 0;
  const filesCount = files?.length ?? 0;
  const quizzesTaken = progress?.per_topic?.reduce((sum, t) => sum + t.quizzes_taken, 0) ?? 0;
  const totalQuizzes = quizzes?.length ?? 0;

  // Calculate composite progress percentage (Coding + Quiz + Notes activity)
  const notesProgressPct = Math.min(100, notesCount * 25); // 4 notes = 100% activity
  const overall = Math.round(
    codingPct * 0.5 + quizPct * 0.3 + (notesProgressPct > 0 ? Math.min(100, notesProgressPct) : 0) * 0.2
  );

  return (
    <GlassCard>
      <SectionHeader title="Your Progress" icon={BarChart3} />

      {isLoading && (
        <div className="flex items-center justify-center py-6" aria-label="Loading progress">
          <div className="skeleton w-24 h-24 rounded-full" />
        </div>
      )}

      {!isLoading && error && (
        <div className="flex items-start gap-2 text-accent-rose text-sm py-2" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
          <span>Couldn't load progress: {getErrorMessage(error)}</span>
        </div>
      )}

      {!isLoading && !error && (
        <div className="flex items-center gap-6">
          {/* Ring */}
          <div className="flex-shrink-0">
            <RingProgress
              value={overall}
              size={90}
              stroke={9}
              color="var(--color-primary)"
              aria-label={`Overall progress: ${overall}%`}
            >
              <div className="text-center">
                <span className="text-lg font-bold text-white">{overall}%</span>
                <span className="block text-[9px] text-slate-400 -mt-0.5">Overall</span>
              </div>
            </RingProgress>
          </div>

          {/* Legend with real counts and metrics */}
          <div className="flex-1 space-y-2.5">
            <LegendItem color="var(--color-primary)" label="Coding" value={`${codingPct}%`} />
            <LegendItem
              color="var(--color-accent-cyan)"
              label="Quizzes"
              value={totalQuizzes > 0 ? `${quizzesTaken}/${totalQuizzes}` : `${quizPct}%`}
            />
            <LegendItem color="var(--color-accent-green)" label="Notes" value={`${notesCount} saved`} />
            <LegendItem color="var(--color-accent-amber)" label="Files" value={`${filesCount} files`} />
          </div>
        </div>
      )}
    </GlassCard>
  );
};
