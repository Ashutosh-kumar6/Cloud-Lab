import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, BookOpen, GraduationCap, Bot, Upload, BarChart3, ArrowUpRight } from 'lucide-react';
import { GlassCard } from '../../../components/ui/GlassCard';

interface ActionTile {
  label: string;
  icon: React.ElementType;
  href: string;
  iconColor: string;
  iconBg: string;
  disabled?: boolean;
}

const ACTIONS: ActionTile[] = [
  { label: 'Start Coding',   icon: Code2,          href: '/exercises',  iconColor: 'text-primary-light', iconBg: 'bg-primary/15' },
  { label: 'Topic Notes',    icon: BookOpen,         href: '/notes',      iconColor: 'text-accent-amber',  iconBg: 'bg-accent-amber/15' },
  { label: 'Take a Quiz',    icon: GraduationCap,    href: '/quizzes',    iconColor: 'text-accent-green',  iconBg: 'bg-accent-green/15' },
  { label: 'Ask AI',         icon: Bot,              href: '#',           iconColor: 'text-accent-cyan',   iconBg: 'bg-accent-cyan/15',   disabled: true },
  { label: 'Upload Files',   icon: Upload,           href: '/files',      iconColor: 'text-purple-300',    iconBg: 'bg-purple-500/15' },
  { label: 'Track Progress', icon: BarChart3,         href: '/',           iconColor: 'text-accent-rose',   iconBg: 'bg-accent-rose/15' },
];

export const QuickActions: React.FC = () => (
  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
    {ACTIONS.map((action) => {
      const Icon = action.icon;
      const content = (
        <div
          className={[
            'glass rounded-2xl p-4 flex flex-col items-center gap-2 text-center',
            'transition-all duration-200',
            action.disabled
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-white/8 hover:shadow-glass-hover hover:border-white/15 group cursor-pointer',
          ].join(' ')}
          aria-label={action.disabled ? `${action.label} — coming soon` : action.label}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.iconBg}`}>
            <Icon className={`w-5 h-5 ${action.iconColor}`} aria-hidden="true" />
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-xs font-medium text-slate-200 leading-tight">{action.label}</span>
            {action.disabled ? (
              <span className="text-[9px] text-accent-amber uppercase tracking-wide font-semibold">Soon</span>
            ) : (
              <ArrowUpRight
                className="w-3 h-3 text-slate-500 group-hover:text-primary-light transition-colors"
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      );

      return action.disabled ? (
        <div key={action.label}>{content}</div>
      ) : (
        <Link key={action.label} to={action.href} tabIndex={0}>
          {content}
        </Link>
      );
    })}
  </div>
);
