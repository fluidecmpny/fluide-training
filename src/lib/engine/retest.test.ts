import { describe, expect, it } from 'vitest';
import { generateProgramme } from './generate';
import { applyRetest, daysBetween, isRetestDue } from './retest';
import { assessment } from './testFixtures';
import type { Programme } from './types';

function programme(): Programme {
  const result = generateProgramme(assessment({ tests: [{ progressionId: 'push', stepId: 'pushup', max: 10 }] }));
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

describe('daysBetween', () => {
  it('counts calendar days, across months and DST changes', () => {
    expect(daysBetween('2026-12-05', '2027-01-16')).toBe(42);
    expect(daysBetween('2027-03-20', '2027-04-03')).toBe(14);
  });

  it('rejects malformed dates', () => {
    expect(() => daysBetween('05/12/2026', '2026-12-06')).toThrow();
    expect(() => daysBetween('2026-13-40', '2026-12-06')).toThrow();
  });
});

describe('isRetestDue', () => {
  it('is due after six weeks, not before', () => {
    const p = programme();
    expect(isRetestDue(p, '2027-01-15')).toBe(false);
    expect(isRetestDue(p, '2027-01-16')).toBe(true);
  });
});

describe('applyRetest', () => {
  it('re-places tested ladders, keeps the others and resets the clock', () => {
    const before = programme();
    const after = applyRetest(before, [{ progressionId: 'push', stepId: 'diamond_pushup', max: 10 }], '2027-01-16');
    expect(after.states['push']!.stepIndex).toBe(4);
    expect(after.states['legs']).toEqual(before.states['legs']);
    expect(after.lastAssessedAt).toBe('2027-01-16');
    expect(isRetestDue(after, '2027-01-17')).toBe(false);
  });

  it('rejects an exercise outside the programme', () => {
    expect(() => applyRetest(programme(), [{ progressionId: 'pull_bar', stepId: 'pullup', max: 5 }], '2027-01-16')).toThrow();
  });
});
