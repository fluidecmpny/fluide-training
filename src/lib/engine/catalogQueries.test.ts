import { describe, expect, it } from 'vitest';
import { exerciseGuide, getProgression, howTo, ladderNeighbours, stepIndexOf } from './catalogQueries';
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
