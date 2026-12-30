// Dry run of an imported document (D-69): everything the app does with the data at launch and on
// its screens is done once in memory, before anything on the phone is replaced. A file that would
// stop the app throws here instead. Not a field-by-field validation: it follows the real code, so
// it does not have to be kept up to date with every schema version.
// What it could still miss is caught by the rescue screen (screens/Rescue.svelte).

import {
  estimatedDayMinutes,
  exerciseGuide,
  exerciseOverview,
  exerciseRecords,
  GOAL_PARAMS,
  goalsLabel,
  heldWeeksStreak,
  hiddenExercises,
  isRetestDue,
  lastPerformance,
  maxTests,
  newRecords,
  nextTemplateId,
  prescribeExercises,
  programmeExercises,
  progressSeries,
  retestTests,
  syncProgramme,
  templateList,
  weekStart,
  type Programme,
} from './engine';
import { finishSession } from './session/finish';
import { currentSlot, sessionPrescriptions } from './session/flow';
import { finishRetest } from './session/retest';
import type { StoredData } from './storage/storage';

function check(condition: boolean, what: string): void {
  if (!condition) throw new Error(`Unusable data: ${what}`);
}
/** A real calendar date: weekStart throws on a wrong format or an impossible month. */
function checkDate(date: string): void {
  weekStart(date);
}
const isAmount = (value: unknown): boolean => typeof value === 'number' && Number.isFinite(value) && value >= 0;
/** Missing numbers do not throw, they spread as NaN: looked for wherever a dose is shown. */
const isMetric = (value: unknown): boolean => value === 'reps' || value === 'seconds';

function rehearseProgramme(programme: Programme, data: StoredData): void {
  checkDate(programme.createdAt);
  checkDate(programme.lastAssessedAt);
  check(GOAL_PARAMS[programme.goal] !== undefined, 'goal');
  check(isAmount(programme.sessionsPerWeek) && programme.sessionsPerWeek >= 1, 'sessions per week');
  check(isAmount(programme.sessionMinutes), 'session minutes');
  goalsLabel(programme);
  for (const state of Object.values(programme.states)) {
    check(isAmount(state.target) && isAmount(state.misses), `state of ${state.exerciseId}`);
    check(state.kind === 'ladder' || isAmount(state.loadKg), `load of ${state.exerciseId}`);
  }

  check(programme.templates.length > 0, 'no session');
  nextTemplateId(programme, data.history.at(-1)?.templateId);
  isRetestDue(programme, programme.lastAssessedAt);
  retestTests(programme);
  for (const template of programme.templates) {
    const list = templateList(programme, template.id);
    const prescriptions = prescribeExercises(programme, list.exercises, list.mainCount);
    check(prescriptions.length > 0, `empty session ${template.id}`);
    check(prescriptions.every((rx) => isAmount(rx.sets) && isAmount(rx.target) && isAmount(rx.restSeconds)), `doses of ${template.id}`);
    check(isAmount(estimatedDayMinutes(programme, prescriptions)), `duration of ${template.id}`);
    hiddenExercises(programme, template.id);
  }
  for (const id of programmeExercises(programme)) {
    exerciseOverview(programme, data.history, id);
    exerciseGuide(programme, id);
    exerciseRecords(data.history, id);
    progressSeries(data.history, id);
    lastPerformance(data.history, id);
    maxTests(data.assessment, data.retests, id);
  }
}

/** Throws if the app could not run on `data`. Changes nothing. */
export function rehearse(data: StoredData): void {
  for (const session of data.history) {
    checkDate(session.date);
    for (const e of session.exercises) {
      check(typeof e.exerciseId === 'string' && typeof e.name === 'string' && isMetric(e.metric), 'exercise in the history');
      check(e.values.every(isAmount), `sets of ${e.name}`);
      check(typeof e.event === 'string', `outcome of ${e.name}`);
    }
  }
  for (const retest of data.retests) {
    checkDate(retest.date);
    for (const r of retest.results) {
      check(typeof r.name === 'string' && isMetric(r.metric) && isAmount(r.max), 'test result');
      check(isAmount(r.before.target) && isAmount(r.after.target), `levels of ${r.name}`);
    }
  }
  for (const change of data.rhythm) {
    checkDate(change.from);
    check(isAmount(change.sessionsPerWeek), 'weekly goal');
  }
  heldWeeksStreak([...data.history, ...data.retests], data.history.at(-1)?.date ?? '2026-01-01', data.rhythm);
  const lastSession = data.history.at(-1);
  if (lastSession) newRecords(data.history.slice(0, -1), lastSession);

  if (data.assessment) {
    checkDate(data.assessment.date);
    check(typeof data.assessment.screening.jointPainOrInjury === 'boolean', 'health answers');
    check(Array.isArray(data.assessment.tests), 'tests');
  }

  const { programme, activeSession, activeRetest } = data;
  // Without a programme, the session screen would stay empty, with no way out.
  check(programme !== null || (activeSession === null && activeRetest === null), 'session without a programme');
  if (!programme) return;
  // The engine would quietly rebuild missing levels from scratch: the app would run, the progress would be gone.
  check(Object.keys(programme.states).length > 0, 'no level');
  // Same order as at launch: a programme with a session in progress is only brought up to date after it.
  if (activeSession) {
    checkDate(activeSession.date);
    check(isAmount(activeSession.cursor), 'position in the session');
    const prescriptions = sessionPrescriptions(programme, activeSession);
    check(activeSession.values.length === prescriptions.length, 'sets of the session');
    check(activeSession.queue.every((slot) => prescriptions[slot.exerciseIndex] !== undefined), 'order of the session');
    currentSlot(activeSession);
    rehearseProgramme(syncProgramme(finishSession(programme, activeSession).programme), data);
  } else if (activeRetest) {
    checkDate(activeRetest.date);
    check(activeRetest.tests.length > 0 && Array.isArray(activeRetest.results), 'tests in progress');
    rehearseProgramme(syncProgramme(finishRetest(programme, activeRetest).programme), data);
  } else {
    rehearseProgramme(syncProgramme(programme), data);
  }
}
