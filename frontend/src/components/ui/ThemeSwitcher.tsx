import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Eye, Laptop, Check } from 'lucide-react';
import { useTheme, Theme } from '../../theme/ThemeContext';

interface ThemeOption {
  id: Theme;
  label: string;
  icon: React.ElementType;
  description: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  { id: 'dark',   label: 'Dark',           icon: Moon,   description: 'Deep navy with neon indigo' },
  { id: 'light',  label: 'Light',          icon: Sun,    description: 'Clean white surfaces' },
  { id: 'eye',    label: 'Eye Protection', icon: Eye,    description: 'Warm low-blue-light paper' },
  { id: 'system', label: 'System',         icon: Laptop, description: 'Follows OS preference' },
];

export const ThemeSwitcher: React.FC = () => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      buttonRef.current?.focus();
    }
  };

  const currentOption = THEME_OPTIONS.find((o) => o.id === theme) ?? THEME_OPTIONS[0];
  const CurrentIcon =
    theme === 'system'
      ? (resolvedTheme === 'dark' ? Moon : Sun)
      : currentOption.icon;

  return (
    <div className="relative" ref={menuRef} onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center justify-center w-9 h-9 rounded-xl text-[var(--color-text-muted)]
                   hover:text-[var(--color-text-main)] hover:bg-[var(--color-bg-surface-hover)]
                   focus-neon transition-colors"
        aria-label={`Switch color theme. Current: ${currentOption.label}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <CurrentIcon className="w-4 h-4" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Color themes"
          className="absolute right-0 top-full mt-2 w-56 glass shadow-xl rounded-2xl py-1.5 z-50
                     border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] animate-fade-in"
        >
          <div className="px-3 py-1.5 border-b border-[var(--color-border-subtle)] mb-1">
            <span className="text-xs font-semibold text-[var(--color-text-subtle)] uppercase tracking-wider">
              Theme
            </span>
          </div>

          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isSelected = theme === opt.id;
            return (
              <button
                key={opt.id}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setTheme(opt.id);
                  setIsOpen(false);
                  buttonRef.current?.focus();
                }}
                className={[
                  'w-full flex items-center justify-between px-3 py-2 text-xs transition-colors rounded-xl mx-0',
                  isSelected
                    ? 'text-primary font-semibold bg-primary/10'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-bg-surface-hover)]',
                ].join(' ')}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      isSelected ? 'bg-primary/20 text-primary' : 'bg-[var(--color-border-subtle)] text-[var(--color-text-muted)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-xs leading-tight text-[var(--color-text-main)]">{opt.label}</p>
                    <p className="text-[10px] text-[var(--color-text-subtle)]">{opt.description}</p>
                  </div>
                </div>
                {isSelected && (
                  <Check className="w-4 h-4 text-primary ml-2 flex-shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
