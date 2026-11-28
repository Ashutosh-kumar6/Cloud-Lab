import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Flame, ArrowRight } from 'lucide-react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { ProgressBar } from '../../../components/ui/ProgressBar';
import { GradientButton } from '../../../components/ui/GradientButton';
import { HeroIllustration } from '../../../components/ui/HeroIllustration';
import { useAuth } from '../../../auth/AuthContext';
import { progressApi } from '../../../api/services';
import {
  calculateXP,
  calculateLevel,
  levelProgressPercent,
  xpInCurrentLevel,
  xpToNextLevel,
  TODAY_GOAL_COUNT,
} from '../../../utils/xp';

export const HeroSection: React.FC = () => {
  const { user } = useAuth();
  const displayName = user?.email?.split('@')[0] ?? 'Developer';

  const { data: progress, isLoading } = useQuery({
    queryKey: ['progress', 'me'],
    queryFn: () => progressApi.getMyProgress(),
  });

  // Derive XP — totalQuizScore approximated from per_topic average scores
  const totalQuizScore = progress?.per_topic?.reduce(
    (sum, t) => sum + (t.quizzes_taken > 0 ? t.average_quiz_score : 0),
    0
  ) ?? 0;
  const xp = calculateXP(progress?.passed_submissions ?? 0, totalQuizScore);
  const level = calculateLevel(xp);
  const lvlPct = levelProgressPercent(xp);
  const xpInLvl = xpInCurrentLevel(xp);
  const xpToNext = xpToNextLevel(xp);

  // Today's goal — derived from streak (streak > 0 means coded today)
  // We use min(streak,1) as a proxy since we don't have per-day submission list in this endpoint
  const todayPassed = progress?.current_streak_days != null && progress.current_streak_days > 0 ? 1 : 0;
  const todayPct = Math.min(100, Math.round((todayPassed / TODAY_GOAL_COUNT) * 100));

  return (
    <GlassCard padding="none" className="overflow-hidden">
      <div className="flex flex-col md:flex-row items-stretch gap-0">
        {/* Left: greeting + XP */}
        <div className="flex-1 p-6">
          {/* Greeting */}
          <p className="text-sm text-slate-400 mb-1">Code. Run. Learn in the cloud.</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
            Welcome back,{' '}
            <span className="gradient-text capitalize">{displayName}</span> 👋
          </h1>
          <p className="text-slate-400 text-sm mb-5">
            {progress?.current_streak_days
              ? `You're on a ${progress.current_streak_days}-day streak. Keep it up!`
              : "Start solving exercises to build your streak."}
          </p>

          {/* Level / XP bar */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-primary-light uppercase tracking-wide">Level {level}</span>
                <span className="text-xs text-slate-500">·</span>
                <span className="text-xs text-slate-400">{xp.toLocaleString()} XP total</span>
              </div>
              <span className="text-xs text-slate-400">{xpInLvl} / {xpToNext + xpInLvl} to Level {level + 1}</span>
            </div>
            {isLoading ? (
              <div className="skeleton h-2 w-full" aria-label="Loading XP bar" />
            ) : (
              <ProgressBar
                value={lvlPct}
                height="sm"
                aria-label={`Level ${level} progress: ${lvlPct}%`}
              />
            )}
          </div>

          {/* Today's goal card */}
          <div className="glass rounded-xl p-4 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <Flame className="w-4 h-4 text-accent-amber" aria-hidden="true" />
                <span className="text-sm font-semibold text-white">Today's Goal</span>
              </div>
              <ProgressBar
                value={todayPct}
                colorClass="bg-gradient-to-r from-accent-amber to-accent-green"
                height="xs"
                aria-label={`Today's goal: ${todayPassed} of ${TODAY_GOAL_COUNT} exercises passed`}
              />
              <p className="text-xs text-slate-500 mt-1.5">
                {todayPassed}/{TODAY_GOAL_COUNT} exercises passed today
              </p>
            </div>
            <Link to="/exercises">
              <GradientButton size="sm" aria-label="Continue practice">
                Continue
                <ArrowRight className="inline w-3.5 h-3.5 ml-1" aria-hidden="true" />
              </GradientButton>
            </Link>
          </div>
        </div>

        {/* Right: illustration */}
        <div
          className="hidden md:flex items-center justify-center p-4 w-56 flex-shrink-0
                     bg-gradient-to-br from-primary/10 to-accent-cyan/5"
          aria-hidden="true"
        >
          <HeroIllustration className="max-w-full max-h-48" />
        </div>
      </div>
    </GlassCard>
  );
};
