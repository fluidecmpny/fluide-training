// Today's edits to a session (D-31, B2): removing an exercise (layout.ts), naming one (generate.ts).
// Replacing and adding are in compose.test.ts (D-41).
import { describe, expect, it } from 'vitest';
import { estimatedDayMinutes, estimatedMinutes, exerciseName, generateProgramme, prescribe } from './generate';
import { removeFromDay, sessionOrder } from './layout';
import { GOAL_PARAMS } from './rules';
import { assessment } from './testFixtures';
import type { Assessment, Programme } from './types';

function ok(a: Assessment): Programme {
  const result = generateProgramme(a);
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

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
