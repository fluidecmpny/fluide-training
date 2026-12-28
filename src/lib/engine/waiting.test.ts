// The Superman retired from pulling, its stand-ins, and the hamstring ladder (SPORT-01, D-66).

import { describe, expect, it } from 'vitest';
import { PROGRESSIONS } from '../catalog/catalog';
import { getProgression, isWaiting, ladderRungs, stepIndexOf } from './catalogQueries';
import { hiddenExercises, keepSession, missingFamilies, sessionChoices } from './compose';
import { changeEquipment, generateProgramme, refreshTemplates, syncProgramme, testOptions } from './generate';
import { applyResult } from './progress';
import { applyRetest, maxTests, retestTests } from './retest';
import { GOAL_PARAMS, SESSION_MINUTES } from './rules';
import { exerciseOverview } from './stats';
import { assessment } from './testFixtures';
import type { Assessment, Equipment, Goal, Programme } from './types';

function ok(overrides: Partial<Assessment> = {}): Programme {
  const result = generateProgramme(assessment({ ...(overrides.equipment?.includes('dumbbells') ? { maxDumbbellKg: 20 } : {}), ...overrides }));
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}
const idx = (ladder: string, step: string) => stepIndexOf(getProgression(ladder), step);
const all = (p: Programme) => p.templates.flatMap((t) => t.exercises);
const withState = (p: Programme, id: string, change: object): Programme => refreshTemplates({ ...p, states: { ...p.states, [id]: { ...p.states[id]!, ...change } } });
const TOP = GOAL_PARAMS.hypertrophy.repRange[1];

describe('catalog', () => {
  it('only waits on ladders with a retired rung, and names stand-ins that exist', () => {
    for (const p of PROGRESSIONS.filter((x) => x.waiting || x.steps.some((s) => s.retired))) {
      expect(p.steps.filter((s) => s.retired), p.id).toHaveLength(1);
      expect(stepIndexOf(p, p.waiting!.from), p.id).toBeGreaterThan(0);
      // The last one needs no equipment: the place is never left empty.
      expect(getProgression(p.waiting!.standIns.at(-1)!).requires, p.id).toBeUndefined();
    }
  });
});

describe('beginner pulling (P1, P2)', () => {
  it.each<[Equipment[], string]>([
    [[], 'pull_bag'],
    [['kettlebell'], 'pull_bag'],
    [['pullup_bar'], 'pull_bag'],
    [['bands'], 'pull_row'],
    [['rings'], 'ring_row'],
    [['rings', 'bands'], 'pull_row'],
    [['dumbbells'], 'dumbbell_row'],
  ])('opens B with a real pull with %j: %s', (equipment, expected) => {
    const p = ok({ equipment });
    expect(p.templates[1]!.exercises[0]).toBe(expected);
    if (expected === 'pull_row') expect(p.states.pull_row!.stepIndex).toBe(idx('pull_row', 'band_row'));
    else expect(isWaiting(p.states.pull_row!)).toBe(true);
  });

  it('never proposes the Superman as a pull, nor leaves the week without pulling', () => {
    for (const goal of Object.keys(GOAL_PARAMS) as Goal[])
      for (const sessionMinutes of SESSION_MINUTES)
        for (const sessionsPerWeek of [3, 5])
          for (const equipment of [[], ['bands'], ['rings'], ['pullup_bar'], ['dumbbells'], ['kettlebell']] as Equipment[][]) {
            const p = ok({ goal, sessionMinutes, sessionsPerWeek, equipment });
            const label = `${goal} ${sessionMinutes} x${sessionsPerWeek} ${equipment.join()}`;
            for (const id of all(p)) expect(isWaiting(p.states[id]!), `${label} ${id}`).toBe(false);
            expect(missingFamilies(p.templates.map((t) => t.exercises)), label).not.toContain('pull');
          }
  });

  it('hands over to the table once the backpack ladder is done, not before', () => {
    const last = getProgression('pull_bag').steps.length - 1;
    const p = withState(ok(), 'pull_bag', { stepIndex: last - 1, target: TOP });
    const up = applyResult(p, 'pull_bag', [TOP, TOP, TOP], 3);
    expect(up.event).toBe('step_up');
    expect(isWaiting(up.programme.states.pull_row!)).toBe(true);
    const done = applyResult(up.programme, 'pull_bag', [TOP, TOP, TOP], 3);
    expect(done.event).toBe('maxed');
    expect(done.programme.states.pull_row).toMatchObject({ stepIndex: idx('pull_row', 'table_row_bent'), target: GOAL_PARAMS.hypertrophy.repRange[0] });
    expect(done.programme.templates[0]!.exercises[0]).toBe('pull_row');
  });

  it('comes back to the backpack when the table row stays too hard', () => {
    let p = ok({ tests: [{ progressionId: 'pull_row', stepId: 'table_row_bent', max: 9 }] });
    expect(p.states.pull_row!.target).toBe(GOAL_PARAMS.hypertrophy.repRange[0]);
    for (let i = 0; i < 3; i++) p = applyResult(p, 'pull_row', [2, 2, 2], 3).programme;
    expect(isWaiting(p.states.pull_row!)).toBe(true);
    expect(p.templates[0]!.exercises[0]).toBe('pull_bag');
  });

  it('starts with the backpack when the table max is too low, or in conservative mode', () => {
    const tests = [{ progressionId: 'pull_row', stepId: 'table_row_bent', max: 3 }];
    expect(ok({ tests }).templates[0]!.exercises[0]).toBe('pull_bag');
    expect(ok({ tests: [{ ...tests[0]!, max: 10 }], ageBracket: 'senior' }).templates[0]!.exercises[0]).toBe('pull_bag');
  });

  it('never sends a ladder back to waiting on a re-test', () => {
    const p = ok({ tests: [{ progressionId: 'pull_row', stepId: 'table_row_bent', max: 14 }] });
    const after = applyRetest(p, [{ progressionId: 'pull_row', stepId: 'table_row_bent', max: 3 }], '2027-02-01');
    expect(after.states.pull_row).toMatchObject({ stepIndex: idx('pull_row', 'table_row_bent'), target: 3 });
  });

  it('hides the Superman from the ladder shown in the progress sheet', () => {
    const p = ok({ equipment: ['bands'] });
    expect(ladderRungs(p, 'pull_row').map((r) => r.stepId)).toEqual(['band_row', 'table_row_bent', 'table_row', 'table_row_elevated']);
    expect(exerciseOverview(p, [], 'pull_row')).toMatchObject({ rung: 1, rungCount: 4 });
  });
});

describe('programmes already on a phone', () => {
  /** As stored before v11: on the Superman, without the new ladders. */
  function stored(equipment: Equipment[] = []): Programme {
    const p = ok({ equipment });
    const states = Object.fromEntries(Object.entries(p.states).filter(([id]) => !['pull_bag', 'hamstring_floor'].includes(id)));
    return { ...p, states: { ...states, pull_row: { exerciseId: 'pull_row', kind: 'ladder', stepIndex: 0, target: 11, misses: 1 } } };
  }

  it('moves someone on the Superman to the backpack, or to the elastic they own', () => {
    expect(syncProgramme(stored()).templates[0]!.exercises[0]).toBe('pull_bag');
    const bands = syncProgramme(stored(['bands']));
    expect(bands.states.pull_row).toMatchObject({ stepIndex: idx('pull_row', 'band_row'), target: 8, misses: 0 });
    expect(syncProgramme(bands)).toEqual(bands);
  });

  it('leaves someone on the table rows where they are', () => {
    const p = stored();
    const table = { ...p.states.pull_row!, stepIndex: idx('pull_row', 'table_row'), target: 10 };
    const synced = syncProgramme({ ...p, states: { ...p.states, pull_row: table } });
    expect(synced.states.pull_row).toEqual(table);
    expect(synced.templates[0]!.exercises[0]).toBe('pull_row');
  });

  it('puts the backpack in a composed session, keeps what was composed, and hides nothing', () => {
    const list = { exercises: ['push', 'pull_row', 'legs'], mainCount: 3 };
    const p = syncProgramme({ ...stored(), customSessions: { A: list } });
    expect(p.templates[0]!.exercises).toEqual(['push', 'pull_bag', 'legs']);
    expect(p.customSessions!.A).toEqual(list);
    expect(hiddenExercises(p, 'A')).toEqual([]);
    const both = syncProgramme({ ...stored(), customSessions: { A: { exercises: ['pull_row', 'push', 'pull_bag'], mainCount: 3 } } });
    expect(both.templates[0]!.exercises).toEqual(['pull_bag', 'push']);
  });

  it('starts the elastic row when elastics are added, and waits again when they go', () => {
    const p = changeEquipment(ok(), ['bands']);
    expect(p.states.pull_row!.stepIndex).toBe(idx('pull_row', 'band_row'));
    expect(isWaiting(changeEquipment(p, []).states.pull_row!)).toBe(true);
  });

  it('does not offer the waiting ladder in « Modifier », and refuses to keep it', () => {
    const p = ok();
    expect(sessionChoices(p, []).flatMap((g) => g.exercises)).not.toContain('pull_row');
    expect(() => keepSession(p, 'A', { exercises: ['pull_row', 'push'], mainCount: 2 })).toThrow();
  });
});

describe('hamstrings (P3)', () => {
  it('trains the hamstrings in A and the glutes in B without equipment', () => {
    for (const sessionMinutes of [45, 60, 75] as const) {
      const p = ok({ sessionMinutes });
      expect(p.templates[0]!.exercises).toContain('hamstring_floor');
      expect(p.templates[1]!.exercises).toContain('hinge');
    }
  });

  it('starts at the sliding leg curl for whoever already did it', () => {
    const p = ok();
    const { hamstring_floor: _new, ...states } = p.states;
    const strong = { ...states, hinge: { ...states.hinge!, stepIndex: idx('hinge', 'sliding_leg_curl') } };
    expect(syncProgramme({ ...p, states: strong }).states.hamstring_floor!.stepIndex).toBe(idx('hamstring_floor', 'eccentric_sliding_leg_curl'));
    expect(p.states.hamstring_floor!.stepIndex).toBe(0);
  });

  // « Force » and « Endurance » had no room for core at 30 min before D-66 either.
  it('keeps some core in the week at 30 min for muscle gain, despite the one-arm row', () => {
    for (const equipment of [[], ['dumbbells'], ['kettlebell'], ['swiss_ball']] as Equipment[][]) {
      for (const sessionsPerWeek of [2, 3, 4]) {
        const p = ok({ equipment, sessionsPerWeek, sessionMinutes: 30 });
        expect(missingFamilies(p.templates.map((t) => t.exercises)), equipment.join()).toEqual([]);
      }
    }
  });
});

describe('hinge level asked at the bilan (P4)', () => {
  const asked = (stepId: string) => ({ progressionId: 'hinge', stepId, max: 0, noMax: true as const });

  it('is asked to everyone, last, and is the only one without a max', () => {
    const options = testOptions('hypertrophy', []);
    expect(options.filter((o) => o.noMax).map((o) => o.progressionId)).toEqual(['hinge']);
    expect(options.at(-1)!.steps).toHaveLength(getProgression('hinge').steps.length);
  });

  it('never offers the Superman as a level', () => {
    expect(testOptions('hypertrophy', []).find((o) => o.progressionId === 'pull_row')!.steps.map((s) => s.id)).not.toContain('superman');
  });

  it('starts on the rung chosen, at the bottom of the range, one lower in conservative mode', () => {
    const tests = [asked('single_leg_hip_thrust')];
    expect(ok({ tests }).states.hinge).toMatchObject({ stepIndex: 2, target: 8 });
    expect(ok({ tests, ageBracket: 'senior' }).states.hinge).toMatchObject({ stepIndex: 1, target: 8 });
    expect(ok().states.hinge!.stepIndex).toBe(0);
  });

  it('starts the hamstring ladder further up for whoever does the sliding leg curl', () => {
    expect(ok({ tests: [asked('sliding_leg_curl')] }).states.hamstring_floor!.stepIndex).toBe(3);
    expect(ok({ tests: [asked('single_leg_hip_thrust')] }).states.hamstring_floor!.stepIndex).toBe(0);
  });

  it('is not shown as a past max, and does not take the legs test of the re-test', () => {
    const a = assessment({ tests: [asked('glute_bridge')] });
    expect(maxTests(a, [], 'hinge')).toEqual([]);
    expect(retestTests(ok({ tests: a.tests })).map((t) => t.progressionId)).toEqual(['push', 'pull_bag', 'legs', 'core']);
  });
});
