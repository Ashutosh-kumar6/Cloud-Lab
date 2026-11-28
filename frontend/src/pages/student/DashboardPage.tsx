import React from 'react';
import { useAuth } from '../../auth/AuthContext';
import { HeroSection } from './dashboard/HeroSection';
import { QuickActions } from './dashboard/QuickActions';
import { CodingPracticeCard } from './dashboard/CodingPracticeCard';
import { ProgressRingCard } from './dashboard/ProgressRingCard';
import { AIAssistantCard } from './dashboard/AIAssistantCard';
import { StudyPlanCard } from './dashboard/StudyPlanCard';
import { RecommendedCard } from './dashboard/RecommendedCard';
import { LabStatusCard } from './dashboard/LabStatusCard';
import { ChallengeZoneCard } from './dashboard/ChallengeZoneCard';
import { GlassCard } from '../../components/ui/GlassCard';
import { Badge } from '../../components/ui/Badge';
import { Link } from 'react-router-dom';
import {
  FileCode2,
  ClipboardList,
  ShieldCheck,
  Code2,
  Users,
  CheckCircle,
  Activity,
  Layers,
  ArrowRight,
} from 'lucide-react';

/**
 * Staff / Teacher / Admin Dashboard View
 * Preserves the management overview while inheriting the new dark theme and shell.
 */
const StaffDashboardView: React.FC<{ role: string; email?: string }> = ({ role, email }) => {
  const isAdmin = role === 'admin';

  return (
    <div className="space-y-6">
      {/* Staff Hero */}
      <GlassCard className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={role as any}>Staff Portal</Badge>
              <span className="text-xs text-slate-400 capitalize">{role} Access</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Instructor Console
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Logged in as <span className="text-primary-light font-medium">{email}</span>. Manage curriculum, monitor tests, and administer lab resources.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/manage/exercises"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-primary hover:bg-primary-hover shadow-neon-primary transition-all"
            >
              Curriculum Editor
            </Link>
          </div>
        </div>
      </GlassCard>

      {/* Quick Staff Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link
          to="/manage/exercises"
          className="glass p-5 rounded-2xl hover:bg-white/8 hover:border-white/15 transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary-light flex items-center justify-center mb-3">
            <FileCode2 className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-white text-base group-hover:text-primary-light transition-colors flex items-center justify-between">
            Manage Exercises
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Create, update, and inspect Python exercises with hidden and sample test cases.
          </p>
        </Link>

        <Link
          to="/manage/quizzes"
          className="glass p-5 rounded-2xl hover:bg-white/8 hover:border-white/15 transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-accent-green/15 text-accent-green flex items-center justify-center mb-3">
            <ClipboardList className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-white text-base group-hover:text-accent-green transition-colors flex items-center justify-between">
            Manage Quizzes
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Author multiple-choice question banks and inspect student submission attempts.
          </p>
        </Link>

        {isAdmin && (
          <Link
            to="/admin/users"
            className="glass p-5 rounded-2xl hover:bg-white/8 hover:border-white/15 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-300 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white text-base group-hover:text-purple-300 transition-colors flex items-center justify-between">
              User Administration
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Audit system accounts, change user roles, and monitor authentication status.
            </p>
          </Link>
        )}
      </div>

      {/* Lab Environment & Diagnostics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <LabStatusCard />
        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-primary-light" />
            <h2 className="text-base font-semibold text-white">Lab Infrastructure</h2>
          </div>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            The Python sandbox runner isolates student execution in restricted sub-processes with resource memory and timeout boundaries.
          </p>
          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-slate-400">Sandbox Isolation</span>
              <span className="font-medium text-accent-green">Subprocess / Docker</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-slate-400">Execution Timeout</span>
              <span className="font-medium text-slate-200">5.0 seconds</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Rate Limiter</span>
              <span className="font-medium text-accent-cyan">Active (Token Bucket)</span>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

/**
 * Main Student Dashboard
 * Assembles the full "Neon Campus Hub" Dark-First experience.
 */
export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  // Route staff accounts (teacher, admin) to instructor console while keeping theme
  if (user && (user.role === 'teacher' || user.role === 'admin')) {
    return <StaffDashboardView role={user.role} email={user.email} />;
  }

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* 1. Hero row */}
      <HeroSection />

      {/* 2. Quick action row (6 tiles) */}
      <QuickActions />

      {/* 3. Main grid (3 columns desktop, 1 on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <CodingPracticeCard />
        <ProgressRingCard />
        <AIAssistantCard />
      </div>

      {/* 4. Bottom row (4 cards desktop, 2 tablet, 1 mobile) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StudyPlanCard />
        <RecommendedCard />
        <LabStatusCard />
        <ChallengeZoneCard />
      </div>
    </div>
  );
};

export default DashboardPage;
