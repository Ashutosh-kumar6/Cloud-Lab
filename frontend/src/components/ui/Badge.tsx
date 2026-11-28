import React from 'react';

type BadgeVariant =
  | 'default'
  | 'primary'
  | 'cyan'
  | 'green'
  | 'amber'
  | 'rose'
  | 'beginner' | 'easy'
  | 'intermediate' | 'medium'
  | 'advanced' | 'hard'
  | 'student' | 'teacher' | 'admin'
  | 'coming-soon';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_STYLES: Record<string, string> = {
  default:      'bg-white/8 text-slate-300 border-white/10',
  primary:      'bg-primary/15 text-primary-light border-primary/30',
  cyan:         'bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30',
  green:        'bg-accent-green/15 text-accent-green border-accent-green/30',
  amber:        'bg-accent-amber/15 text-accent-amber border-accent-amber/30',
  rose:         'bg-accent-rose/15 text-accent-rose border-accent-rose/30',
  beginner:     'bg-accent-green/15 text-accent-green border-accent-green/30',
  easy:         'bg-accent-green/15 text-accent-green border-accent-green/30',
  intermediate: 'bg-accent-amber/15 text-accent-amber border-accent-amber/30',
  medium:       'bg-accent-amber/15 text-accent-amber border-accent-amber/30',
  advanced:     'bg-accent-rose/15 text-accent-rose border-accent-rose/30',
  hard:         'bg-accent-rose/15 text-accent-rose border-accent-rose/30',
  student:      'bg-primary/15 text-primary-light border-primary/30',
  teacher:      'bg-accent-green/15 text-accent-green border-accent-green/30',
  admin:        'bg-purple-500/15 text-purple-300 border-purple-500/30',
  'coming-soon':'bg-accent-amber/10 text-accent-amber border-accent-amber/20',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  className = '',
}) => {
  const style = VARIANT_STYLES[variant] ?? VARIANT_STYLES.default;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {children}
    </span>
  );
};
