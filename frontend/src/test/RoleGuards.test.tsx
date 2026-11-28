import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';
import * as AuthContextModule from '../auth/AuthContext';
import type { User } from '../api/types';

// Mock AuthContext
vi.mock('../auth/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../auth/AuthContext')>();
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

function mockAuthUser(user: User | null, isLoading = false) {
  vi.mocked(AuthContextModule.useAuth).mockReturnValue({
    user,
    token: user ? 'mock_jwt_token' : null,
    isLoading,
    rateLimitError: null,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    clearRateLimitError: vi.fn(),
  });
}

describe('ProtectedRoute — Role Guard System', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state when authentication is being checked', () => {
    mockAuthUser(null, true);

    render(
      <MemoryRouter initialEntries={['/manage/exercises']}>
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <div>Secret Teacher Content</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText(/Authenticating session/i)).toBeInTheDocument();
    expect(screen.queryByText('Secret Teacher Content')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated user to login', () => {
    mockAuthUser(null, false);

    render(
      <MemoryRouter initialEntries={['/manage/exercises']}>
        <Routes>
          <Route
            path="/manage/exercises"
            element={
              <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                <div>Secret Teacher Content</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Page Redirected</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Page Redirected')).toBeInTheDocument();
    expect(screen.queryByText('Secret Teacher Content')).not.toBeInTheDocument();
  });

  it('displays 403 Forbidden Access Denied when a student tries accessing a teacher route', () => {
    mockAuthUser({ id: 10, email: 'student@lab.edu', role: 'student' });

    render(
      <MemoryRouter initialEntries={['/manage/exercises']}>
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <div>Secret Teacher Exercises</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText(/Access Denied \(403 Forbidden\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Your current account role is/i)).toBeInTheDocument();
    expect(screen.getByText('STUDENT')).toBeInTheDocument();
    expect(screen.queryByText('Secret Teacher Exercises')).not.toBeInTheDocument();
  });

  it('displays 403 Forbidden when a teacher attempts accessing admin-only user management', () => {
    mockAuthUser({ id: 5, email: 'prof@lab.edu', role: 'teacher' });

    render(
      <MemoryRouter initialEntries={['/admin/users']}>
        <ProtectedRoute allowedRoles={['admin']}>
          <div>Admin User Management System</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText(/Access Denied \(403 Forbidden\)/i)).toBeInTheDocument();
    expect(screen.getByText('TEACHER')).toBeInTheDocument();
    expect(screen.queryByText('Admin User Management System')).not.toBeInTheDocument();
  });

  it('grants access to teacher for allowed teacher routes', () => {
    mockAuthUser({ id: 5, email: 'prof@lab.edu', role: 'teacher' });

    render(
      <MemoryRouter initialEntries={['/manage/exercises']}>
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <div>Welcome to Teacher Exercise Dashboard</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText('Welcome to Teacher Exercise Dashboard')).toBeInTheDocument();
    expect(screen.queryByText(/Access Denied/i)).not.toBeInTheDocument();
  });

  it('grants access to admin for all administrative routes', () => {
    mockAuthUser({ id: 1, email: 'admin@lab.edu', role: 'admin' });

    render(
      <MemoryRouter initialEntries={['/admin/users']}>
        <ProtectedRoute allowedRoles={['admin']}>
          <div>Admin Superuser Control Panel</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText('Admin Superuser Control Panel')).toBeInTheDocument();
    expect(screen.queryByText(/Access Denied/i)).not.toBeInTheDocument();
  });
});
