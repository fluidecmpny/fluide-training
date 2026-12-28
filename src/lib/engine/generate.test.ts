import { describe, expect, it } from 'vitest';
import { LOADED_EXERCISES, PROGRESSIONS } from '../catalog/catalog';
import { keepSession } from './compose';
import { changeEquipment, changeRhythm, estimatedMinutes, generateProgramme, losesCustomSessions, nextTemplateId, prescribe, prescribeExercises, syncProgramme, testOptions } from './generate';
import { assessment, NO_RISK } from './testFixtures';
import { GOAL_PARAMS, SESSION_MINUTES } from './rules';
import type { Assessment, Equipment, Goal, Programme } from './types';

function allExercises(p: Programme): string[] {
  return p.templates.flatMap((x) => x.exercises);
}

function ok(a: Assessment): Programme {
  const result = generateProgramme(a);
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

describe('generateProgramme', () => {
  it('builds two full-body templates A/B, alternated through the week (D-18)', () => {
    const p = ok(assessment());
    expect(p.templates.map((x) => x.id)).toEqual(['A', 'B']);
    expect(p.weekPlan).toEqual(['A', 'B', 'A']);
  });

  it('opens A with pull + push + squat and B with pull + push + hip hinge', () => {
    const p = ok(assessment({ equipment: ['pullup_bar'] }));
    expect(p.templates[0]!.exercises.slice(0, 3)).toEqual(['pull_bar', 'push', 'legs']);
    expect(p.templates[1]!.exercises.slice(0, 3)).toEqual(['pull_bag', 'push', 'hinge']);
  });

  it('keeps horizontal pulling in the week when a bar is owned', () => {
    const p = ok(assessment({ equipment: ['pullup_bar'] }));
    expect(allExercises(p)).toContain('pull_bag');
    expect(allExercises(p)).toContain('pull_bar');
  });

  it('falls back to table rows when there is no bar, to the backpack for a beginner (D-66)', () => {
    const p = ok(assessment({ tests: [{ progressionId: 'pull_row', stepId: 'table_row', max: 12 }] }));
    expect(p.templates[0]!.exercises[0]).toBe('pull_row');
    expect(ok(assessment()).templates[0]!.exercises[0]).toBe('pull_bag');
  });

  it('prefers the dumbbell hip hinge as a main exercise when dumbbells are owned', () => {
    const p = ok(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 20 }));
    expect(p.templates[1]!.exercises[2]).toBe('dumbbell_rdl');
  });

  it('only offers vertical pushing once knee push-ups are reached', () => {
    const beginner = ok(assessment({ sessionMinutes: 60 }));
    expect(allExercises(beginner)).not.toContain('push_vertical');
    const trained = ok(assessment({ sessionMinutes: 60, tests: [{ progressionId: 'push', stepId: 'pushup', max: 10 }] }));
    expect(trained.templates[1]!.exercises[1]).toBe('push_vertical');
  });

  it('adds more exercises when more time is available', () => {
    const short = ok(assessment({ equipment: ['pullup_bar', 'dumbbells'], maxDumbbellKg: 20, sessionMinutes: 30 }));
    const long = ok(assessment({ equipment: ['pullup_bar', 'dumbbells'], maxDumbbellKg: 20, sessionMinutes: 60 }));
    expect(long.templates[0]!.exercises.length).toBeGreaterThan(short.templates[0]!.exercises.length);
  });

  it('puts a figure first in both templates for the skills goal, and none for other goals', () => {
    const p = ok(assessment({ goal: 'skills', sessionMinutes: 60 }));
    expect(p.templates[0]!.exercises[0]).toBe('handstand');
    expect(p.templates[1]!.exercises[0]).toBe('l_sit');
    expect(allExercises(ok(assessment({ sessionMinutes: 60 })))).not.toContain('handstand');
  });

  it('keeps the muscle-up locked until strict pull-ups are reached', () => {
    const locked = ok(assessment({ goal: 'skills', equipment: ['pullup_bar'], sessionMinutes: 60 }));
    expect(allExercises(locked)).not.toContain('muscle_up');

    const unlocked = ok(
      assessment({
        goal: 'skills',
        equipment: ['pullup_bar'],
        sessionMinutes: 60,
        tests: [{ progressionId: 'pull_bar', stepId: 'pullup', max: 6 }],
      }),
    );
    expect(unlocked.templates[1]!.exercises[0]).toBe('muscle_up');
  });

  it('creates a state for every candidate, including exercises not in the session yet', () => {
    const p = ok(assessment({ goal: 'skills', equipment: ['pullup_bar'] }));
    expect(p.states['muscle_up']).toBeDefined();
  });

  it('uses the tests to place the user', () => {
    const p = ok(assessment({ tests: [{ progressionId: 'push', stepId: 'pushup', max: 3 }] }));
    expect(p.states['push']!.stepIndex).toBe(2); // knee push-ups
  });

  it('refuses to generate without medical clearance on a refer outcome', () => {
    expect(generateProgramme(assessment({ screening: { ...NO_RISK, chestPain: true } }))).toEqual({
      status: 'needs_clearance',
    });
  });

  it('generates once medical clearance is confirmed', () => {
    const result = generateProgramme(assessment({ screening: { ...NO_RISK, chestPain: true }, medicalClearance: true }));
    expect(result.status).toBe('ok');
  });

  it('switches to conservative mode on a caution outcome', () => {
    const p = ok(
      assessment({
        screening: { ...NO_RISK, jointPainOrInjury: true },
        tests: [{ progressionId: 'push', stepId: 'pushup', max: 12 }],
      }),
    );
    expect(p.conservative).toBe(true);
    expect(p.states['push']!.stepIndex).toBe(2); // one rung below push-ups
  });

  it.each([1, 7, 2.5])('rejects %s sessions per week', (n) => {
    expect(() => generateProgramme(assessment({ sessionsPerWeek: n }))).toThrow();
  });

  it('requires the heaviest dumbbell when dumbbells are owned', () => {
    expect(() => generateProgramme(assessment({ equipment: ['dumbbells'] }))).toThrow();
  });

  it('is deterministic', () => {
    const a = assessment({ equipment: ['pullup_bar', 'bands'], tests: [{ progressionId: 'pull_bar', stepId: 'chinup', max: 5 }] });
    expect(generateProgramme(a)).toEqual(generateProgramme(a));
  });
});

describe('prescribe', () => {
  it('describes each exercise with block, sets, target, range top and rest', () => {
    const p = ok(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 20, sessionMinutes: 60 }));
    const push = prescribe(p, 'A').find((x) => x.exerciseId === 'push')!;
    expect(push).toMatchObject({ name: 'Pompes murales', metric: 'reps', block: 'main', target: 8, rangeTop: 12 });
    expect(push.sets).toBeGreaterThanOrEqual(GOAL_PARAMS.hypertrophy.sets);
    const press = prescribe(p, 'B').find((x) => x.exerciseId === 'overhead_press')!;
    expect(press).toMatchObject({ block: 'accessory', loadKg: 8 });
  });

  it('pairs the main pull and push in a superset with half the rest; the third main exercise rests fully', () => {
    const [pull, push, legs] = prescribe(ok(assessment({ goal: 'strength' })), 'A');
    expect(pull!.group).toBe(push!.group);
    expect(legs!.group).not.toBe(pull!.group);
    expect(pull!.restSeconds).toBe(GOAL_PARAMS.strength.restSeconds / 2);
    expect(legs!.restSeconds).toBe(GOAL_PARAMS.strength.restSeconds);
  });

  it('gives accessories at least two sets (ACSM 2026)', () => {
    const p = ok(assessment({ equipment: ['pullup_bar', 'bands', 'dumbbells'], maxDumbbellKg: 20, sessionMinutes: 60 }));
    for (const id of ['A', 'B']) {
      for (const rx of prescribe(p, id)) expect(rx.sets, rx.exerciseId).toBeGreaterThanOrEqual(2);
    }
  });

  it('marks per-side exercises', () => {
    const p = ok(assessment({ tests: [{ progressionId: 'legs', stepId: 'bulgarian_split_squat', max: 10 }] }));
    expect(prescribe(p, 'A').find((x) => x.exerciseId === 'legs')!.perSide).toBe(true);
  });

  it('gives holds in seconds for the core ladder', () => {
    const session = prescribe(ok(assessment()), 'A');
    expect(session.find((x) => x.exerciseId === 'core')!.metric).toBe('seconds');
  });

  it('uses short rests for the toning circuit', () => {
    const session = prescribe(ok(assessment({ goal: 'toning' })), 'A');
    expect(session.every((x) => x.restSeconds === 30)).toBe(true);
  });

  it('rejects an unknown template', () => {
    expect(() => prescribe(ok(assessment()), 'Z')).toThrow();
  });
});

describe('estimated duration (D-18)', () => {
  const goals: Goal[] = ['strength', 'hypertrophy', 'endurance', 'skills', 'toning'];
  const kits: Equipment[][] = [[], ['pullup_bar'], ['pullup_bar', 'bands', 'dumbbells']];
  const minutes = [30, 45, 60] as const;
  const cases = kits.flatMap((kit) => goals.flatMap((goal) => minutes.map((m) => ({ kit, goal, m }))));

  it.each(cases)('never exceeds the announced time ($goal, $m min, [$kit])', ({ kit, goal, m }) => {
    const p = ok(assessment({ goal, equipment: kit, sessionMinutes: m, maxDumbbellKg: 20 }));
    for (const t of p.templates) expect(estimatedMinutes(p, t.id), t.id).toBeLessThanOrEqual(m);
  });

  it.each(cases.filter((c) => c.m < 60 || c.kit.length === 3))(
    'fills at least 85 % of the announced time ($goal, $m min, [$kit])',
    ({ kit, goal, m }) => {
      const p = ok(assessment({ goal, equipment: kit, sessionMinutes: m, maxDumbbellKg: 20 }));
      for (const t of p.templates) expect(estimatedMinutes(p, t.id), t.id).toBeGreaterThanOrEqual(0.85 * m);
    },
  );

  it('reaches ACSM 2026 hypertrophy volume (≥ 10 sets a week) for pushing, pulling and legs at 3 × 45 min', () => {
    const p = ok(assessment({ goal: 'hypertrophy', sessionMinutes: 45, sessionsPerWeek: 3 }));
    const family: Record<string, string> = { pull_bag: 'pull', push: 'push', legs: 'legs', hinge: 'legs', hamstring_floor: 'legs' };
    const weekly: Record<string, number> = {};
    for (const id of p.weekPlan) {
      for (const rx of prescribe(p, id)) {
        const f = family[rx.exerciseId];
        if (f) weekly[f] = (weekly[f] ?? 0) + rx.sets;
      }
    }
    expect(weekly['push']).toBeGreaterThanOrEqual(10);
    expect(weekly['pull']).toBeGreaterThanOrEqual(10);
    expect(weekly['legs']).toBeGreaterThanOrEqual(10);
  });
});

describe('nextTemplateId', () => {
  it('starts with A, then follows the last session done, across week boundaries', () => {
    const p = ok(assessment({ sessionsPerWeek: 3 }));
    expect(nextTemplateId(p, undefined)).toBe('A');
    expect(nextTemplateId(p, 'A')).toBe('B');
    expect(nextTemplateId(p, 'B')).toBe('A');
  });

  it('keeps the alternation after a session chosen out of turn (D-31)', () => {
    const p = ok(assessment());
    // A, then B chosen again instead of A: the next one is A, not B.
    const done = ['A', 'B', 'B'];
    expect(nextTemplateId(p, done.at(-1))).toBe('A');
  });

  it('falls back to A when the last template is unknown (legacy history)', () => {
    const p = ok(assessment());
    expect(nextTemplateId(p, 'Z')).toBe('A');
  });
});

describe('syncProgramme', () => {
  it('brings a programme from the first engine up to A/B, keeping progress', () => {
    const current = ok(assessment({ equipment: ['pullup_bar'] }));
    // Shape stored by the S01-S04 engine: one template, four exercises, states for those only.
    const legacy: Programme = {
      ...current,
      templates: [{ id: 'A', name: 'Séance complète', exercises: ['push', 'pull_bar', 'legs', 'core'] }],
      weekPlan: ['A', 'A', 'A'],
      states: {
        push: { ...current.states['push']!, stepIndex: 3, target: 10 },
        pull_bar: current.states['pull_bar']!,
        pull_row: current.states['pull_row']!,
        legs: current.states['legs']!,
        core: current.states['core']!,
      },
    };
    const synced = syncProgramme(legacy);
    expect(synced.templates.map((x) => x.id)).toEqual(['A', 'B']);
    expect(synced.weekPlan).toEqual(['A', 'B', 'A']);
    expect(synced.states['push']).toMatchObject({ stepIndex: 3, target: 10 });
    expect(synced.states['hinge']).toBeDefined();
    expect(synced.templates[1]!.exercises).toContain('push_vertical'); // unlocked by the push-ups already reached
  });

  it('is idempotent on a current programme', () => {
    const p = ok(assessment({ equipment: ['pullup_bar', 'bands'] }));
    expect(syncProgramme(p)).toEqual(p);
  });
});

describe('testOptions', () => {
  it('offers one ladder per main family, without rungs needing missing equipment', () => {
    const options = testOptions('hypertrophy', ['pullup_bar']);
    expect(options.map((o) => o.progressionId)).toEqual(['push', 'pull_bar', 'legs', 'core', 'hinge']);
    const pull = options.find((o) => o.progressionId === 'pull_bar')!;
    expect(pull.steps.map((s) => s.id)).not.toContain('band_pullup');
  });

  it('adds the handstand, but not locked figures, for the skills goal', () => {
    const ids = testOptions('skills', ['pullup_bar']).map((o) => o.progressionId);
    expect(ids).toContain('handstand');
    expect(ids).not.toContain('muscle_up');
  });
});

describe('warm-up and cool-down', () => {
  it('always includes general drills, and wrists only when hands bear weight', async () => {
    const { warmupFor } = await import('./warmup');
    expect(warmupFor(['legs', 'hinge']).map((d) => d.area)).not.toContain('wrists');
    expect(warmupFor(['push']).map((d) => d.area)).toContain('wrists');
    expect(warmupFor(['core']).every((d) => d.area === 'general')).toBe(true);
  });
});

describe('optional accessories (D-29)', () => {
  const ALL_ACCESSORIES: Equipment[] = ['kettlebell', 'swiss_ball', 'ab_wheel', 'rings', 'jump_rope', 'rower'];
  const CORE_LADDERS = ['core', 'core_side', 'core_dynamic', 'ball_core', 'wheel_rollout'];

  it('leaves the sessions of a user without them exactly as before', () => {
    for (const equipment of [[], ['pullup_bar'], ['pullup_bar', 'dumbbells', 'bands']] as Equipment[][]) {
      const p = ok(assessment({ equipment, maxDumbbellKg: 20, sessionMinutes: 60 }));
      for (const id of ['kb_hinge', 'kb_squat', 'ball_core', 'ball_hamstring', 'wheel_rollout', 'ring_row', 'jump_rope']) {
        expect(allExercises(p), `${equipment.join(',')}: ${id}`).not.toContain(id);
      }
    }
  });

  it('brings the new ladders into long sessions when owned', () => {
    const p = ok(assessment({ equipment: ALL_ACCESSORIES, sessionMinutes: 60, goal: 'endurance' }));
    const ids = allExercises(p);
    expect(ids).toContain('wheel_rollout');
    expect(ids).toContain('ball_core');
  });

  it('never puts a third core exercise in a session (option b)', () => {
    for (const minutes of [30, 45, 60] as const) {
      const p = ok(assessment({ equipment: ALL_ACCESSORIES, sessionMinutes: minutes, goal: 'endurance' }));
      for (const t of p.templates) {
        expect(t.exercises.filter((id) => CORE_LADDERS.includes(id)).length, `${minutes} min ${t.id}`).toBeLessThanOrEqual(2);
      }
    }
  });

  it('puts the kettlebell hinge in the hinge slot of A, never a second hinge (D-31)', () => {
    const HINGES = ['hinge', 'kb_hinge', 'dumbbell_rdl'];
    for (const minutes of [30, 45, 60] as const) {
      for (const equipment of [['kettlebell'], ['kettlebell', 'dumbbells'], ALL_ACCESSORIES] as Equipment[][]) {
        const p = ok(assessment({ equipment, maxDumbbellKg: 20, sessionMinutes: minutes }));
        const a = p.templates[0]!.exercises;
        const label = `${minutes} min ${equipment.join(',')}`;
        expect(a.filter((id) => HINGES.includes(id)).length, label).toBeLessThanOrEqual(1);
        if (a.some((id) => HINGES.includes(id))) expect(a, label).toContain('kb_hinge');
      }
    }
  });

  it('gives the wheel the dynamic core slot of A and the ball the one of B when both are owned', () => {
    const p = ok(assessment({ equipment: ['swiss_ball', 'ab_wheel'], sessionMinutes: 60, goal: 'endurance' }));
    expect(p.templates[0]!.exercises).toContain('wheel_rollout');
    expect(p.templates[0]!.exercises).not.toContain('core_dynamic');
    expect(p.templates[1]!.exercises).toContain('ball_core');
  });
});

describe('exercises added where time is left (D-49, D-58)', () => {
  const NEW = ['back_floor', 'triceps_bodyweight', 'shoulder_taps', 'side_lunge', 'hip_side', 'calves', 'back_extension', 'bag_curl', 'bottle_raise', 'rear_delt_fly', 'hammer_curl', 'dumbbell_pullover'];
  const GOALS = ['strength', 'hypertrophy', 'endurance', 'skills', 'toning'] as const;
  const KITS: Equipment[][] = [[], ['pullup_bar'], ['pullup_bar', 'dumbbells'], ['kettlebell', 'swiss_ball', 'ab_wheel', 'rings', 'jump_rope']];

  it('fills the long sessions of a user without equipment', () => {
    const p = ok(assessment({ sessionMinutes: 60 }));
    // Upper body first, then legs: only what fits in 60 min.
    expect(p.templates[0]!.exercises.slice(-3)).toEqual(['back_floor', 'triceps_bodyweight', 'side_lunge']);
    expect(p.templates[1]!.exercises.slice(-2)).toEqual(['back_floor', 'shoulder_taps']);
    for (const id of ['A', 'B']) {
      expect(estimatedMinutes(p, id)).toBeGreaterThanOrEqual(54); // 46 and 47 min before
      expect(estimatedMinutes(p, id)).toBeLessThanOrEqual(60);
    }
  });

  it('never takes a set from the other exercises, whatever the goal, equipment and duration', () => {
    for (const goal of GOALS) {
      for (const equipment of KITS) {
        for (const sessionMinutes of [30, 45, 60] as const) {
          const p = ok(assessment({ goal, equipment, sessionMinutes, maxDumbbellKg: 20 }));
          for (const t of p.templates) {
            const without = prescribeExercises(p, t.exercises.filter((id) => !NEW.includes(id)));
            const withNew = prescribe(p, t.id);
            const label = `${goal} ${equipment.join(',')} ${sessionMinutes} ${t.id}`;
            for (const rx of without) expect(withNew.find((x) => x.exerciseId === rx.exerciseId)!.sets, `${label} ${rx.exerciseId}`).toBeGreaterThanOrEqual(rx.sets);
          }
        }
      }
    }
  });

  it('adds the ladders to an older programme, at the bottom rung, without touching the rest', () => {
    const p = ok(assessment({ sessionMinutes: 60 }));
    const old = { ...p, states: Object.fromEntries(Object.entries(p.states).filter(([id]) => !NEW.includes(id))) };
    const synced = syncProgramme(old);
    for (const id of NEW.filter((x) => x in p.states)) expect(synced.states[id], id).toMatchObject({ stepIndex: 0, misses: 0 });
    for (const [id, state] of Object.entries(old.states)) expect(synced.states[id], id).toEqual(state);
  });
});

describe('warm-up with equipment (D-29)', () => {
  it('replaces the general bodyweight drill with the rower, at its place, rower before rope', async () => {
    const { warmupFor } = await import('./warmup');
    const plain = warmupFor(['push']).map((d) => d.id);
    const rope = warmupFor(['push'], ['jump_rope']).map((d) => d.id);
    const both = warmupFor(['push'], ['jump_rope', 'rower']).map((d) => d.id);
    expect(plain[0]).toBe('march_jacks');
    expect(rope).toEqual(['rope_warmup', ...plain.slice(1)]);
    expect(both).toEqual(['rower_warmup', ...plain.slice(1)]);
  });

  it('never shows a drill needing equipment that is not owned', async () => {
    const { warmupFor } = await import('./warmup');
    const ids = warmupFor(['push', 'legs'], ['pullup_bar']).map((d) => d.id);
    expect(ids).not.toContain('rower_warmup');
    expect(ids).not.toContain('rope_warmup');
  });
});

describe('changeEquipment (D-29)', () => {
  const withBar = () =>
    ok(assessment({ equipment: ['pullup_bar', 'bands'], tests: [{ progressionId: 'pull_bar', stepId: 'band_pullup', max: 10 }] }));

  it('takes a ladder out of the sessions when its equipment goes, and keeps its state', () => {
    const p = withBar();
    const before = p.states['pull_bar']!;
    const q = changeEquipment(p, ['bands']);
    expect(allExercises(q)).not.toContain('pull_bar');
    expect(q.states['pull_bar']).toEqual(before);
    expect(q.equipment).toEqual(['bands']);
  });

  it('finds the kept state again when the equipment comes back', () => {
    const p = withBar();
    const back = changeEquipment(changeEquipment(p, ['bands']), ['pullup_bar', 'bands']);
    expect(back.states['pull_bar']).toEqual(p.states['pull_bar']);
    expect(allExercises(back)).toContain('pull_bar');
  });

  it('steps down to the doable rung below, at the range bottom, when the current rung needs removed equipment', () => {
    const p = withBar();
    expect(p.states['pull_bar']!.stepIndex).toBe(3); // band_pullup
    const q = changeEquipment(p, ['pullup_bar']);
    const s = q.states['pull_bar']!;
    expect(s.stepIndex).toBe(2); // negative_pullup
    expect(s.target).toBe(GOAL_PARAMS.hypertrophy.repRange[0]);
    expect(s.misses).toBe(0);
  });

  // TODO: the « nothing doable below → first doable rung above » branch is unreachable with
  // today's catalog (every ladder offered starts with a rung its own equipment allows): untested.
  it('lands on a bodyweight rung when an elastic rung goes (horizontal pull)', () => {
    const p = ok(assessment({ equipment: ['bands'], tests: [{ progressionId: 'pull_row', stepId: 'band_row', max: 10 }] }));
    expect(p.states['pull_row']!.stepIndex).toBe(1); // band_row
    const q = changeEquipment(p, []);
    expect(q.states['pull_row']!.stepIndex).toBe(0);
  });

  it('brings a dumbbell load down to the new heaviest dumbbell, and leaves lighter loads alone', () => {
    const p = ok(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 30 }));
    const heavy = { ...p, states: { ...p.states, goblet_squat: { ...p.states['goblet_squat']!, loadKg: 24 } } };
    const q = changeEquipment(heavy, ['dumbbells'], 16);
    expect(q.states['goblet_squat']!.loadKg).toBe(16);
    expect(q.states['biceps_curl']!.loadKg).toBe(p.states['biceps_curl']!.loadKg);
    expect(q.maxDumbbellKg).toBe(16);
  });

  it('forgets the heaviest dumbbell when dumbbells are removed, and requires it when they are added', () => {
    const p = ok(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 20 }));
    const q = changeEquipment(p, []);
    expect(q.maxDumbbellKg).toBeUndefined();
    expect(allExercises(q)).not.toContain('dumbbell_rdl');
    expect(() => changeEquipment(q, ['dumbbells'])).toThrow();
  });

  it('creates states for what became doable and brings it into the sessions', () => {
    const p = ok(assessment({ sessionMinutes: 60, goal: 'endurance' }));
    expect(p.states['wheel_rollout']).toBeUndefined();
    const q = changeEquipment(p, ['ab_wheel']);
    expect(q.states['wheel_rollout']!.stepIndex).toBe(0);
    expect(allExercises(q)).toContain('wheel_rollout');
  });

  it('keeps every progress made on exercises the change does not touch', () => {
    const p = withBar();
    const q = changeEquipment(p, ['pullup_bar', 'bands', 'kettlebell']);
    for (const [id, state] of Object.entries(p.states)) expect(q.states[id], id).toEqual(state);
  });
});

describe('upper / lower split at 5 or 6 sessions a week (D-47)', () => {
  const FULL = { equipment: ['pullup_bar', 'dumbbells'] as Equipment[], maxDumbbellKg: 20 };

  it('keeps A/B up to 4 sessions, then cycles Haut 1, Bas 1, Haut 2, Bas 2', () => {
    expect(ok(assessment({ sessionsPerWeek: 4 })).weekPlan).toEqual(['A', 'B', 'A', 'B']);
    expect(ok(assessment({ sessionsPerWeek: 5 })).weekPlan).toEqual(['H1', 'B1', 'H2', 'B2', 'H1']);
    expect(ok(assessment({ sessionsPerWeek: 6 })).weekPlan).toEqual(['H1', 'B1', 'H2', 'B2', 'H1', 'B1']);
  });

  it('never trains legs on an upper day, nor push or pull on a lower one', () => {
    for (const equipment of [{}, FULL]) {
      const p = ok(assessment({ ...equipment, sessionsPerWeek: 6, sessionMinutes: 75 }));
      for (const t of p.templates) {
        const families = t.exercises.map((id) => (PROGRESSIONS.find((x) => x.id === id) ?? LOADED_EXERCISES.find((x) => x.id === id))!.family);
        for (const family of t.id.startsWith('H') ? ['legs'] : ['push', 'pull']) expect(families, t.id).not.toContain(family);
      }
    }
  });

  it('fits the announced duration, main block of three included, for every goal and duration', () => {
    for (const goal of Object.keys(GOAL_PARAMS) as Goal[]) {
      for (const sessionMinutes of SESSION_MINUTES) {
        for (const equipment of [{}, FULL]) {
          const p = ok(assessment({ ...equipment, goal, sessionMinutes, sessionsPerWeek: 6 }));
          for (const t of p.templates) {
            expect(t.exercises.length, `${goal} ${t.id}`).toBeGreaterThanOrEqual(3);
            expect(estimatedMinutes(p, t.id), `${goal} ${sessionMinutes} ${t.id}`).toBeLessThanOrEqual(sessionMinutes);
          }
        }
      }
    }
  });

  it('uses the bodyweight upper-body ladders where time is left (D-49)', () => {
    const p = ok(assessment({ sessionsPerWeek: 6, sessionMinutes: 60 }));
    expect(p.templates[0]!.exercises).toEqual(expect.arrayContaining(['back_floor', 'triceps_bodyweight']));
    expect(estimatedMinutes(p, 'H1')).toBeGreaterThanOrEqual(45);
  });

  it('starts the new cycle at its first session after an A or a B', () => {
    const p = ok(assessment({ sessionsPerWeek: 5 }));
    expect(nextTemplateId(p, 'B')).toBe('H1');
    expect(nextTemplateId(p, 'B2')).toBe('H1');
  });
});

describe('changeRhythm (D-47, D-51)', () => {
  const kept = () => keepSession(ok(assessment()), 'A', { exercises: ['push', 'legs'], mainCount: 2 });

  it('changes sessions and duration, and keeps every progress', () => {
    const p = ok(assessment());
    const q = changeRhythm(p, 6, 75);
    expect(q).toMatchObject({ sessionsPerWeek: 6, sessionMinutes: 75, states: p.states });
    expect(q.templates.map((t) => t.id)).toEqual(['H1', 'B1', 'H2', 'B2']);
  });

  it('keeps composed sessions while the cycle stays the same', () => {
    expect(losesCustomSessions(kept(), 4)).toBe(false);
    expect(changeRhythm(kept(), 4, 60).customSessions).toEqual(kept().customSessions);
  });

  it('drops them between A/B and the split, both ways', () => {
    expect(losesCustomSessions(kept(), 5)).toBe(true);
    const split = changeRhythm(kept(), 5, 45);
    expect(split).not.toHaveProperty('customSessions');
    const own = keepSession(split, 'H1', { exercises: ['push'], mainCount: 1 });
    expect(changeRhythm(own, 3, 45)).not.toHaveProperty('customSessions');
  });

  it('has nothing to drop without composed sessions', () => {
    expect(losesCustomSessions(ok(assessment()), 6)).toBe(false);
  });

  it('rejects a rhythm the bilan would reject', () => {
    expect(() => changeRhythm(ok(assessment()), 7, 45)).toThrow();
  });
});
