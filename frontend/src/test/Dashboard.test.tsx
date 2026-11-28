import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { HeroSection } from '../pages/student/dashboard/HeroSection';
import { QuickActions } from '../pages/student/dashboard/QuickActions';
import { CodingPracticeCard } from '../pages/student/dashboard/CodingPracticeCard';
import { ProgressRingCard } from '../pages/student/dashboard/ProgressRingCard';
import { AIAssistantCard } from '../pages/student/dashboard/AIAssistantCard';
import { StudyPlanCard } from '../pages/student/dashboard/StudyPlanCard';
import { RecommendedCard } from '../pages/student/dashboard/RecommendedCard';
import { LabStatusCard } from '../pages/student/dashboard/LabStatusCard';
import { ChallengeZoneCard } from '../pages/student/dashboard/ChallengeZoneCard';
import { DashboardPage } from '../pages/student/DashboardPage';

// Mock AuthContext
vi.mock('../auth/AuthContext', () => ({
  useAuth: vi.fn(() => ({
    user: { id: 1, email: 'student@cloudlab.edu', role: 'student' },
    token: 'mock-jwt-token',
    isLoading: false,
    rateLimitError: null,
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
    clearRateLimitError: vi.fn(),
  })),
}));

// Mock API Client
vi.mock('../api/client', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
  getErrorMessage: (err: any) => err?.message || 'Error occurred',
}));

// Mock Services
vi.mock('../api/services', () => ({
  progressApi: {
    getMyProgress: vi.fn(),
    getRecommendations: vi.fn(),
  },
  exercisesApi: {
    list: vi.fn(),
    get: vi.fn(),
  },
  quizzesApi: {
    list: vi.fn(),
  },
  notesApi: {
    list: vi.fn(),
  },
  filesApi: {
    list: vi.fn(),
  },
}));

import { useAuth } from '../auth/AuthContext';
import { api } from '../api/client';
import {
  progressApi,
  exercisesApi,
  quizzesApi,
  notesApi,
  filesApi,
} from '../api/services';

const mockProgress = {
  current_streak_days: 5,
  longest_streak_days: 10,
  total_submissions: 20,
  passed_submissions: 15,
  per_topic: [
    {
      topic: 'Functions',
      completed_exercises: 3,
      total_exercises: 5,
      quizzes_taken: 1,
      average_quiz_score: 85,
    },
    {
      topic: 'Loops',
      completed_exercises: 4,
      total_exercises: 4,
      quizzes_taken: 1,
      average_quiz_score: 90,
    },
  ],
};

const mockExercises = [
  {
    id: 101,
    title: 'Fibonacci Sequence',
    description: 'Calculate nth fibonacci number efficiently.',
    difficulty: 'medium',
    topic: 'Recursion',
  },
  {
    id: 102,
    title: 'Two Sum',
    description: 'Find two indices that sum to target.',
    difficulty: 'easy',
    topic: 'Arrays',
  },
];

const mockRecommendations = {
  recommended_exercises: [
    {
      exercise_id: 101,
      title: 'Fibonacci Sequence',
      topic: 'Recursion',
      difficulty: 'medium',
      reason: 'Improve recursion skills',
    },
  ],
  weak_topics: [
    {
      topic: 'Recursion',
      exercise_pass_rate: 0.4,
      avg_quiz_score: 60,
    },
  ],
};

function renderWithClient(ui: React.ReactElement) {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
    },
  });
  return render(
    <QueryClientProvider client={qc}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>
  );
}

describe('Dashboard Component Suite', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(progressApi.getMyProgress).mockResolvedValue(mockProgress as any);
    vi.mocked(progressApi.getRecommendations).mockResolvedValue(mockRecommendations as any);
    vi.mocked(exercisesApi.list).mockResolvedValue(mockExercises as any);
    vi.mocked(quizzesApi.list).mockResolvedValue([{ id: 1, title: 'Python Basics' }] as any);
    vi.mocked(notesApi.list).mockResolvedValue([{ id: 1, title: 'Loops note' }] as any);
    vi.mocked(filesApi.list).mockResolvedValue([{ id: 1, filename: 'solution.py', size_bytes: 512 }] as any);
    vi.mocked(api.get).mockResolvedValue({ data: { status: 'ok' } });
  });

  describe('HeroSection', () => {
    it('renders student greeting, streak, and derived XP and level', async () => {
      renderWithClient(<HeroSection />);

      expect(screen.getByText(/Code\. Run\. Learn in the cloud\./i)).toBeInTheDocument();
      expect(screen.getByText(/student/i)).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.getByText(/5-day streak/i)).toBeInTheDocument();
        // XP = 15 passed * 10 + (85 + 90) * 5 = 150 + 875 = 1025 XP -> Level 2
        expect(screen.getByText(/Level 2/i)).toBeInTheDocument();
        expect(screen.getByText(/Today's Goal/i)).toBeInTheDocument();
      });
    });
  });

  describe('QuickActions', () => {
    it('renders all 6 navigation tiles with proper labels', () => {
      renderWithClient(<QuickActions />);

      expect(screen.getByText('Start Coding')).toBeInTheDocument();
      expect(screen.getByText('Topic Notes')).toBeInTheDocument();
      expect(screen.getByText('Take a Quiz')).toBeInTheDocument();
      expect(screen.getByText('Ask AI')).toBeInTheDocument();
      expect(screen.getByText('Upload Files')).toBeInTheDocument();
      expect(screen.getByText('Track Progress')).toBeInTheDocument();
      // Ask AI should display "Soon" badge
      expect(screen.getByText('Soon')).toBeInTheDocument();
    });
  });

  describe('CodingPracticeCard', () => {
    it('renders featured problem and difficulty badge', async () => {
      renderWithClient(<CodingPracticeCard />);

      await waitFor(() => {
        expect(screen.getByText('Fibonacci Sequence')).toBeInTheDocument();
        expect(screen.getByText('medium')).toBeInTheDocument();
        expect(screen.getByText('Start Problem')).toBeInTheDocument();
      });
    });

    it('gracefully handles API errors with an alert without crashing', async () => {
      vi.mocked(exercisesApi.list).mockRejectedValueOnce(new Error('Network failure'));

      renderWithClient(<CodingPracticeCard />);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText(/Network failure/i)).toBeInTheDocument();
      });
    });
  });

  describe('ProgressRingCard', () => {
    it('calculates composite progress and renders legend values', async () => {
      renderWithClient(<ProgressRingCard />);

      await waitFor(() => {
        expect(screen.getByText('Your Progress')).toBeInTheDocument();
        expect(screen.getByText('Coding')).toBeInTheDocument();
        expect(screen.getByText('Quizzes')).toBeInTheDocument();
        expect(screen.getByText(/saved/i)).toBeInTheDocument();
        expect(screen.getAllByText(/files/i).length).toBeGreaterThan(0);
      });
    });

    it('renders error notice if progress endpoint fails', async () => {
      vi.mocked(progressApi.getMyProgress).mockRejectedValueOnce(new Error('Progress fetch failed'));

      renderWithClient(<ProgressRingCard />);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText(/Progress fetch failed/i)).toBeInTheDocument();
      });
    });
  });

  describe('AIAssistantCard', () => {
    it('shows Online badge when /health succeeds', async () => {
      vi.mocked(api.get).mockResolvedValueOnce({ data: { status: 'ok' } });

      renderWithClient(<AIAssistantCard />);

      await waitFor(() => {
        expect(screen.getByText('Online')).toBeInTheDocument();
      });
      // Direct chat input must be disabled with tooltip
      const input = screen.getByLabelText(/Ask AI study question/i);
      expect(input).toBeDisabled();
    });

    it('shows Offline badge when /health returns error', async () => {
      vi.mocked(api.get).mockRejectedValueOnce(new Error('Backend offline'));

      renderWithClient(<AIAssistantCard />);

      await waitFor(() => {
        expect(screen.getByText('Offline')).toBeInTheDocument();
      });
    });
  });

  describe('LabStatusCard', () => {
    it('shows all services as ready when health check passes', async () => {
      vi.mocked(api.get).mockResolvedValueOnce({ data: { status: 'ok' } });

      renderWithClient(<LabStatusCard />);

      await waitFor(() => {
        expect(screen.getByText('All Systems Online')).toBeInTheDocument();
        expect(screen.getByText('Python Sandbox')).toBeInTheDocument();
        expect(screen.getByText('REST API')).toBeInTheDocument();
        expect(screen.getByText('Database')).toBeInTheDocument();
      });
    });

    it('shows unavailable status when health check fails', async () => {
      vi.mocked(api.get).mockRejectedValueOnce(new Error('503 Service Unavailable'));

      renderWithClient(<LabStatusCard />);

      await waitFor(() => {
        expect(screen.getByText(/One or more services unavailable/i)).toBeInTheDocument();
      });
    });
  });

  describe('StudyPlanCard & RecommendedCard', () => {
    it('renders suggested study items mapped to Days', async () => {
      renderWithClient(<StudyPlanCard />);

      await waitFor(() => {
        expect(screen.getByText('Study Plan')).toBeInTheDocument();
        expect(screen.getByText('Suggested')).toBeInTheDocument();
        expect(screen.getByText('Today')).toBeInTheDocument();
      });
    });

    it('renders recommendations and focus areas', async () => {
      renderWithClient(<RecommendedCard />);

      await waitFor(() => {
        expect(screen.getByText('Recommended for You')).toBeInTheDocument();
        expect(screen.getByText('Improve recursion skills')).toBeInTheDocument();
        expect(screen.getByText('Focus Areas')).toBeInTheDocument();
      });
    });
  });

  describe('ChallengeZoneCard', () => {
    it('displays coming soon badge and disabled button', () => {
      renderWithClient(<ChallengeZoneCard />);

      expect(screen.getByText('Challenge Zone')).toBeInTheDocument();
      expect(screen.getByText('Coming Soon')).toBeInTheDocument();
      const button = screen.getByRole('button', { name: /Play Now — Coming Soon/i });
      expect(button).toBeDisabled();
    });
  });

  describe('Full Student Dashboard & Fault Isolation', () => {
    it('renders complete dashboard without crashing even when one query fails', async () => {
      // Simulate failure only in recommendationsApi
      vi.mocked(progressApi.getRecommendations).mockRejectedValueOnce(new Error('Recommendation service down'));

      renderWithClient(<DashboardPage />);

      // HeroSection still loads
      expect(screen.getByText(/Code\. Run\. Learn in the cloud\./i)).toBeInTheDocument();

      // QuickActions still loads
      expect(screen.getByText('Start Coding')).toBeInTheDocument();

      // CodingPractice still loads
      await waitFor(() => {
        expect(screen.getByText('Fibonacci Sequence')).toBeInTheDocument();
      });

      // RecommendedCard isolated error alert is shown without crashing the rest of dashboard
      await waitFor(() => {
        expect(screen.getAllByText(/Recommendation service down/i).length).toBeGreaterThan(0);
      });

      // LabStatusCard still loads
      expect(screen.getByText('Lab Status')).toBeInTheDocument();
    });

    it('renders instructor console for teacher role', async () => {
      vi.mocked(useAuth).mockReturnValueOnce({
        user: { id: 2, email: 'teacher@cloudlab.edu', role: 'teacher' },
        token: 'mock-jwt-token',
        isLoading: false,
        rateLimitError: null,
        login: vi.fn(),
        logout: vi.fn(),
        register: vi.fn(),
        clearRateLimitError: vi.fn(),
      });

      renderWithClient(<DashboardPage />);

      expect(screen.getByText('Instructor Console')).toBeInTheDocument();
      expect(screen.getByText('Curriculum Editor')).toBeInTheDocument();
      expect(screen.getByText('Manage Exercises')).toBeInTheDocument();
      expect(screen.getByText('Manage Quizzes')).toBeInTheDocument();
    });
  });
});
