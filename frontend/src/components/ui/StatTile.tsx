import React from 'react';

interface StatTileProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  /** Tailwind text-color class for the icon, e.g. "text-accent-cyan" */
  iconColor?: string;
  /** Tailwind bg-color class for the icon ring, e.g. "bg-accent-cyan/10" */
  iconBg?: string;
  sub?: string;
}

/**
 * A compact stat metric tile used inside GlassCard grids.
 */
export const StatTile: React.FC<StatTileProps> = ({
  icon: Icon,
  label,
  value,
  iconColor = 'text-primary',
  iconBg = 'bg-primary/10',
  sub,
}) => (
  <div className="flex items-center gap-3">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
      <Icon className={`w-5 h-5 ${iconColor}`} aria-hidden="true" />
    </div>
    <div className="min-w-0">
      <p className="text-xs text-slate-400 uppercase tracking-wide truncate">{label}</p>
      <p className="text-xl font-bold text-white leading-tight">{value}</p>
      {sub && <p className="text-xs text-slate-500 truncate">{sub}</p>}
    </div>
  </div>
);
