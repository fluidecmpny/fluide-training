import { describe, expect, it } from 'vitest';
import { generateProgramme } from '../engine';
import { assessment } from '../engine/testFixtures';
import {
  CORRUPTED_KEY,
  emptyData,
  exportJson,
  importJson,
  load,
  migrate,
  save,
  STORAGE_KEY,
  type KeyValueStore,
  type StoredData,
} from './storage';

function memoryStore(initial: Record<string, string> = {}): KeyValueStore & { items: Record<string, string> } {
  const items = { ...initial };
  return {
    items,
    getItem: (k) => items[k] ?? null,
    setItem: (k, v) => {
      items[k] = v;
    },
  };
}

function fullData(): StoredData {
  const a = assessment();
  const r = generateProgramme(a);
  if (r.status !== 'ok') throw new Error('expected a programme');
  return {
    ...emptyData(),
    assessment: a,
    programme: r.programme,
    history: [{ date: '2026-12-05', templateId: 'A', exercises: [] }],
    settings: { installGuideDismissed: true, theme: 'light' },
  };
}

describe('load / save', () => {
  it('returns empty data on first launch', () => {
    expect(load(memoryStore())).toEqual({ data: emptyData(), recoveredFromCorruption: false });
  });

  it('round-trips the full document', () => {
    const store = memoryStore();
    save(store, fullData());
    expect(load(store).data).toEqual(fullData());
  });

  it('sets unreadable data aside instead of losing it', () => {
    const store = memoryStore({ [STORAGE_KEY]: '{oops' });
    const result = load(store);
    expect(result.recoveredFromCorruption).toBe(true);
    expect(result.data).toEqual(emptyData());
    expect(store.items[CORRUPTED_KEY]).toBe('{oops');
    expect(store.items[STORAGE_KEY]).toBe('{oops'); // untouched until the next save
  });
});

describe('migrate', () => {
  it('rejects documents from a newer app version', () => {
    expect(() => migrate({ version: 3 })).toThrow(/newer version/);
  });

  it('rejects non-documents', () => {
    expect(() => migrate(null)).toThrow();
    expect(() => migrate([])).toThrow();
    expect(() => migrate({ version: 'one' })).toThrow();
  });

  it('rejects a version with no migration path', () => {
    expect(() => migrate({ version: 0 })).toThrow(/No migration/);
  });

  it('fills missing fields with defaults', () => {
    expect(migrate({ version: 2 })).toEqual(emptyData());
  });

  it('rejects a malformed history', () => {
    expect(() => migrate({ version: 2, history: 'nope' })).toThrow();
  });

  it('falls back to dark on an unknown theme', () => {
    expect(migrate({ version: 2, settings: { theme: 'neon' } }).settings.theme).toBe('dark');
  });
});

describe('migration v1 → v2 (D-14, D-21)', () => {
  // A v1 document as the deployed app writes it: every field kept, the theme added as dark.
  function v1Document(): Record<string, unknown> {
    const { settings, ...rest } = fullData();
    return { ...rest, version: 1, settings: { installGuideDismissed: settings.installGuideDismissed } };
  }

  it('keeps every stored field and adds the dark theme', () => {
    expect(migrate(v1Document())).toEqual({ ...fullData(), settings: { installGuideDismissed: true, theme: 'dark' } });
  });

  it('migrates a v1 document without settings', () => {
    expect(migrate({ version: 1 })).toEqual(emptyData());
  });

  it('reads a v1 save and writes it back as v2', () => {
    const store = memoryStore({ [STORAGE_KEY]: JSON.stringify(v1Document()) });
    const { data, recoveredFromCorruption } = load(store);
    expect(recoveredFromCorruption).toBe(false);
    save(store, data);
    expect(JSON.parse(store.items[STORAGE_KEY]!).version).toBe(2);
  });

  it('imports a v1 export file', () => {
    expect(importJson(JSON.stringify(v1Document())).settings.theme).toBe('dark');
  });
});

describe('export / import', () => {
  it('round-trips through an exported file', () => {
    expect(importJson(exportJson(fullData()))).toEqual(fullData());
  });

  it('rejects a file that is not JSON', () => {
    expect(() => importJson('hello')).toThrow(/not valid JSON/);
  });
});

describe('storage keys', () => {
  // D-12: the app was renamed to fluide.training, but the storage keys MUST NOT follow.
  // Changing them would make every existing history invisible (no migration can find it).
  it('keeps the original keys across the rename', () => {
    expect(STORAGE_KEY).toBe('fluide:data');
    expect(CORRUPTED_KEY).toBe('fluide:corrupted');
  });
});
