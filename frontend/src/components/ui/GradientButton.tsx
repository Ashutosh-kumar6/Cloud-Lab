import React from 'react';

interface GradientButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  as?: 'button' | 'a';
  href?: string;
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  ...rest
}) => {
  const sizeClass = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }[size];

  const variantClass = {
    primary: 'bg-gradient-to-r from-primary to-primary-hover text-white shadow-neon-primary hover:shadow-[0_0_30px_rgba(109,74,255,0.6)] hover:from-primary-hover hover:to-primary',
    outline: 'border border-primary/50 text-primary hover:bg-primary/10 hover:border-primary hover:shadow-neon-primary/40',
    ghost:   'text-slate-300 hover:text-white hover:bg-white/8',
  }[variant];

  return (
    <button
      className={[
        'rounded-xl font-semibold transition-all duration-200 focus:outline-none',
        'focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-800',
        sizeClass,
        variantClass,
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
};
