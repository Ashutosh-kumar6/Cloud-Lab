/**
 * Core API Types mapped from FastAPI OpenAPI Schema
 */

export interface Environment {
  id: number;
  slug: string;
  name: string;
  language: string;
  file_extension: string;
  docker_image: string;
  compile_command?: string | null;
  run_command: string;
  is_active: boolean;
  icon: string;
  description: string;
  created_at?: string;
}

export interface User {
  id: number;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  selected_environment_id?: number | null;
  is_active?: boolean;
  created_at?: string;
}

export interface AdminUser extends User {
  is_active?: boolean;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface CheckResult {
  id: number;
  description: string;
  check_type: string;
  passed: boolean;
  target_path?: string | null;
  message?: string | null;
}

export interface TestCase {
  id: number;
  input?: string;
  input_text?: string;
  expected_output?: string;
  is_hidden?: boolean;
  check_type?: string;
  target_path?: string | null;
  expected_value?: string | null;
  description?: string | null;
}

export interface TestCaseInput {
  id?: number;
  input: string;
  expected_output: string;
  is_hidden: boolean;
  check_type?: string;
  target_path?: string | null;
  expected_value?: string | null;
  description?: string | null;
}

export interface ExerciseSummary {
  id: number;
  title: string;
  description?: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'beginner' | 'intermediate' | 'advanced' | string;
  topic: string;
  environment_id?: number | null;
}

export interface ExerciseDetail extends ExerciseSummary {
  description: string;
  starter_code?: string;
  environment_id?: number | null;
  setup_script?: string | null;
  file_tree_preview?: string | null;
  test_cases?: TestCase[];
  sample_test_cases?: TestCase[];
}

export interface ExerciseCreateInput {
  title: string;
  description: string;
  starter_code?: string;
  difficulty: 'easy' | 'medium' | 'hard' | string;
  topic: string;
  environment_id?: number | null;
  setup_script?: string | null;
  file_tree_preview?: string | null;
  test_cases: {
    input_text?: string;
    expected_output?: string;
    is_hidden?: boolean;
    check_type?: string;
    target_path?: string | null;
    expected_value?: string | null;
    description?: string | null;
  }[];
}

export interface Submission {
  id: number;
  user_id: number;
  exercise_id: number;
  code: string;
  status: 'running' | 'passed' | 'failed' | 'timeout' | 'compile_error' | 'error';
  passed_count: number;
  total_count: number;
  output?: string;
  compile_output?: string | null;
  stdout?: string | null;
  stderr?: string | null;
  check_results?: CheckResult[] | null;
  created_at?: string;
}

export interface AIExplanation {
  submission_id: number;
  explanation: string;
}

export interface TopicProgress {
  topic: string;
  completed_exercises: number;
  total_exercises: number;
  quizzes_taken: number;
  average_quiz_score: number;
}

export interface StudentProgress {
  current_streak_days: number;
  longest_streak_days: number;
  total_submissions: number;
  passed_submissions: number;
  per_topic: TopicProgress[];
}

export interface RecommendedExercise {
  exercise_id: number;
  title: string;
  topic: string;
  difficulty: string;
  reason: string;
}

export interface WeakTopic {
  topic: string;
  exercise_pass_rate: number;
  avg_quiz_score: number;
}

export interface Recommendations {
  recommended_exercises: RecommendedExercise[];
  weak_topics: WeakTopic[];
}

export interface QuizSummary {
  id: number;
  title: string;
  topic: string;
  description?: string;
  difficulty?: string;
  environment_id?: number | null;
  total_questions?: number;
  question_count?: number;
  created_at?: string;
}

export interface QuestionStudent {
  id: number;
  quiz_id?: number;
  prompt?: string;
  question_text?: string;
  choices?: string[];
  options?: string[];
}

export interface QuestionTeacher {
  id?: number;
  quiz_id?: number;
  question_text: string;
  options: string[];
  correct_option: number;
  explanation?: string | null;
  // Fallback aliases
  prompt?: string;
  choices?: string[];
  correct_answer_idx?: number;
}

export interface QuizDetailStudent {
  id: number;
  title: string;
  topic: string;
  description?: string;
  environment_id?: number | null;
  created_at?: string;
  questions: QuestionStudent[];
}

export interface QuizDetailTeacher {
  id: number;
  title: string;
  topic: string;
  description?: string | null;
  difficulty?: string;
  environment_id?: number | null;
  created_at?: string;
  questions: QuestionTeacher[];
}

export interface QuizCreateInput {
  title: string;
  topic: string;
  description?: string;
  difficulty?: string;
  environment_id?: number | null;
  questions: {
    question_text: string;
    options: string[];
    correct_option: number;
    explanation?: string | null;
  }[];
}

export interface QuizAttemptStart {
  attempt_id: number;
  quiz_id: number;
  quiz_title?: string;
  topic?: string;
  questions: QuestionStudent[];
}

export interface QuestionFeedback {
  question_id: number;
  question_text?: string;
  options?: string[];
  selected_idx?: number;
  selected_option?: number | null;
  correct_idx?: number;
  correct_option?: number;
  is_correct?: boolean;
  explanation?: string;
}

export interface QuizAttemptResult {
  attempt_id?: number;
  quiz_id: number;
  score_percent: number;
  passed: boolean;
  questions: QuestionFeedback[];
}

export interface QuizAttemptAdmin {
  id: number;
  quiz_id: number;
  user_id?: number;
  user_email?: string;
  quiz_title?: string;
  topic?: string;
  score: number;
  total_questions: number;
  correct_answers: number;
  completed: boolean;
  created_at?: string;
  completed_at?: string;
}

export interface NoteSummary {
  id: number;
  exercise_id?: number;
  title: string;
  environment_id?: number | null;
  updated_at?: string;
}

export interface NoteDetail {
  id: number;
  user_id: number;
  exercise_id?: number;
  title: string;
  content: string;
  environment_id?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectFile {
  id: number;
  filename: string;
  size_bytes: number;
  created_at?: string;
  updated_at?: string;
}

export interface ApiErrorResponse {
  detail?: string | { msg?: string; loc?: (string | number)[] }[];
}
