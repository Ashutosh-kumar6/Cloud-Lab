import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Adds a neon-primary glow on hover (default: true) */
  glow?: boolean;
  /** Extra padding variant */
  padding?: 'sm' | 'md' | 'lg' | 'none';
}

/**
 * Reusable glassmorphism card.
 * Uses only Tailwind theme tokens — no hardcoded colors.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  glow = true,
  padding = 'md',
  className = '',
  ...rest
}) => {
  const pad = { sm: 'p-3', md: 'p-5', lg: 'p-7', none: '' }[padding];
  return (
    <div
      className={[
        'glass shadow-glass rounded-2xl',
        glow ? 'glass-hover cursor-default' : '',
        pad,
        'animate-fade-in',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
};
