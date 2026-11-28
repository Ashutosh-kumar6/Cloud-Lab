import React from 'react';

type BadgeVariant =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'default'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info';

const styles: Record<BadgeVariant, string> = {
  beginner:     'bg-emerald-900/60 text-emerald-300 border-emerald-700',
  intermediate: 'bg-amber-900/60 text-amber-300 border-amber-700',
  advanced:     'bg-rose-900/60 text-rose-300 border-rose-700',
  default:      'bg-slate-800 text-slate-300 border-slate-700',
  success:      'bg-emerald-900/60 text-emerald-300 border-emerald-700',
  danger:       'bg-red-900/60 text-red-300 border-red-700',
  warning:      'bg-amber-900/60 text-amber-300 border-amber-700',
  info:         'bg-blue-900/60 text-blue-300 border-blue-700',
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'default', children, className = '' }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${styles[variant]} ${className}`}
  >
    {children}
  </span>
);
