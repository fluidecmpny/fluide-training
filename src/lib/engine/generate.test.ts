import { describe, expect, it } from 'vitest';
import { generateProgramme, prescribe, testOptions } from './generate';
import { assessment, NO_RISK } from './testFixtures';
import type { Assessment, Programme } from './types';

function ok(a: Assessment): Programme {
  const result = generateProgramme(a);
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

describe('generateProgramme', () => {
  it('builds a full-body bodyweight session with table rows when there is no bar', () => {
    const p = ok(assessment());
    expect(p.templates).toHaveLength(1);
    expect(p.templates[0]!.exercises).toEqual(['push', 'pull_row', 'legs', 'core']);
    expect(p.weekPlan).toEqual(['A', 'A', 'A']);
  });

  it('prefers bar pull-ups when a bar is owned', () => {
    const p = ok(assessment({ equipment: ['pullup_bar'] }));
    expect(p.templates[0]!.exercises).toContain('pull_bar');
    expect(p.templates[0]!.exercises).not.toContain('pull_row');
  });

  it('adds dumbbell work when time allows, alternating families', () => {
    const p = ok(assessment({ equipment: ['pullup_bar', 'dumbbells'], maxDumbbellKg: 20, sessionMinutes: 60 }));
    expect(p.templates[0]!.exercises).toEqual(['push', 'pull_bar', 'legs', 'core', 'overhead_press', 'dumbbell_row']);
  });

  it('cuts the session to the available time', () => {
    const p = ok(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 20, sessionMinutes: 30 }));
    expect(p.templates[0]!.exercises).toHaveLength(4);
  });

  it('puts the first figure first for the skills goal', () => {
    const p = ok(assessment({ goal: 'skills', sessionMinutes: 60 }));
    expect(p.templates[0]!.exercises[0]).toBe('handstand');
  });

  it('keeps the muscle-up locked until strict pull-ups are reached', () => {
    const locked = ok(assessment({ goal: 'skills', equipment: ['pullup_bar'], sessionMinutes: 60 }));
    expect(locked.templates[0]!.exercises).not.toContain('muscle_up');

    const unlocked = ok(
      assessment({
        goal: 'skills',
        equipment: ['pullup_bar'],
        sessionMinutes: 60,
        tests: [{ progressionId: 'pull_bar', stepId: 'pullup', max: 6 }],
      }),
    );
    expect(unlocked.templates[0]!.exercises).toContain('muscle_up');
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

  it.each([1, 5, 2.5])('rejects %s sessions per week', (n) => {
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
  it('describes each exercise with sets, target, range top and rest', () => {
    const p = ok(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 20, sessionMinutes: 60 }));
    const session = prescribe(p, 'A');
    const push = session.find((x) => x.exerciseId === 'push')!;
    expect(push).toMatchObject({ name: 'Pompes murales', metric: 'reps', sets: 3, target: 8, rangeTop: 12, restSeconds: 90 });
    const press = session.find((x) => x.exerciseId === 'overhead_press')!;
    expect(press.loadKg).toBe(8);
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

describe('testOptions', () => {
  it('offers one ladder per main family, without rungs needing missing equipment', () => {
    const options = testOptions('hypertrophy', ['pullup_bar']);
    expect(options.map((o) => o.progressionId)).toEqual(['push', 'pull_bar', 'legs', 'core']);
    const pull = options.find((o) => o.progressionId === 'pull_bar')!;
    expect(pull.steps.map((s) => s.id)).not.toContain('band_pullup');
  });

  it('adds the handstand, but not locked figures, for the skills goal', () => {
    const ids = testOptions('skills', ['pullup_bar']).map((o) => o.progressionId);
    expect(ids).toContain('handstand');
    expect(ids).not.toContain('muscle_up');
  });
});
