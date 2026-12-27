import { describe, expect, it } from 'vitest';
import { generateProgramme } from './generate';
import { keepSession } from './compose';
import { applyRetest, daysBetween, isRetestDue, maxTests, retestMinutes, retestTests } from './retest';
import { assessment } from './testFixtures';
import type { Assessment, Programme } from './types';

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
  it('recalibrates tested ladders, keeps the others and resets the clock', () => {
    const before = programme();
    const after = applyRetest(before, [{ progressionId: 'push', stepId: 'pushup', max: 15 }], '2027-01-16');
    expect(after.states['push']).toMatchObject({ stepIndex: 3, target: 11 });
    expect(after.states['legs']).toEqual(before.states['legs']);
    expect(after.lastAssessedAt).toBe('2027-01-16');
    expect(isRetestDue(after, '2027-01-17')).toBe(false);
  });

  it('rejects an exercise outside the programme', () => {
    expect(() => applyRetest(programme(), [{ progressionId: 'pull_bar', stepId: 'pullup', max: 5 }], '2027-01-16')).toThrow();
  });

  it('rejects a rung that is not the current one, and an impossible max', () => {
    expect(() => applyRetest(programme(), [{ progressionId: 'push', stepId: 'diamond_pushup', max: 10 }], '2027-01-16')).toThrow();
    expect(() => applyRetest(programme(), [{ progressionId: 'push', stepId: 'pushup', max: -1 }], '2027-01-16')).toThrow();
    expect(() => applyRetest(programme(), [{ progressionId: 'push', stepId: 'pushup', max: NaN }], '2027-01-16')).toThrow();
  });
});

/** Working at 3 × `target` on the push ladder. Hypertrophy: range 8-12. */
function working(stepIndex: number, target: number, conservative = false): Programme {
  const p = programme();
  return { ...p, conservative, states: { ...p.states, push: { exerciseId: 'push', kind: 'ladder', stepIndex, target, misses: 2 } } };
}
const STEP_IDS = ['wall_pushup', 'incline_pushup', 'knee_pushup', 'pushup'];
function pushAfter(p: Programme, max: number): [step: number, target: number] {
  const stepId = STEP_IDS[p.states.push!.stepIndex]!;
  const { stepIndex, target, misses } = applyRetest(p, [{ progressionId: 'push', stepId, max }], '2027-01-16').states.push!;
  expect(misses).toBe(0);
  return [stepIndex, target];
}

describe('recalibration rule (D-44)', () => {
  it.each([
    [11, 11], // exactly the target
    [13, 11], // the bilan rule would say 9
    [15, 11],
    [18, 12],
    [23, 12],
  ])('a max of %i while working at 11 gives %i, same rung', (max, target) => {
    expect(pushAfter(working(3, 11), max)).toEqual([3, target]);
  });

  it('goes one rung up from twice the top of the range', () => {
    expect(pushAfter(working(3, 11), 24)).toEqual([4, 8]);
  });

  it('comes down on a real drop: the target first, then the rung', () => {
    expect(pushAfter(working(3, 11), 10)).toEqual([3, 8]);
    expect(pushAfter(working(3, 11), 7)).toEqual([2, 8]);
  });

  it('in conservative mode, never costs a rung on a good result, and never gives one', () => {
    expect(pushAfter(working(3, 11, true), 13)).toEqual([3, 11]);
    expect(pushAfter(working(3, 11, true), 40)).toEqual([3, 12]);
    expect(pushAfter(working(3, 11, true), 7)).toEqual([2, 8]);
  });

  it('on the first rung, a beginner below the range is followed as they are', () => {
    expect(pushAfter(working(0, 4), 6)).toEqual([0, 6]);
    expect(pushAfter(working(0, 4), 3)).toEqual([0, 3]);
    expect(pushAfter(working(0, 4), 0)).toEqual([0, 1]);
  });

  // One case per rung and mode: every number at once rebuilds the sessions thousands of times.
  const CASES = [false, true].flatMap((conservative) => STEP_IDS.map((id, step) => ({ id, step, conservative })));
  it.each(CASES)('never lowers anything when the max is at least the target ($id, conservative: $conservative)', ({ step, conservative }) => {
    for (let target = 1; target <= 12; target++) {
      for (let max = target; max <= 40; max++) {
        const [s, t] = pushAfter(working(step, target, conservative), max);
        expect(s > step || (s === step && t >= target), `${step}/${target}/${max}`).toBe(true);
      }
    }
  });
});

describe('retestTests (D-45)', () => {
  function make(overrides: Partial<Assessment> = {}): Programme {
    const result = generateProgramme(assessment(overrides));
    if (result.status !== 'ok') throw new Error('expected a programme');
    return result.programme;
  }
  const idsOf = (p: Programme) => retestTests(p).map((t) => t.progressionId);

  it('tests one ladder per family, on the current rung', () => {
    const p = make({ tests: [{ progressionId: 'push', stepId: 'pushup', max: 10 }] });
    expect(idsOf(p)).toEqual(['push', 'pull_row', 'legs', 'core']);
    expect(retestTests(p)[0]).toMatchObject({ stepId: 'pushup', name: 'Pompes', metric: 'reps', target: p.states.push!.target });
  });

  it('stays short with every accessory owned', () => {
    const p = make({
      equipment: ['pullup_bar', 'dumbbells', 'bands', 'kettlebell', 'swiss_ball', 'ab_wheel', 'rings', 'jump_rope', 'rower'],
      maxDumbbellKg: 20,
      sessionMinutes: 60,
    });
    expect(idsOf(p)).toEqual(['push', 'pull_bar', 'legs', 'core']);
  });

  it('adds the figures trained, first', () => {
    expect(idsOf(make({ goal: 'skills', sessionMinutes: 60 }))).toEqual(['handstand', 'l_sit', 'push', 'pull_row', 'legs', 'core']);
  });

  it('follows composed sessions: another ladder of the family, or no test with dumbbells only', () => {
    let p = make({ equipment: ['dumbbells'], maxDumbbellKg: 20 });
    p = keepSession(p, 'A', { exercises: ['floor_press', 'hinge', 'core_side'], mainCount: 3 });
    p = keepSession(p, 'B', { exercises: ['floor_press', 'dumbbell_row', 'hinge'], mainCount: 3 });
    expect(idsOf(p)).toEqual(['hinge', 'core_side']);
  });

  it('only gives tests that applyRetest accepts', () => {
    const p = make({ goal: 'skills', equipment: ['pullup_bar'], sessionMinutes: 60 });
    const tests = retestTests(p).map(({ progressionId, stepId }) => ({ progressionId, stepId, max: 10 }));
    expect(() => applyRetest(p, tests, '2027-01-16')).not.toThrow();
  });
});

describe('retestMinutes', () => {
  const test = { progressionId: 'push', ladderName: 'Pompes', stepId: 'pushup', name: 'Pompes', cue: '', metric: 'reps' as const, perSide: false, target: 10 };

  it('counts warm-up, tests, rests between them and cool-down', () => {
    // 360 + 180 around; 15 + 20 reps × 3 s per test; 180 s between two tests.
    expect(retestMinutes([test])).toBe(10); // 615 s
    expect(retestMinutes([test, test])).toBe(15); // 870 s
    expect(retestMinutes([{ ...test, perSide: true }])).toBe(11); // 675 s
    expect(retestMinutes([{ ...test, metric: 'seconds', target: 60 }])).toBe(11); // 675 s
    expect(retestMinutes([])).toBe(0);
  });
});

describe('maxTests', () => {
  const level = { stepId: 'pushup', target: 8 };
  const retest = { date: '2027-01-16', results: [{ progressionId: 'push', stepId: 'pushup', name: 'Pompes', metric: 'reps' as const, max: 15, before: level, after: level }] };

  it('lists the bilan test then the re-tests of one ladder, by date', () => {
    const bilan = assessment({ tests: [{ progressionId: 'push', stepId: 'pushup', max: 10 }, { progressionId: 'legs', stepId: 'lunge', max: 12 }] });
    expect(maxTests(bilan, [retest], 'push').map((t) => [t.date, t.max])).toEqual([['2026-12-05', 10], ['2027-01-16', 15]]);
    expect(maxTests({ ...bilan, date: '2027-02-01' }, [retest], 'push').map((t) => t.max)).toEqual([15, 10]);
    expect(maxTests(null, [], 'push')).toEqual([]);
  });
});
