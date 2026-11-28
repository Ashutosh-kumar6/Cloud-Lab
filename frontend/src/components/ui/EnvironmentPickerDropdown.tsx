import React, { useState, useRef, useEffect } from 'react';
import { useEnvironment } from '../../context/EnvironmentContext';
import { Terminal, Cpu, Coffee, ChevronDown, Check, Sparkles } from 'lucide-react';
import { Badge } from './Badge';

export const EnvironmentPickerDropdown: React.FC = () => {
  const {
    environments,
    selectedEnvironment,
    setSelectedEnvironment,
    setIsPickerOpen,
  } = useEnvironment();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getEnvIcon = (slug: string, className = 'w-4 h-4') => {
    switch (slug?.toLowerCase()) {
      case 'c':
        return <Cpu className={`${className} text-cyan-400`} />;
      case 'java':
        return <Coffee className={`${className} text-amber-400`} />;
      case 'linux':
        return <Terminal className={`${className} text-violet-400`} />;
      case 'python':
      default:
        return <Terminal className={`${className} text-indigo-400`} />;
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Dropdown Trigger Pill */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select Programming Environment"
        aria-expanded={isOpen}
        data-testid="env-picker-trigger"
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-themed transition-colors text-sm font-medium"
      >
        <span className="p-1 rounded-lg bg-white/5 border border-white/10">
          {getEnvIcon(selectedEnvironment?.slug || 'python')}
        </span>
        <span className="hidden sm:inline font-semibold">
          {selectedEnvironment?.name || 'Python 3'}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-themed-muted transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          data-testid="env-dropdown-menu"
          className="absolute right-0 mt-2 w-72 rounded-2xl p-2 bg-[#0c0d21]/95 dark:bg-[#0c0d21]/95 backdrop-blur-xl border border-white/15 shadow-2xl z-50 animate-fade-in"
        >
          <div className="px-3 py-2 text-xs font-semibold text-themed-muted uppercase tracking-wider">
            Learning Environments
          </div>

          <div className="space-y-1">
            {environments.map(env => {
              const isSelected = selectedEnvironment?.id === env.id;
              const isInactive = !env.is_active;

              return (
                <button
                  key={env.id}
                  disabled={isInactive}
                  data-testid={`env-option-${env.slug}`}
                  onClick={async () => {
                    if (!isInactive) {
                      await setSelectedEnvironment(env);
                      setIsOpen(false);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all ${
                    isInactive
                      ? 'opacity-50 cursor-not-allowed bg-transparent'
                      : isSelected
                      ? 'bg-primary-500/20 text-themed font-semibold border border-primary-500/40 shadow-sm'
                      : 'hover:bg-white/5 text-themed-muted hover:text-themed'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-white/5 border border-white/10">
                      {getEnvIcon(env.slug)}
                    </div>
                    <div>
                      <div className="text-sm leading-tight flex items-center gap-1.5 font-medium">
                        {env.name}
                        <span className="text-[11px] font-mono text-themed-muted opacity-80">
                          {env.file_extension}
                        </span>
                      </div>
                      <div className="text-[11px] text-themed-muted truncate max-w-[140px]">
                        {env.language}
                      </div>
                    </div>
                  </div>

                  {isInactive ? (
                    <Badge variant="coming-soon" className="text-[10px] px-1.5 py-0.5">
                      Soon
                    </Badge>
                  ) : isSelected ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="mt-2 pt-2 border-t border-white/10">
            <button
              onClick={() => {
                setIsOpen(false);
                setIsPickerOpen(true);
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-themed-muted hover:text-themed rounded-lg hover:bg-white/5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Explore all environments...</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
