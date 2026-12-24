import { describe, expect, it } from 'vitest';
import { generateProgramme, prescribe, prescribeExercises, removeFromDay } from '../engine';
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
    let s = startSession('2026-12-05', 'A', rxs);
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
    let s = startSession('2026-12-05', 'A', rxs);
    s = abandonRemaining(logSet(s, 20, 0)); // one set of the first exercise only

    const { programme: after, record } = finishSession(p, s);
    expect(record.exercises).toHaveLength(1);
    expect(record.exercises[0]!.event).toBe('hold');
    expect(after.states['legs']).toEqual(p.states['legs']);
  });
});

describe('finishSession with today\'s edits (D-31, D-32)', () => {
  function withDumbbells(): Programme {
    const r = generateProgramme(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 20, sessionMinutes: 60 }));
    if (r.status !== 'ok') throw new Error('expected a programme');
    return r.programme;
  }

  it('credits a replaced exercise, not the template\'s one, even after a reload', () => {
    const p = withDumbbells();
    const template = p.templates[0]!.exercises;
    const position = template.indexOf('hinge');
    const day = template.map((id, i) => (i === position ? 'dumbbell_rdl' : id));
    const rxs = prescribeExercises(p, day);
    let s = startSession('2026-12-21', 'A', rxs, { exercises: day, mainCount: 3 });
    for (const slot of s.queue) s = logSet(s, rxs[slot.exerciseIndex]!.target, 0);
    // A reload goes through JSON: the stored session must carry today's list.
    s = JSON.parse(JSON.stringify(s)) as typeof s;

    const { programme: after, record } = finishSession(p, s);
    expect(record.exercises.map((e) => e.exerciseId)).toContain('dumbbell_rdl');
    expect(record.exercises.map((e) => e.exerciseId)).not.toContain('hinge');
    expect(after.states['hinge']).toEqual(p.states['hinge']);
    expect(after.states['dumbbell_rdl']!.target).toBeGreaterThan(p.states['dumbbell_rdl']!.target);
  });

  it('neither records nor judges a removed exercise', () => {
    const p = programme();
    const rxs = prescribe(p, 'A');
    const removed = rxs.findIndex((rx) => rx.exerciseId === 'legs');
    const day = removeFromDay(p, rxs, [removed]);
    let s = startSession('2026-12-21', 'A', day);
    for (const slot of s.queue) s = logSet(s, day[slot.exerciseIndex]!.target, 0);

    const { programme: after, record } = finishSession(p, s);
    expect(record.exercises.map((e) => e.exerciseId)).not.toContain('legs');
    expect(after.states['legs']).toEqual(p.states['legs']);
    expect(record.exercises.every((e) => e.event === 'target_up')).toBe(true);
  });
});
