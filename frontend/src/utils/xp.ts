/**
 * XP and Level utility for AI Cloud Lab
 *
 * Formula (frontend-only; designed to be trivially migratable to the backend):
 *   XP  = (passed exercise submissions × 10) + (quiz score percentage points × 5)
 *   Level = floor(XP / 1000) + 1
 *   XP within current level = XP % 1000
 *   XP to next level = 1000 - (XP % 1000)
 *
 * Today's Goal: 3 passed submissions on the current calendar day.
 */

export const XP_PER_PASSED_EXERCISE = 10;
export const XP_PER_QUIZ_SCORE_POINT = 5; // per percentage point, e.g. score 80 → 400 XP
export const XP_PER_LEVEL = 1000;
export const TODAY_GOAL_COUNT = 3;

/**
 * Calculate total XP from progress stats.
 * @param passedSubmissions - Total passed exercise submissions
 * @param totalQuizScore    - Sum of all quiz score_percent values (e.g. 80 + 65 = 145)
 */
export function calculateXP(passedSubmissions: number, totalQuizScore: number): number {
  return (
    Math.max(0, passedSubmissions) * XP_PER_PASSED_EXERCISE +
    Math.max(0, totalQuizScore) * XP_PER_QUIZ_SCORE_POINT
  );
}

/** Level number (1-indexed) for a given XP total. */
export function calculateLevel(xp: number): number {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
}

/** XP accumulated within the current level (0 – 999). */
export function xpInCurrentLevel(xp: number): number {
  return Math.max(0, xp) % XP_PER_LEVEL;
}

/** XP needed to reach the next level. */
export function xpToNextLevel(xp: number): number {
  return XP_PER_LEVEL - xpInCurrentLevel(xp);
}

/** Percentage progress within the current level (0–100). */
export function levelProgressPercent(xp: number): number {
  return Math.round((xpInCurrentLevel(xp) / XP_PER_LEVEL) * 100);
}

/**
 * Count today's passed submissions from a list of Submission objects.
 * Uses the submission's `created_at` date string (ISO 8601).
 */
export function countTodayPassed(
  submissions: { status: string; created_at?: string }[]
): number {
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  return submissions.filter(
    (s) => s.status === 'passed' && s.created_at?.startsWith(today)
  ).length;
}

/** Percentage of today's goal completed (0–100). */
export function todayGoalPercent(todayPassed: number): number {
  return Math.min(100, Math.round((todayPassed / TODAY_GOAL_COUNT) * 100));
}
