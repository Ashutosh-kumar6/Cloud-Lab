import React from 'react';
import { useEnvironment } from '../../context/EnvironmentContext';
import { GlassCard } from './GlassCard';
import { Badge } from './Badge';
import { GradientButton } from './GradientButton';
import { Terminal, Cpu, Coffee, Check, X, Sparkles, Layers } from 'lucide-react';
import type { Environment } from '../../api/types';

interface EnvironmentPickerModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const EnvironmentPickerModal: React.FC<EnvironmentPickerModalProps> = ({
  isOpen: propIsOpen,
  onClose: propOnClose,
}) => {
  const {
    environments,
    selectedEnvironment,
    setSelectedEnvironment,
    isPickerOpen,
    setIsPickerOpen,
  } = useEnvironment();

  const open = propIsOpen !== undefined ? propIsOpen : isPickerOpen;
  const handleClose = propOnClose || (() => setIsPickerOpen(false));

  if (!open) return null;

  const getEnvIcon = (slug: string) => {
    switch (slug.toLowerCase()) {
      case 'c':
        return <Cpu className="w-6 h-6 text-cyan-400" />;
      case 'java':
        return <Coffee className="w-6 h-6 text-amber-400" />;
      case 'linux':
        return <Terminal className="w-6 h-6 text-violet-400" />;
      case 'python':
      default:
        return <Terminal className="w-6 h-6 text-indigo-400" />;
    }
  };

  const handleSelect = async (env: Environment) => {
    if (!env.is_active) return;
    await setSelectedEnvironment(env);
    handleClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="env-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-3xl rounded-3xl p-[1px] bg-gradient-to-b from-white/20 via-white/5 to-transparent shadow-2xl">
        <GlassCard className="p-6 md:p-8 rounded-[calc(1.5rem-1px)]">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500/20 to-cyan-500/20 border border-white/10 flex items-center justify-center text-primary-400">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h2 id="env-modal-title" className="text-xl md:text-2xl font-bold text-themed">
                  Choose Learning Environment
                </h2>
                <p className="text-sm text-themed-muted mt-0.5">
                  Select your active programming track. Exercises, quizzes, and code execution will adapt automatically.
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              aria-label="Close environment modal"
              className="p-2 rounded-xl text-themed-muted hover:text-themed hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Environment Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {environments.map(env => {
              const isSelected = selectedEnvironment?.id === env.id;
              const isInactive = !env.is_active;

              return (
                <div
                  key={env.id}
                  role="button"
                  tabIndex={isInactive ? -1 : 0}
                  aria-label={env.name}
                  aria-disabled={isInactive}
                  data-testid={`env-card-${env.slug}`}
                  onClick={() => !isInactive && handleSelect(env)}
                  onKeyDown={e => {
                    if (!isInactive && (e.key === 'Enter' || e.key === ' ')) {
                      handleSelect(env);
                    }
                  }}
                  className={`relative text-left p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                    isInactive
                      ? 'opacity-65 cursor-not-allowed bg-black/10 border-white/5 pointer-events-none'
                      : isSelected
                      ? 'bg-primary-500/10 border-primary-500/60 shadow-[0_0_25px_rgba(109,74,255,0.25)] cursor-pointer'
                      : 'bg-white/5 border-white/10 hover:border-white/25 hover:bg-white/[0.08] cursor-pointer'
                  }`}
                >
                  {/* Top Bar with Icon & Status */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                        {getEnvIcon(env.slug)}
                      </div>

                      <div className="flex items-center gap-2">
                        {isInactive ? (
                          <Badge variant="coming-soon" className="text-xs uppercase tracking-wider font-semibold">
                            Coming soon
                          </Badge>
                        ) : isSelected ? (
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                            <Check className="w-3.5 h-3.5" />
                            Active Track
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-themed flex items-center gap-2">
                      {env.name}
                      <span className="text-xs font-mono text-themed-muted font-normal">
                        ({env.file_extension})
                      </span>
                    </h3>

                    <p className="text-xs text-themed-muted mt-2 leading-relaxed">
                      {env.description}
                    </p>
                  </div>

                  {/* Technical Metadata Footer */}
                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-themed-muted font-mono">
                    <span>
                      {env.compile_command ? 'Compiled (GCC/JDK)' : 'Interpreted / Direct'}
                    </span>
                    <span className="capitalize">{env.language}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 text-xs text-themed-muted">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>You can change environments anytime in the top navigation bar.</span>
            </div>
            <GradientButton onClick={handleClose} size="sm">
              Done
            </GradientButton>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
