// End-to-end: four weeks of simulated training (MANDAT, success criteria).

import { describe, expect, it } from 'vitest';
import { generateProgramme, prescribe } from './generate';
import { applyResult } from './progress';
import { assessment } from './testFixtures';
import { getProgression, isLadder, isStepAvailable } from './catalogQueries';
import type { Assessment, Equipment, Programme, ProgressEvent } from './types';

interface Trace {
  programme: Programme;
  events: Record<string, ProgressEvent[]>;
  steps: Record<string, number[]>;
}

/**
 * Deterministic athlete, expressed relative to the prescription so that reps and
 * seconds behave alike:
 * - first sight of an exercise: capacity = target × `initialFactor`;
 * - each set: as much as possible up to the range top, losing 5% per set to fatigue;
 * - after a session: capacity × (1 + `growth`), or back to just above the new
 *   target after a rung or load increase.
 */
function simulate(a: Assessment, initialFactor: number, growth: number, sessions: number): Trace {
  const result = generateProgramme(a);
  if (result.status !== 'ok') throw new Error('expected a programme');
  let programme = result.programme;
  const capacity: Record<string, number> = {};
  const events: Record<string, ProgressEvent[]> = {};
  const steps: Record<string, number[]> = {};

  for (let s = 0; s < sessions; s++) {
    const templateId = programme.weekPlan[s % programme.weekPlan.length]!;
    for (const rx of prescribe(programme, templateId)) {
      const cap = (capacity[rx.exerciseId] ??= rx.target * initialFactor);
      const values = Array.from({ length: rx.sets }, (_, i) => Math.min(rx.rangeTop, Math.floor(cap * (1 - 0.05 * i))));
      const out = applyResult(programme, rx.exerciseId, values, rx.sets);
      programme = out.programme;
      const state = programme.states[rx.exerciseId]!;
      (events[rx.exerciseId] ??= []).push(out.event);
      (steps[rx.exerciseId] ??= []).push(state.stepIndex);
      capacity[rx.exerciseId] = out.event === 'step_up' || out.event === 'load_up' ? state.target * 1.1 : cap * (1 + growth);
    }
  }
  return { programme, events, steps };
}

const FOUR_WEEKS = 12; // 3 sessions a week

describe('four-week simulation', () => {
  it('leaves a progressing athlete further ahead on every exercise, never a rung down', () => {
    // Deloads may still happen: this athlete gains ~5% a session, slower than the
    // +1 rep / +5 s the engine asks after each success. That is the safety valve working.
    const a = assessment({ equipment: ['pullup_bar', 'dumbbells'], maxDumbbellKg: 20, sessionMinutes: 60 });
    const initial = (generateProgramme(a) as { programme: Programme }).programme;
    const { programme, events } = simulate(a, 1.2, 0.05, FOUR_WEEKS);
    const score = (p: Programme, id: string) => {
      const st = p.states[id]!;
      return st.stepIndex * 10_000 + (st.loadKg ?? 0) * 100 + st.target;
    };
    for (const [id, list] of Object.entries(events)) {
      expect(score(programme, id), id).toBeGreaterThan(score(initial, id));
      expect(list, id).not.toContain('step_down');
    }
  });

  it('never moves a progressing athlete down a rung, nor more than one doable rung per session', () => {
    const equipment: Equipment[] = ['pullup_bar'];
    const { steps } = simulate(assessment({ equipment }), 1.2, 0.05, FOUR_WEEKS);
    for (const [id, list] of Object.entries(steps)) {
      if (!isLadder(id)) continue;
      // Rank among the rungs doable with this equipment (e.g. the band row is skipped without bands).
      const doable = getProgression(id).steps.flatMap((s, i) => (isStepAvailable(s, equipment) ? [i] : []));
      const rank = (index: number) => doable.indexOf(index);
      for (let i = 1; i < list.length; i++) {
        expect(rank(list[i]!) - rank(list[i - 1]!), id).toBeGreaterThanOrEqual(0);
        expect(rank(list[i]!) - rank(list[i - 1]!), id).toBeLessThanOrEqual(1);
      }
    }
  });

  it('keeps every target within its range', () => {
    const { programme } = simulate(assessment({ goal: 'strength' }), 1.2, 0.05, FOUR_WEEKS);
    for (const rx of prescribe(programme, 'A')) {
      expect(rx.target, rx.exerciseId).toBeGreaterThan(0);
      expect(rx.target, rx.exerciseId).toBeLessThanOrEqual(rx.rangeTop);
    }
  });

  it('deloads a stalled athlete instead of pushing harder', () => {
    // Capacity stuck just below the target: misses until the engine deloads.
    const { events, steps } = simulate(assessment({ tests: [{ progressionId: 'push', stepId: 'pushup', max: 14 }] }), 0.95, 0, FOUR_WEEKS);
    expect(events['push']).toContain('deload');
    expect(Math.max(...steps['push']!)).toBe(steps['push']![0]);
  });

  it('gives the same result twice (deterministic)', () => {
    const a = assessment({ goal: 'skills', equipment: ['pullup_bar', 'bands'], sessionMinutes: 60 });
    expect(simulate(a, 1.2, 0.05, FOUR_WEEKS)).toEqual(simulate(a, 1.2, 0.05, FOUR_WEEKS));
  });
});
