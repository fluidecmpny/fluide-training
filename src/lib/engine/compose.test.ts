// Composing a session (D-41): roles kept, kept sessions surviving every rebuild, duration honest.
import { describe, expect, it } from 'vitest';
import { applyResult } from './progress';
import { addToSession, filterList, hiddenExercises, keepSession, missingFamilies, resetSession, sessionChoices, templateList } from './compose';
import { changeEquipment, estimatedMinutes, generateProgramme, prescribe, prescribeExercises, refreshTemplates, syncProgramme } from './generate';
import { applyRetest, retestTests } from './retest';
import { assessment } from './testFixtures';
import type { Assessment, Programme, SessionList } from './types';

function ok(a: Assessment): Programme {
  const result = generateProgramme(a);
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

const GEAR = { equipment: ['dumbbells', 'pullup_bar'] as Assessment['equipment'], maxDumbbellKg: 20 };
const ids = (p: Programme, id = 'A') => p.templates.find((t) => t.id === id)!.exercises;
const blocks = (p: Programme, id = 'A') => Object.fromEntries(prescribe(p, id).map((rx) => [rx.exerciseId, rx.block]));
const without = (list: SessionList, gone: string) => filterList(list, (id) => id !== gone);

describe('roles', () => {
  it('removing a main exercise for good never promotes an accessory', () => {
    const p = ok(assessment(GEAR));
    const before = blocks(p);
    const list = templateList(p, 'A');
    const kept = keepSession(p, 'A', without(list, list.exercises[0]!));
    expect(kept.templates[0]!.mainCount).toBe(2);
    for (const [id, block] of Object.entries(blocks(kept))) expect(block, id).toBe(before[id]);
  });

  it('an added exercise is an accessory, even in a session with fewer main ones', () => {
    const p = ok(assessment(GEAR));
    const one = keepSession(p, 'A', { exercises: ['push'], mainCount: 3 });
    expect(one.templates[0]!.mainCount).toBe(1);
    const two = keepSession(one, 'A', { exercises: ['push', 'legs'], mainCount: templateList(one, 'A').mainCount });
    expect(blocks(two)).toEqual({ push: 'main', legs: 'accessory' });
  });

  it('an added figure goes first, after the figures already there, and moves no role', () => {
    const p = ok(assessment(GEAR));
    const items = templateList(p, 'A').exercises.map((id) => ({ id }));
    const withFigures = addToSession(addToSession(items, { id: 'handstand' }), { id: 'l_sit' }).map((i) => i.id);
    expect(withFigures.slice(0, 2)).toEqual(['handstand', 'l_sit']);
    const kept = keepSession(p, 'A', { exercises: withFigures, mainCount: 3 });
    expect(blocks(kept)).toEqual({ handstand: 'skill', l_sit: 'skill', ...blocks(p) });
  });
});

describe('sessionChoices', () => {
  it('offers something for push-ups, own family first', () => {
    const p = ok(assessment(GEAR));
    const groups = sessionChoices(p, ids(p), 'push');
    expect(groups[0]!.family).toBe('push');
    expect(groups.length).toBeGreaterThan(1);
  });

  it('never offers missing equipment, a locked figure, or what is already there', () => {
    const p = ok(assessment());
    const all = sessionChoices(p, ids(p)).flatMap((g) => g.exercises);
    expect(all).not.toContain('pull_bar');
    expect(all).not.toContain('floor_press');
    expect(all).not.toContain('muscle_up');
    for (const id of ids(p)) expect(all).not.toContain(id);
  });

  it('still leaves out equipment taken away, whose state is kept', () => {
    const p = changeEquipment(ok(assessment(GEAR)), []);
    expect(p.states.biceps_curl).toBeDefined();
    expect(sessionChoices(p, []).flatMap((g) => g.exercises)).not.toContain('biceps_curl');
  });

  it('swaps a figure for a figure only, and the others never for a figure', () => {
    const p = ok(assessment({ goal: 'skills' }));
    expect(sessionChoices(p, ['handstand'], 'handstand').map((g) => g.family)).toEqual(['skill']);
    expect(sessionChoices(p, ['push'], 'push').map((g) => g.family)).not.toContain('skill');
  });
});

describe('replacing', () => {
  it('keeps every block in place, whatever the exercise and its replacement', () => {
    const gears: Assessment['equipment'][] = [[], ['pullup_bar', 'dumbbells', 'bands'], ['kettlebell', 'swiss_ball', 'rings', 'dumbbells']];
    for (const equipment of gears) {
      for (const goal of ['hypertrophy', 'skills'] as const) {
        const p = ok(assessment({ equipment, goal, maxDumbbellKg: 20, sessionMinutes: 60 }));
        for (const t of p.templates) {
          const before = prescribe(p, t.id).map((rx) => rx.block);
          t.exercises.forEach((id, position) => {
            for (const alt of sessionChoices(p, t.exercises, id).flatMap((g) => g.exercises)) {
              const day = t.exercises.map((e, i) => (i === position ? alt : e));
              expect(prescribeExercises(p, day).map((rx) => rx.block), `${t.id} ${id} → ${alt}`).toEqual(before);
            }
          });
        }
      }
    }
  });
});

describe('a kept session survives', () => {
  const base = ok(assessment(GEAR));
  const list: SessionList = { exercises: ['pull_bar', 'overhead_press', 'legs', 'biceps_curl', 'core'], mainCount: 3 };
  const kept = keepSession(base, 'A', list);

  it('leaves the other session alone', () => {
    expect(ids(kept)).toEqual(list.exercises);
    expect(ids(kept, 'B')).toEqual(ids(base, 'B'));
  });

  it('an app update, a re-test and a rung going up', () => {
    expect(syncProgramme(kept)).toEqual(kept);
    const tests = retestTests(kept).map(({ progressionId, stepId }) => ({ progressionId, stepId, max: 60 }));
    expect(tests.length).toBeGreaterThan(0);
    expect(ids(applyRetest(kept, tests, '2026-12-24'))).toEqual(list.exercises);
    const legs = kept.states.legs!;
    const ready = { ...kept, states: { ...kept.states, legs: { ...legs, target: 12 } } };
    const up = applyResult(ready, 'legs', [12, 12, 12], 3);
    expect(up.programme.states.legs!.stepIndex).toBeGreaterThan(legs.stepIndex);
    expect(ids(up.programme)).toEqual(list.exercises);
  });

  it('equipment taken away and given back, order and roles included', () => {
    const none = changeEquipment(kept, []);
    expect(ids(none)).toEqual(['legs', 'core']);
    expect(blocks(none)).toEqual({ legs: 'main', core: 'accessory' });
    expect(hiddenExercises(none, 'A')).toEqual(['pull_bar', 'overhead_press', 'biceps_curl']);
    const back = changeEquipment(none, GEAR.equipment, 20);
    expect(back.templates).toEqual(kept.templates);
    expect(hiddenExercises(back, 'A')).toEqual([]);
  });

  it('falls back to the proposed session when nothing is doable any more, without forgetting it', () => {
    const dumbbellsOnly = keepSession(base, 'A', { exercises: ['biceps_curl', 'floor_press'], mainCount: 0 });
    const none = changeEquipment(dumbbellsOnly, []);
    expect(ids(none)).toEqual(ids(changeEquipment(base, [])));
    expect(ids(changeEquipment(none, GEAR.equipment, 20))).toEqual(['biceps_curl', 'floor_press']);
  });

  it('until the user goes back to the proposed one', () => {
    expect(resetSession(kept, 'A')).toEqual(refreshTemplates(base));
    expect(resetSession(kept, 'A')).not.toHaveProperty('customSessions');
  });
});

describe('keepSession', () => {
  const p = ok(assessment(GEAR));

  it('does not keep a list identical to the proposed session', () => {
    expect(keepSession(p, 'A', templateList(p, 'A'))).toEqual(p);
  });

  it('refuses an empty list, a duplicate, an exercise not doable, a figure after the others', () => {
    expect(() => keepSession(p, 'A', { exercises: [], mainCount: 0 })).toThrow();
    expect(() => keepSession(p, 'A', { exercises: ['push', 'push'], mainCount: 2 })).toThrow();
    expect(() => keepSession(p, 'A', { exercises: ['kb_hinge'], mainCount: 1 })).toThrow();
    expect(() => keepSession(p, 'A', { exercises: ['push', 'l_sit'], mainCount: 1 })).toThrow();
    expect(() => keepSession(p, 'C', { exercises: ['push'], mainCount: 1 })).toThrow();
  });
});

describe('duration', () => {
  it('added exercises make the session longer and leave the main block its sets', () => {
    const p = ok(assessment({ ...GEAR, sessionMinutes: 30 }));
    const list = templateList(p, 'A');
    const extra = ['biceps_curl', 'lateral_raise', 'triceps_extension', 'goblet_squat', 'core_side'].filter((id) => !list.exercises.includes(id));
    const long = keepSession(p, 'A', { ...list, exercises: [...list.exercises, ...extra] });
    expect(estimatedMinutes(long, 'A')).toBeGreaterThan(30);
    const base = prescribeExercises(p, list.exercises.slice(0, 3));
    for (const rx of prescribe(long, 'A').filter((r) => r.block === 'main')) {
      expect(rx.sets, rx.exerciseId).toBeGreaterThanOrEqual(3);
      expect(base.some((b) => b.exerciseId === rx.exerciseId)).toBe(true);
    }
  });

  it('removing for good redistributes sets, still within the announced duration', () => {
    const p = ok(assessment(GEAR));
    const list = templateList(p, 'A');
    const kept = keepSession(p, 'A', without(list, list.exercises.at(-1)!));
    expect(estimatedMinutes(kept, 'A')).toBeLessThanOrEqual(45);
  });
});

describe('missingFamilies', () => {
  it('looks at all the sessions together', () => {
    expect(missingFamilies([['push', 'legs'], ['pull_row', 'core']])).toEqual([]);
    expect(missingFamilies([['push', 'handstand'], ['legs', 'biceps_curl']])).toEqual(['core']);
    expect(missingFamilies([['push'], ['push_vertical']])).toEqual(['pull', 'legs', 'core']);
  });
});
