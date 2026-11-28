import React from 'react';

interface ProgressBarProps {
  /** 0–100 */
  value: number;
  /** Tailwind gradient or bg class */
  colorClass?: string;
  height?: 'xs' | 'sm' | 'md';
  showLabel?: boolean;
  label?: string;
  'aria-label'?: string;
}

/**
 * Animated horizontal progress bar using theme tokens.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  colorClass = 'bg-gradient-to-r from-primary to-accent-cyan',
  height = 'sm',
  showLabel = false,
  label,
  'aria-label': ariaLabel,
}) => {
  const h = { xs: 'h-1', sm: 'h-2', md: 'h-3' }[height];
  const pct = Math.min(100, Math.max(0, Math.round(value)));

  return (
    <div>
      {(showLabel || label) && (
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          {label && <span>{label}</span>}
          {showLabel && <span className="font-semibold text-primary-light">{pct}%</span>}
        </div>
      )}
      <div
        className={`w-full bg-white/5 rounded-full overflow-hidden ${h}`}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel ?? label ?? 'Progress'}
      >
        <div
          className={`${h} rounded-full transition-all duration-700 ease-out ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
