import React from 'react';
import { useAuth } from '../auth/AuthContext';
import {
  Code2,
  GraduationCap,
  Sparkles,
  BookOpen,
  FolderGit2,
  CheckCircle,
  Flame,
  Award,
  Layers,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 p-8 sm:p-10 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Authenticated as <strong className="uppercase">{user?.role}</strong>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Welcome to AI Cloud Lab
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            Logged in as <span className="font-semibold text-indigo-300">{user?.email}</span> (ID: #{user?.id}).
            Your secure in-memory JWT session is active and refresh-safe.
          </p>
        </div>
      </div>

      {/* Quick Stage 1 Status Check */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl flex items-start space-x-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-800/50 flex items-center justify-center text-emerald-400 shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-sm">Auth & Session Guard</h3>
            <p className="text-xs text-slate-400 mt-1">
              JWT token securely held in memory. Protected routes enforcing role access ({user?.role}).
            </p>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl flex items-start space-x-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-950/70 border border-indigo-800/50 flex items-center justify-center text-indigo-400 shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-sm">Axios 401 & 429 Shield</h3>
            <p className="text-xs text-slate-400 mt-1">
              Automatic Bearer token injection, automatic 401 redirect, and visible 429 rate-limit notices.
            </p>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl flex items-start space-x-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/70 border border-cyan-800/50 flex items-center justify-center text-cyan-400 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-sm">FastAPI Backend Sync</h3>
            <p className="text-xs text-slate-400 mt-1">
              Connected via Vite reverse proxy with CORS configured for development and Docker.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions Navigation */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-200">Modules & Workspaces</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/exercises"
            className="group p-5 bg-slate-900 border border-slate-800 hover:border-indigo-600/50 hover:bg-slate-850 rounded-2xl transition-all shadow-sm"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-950 text-indigo-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-100 text-sm">Coding Exercises</h3>
            <p className="text-xs text-slate-400 mt-1">
              Browse algorithm problems and submit code to the sandbox runner.
            </p>
          </Link>

          <Link
            to="/quizzes"
            className="group p-5 bg-slate-900 border border-slate-800 hover:border-emerald-600/50 hover:bg-slate-850 rounded-2xl transition-all shadow-sm"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-950 text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-100 text-sm">Quizzes</h3>
            <p className="text-xs text-slate-400 mt-1">
              Take multiple-choice tests with real-time scoring and per-question reviews.
            </p>
          </Link>

          <Link
            to="/notes"
            className="group p-5 bg-slate-900 border border-slate-800 hover:border-amber-600/50 hover:bg-slate-850 rounded-2xl transition-all shadow-sm"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-950 text-amber-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-100 text-sm">Study Notes</h3>
            <p className="text-xs text-slate-400 mt-1">
              Personal markdown notes linked to exercises.
            </p>
          </Link>

          <Link
            to="/files"
            className="group p-5 bg-slate-900 border border-slate-800 hover:border-cyan-600/50 hover:bg-slate-850 rounded-2xl transition-all shadow-sm"
          >
            <div className="w-9 h-9 rounded-xl bg-cyan-950 text-cyan-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-100 text-sm">Project Files</h3>
            <p className="text-xs text-slate-400 mt-1">
              Upload, download, and manage solution scripts safely.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
};
