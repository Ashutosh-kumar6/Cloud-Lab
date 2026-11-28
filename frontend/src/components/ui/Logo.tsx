import React from 'react';

interface LogoProps {
  /** Whether to show the full text brand name */
  showName?: boolean;
  /** px size of the icon mark */
  size?: number;
  className?: string;
}

/**
 * AI Cloud Lab original logo mark.
 * Combines a cloud silhouette with a "</>" code bracket in an indigo-to-cyan gradient.
 * Drop in your own image by wrapping this component in a parent and using CSS.
 */
export const Logo: React.FC<LogoProps> = ({ showName = true, size = 36, className = '' }) => (
  <div className={`flex items-center gap-2.5 ${className}`}>
    {/* SVG mark: cloud + code bracket */}
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="AI Cloud Lab logo"
      role="img"
    >
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--color-primary)" />
          <stop offset="100%" stopColor="var(--color-accent-cyan)" />
        </linearGradient>
        <filter id="logoGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Cloud body */}
      <path
        d="M28 22a5 5 0 0 0-1.1-9.9A8 8 0 1 0 8 18.4v.1A5 5 0 0 0 10 28h18a5 5 0 0 0 0-10v4z"
        fill="url(#logoGrad)"
        opacity="0.9"
        filter="url(#logoGlow)"
      />

      {/* Code bracket </> */}
      <text
        x="18"
        y="23"
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fontFamily="monospace"
        fill="white"
        opacity="0.95"
      >
        &lt;/&gt;
      </text>
    </svg>

    {showName && (
      <div className="flex flex-col leading-tight">
        <span className="font-bold text-base text-white tracking-tight">
          AI Cloud Lab
        </span>
        <span className="text-[9px] font-medium text-slate-400 tracking-wide uppercase">
          Code. Run. Learn.
        </span>
      </div>
    )}
  </div>
);
