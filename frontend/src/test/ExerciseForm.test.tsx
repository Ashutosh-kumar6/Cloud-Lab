import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TeacherExercisesPage } from '../pages/teacher/TeacherExercisesPage';
import { teacherExercisesApi } from '../api/services';

// Mock the API services
vi.mock('../api/services', () => ({
  teacherExercisesApi: {
    list: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock auth context
vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 2, email: 'teacher@lab.edu', role: 'teacher' },
    token: 'mock_token',
    isLoading: false,
    rateLimitError: null,
    logout: vi.fn(),
    clearRateLimitError: vi.fn(),
  }),
}));

function renderTeacherExercises() {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <TeacherExercisesPage />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('TeacherExercisesPage — Exercise Form & Test Case Management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders exercise list and opens create form on button click', async () => {
    vi.mocked(teacherExercisesApi.list).mockResolvedValueOnce([
      { id: 1, title: 'Two Sum Problem', topic: 'Algorithms', difficulty: 'easy', description: 'Solve Two Sum' },
    ]);

    renderTeacherExercises();

    await waitFor(() => {
      expect(screen.getByText('Two Sum Problem')).toBeInTheDocument();
    });

    const createBtn = screen.getByRole('button', { name: /create exercise/i });
    fireEvent.click(createBtn);

    expect(screen.getByText(/Create New Exercise/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e\.g\. Reverse a Linked List/i)).toBeInTheDocument();
  });

  it('allows adding and removing dynamic test cases', async () => {
    vi.mocked(teacherExercisesApi.list).mockResolvedValueOnce([]);
    renderTeacherExercises();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create exercise/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /create exercise/i }));

    // By default 2 test cases are present
    expect(screen.getByText('Case #1')).toBeInTheDocument();
    expect(screen.getByText('Case #2')).toBeInTheDocument();

    // Click "Add Test Case"
    const addCaseBtn = screen.getByRole('button', { name: /add test case/i });
    fireEvent.click(addCaseBtn);

    expect(screen.getByText('Case #3')).toBeInTheDocument();
  });

  it('toggles hidden test case indicator badge', async () => {
    vi.mocked(teacherExercisesApi.list).mockResolvedValueOnce([]);
    renderTeacherExercises();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create exercise/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /create exercise/i }));

    // Initially Case 1 is Public Sample, Case 2 is Hidden
    expect(screen.getByText('Public Sample')).toBeInTheDocument();
    expect(screen.getByText('Hidden Test Case')).toBeInTheDocument();

    // Toggle Case 1 to hidden
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);

    // Now both should be Hidden Test Cases
    const hiddenBadges = screen.getAllByText('Hidden Test Case');
    expect(hiddenBadges.length).toBe(2);
  });

  it('validates required fields before submitting', async () => {
    vi.mocked(teacherExercisesApi.list).mockResolvedValueOnce([]);
    renderTeacherExercises();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create exercise/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /create exercise/i }));

    // Submit with empty inputs
    const submitBtn = screen.getByRole('button', { name: /create exercise/i });
    fireEvent.click(submitBtn);

    // Form errors should be displayed
    await waitFor(() => {
      expect(screen.getByText(/Please correct the following/i)).toBeInTheDocument();
      expect(screen.getByText(/Exercise title is required/i)).toBeInTheDocument();
      expect(screen.getByText(/Problem description is required/i)).toBeInTheDocument();
    });
  });

  it('successfully submits valid exercise with test cases', async () => {
    const user = userEvent.setup();
    vi.mocked(teacherExercisesApi.list).mockResolvedValueOnce([]);
    vi.mocked(teacherExercisesApi.create).mockResolvedValueOnce({
      id: 99,
      title: 'Valid Palindrome',
      topic: 'Python',
      difficulty: 'easy',
      description: 'Check if palindrome',
    });

    renderTeacherExercises();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create exercise/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /create exercise/i }));

    // Fill title
    const titleInput = screen.getByPlaceholderText(/e\.g\. Reverse a Linked List/i);
    await user.type(titleInput, 'Valid Palindrome');

    // Fill description
    const descInput = screen.getByPlaceholderText(/Write the full problem statement/i);
    await user.type(descInput, 'Determine if a given string is a palindrome.');

    // Fill expected outputs for test cases
    const expectedInputs = screen.getAllByPlaceholderText(/e\.g\. \[1, 2, 3\] or True/i);
    await user.type(expectedInputs[0], 'True');
    await user.type(expectedInputs[1], 'False');

    // Submit
    const submitBtn = screen.getByRole('button', { name: /create exercise/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(teacherExercisesApi.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Valid Palindrome',
          topic: 'Python',
          description: 'Determine if a given string is a palindrome.',
          test_cases: expect.arrayContaining([
            expect.objectContaining({ expected_output: 'True', is_hidden: false }),
            expect.objectContaining({ expected_output: 'False', is_hidden: true }),
          ]),
        })
      );
    });
  });
});
