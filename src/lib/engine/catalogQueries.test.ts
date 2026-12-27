import { describe, expect, it } from 'vitest';
import { exerciseGuide, getProgression, howTo, ladderNeighbours, ladderRungs, stepIndexOf } from './catalogQueries';
import type { Equipment } from './types';
import { generateProgramme } from './generate';
import { assessment } from './testFixtures';

describe('ladderNeighbours (D-28)', () => {
  const pull = getProgression('pull_bar');
  const negatives = stepIndexOf(pull, 'negative_pullup');

  it('names the rungs just below and above', () => {
    expect(ladderNeighbours(pull, negatives, ['pullup_bar', 'bands'])).toEqual({
      easier: 'Tractions scapulaires',
      harder: 'Tractions assistées élastique',
    });
  });

  it('skips rungs needing equipment the user lacks', () => {
    expect(ladderNeighbours(pull, negatives, ['pullup_bar']).harder).toBe('Tractions supination');
  });

  it('has no easier rung at the bottom and no harder rung at the top', () => {
    expect(ladderNeighbours(pull, 0, ['pullup_bar']).easier).toBeUndefined();
    expect(ladderNeighbours(pull, pull.steps.length - 1, ['pullup_bar']).harder).toBeUndefined();
  });
});

describe('howTo', () => {
  it('returns nothing for an unknown id', () => {
    expect(howTo('no_such_exercise')).toBeUndefined();
  });
});

describe('exerciseGuide (D-28)', () => {
  it('shows the sheet of the current rung, with its neighbours', () => {
    const result = generateProgramme(assessment());
    if (result.status !== 'ok') throw new Error('programme expected');
    const programme = result.programme;
    const push = getProgression('push');
    programme.states['push'] = { ...programme.states['push']!, stepIndex: stepIndexOf(push, 'pushup') };

    const guide = exerciseGuide(programme, 'push');
    expect(guide?.name).toBe('Pompes');
    expect(guide?.howTo).toBe(howTo('pushup'));
    expect(guide?.easier).toBe('Pompes sur les genoux');
    expect(guide?.harder).toBe('Pompes diamant');
  });

  it('returns null for an exercise outside the programme', () => {
    const result = generateProgramme(assessment());
    if (result.status !== 'ok') throw new Error('programme expected');
    expect(exerciseGuide(result.programme, 'no_such_exercise')).toBeNull();
  });
});

describe('ladderRungs (D-62)', () => {
  const programme = (equipment: Equipment[]) => {
    const result = generateProgramme(assessment({ equipment, ...(equipment.includes('dumbbells') ? { maxDumbbellKg: 10 } : {}), tests: [{ progressionId: 'pull_bar', stepId: 'negative_pullup', max: 5 }] }));
    if (result.status !== 'ok') throw new Error('expected a programme');
    return result.programme;
  };

  it('lists the whole ladder in order, around the current rung', () => {
    const p = programme(['pullup_bar']);
    const state = p.states.pull_bar!;
    const at = state.kind === 'ladder' ? state.stepIndex : -1;
    const rungs = ladderRungs(p, 'pull_bar');
    expect(rungs.map((r) => r.stepId)).toEqual(getProgression('pull_bar').steps.map((s) => s.id));
    expect(at).toBeGreaterThan(0);
    rungs.forEach((r, i) => expect(r.position).toBe(i < at ? 'passed' : i === at ? 'current' : 'ahead'));
  });

  it('keeps a rung without its equipment, and says what is missing', () => {
    const band = (equipment: Equipment[]) => ladderRungs(programme(equipment), 'pull_bar').find((r) => r.stepId === 'band_pullup')!;
    expect(band(['pullup_bar']).missing).toEqual(['bands']);
    expect(band(['pullup_bar', 'bands']).missing).toEqual([]);
  });

  it('gives each rung its own sheet, the current one being the exercise sheet', () => {
    const p = programme(['pullup_bar']);
    const rungs = ladderRungs(p, 'pull_bar');
    for (const r of rungs) expect(r.guide?.name).toBe(r.name);
    expect(rungs.find((r) => r.position === 'current')!.guide).toEqual(exerciseGuide(p, 'pull_bar'));
  });

  it('is empty for a dumbbell exercise and an unknown one', () => {
    const p = programme(['dumbbells']);
    expect(ladderRungs(p, 'floor_press')).toEqual([]);
    expect(ladderRungs(p, 'no_such_exercise')).toEqual([]);
  });
});
