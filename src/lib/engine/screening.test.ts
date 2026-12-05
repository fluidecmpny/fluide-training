import { describe, expect, it } from 'vitest';
import { screen } from './screening';
import { NO_RISK } from './testFixtures';
import type { ScreeningAnswers } from './types';

describe('screen', () => {
  it('is clear when nothing is reported', () => {
    expect(screen(NO_RISK)).toBe('clear');
  });

  it.each<keyof ScreeningAnswers>(['chestPain', 'dizziness', 'heartCondition', 'recentSurgery', 'pregnancyOrPostpartum'])(
    'refers to a professional on %s',
    (flag) => {
      expect(screen({ ...NO_RISK, [flag]: true })).toBe('refer');
    },
  );

  it('asks for caution on joint pain or injury', () => {
    expect(screen({ ...NO_RISK, jointPainOrInjury: true })).toBe('caution');
  });

  it('lets a refer flag win over a caution flag', () => {
    expect(screen({ ...NO_RISK, jointPainOrInjury: true, chestPain: true })).toBe('refer');
  });
});
