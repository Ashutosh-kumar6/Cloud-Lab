import React from 'react';

interface HeroIllustrationProps {
  /** Optionally provide your own image path; falls back to the inline SVG */
  imageSrc?: string;
  alt?: string;
  className?: string;
}

/**
 * Hero illustration slot.
 * Pass `imageSrc` to swap in your own asset; leave blank for the default
 * inline cloud-and-code SVG illustration.
 */
export const HeroIllustration: React.FC<HeroIllustrationProps> = ({
  imageSrc,
  alt = 'AI Cloud Lab coding illustration',
  className = '',
}) => {
  if (imageSrc) {
    return (
      <img
        src={imageSrc}
        alt={alt}
        className={`w-full h-full object-contain ${className}`}
        draggable={false}
      />
    );
  }

  /* Default inline SVG: a cloud with orbiting code elements */
  return (
    <svg
      viewBox="0 0 200 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full ${className}`}
      aria-label={alt}
      role="img"
    >
      <defs>
        <linearGradient id="hGrad1" x1="0" y1="0" x2="200" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.8" />
          <stop offset="100%" stopColor="var(--color-accent-cyan)" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="hGrad2" x1="0" y1="0" x2="200" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--color-accent-cyan)" stopOpacity="0.5" />
          <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.5" />
        </linearGradient>
        <filter id="hGlow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Glow halo */}
      <ellipse cx="100" cy="90" rx="80" ry="55" fill="rgba(109,74,255,0.08)" />

      {/* Main cloud body */}
      <path
        d="M148 100a24 24 0 0 0-5.3-47.5A38 38 0 1 0 38 88.2v.5A24 24 0 0 0 48 134h100a24 24 0 0 0 0-48v19z"
        fill="url(#hGrad1)"
        opacity="0.85"
        filter="url(#hGlow)"
      />

      {/* Terminal window */}
      <rect x="62" y="72" width="76" height="52" rx="6" fill="rgba(10,10,36,0.9)" stroke="rgba(109,74,255,0.6)" strokeWidth="1.5" />
      <rect x="62" y="72" width="76" height="12" rx="6" fill="rgba(109,74,255,0.3)" />
      {/* Window dots */}
      <circle cx="71" cy="78" r="2" fill="#f43f5e" />
      <circle cx="78" cy="78" r="2" fill="#f59e0b" />
      <circle cx="85" cy="78" r="2" fill="#22c55e" />

      {/* Code lines */}
      <rect x="69" y="92" width="30" height="3" rx="1.5" fill="url(#hGrad2)" />
      <rect x="69" y="99" width="45" height="3" rx="1.5" fill="rgba(255,255,255,0.2)" />
      <rect x="69" y="106" width="20" height="3" rx="1.5" fill="url(#hGrad1)" opacity="0.7" />
      <rect x="69" y="113" width="38" height="3" rx="1.5" fill="rgba(255,255,255,0.15)" />

      {/* Cursor blink indicator */}
      <rect x="99" y="113" width="2" height="3" rx="1" fill="#38bdf8" opacity="0.9" />

      {/* Floating brackets */}
      <text x="20" y="80" fontSize="20" fontFamily="monospace" fontWeight="700" fill="rgba(109,74,255,0.4)">&lt;</text>
      <text x="162" y="100" fontSize="18" fontFamily="monospace" fontWeight="700" fill="rgba(56,189,248,0.4)">/&gt;</text>
      <text x="30" y="125" fontSize="13" fontFamily="monospace" fontWeight="700" fill="rgba(56,189,248,0.3)">{`{}`}</text>

      {/* Stars/particles */}
      {[
        [150, 50], [165, 75], [40, 50], [30, 100], [160, 130],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={1.5} fill="rgba(255,255,255,0.4)" />
      ))}
    </svg>
  );
};
