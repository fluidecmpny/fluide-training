// The ONLY module touching persistent storage (CLAUDE.md, D-02).
// Data is one JSON document under one key, with a schema version and migrations.
// Changing the stored shape = new version + migration + test, and fluideadmin's approval.

import type { Assessment, Programme, RetestRecord, RhythmChange } from '../engine/types';
import type { ActiveRetest, ActiveSession, SessionRecord } from '../session/types';

export const STORAGE_KEY = 'fluide:data';
/** Where unreadable data is set aside instead of being overwritten. */
export const CORRUPTED_KEY = 'fluide:corrupted';
/** Where the stored text is copied, untouched, before it is migrated to a newer version (D-25). */
export const PRE_MIGRATION_KEY = 'fluide:pre-migration';
/** Where the data replaced by an import is copied, untouched (D-69). */
export const BEFORE_IMPORT_KEY = 'fluide:before-import';
export const CURRENT_VERSION = 11;

/** Sombre · Clair · Auto (D-14). Auto follows the phone's setting. */
export type ThemePreference = 'dark' | 'light' | 'auto';
const THEMES: readonly ThemePreference[] = ['dark', 'light', 'auto'];

export interface Settings {
  /** The user went past the install guide (installed, or chose to stay in the browser). */
  installGuideDismissed: boolean;
  /** Added in v2 (D-14, D-21). Dark by default (MANDAT). */
  theme: ThemePreference;
  /** Added in v3 (D-24): local date (YYYY-MM-DD) of the last export, null if never. */
  lastExportAt: string | null;
}

export interface StoredData {
  version: typeof CURRENT_VERSION;
  assessment: Assessment | null;
  programme: Programme | null;
  history: SessionRecord[];
  activeSession: ActiveSession | null;
  /** Added in v7 (D-46): finished re-tests, oldest first. Not sessions: the history stays as it is. */
  retests: RetestRecord[];
  /** Added in v7 (D-46): the re-test being done. Never at the same time as `activeSession`. */
  activeRetest: ActiveRetest | null;
  /** Added in v9 (D-47): weekly goals by date, oldest first. Outlives the programme, like the history. */
  rhythm: RhythmChange[];
  settings: Settings;
}

/** Minimal key-value interface, satisfied by `window.localStorage` and by test fakes. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function emptyData(): StoredData {
  return {
    version: CURRENT_VERSION,
    assessment: null,
    programme: null,
    history: [],
    activeSession: null,
    retests: [],
    activeRetest: null,
    rhythm: [],
    settings: { installGuideDismissed: false, theme: 'dark', lastExportAt: null },
  };
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Migrations, keyed by the version they upgrade FROM. */
const MIGRATIONS: Record<number, (data: Record<string, unknown>) => Record<string, unknown>> = {
  // v1 → v2 (D-14, D-21): settings gain the theme, dark by default.
  1: (data) => {
    const settings = isRecord(data.settings) ? data.settings : {};
    return { ...data, version: 2, settings: { ...settings, theme: 'dark' } };
  },
  // v2 → v3 (D-24): settings gain the date of the last export, never exported so far.
  2: (data) => {
    const settings = isRecord(data.settings) ? data.settings : {};
    return { ...data, version: 3, settings: { ...settings, lastExportAt: null } };
  },
  // v3 → v4 (D-25): assessment and programme may carry an optional `secondaryGoal`; absent = none.
  // Nothing to transform: only the version moves.
  3: (data) => ({ ...data, version: 4 }),
  // v4 → v5 (D-32): the active session may carry an optional `exercises`, today's list once
  // edited (D-31); absent = the template's. Nothing to transform: only the version moves.
  4: (data) => ({ ...data, version: 5 }),
  // v5 → v6 (D-42): the programme may carry `customSessions` (sessions kept by the user, D-41), a
  // template and the active session an optional `mainCount`; absent = three main exercises.
  // Nothing to transform: only the version moves.
  5: (data) => ({ ...data, version: 6 }),
  // v6 → v7 (D-46): re-tests get their own list, none so far.
  6: (data) => ({ ...data, version: 7, retests: [], activeRetest: null }),
  // v7 → v8 (D-49, D-39): exercises may be back_floor, triceps_bodyweight or shoulder_taps, unknown to
  // an older app. Nothing to transform: their states are created by syncProgramme.
  7: (data) => ({ ...data, version: 8 }),
  // v8 → v9 (D-47): weekly goals get dates. Past goals were never kept: the current one stands for
  // all of them, as before. New values too: 5 or 6 sessions, 75 min, templates H1, B1, H2, B2.
  8: (data) => {
    // After « Refaire le bilan », only the last assessment still knows the goal.
    const source = isRecord(data.programme) ? data.programme : isRecord(data.assessment) ? data.assessment : {};
    const from = source.createdAt ?? source.date;
    const { sessionsPerWeek } = source;
    const known = typeof from === 'string' && ISO_DATE.test(from) && typeof sessionsPerWeek === 'number';
    return { ...data, version: 9, rhythm: known ? [{ from, sessionsPerWeek }] : [] };
  },
  // v9 → v10 (D-57): assessment and programme may carry `ageBracket` and `accent`; absent = adult and
  // balanced, as before. Exercises may also be side_lunge, hip_side or calves (D-58, D-39).
  // Nothing to transform: an age never asked is not made up, and syncProgramme creates the states.
  9: (data) => ({ ...data, version: 10 }),
  // v10 → v11 (D-65, D-66): new exercises, unknown to an older app, and an optional `noMax` on a test
  // of the assessment (rung chosen without a max). Nothing to transform: syncProgramme creates the
  // states and moves whoever pulled with the Superman to what replaces it.
  10: (data) => ({ ...data, version: 11 }),
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Brings any stored version up to the current one, then checks the overall shape.
 * Throws on unknown or future versions and on malformed data.
 * Top-level shape only: an imported file is also tried out in memory (rehearsal.ts, D-69).
 */
export function migrate(raw: unknown): StoredData {
  if (!isRecord(raw) || typeof raw.version !== 'number' || !Number.isInteger(raw.version)) {
    throw new Error('Not a fluide.training data document');
  }
  if (raw.version > CURRENT_VERSION) {
    throw new Error(`Data comes from a newer version of the app (v${raw.version})`);
  }
  let data: Record<string, unknown> = raw;
  while ((data.version as number) < CURRENT_VERSION) {
    const step = MIGRATIONS[data.version as number];
    if (!step) throw new Error(`No migration from v${String(data.version)}`);
    data = step(data);
  }

  const base = emptyData();
  const settings = isRecord(data.settings) ? data.settings : {};
  if (!Array.isArray(data.history ?? [])) throw new Error('Malformed history');
  if (!Array.isArray(data.retests ?? [])) throw new Error('Malformed retests');
  if (!Array.isArray(data.rhythm ?? [])) throw new Error('Malformed rhythm');
  return {
    version: CURRENT_VERSION,
    assessment: (data.assessment as Assessment | null | undefined) ?? null,
    programme: (data.programme as Programme | null | undefined) ?? null,
    history: (data.history as SessionRecord[] | undefined) ?? [],
    activeSession: (data.activeSession as ActiveSession | null | undefined) ?? null,
    retests: (data.retests as RetestRecord[] | undefined) ?? [],
    activeRetest: (data.activeRetest as ActiveRetest | null | undefined) ?? null,
    rhythm: (data.rhythm as RhythmChange[] | undefined) ?? [],
    settings: {
      installGuideDismissed:
        typeof settings.installGuideDismissed === 'boolean' ? settings.installGuideDismissed : base.settings.installGuideDismissed,
      theme: THEMES.includes(settings.theme as ThemePreference) ? (settings.theme as ThemePreference) : base.settings.theme,
      lastExportAt:
        typeof settings.lastExportAt === 'string' && ISO_DATE.test(settings.lastExportAt) ? settings.lastExportAt : base.settings.lastExportAt,
    },
  };
}

export interface LoadResult {
  data: StoredData;
  /** Stored data could not be read; it was copied to CORRUPTED_KEY and NOT overwritten in place yet. */
  recoveredFromCorruption: boolean;
}

export function load(store: KeyValueStore): LoadResult {
  const text = store.getItem(STORAGE_KEY);
  if (text === null) return { data: emptyData(), recoveredFromCorruption: false };
  try {
    const parsed: unknown = JSON.parse(text);
    // Keep the data as it was before any migration, in case a migration turns out wrong (D-25).
    if (isRecord(parsed) && typeof parsed.version === 'number' && parsed.version < CURRENT_VERSION) store.setItem(PRE_MIGRATION_KEY, text);
    return { data: migrate(parsed), recoveredFromCorruption: false };
  } catch {
    // Never silently lose years of history: keep the unreadable text aside.
    store.setItem(CORRUPTED_KEY, text);
    return { data: emptyData(), recoveredFromCorruption: true };
  }
}

export function save(store: KeyValueStore, data: StoredData): void {
  store.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Replaces everything with an imported document (D-69). What was there is copied first, unless it
 * held neither a programme nor a session: an empty app must not erase an earlier copy. If a write
 * fails (storage full), it throws and the data in place has not moved.
 */
export function replaceWithImport(store: KeyValueStore, current: StoredData, imported: StoredData): void {
  const text = store.getItem(STORAGE_KEY);
  if (text !== null && (current.programme !== null || current.history.length > 0)) store.setItem(BEFORE_IMPORT_KEY, text);
  save(store, imported);
}

// --- Rescue screen (D-69): the app does not start, so everything here works on raw text ---

export interface RescueStatus {
  /** The stored text, as it is. Null if there is none. */
  raw: string | null;
  /** Data replaced by the last import is still there, and is not what is stored now. */
  canUndoImport: boolean;
}

export function rescueStatus(store: KeyValueStore): RescueStatus {
  const raw = store.getItem(STORAGE_KEY);
  const before = store.getItem(BEFORE_IMPORT_KEY);
  return { raw, canUndoImport: before !== null && before !== raw };
}

/** Keeps the text that stops the app aside, as `load` does with unreadable data. */
function setAside(store: KeyValueStore): void {
  const text = store.getItem(STORAGE_KEY);
  if (text !== null) store.setItem(CORRUPTED_KEY, text);
}

/** Puts back the data the last import replaced. */
export function undoImport(store: KeyValueStore): void {
  const before = store.getItem(BEFORE_IMPORT_KEY);
  if (before === null) throw new Error('No data from before an import');
  setAside(store);
  store.setItem(STORAGE_KEY, before);
}

/** Back to an empty app. */
export function startOver(store: KeyValueStore): void {
  setAside(store);
  save(store, emptyData());
}

export function exportJson(data: StoredData): string {
  return JSON.stringify(data, null, 2);
}

/** Parses an exported file. Throws with a readable message if it is not usable. */
export function importJson(text: string): StoredData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('File is not valid JSON');
  }
  return migrate(parsed);
}

/** Name of an export file made on `today` (YYYY-MM-DD). */
export function exportFileName(today: string): string {
  return `fluide-training-${today}.json`;
}

/** Name of a file made from the raw stored text, by the rescue screen. */
export function rawFileName(today: string): string {
  return `fluide-training-secours-${today}.json`;
}

/** Days without an export after which the home screen reminds the user (D-24, not sourced). */
export const EXPORT_REMINDER_DAYS = 14;

export interface BackupStatus {
  /** Whole days since the last export, null if never exported. */
  daysSinceExport: number | null;
  /** The home screen should show the export reminder. */
  reminderDue: boolean;
}

/**
 * Export reminder rule (D-22, D-24): due when sessions exist and nothing was ever exported,
 * or when the last export is EXPORT_REMINDER_DAYS old or more. Dates are local YYYY-MM-DD.
 */
export function backupStatus(data: Pick<StoredData, 'history' | 'settings'>, today: string): BackupStatus {
  const last = data.settings.lastExportAt;
  if (last === null) return { daysSinceExport: null, reminderDue: data.history.length > 0 };
  const days = Math.max(0, Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${last}T00:00:00Z`)) / 86_400_000));
  return { daysSinceExport: days, reminderDue: days >= EXPORT_REMINDER_DAYS };
}
