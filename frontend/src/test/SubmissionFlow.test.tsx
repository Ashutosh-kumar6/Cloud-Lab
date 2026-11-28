import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../auth/AuthContext';
import { ExerciseDetailPage } from '../pages/student/ExerciseDetailPage';

// Mock Monaco Editor (not available in jsdom)
vi.mock('@monaco-editor/react', () => ({
  default: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <textarea
      data-testid="monaco-editor"
      value={value}
      onChange={e => onChange(e.target.value)}
    />
  ),
}));

// Mock the API services
vi.mock('../api/services', () => ({
  exercisesApi: { get: vi.fn() },
  submissionsApi: {
    submit: vi.fn(),
    getAiExplanation: vi.fn(),
  },
}));

// Mock the auth client module
vi.mock('../api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/client')>();
  return {
    ...actual,
    api: {
      get: vi.fn(),
      post: vi.fn(),
      interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
    },
    getErrorMessage: (err: unknown) => {
      const e = err as { response?: { data?: { detail?: string } }; message?: string };
      return e?.response?.data?.detail ?? e?.message ?? 'Unknown error';
    },
  };
});

import { exercisesApi, submissionsApi } from '../api/services';

const mockExercise = {
  id: 1,
  title: 'FizzBuzz',
  description: 'Write FizzBuzz from 1 to n.',
  difficulty: 'beginner',
  topic: 'Python',
  starter_code: 'def fizzbuzz(n):\n    pass',
  test_cases: [
    { id: 1, input: '5', expected_output: '1\n2\nFizz\n4\nBuzz', is_hidden: false },
    { id: 2, input: '15', expected_output: 'FizzBuzz', is_hidden: true },
  ],
};

function renderExerciseDetail(id = '1') {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <MemoryRouter initialEntries={[`/exercises/${id}`]}>
          <Routes>
            <Route path="/exercises/:id" element={<ExerciseDetailPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('ExerciseDetailPage — Submission Flow', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders exercise title and description after loading', async () => {
    vi.mocked(exercisesApi.get).mockResolvedValueOnce(mockExercise);
    renderExerciseDetail();

    await waitFor(() => {
      expect(screen.getByText('FizzBuzz')).toBeInTheDocument();
    });
    expect(screen.getByText(/Write FizzBuzz/)).toBeInTheDocument();
  });

  it('shows only visible test cases (hides hidden ones)', async () => {
    vi.mocked(exercisesApi.get).mockResolvedValueOnce(mockExercise);
    renderExerciseDetail();

    await waitFor(() => { screen.getByText('FizzBuzz'); });

    // Visible test case
    expect(screen.getByText(/Input 1:/)).toBeInTheDocument();
    // Hidden test case input (id=2) should NOT appear
    expect(screen.queryByText('15')).not.toBeInTheDocument();
  });

  it('renders Monaco editor with starter code', async () => {
    vi.mocked(exercisesApi.get).mockResolvedValueOnce(mockExercise);
    renderExerciseDetail();

    await waitFor(() => { screen.getByText('FizzBuzz'); });
    const editor = screen.getByTestId('monaco-editor') as HTMLTextAreaElement;
    expect(editor.value).toContain('def fizzbuzz');
  });

  it('shows "passed" status after a successful submission', async () => {
    vi.mocked(exercisesApi.get).mockResolvedValueOnce(mockExercise);
    vi.mocked(submissionsApi.submit).mockResolvedValueOnce({
      id: 42,
      user_id: 1,
      exercise_id: 1,
      code: 'def fizzbuzz(n): pass',
      status: 'passed',
      passed_count: 2,
      total_count: 2,
    });

    renderExerciseDetail();
    await waitFor(() => { screen.getByText('FizzBuzz'); });

    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(screen.getByText(/^passed$/i)).toBeInTheDocument();
      expect(screen.getByText(/2\/2/)).toBeInTheDocument();
    });
  });

  it('shows "failed" status and AI explanation button on failure', async () => {
    vi.mocked(exercisesApi.get).mockResolvedValueOnce(mockExercise);
    vi.mocked(submissionsApi.submit).mockResolvedValueOnce({
      id: 43,
      user_id: 1,
      exercise_id: 1,
      code: '',
      status: 'failed',
      passed_count: 0,
      total_count: 2,
      output: 'AssertionError: expected Buzz, got nothing',
    });

    renderExerciseDetail();
    await waitFor(() => { screen.getByText('FizzBuzz'); });

    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(screen.getByText(/failed/i)).toBeInTheDocument();
      expect(screen.getByText(/AI Error Explanation/i)).toBeInTheDocument();
    });
  });

  it('fetches and renders AI explanation when clicked', async () => {
    vi.mocked(exercisesApi.get).mockResolvedValueOnce(mockExercise);
    vi.mocked(submissionsApi.submit).mockResolvedValueOnce({
      id: 44, user_id: 1, exercise_id: 1, code: '', status: 'failed',
      passed_count: 0, total_count: 2, output: 'Error',
    });
    vi.mocked(submissionsApi.getAiExplanation).mockResolvedValueOnce({
      submission_id: 44,
      explanation: 'Your loop is off by one. Use range(1, n+1) instead.',
    });

    renderExerciseDetail();
    await waitFor(() => { screen.getByText('FizzBuzz'); });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));
    await waitFor(() => { screen.getByText(/AI Error Explanation/i); });

    const user = userEvent.setup();
    await user.click(screen.getByText(/AI Error Explanation/i));

    await waitFor(() => {
      expect(screen.getByText(/off by one/i)).toBeInTheDocument();
    });
  });

  it('shows submission error when submit API call fails', async () => {
    vi.mocked(exercisesApi.get).mockResolvedValueOnce(mockExercise);
    vi.mocked(submissionsApi.submit).mockRejectedValueOnce({
      response: { data: { detail: 'Rate limit exceeded.' } },
      message: 'Request failed',
    });

    renderExerciseDetail();
    await waitFor(() => { screen.getByText('FizzBuzz'); });
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });
});
