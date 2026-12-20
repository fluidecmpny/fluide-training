import { describe, expect, it } from 'vitest';
import { getProgression, howTo, ladderNeighbours, stepIndexOf } from './catalogQueries';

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
