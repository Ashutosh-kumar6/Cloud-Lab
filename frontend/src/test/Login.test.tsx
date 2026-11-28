import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../auth/AuthContext';
import { LoginPage } from '../pages/LoginPage';

// Mock Axios API
vi.mock('../api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/client')>();
  return {
    ...actual,
    api: {
      post: vi.fn(),
      get: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
    getErrorMessage: (err: unknown) => {
      const e = err as { response?: { data?: { detail?: string } }; message?: string };
      return e?.response?.data?.detail ?? e?.message ?? 'Unknown error';
    },
  };
});

import { api } from '../api/client';

function renderLogin() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('LoginPage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders email, password fields and submit button', () => {
    renderLogin();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('shows validation error when email field is empty', () => {
    renderLogin();
    const emailField = screen.getByLabelText(/email/i) as HTMLInputElement;
    // Required attribute should be present
    expect(emailField.required).toBe(true);
  });

  it('shows error alert on bad credentials', async () => {
    const user = userEvent.setup();
    const mockPost = vi.mocked(api.post);
    mockPost.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 401, data: { detail: 'Incorrect email or password.' } },
      message: 'Request failed with status code 401',
    });

    renderLogin();
    await user.type(screen.getByLabelText(/email/i), 'wrong@test.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpassword');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('shows rate limit (429) error clearly', async () => {
    const user = userEvent.setup();
    const mockPost = vi.mocked(api.post);
    mockPost.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 429, data: { detail: 'Too many login attempts.' } },
      message: 'Request failed with status code 429',
    });

    renderLogin();
    await user.type(screen.getByLabelText(/email/i), 'user@test.com');
    await user.type(screen.getByLabelText(/password/i), 'pass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('toggles password visibility', async () => {
    const user = userEvent.setup();
    renderLogin();
    const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    // Find toggle button (aria-label contains "show" or "hide")
    const toggleBtn = screen.getByRole('button', { name: /show|hide/i });
    await user.click(toggleBtn);
    expect(passwordInput.type).toBe('text');

    await user.click(toggleBtn);
    expect(passwordInput.type).toBe('password');
  });

  it('disables submit button during login', async () => {
    const user = userEvent.setup();
    // Mock a slow response
    const mockPost = vi.mocked(api.post);
    mockPost.mockImplementationOnce(() => new Promise(resolve => setTimeout(resolve, 2000)));

    renderLogin();
    await user.type(screen.getByLabelText(/email/i), 'user@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    // Button should show loading state
    await waitFor(() => {
      const btn = screen.getByRole('button', { name: /signing in|sign in/i });
      expect(btn).toBeDisabled();
    });
  });
});
