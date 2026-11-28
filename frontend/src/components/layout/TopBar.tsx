import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bell, Search, LogOut, ChevronDown, Menu, AlertTriangle, X, Settings } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { Badge } from '../ui/Badge';
import { ThemeSwitcher } from '../ui/ThemeSwitcher';
import { EnvironmentPickerDropdown } from '../ui/EnvironmentPickerDropdown';


interface TopBarProps {
  onMobileMenuOpen: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onMobileMenuOpen }) => {
  const { user, logout, rateLimitError, clearRateLimitError } = useAuth();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(`/exercises?search=${encodeURIComponent(searchValue.trim())}`);
      setSearchValue('');
    }
  };

  const initials = user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : '??';
  const displayName = user?.email?.split('@')[0] ?? 'User';

  return (
    <header className="sticky top-0 z-40 flex-shrink-0">
      {/* Rate limit banner */}
      {rateLimitError && (
        <div className="flex items-center justify-between gap-2 px-4 py-2 bg-accent-amber/15 border-b border-accent-amber/25 text-accent-amber text-sm">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span><strong>Rate limit:</strong> {rateLimitError}</span>
          </div>
          <button
            onClick={clearRateLimitError}
            className="p-1 rounded hover:bg-accent-amber/20 transition-colors"
            aria-label="Dismiss rate limit notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="h-14 bg-[var(--color-bg-topbar)] backdrop-blur-xl border-b border-[var(--color-border-subtle)] px-4 flex items-center gap-3">
        {/* Mobile hamburger */}
        <button
          onClick={onMobileMenuOpen}
          className="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-bg-surface-hover)] transition-colors focus-neon"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-sm" role="search">
          <label htmlFor="global-search" className="sr-only">Search exercises, notes and quizzes</label>
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-subtle)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="global-search"
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search exercises, notes, quizzes…"
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[var(--color-bg-input)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-text-main)]
                         placeholder-[var(--color-text-subtle)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50
                         focus-visible:border-primary/40 transition-all"
            />
          </div>
        </form>

        <div className="flex items-center gap-2 ml-auto">
          {/* Environment Selector */}
          <EnvironmentPickerDropdown />

          {/* Theme Switcher dropdown */}
          <ThemeSwitcher />

          {/* Notification bell (placeholder) */}
          <button
            className="relative flex items-center justify-center w-9 h-9 rounded-xl text-[var(--color-text-muted)]
                       hover:text-[var(--color-text-main)] hover:bg-[var(--color-bg-surface-hover)] transition-colors
                       focus-neon"
            aria-label="Notifications (no new notifications)"
          >
            <Bell className="w-5 h-5" aria-hidden="true" />
            <span
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-rose border border-[var(--color-bg-base)]"
              aria-hidden="true"
            />
          </button>

          {/* User menu */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-[var(--color-bg-surface-hover)] transition-colors focus-neon"
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
              aria-label={`User menu for ${displayName}`}
            >
              {/* Avatar */}
              <div
                className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent-cyan
                           flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-[var(--color-text-main)] leading-tight">{displayName}</p>
                <div className="flex items-center gap-1">
                  <Badge variant={user?.role ?? 'student'} className="text-[10px] px-1.5 py-0">
                    {user?.role}
                  </Badge>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[var(--color-text-muted)] transition-transform ${userMenuOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {/* Dropdown */}
            {userMenuOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-52 glass shadow-xl rounded-2xl py-1.5 z-50
                           border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] animate-fade-in"
                role="menu"
              >
                <div className="px-3 py-2 border-b border-[var(--color-border-subtle)]">
                  <p className="text-sm font-medium text-[var(--color-text-main)] truncate">{user?.email}</p>
                  <p className="text-xs text-[var(--color-text-muted)] capitalize">{user?.role} account</p>
                </div>

                <Link
                  to="/settings"
                  onClick={() => setUserMenuOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-muted)]
                             hover:text-[var(--color-text-main)] hover:bg-[var(--color-bg-surface-hover)] transition-colors"
                  role="menuitem"
                >
                  <Settings className="w-4 h-4" aria-hidden="true" />
                  Appearance & Settings
                </Link>

                <button
                  onClick={() => { setUserMenuOpen(false); logout(); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-muted)]
                             hover:text-accent-rose hover:bg-accent-rose/10 transition-colors"
                  role="menuitem"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
