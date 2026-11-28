import React from 'react';
import { Puzzle } from 'lucide-react';
import { GlassCard } from '../../../components/ui/GlassCard';
import { Badge } from '../../../components/ui/Badge';
import { GradientButton } from '../../../components/ui/GradientButton';

/**
 * Challenge Zone card — placeholder for future competitive coding features.
 * Clearly marked as "Coming soon" with a disabled button.
 * No backend endpoint; no fake data.
 */
export const ChallengeZoneCard: React.FC = () => (
  <GlassCard className="relative overflow-hidden">
    {/* Background decorative glow */}
    <div
      className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-accent-cyan/5 pointer-events-none"
      aria-hidden="true"
    />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-500/15 flex items-center justify-center">
            <Puzzle className="w-4 h-4 text-purple-300" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold text-white">Challenge Zone</span>
        </div>
        <Badge variant="coming-soon">Coming Soon</Badge>
      </div>

      <p className="text-xs text-slate-400 mb-4 leading-relaxed">
        Compete in timed coding challenges, climb the leaderboard, and earn achievement badges.
        Launching soon!
      </p>

      <GradientButton
        disabled
        variant="outline"
        size="sm"
        fullWidth
        className="opacity-50 cursor-not-allowed"
        aria-disabled="true"
        title="Challenge Zone is coming soon"
      >
        Play Now — Coming Soon
      </GradientButton>
    </div>
  </GlassCard>
);
