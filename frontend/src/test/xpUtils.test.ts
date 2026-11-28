import { describe, it, expect } from 'vitest';
import {
  calculateXP,
  calculateLevel,
  xpInCurrentLevel,
  xpToNextLevel,
  levelProgressPercent,
  countTodayPassed,
  todayGoalPercent,
  XP_PER_PASSED_EXERCISE,
  XP_PER_QUIZ_SCORE_POINT,
  XP_PER_LEVEL,
  TODAY_GOAL_COUNT,
} from '../utils/xp';

describe('XP and Level Utility', () => {
  describe('calculateXP', () => {
    it('calculates 0 XP when there are no passed exercises or quiz scores', () => {
      expect(calculateXP(0, 0)).toBe(0);
    });

    it('calculates correct XP for passed exercises only (10 XP each)', () => {
      expect(calculateXP(5, 0)).toBe(5 * XP_PER_PASSED_EXERCISE); // 50
    });

    it('calculates correct XP for quiz scores (5 XP per percentage point)', () => {
      expect(calculateXP(0, 80)).toBe(80 * XP_PER_QUIZ_SCORE_POINT); // 400
    });

    it('combines exercise and quiz scores accurately', () => {
      // 10 passed exercises (100 XP) + 100% quiz score (500 XP) = 600 XP
      expect(calculateXP(10, 100)).toBe(600);
    });

    it('handles negative inputs safely by treating them as 0', () => {
      expect(calculateXP(-5, -20)).toBe(0);
    });
  });

  describe('calculateLevel', () => {
    it('returns Level 1 for 0 XP', () => {
      expect(calculateLevel(0)).toBe(1);
    });

    it('returns Level 1 for 999 XP', () => {
      expect(calculateLevel(999)).toBe(1);
    });

    it('promotes to Level 2 at exactly 1000 XP', () => {
      expect(calculateLevel(1000)).toBe(2);
    });

    it('returns Level 3 for 2500 XP', () => {
      expect(calculateLevel(2500)).toBe(3);
    });

    it('handles negative XP gracefully as Level 1', () => {
      expect(calculateLevel(-100)).toBe(1);
    });
  });

  describe('xpInCurrentLevel and xpToNextLevel', () => {
    it('computes XP within current level correctly', () => {
      expect(xpInCurrentLevel(0)).toBe(0);
      expect(xpInCurrentLevel(450)).toBe(450);
      expect(xpInCurrentLevel(1450)).toBe(450);
    });

    it('computes XP to next level correctly', () => {
      expect(xpToNextLevel(0)).toBe(XP_PER_LEVEL); // 1000
      expect(xpToNextLevel(450)).toBe(550);
      expect(xpToNextLevel(1000)).toBe(XP_PER_LEVEL); // exactly on boundary
    });

    it('computes level progress percentage correctly', () => {
      expect(levelProgressPercent(0)).toBe(0);
      expect(levelProgressPercent(250)).toBe(25);
      expect(levelProgressPercent(1750)).toBe(75);
    });
  });

  describe('countTodayPassed and todayGoalPercent', () => {
    it('filters passed submissions for current date', () => {
      const today = new Date().toISOString().slice(0, 10);
      const submissions = [
        { status: 'passed', created_at: `${today}T10:00:00Z` },
        { status: 'failed', created_at: `${today}T11:00:00Z` },
        { status: 'passed', created_at: '2020-01-01T10:00:00Z' },
        { status: 'passed', created_at: `${today}T12:00:00Z` },
      ];
      expect(countTodayPassed(submissions)).toBe(2);
    });

    it('returns 0 if no submissions occurred today', () => {
      const submissions = [
        { status: 'passed', created_at: '2020-01-01T10:00:00Z' },
      ];
      expect(countTodayPassed(submissions)).toBe(0);
    });

    it('calculates today goal progress percent capped at 100%', () => {
      expect(todayGoalPercent(0)).toBe(0);
      expect(todayGoalPercent(1)).toBe(Math.round((1 / TODAY_GOAL_COUNT) * 100)); // 33%
      expect(todayGoalPercent(3)).toBe(100);
      expect(todayGoalPercent(5)).toBe(100); // capped
    });
  });
});
