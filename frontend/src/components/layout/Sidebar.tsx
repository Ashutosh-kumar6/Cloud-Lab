import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Code2,
  BookOpen,
  GraduationCap,
  Bot,
  BarChart3,
  FolderOpen,
  Settings,
  FileCode2,
  ClipboardList,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Flame,
  X,
} from 'lucide-react';
import { Logo } from '../ui/Logo';
import { useAuth } from '../../auth/AuthContext';

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
  disabled?: boolean;
  roles?: ('student' | 'teacher' | 'admin')[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard',       icon: LayoutDashboard, href: '/' },
  { label: 'Coding Practice', icon: Code2,            href: '/exercises' },
  { label: 'Notes',           icon: BookOpen,          href: '/notes' },
  { label: 'Quizzes',         icon: GraduationCap,     href: '/quizzes' },
  { label: 'AI Assistant',    icon: Bot,               href: '#', disabled: true },
  { label: 'My Progress',     icon: BarChart3,          href: '/' },
  { label: 'Files',           icon: FolderOpen,         href: '/files' },
  { label: 'Settings',        icon: Settings,           href: '/settings' },
];

const TEACHER_ADMIN_ITEMS: NavItem[] = [
  { label: 'Manage Exercises', icon: FileCode2,     href: '/manage/exercises', roles: ['teacher', 'admin'] },
  { label: 'Manage Quizzes',   icon: ClipboardList, href: '/manage/quizzes',   roles: ['teacher', 'admin'] },
];

const ADMIN_ITEMS: NavItem[] = [
  { label: 'User Management', icon: ShieldCheck, href: '/admin/users', roles: ['admin'] },
];

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
  streak?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onMobileClose, streak }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (href: string) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  const extraItems =
    user?.role === 'admin'
      ? [...TEACHER_ADMIN_ITEMS, ...ADMIN_ITEMS]
      : user?.role === 'teacher'
      ? TEACHER_ADMIN_ITEMS
      : [];

  const allItems = [...NAV_ITEMS, ...extraItems];

  const sidebarContent = (
    <aside
      className={[
        'flex flex-col h-full bg-[var(--color-bg-sidebar)] backdrop-blur-xl border-r border-[var(--color-border-subtle)]',
        'transition-all duration-300 text-[var(--color-text-main)]',
        collapsed ? 'w-16' : 'w-[280px]',
      ].join(' ')}
    >
      {/* Logo area */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--color-border-subtle)] min-h-[64px]">
        {!collapsed && <Logo showName={true} size={32} />}
        {collapsed && <Logo showName={false} size={32} className="mx-auto" />}
        {/* Collapse toggle — desktop only */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex w-6 h-6 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-bg-surface-hover)] transition-colors flex-shrink-0 focus-neon"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
        {/* Mobile close */}
        <button
          onClick={onMobileClose}
          className="flex lg:hidden w-6 h-6 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-bg-surface-hover)] transition-colors focus-neon"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-3" aria-label="Main navigation">
        {allItems.map((item) => {
          const active = !item.disabled && isActive(item.href);
          const Icon = item.icon;
          return (
            <div key={item.label}>
              {item.disabled ? (
                <button
                  disabled
                  title={`${item.label} — coming soon`}
                  className={[
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all',
                    'opacity-40 cursor-not-allowed text-[var(--color-text-subtle)]',
                    collapsed ? 'justify-center' : '',
                  ].join(' ')}
                  aria-disabled="true"
                >
                  <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                  {!collapsed && (
                    <span className="text-sm font-medium truncate">{item.label}</span>
                  )}
                </button>
              ) : (
                <Link
                  to={item.href}
                  onClick={onMobileClose}
                  className={[
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group focus-neon',
                    collapsed ? 'justify-center' : '',
                    active
                      ? 'nav-pill-active font-semibold'
                      : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-bg-surface-hover)]',
                  ].join(' ')}
                  aria-current={active ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    className={[
                      'w-5 h-5 flex-shrink-0 transition-colors',
                      active ? 'text-primary' : 'group-hover:text-primary',
                    ].join(' ')}
                    aria-hidden="true"
                  />
                  {!collapsed && (
                    <span className="text-sm font-medium truncate">{item.label}</span>
                  )}
                </Link>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom: Lab status / streak card */}
      <div className="p-3 border-t border-[var(--color-border-subtle)]">
        {!collapsed ? (
          <div className="glass rounded-xl p-3 bg-gradient-card border border-[var(--color-border-card)]">
            <div className="flex items-center gap-2 mb-1">
              <Flame className="w-4 h-4 text-accent-amber" aria-hidden="true" />
              <span className="text-xs font-semibold text-[var(--color-text-main)]">Keep Coding!</span>
            </div>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
              {streak != null
                ? `🔥 ${streak}-day streak — keep it going!`
                : 'Submit your first exercise to start a streak.'}
            </p>
          </div>
        ) : (
          <div className="flex justify-center" title={streak ? `${streak}-day streak` : 'Start your streak'}>
            <Flame className="w-5 h-5 text-accent-amber" aria-hidden="true" />
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:flex h-full">{sidebarContent}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          {/* Drawer */}
          <div className="relative z-10 animate-slide-in-left">
            {React.cloneElement(sidebarContent as React.ReactElement, {
              className: `flex flex-col h-full bg-[var(--color-bg-sidebar)] backdrop-blur-xl border-r border-[var(--color-border-subtle)] w-[280px] text-[var(--color-text-main)]`,
            })}
          </div>
        </div>
      )}
    </>
  );
};
