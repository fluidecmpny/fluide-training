// The ONLY module touching persistent storage (CLAUDE.md, D-02).
// Data is one JSON document under one key, with a schema version and migrations.
// Changing the stored shape = new version + migration + test, and fluideadmin's approval.

import type { Assessment, Programme } from '../engine/types';
import type { ActiveSession, SessionRecord } from '../session/types';

export const STORAGE_KEY = 'fluide:data';
/** Where unreadable data is set aside instead of being overwritten. */
export const CORRUPTED_KEY = 'fluide:corrupted';
export const CURRENT_VERSION = 2;

/** Sombre · Clair · Auto (D-14). Auto follows the phone's setting. */
export type ThemePreference = 'dark' | 'light' | 'auto';
const THEMES: readonly ThemePreference[] = ['dark', 'light', 'auto'];

export interface Settings {
  /** The user went past the install guide (installed, or chose to stay in the browser). */
  installGuideDismissed: boolean;
  /** Added in v2 (D-14, D-21). Dark by default (MANDAT). */
  theme: ThemePreference;
}

export interface StoredData {
  version: typeof CURRENT_VERSION;
  assessment: Assessment | null;
  programme: Programme | null;
  history: SessionRecord[];
  activeSession: ActiveSession | null;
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
    settings: { installGuideDismissed: false, theme: 'dark' },
  };
}

/** Migrations, keyed by the version they upgrade FROM. */
const MIGRATIONS: Record<number, (data: Record<string, unknown>) => Record<string, unknown>> = {
  // v1 → v2 (D-14, D-21): settings gain the theme, dark by default.
  1: (data) => {
    const settings = isRecord(data.settings) ? data.settings : {};
    return { ...data, version: 2, settings: { ...settings, theme: 'dark' } };
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Brings any stored version up to the current one, then checks the overall shape.
 * Throws on unknown or future versions and on malformed data.
 * TODO: deep validation of assessment/programme contents (today: top-level shape only).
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
  return {
    version: CURRENT_VERSION,
    assessment: (data.assessment as Assessment | null | undefined) ?? null,
    programme: (data.programme as Programme | null | undefined) ?? null,
    history: (data.history as SessionRecord[] | undefined) ?? [],
    activeSession: (data.activeSession as ActiveSession | null | undefined) ?? null,
    settings: {
      installGuideDismissed:
        typeof settings.installGuideDismissed === 'boolean' ? settings.installGuideDismissed : base.settings.installGuideDismissed,
      theme: THEMES.includes(settings.theme as ThemePreference) ? (settings.theme as ThemePreference) : base.settings.theme,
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
    return { data: migrate(JSON.parse(text)), recoveredFromCorruption: false };
  } catch {
    // Never silently lose years of history: keep the unreadable text aside.
    store.setItem(CORRUPTED_KEY, text);
    return { data: emptyData(), recoveredFromCorruption: true };
  }
}

export function save(store: KeyValueStore, data: StoredData): void {
  store.setItem(STORAGE_KEY, JSON.stringify(data));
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
