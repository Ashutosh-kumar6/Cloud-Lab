import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Code2, AlertCircle, BookOpen } from 'lucide-react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { SectionHeader } from '../../../components/ui/SectionHeader';
import { Badge } from '../../../components/ui/Badge';
import { GradientButton } from '../../../components/ui/GradientButton';
import { exercisesApi } from '../../../api/services';
import { useEnvironment } from '../../../context/EnvironmentContext';
import { getErrorMessage } from '../../../api/client';

export const CodingPracticeCard: React.FC = () => {
  const { selectedEnvironment } = useEnvironment();
  const { data: exercises, isLoading, error } = useQuery({
    queryKey: ['exercises', 'list', selectedEnvironment?.id],
    queryFn: () => exercisesApi.list({ environment_id: selectedEnvironment?.id }),
  });


  const featured = exercises?.[0];

  return (
    <GlassCard>
      <SectionHeader title="Coding Practice" icon={Code2} viewAllHref="/exercises" />

      {isLoading && (
        <div className="space-y-3 animate-pulse" aria-label="Loading exercise">
          <div className="skeleton h-5 w-3/4" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-9 w-full mt-2" />
        </div>
      )}

      {!isLoading && error && (
        <div className="flex items-start gap-2 text-accent-rose text-sm py-2" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
          <span>Couldn't load exercises: {getErrorMessage(error)}</span>
        </div>
      )}

      {!isLoading && !error && !featured && (
        <div className="flex items-center gap-2 text-slate-500 text-sm py-6">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>No exercises available yet.</span>
        </div>
      )}

      {!isLoading && !error && featured && (
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold text-white leading-snug truncate">{featured.title}</p>
              <p className="text-xs text-slate-400 mt-0.5">{featured.topic}</p>
            </div>
            <Badge variant={featured.difficulty as any} className="flex-shrink-0">
              {featured.difficulty}
            </Badge>
          </div>

          {featured.description && (
            <p className="text-xs text-slate-500 line-clamp-2">{featured.description}</p>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-slate-500">
              {exercises!.length} exercise{exercises!.length !== 1 ? 's' : ''} available
            </span>
            <Link to={`/exercises/${featured.id}`}>
              <GradientButton size="sm">Start Problem</GradientButton>
            </Link>
          </div>
        </div>
      )}
    </GlassCard>
  );
};
