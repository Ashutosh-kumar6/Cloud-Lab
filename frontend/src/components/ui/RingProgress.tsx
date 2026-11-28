import React from 'react';

interface RingProgressProps {
  /** 0–100 */
  value: number;
  /** px size of the SVG */
  size?: number;
  /** stroke width */
  stroke?: number;
  /** Stroke color (accepts CSS variable or hex/rgb) */
  color?: string;
  children?: React.ReactNode;
  'aria-label'?: string;
}

/**
 * Pure-SVG circular ring progress indicator.
 * Adapts to CSS theme variables.
 */
export const RingProgress: React.FC<RingProgressProps> = ({
  value,
  size = 100,
  stroke = 8,
  color = 'var(--color-primary)',
  children,
  'aria-label': ariaLabel,
}) => {
  const pct = Math.min(100, Math.max(0, value));
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - pct / 100);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={ariaLabel ?? `${pct}%`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-border-subtle)"
          strokeWidth={stroke}
        />
        {/* Fill */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
          style={{ filter: `drop-shadow(0 0 6px var(--color-primary-glow))` }}
        />
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {children ?? (
          <span className="text-sm font-bold text-[var(--color-text-main)]">{pct}%</span>
        )}
      </div>
    </div>
  );
};
