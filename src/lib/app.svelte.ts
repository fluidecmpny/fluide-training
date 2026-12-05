// Application state: the stored document, made reactive, saved after every change.
// Screens call these methods; they never touch storage or the engine's internals.

import { GOAL_PARAMS, generateProgramme, prescribe, type Assessment, type GenerationResult } from './engine';
import { finishSession } from './session/finish';
import { abandonRemaining, logSet, skipRest, startSession } from './session/flow';
import type { SessionRecord } from './session/types';
import { load, save, type KeyValueStore, type StoredData } from './storage/storage';

export class AppState {
  data: StoredData = $state() as StoredData;
  /** Stored data was unreadable at launch (a copy was set aside). */
  recoveredFromCorruption = $state(false);
  /** Last finished session, shown on the summary screen until dismissed. */
  lastSummary: SessionRecord | null = $state(null);

  readonly #store: KeyValueStore;

  constructor(store: KeyValueStore) {
    this.#store = store;
    const result = load(store);
    this.data = result.data;
    this.recoveredFromCorruption = result.recoveredFromCorruption;
  }

  #persist(): void {
    save(this.#store, $state.snapshot(this.data) as StoredData);
  }

  dismissInstallGuide(): void {
    this.data.settings.installGuideDismissed = true;
    this.#persist();
  }

  completeAssessment(assessment: Assessment): GenerationResult {
    const result = generateProgramme(assessment);
    if (result.status === 'ok') {
      this.data.assessment = assessment;
      this.data.programme = result.programme;
      this.data.activeSession = null;
      this.#persist();
    }
    return result;
  }

  /** Back to the bilan. History is kept. */
  restartAssessment(): void {
    this.data.programme = null;
    this.data.activeSession = null;
    this.#persist();
  }

  startSession(today: string): void {
    const programme = this.data.programme;
    if (!programme) throw new Error('No programme');
    // v1: a single template; the week plan alternates once A/B templates exist.
    const templateId = programme.weekPlan[this.data.history.length % programme.weekPlan.length] ?? 'A';
    this.data.activeSession = startSession(today, templateId, prescribe(programme, templateId), GOAL_PARAMS[programme.goal]);
    this.#persist();
  }

  logSet(value: number, nowMs: number): void {
    if (!this.data.activeSession) return;
    this.data.activeSession = logSet(this.data.activeSession, value, nowMs);
    this.#persist();
  }

  skipRest(): void {
    if (!this.data.activeSession) return;
    this.data.activeSession = skipRest(this.data.activeSession);
    this.#persist();
  }

  /** Ends the session now, keeping what was done. */
  endSessionEarly(): void {
    if (!this.data.activeSession) return;
    this.data.activeSession = abandonRemaining(this.data.activeSession);
    this.finishSession();
  }

  finishSession(): void {
    const { programme, activeSession } = this.data;
    if (!programme || !activeSession) return;
    const outcome = finishSession(programme, activeSession);
    this.data.programme = outcome.programme;
    if (outcome.record.exercises.length > 0) this.data.history.push(outcome.record);
    this.data.activeSession = null;
    this.lastSummary = outcome.record;
    this.#persist();
  }

  /** Throws the session away: nothing is recorded, nothing progresses. */
  discardSession(): void {
    this.data.activeSession = null;
    this.#persist();
  }

  dismissSummary(): void {
    this.lastSummary = null;
  }
}
