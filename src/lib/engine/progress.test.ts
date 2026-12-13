import { describe, expect, it } from 'vitest';
import { getProgression, stepIndexOf } from './catalogQueries';
import { generateProgramme } from './generate';
import { applyResult } from './progress';
import { assessment } from './testFixtures';
import type { Assessment, ExerciseState, Programme } from './types';

const idx = (progressionId: string, stepId: string) => stepIndexOf(getProgression(progressionId), stepId);

function programme(overrides: Partial<Assessment> = {}): Programme {
  const result = generateProgramme(assessment(overrides));
  if (result.status !== 'ok') throw new Error('expected a programme');
  return result.programme;
}

function withState(p: Programme, id: string, patch: Partial<ExerciseState>): Programme {
  return { ...p, states: { ...p.states, [id]: { ...p.states[id]!, ...patch } } };
}

// Hypertrophy: 3 sets, 8-12 reps, holds 20-40 s.
const pushups = (p: Programme, target: number) => withState(p, 'push', { stepIndex: idx('push', 'pushup'), target });

describe('applyResult — ladders', () => {
  it('raises the target by one rep when every set reaches it', () => {
    const { programme: p, event } = applyResult(pushups(programme(), 9), 'push', [9, 9, 10]);
    expect(event).toBe('target_up');
    expect(p.states['push']!.target).toBe(10);
  });

  it('raises a hold target by five seconds', () => {
    const base = withState(programme(), 'core', { stepIndex: idx('core', 'plank'), target: 25 });
    const { programme: p } = applyResult(base, 'core', [25, 25, 30]);
    expect(p.states['core']!.target).toBe(30);
  });

  it('moves one rung up, at the range bottom, when every set reaches the range top', () => {
    const { programme: p, event } = applyResult(pushups(programme(), 12), 'push', [12, 12, 12]);
    expect(event).toBe('step_up');
    expect(p.states['push']!.stepIndex).toBe(idx('push', 'diamond_pushup'));
    expect(p.states['push']!.target).toBe(8);
  });

  it('never moves more than one rung at a time', () => {
    const { programme: p } = applyResult(pushups(programme(), 8), 'push', [40, 40, 40]);
    expect(p.states['push']!.stepIndex).toBe(idx('push', 'diamond_pushup'));
  });

  it('switches metric when the next rung is measured differently', () => {
    // dead hang (seconds, 20-40) → scapular pull-ups (reps, 8-12)
    const base = withState(programme({ equipment: ['pullup_bar'] }), 'pull_bar', { stepIndex: 0, target: 40 });
    const { programme: p, event } = applyResult(base, 'pull_bar', [40, 40, 40]);
    expect(event).toBe('step_up');
    expect(p.states['pull_bar']!.target).toBe(8);
  });

  it('skips rungs needing missing equipment on the way up', () => {
    const base = withState(programme({ equipment: ['pullup_bar'] }), 'pull_bar', {
      stepIndex: idx('pull_bar', 'negative_pullup'),
      target: 12,
    });
    const { programme: p } = applyResult(base, 'pull_bar', [12, 12, 12]);
    expect(p.states['pull_bar']!.stepIndex).toBe(idx('pull_bar', 'chinup'));
  });

  it('reports maxed on the top rung and keeps the top target', () => {
    const base = withState(programme(), 'push', { stepIndex: idx('push', 'pseudo_planche_pushup'), target: 12 });
    const { programme: p, event } = applyResult(base, 'push', [12, 12, 12]);
    expect(event).toBe('maxed');
    expect(p.states['push']!.stepIndex).toBe(idx('push', 'pseudo_planche_pushup'));
  });

  it('counts fewer sets than prescribed as a miss', () => {
    const { event, programme: p } = applyResult(pushups(programme(), 10), 'push', [12, 12]);
    expect(event).toBe('hold');
    expect(p.states['push']!.misses).toBe(1);
  });

  it('holds on the first two misses, then deloads on the third', () => {
    let p = pushups(programme(), 11);
    const events: string[] = [];
    for (let i = 0; i < 3; i++) {
      const out = applyResult(p, 'push', [11, 10, 9]);
      p = out.programme;
      events.push(out.event);
    }
    expect(events).toEqual(['hold', 'hold', 'deload']);
    expect(p.states['push']!.target).toBe(9);
    expect(p.states['push']!.misses).toBe(0);
  });

  it('resets the miss counter after a success', () => {
    let p = pushups(programme(), 10);
    p = applyResult(p, 'push', [10, 9, 8]).programme;
    p = applyResult(p, 'push', [10, 10, 10]).programme;
    expect(p.states['push']!.misses).toBe(0);
  });

  it('goes one rung down when stalled at the range bottom', () => {
    let p = pushups(programme(), 8);
    let event = '';
    for (let i = 0; i < 3; i++) ({ programme: p, event } = applyResult(p, 'push', [6, 5, 4]));
    expect(event).toBe('step_down');
    expect(p.states['push']!.stepIndex).toBe(idx('push', 'knee_pushup'));
  });

  it('unlocks the muscle-up in the session when strict pull-ups are reached', () => {
    const base = withState(programme({ goal: 'skills', equipment: ['pullup_bar'], sessionMinutes: 60 }), 'pull_bar', {
      stepIndex: idx('pull_bar', 'chinup'),
      target: 8,
    });
    expect(base.templates.flatMap((x) => x.exercises)).not.toContain('muscle_up');
    const { programme: p } = applyResult(base, 'pull_bar', [8, 8, 8]); // skills: 3 sets, 5-8 reps
    expect(p.templates.flatMap((x) => x.exercises)).toContain('muscle_up');
  });

  it('judges completeness against the sets prescribed this session', () => {
    const base = withState(programme(), 'push', { target: 8 });
    expect(applyResult(base, 'push', [9, 9], 2).event).toBe('target_up');
    expect(applyResult(base, 'push', [9, 9], 3).event).toBe('hold');
  });

  it('rejects negative or non-finite values', () => {
    expect(() => applyResult(programme(), 'push', [-1, 8, 8])).toThrow();
    expect(() => applyResult(programme(), 'push', [Number.NaN])).toThrow();
  });

  it('rejects an unknown exercise', () => {
    expect(() => applyResult(programme(), 'nope', [8])).toThrow();
  });
});

describe('applyResult — dumbbells', () => {
  const dumbbells = () => programme({ equipment: ['dumbbells'], maxDumbbellKg: 12, sessionMinutes: 60 });

  it('adds 1 kg under 20 kg and resets reps to the range bottom at the range top (D-19)', () => {
    const base = withState(dumbbells(), 'overhead_press', { target: 12, loadKg: 6 });
    const { programme: p, event } = applyResult(base, 'overhead_press', [12, 12, 12]);
    expect(event).toBe('load_up');
    expect(p.states['overhead_press']).toMatchObject({ loadKg: 7, target: 8 });
  });

  it('adds 2 kg from 20 kg', () => {
    const heavy = withState(programme({ equipment: ['dumbbells'], maxDumbbellKg: 30 }), 'overhead_press', { target: 12, loadKg: 20 });
    expect(applyResult(heavy, 'overhead_press', [12, 12, 12]).programme.states['overhead_press']!.loadKg).toBe(22);
  });

  it('reports maxed when the next load exceeds the heaviest dumbbell owned', () => {
    const base = withState(dumbbells(), 'overhead_press', { target: 12, loadKg: 12 });
    const { programme: p, event } = applyResult(base, 'overhead_press', [12, 12, 12]);
    expect(event).toBe('maxed');
    expect(p.states['overhead_press']!.loadKg).toBe(12);
  });

  it('lowers the load when stalled at the range bottom', () => {
    let p = withState(dumbbells(), 'overhead_press', { target: 8, loadKg: 8 });
    let event = '';
    for (let i = 0; i < 3; i++) ({ programme: p, event } = applyResult(p, 'overhead_press', [7, 6, 5]));
    expect(event).toBe('deload');
    expect(p.states['overhead_press']!.loadKg).toBe(7);
  });
});
