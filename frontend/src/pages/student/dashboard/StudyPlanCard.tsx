import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { CalendarDays, AlertCircle } from 'lucide-react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { SectionHeader } from '../../../components/ui/SectionHeader';
import { Badge } from '../../../components/ui/Badge';
import { progressApi, exercisesApi } from '../../../api/services';
import { useEnvironment } from '../../../context/EnvironmentContext';
import { getErrorMessage } from '../../../api/client';

export const StudyPlanCard: React.FC = () => {
  const { selectedEnvironment } = useEnvironment();
  const { data: recs, isLoading: recsLoading, error: recsError } = useQuery({
    queryKey: ['recommendations', 'me', selectedEnvironment?.id],
    queryFn: () => progressApi.getRecommendations(selectedEnvironment?.id),
  });

  const { data: exercises } = useQuery({
    queryKey: ['exercises', 'list', selectedEnvironment?.id],
    queryFn: () => exercisesApi.list({ environment_id: selectedEnvironment?.id }),
  });


  const isLoading = recsLoading;
  const error = recsError;

  // Build plan from recommended exercises (first 3)
  const plan = recs?.recommended_exercises?.slice(0, 3).map((r, i) => ({
    id: r.exercise_id,
    title: r.title,
    topic: r.topic,
    difficulty: r.difficulty,
    day: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : 'Day 3',
  })) ?? [];

  // Fill remaining slots with exercises from the exercises list (not already in plan)
  const planIds = new Set(plan.map((p) => p.id));
  const fillItems = exercises
    ?.filter((e) => !planIds.has(e.id))
    .slice(0, 3 - plan.length)
    .map((e, i) => ({
      id: e.id,
      title: e.title,
      topic: e.topic,
      difficulty: e.difficulty,
      day: `Day ${plan.length + i + 1}`,
    })) ?? [];

  const allPlan = [...plan, ...fillItems].slice(0, 3);

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-3">
        <SectionHeader title="Study Plan" icon={CalendarDays} />
        <Badge variant="cyan">Suggested</Badge>
      </div>

      {isLoading && (
        <div className="space-y-2 animate-pulse" aria-label="Loading study plan">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-12 rounded-lg" />)}
        </div>
      )}

      {!isLoading && error && (
        <div className="flex items-start gap-2 text-accent-rose text-sm py-2" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
          <span>{getErrorMessage(error)}</span>
        </div>
      )}

      {!isLoading && !error && allPlan.length === 0 && (
        <p className="text-sm text-slate-500 py-4 text-center">
          Complete some exercises to generate a personalised study plan.
        </p>
      )}

      {!isLoading && !error && allPlan.length > 0 && (
        <div className="space-y-2">
          {allPlan.map((item) => (
            <Link
              key={item.id}
              to={`/exercises/${item.id}`}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-white/3 hover:bg-white/8
                         border border-white/5 hover:border-white/12 transition-all group"
            >
              <div className="w-14 text-center flex-shrink-0">
                <span className={`text-xs font-semibold ${
                  item.day === 'Today' ? 'text-accent-cyan' :
                  item.day === 'Tomorrow' ? 'text-primary-light' : 'text-slate-500'
                }`}>
                  {item.day}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 group-hover:text-white truncate transition-colors">
                  {item.title}
                </p>
                <p className="text-xs text-slate-500">{item.topic}</p>
              </div>
              <Badge variant={item.difficulty as any} className="flex-shrink-0 text-[10px]">
                {item.difficulty}
              </Badge>
            </Link>
          ))}
        </div>
      )}
    </GlassCard>
  );
};
