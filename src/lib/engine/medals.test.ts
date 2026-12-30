import { describe, expect, it } from 'vitest';
import { finishSession } from '../session/finish';
import { logSet, startSession } from '../session/flow';
import type { SessionRecord } from '../session/types';
import { generateProgramme, nextTemplateId, prescribe } from './generate';
import { MEDALS, medals, newMedals, type MedalSession, type MedalSource } from './medals';
import { addDays, heldWeekDates } from './stats';
import { assessment } from './testFixtures';
import type { ProgressEvent, RetestRecord } from './types';

const MONDAY = '2026-01-05';
const session = (date: string, ...exercises: [string, string, ProgressEvent][]): MedalSession => ({
  date,
  exercises: exercises.map(([exerciseId, name, event]) => ({ exerciseId, name, event })),
});
/** `perWeek` sessions in each of the given weeks (0 = the week of MONDAY). */
const weeks = (indices: number[], perWeek = 3) =>
  indices.flatMap((w) => Array.from({ length: perWeek }, (_, i) => session(addDays(MONDAY, 7 * w + 2 * i))));
const source = (history: MedalSession[], retests: RetestRecord[] = [], sessionsPerWeek = 3): MedalSource => ({
  history,
  retests,
  rhythm: [{ from: MONDAY, sessionsPerWeek }],
});
const earned = (s: MedalSource) => medals(s).filter((m) => m.earnedOn !== null).map((m) => m.id);
const medal = (s: MedalSource, id: string) => medals(s).find((m) => m.id === id)!;
const retest = (date: string, before = 'wall_pushup', after = before, name = 'Pompes murales'): RetestRecord => ({
  date,
  results: [{ progressionId: 'push', stepId: before, name, metric: 'reps', max: 20, before: { stepId: before, target: 8 }, after: { stepId: after, target: 8 } }],
});

describe('MEDALS', () => {
  it('keeps the thresholds online since D-71: raising one would take medals back', () => {
    expect(MEDALS.map((m) => [m.id, m.goal])).toEqual([
      ['first_session', 1], ['weeks_1', 1], ['weeks_4', 4], ['weeks_12', 12], ['weeks_26', 26], ['weeks_52', 52], ['comeback', 1],
      ['levels_1', 1], ['levels_5', 5], ['levels_15', 15], ['ladder_top', 1], ['first_retest', 1],
    ]);
  });
});

describe('regularity', () => {
  it('gives nothing before the first session', () => {
    expect(earned(source([]))).toEqual([]);
  });

  it('counts held weeks in total, not in a row', () => {
    const s = source(weeks([0, 2, 4, 6]));
    expect(medal(s, 'weeks_4')).toMatchObject({ earnedOn: addDays(MONDAY, 46), current: 4 });
    expect(medal(s, 'weeks_12')).toMatchObject({ earnedOn: null, current: 4 });
  });

  it('gives a week on the session that reaches the target, not before', () => {
    expect(earned(source(weeks([0], 2)))).toEqual(['first_session']);
    expect(medal(source(weeks([0])), 'weeks_1').earnedOn).toBe(addDays(MONDAY, 4));
  });

  it('is worth the same at 2 and at 6 sessions a week, and nothing more beyond the rhythm', () => {
    const few = earned(source(weeks([0, 1, 2, 3], 2), [], 2));
    expect(few).toContain('weeks_4');
    const daily = [0, 1, 2, 3].flatMap((w) => Array.from({ length: 6 }, (_, d) => session(addDays(MONDAY, 7 * w + d))));
    expect(earned(source(daily, [], 6))).toEqual(few);
    expect(earned(source(daily, [], 2))).toEqual(few);
  });

  it('counts a re-test as a session of the week, as on the home screen', () => {
    expect(earned(source(weeks([0], 2), [retest(addDays(MONDAY, 5))]))).toContain('weeks_1');
  });

  it('greets a return after two weeks without training, not after thirteen days', () => {
    expect(earned(source([session(MONDAY), session(addDays(MONDAY, 13))]))).not.toContain('comeback');
    expect(medal(source([session(MONDAY), session(addDays(MONDAY, 14))]), 'comeback').earnedOn).toBe(addDays(MONDAY, 14));
  });

  it('gives no held week without a known rhythm', () => {
    expect(heldWeekDates(weeks([0]), [])).toEqual([]);
  });
});

describe('progress', () => {
  it('counts each level once, even climbed again after a step down', () => {
    const up = (day: number, name: string) => session(addDays(MONDAY, day), ['push', name, 'step_up']);
    const s = source([up(0, 'Pompes murales'), session(addDays(MONDAY, 2), ['push', 'Pompes inclinées', 'step_down']), up(4, 'Pompes murales'), up(6, 'Pompes inclinées')]);
    expect(medal(s, 'levels_1').earnedOn).toBe(MONDAY);
    expect(medal(s, 'levels_5').current).toBe(2);
  });

  it('counts a level climbed at a re-test, not one lost', () => {
    expect(earned(source([], [retest(MONDAY, 'wall_pushup', 'incline_pushup')]))).toContain('levels_1');
    expect(earned(source([], [retest(MONDAY, 'pushup', 'knee_pushup', 'Pompes')]))).toEqual(['first_retest']);
  });

  it('gives the top for a ladder, not for the heaviest dumbbell', () => {
    expect(earned(source([session(MONDAY, ['db_floor_press', 'Développé', 'maxed'])]))).not.toContain('ladder_top');
    expect(earned(source([session(MONDAY, ['push', 'Pompes', 'maxed'])]))).toContain('ladder_top');
  });
});

describe('newMedals', () => {
  it('announces only what the last session brought', () => {
    const history = weeks([0]);
    expect(newMedals(source(history.slice(0, -1)), source(history)).map((m) => m.id)).toEqual(['weeks_1']);
    expect(newMedals(source(history), source(history))).toEqual([]);
  });
});

describe('a medal is never lost (D-71)', () => {
  it('through six months of real sessions, with breaks, failures and changes of rhythm', () => {
    const generated = generateProgramme(assessment({ date: MONDAY, tests: [] }));
    if (generated.status !== 'ok') throw new Error('expected a programme');
    let programme = generated.programme;
    const history: SessionRecord[] = [];
    const rhythm = [{ from: MONDAY, sessionsPerWeek: 3 }];
    let known: string[] = [];
    for (let day = 0; day < 182; day++) {
      const date = addDays(MONDAY, day);
      if (day === 60) rhythm.push({ from: date, sessionsPerWeek: 5 });
      if (day === 120) rhythm.push({ from: date, sessionsPerWeek: 2 });
      const onBreak = day > 80 && day < 100;
      if (day % 7 > 4 || day % 2 === 1 || onBreak) continue;
      const templateId = nextTemplateId(programme, history.at(-1)?.templateId);
      let active = startSession(date, templateId, prescribe(programme, templateId));
      const bad = day % 5 === 0;
      while (active.cursor < active.queue.length) active = logSet(active, bad ? 1 : 60, 0);
      const outcome = finishSession(programme, active);
      programme = outcome.programme;
      history.push(outcome.record);
      const now = earned({ history, retests: [], rhythm });
      expect(now).toEqual(expect.arrayContaining(known));
      known = now;
    }
    expect(known).toEqual(expect.arrayContaining(['weeks_4', 'comeback', 'levels_5']));
  });
});
