import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';
import { ThemeSwitcher } from '../components/ui/ThemeSwitcher';
import { SettingsPage } from '../pages/SettingsPage';
import { BreakReminderToast } from '../components/ui/BreakReminderToast';

// Mock AuthContext for SettingsPage
vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    user: {
      id: 1,
      email: 'student@example.com',
      role: 'student',
      created_at: '2026-01-15T10:00:00Z',
    },
  }),
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

// Helper component that consumes theme context
const ThemeTestConsumer: React.FC = () => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <span data-testid="resolved-theme">{resolvedTheme}</span>
      <button onClick={() => setTheme('light')}>Set Light</button>
      <button onClick={() => setTheme('dark')}>Set Dark</button>
      <button onClick={() => setTheme('eye')}>Set Eye</button>
      <button onClick={() => setTheme('system')}>Set System</button>
    </div>
  );
};

describe('Theme System & Appearance', () => {
  let listeners: Array<(e: { matches: boolean }) => void> = [];
  let matchesDark = true;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    listeners = [];
    matchesDark = true;

    // Define matchMedia mock that supports listener triggers
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: matchesDark,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((_event: string, cb: (e: { matches: boolean }) => void) => {
        listeners.push(cb);
      }),
      removeEventListener: vi.fn((_event: string, cb: (e: { matches: boolean }) => void) => {
        listeners = listeners.filter((l) => l !== cb);
      }),
      dispatchEvent: vi.fn(),
    }));
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  describe('ThemeProvider and useTheme hook', () => {
    it('sets dark theme as default on document element', () => {
      render(
        <ThemeProvider>
          <ThemeTestConsumer />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
      expect(screen.getByTestId('resolved-theme')).toHaveTextContent('dark');
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    it('switches to light theme and persists in localStorage', async () => {
      render(
        <ThemeProvider>
          <ThemeTestConsumer />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByText('Set Light'));

      await waitFor(() => {
        expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
        expect(screen.getByTestId('resolved-theme')).toHaveTextContent('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
        expect(localStorage.getItem('acl_theme')).toBe('light');
      });
    });

    it('switches to eye protection theme and sets data-theme="eye"', async () => {
      render(
        <ThemeProvider>
          <ThemeTestConsumer />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByText('Set Eye'));

      await waitFor(() => {
        expect(screen.getByTestId('current-theme')).toHaveTextContent('eye');
        expect(screen.getByTestId('resolved-theme')).toHaveTextContent('eye');
        expect(document.documentElement.getAttribute('data-theme')).toBe('eye');
        expect(localStorage.getItem('acl_theme')).toBe('eye');
      });
    });

    it('respects system theme and reacts to matchMedia change events', async () => {
      matchesDark = false; // System prefers light

      render(
        <ThemeProvider>
          <ThemeTestConsumer />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByText('Set System'));

      await waitFor(() => {
        expect(screen.getByTestId('current-theme')).toHaveTextContent('system');
        expect(screen.getByTestId('resolved-theme')).toHaveTextContent('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
      });

      // Simulate OS switching to dark
      matchesDark = true;
      act(() => {
        listeners.forEach((l) => l({ matches: true }));
      });

      await waitFor(() => {
        expect(screen.getByTestId('resolved-theme')).toHaveTextContent('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
      });
    });

    it('restores stored theme from localStorage on mount', () => {
      localStorage.setItem('acl_theme', 'eye');

      render(
        <ThemeProvider>
          <ThemeTestConsumer />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('eye');
      expect(screen.getByTestId('resolved-theme')).toHaveTextContent('eye');
      expect(document.documentElement.getAttribute('data-theme')).toBe('eye');
    });
  });

  describe('ThemeSwitcher (TopBar Dropdown)', () => {
    it('renders toggle button with accessible aria attributes', () => {
      render(
        <ThemeProvider>
          <ThemeSwitcher />
        </ThemeProvider>
      );

      const button = screen.getByRole('button', { name: /switch color theme/i });
      expect(button).toBeInTheDocument();
      expect(button).toHaveAttribute('aria-haspopup', 'listbox');
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('opens dropdown menu on click with all four theme options', async () => {
      const user = userEvent.setup();
      render(
        <ThemeProvider>
          <ThemeSwitcher />
        </ThemeProvider>
      );

      const button = screen.getByRole('button', { name: /switch color theme/i });
      await user.click(button);

      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('listbox', { name: /color themes/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^dark/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^light/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /eye protection/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /system/i })).toBeInTheDocument();
    });

    it('selects Eye Protection from dropdown and updates data-theme attribute', async () => {
      const user = userEvent.setup();
      render(
        <ThemeProvider>
          <ThemeSwitcher />
        </ThemeProvider>
      );

      await user.click(screen.getByRole('button', { name: /switch color theme/i }));
      const eyeOption = screen.getByRole('option', { name: /eye protection/i });
      await user.click(eyeOption);

      await waitFor(() => {
        expect(document.documentElement.getAttribute('data-theme')).toBe('eye');
        expect(localStorage.getItem('acl_theme')).toBe('eye');
      });

      // Dropdown closes on selection
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('closes menu when Escape is pressed', async () => {
      const user = userEvent.setup();
      render(
        <ThemeProvider>
          <ThemeSwitcher />
        </ThemeProvider>
      );

      await user.click(screen.getByRole('button', { name: /switch color theme/i }));
      expect(screen.getByRole('listbox')).toBeInTheDocument();

      await user.keyboard('{Escape}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('SettingsPage Appearance Section', () => {
    it('renders all 4 theme preview cards and marks active theme', () => {
      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ThemeProvider>
              <SettingsPage />
            </ThemeProvider>
          </MemoryRouter>
        </QueryClientProvider>
      );

      expect(screen.getByText(/appearance & theme/i)).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: /dark theme/i })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: /light theme/i })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: /eye protection/i })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: /system automatic/i })).toBeInTheDocument();
    });

    it('changes theme when clicking a preview card in Settings', async () => {
      const user = userEvent.setup();
      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ThemeProvider>
              <SettingsPage />
            </ThemeProvider>
          </MemoryRouter>
        </QueryClientProvider>
      );

      const lightCard = screen.getByRole('radio', { name: /light theme/i });
      await user.click(lightCard);

      await waitFor(() => {
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
        expect(localStorage.getItem('acl_theme')).toBe('light');
      });
    });

    it('toggles Auto-enable Eye Protection schedule and persists to storage', async () => {
      const user = userEvent.setup();
      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ThemeProvider>
              <SettingsPage />
            </ThemeProvider>
          </MemoryRouter>
        </QueryClientProvider>
      );

      const autoEyeToggle = screen.getByRole('checkbox', { name: /toggle auto-enable eye protection at night/i });
      expect(autoEyeToggle).not.toBeChecked();

      await user.click(autoEyeToggle);

      await waitFor(() => {
        expect(autoEyeToggle).toBeChecked();
        expect(localStorage.getItem('acl_auto_eye')).toBe('true');
      });
    });

    it('toggles Break Reminder and triggers preview toast', async () => {
      const user = userEvent.setup();
      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ThemeProvider>
              <SettingsPage />
              <BreakReminderToast />
            </ThemeProvider>
          </MemoryRouter>
        </QueryClientProvider>
      );

      const reminderToggle = screen.getByRole('checkbox', { name: /toggle 30-minute break reminder/i });
      expect(reminderToggle).not.toBeChecked();

      await user.click(reminderToggle);
      expect(reminderToggle).toBeChecked();
      expect(localStorage.getItem('acl_break_reminder')).toBe('true');

      // Click "Test Toast" button
      const testToastBtn = screen.getByRole('button', { name: /preview break reminder toast/i });
      await user.click(testToastBtn);

      // Toast appears with polite status role
      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.getByText(/eye comfort reminder/i)).toBeInTheDocument();

      // Dismiss toast
      const dismissBtn = screen.getByRole('button', { name: /dismiss break reminder/i });
      await user.click(dismissBtn);

      expect(screen.queryByText(/eye comfort reminder/i)).not.toBeInTheDocument();
    });
  });
});
