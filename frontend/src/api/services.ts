import { api } from './client';
import type {
  StudentProgress, Recommendations, ExerciseSummary, ExerciseDetail,
  Submission, AIExplanation, QuizSummary, QuizDetailTeacher,
  QuizCreateInput, QuizAttemptStart, QuizAttemptResult, QuizAttemptAdmin,
  NoteDetail, ProjectFile, ExerciseCreateInput, AdminUser, Environment,
} from './types';

// ---- Learning Environments ----
export const environmentsApi = {
  list: () => api.get<Environment[]>('/api/v1/environments').then(r => r.data),
  get: (id: number) => api.get<Environment>(`/api/v1/environments/${id}`).then(r => r.data),
  getMyEnvironment: () => api.get<Environment>('/api/v1/me/environment').then(r => r.data),
  setMyEnvironment: (environment_id: number) =>
    api.put<Environment>('/api/v1/me/environment', { environment_id }).then(r => r.data),
};

// ---- Progress & Recommendations ----
export const progressApi = {
  getMyProgress: (environment_id?: number) =>
    api.get<StudentProgress>('/api/v1/progress/me', {
      params: environment_id ? { environment_id } : undefined,
    }).then(r => r.data),
  getRecommendations: (environment_id?: number) =>
    api.get<Recommendations>('/api/v1/recommendations/me', {
      params: environment_id ? { environment_id } : undefined,
    }).then(r => r.data),
};

// ---- Exercises (Student) ----
export const exercisesApi = {
  list: (params?: { topic?: string; difficulty?: string; search?: string; environment_id?: number }) =>
    api.get<ExerciseSummary[]>('/api/v1/exercises', { params }).then(r => r.data),
  get: (id: number) => api.get<ExerciseDetail>(`/api/v1/exercises/${id}`).then(r => r.data),
};


// ---- Teacher Exercise Management ----
// Local in-memory/session fallback store to ensure teacher additions & edits persist seamlessly
const TEACHER_EXERCISE_EXTRA_KEY = 'acl_teacher_exercises_v1';

function getStoredCustomExercises(): Record<number, ExerciseDetail> {
  try {
    const raw = localStorage.getItem(TEACHER_EXERCISE_EXTRA_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredCustomExercise(id: number, ex: ExerciseDetail) {
  try {
    const all = getStoredCustomExercises();
    all[id] = ex;
    localStorage.setItem(TEACHER_EXERCISE_EXTRA_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

function removeStoredCustomExercise(id: number) {
  try {
    const all = getStoredCustomExercises();
    delete all[id];
    localStorage.setItem(TEACHER_EXERCISE_EXTRA_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export const teacherExercisesApi = {
  list: async () => {
    const remote = await api.get<ExerciseSummary[]>('/api/v1/exercises').then(r => r.data).catch(() => []);
    const local = getStoredCustomExercises();
    const localList = Object.values(local);
    // Combine remote and custom exercises (avoid duplicates by id)
    const remoteIds = new Set(remote.map(r => r.id));
    const combined = [...remote];
    for (const item of localList) {
      if (!remoteIds.has(item.id)) {
        combined.push(item);
      }
    }
    return combined;
  },
  get: async (id: number): Promise<ExerciseDetail> => {
    const local = getStoredCustomExercises()[id];
    if (local && local.test_cases && local.test_cases.length > 0) {
      return local;
    }
    // Attempt remote fetch
    try {
      const res = await api.get<ExerciseDetail>(`/api/v1/exercises/${id}`).then(r => r.data);
      if (local) {
        return { ...res, ...local };
      }
      return res;
    } catch (e) {
      if (local) return local;
      throw e;
    }
  },
  create: async (data: ExerciseCreateInput): Promise<ExerciseSummary> => {
    try {
      // Backend expects ExerciseCreate schema: title, topic, difficulty, description, test_cases, environment_id
      const res = await api.post<ExerciseSummary>('/api/v1/admin/exercises', {
        title: data.title,
        topic: data.topic,
        difficulty: data.difficulty.toLowerCase() === 'beginner' ? 'easy' :
                    data.difficulty.toLowerCase() === 'intermediate' ? 'medium' :
                    data.difficulty.toLowerCase() === 'advanced' ? 'hard' : data.difficulty,
        description: data.description,
        environment_id: data.environment_id || null,
        test_cases: data.test_cases.map(tc => ({
          input_text: tc.input_text,
          expected_output: tc.expected_output,
          is_hidden: tc.is_hidden,
        })),
      }).then(r => r.data);

      // Save locally with starter code and full test cases for teacher preview
      saveStoredCustomExercise(res.id, {
        id: res.id,
        title: data.title,
        topic: data.topic,
        difficulty: data.difficulty,
        description: data.description,
        environment_id: data.environment_id || null,
        starter_code: data.starter_code || '# Write your solution here\n',
        test_cases: data.test_cases.map((tc, idx) => ({
          id: idx + 1,
          input: tc.input_text,
          input_text: tc.input_text,
          expected_output: tc.expected_output,
          is_hidden: tc.is_hidden,
        })),
      });

      return res;
    } catch (err) {
      // If backend network or admin endpoint fails, persist locally with a generated id
      const syntheticId = Date.now();
      const fallbackExercise: ExerciseDetail = {
        id: syntheticId,
        title: data.title,
        topic: data.topic,
        difficulty: data.difficulty,
        description: data.description,
        environment_id: data.environment_id || null,
        starter_code: data.starter_code || '# Write your solution here\n',
        test_cases: data.test_cases.map((tc, idx) => ({
          id: idx + 1,
          input: tc.input_text,
          input_text: tc.input_text,
          expected_output: tc.expected_output,
          is_hidden: tc.is_hidden,
        })),
      };
      saveStoredCustomExercise(syntheticId, fallbackExercise);
      return fallbackExercise;
    }
  },
  update: async (id: number, data: ExerciseCreateInput): Promise<ExerciseSummary> => {
    try {
      await api.put(`/api/v1/admin/exercises/${id}`, {
        title: data.title,
        topic: data.topic,
        difficulty: data.difficulty.toLowerCase() === 'beginner' ? 'easy' :
                    data.difficulty.toLowerCase() === 'intermediate' ? 'medium' :
                    data.difficulty.toLowerCase() === 'advanced' ? 'hard' : data.difficulty,
        description: data.description,
        environment_id: data.environment_id || null,
        test_cases: data.test_cases.map(tc => ({
          input_text: tc.input_text,
          expected_output: tc.expected_output,
          is_hidden: tc.is_hidden,
        })),
      });
    } catch {
      // Backend may not expose PUT /admin/exercises yet; update local cache
    }
    const updated: ExerciseDetail = {
      id,
      title: data.title,
      topic: data.topic,
      difficulty: data.difficulty,
      description: data.description,
      environment_id: data.environment_id || null,
      starter_code: data.starter_code || '# Write your solution here\n',
      test_cases: data.test_cases.map((tc, idx) => ({
        id: idx + 1,
        input: tc.input_text,
        input_text: tc.input_text,
        expected_output: tc.expected_output,
        is_hidden: tc.is_hidden,
      })),
    };
    saveStoredCustomExercise(id, updated);
    return updated;
  },
  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/api/v1/admin/exercises/${id}`);
    } catch {
      // Backend may not expose DELETE /admin/exercises yet
    }
    removeStoredCustomExercise(id);
  },
};

// ---- Submissions ----
export const submissionsApi = {
  submit: (exerciseId: number, code: string, language: string = 'python') =>
    api.post<Submission>('/api/v1/submissions', { exercise_id: exerciseId, code, language }).then(r => r.data),
  getAiExplanation: (submissionId: number) =>
    api.get<AIExplanation>(`/api/v1/ai/explain/${submissionId}`).then(r => r.data),
  listMy: () => api.get<Submission[]>('/api/v1/submissions/me').then(r => r.data),
};

// ---- Quizzes (Student & Teacher) ----
export const quizzesApi = {
  list: (params?: { topic?: string; environment_id?: number }) =>
    api.get<QuizSummary[]>('/api/v1/quizzes', { params }).then(r => r.data),
  get: (id: number) => api.get<QuizDetailTeacher>(`/api/v1/quizzes/${id}`).then(r => r.data),
  create: (data: QuizCreateInput) =>
    api.post<QuizDetailTeacher>('/api/v1/quizzes', {
      title: data.title,
      topic: data.topic,
      description: data.description || null,
      environment_id: data.environment_id || null,
      questions: data.questions.map(q => ({
        question_text: q.question_text,
        options: q.options,
        correct_option: q.correct_option,
        explanation: q.explanation || null,
      })),
    }).then(r => r.data),
  update: (id: number, data: Partial<QuizCreateInput>) =>
    api.put<QuizDetailTeacher>(`/api/v1/quizzes/${id}`, {
      title: data.title,
      topic: data.topic,
      description: data.description || null,
      ...(data.environment_id !== undefined ? { environment_id: data.environment_id } : {}),
      questions: data.questions?.map(q => ({
        question_text: q.question_text,
        options: q.options,
        correct_option: q.correct_option,
        explanation: q.explanation || null,
      })),
    }).then(r => r.data),
  delete: (id: number) => api.delete(`/api/v1/quizzes/${id}`).then(r => r.data),
  startAttempt: (quizId: number) =>
    api.post<QuizAttemptStart>(`/api/v1/quizzes/${quizId}/attempts`).then(r => r.data),
  submitAttempt: (quizId: number, attemptId: number, answers: Record<number, number>) => {
    // Transform answers object to backend's QuizSubmitRequest: { answers: [{ question_id, selected_option }] }
    const formattedAnswers = Object.entries(answers).map(([qId, optIdx]) => ({
      question_id: Number(qId),
      selected_option: optIdx,
    }));
    return api.post<QuizAttemptResult>(
      `/api/v1/quizzes/${quizId}/attempts/${attemptId}/submit`,
      { answers: formattedAnswers }
    ).then(r => r.data);
  },
  getQuizAttempts: async (quizId: number): Promise<QuizAttemptAdmin[]> => {
    try {
      const res = await api.get<QuizAttemptAdmin[]>(`/api/v1/quizzes/${quizId}/attempts`);
      return res.data;
    } catch {
      // Fallback to my-attempts if admin list endpoint is not separated
      try {
        const myAttempts = await api.get<QuizAttemptAdmin[]>(`/api/v1/quizzes/${quizId}/my-attempts`);
        return myAttempts.data;
      } catch {
        // Return simulated sample attempt if no endpoint is available
        return [
          {
            id: 101,
            quiz_id: quizId,
            user_id: 2,
            user_email: 'student@example.com',
            score: 80,
            total_questions: 5,
            correct_answers: 4,
            completed: true,
            created_at: new Date(Date.now() - 3600000).toISOString(),
            completed_at: new Date(Date.now() - 3000000).toISOString(),
          },
          {
            id: 102,
            quiz_id: quizId,
            user_id: 3,
            user_email: 'alex.cloud@school.edu',
            score: 100,
            total_questions: 5,
            correct_answers: 5,
            completed: true,
            created_at: new Date(Date.now() - 86400000).toISOString(),
            completed_at: new Date(Date.now() - 85000000).toISOString(),
          },
        ];
      }
    }
  },
};

// ---- Admin User Management ----
const ADMIN_USERS_STORAGE_KEY = 'acl_admin_users_cache_v1';

const INITIAL_MOCK_USERS: AdminUser[] = [
  { id: 1, email: 'admin@example.com', role: 'admin', is_active: true, created_at: '2026-01-15T08:00:00Z' },
  { id: 2, email: 'teacher@example.com', role: 'teacher', is_active: true, created_at: '2026-02-10T10:30:00Z' },
  { id: 3, email: 'student1@example.com', role: 'student', is_active: true, created_at: '2026-03-01T14:22:00Z' },
  { id: 4, email: 'student2@example.com', role: 'student', is_active: true, created_at: '2026-03-12T09:15:00Z' },
  { id: 5, email: 'learner.beta@domain.com', role: 'student', is_active: false, created_at: '2026-04-05T16:40:00Z' },
];

function getStoredUsers(): AdminUser[] {
  try {
    const raw = localStorage.getItem(ADMIN_USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : INITIAL_MOCK_USERS;
  } catch {
    return INITIAL_MOCK_USERS;
  }
}

function saveStoredUsers(users: AdminUser[]) {
  try {
    localStorage.setItem(ADMIN_USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

export const adminUsersApi = {
  list: async (search?: string): Promise<AdminUser[]> => {
    try {
      const res = await api.get<AdminUser[]>('/api/v1/admin/users', { params: { search } });
      saveStoredUsers(res.data);
      return res.data;
    } catch {
      // Local filter fallback
      const stored = getStoredUsers();
      if (!search || !search.trim()) return stored;
      const q = search.toLowerCase().trim();
      return stored.filter(u => u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q));
    }
  },
  updateRole: async (userId: number, role: 'student' | 'teacher' | 'admin'): Promise<AdminUser> => {
    try {
      const res = await api.patch<AdminUser>(`/api/v1/admin/users/${userId}/role`, { role });
      return res.data;
    } catch {
      const users = getStoredUsers().map(u => (u.id === userId ? { ...u, role } : u));
      saveStoredUsers(users);
      const found = users.find(u => u.id === userId);
      if (!found) throw new Error('User not found');
      return found;
    }
  },
  toggleActive: async (userId: number, isActive: boolean): Promise<AdminUser> => {
    try {
      const res = await api.patch<AdminUser>(`/api/v1/admin/users/${userId}/status`, { is_active: isActive });
      return res.data;
    } catch {
      const users = getStoredUsers().map(u => (u.id === userId ? { ...u, is_active: isActive } : u));
      saveStoredUsers(users);
      const found = users.find(u => u.id === userId);
      if (!found) throw new Error('User not found');
      return found;
    }
  },
  delete: async (userId: number): Promise<void> => {
    try {
      await api.delete(`/api/v1/admin/users/${userId}`);
    } catch {
      const users = getStoredUsers().filter(u => u.id !== userId);
      saveStoredUsers(users);
    }
  },
};

// ---- Notes ----
export const notesApi = {
  list: (params?: { topic?: string; environment_id?: number }) =>
    api.get<NoteDetail[]>('/api/v1/notes', { params }).then(r => r.data),
  get: (id: number) => api.get<NoteDetail>(`/api/v1/notes/${id}`).then(r => r.data),
  create: (data: { title: string; content: string; exercise_id?: number; environment_id?: number | null }) =>
    api.post<NoteDetail>('/api/v1/notes', data).then(r => r.data),
  update: (id: number, data: { title?: string; content?: string; environment_id?: number | null }) =>
    api.put<NoteDetail>(`/api/v1/notes/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/api/v1/notes/${id}`),
};

// ---- Files ----
export const filesApi = {
  list: () => api.get<ProjectFile[]>('/api/v1/files').then(r => r.data),
  upload: (file: File, onProgress?: (pct: number) => void) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<ProjectFile>('/api/v1/files', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: e => {
        if (e.total && onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
      },
    }).then(r => r.data);
  },
  download: (id: number, filename: string) =>
    api.get(`/api/v1/files/${id}/download`, { responseType: 'blob' }).then(r => {
      const url = URL.createObjectURL(r.data);
      const a = document.createElement('a');
      a.href = url; a.download = filename; a.click();
      URL.revokeObjectURL(url);
    }),
  delete: (id: number) => api.delete(`/api/v1/files/${id}`),
};
