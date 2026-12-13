import { describe, expect, it } from 'vitest';
import { getProgression, stepIndexOf } from './catalogQueries';
import { defaultLadderState, placeFromTest, startingLoadKg } from './placement';
import type { Equipment, Goal, TestResult } from './types';

const idx = (progressionId: string, stepId: string) => stepIndexOf(getProgression(progressionId), stepId);

function place(test: TestResult, goal: Goal = 'hypertrophy', equipment: Equipment[] = [], conservative = false) {
  return placeFromTest(test, { goal, equipment, conservative });
}

describe('placeFromTest', () => {
  it('stays on the tested rung and targets 70% of the max, clamped to the range', () => {
    // hypertrophy: 8-12 reps. 70% of 10 = 7 → clamped up to 8.
    const s = place({ progressionId: 'push', stepId: 'pushup', max: 10 });
    expect(s.stepIndex).toBe(idx('push', 'pushup'));
    expect(s.target).toBe(8);
  });

  it('rounds 70% of the max inside the range', () => {
    // strength: 4-8 reps. 70% of 9 = 6.3 → 6.
    const s = place({ progressionId: 'push', stepId: 'pushup', max: 9 }, 'strength');
    expect(s.target).toBe(6);
  });

  it('goes one rung down when the max is below the range bottom', () => {
    const s = place({ progressionId: 'push', stepId: 'pushup', max: 3 });
    expect(s.stepIndex).toBe(idx('push', 'knee_pushup'));
    expect(s.target).toBe(8);
  });

  it('goes one rung up when the max reaches twice the range top', () => {
    // hypertrophy top = 12 → 24 reps moves up.
    const s = place({ progressionId: 'push', stepId: 'pushup', max: 24 });
    expect(s.stepIndex).toBe(idx('push', 'diamond_pushup'));
    expect(s.target).toBe(8);
  });

  it('stays on the top rung with a top target when the max is huge', () => {
    const s = place({ progressionId: 'push', stepId: 'pseudo_planche_pushup', max: 40 });
    expect(s.stepIndex).toBe(idx('push', 'pseudo_planche_pushup'));
    expect(s.target).toBe(12);
  });

  it('keeps the bottom rung with target = max when nothing is easier', () => {
    const s = place({ progressionId: 'push', stepId: 'wall_pushup', max: 3 });
    expect(s.stepIndex).toBe(0);
    expect(s.target).toBe(3);
  });

  it('skips rungs needing missing equipment when stepping down', () => {
    // chin-up below strength range, no bands → skip band pull-up, land on negatives.
    const s = place({ progressionId: 'pull_bar', stepId: 'chinup', max: 2 }, 'strength', ['pullup_bar']);
    expect(s.stepIndex).toBe(idx('pull_bar', 'negative_pullup'));
  });

  it('uses the band rung when bands are owned', () => {
    const s = place({ progressionId: 'pull_bar', stepId: 'chinup', max: 2 }, 'strength', ['pullup_bar', 'bands']);
    expect(s.stepIndex).toBe(idx('pull_bar', 'band_pullup'));
  });

  it('rejects a test on a rung the user cannot do', () => {
    expect(() => place({ progressionId: 'pull_bar', stepId: 'band_pullup', max: 8 }, 'strength', ['pullup_bar'])).toThrow();
  });

  it('works with holds in seconds', () => {
    // hypertrophy holds: 20-40 s. 60 s plank < 80 s → stay; 70% = 42 → 40.
    const s = place({ progressionId: 'core', stepId: 'plank', max: 60 });
    expect(s.stepIndex).toBe(idx('core', 'plank'));
    expect(s.target).toBe(40);
  });

  it('switches to the new rung metric when stepping across metrics', () => {
    // 3 scapular pull-ups, strength (4-8) → down to dead hang, in seconds (10-20).
    const s = place({ progressionId: 'pull_bar', stepId: 'scapular_pullup', max: 3 }, 'strength', ['pullup_bar']);
    expect(s.stepIndex).toBe(idx('pull_bar', 'dead_hang'));
    expect(s.target).toBe(10);
  });

  it('goes one more rung down and to the range bottom in conservative mode', () => {
    const s = place({ progressionId: 'push', stepId: 'pushup', max: 12 }, 'hypertrophy', [], true);
    expect(s.stepIndex).toBe(idx('push', 'knee_pushup'));
    expect(s.target).toBe(8);
  });

  it('uses fixed skill ranges for figures whatever the goal', () => {
    // skill holds: 10-30 s. 20 s → 14.
    const s = place({ progressionId: 'handstand', stepId: 'chest_to_wall_handstand', max: 20 }, 'endurance');
    expect(s.target).toBe(14);
  });
});

describe('defaultLadderState', () => {
  it('starts on the first doable rung at the range bottom', () => {
    const s = defaultLadderState('pull_row', 'strength', []);
    expect(s.stepIndex).toBe(0);
    expect(s.target).toBe(4);
  });
});

describe('startingLoadKg', () => {
  it('takes 40% of the heaviest dumbbell, rounded down to the kilo (D-19)', () => {
    expect(startingLoadKg(20)).toBe(8);
    expect(startingLoadKg(12)).toBe(4);
    expect(startingLoadKg(15)).toBe(6);
  });

  it('never goes below 1 kg, nor above what is owned', () => {
    expect(startingLoadKg(2)).toBe(1);
    expect(startingLoadKg(0.5)).toBe(0.5);
  });
});
