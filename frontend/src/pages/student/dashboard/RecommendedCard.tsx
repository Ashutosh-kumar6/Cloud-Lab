import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Zap, AlertCircle, BookOpen } from 'lucide-react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { SectionHeader } from '../../../components/ui/SectionHeader';
import { Badge } from '../../../components/ui/Badge';
import { progressApi } from '../../../api/services';
import { useEnvironment } from '../../../context/EnvironmentContext';
import { getErrorMessage } from '../../../api/client';

export const RecommendedCard: React.FC = () => {
  const { selectedEnvironment } = useEnvironment();
  const { data: recs, isLoading, error } = useQuery({
    queryKey: ['recommendations', 'me', selectedEnvironment?.id],
    queryFn: () => progressApi.getRecommendations(selectedEnvironment?.id),
  });


  const items = recs?.recommended_exercises ?? [];

  return (
    <GlassCard>
      <SectionHeader title="Recommended for You" icon={Zap} viewAllHref="/exercises" />

      {isLoading && (
        <div className="space-y-3 animate-pulse" aria-label="Loading recommendations">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-14 rounded-xl" />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div className="flex items-start gap-2 text-accent-rose text-sm py-2" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
          <span>Couldn't load recommendations: {getErrorMessage(error)}</span>
        </div>
      )}

      {!isLoading && !error && items.length === 0 && (
        <div className="flex items-center gap-2 text-slate-500 text-sm py-6">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>No recommendations yet — submit some exercises first!</span>
        </div>
      )}

      {!isLoading && !error && items.length > 0 && (
        <div className="space-y-2">
          {items.slice(0, 4).map((ex) => (
            <Link
              key={ex.exercise_id}
              to={`/exercises/${ex.exercise_id}`}
              className="flex items-start justify-between gap-2 p-3 rounded-xl
                         bg-white/3 hover:bg-white/8 border border-white/5 hover:border-white/12
                         transition-all group"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-200 group-hover:text-white truncate transition-colors">
                  {ex.title}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{ex.reason}</p>
              </div>
              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <Badge variant={ex.difficulty as any}>{ex.difficulty}</Badge>
                <span className="text-[10px] text-slate-600">{ex.topic}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Weak topics */}
      {recs?.weak_topics && recs.weak_topics.length > 0 && (
        <div className="mt-4 pt-3 border-t border-white/8">
          <p className="text-xs font-semibold text-slate-400 mb-2">Focus Areas</p>
          <div className="flex flex-wrap gap-1.5">
            {recs.weak_topics.map((t) => (
              <span
                key={t.topic}
                className="text-xs px-2 py-0.5 rounded-full bg-accent-rose/10 border border-accent-rose/20 text-accent-rose"
              >
                {t.topic} · {Math.round(t.exercise_pass_rate * 100)}%
              </span>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
};
