import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  Cloud,
  Code2,
  BookOpen,
  FileCode2,
  FolderGit2,
  GraduationCap,
  ShieldCheck,
  LogOut,
  AlertTriangle,
  ClipboardList,
  X,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout, rateLimitError, clearRateLimitError } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const roleBadgeColor = {
    admin: 'bg-purple-900/40 text-purple-300 border-purple-700/50',
    teacher: 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50',
    student: 'bg-indigo-900/40 text-indigo-300 border-indigo-700/50',
  }[user?.role || 'student'];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      {/* 429 Rate Limit Alert Banner */}
      {rateLimitError && (
        <div className="bg-amber-950/80 border-b border-amber-800/60 px-4 py-2.5 text-amber-200 text-sm flex items-center justify-between animate-fadeIn">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Rate Limit Notice:</strong> {rateLimitError}
            </span>
          </div>
          <button
            onClick={clearRateLimitError}
            className="p-1 hover:bg-amber-900/60 rounded text-amber-300 hover:text-white transition-colors"
            title="Dismiss notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <Cloud className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-lg text-slate-100 tracking-tight flex items-center gap-1.5">
                  AI Cloud Lab
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-indigo-950 border border-indigo-800 text-indigo-300">
                    Lab
                  </span>
                </span>
              </div>
            </Link>

            {/* Navigation Links for Authenticated Users */}
            {user && (
              <nav className="hidden md:flex items-center space-x-1">
                <Link
                  to="/"
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/')
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  Dashboard
                </Link>

                <Link
                  to="/exercises"
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                    isActive('/exercises')
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Code2 className="w-4 h-4 text-indigo-400" />
                  Exercises
                </Link>

                <Link
                  to="/quizzes"
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                    isActive('/quizzes')
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 text-emerald-400" />
                  Quizzes
                </Link>

                <Link
                  to="/notes"
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                    isActive('/notes')
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  Notes
                </Link>

                <Link
                  to="/files"
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                    isActive('/files')
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <FolderGit2 className="w-4 h-4 text-cyan-400" />
                  Files
                </Link>

                {/* Teacher / Admin Management Links (Hidden from Students) */}
                {(user.role === 'teacher' || user.role === 'admin') && (
                  <>
                    <Link
                      to="/manage/exercises"
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                        isActive('/manage/exercises')
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <FileCode2 className="w-4 h-4 text-purple-400" />
                      Manage Exercises
                    </Link>

                    <Link
                      to="/manage/quizzes"
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                        isActive('/manage/quizzes')
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <ClipboardList className="w-4 h-4 text-emerald-400" />
                      Manage Quizzes
                    </Link>
                  </>
                )}

                {/* Admin-only Links (Hidden from Students and Teachers) */}
                {user.role === 'admin' && (
                  <Link
                    to="/admin/users"
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                      isActive('/admin/users')
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-rose-400" />
                    Users
                  </Link>
                )}
              </nav>
            )}
          </div>

          {/* Right Action / Auth Profile */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                {/* User role & email */}
                <div className="flex items-center space-x-2 text-right">
                  <div className="hidden sm:block text-xs">
                    <p className="font-medium text-slate-200">{user.email}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold uppercase rounded-full border ${roleBadgeColor}`}
                  >
                    {user.role}
                  </span>
                </div>

                {/* Logout Button */}
                <button
                  onClick={logout}
                  className="flex items-center space-x-1.5 px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-red-400 hover:bg-red-950/30 border border-slate-800 hover:border-red-900/40 rounded-lg transition-colors"
                  title="Sign out of your session"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors shadow-md shadow-indigo-600/20"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
