// Today's edits to a session (D-31, B2): replacing an exercise by another choice of its
// recipe slot, removing one. Functions live in generate.ts (alternatives, prescriptions) and
// layout.ts (removal, order).
import { describe, expect, it } from 'vitest';
import { SESSION_BLUEPRINTS } from '../catalog/sessions';
import { estimatedDayMinutes, estimatedMinutes, exerciseName, generateProgramme, prescribe, prescribeExercises, slotAlternatives } from './generate';
import { removeFromDay, sessionOrder } from './layout';
import { GOAL_PARAMS } from './rules';
import { assessment } from './testFixtures';
import type { Assessment, Equipment, Programme } from './types';

function ok(a: Assessment): Programme {
  const result = generateProgramme(a);
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

const EQUIPMENTS: Equipment[][] = [[], ['pullup_bar'], ['pullup_bar', 'dumbbells', 'bands'], ['kettlebell', 'swiss_ball', 'rings', 'dumbbells']];

describe('slotAlternatives', () => {
  it('offers the hinge ladder and the dumbbell hinge in place of each other, and the original back', () => {
    const p = ok(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 20, sessionMinutes: 60 }));
    const a = p.templates[0]!.exercises;
    const position = a.indexOf('hinge');
    expect(position).toBeGreaterThan(-1);
    expect(slotAlternatives(p, 'A', position, a)).toEqual(['dumbbell_rdl']);
    const replaced = a.map((id, i) => (i === position ? 'dumbbell_rdl' : id));
    expect(slotAlternatives(p, 'A', position, replaced)).toEqual(['hinge']);
  });

  it('offers nothing for a slot with a single choice', () => {
    const p = ok(assessment());
    const a = p.templates[0]!.exercises;
    expect(slotAlternatives(p, 'A', a.indexOf('push'), a)).toEqual([]);
  });

  it('never offers missing equipment, a locked figure or an exercise already in the session', () => {
    for (const equipment of EQUIPMENTS) {
      for (const goal of ['hypertrophy', 'skills'] as const) {
        const p = ok(assessment({ equipment, goal, maxDumbbellKg: 20, sessionMinutes: 60 }));
        for (const t of p.templates) {
          const slots = SESSION_BLUEPRINTS.find((bp) => bp.id === t.id)!.slots;
          t.exercises.forEach((id, position) => {
            const label = `${equipment.join(',')} ${goal} ${t.id} ${id}`;
            for (const alt of slotAlternatives(p, t.id, position, t.exercises)) {
              expect(t.exercises, label).not.toContain(alt);
              expect(slots.some((s) => s.choices.includes(id) && s.choices.includes(alt)), label).toBe(true);
              expect(alt in p.states, label).toBe(true);
            }
          });
        }
      }
    }
    const noBar = ok(assessment({ sessionMinutes: 60 }));
    noBar.templates.forEach((t) =>
      t.exercises.forEach((_, position) => expect(slotAlternatives(noBar, t.id, position, t.exercises)).not.toContain('pull_bar')),
    );
    const skills = ok(assessment({ goal: 'skills', equipment: ['pullup_bar'], sessionMinutes: 60 }));
    skills.templates.forEach((t) =>
      t.exercises.forEach((_, position) => expect(slotAlternatives(skills, t.id, position, t.exercises)).not.toContain('muscle_up')),
    );
  });

  it('keeps every block in place once an exercise is replaced', () => {
    for (const equipment of EQUIPMENTS) {
      const p = ok(assessment({ equipment, maxDumbbellKg: 20, sessionMinutes: 60 }));
      for (const t of p.templates) {
        const before = prescribe(p, t.id).map((rx) => rx.block);
        t.exercises.forEach((_, position) => {
          for (const alt of slotAlternatives(p, t.id, position, t.exercises)) {
            const day = t.exercises.map((id, i) => (i === position ? alt : id));
            expect(prescribeExercises(p, day).map((rx) => rx.block), `${t.id} ${alt}`).toEqual(before);
          }
        });
      }
    }
  });
});

describe('removeFromDay', () => {
  const p = ok(assessment({ equipment: ['pullup_bar'], sessionMinutes: 45 }));
  const rxs = prescribe(p, 'A');
  const params = GOAL_PARAMS[p.goal];

  it('drops the sets of a removed exercise and nothing else of the others', () => {
    const removed = rxs.length - 1;
    const day = removeFromDay(p, rxs, [removed]);
    expect(day[removed]!.sets).toBe(0);
    expect(sessionOrder(day, 'straight').some((slot) => slot.exerciseIndex === removed)).toBe(false);
    day.forEach((rx, i) => {
      if (i !== removed) expect(rx.sets).toBe(rxs[i]!.sets);
    });
    expect(estimatedDayMinutes(p, day)).toBeLessThan(estimatedMinutes(p, 'A'));
  });

  it('gives a superset partner left alone the rest of a set done alone', () => {
    // A opens with the pull and the push alternated (D-18).
    expect(rxs[1]!.group).toBe(rxs[0]!.group);
    expect(rxs[1]!.restSeconds).toBeLessThan(params.restSeconds);
    const day = removeFromDay(p, rxs, [0]);
    expect(day[1]!.restSeconds).toBe(params.restSeconds);
  });

  it('leaves the session untouched when nothing is removed', () => {
    expect(removeFromDay(p, rxs, [])).toEqual(rxs);
    expect(estimatedDayMinutes(p, rxs)).toBe(estimatedMinutes(p, 'A'));
  });
});

describe('exerciseName', () => {
  it('names a ladder by its current rung, a loaded exercise by itself', () => {
    const p = ok(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 20 }));
    expect(exerciseName(p, 'hinge')).toBe(prescribe(p, 'A').find((rx) => rx.exerciseId === 'hinge')!.name);
    expect(exerciseName(p, 'dumbbell_rdl')).toBe('Soulevé de terre jambes tendues');
  });
});
