// Second goal (D-20, D-25): figures first, or accessories as a closing circuit.

import { describe, expect, it } from 'vitest';
import { buildQueue } from '../session/flow';
import { estimatedMinutes, generateProgramme, prescribe, testOptions } from './generate';
import { GOAL_PARAMS } from './rules';
import { assessment } from './testFixtures';
import type { Assessment, Equipment, Goal, Programme, SecondaryGoal } from './types';

const ALL_EQUIPMENT: Equipment[] = ['pullup_bar', 'dumbbells', 'bands'];

function programme(overrides: Partial<Assessment>): Programme {
  const result = generateProgramme(assessment({ equipment: ALL_EQUIPMENT, maxDumbbellKg: 20, ...overrides }));
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

const MAIN_GOALS: Goal[] = ['strength', 'hypertrophy', 'endurance', 'skills', 'toning'];
const SECONDS: SecondaryGoal[] = ['skills', 'toning'];
const COMBOS = MAIN_GOALS.flatMap((goal) => SECONDS.filter((s) => s !== goal).map((secondaryGoal) => ({ goal, secondaryGoal })));

describe('second goal: Callisthénie (figures first)', () => {
  it('adds figures at the head of both sessions, in straight sets with the figures rest', () => {
    const p = programme({ goal: 'endurance', secondaryGoal: 'skills' });
    for (const id of ['A', 'B']) {
      const rxs = prescribe(p, id);
      expect(rxs[0]!.block).toBe('skill');
      expect(rxs[0]!.circuit).toBe(false);
      expect(rxs[0]!.restSeconds).toBe(GOAL_PARAMS.skills.restSeconds); // not the 45 s of endurance
    }
  });

  it('offers the figures tests at the bilan', () => {
    const ids = (s?: SecondaryGoal) => testOptions('hypertrophy', ALL_EQUIPMENT, s).map((t) => t.progressionId);
    expect(ids().some((id) => id === 'handstand')).toBe(false);
    expect(ids('skills')).toContain('handstand');
  });

  it('runs figures in straight sets before a whole-session circuit (main goal Affinage)', () => {
    const p = programme({ goal: 'toning', secondaryGoal: 'skills' });
    const rxs = prescribe(p, 'A');
    expect(rxs[0]!.block).toBe('skill');
    expect(rxs[0]!.circuit).toBe(false);
    expect(rxs.slice(1).every((rx) => rx.circuit)).toBe(true);
  });
});

describe('second goal: Affinage (closing circuit)', () => {
  it('turns the accessories into a circuit at the end, main block unchanged', () => {
    const p = programme({ goal: 'hypertrophy', secondaryGoal: 'toning' });
    const rxs = prescribe(p, 'A');
    expect(rxs.filter((rx) => rx.block === 'main').every((rx) => !rx.circuit)).toBe(true);
    const accessories = rxs.filter((rx) => rx.block === 'accessory');
    expect(accessories.length).toBeGreaterThan(1);
    expect(accessories.every((rx) => rx.circuit && rx.restSeconds === GOAL_PARAMS.toning.restSeconds)).toBe(true);
    // Every circuit exercise does the same number of rounds.
    expect(new Set(accessories.map((rx) => rx.sets)).size).toBe(1);
  });

  it('performs straight sets first, then the circuit round by round with the round rest', () => {
    const rxs = prescribe(programme({ goal: 'strength', secondaryGoal: 'toning' }), 'B');
    const queue = buildQueue(rxs);
    const firstCircuit = queue.findIndex((s) => rxs[s.exerciseIndex]!.circuit);
    expect(firstCircuit).toBeGreaterThan(0);
    expect(queue.slice(firstCircuit).every((s) => rxs[s.exerciseIndex]!.circuit)).toBe(true);
    const circuitCount = rxs.filter((rx) => rx.circuit).length;
    const firstRound = queue.slice(firstCircuit, firstCircuit + circuitCount);
    expect(firstRound.map((s) => s.setIndex)).toEqual(Array(circuitCount).fill(0));
    expect(firstRound.at(-1)!.restAfter).toBe(GOAL_PARAMS.toning.roundRestSeconds);
  });
});

describe('second goal: invariants', () => {
  it('keeps one range per exercise across A and B, for every combination (D-20)', () => {
    for (const combo of COMBOS) {
      const p = programme(combo);
      const tops = new Map<string, number>();
      for (const id of ['A', 'B']) {
        for (const rx of prescribe(p, id)) {
          const seen = tops.get(rx.exerciseId);
          if (seen !== undefined) expect(rx.rangeTop, `${combo.goal}+${combo.secondaryGoal} ${rx.exerciseId}`).toBe(seen);
          tops.set(rx.exerciseId, rx.rangeTop);
        }
      }
    }
  });

  it('fits the announced duration at 45 and 60 min, for every combination', () => {
    for (const combo of COMBOS) {
      for (const sessionMinutes of [45, 60] as const) {
        const p = programme({ ...combo, sessionMinutes });
        for (const id of ['A', 'B']) expect(estimatedMinutes(p, id), `${combo.goal}+${combo.secondaryGoal} ${sessionMinutes}`).toBeLessThanOrEqual(sessionMinutes);
      }
    }
  });

  it('stores the second goal on the programme, and nothing when there is none', () => {
    expect(programme({ goal: 'strength', secondaryGoal: 'skills' }).secondaryGoal).toBe('skills');
    expect('secondaryGoal' in programme({ goal: 'strength' })).toBe(false);
  });

  it('rejects a second goal equal to the main one', () => {
    expect(() => generateProgramme(assessment({ goal: 'skills', secondaryGoal: 'skills' }))).toThrow(/secondaryGoal/);
  });
});
