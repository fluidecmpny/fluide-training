import { describe, expect, it } from 'vitest';
import { secondaryGoalsFor } from './rules';

describe('secondaryGoalsFor', () => {
  it('does not offer the closing circuit under Force (D-38)', () => {
    expect(secondaryGoalsFor('strength')).toEqual(['skills']);
  });

  it('offers both second goals to the other straight-set goals', () => {
    expect(secondaryGoalsFor('hypertrophy')).toEqual(['skills', 'toning']);
    expect(secondaryGoalsFor('endurance')).toEqual(['skills', 'toning']);
  });

  it('never offers the main goal as second goal', () => {
    expect(secondaryGoalsFor('skills')).toEqual(['toning']);
    expect(secondaryGoalsFor('toning')).toEqual(['skills']);
  });
});
