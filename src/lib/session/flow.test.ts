import { describe, expect, it } from 'vitest';
import type { Prescription } from '../engine/types';
import { abandonRemaining, buildQueue, currentSlot, isBeforeStart, isFinished, logSet, partnersOf, restRemaining, skipRest, startSession } from './flow';

let index = 0;
function rx(exerciseId: string, sets: number, restSeconds: number, circuit = false): Prescription {
  return { exerciseId, name: exerciseId, cue: '', metric: 'reps', sets, target: 8, rangeTop: 12, restSeconds, block: 'main', group: index++, circuit };
}

const two = [rx('push', 2, 90), rx('legs', 2, 90)];

describe('buildQueue', () => {
  it('chains every set of an exercise before the next one, with no rest at the end', () => {
    const q = buildQueue(two);
    expect(q.map((s) => [s.exerciseIndex, s.setIndex, s.restAfter])).toEqual([
      [0, 0, 90],
      [0, 1, 90],
      [1, 0, 90],
      [1, 1, 0],
    ]);
  });

  it('runs a circuit round by round, with the round rest between rounds', () => {
    const q = buildQueue([rx('push', 2, 30, true), rx('legs', 2, 30, true)]);
    expect(q.map((s) => [s.exerciseIndex, s.setIndex, s.restAfter])).toEqual([
      [0, 0, 30],
      [1, 0, 90],
      [0, 1, 30],
      [1, 1, 0],
    ]);
  });

  it('alternates a superset set by set, then moves on (D-18)', () => {
    const pull = { ...rx('pull', 3, 45), group: 0 };
    const push = { ...rx('push', 2, 45), group: 0 };
    const legs = { ...rx('legs', 2, 90), group: 2 };
    const q = buildQueue([pull, push, legs]);
    expect(q.map((s) => [s.exerciseIndex, s.setIndex, s.restAfter])).toEqual([
      [0, 0, 45],
      [1, 0, 45],
      [0, 1, 45],
      [1, 1, 45],
      [0, 2, 45],
      [2, 0, 90],
      [2, 1, 0],
    ]);
  });

  it('handles an empty session', () => {
    expect(buildQueue([])).toEqual([]);
  });
});

describe('session lifecycle', () => {
  const start = () => startSession('2026-12-05', 'A', two);

  it('logs sets in order and starts the rest', () => {
    const s = logSet(start(), 9, 1_000);
    expect(s.values).toEqual([[9], []]);
    expect(currentSlot(s)).toMatchObject({ exerciseIndex: 0, setIndex: 1 });
    expect(restRemaining(s, 1_000)).toBe(90);
    expect(restRemaining(s, 61_500)).toBe(30);
    expect(restRemaining(s, 200_000)).toBe(0);
  });

  it('can skip the rest', () => {
    expect(restRemaining(skipRest(logSet(start(), 9, 0)), 0)).toBe(0);
  });

  it('finishes after the last set, without a rest', () => {
    let s = start();
    for (const v of [9, 8, 12, 11]) s = logSet(s, v, 0);
    expect(isFinished(s)).toBe(true);
    expect(s.restEndsAt).toBeNull();
    expect(s.values).toEqual([[9, 8], [12, 11]]);
    expect(() => logSet(s, 1, 0)).toThrow();
  });

  it('can be ended early, leaving unlogged sets out', () => {
    const s = abandonRemaining(logSet(start(), 9, 0));
    expect(isFinished(s)).toBe(true);
    expect(s.values).toEqual([[9], []]);
  });

  it('rejects invalid values', () => {
    expect(() => logSet(start(), -1, 0)).toThrow();
    expect(() => logSet(start(), Number.NaN, 0)).toThrow();
  });
});

describe('warm-up and supersets in the flow (D-31)', () => {
  it('is before the start until a set is logged', () => {
    const s = startSession('2026-12-05', 'A', two);
    expect(isBeforeStart(s)).toBe(true);
    expect(isBeforeStart(logSet(s, 9, 0))).toBe(false);
  });

  it('names the superset partner, unless it was removed today', () => {
    const paired = two.map((rx) => ({ ...rx, group: 0 }));
    const s = startSession('2026-12-05', 'A', paired);
    expect(partnersOf(s, paired, 0)).toEqual([1]);
    const alone = startSession('2026-12-05', 'A', paired.map((rx, i) => (i === 1 ? { ...rx, sets: 0 } : rx)));
    expect(partnersOf(alone, paired, 0)).toEqual([]);
  });

  it('stores today\'s list only when given (D-32)', () => {
    expect(startSession('2026-12-05', 'A', two)).not.toHaveProperty('exercises');
    const usual = startSession('2026-12-05', 'A', two, { exercises: ['x', 'y'], mainCount: 3 });
    expect(usual.exercises).toEqual(['x', 'y']);
    expect(usual).not.toHaveProperty('mainCount'); // absent = three (D-42)
    expect(startSession('2026-12-05', 'A', two, { exercises: ['x', 'y'], mainCount: 1 }).mainCount).toBe(1);
  });
});
