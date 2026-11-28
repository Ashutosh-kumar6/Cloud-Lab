/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // Semantic theme-aware colors
        theme: {
          bg:             'var(--color-bg-base)',
          surface:        'var(--color-bg-surface)',
          'surface-hover':'var(--color-bg-surface-hover)',
          card:           'var(--color-bg-card)',
          border:         'var(--color-border-default)',
          'border-subtle':'var(--color-border-subtle)',
          text:           'var(--color-text-main)',
          muted:          'var(--color-text-muted)',
          subtle:         'var(--color-text-subtle)',
        },
        // Base navy aliases (theme-mapped for full backwards compatibility)
        navy: {
          DEFAULT: 'var(--color-bg-base)',
          50:      '#e8e8ff',
          100:     '#c5c5f0',
          200:     '#9898d9',
          300:     '#6b6bbf',
          400:     '#4d4da8',
          500:     '#2e2e90',
          600:     '#1a1a5e',
          700:     '#10103a',
          800:     'var(--color-bg-base)',
          900:     'var(--color-bg-surface)',
          card:    'var(--color-bg-card)',
        },
        // Primary brand color (indigo in dark/light, terracotta in eye)
        primary: {
          DEFAULT: 'var(--color-primary)',
          hover:   'var(--color-primary-hover)',
          light:   'var(--color-primary-light)',
          dark:    'var(--color-primary-dark)',
          glow:    'var(--color-primary-glow)',
        },
        // Accents
        accent: {
          cyan:  'var(--color-accent-cyan)',
          green: 'var(--color-accent-green)',
          amber: 'var(--color-accent-amber)',
          rose:  'var(--color-accent-rose)',
        },
        // Glass surface
        glass: {
          DEFAULT: 'var(--color-glass-bg)',
          border:  'var(--color-glass-border)',
          hover:   'var(--color-glass-hover)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent-cyan) 100%)',
        'gradient-hero':    'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-light) 50%, var(--color-accent-cyan) 100%)',
        'gradient-card':    'linear-gradient(135deg, var(--color-gradient-card-start) 0%, var(--color-gradient-card-end) 100%)',
        'glow-bg':          'var(--glow-bg-gradient)',
      },
      boxShadow: {
        'neon-primary': 'var(--shadow-neon-primary)',
        'neon-cyan':    'var(--shadow-neon-cyan)',
        'neon-green':   'var(--shadow-neon-green)',
        'glass':        'var(--shadow-card)',
        'glass-hover':  'var(--shadow-card-hover)',
        'card':         'var(--shadow-card)',
        'card-hover':   'var(--shadow-card-hover)',
      },
      keyframes: {
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(109,74,255,0.4)' },
          '50%':      { boxShadow: '0 0 40px rgba(109,74,255,0.7), 0 0 60px rgba(109,74,255,0.3)' },
        },
        'slide-in-left': {
          '0%':   { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'slide-in-up': {
          '0%':   { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'spin-slow': {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-in':       'fade-in 0.4s ease-out',
        'glow-pulse':    'glow-pulse 2s ease-in-out infinite',
        'slide-in-left': 'slide-in-left 0.3s ease-out',
        'slide-in-up':   'slide-in-up 0.3s ease-out',
        'spin-slow':     'spin-slow 8s linear infinite',
      },
      backdropBlur: {
        xs: '2px',
      },
      opacity: {
        3:  '0.03',
        8:  '0.08',
        12: '0.12',
        15: '0.15',
      },
    },
  },
  plugins: [],
};
