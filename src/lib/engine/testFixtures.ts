// Shared builders for engine tests.

import type { Assessment, ScreeningAnswers } from './types';

export const NO_RISK: ScreeningAnswers = {
  chestPain: false,
  dizziness: false,
  heartCondition: false,
  recentSurgery: false,
  jointPainOrInjury: false,
  pregnancyOrPostpartum: false,
};

export function assessment(overrides: Partial<Assessment> = {}): Assessment {
  return {
    date: '2026-12-05',
    goal: 'hypertrophy',
    sessionsPerWeek: 3,
    sessionMinutes: 45,
    equipment: [],
    screening: NO_RISK,
    medicalClearance: false,
    tests: [],
    ...overrides,
  };
}
