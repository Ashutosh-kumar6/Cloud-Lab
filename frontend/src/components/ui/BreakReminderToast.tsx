import React from 'react';
import { Eye, X, Coffee } from 'lucide-react';
import { useTheme } from '../../theme/ThemeContext';

export const BreakReminderToast: React.FC = () => {
  const { showBreakToast, dismissBreakToast } = useTheme();

  if (!showBreakToast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-slide-in-up"
    >
      <div className="glass shadow-xl p-4 rounded-2xl border border-[var(--color-border-card)] flex items-start gap-3 bg-[var(--color-bg-surface)] text-[var(--color-text-main)]">
        <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
          <Coffee className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="font-semibold text-sm text-[var(--color-text-main)]">Eye Comfort Reminder</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-accent-green/15 text-accent-green font-medium">
              20-20-20
            </span>
          </div>
          <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
            You've been focused for a while. Look at something 20 feet away for 20 seconds to relax your eye muscles.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={dismissBreakToast}
              className="px-3 py-1 rounded-lg text-xs font-semibold bg-primary text-white hover:bg-primary-hover transition-colors focus-neon"
              aria-label="Dismiss break reminder"
            >
              Got it, thanks!
            </button>
          </div>
        </div>
        <button
          onClick={dismissBreakToast}
          className="p-1 rounded-lg text-[var(--color-text-subtle)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-bg-surface-hover)] transition-colors"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
