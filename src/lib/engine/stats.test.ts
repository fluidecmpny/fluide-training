import { describe, expect, it } from 'vitest';
import { generateProgramme } from './generate';
import { PROGRESS_LOOKBACK_SESSIONS, STUCK_AFTER_MISSES } from './rules';
import {
  addDays,
  exerciseOverview,
  exerciseStatus,
  heldWeeksStreak,
  lastPerformance,
  monthCalendar,
  recordRhythm,
  programmeExercises,
  type SessionWithEvents,
  weekStart,
  weekSummary,
} from './stats';
import { assessment } from './testFixtures';
import type { Assessment, ExerciseState, Programme, ProgressEvent } from './types';

function ok(a: Assessment): Programme {
  const result = generateProgramme(a);
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

function withState(p: Programme, id: string, patch: Partial<ExerciseState>): Programme {
  return { ...p, states: { ...p.states, [id]: { ...p.states[id]!, ...patch } } };
}

const dated = (...dates: string[]) => dates.map((date) => ({ date }));

function session(date: string, events: Record<string, ProgressEvent>): SessionWithEvents {
  return { date, exercises: Object.entries(events).map(([exerciseId, event]) => ({ exerciseId, event })) };
}

// 2026-12-05 is a Saturday; its week runs Monday 2026-11-30 → Sunday 2026-12-06.
const SATURDAY = '2026-12-05';

describe('calendar helpers', () => {
  it('finds the Monday of a week, Sunday included', () => {
    expect(weekStart(SATURDAY)).toBe('2026-11-30');
    expect(weekStart('2026-12-06')).toBe('2026-11-30'); // Sunday belongs to the week before
    expect(weekStart('2026-11-30')).toBe('2026-11-30');
  });

  it('adds days across months and years', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('rejects malformed dates', () => {
    expect(() => weekStart('05/12/2026')).toThrow(/Invalid ISO date/);
  });
});

describe('weekSummary', () => {
  it('counts the sessions of the current week only', () => {
    const history = dated('2026-11-29', '2026-11-30', '2026-12-02', '2026-12-07');
    const week = weekSummary(history, SATURDAY, 3);
    expect(week.start).toBe('2026-11-30');
    expect(week.done).toBe(2);
    expect(week.target).toBe(3);
    expect(week.days.map((d) => d.trained)).toEqual([true, false, true, false, false, false, false]);
  });

  it('counts two sessions on the same day twice, but marks the day once', () => {
    const week = weekSummary(dated('2026-12-01', '2026-12-01'), SATURDAY, 3);
    expect(week.done).toBe(2);
    expect(week.days.filter((d) => d.trained)).toHaveLength(1);
  });
});

describe('monthCalendar', () => {
  it('lays out a Monday-first grid', () => {
    const december = monthCalendar(dated('2026-12-05', '2026-11-30'), 2026, 12);
    expect(december.leadingBlanks).toBe(1); // 1 Dec 2026 is a Tuesday
    expect(december.days).toHaveLength(31);
    expect(december.days.filter((d) => d.trained).map((d) => d.date)).toEqual(['2026-12-05']);
  });

  it('handles leap years and months starting on Monday', () => {
    expect(monthCalendar([], 2028, 2).days).toHaveLength(29);
    expect(monthCalendar([], 2027, 2).days).toHaveLength(28);
    expect(monthCalendar([], 2026, 6).leadingBlanks).toBe(0); // 1 June 2026 is a Monday
  });

  it('rejects an invalid month', () => {
    expect(() => monthCalendar([], 2026, 13)).toThrow();
  });
});

describe('heldWeeksStreak', () => {
  // Two sessions per week target.
  const TWO = [{ from: '2026-11-01', sessionsPerWeek: 2 }];
  const held = (monday: string) => [monday, addDays(monday, 2)];

  it('is zero without history', () => {
    expect(heldWeeksStreak([], SATURDAY, TWO)).toBe(0);
  });

  it('counts past held weeks; an unfinished current week does not break the streak', () => {
    const history = dated(...held('2026-11-16'), ...held('2026-11-23'), '2026-11-30');
    expect(heldWeeksStreak(history, SATURDAY, TWO)).toBe(2);
  });

  it('counts the current week once it is held', () => {
    const history = dated(...held('2026-11-23'), ...held('2026-11-30'));
    expect(heldWeeksStreak(history, SATURDAY, TWO)).toBe(2);
  });

  it('stops at the first missed past week', () => {
    const history = dated(...held('2026-11-09'), '2026-11-16', ...held('2026-11-23'));
    expect(heldWeeksStreak(history, SATURDAY, TWO)).toBe(1);
  });

  it('is zero when last week was missed, even with older held weeks', () => {
    const history = dated(...held('2026-11-09'), ...held('2026-11-16'));
    expect(heldWeeksStreak(history, SATURDAY, TWO)).toBe(0);
  });
});

describe('weeks judged on the rhythm they had (D-47)', () => {
  const twice = (monday: string) => [monday, addDays(monday, 2)];
  const past = [...twice('2026-11-16'), ...twice('2026-11-23')];

  it('keeps past held weeks after the rhythm goes up', () => {
    const rhythm = [{ from: '2026-11-01', sessionsPerWeek: 2 }, { from: '2026-11-30', sessionsPerWeek: 5 }];
    expect(heldWeeksStreak(dated(...past, '2026-11-30'), SATURDAY, rhythm)).toBe(2);
  });

  it('does not turn a missed week into a held one after the rhythm goes down', () => {
    const rhythm = [{ from: '2026-11-01', sessionsPerWeek: 3 }, { from: '2026-11-30', sessionsPerWeek: 2 }];
    expect(heldWeeksStreak(dated(...past, ...twice('2026-11-30')), SATURDAY, rhythm)).toBe(1);
  });

  it('judges a week where the rhythm changed on the lowest target', () => {
    const rhythm = [{ from: '2026-11-01', sessionsPerWeek: 2 }, { from: SATURDAY, sessionsPerWeek: 5 }];
    expect(heldWeeksStreak(dated(...past, ...twice('2026-11-30')), SATURDAY, rhythm)).toBe(3);
  });

  it('judges the weeks before the first known rhythm on that one', () => {
    expect(heldWeeksStreak(dated(...past), SATURDAY, [{ from: '2026-12-01', sessionsPerWeek: 2 }])).toBe(2);
    expect(heldWeeksStreak(dated(...past), SATURDAY, [])).toBe(0);
  });

  it('records one goal a day, and only when it moves', () => {
    const first = recordRhythm([], '2026-12-01', 3);
    expect(recordRhythm(first, '2026-12-05', 3)).toEqual(first);
    const raised = recordRhythm(first, '2026-12-05', 5);
    expect(raised).toEqual([{ from: '2026-12-01', sessionsPerWeek: 3 }, { from: '2026-12-05', sessionsPerWeek: 5 }]);
    expect(recordRhythm(raised, '2026-12-05', 3)).toEqual(first);
  });
});

describe('exerciseOverview / exerciseStatus', () => {
  const base = ok(assessment()); // hypertrophy: rep range 8-12, no equipment

  it('is steady for a fresh exercise without history', () => {
    expect(exerciseStatus(base, [], 'push')).toBe('steady');
  });

  it('is progressing after a recent move up, steady once it falls out of the window', () => {
    const recent = [session('2026-12-01', { push: 'target_up' })];
    expect(exerciseStatus(base, recent, 'push')).toBe('progressing');

    const holds = Array.from({ length: PROGRESS_LOOKBACK_SESSIONS }, (_, i) => session(`2026-12-0${i + 2}`, { push: 'hold' }));
    expect(exerciseStatus(base, [...recent, ...holds], 'push')).toBe('steady');
  });

  it('ignores the order of the history array when looking for recent events', () => {
    const holds = Array.from({ length: PROGRESS_LOOKBACK_SESSIONS }, (_, i) => session(`2026-12-0${i + 2}`, { push: 'hold' }));
    expect(exerciseStatus(base, [...holds, session('2026-12-01', { push: 'step_up' })], 'push')).toBe('steady');
  });

  it('is ready when the target reached the top of the range', () => {
    expect(exerciseStatus(withState(base, 'push', { target: 12 }), [], 'push')).toBe('ready');
  });

  it('is stuck from STUCK_AFTER_MISSES misses, which wins over ready', () => {
    expect(exerciseStatus(withState(base, 'push', { misses: STUCK_AFTER_MISSES - 1 }), [], 'push')).toBe('steady');
    expect(exerciseStatus(withState(base, 'push', { misses: STUCK_AFTER_MISSES, target: 12 }), [], 'push')).toBe('stuck');
  });

  it('is maxed on the top rung at the range top, not before', () => {
    // push has 8 rungs, all doable without equipment: index 7 is the top.
    expect(exerciseStatus(withState(base, 'push', { stepIndex: 7, target: 12 }), [], 'push')).toBe('maxed');
    expect(exerciseStatus(withState(base, 'push', { stepIndex: 7, target: 10 }), [], 'push')).not.toBe('maxed');
  });

  it('positions the rung among the rungs doable with the equipment', () => {
    const bar = ok(assessment({ equipment: ['pullup_bar'] }));
    // pull_bar has 8 rungs; the banded one needs bands, so 7 are doable. Index 4 = chin-up = 4th doable.
    const view = exerciseOverview(withState(bar, 'pull_bar', { stepIndex: 4 }), [], 'pull_bar');
    expect(view.rungCount).toBe(7);
    expect(view.rung).toBe(4);
    expect(view.name).toBe('Tractions supination');
  });

  it('describes a dumbbell exercise by its load, maxed at the heaviest dumbbell', () => {
    const db = ok(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 20 }));
    const id = programmeExercises(db).find((e) => db.states[e]!.kind === 'loaded')!;
    const view = exerciseOverview(withState(db, id, { loadKg: 10 }), [], id);
    expect(view.kind).toBe('loaded');
    expect(view.loadKg).toBe(10);
    expect(view.rung).toBeUndefined();
    expect(exerciseStatus(withState(db, id, { loadKg: 20, target: 12 }), [], id)).toBe('maxed');
    expect(exerciseStatus(withState(db, id, { loadKg: 18, target: 12 }), [], id)).toBe('ready');
  });
});

describe('programmeExercises', () => {
  it('lists each exercise once, in week-plan order', () => {
    const p = ok(assessment());
    const list = programmeExercises(p);
    expect(new Set(list).size).toBe(list.length);
    expect(list.slice(0, 3)).toEqual(['pull_bag', 'push', 'legs']);
    expect(list).toContain('hinge'); // from template B
  });
});

describe('lastPerformance', () => {
  const rec = (exerciseId: string, name: string, values: number[], loadKg?: number, metric: 'reps' | 'seconds' = 'reps') => ({
    exerciseId,
    name,
    metric,
    values,
    ...(loadKg !== undefined ? { loadKg } : {}),
  });
  const history = [
    { date: '2026-12-01', exercises: [rec('push', 'Pompes inclinées', [10, 10, 9]), rec('dumbbell_row', 'Rowing haltère', [12, 11], 8)] },
    { date: '2026-12-03', exercises: [rec('pull_row', 'Rowing sous table', [8, 8])] },
    { date: '2026-12-05', exercises: [rec('push', 'Pompes', [6, 5, 5]), rec('legs', 'Squats', [])] },
  ];

  it('returns the most recent session that holds the exercise', () => {
    expect(lastPerformance(history, 'push')).toEqual({ date: '2026-12-05', name: 'Pompes', metric: 'reps', values: [6, 5, 5] });
  });

  it('keeps the load of loaded exercises', () => {
    expect(lastPerformance(history, 'dumbbell_row')).toEqual({ date: '2026-12-01', name: 'Rowing haltère', metric: 'reps', values: [12, 11], loadKg: 8 });
  });

  it('keeps the unit of the variant done that day, even if the current rung is counted otherwise', () => {
    const hang = [{ date: '2026-12-01', exercises: [rec('pull_bar', 'Suspension passive', [30, 25], undefined, 'seconds')] }];
    expect(lastPerformance(hang, 'pull_bar')).toMatchObject({ metric: 'seconds', values: [30, 25] });
  });

  it('skips an entry with no set done, and returns null when never done', () => {
    expect(lastPerformance(history, 'legs')).toBeNull();
    expect(lastPerformance([], 'push')).toBeNull();
  });
});
