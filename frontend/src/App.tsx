import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './theme/ThemeContext';
import { AuthProvider } from './auth/AuthContext';
import { EnvironmentProvider } from './context/EnvironmentContext';
import { ProtectedRoute } from './components/ProtectedRoute';

import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/student/DashboardPage';
import { ExerciseListPage } from './pages/student/ExerciseListPage';
import { ExerciseDetailPage } from './pages/student/ExerciseDetailPage';
import { QuizListPage } from './pages/student/QuizListPage';
import { QuizAttemptPage } from './pages/student/QuizAttemptPage';
import { NotesPage } from './pages/student/NotesPage';
import { FilesPage } from './pages/student/FilesPage';
import { SettingsPage } from './pages/SettingsPage';
import { TeacherExercisesPage } from './pages/teacher/TeacherExercisesPage';
import { TeacherQuizzesPage } from './pages/teacher/TeacherQuizzesPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <EnvironmentProvider>
            <BrowserRouter>
              <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected Routes inside Layout */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                {/* Student / Shared Routes */}
                <Route index element={<DashboardPage />} />
                <Route path="exercises" element={<ExerciseListPage />} />
                <Route path="exercises/:id" element={<ExerciseDetailPage />} />
                <Route path="quizzes" element={<QuizListPage />} />
                <Route path="quizzes/:id" element={<QuizAttemptPage />} />
                <Route path="notes" element={<NotesPage />} />
                <Route path="files" element={<FilesPage />} />
                <Route path="settings" element={<SettingsPage />} />

                {/* Teacher and Admin Routes */}
                <Route
                  path="manage/exercises"
                  element={
                    <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                      <TeacherExercisesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="manage/quizzes"
                  element={
                    <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                      <TeacherQuizzesPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin-Only Routes */}
                <Route
                  path="admin/users"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminUsersPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </EnvironmentProvider>
      </AuthProvider>

      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default App;
