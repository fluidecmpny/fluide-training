// Age bracket (D-55) and accent (D-56).

import { beforeAll, describe, expect, it } from 'vitest';
import { getProgression } from './catalogQueries';
import { keepSession } from './compose';
import { changeAccent, estimatedMinutes, familyOf, generateProgramme, prescribe } from './generate';
import { applyResult } from './progress';
import { applyRetest, isRetestDue, maxTests, retestTests } from './retest';
import { ACCENT_FAMILIES, GOAL_PARAMS, goalsFor, PROFILE_ACCENTS, SESSION_MINUTES } from './rules';
import { assessment, NO_RISK } from './testFixtures';
import type { Accent, Assessment, Equipment, Goal, Programme } from './types';
import { warmupFor } from './warmup';

function ok(a: Assessment): Programme {
  const result = generateProgramme(a);
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

const PUSHUPS = { progressionId: 'push', stepId: 'pushup', max: 40 };
const pushups = getProgression('push').steps.findIndex((s) => s.id === 'pushup');

describe('under 18 (D-55)', () => {
  const minor = (overrides: Partial<Assessment> = {}) => assessment({ ageBracket: 'minor', ...overrides });

  it('is not offered « Force », and the engine refuses it', () => {
    expect(goalsFor('minor')).not.toContain('strength');
    expect(goalsFor('adult')).toEqual(Object.keys(GOAL_PARAMS));
    expect(goalsFor()).toEqual(Object.keys(GOAL_PARAMS));
    expect(() => generateProgramme(minor({ goal: 'strength' }))).toThrow();
  });

  it('starts on the rung chosen, at the bottom of the range, whatever the max says', () => {
    for (const max of [0, 5, 40]) {
      expect(ok(minor({ tests: [{ ...PUSHUPS, max }] })).states.push).toMatchObject({ stepIndex: pushups, target: 8 });
    }
    expect(ok(assessment({ tests: [PUSHUPS] })).states.push!.stepIndex).toBe(pushups + 1);
  });

  it('still goes one rung lower with a joint pain', () => {
    const p = ok(minor({ tests: [PUSHUPS], screening: { ...NO_RISK, jointPainOrInjury: true } }));
    expect(p.states.push).toMatchObject({ stepIndex: pushups - 1, target: 8 });
  });

  it('does two sets of everything, whatever the goal, duration, accent and rhythm (D-60)', () => {
    for (const goal of goalsFor('minor'))
      for (const secondaryGoal of [undefined, 'toning', 'skills'] as const)
        for (const sessionMinutes of SESSION_MINUTES)
          for (const sessionsPerWeek of [3, 6])
            for (const accent of [undefined, 'legs'] as const) {
              if (secondaryGoal === goal || (goal === 'toning' && secondaryGoal)) continue;
              const p = ok(minor({ goal, sessionMinutes, sessionsPerWeek, equipment: ['pullup_bar'], ...(secondaryGoal ? { secondaryGoal } : {}), ...(accent ? { accent } : {}) }));
              for (const t of p.templates) {
                expect(prescribe(p, t.id).map((rx) => rx.sets), `${goal} ${sessionMinutes} ${t.id}`).toEqual(t.exercises.map(() => 2));
                expect(estimatedMinutes(p, t.id)).toBeLessThanOrEqual(sessionMinutes);
              }
            }
  });

  it('moves up on two full sets: a two-set session is a complete one (D-60)', () => {
    const p = ok(minor({ tests: [PUSHUPS] }));
    const { target } = p.states.push!;
    const { sets } = prescribe(p, 'A').find((rx) => rx.exerciseId === 'push')!;
    expect(applyResult(p, 'push', [target, target], sets).event).toBe('target_up');
  });

  it('is never asked for a max: no re-test, and the bilan leaves no max behind', () => {
    const a = minor({ tests: [PUSHUPS] });
    const p = ok(a);
    expect(isRetestDue(p, '2027-06-01')).toBe(true);
    expect(retestTests(p)).toEqual([]);
    expect(maxTests(a, [], 'push')).toEqual([]);
    expect(maxTests({ ...a, ageBracket: 'adult' }, [], 'push')).toHaveLength(1);
  });
});

describe('18 to 64 (D-55)', () => {
  it('gets the same programme as before the question existed', () => {
    const { ageBracket, ...rest } = ok(assessment({ ageBracket: 'adult', tests: [PUSHUPS] }));
    expect(ageBracket).toBe('adult');
    expect(rest).toEqual(ok(assessment({ tests: [PUSHUPS] })));
  });
});

describe('65 and over (D-55)', () => {
  const p = ok(assessment({ ageBracket: 'senior', tests: [{ ...PUSHUPS, max: 12 }] }));

  it('starts in conservative mode, without any pain reported', () => {
    expect(p.conservative).toBe(true);
    expect(p.states.push).toMatchObject({ stepIndex: pushups - 1, target: 8 });
  });

  it('keeps the re-test, without a rung up from it', () => {
    const test = retestTests(p).find((t) => t.progressionId === 'push')!;
    const after = applyRetest(p, [{ progressionId: 'push', stepId: test.stepId, max: 60 }], '2027-02-01');
    expect(after.states.push!.stepIndex).toBe(p.states.push!.stepIndex);
  });

  it('gets the balance drill in every warm-up, and nobody else does', () => {
    const ids = (exercises: string[], age?: Assessment['ageBracket']) => warmupFor(exercises, [], age).map((d) => d.id);
    expect(ids(['push'], 'senior')).toContain('one_leg_balance');
    expect(ids(['legs'], 'senior')).toContain('one_leg_balance');
    for (const age of [undefined, 'minor', 'adult'] as const) expect(ids(['push', 'legs'], age)).not.toContain('one_leg_balance');
  });
});

describe('accent (D-56)', () => {
  const ACCENTS = Object.keys(ACCENT_FAMILIES) as Accent[];
  const KITS: Equipment[][] = [
    [],
    ['pullup_bar'],
    ['dumbbells'],
    ['bands', 'kettlebell'],
    ['pullup_bar', 'dumbbells'],
    ['swiss_ball', 'ab_wheel', 'jump_rope'],
    ['pullup_bar', 'dumbbells', 'bands', 'kettlebell', 'swiss_ball', 'ab_wheel', 'rings', 'jump_rope'],
  ];
  const setsIn = (p: Programme, accent: Accent) =>
    p.templates
      .flatMap((t) => prescribe(p, t.id))
      .filter((rx) => ACCENT_FAMILIES[accent].includes(familyOf(rx.exerciseId)))
      .reduce((sum, rx) => sum + rx.sets, 0);

  /** Every combination, balanced and accented. */
  function* combinations() {
    for (const goal of Object.keys(GOAL_PARAMS) as Goal[])
      for (const sessionMinutes of SESSION_MINUTES)
        for (const sessionsPerWeek of [3, 5])
          for (const equipment of KITS) {
            const base = { goal, sessionMinutes, sessionsPerWeek, equipment, ...(equipment.includes('dumbbells') ? { maxDumbbellKg: 20 } : {}) };
            const balanced = ok(assessment(base));
            for (const accent of ACCENTS) {
              const label = `${accent} ${goal} ${sessionMinutes} min x${sessionsPerWeek} [${equipment.join()}]`;
              yield { label, accent, balanced, accented: ok(assessment({ ...base, accent })) };
            }
          }
  }
  // Generated once for the three checks below: it is the slow part, and a slow test blocks the deploy.
  let all: { label: string; accent: Accent; balanced: Programme; accented: Programme }[] = [];
  beforeAll(() => {
    all = [...combinations()];
  }, 30_000);

  it('never makes a family disappear from a session', () => {
    const lost: string[] = [];
    for (const { label, balanced, accented } of all) {
      balanced.templates.forEach((t, i) => {
        const families = new Set(accented.templates[i]!.exercises.map(familyOf));
        for (const f of new Set(t.exercises.map(familyOf))) if (!families.has(f)) lost.push(`${label} ${t.id}: ${f}`);
      });
    }
    expect(lost).toEqual([]);
  });

  it('never trains the area less than the balanced programme', () => {
    const less: string[] = [];
    let more = 0;
    for (const { label, accent, balanced, accented } of all) {
      const [before, after] = [setsIn(balanced, accent), setsIn(accented, accent)];
      if (after < before) less.push(`${label}: ${before} -> ${after}`);
      if (after > before) more++;
    }
    expect(less).toEqual([]);
    expect(more).toBeGreaterThan(0);
  });

  it('never makes a session longer than announced when the balanced one fits', () => {
    const long: string[] = [];
    for (const { label, balanced, accented } of all) {
      for (const t of accented.templates) {
        if (estimatedMinutes(balanced, t.id) <= balanced.sessionMinutes && estimatedMinutes(accented, t.id) > accented.sessionMinutes) long.push(`${label} ${t.id}`);
      }
    }
    expect(long).toEqual([]);
  });

  it('keeps the main exercises and the order of the recipe', () => {
    const base = { equipment: ['pullup_bar', 'dumbbells'] as Equipment[], maxDumbbellKg: 20 };
    const balanced = ok(assessment(base));
    const legs = ok(assessment({ ...base, accent: 'legs' }));
    legs.templates.forEach((t, i) => expect(t.exercises.slice(0, 3)).toEqual(balanced.templates[i]!.exercises.slice(0, 3)));
    const full = ok(assessment({ ...base, sessionMinutes: 75 }));
    legs.templates.forEach((t, i) => {
      const order = full.templates[i]!.exercises.filter((id) => t.exercises.includes(id));
      expect(t.exercises.filter((id) => order.includes(id))).toEqual(order);
    });
  });

  it('gives more leg work without any equipment, from 45 min (D-58)', () => {
    const TABLE = { progressionId: 'pull_row', stepId: 'table_row', max: 12 };
    const gain = (sessionMinutes: 45 | 60, tests: Assessment['tests']) =>
      setsIn(ok(assessment({ sessionMinutes, tests, accent: 'legs' })), 'legs') - setsIn(ok(assessment({ sessionMinutes, tests })), 'legs');
    for (const minutes of [45, 60] as const) expect(gain(minutes, [TABLE]), `${minutes} min`).toBeGreaterThanOrEqual(4);
    // A beginner rows one arm at a time (D-66), which leaves less time for the rest at 45 min.
    expect(gain(45, [])).toBeGreaterThanOrEqual(2);
    expect(gain(60, [])).toBeGreaterThanOrEqual(4);
  });

  it('can be changed and removed later, progress and composed sessions kept', () => {
    const p = keepSession(ok(assessment({ tests: [PUSHUPS] })), 'A', { exercises: ['push', 'legs'], mainCount: 2 });
    const legs = changeAccent(p, 'legs');
    expect(legs).toMatchObject({ accent: 'legs', states: p.states, customSessions: p.customSessions });
    expect(legs.templates[0]!.exercises).toEqual(['push', 'legs']);
    expect(changeAccent(legs, undefined)).toEqual(p);
  });

  it('proposes an accent for each profile (D-54)', () => {
    expect(PROFILE_ACCENTS).toEqual({ female: 'legs', male: 'upper' });
  });
});
