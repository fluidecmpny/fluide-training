// Session flow: the order in which sets are performed, and the rests between them.
// Pure functions (time is passed in) so that the logic is testable without a DOM.

import type { GoalParams } from '../engine/rules';
import type { Prescription } from '../engine/types';
import type { ActiveSession, SetSlot } from './types';

/**
 * - straight sets: every set of an exercise, then the next exercise.
 *   Rest after each set, none after the very last one.
 * - circuit: one set of each exercise per round. Short rest between exercises,
 *   round rest between rounds, none after the very last set.
 */
export function buildQueue(prescriptions: readonly Prescription[], params: GoalParams): SetSlot[] {
  const queue: SetSlot[] = [];
  if (params.format === 'circuit') {
    const rounds = Math.max(0, ...prescriptions.map((p) => p.sets));
    for (let round = 0; round < rounds; round++) {
      prescriptions.forEach((p, exerciseIndex) => {
        if (round >= p.sets) return;
        queue.push({ exerciseIndex, setIndex: round, restAfter: p.restSeconds });
      });
      const last = queue[queue.length - 1];
      if (last) last.restAfter = params.roundRestSeconds ?? last.restAfter;
    }
  } else {
    prescriptions.forEach((p, exerciseIndex) => {
      for (let setIndex = 0; setIndex < p.sets; setIndex++) {
        queue.push({ exerciseIndex, setIndex, restAfter: p.restSeconds });
      }
    });
  }
  const last = queue[queue.length - 1];
  if (last) last.restAfter = 0;
  return queue;
}

export function startSession(
  date: string,
  templateId: string,
  prescriptions: readonly Prescription[],
  params: GoalParams,
): ActiveSession {
  return {
    date,
    templateId,
    cursor: 0,
    queue: buildQueue(prescriptions, params),
    values: prescriptions.map(() => []),
    restEndsAt: null,
  };
}

export function currentSlot(session: ActiveSession): SetSlot | null {
  return session.queue[session.cursor] ?? null;
}

export function isFinished(session: ActiveSession): boolean {
  return session.cursor >= session.queue.length;
}

/** Records the current set and starts the rest that follows it. */
export function logSet(session: ActiveSession, value: number, nowMs: number): ActiveSession {
  const slot = currentSlot(session);
  if (!slot) throw new Error('Session already finished');
  if (!Number.isFinite(value) || value < 0) throw new Error('Set value must be finite and non-negative');
  const values = session.values.map((v, i) => (i === slot.exerciseIndex ? [...v, value] : v));
  return {
    ...session,
    values,
    cursor: session.cursor + 1,
    restEndsAt: slot.restAfter > 0 ? nowMs + slot.restAfter * 1000 : null,
  };
}

/** Whole seconds of rest left (0 when not resting). Based on timestamps, so it survives the app being suspended. */
export function restRemaining(session: ActiveSession, nowMs: number): number {
  if (session.restEndsAt === null) return 0;
  return Math.max(0, Math.ceil((session.restEndsAt - nowMs) / 1000));
}

export function skipRest(session: ActiveSession): ActiveSession {
  return { ...session, restEndsAt: null };
}

/** Ends the session early: remaining sets are simply not logged (counts as a miss for the engine). */
export function abandonRemaining(session: ActiveSession): ActiveSession {
  return { ...session, cursor: session.queue.length, restEndsAt: null };
}
