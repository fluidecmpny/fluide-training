// Session flow: the order in which sets are performed, and the rests between them.
// Pure functions (time is passed in) so that the logic is testable without a DOM.

import { prescribe, prescribeExercises } from '../engine/generate';
import { MAIN_EXERCISES, sessionOrder } from '../engine/layout';
import type { Prescription, Programme, SessionList } from '../engine/types';
import type { ActiveSession, SetSlot } from './types';

/** Order of the sets: the engine's order (supersets alternated, circuit by rounds, D-25), so that the duration estimate matches. */
export function buildQueue(prescriptions: readonly Prescription[]): SetSlot[] {
  return sessionOrder(prescriptions, 'straight');
}

/**
 * `prescriptions` are today's: removed exercises (D-31) come with 0 sets and get no slot in the
 * queue. `list` = today's list once edited, stored so that a reload or the end
 * of the session reads the same exercises (D-32).
 */
export function startSession(
  date: string,
  templateId: string,
  prescriptions: readonly Prescription[],
  list?: SessionList,
): ActiveSession {
  return {
    date,
    templateId,
    cursor: 0,
    queue: buildQueue(prescriptions),
    values: prescriptions.map(() => []),
    restEndsAt: null,
    ...(list ? { exercises: [...list.exercises] } : {}),
    ...(list && list.mainCount !== MAIN_EXERCISES ? { mainCount: list.mainCount } : {}),
  };
}

/** Prescriptions of a session in progress, indexed like its `values`: today's list if edited, else the template's. */
export function sessionPrescriptions(programme: Programme, session: ActiveSession): Prescription[] {
  return session.exercises ? prescribeExercises(programme, session.exercises, session.mainCount) : prescribe(programme, session.templateId);
}

/** Nothing logged yet: the warm-up is shown (D-31). Derived, not stored: a reload shows it again. */
export function isBeforeStart(session: ActiveSession): boolean {
  return session.cursor === 0 && session.values.every((v) => v.length === 0);
}

/** Indices of the exercises alternated with this one today (superset), removed ones left out. */
export function partnersOf(session: ActiveSession, prescriptions: readonly Prescription[], index: number): number[] {
  const rx = prescriptions[index];
  if (!rx || rx.circuit) return [];
  const inQueue = new Set(session.queue.map((slot) => slot.exerciseIndex));
  return prescriptions.flatMap((other, j) => (j !== index && !other.circuit && other.group === rx.group && inQueue.has(j) ? [j] : []));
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
export function restRemaining(session: Pick<ActiveSession, 'restEndsAt'>, nowMs: number): number {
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
