import { describe, expect, it } from 'vitest';
import { generateProgramme, retestTests } from '../engine';
import { assessment } from '../engine/testFixtures';
import type { Programme } from '../engine/types';
import { finishRetest, isRetestFinished, logMax, skipRemaining, startRetest } from './retest';
import { restRemaining } from './flow';

function programme(): Programme {
  const result = generateProgramme(assessment({ tests: [{ progressionId: 'push', stepId: 'pushup', max: 15 }] }));
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

describe('re-test flow', () => {
  it('goes through the tests with a 3 min rest between two maxes, none after a skip or the last one', () => {
    let retest = startRetest(programme(), '2027-01-16');
    expect(retest.tests).toHaveLength(4);
    retest = logMax(retest, 18, 1000);
    expect(restRemaining(retest, 1000)).toBe(180);
    retest = logMax(retest, null, 2000);
    expect(retest.restEndsAt).toBeNull();
    retest = logMax(logMax(retest, 12, 3000), 40, 4000);
    expect(retest.restEndsAt).toBeNull();
    expect(isRetestFinished(retest)).toBe(true);
    expect(() => logMax(retest, 5, 5000)).toThrow();
  });

  it('refuses an impossible max', () => {
    expect(() => logMax(startRetest(programme(), '2027-01-16'), -1, 0)).toThrow();
  });

  it('records the level before and after, for the tests done only', () => {
    const p = programme();
    const outcome = finishRetest(p, skipRemaining(logMax(startRetest(p, '2027-01-16'), 24, 0)));
    expect(outcome.record).toEqual({
      date: '2027-01-16',
      results: [
        {
          progressionId: 'push', stepId: 'pushup', name: 'Pompes', metric: 'reps', max: 24,
          before: { stepId: 'pushup', target: 11 },
          after: { stepId: 'diamond_pushup', target: 8 },
        },
      ],
    });
    expect(outcome.programme.lastAssessedAt).toBe('2027-01-16');
    expect(outcome.programme.states.legs).toEqual(p.states.legs);
  });

  it('changes nothing when every test is skipped, not even the date', () => {
    const p = programme();
    const outcome = finishRetest(p, skipRemaining(startRetest(p, '2027-01-16')));
    expect(outcome.programme).toBe(p);
    expect(outcome.record.results).toEqual([]);
  });

  it('refuses to start with nothing to test', () => {
    const p = programme();
    const none = { ...p, templates: p.templates.map((t) => ({ ...t, exercises: [] })) };
    expect(retestTests(none)).toEqual([]);
    expect(() => startRetest(none, '2027-01-16')).toThrow();
  });
});
