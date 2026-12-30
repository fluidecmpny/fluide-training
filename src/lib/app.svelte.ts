// Application state: the stored document, made reactive, saved after every change.
// Screens call these methods; they never touch storage or the engine's internals.

import {
  changeAccent,
  changeEquipment,
  changeRhythm,
  generateProgramme,
  keepSession,
  nextTemplateId,
  prescribeExercises,
  recordRhythm,
  removeFromDay,
  resetSession,
  syncProgramme,
  templateList,
  type Accent,
  type Assessment,
  type DatedSession,
  type Equipment,
  type GenerationResult,
  type RetestRecord,
  type SessionList,
  type SessionMinutes,
} from './engine';
import type { Programme } from './engine';
import { rehearse } from './rehearsal';
import { finishSession } from './session/finish';
import { abandonRemaining, logSet, skipRest, startSession } from './session/flow';
import { finishRetest, logMax, skipRemaining, startRetest } from './session/retest';
import type { SessionRecord } from './session/types';
import { exportJson, load, replaceWithImport, save, type KeyValueStore, type StoredData, type ThemePreference } from './storage/storage';

/** Today's session as chosen on the home screen (D-31, D-41). */
export interface DayChoice {
  templateId: string;
  /** Today's list once edited: replacements and additions included. */
  list?: SessionList;
  /** Positions of today's list left out today. */
  removed?: readonly number[];
}

export class AppState {
  data: StoredData = $state() as StoredData;
  /** Stored data was unreadable at launch (a copy was set aside). */
  recoveredFromCorruption = $state(false);
  /** Last finished session, shown on the summary screen until dismissed. */
  lastSummary: SessionRecord | null = $state(null);
  /** Last finished re-test, shown on its results screen until dismissed. */
  lastRetest: RetestRecord | null = $state(null);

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
   * session queue is indexed on the templates it started with. Nor during a re-test, whose
   * tests are tied to the rungs it started with.
   */
  #syncProgramme(): void {
    const { programme, activeSession, activeRetest } = this.data;
    if (!programme || activeSession || activeRetest) return;
    const synced = syncProgramme(programme);
    if (JSON.stringify(synced) === JSON.stringify(programme)) return;
    this.data.programme = synced;
    this.#persist();
  }

  /** Sessions and re-tests by date: a re-test counts as a session for the week and the calendar (D-46). */
  get trainingDays(): DatedSession[] {
    return [...this.data.history, ...this.data.retests];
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

  /**
   * Replaces everything on this phone with an imported file (D-69): tried out in memory, then the
   * current data is copied, then the file is saved, and only then shown. Throws, with nothing
   * replaced, if the file would stop the app or if the storage is full.
   */
  importData(data: StoredData): void {
    rehearse(data);
    replaceWithImport(this.#store, this.data, data);
    this.data = data;
    this.lastSummary = null;
    this.lastRetest = null;
    this.#syncProgramme();
  }

  completeAssessment(assessment: Assessment): GenerationResult {
    const result = generateProgramme(assessment);
    if (result.status === 'ok') {
      this.data.assessment = assessment;
      this.data.programme = result.programme;
      this.data.rhythm = recordRhythm($state.snapshot(this.data.rhythm), assessment.date, assessment.sessionsPerWeek);
      this.data.activeSession = null;
      this.data.activeRetest = null;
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
    if (activeSession || this.data.activeRetest) throw new Error('Equipment cannot change during a session');
    this.data.programme = changeEquipment(programme, equipment, maxDumbbellKg);
    this.#persist();
  }

  /**
   * New weekly rhythm and duration without a new bilan (D-47), from `today`. Progress is kept (see
   * changeRhythm). Refused during a session, like any change of the templates.
   */
  changeRhythm(sessionsPerWeek: number, sessionMinutes: SessionMinutes, today: string): void {
    const { programme, activeSession } = this.data;
    if (!programme) throw new Error('No programme');
    if (activeSession || this.data.activeRetest) throw new Error('Rhythm cannot change during a session');
    this.data.programme = changeRhythm($state.snapshot(programme) as Programme, sessionsPerWeek, sessionMinutes);
    this.data.rhythm = recordRhythm($state.snapshot(this.data.rhythm), today, sessionsPerWeek);
    this.#persist();
  }

  /** New accent without a new bilan (D-56); undefined = balanced. Refused during a session. */
  changeAccent(accent: Accent | undefined): void {
    const { programme, activeSession } = this.data;
    if (!programme) throw new Error('No programme');
    if (activeSession || this.data.activeRetest) throw new Error('Accent cannot change during a session');
    this.data.programme = changeAccent($state.snapshot(programme) as Programme, accent);
    this.#persist();
  }

  /**
   * Keeps a composed session for the next times (D-41). Refused during a session, like any
   * change of the templates.
   */
  keepSession(templateId: string, list: SessionList): void {
    const { programme, activeSession } = this.data;
    if (!programme) throw new Error('No programme');
    if (activeSession || this.data.activeRetest) throw new Error('Sessions cannot change during a session');
    this.data.programme = keepSession($state.snapshot(programme) as Programme, templateId, list);
    this.#persist();
  }

  /** Back to the session proposed by the engine (D-41). */
  resetSession(templateId: string): void {
    const { programme, activeSession } = this.data;
    if (!programme) throw new Error('No programme');
    if (activeSession || this.data.activeRetest) throw new Error('Sessions cannot change during a session');
    this.data.programme = resetSession($state.snapshot(programme) as Programme, templateId);
    this.#persist();
  }

  /** Back to the bilan. History and past re-tests are kept; composed sessions are not (D-41). */
  restartAssessment(): void {
    this.data.programme = null;
    this.data.activeSession = null;
    this.data.activeRetest = null;
    this.#persist();
  }

  /** Template proposed for the next session: the one after the last done (D-31). */
  nextTemplateId(): string {
    const programme = this.data.programme;
    if (!programme) throw new Error('No programme');
    return nextTemplateId(programme, this.data.history.at(-1)?.templateId);
  }

  /**
   * Starts a session. Without `choice`: the proposed template, as is. With it (D-31, D-41): the
   * template chosen, today's list and the positions removed for today. Today's list is stored
   * only when it differs from the template (D-32).
   */
  startSession(today: string, choice?: DayChoice): void {
    const programme = this.data.programme;
    if (!programme) throw new Error('No programme');
    if (this.data.activeRetest) throw new Error('A re-test is in progress');
    const templateId = choice?.templateId ?? this.nextTemplateId();
    const own = templateList(programme, templateId);
    const list = choice?.list ?? own;
    // Results are credited by exercise: twice the same one would progress twice.
    if (new Set(list.exercises).size !== list.exercises.length) throw new Error('An exercise appears twice');
    const edited = list.mainCount !== own.mainCount || list.exercises.join() !== own.exercises.join();
    const prescriptions = removeFromDay(programme, prescribeExercises(programme, list.exercises, list.mainCount), choice?.removed ?? []);
    const session = startSession(today, templateId, prescriptions, edited ? list : undefined);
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

  // --- Re-test (D-45) -------------------------------------------------------

  startRetest(today: string): void {
    const { programme, activeSession, activeRetest } = this.data;
    if (!programme) throw new Error('No programme');
    if (activeSession || activeRetest) throw new Error('A session or a re-test is in progress');
    this.data.activeRetest = startRetest($state.snapshot(programme) as Programme, today);
    this.#persist();
  }

  /** The max of the current test, or null to skip it. */
  logMax(max: number | null, nowMs: number): void {
    if (!this.data.activeRetest) return;
    this.data.activeRetest = logMax(this.data.activeRetest, max, nowMs);
    this.#persist();
  }

  skipRetestRest(): void {
    if (!this.data.activeRetest) return;
    this.data.activeRetest.restEndsAt = null;
    this.#persist();
  }

  /** Skips the tests left, but stays open until the results are saved. */
  stopRetestEarly(): void {
    if (!this.data.activeRetest) return;
    this.data.activeRetest = skipRemaining(this.data.activeRetest);
    this.#persist();
  }

  finishRetest(): void {
    const { programme, activeRetest } = this.data;
    if (!programme || !activeRetest) return;
    const outcome = finishRetest($state.snapshot(programme) as Programme, $state.snapshot(activeRetest));
    this.data.programme = outcome.programme;
    if (outcome.record.results.length > 0) {
      this.data.retests.push(outcome.record);
      this.lastRetest = outcome.record;
    }
    this.data.activeRetest = null;
    this.#persist();
    this.#syncProgramme();
  }

  /** Throws the re-test away: nothing is recorded, the programme does not move. */
  discardRetest(): void {
    this.data.activeRetest = null;
    this.#persist();
    this.#syncProgramme();
  }

  dismissRetest(): void {
    this.lastRetest = null;
  }
}
