// Closing a session: feeds every exercise result to the engine and builds the history record.

import { applyResult } from '../engine';
import { sessionPrescriptions } from './flow';
import type { Programme } from '../engine/types';
import type { ActiveSession, SessionRecord } from './types';

export interface FinishOutcome {
  programme: Programme;
  record: SessionRecord;
}

/**
 * Exercises with no logged set at all (session ended before them) are left out:
 * the engine is not told about them, so they do not count as a miss.
 * Partially done exercises are applied: fewer sets than prescribed = a miss.
 */
export function finishSession(programme: Programme, session: ActiveSession): FinishOutcome {
  // Prescriptions are read from the programme as it was during the session.
  const prescriptions = sessionPrescriptions(programme, session);
  let updated = programme;
  const exercises: SessionRecord['exercises'] = [];

  prescriptions.forEach((rx, i) => {
    const values = session.values[i] ?? [];
    if (values.length === 0) return;
    const outcome = applyResult(updated, rx.exerciseId, values, rx.sets);
    updated = outcome.programme;
    exercises.push({
      exerciseId: rx.exerciseId,
      name: rx.name,
      metric: rx.metric,
      target: rx.target,
      ...(rx.loadKg !== undefined ? { loadKg: rx.loadKg } : {}),
      values,
      event: outcome.event,
    });
  });

  return { programme: updated, record: { date: session.date, templateId: session.templateId, exercises } };
}
