import React from 'react';
import {
  Sun,
  Moon,
  Eye,
  Laptop,
  CheckCircle2,
  Clock,
  Coffee,
  Sparkles,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Badge } from '../components/ui/Badge';
import { useTheme, Theme } from '../theme/ThemeContext';
import { useAuth } from '../auth/AuthContext';

interface ThemeCardSpec {
  id: Theme;
  title: string;
  badge: string;
  description: string;
  icon: React.ElementType;
  preview: {
    bg: string;
    card: string;
    accent: string;
    border: string;
    textColor: string;
    isSplit?: boolean;
  };
}

const THEME_SPECS: ThemeCardSpec[] = [
  {
    id: 'dark',
    title: 'Dark Theme',
    badge: 'Default',
    description: 'Deep navy background with glowing indigo and cyan accents. High contrast for low-light environments.',
    icon: Moon,
    preview: {
      bg: '#0a0a24',
      card: '#161845',
      accent: '#6d4aff',
      border: 'rgba(255,255,255,0.15)',
      textColor: '#f8fafc',
    },
  },
  {
    id: 'light',
    title: 'Light Theme',
    badge: 'Clean',
    description: 'Crisp white surfaces with slate typography and vibrant indigo highlights. Ideal for daylight sessions.',
    icon: Sun,
    preview: {
      bg: '#f8fafc',
      card: '#ffffff',
      accent: '#5b3ae8',
      border: '#cbd5e1',
      textColor: '#0f172a',
    },
  },
  {
    id: 'eye',
    title: 'Eye Protection',
    badge: 'Low Blue Light',
    description: 'Warm, low-blue-light paper parchment with dark brown text and terracotta accents. Minimizes eye strain.',
    icon: Eye,
    preview: {
      bg: '#f4ecd8',
      card: '#faf3e0',
      accent: '#9a480a',
      border: '#d8c6a5',
      textColor: '#433422',
    },
  },
  {
    id: 'system',
    title: 'System Automatic',
    badge: 'Auto',
    description: 'Synchronizes automatically with your operating system preference (dark or light mode).',
    icon: Laptop,
    preview: {
      bg: '#0a0a24',
      card: '#161845',
      accent: '#6d4aff',
      border: '#6d4aff',
      textColor: '#f8fafc',
      isSplit: true,
    },
  },
];

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const {
    theme,
    resolvedTheme,
    setTheme,
    autoEyeEnabled,
    setAutoEyeEnabled,
    autoEyeStart,
    setAutoEyeStart,
    autoEyeEnd,
    setAutoEyeEnd,
    breakReminderEnabled,
    setBreakReminderEnabled,
    triggerTestBreakToast,
  } = useTheme();

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[var(--color-text-main)]">Settings</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Customize your workspace appearance, eye-comfort preferences, and account environment.
        </p>
      </div>

      {/* 1. APPEARANCE & THEME SELECTION */}
      <GlassCard className="p-6">
        <SectionHeader title="Appearance & Themes" icon={Sparkles} />
        <p className="text-xs text-[var(--color-text-muted)] -mt-2 mb-6">
          Choose a visual theme designed for code clarity, focus, and prolonged practice.
        </p>

        <div
          role="radiogroup"
          aria-label="Color theme selection"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {THEME_SPECS.map((spec) => {
            const isSelected = theme === spec.id;
            const Icon = spec.icon;

            return (
              <div
                key={spec.id}
                role="radio"
                tabIndex={0}
                aria-checked={isSelected}
                aria-label={`${spec.title}: ${spec.description}`}
                onClick={() => setTheme(spec.id)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setTheme(spec.id);
                  }
                }}
                className={[
                  'cursor-pointer rounded-2xl p-4 transition-all duration-200 border relative flex flex-col justify-between focus-neon',
                  isSelected
                    ? 'border-primary ring-2 ring-primary/40 bg-[var(--color-bg-surface-hover)] shadow-lg'
                    : 'border-[var(--color-border-card)] bg-[var(--color-bg-card)] hover:border-primary/40 hover:bg-[var(--color-bg-surface-hover)]',
                ].join(' ')}
              >
                <div>
                  {/* Miniature UI Mockup */}
                  <div
                    className="w-full h-24 rounded-xl overflow-hidden mb-3 border relative p-2 flex flex-col justify-between shadow-inner"
                    style={{
                      backgroundColor: spec.preview.bg,
                      borderColor: spec.preview.border,
                    }}
                  >
                    {spec.preview.isSplit ? (
                      <div className="absolute inset-0 flex">
                        <div className="w-1/2 h-full bg-[#0a0a24] p-1.5 flex flex-col justify-between border-r border-[#334155]">
                          <div className="w-6 h-1.5 rounded bg-[#6d4aff]" />
                          <div className="w-full h-8 rounded bg-[#161845] border border-white/10 p-1">
                            <div className="w-3/4 h-1 rounded bg-[#38bdf8]" />
                          </div>
                        </div>
                        <div className="w-1/2 h-full bg-[#f8fafc] p-1.5 flex flex-col justify-between">
                          <div className="w-6 h-1.5 rounded bg-[#5b3ae8]" />
                          <div className="w-full h-8 rounded bg-[#ffffff] border border-[#e2e8f0] p-1">
                            <div className="w-3/4 h-1 rounded bg-[#0284c7]" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between">
                          <div
                            className="w-8 h-2 rounded"
                            style={{ backgroundColor: spec.preview.accent }}
                          />
                          <div className="flex gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                          </div>
                        </div>
                        <div
                          className="w-full h-10 rounded-lg p-1.5 flex flex-col justify-around border"
                          style={{
                            backgroundColor: spec.preview.card,
                            borderColor: spec.preview.border,
                          }}
                        >
                          <div
                            className="w-1/2 h-1.5 rounded"
                            style={{ backgroundColor: spec.preview.accent }}
                          />
                          <div
                            className="w-4/5 h-1 rounded opacity-50"
                            style={{ backgroundColor: spec.preview.textColor }}
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Title & Badge */}
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-semibold text-sm text-[var(--color-text-main)] flex items-center gap-1.5">
                      <Icon className="w-4 h-4 text-primary" aria-hidden="true" />
                      {spec.title}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" aria-label="Selected" />
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-[var(--color-text-muted)] leading-relaxed mt-1">
                    {spec.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[var(--color-border-subtle)] flex items-center justify-between">
                  <Badge variant="default" className="text-[10px]">
                    {spec.badge}
                  </Badge>
                  {isSelected && (
                    <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">
                      Active
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-between text-xs text-[var(--color-text-muted)]">
          <span>
            Current Rendered Mode:{' '}
            <strong className="text-[var(--color-text-main)] capitalize">{resolvedTheme}</strong>
          </span>
          <span>Instant 200ms smooth transitions</span>
        </div>
      </GlassCard>

      {/* 2. EYE CARE & WELLNESS PREFERENCES */}
      <GlassCard className="p-6">
        <SectionHeader title="Eye Care & Focus Protection" icon={Clock} />
        <p className="text-xs text-[var(--color-text-muted)] -mt-2 mb-6">
          Automated schedule and break reminders designed to minimize digital fatigue during long coding sessions.
        </p>

        <div className="space-y-6">
          {/* Toggle 1: Auto-enable Eye Protection after 8 PM */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)]">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-accent-amber" aria-hidden="true" />
                <label htmlFor="auto-eye-toggle" className="font-semibold text-sm text-[var(--color-text-main)]">
                  Night Schedule: Auto-Enable Eye Protection
                </label>
              </div>
              <p className="text-xs text-[var(--color-text-muted)]">
                Automatically switches the lab to the warm parchment theme during your configured night hours.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  id="auto-eye-toggle"
                  type="checkbox"
                  checked={autoEyeEnabled}
                  onChange={(e) => setAutoEyeEnabled(e.target.checked)}
                  className="sr-only peer"
                  aria-label="Toggle auto-enable eye protection at night"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:width-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>

          {/* Time Configuration (shown if auto-eye is enabled or configured) */}
          <div className="p-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-hover)] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="eye-start-time" className="block text-xs font-semibold text-[var(--color-text-main)] mb-1">
                Start Time (Evening)
              </label>
              <input
                id="eye-start-time"
                type="time"
                value={autoEyeStart}
                onChange={(e) => setAutoEyeStart(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-input)] text-sm text-[var(--color-text-main)] focus-neon"
                aria-label="Eye protection start time"
              />
              <span className="text-[10px] text-[var(--color-text-subtle)] mt-1 block">Default: 20:00 (8:00 PM)</span>
            </div>

            <div>
              <label htmlFor="eye-end-time" className="block text-xs font-semibold text-[var(--color-text-main)] mb-1">
                End Time (Morning)
              </label>
              <input
                id="eye-end-time"
                type="time"
                value={autoEyeEnd}
                onChange={(e) => setAutoEyeEnd(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border-default)] bg-[var(--color-bg-input)] text-sm text-[var(--color-text-main)] focus-neon"
                aria-label="Eye protection end time"
              />
              <span className="text-[10px] text-[var(--color-text-subtle)] mt-1 block">Default: 07:00 (7:00 AM)</span>
            </div>
          </div>

          {/* Toggle 2: 30-Minute Break Reminder */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)]">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Coffee className="w-4 h-4 text-accent-green" aria-hidden="true" />
                <label htmlFor="break-reminder-toggle" className="font-semibold text-sm text-[var(--color-text-main)]">
                  Take a Break Reminder (Every 30 Minutes)
                </label>
              </div>
              <p className="text-xs text-[var(--color-text-muted)]">
                Displays a gentle, non-blocking toast reminding you to apply the 20-20-20 rule and rest your eyes.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={triggerTestBreakToast}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--color-border-default)] hover:bg-[var(--color-bg-surface-hover)] text-[var(--color-text-main)] transition-colors focus-neon"
                title="Preview what the gentle toast looks like"
                aria-label="Preview break reminder toast"
              >
                Test Toast
              </button>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  id="break-reminder-toggle"
                  type="checkbox"
                  checked={breakReminderEnabled}
                  onChange={(e) => setBreakReminderEnabled(e.target.checked)}
                  className="sr-only peer"
                  aria-label="Toggle 30-minute break reminder"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:width-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 3. ACCOUNT PROFILE & SECURITY INFO */}
      <GlassCard className="p-6">
        <SectionHeader title="Account & Session Environment" icon={Shield} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-hover)]">
            <span className="text-[var(--color-text-subtle)] uppercase tracking-wider block mb-1">User Email</span>
            <span className="font-medium text-sm text-[var(--color-text-main)] truncate block">{user?.email ?? 'Unknown'}</span>
          </div>

          <div className="p-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-hover)]">
            <span className="text-[var(--color-text-subtle)] uppercase tracking-wider block mb-1">Assigned Role</span>
            <Badge variant={user?.role ?? 'student'} className="capitalize">
              {user?.role ?? 'student'}
            </Badge>
          </div>

          <div className="p-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-hover)]">
            <span className="text-[var(--color-text-subtle)] uppercase tracking-wider block mb-1">Session Token</span>
            <span className="font-medium text-[var(--color-text-main)] text-xs">In-Memory JWT (Refresh-Safe)</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default SettingsPage;
