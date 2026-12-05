import { describe, expect, it } from 'vitest';
import { generateProgramme, prescribe } from '../engine';
import { GOAL_PARAMS } from '../engine/rules';
import { assessment } from '../engine/testFixtures';
import type { Programme } from '../engine/types';
import { finishSession } from './finish';
import { abandonRemaining, logSet, startSession } from './flow';

function programme(): Programme {
  const r = generateProgramme(assessment());
  if (r.status !== 'ok') throw new Error('expected a programme');
  return r.programme;
}

describe('finishSession', () => {
  it('applies every exercise result and records the session', () => {
    const p = programme();
    const rxs = prescribe(p, 'A');
    let s = startSession('2026-12-05', 'A', rxs, GOAL_PARAMS[p.goal]);
    // Hit every target exactly.
    for (const slot of s.queue) s = logSet(s, rxs[slot.exerciseIndex]!.target, 0);

    const { programme: after, record } = finishSession(p, s);
    expect(record.exercises).toHaveLength(rxs.length);
    expect(record.exercises.every((e) => e.event === 'target_up')).toBe(true);
    expect(after.states['push']!.target).toBe(p.states['push']!.target + 1);
  });

  it('leaves out exercises never started, and counts a partial one as a miss', () => {
    const p = programme();
    const rxs = prescribe(p, 'A');
    let s = startSession('2026-12-05', 'A', rxs, GOAL_PARAMS[p.goal]);
    s = abandonRemaining(logSet(s, 20, 0)); // one set of the first exercise only

    const { programme: after, record } = finishSession(p, s);
    expect(record.exercises).toHaveLength(1);
    expect(record.exercises[0]!.event).toBe('hold');
    expect(after.states['legs']).toEqual(p.states['legs']);
  });
});
