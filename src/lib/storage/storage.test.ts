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
    settings: { installGuideDismissed: true },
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
    expect(() => migrate({ version: 2 })).toThrow(/newer version/);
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
    expect(migrate({ version: 1 })).toEqual(emptyData());
  });

  it('rejects a malformed history', () => {
    expect(() => migrate({ version: 1, history: 'nope' })).toThrow();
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
