// Application state: the stored document, made reactive, saved after every change.
// Screens call these methods; they never touch storage or the engine's internals.

import {
  changeEquipment,
  generateProgramme,
  nextTemplateId,
  prescribeExercises,
  removeFromDay,
  syncProgramme,
  type Assessment,
  type Equipment,
  type GenerationResult,
} from './engine';
import { finishSession } from './session/finish';
import { abandonRemaining, logSet, skipRest, startSession } from './session/flow';
import type { SessionRecord } from './session/types';
import { exportJson, load, save, type KeyValueStore, type StoredData, type ThemePreference } from './storage/storage';

/** Today's session as chosen on the home screen (D-31). */
export interface DayChoice {
  templateId: string;
  /** Template's exercises with today's replacements, same positions. */
  exercises?: readonly string[];
  /** Positions left out today. */
  removed?: readonly number[];
}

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
    this.#syncProgramme();
  }

  /**
   * Programmes made by an earlier engine get the current templates and states for new
   * exercises (D-18), with no change to the stored shape. Never during a session: the
   * session queue is indexed on the templates it started with.
   */
  #syncProgramme(): void {
    const { programme, activeSession } = this.data;
    if (!programme || activeSession) return;
    const synced = syncProgramme(programme);
    if (JSON.stringify(synced) === JSON.stringify(programme)) return;
    this.data.programme = synced;
    this.#persist();
  }

  #persist(): void {
    save(this.#store, $state.snapshot(this.data) as StoredData);
  }

  dismissInstallGuide(): void {
    this.data.settings.installGuideDismissed = true;
    this.#persist();
  }

  /** Sombre · Clair · Auto (D-14). Applied to the page by App.svelte. */
  setTheme(theme: ThemePreference): void {
    this.data.settings.theme = theme;
    this.#persist();
  }

  /** Text of an export file made on `today`; the file already carries that date as the last export (D-22). */
  exportText(today: string): string {
    const snapshot = $state.snapshot(this.data) as StoredData;
    return exportJson({ ...snapshot, settings: { ...snapshot.settings, lastExportAt: today } });
  }

  /** Called once the file was actually handed over (shared or downloaded), not when cancelled. */
  markExported(today: string): void {
    this.data.settings.lastExportAt = today;
    this.#persist();
  }

  /** Replaces everything on this phone with an imported file (already checked by importJson). */
  importData(data: StoredData): void {
    this.data = data;
    this.lastSummary = null;
    this.#persist();
    this.#syncProgramme();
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

  /**
   * New equipment without a new bilan (D-29). Progress is kept (see changeEquipment).
   * Refused during a session: its queue is indexed on the templates it started with.
   */
  changeEquipment(equipment: Equipment[], maxDumbbellKg?: number): void {
    const { programme, activeSession } = this.data;
    if (!programme) throw new Error('No programme');
    if (activeSession) throw new Error('Equipment cannot change during a session');
    this.data.programme = changeEquipment(programme, equipment, maxDumbbellKg);
    this.#persist();
  }

  /** Back to the bilan. History is kept. */
  restartAssessment(): void {
    this.data.programme = null;
    this.data.activeSession = null;
    this.#persist();
  }

  /** Template proposed for the next session: the one after the last done (D-31). */
  nextTemplateId(): string {
    const programme = this.data.programme;
    if (!programme) throw new Error('No programme');
    return nextTemplateId(programme, this.data.history.at(-1)?.templateId);
  }

  /**
   * Starts a session. Without `choice`: the proposed template, as is. With it (D-31): the
   * template chosen, today's list (replacements at the template's positions) and the positions
   * removed for today. Today's list is stored only when it differs from the template (D-32).
   */
  startSession(today: string, choice?: DayChoice): void {
    const programme = this.data.programme;
    if (!programme) throw new Error('No programme');
    const templateId = choice?.templateId ?? this.nextTemplateId();
    const template = programme.templates.find((t) => t.id === templateId);
    if (!template) throw new Error(`Unknown template: ${templateId}`);
    const exercises = choice?.exercises ?? template.exercises;
    if (exercises.length !== template.exercises.length) throw new Error("Today's list must keep the template's positions");
    const edited = exercises.some((id, i) => id !== template.exercises[i]);
    const prescriptions = removeFromDay(programme, prescribeExercises(programme, exercises), choice?.removed ?? []);
    const session = startSession(today, templateId, prescriptions, edited ? exercises : undefined);
    if (session.queue.length === 0) throw new Error('A session needs at least one exercise');
    this.data.activeSession = session;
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

  /**
   * Stops before the last set but keeps the session open, so the cool-down screen still shows
   * before it is recorded. Remaining sets are not logged, as with endSessionEarly.
   */
  stopEarly(): void {
    if (!this.data.activeSession) return;
    this.data.activeSession = abandonRemaining(this.data.activeSession);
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
    // A session that started before an app update finishes on its own templates; catch up now.
    this.#syncProgramme();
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
