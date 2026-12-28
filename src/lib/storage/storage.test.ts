import { describe, expect, it } from 'vitest';
import { generateProgramme } from '../engine';
import { assessment } from '../engine/testFixtures';
import {
  backupStatus,
  CORRUPTED_KEY,
  CURRENT_VERSION,
  PRE_MIGRATION_KEY,
  emptyData,
  exportFileName,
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
    rhythm: [{ from: '2026-12-05', sessionsPerWeek: 3 }],
    settings: { installGuideDismissed: true, theme: 'light', lastExportAt: '2026-12-01' },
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
    expect(() => migrate({ version: CURRENT_VERSION + 1 })).toThrow(/newer version/);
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
    expect(migrate(v1Document())).toEqual({ ...fullData(), settings: { installGuideDismissed: true, theme: 'dark', lastExportAt: null } });
  });

  it('migrates a v1 document without settings', () => {
    expect(migrate({ version: 1 })).toEqual(emptyData());
  });

  it('reads a v1 save and writes it back at the current version', () => {
    const store = memoryStore({ [STORAGE_KEY]: JSON.stringify(v1Document()) });
    const { data, recoveredFromCorruption } = load(store);
    expect(recoveredFromCorruption).toBe(false);
    save(store, data);
    expect(JSON.parse(store.items[STORAGE_KEY]!).version).toBe(CURRENT_VERSION);
  });

  it('imports a v1 export file', () => {
    expect(importJson(JSON.stringify(v1Document())).settings.theme).toBe('dark');
  });
});

describe('migration v2 → v3 (D-24)', () => {
  // A v2 document as the deployed app writes it: theme set, no export date yet.
  function v2Document(): Record<string, unknown> {
    const data = fullData();
    return { ...data, version: 2, settings: { installGuideDismissed: true, theme: 'light' } };
  }

  it('keeps every stored field and marks the data as never exported', () => {
    expect(migrate(v2Document())).toEqual({ ...fullData(), settings: { installGuideDismissed: true, theme: 'light', lastExportAt: null } });
  });

  it('reads a v2 save and writes it back at the current version', () => {
    const store = memoryStore({ [STORAGE_KEY]: JSON.stringify(v2Document()) });
    const { data, recoveredFromCorruption } = load(store);
    expect(recoveredFromCorruption).toBe(false);
    save(store, data);
    expect(JSON.parse(store.items[STORAGE_KEY]!)).toMatchObject({ version: CURRENT_VERSION, settings: { lastExportAt: null } });
  });

  it('imports a v2 export file', () => {
    expect(importJson(JSON.stringify(v2Document())).history).toEqual(fullData().history);
  });

  it('drops an export date that is not a YYYY-MM-DD date', () => {
    expect(migrate({ version: 3, settings: { lastExportAt: 'yesterday' } }).settings.lastExportAt).toBeNull();
    expect(migrate({ version: 3, settings: { lastExportAt: 20261201 } }).settings.lastExportAt).toBeNull();
  });
});

describe('export reminder (D-22, D-24)', () => {
  const session = { date: '2026-12-01', templateId: 'A', exercises: [] };
  const status = (lastExportAt: string | null, sessions: number, today = '2026-12-20') =>
    backupStatus({ history: Array.from({ length: sessions }, () => session), settings: { ...emptyData().settings, lastExportAt } }, today);

  it('stays quiet when there is nothing to lose yet', () => {
    expect(status(null, 0)).toEqual({ daysSinceExport: null, reminderDue: false });
  });

  it('reminds as soon as one session exists and nothing was ever exported', () => {
    expect(status(null, 1)).toEqual({ daysSinceExport: null, reminderDue: true });
  });

  it('stays quiet up to 13 days after an export, reminds from 14', () => {
    expect(status('2026-12-07', 5)).toEqual({ daysSinceExport: 13, reminderDue: false });
    expect(status('2026-12-06', 5)).toEqual({ daysSinceExport: 14, reminderDue: true });
  });

  it('counts days across a month and a year boundary', () => {
    expect(status('2026-12-25', 5, '2027-01-08').daysSinceExport).toBe(14);
  });

  it('never counts negative days (phone clock moved back)', () => {
    expect(status('2026-12-25', 5).daysSinceExport).toBe(0);
  });
});

describe('export / import', () => {
  it('names the file after the export day', () => {
    expect(exportFileName('2026-12-13')).toBe('fluide-training-2026-12-13.json');
  });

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

describe('migration v3 → v4 (D-25)', () => {
  function v3Document(): Record<string, unknown> {
    return { ...fullData(), version: 3 };
  }

  it('keeps every stored field: a v3 programme simply has no second goal', () => {
    const data = migrate(v3Document());
    expect(data).toEqual(fullData());
    expect(data.programme!.secondaryGoal).toBeUndefined();
  });

  it('keeps a second goal through export and import', () => {
    const data = fullData();
    const withSecond = { ...data, programme: { ...data.programme!, secondaryGoal: 'toning' as const } };
    expect(importJson(exportJson(withSecond)).programme!.secondaryGoal).toBe('toning');
  });
});

describe('copy before migration (D-25)', () => {
  it('copies the stored text untouched before migrating it', () => {
    const text = JSON.stringify({ ...fullData(), version: 3 });
    const store = memoryStore({ [STORAGE_KEY]: text });
    load(store);
    expect(store.items[PRE_MIGRATION_KEY]).toBe(text);
  });

  it('makes no copy when the data is already current', () => {
    const store = memoryStore({ [STORAGE_KEY]: JSON.stringify(fullData()) });
    load(store);
    expect(store.items[PRE_MIGRATION_KEY]).toBeUndefined();
  });

  it('keeps the original key name', () => {
    expect(PRE_MIGRATION_KEY).toBe('fluide:pre-migration');
  });
});

describe('migration v4 → v5 (D-32)', () => {
  it('keeps every stored field, an active session included: it simply has no list of its own', () => {
    const data = fullData();
    const withSession: StoredData = {
      ...data,
      activeSession: { date: '2026-12-21', templateId: 'A', cursor: 1, queue: [{ exerciseIndex: 0, setIndex: 0, restAfter: 0 }], values: [[8]], restEndsAt: null },
    };
    const migrated = migrate({ ...withSession, version: 4 });
    expect(migrated).toEqual(withSession);
    expect(migrated.activeSession!.exercises).toBeUndefined();
  });

  it('keeps today\'s list through export and import', () => {
    const data = fullData();
    const withList: StoredData = {
      ...data,
      activeSession: { date: '2026-12-21', templateId: 'A', cursor: 0, queue: [], values: [[]], restEndsAt: null, exercises: ['dumbbell_rdl'] },
    };
    expect(importJson(exportJson(withList)).activeSession!.exercises).toEqual(['dumbbell_rdl']);
  });

  it('copies a v4 save before migrating it', () => {
    const text = JSON.stringify({ ...fullData(), version: 4 });
    const store = memoryStore({ [STORAGE_KEY]: text });
    expect(load(store).data.version).toBe(CURRENT_VERSION);
    expect(store.items[PRE_MIGRATION_KEY]).toBe(text);
  });
});

describe('migration v5 → v6 (D-42)', () => {
  it('keeps every stored field: a v5 programme simply has no session of its own', () => {
    const data = fullData();
    const migrated = migrate({ ...data, version: 5 });
    expect(migrated).toEqual(data);
    expect(migrated.programme!.customSessions).toBeUndefined();
  });

  it('keeps composed sessions and their main count through export and import', () => {
    const data = fullData();
    const composed: StoredData = {
      ...data,
      programme: { ...data.programme!, customSessions: { A: { exercises: ['push', 'core'], mainCount: 1 } } },
      activeSession: { date: '2026-12-24', templateId: 'A', cursor: 0, queue: [], values: [[], []], restEndsAt: null, exercises: ['push', 'core'], mainCount: 1 },
    };
    expect(importJson(exportJson(composed))).toEqual(composed);
  });

  it('copies a v5 save before migrating it', () => {
    const text = JSON.stringify({ ...fullData(), version: 5 });
    const store = memoryStore({ [STORAGE_KEY]: text });
    expect(load(store).data.version).toBe(CURRENT_VERSION);
    expect(store.items[PRE_MIGRATION_KEY]).toBe(text);
  });
});

describe('migration v6 → v7 (D-46)', () => {
  /** A document as v6 wrote it: no re-test field at all. */
  function v6() {
    const { retests: _retests, activeRetest: _activeRetest, ...rest } = fullData();
    return { ...rest, version: 6 };
  }

  it('keeps every stored field and starts with no re-test', () => {
    const migrated = migrate(v6());
    expect(migrated).toEqual(fullData());
    expect(migrated.retests).toEqual([]);
    expect(migrated.activeRetest).toBeNull();
  });

  it('keeps finished re-tests and the one in progress through export and import', () => {
    const level = { stepId: 'pushup', target: 11 };
    const data: StoredData = {
      ...fullData(),
      retests: [{ date: '2027-01-16', results: [{ progressionId: 'push', stepId: 'pushup', name: 'Pompes', metric: 'reps', max: 18, before: level, after: { ...level, target: 12 } }] }],
      activeRetest: { date: '2027-02-27', tests: [{ progressionId: 'push', stepId: 'pushup' }, { progressionId: 'legs', stepId: 'squat' }], results: [null], restEndsAt: null },
    };
    expect(importJson(exportJson(data))).toEqual(data);
  });

  it('copies a v6 save before migrating it', () => {
    const text = JSON.stringify(v6());
    const store = memoryStore({ [STORAGE_KEY]: text });
    expect(load(store).data.version).toBe(CURRENT_VERSION);
    expect(store.items[PRE_MIGRATION_KEY]).toBe(text);
  });

  it('rejects malformed re-tests', () => {
    expect(() => migrate({ ...fullData(), retests: 'nope' })).toThrow();
  });
});

describe('migration v7 → v8 (D-49)', () => {
  const NEW = ['back_floor', 'triceps_bodyweight', 'shoulder_taps'];

  /** A document as v7 wrote it: the programme knows nothing of the new ladders. */
  function v7() {
    const data = fullData();
    const programme = data.programme!;
    return {
      ...data,
      version: 7,
      programme: { ...programme, states: Object.fromEntries(Object.entries(programme.states).filter(([id]) => !NEW.includes(id))) },
    };
  }

  it('keeps every stored field', () => {
    expect(migrate(v7())).toEqual({ ...v7(), version: CURRENT_VERSION });
  });

  it('keeps a session composed with the new exercises through export and import', () => {
    const data = fullData();
    const composed: StoredData = {
      ...data,
      programme: { ...data.programme!, customSessions: { A: { exercises: ['push', 'back_floor'], mainCount: 1 } } },
    };
    expect(importJson(exportJson(composed))).toEqual(composed);
  });

  it('copies a v7 save before migrating it', () => {
    const text = JSON.stringify(v7());
    const store = memoryStore({ [STORAGE_KEY]: text });
    expect(load(store).data.version).toBe(CURRENT_VERSION);
    expect(store.items[PRE_MIGRATION_KEY]).toBe(text);
  });
});

describe('migration v8 → v9 (D-47)', () => {
  /** A document as v8 wrote it: no dated goal. */
  function v8() {
    const { rhythm: _rhythm, ...rest } = fullData();
    return { ...rest, version: 8 };
  }

  it('keeps every stored field and dates the current goal from the programme', () => {
    expect(migrate(v8())).toEqual(fullData());
  });

  it('takes the goal of the last assessment while the bilan is being redone', () => {
    expect(migrate({ ...v8(), programme: null }).rhythm).toEqual([{ from: '2026-12-05', sessionsPerWeek: 3 }]);
  });

  it('starts empty when no goal was ever chosen', () => {
    expect(migrate({ ...v8(), programme: null, assessment: null }).rhythm).toEqual([]);
  });

  it('keeps a split programme and its goals through export and import', () => {
    const a = assessment({ sessionsPerWeek: 6, sessionMinutes: 75 });
    const r = generateProgramme(a);
    if (r.status !== 'ok') throw new Error('expected a programme');
    const data: StoredData = {
      ...fullData(),
      assessment: a,
      programme: r.programme,
      rhythm: [{ from: '2026-12-05', sessionsPerWeek: 3 }, { from: '2026-12-26', sessionsPerWeek: 6 }],
    };
    expect(importJson(exportJson(data))).toEqual(data);
  });

  it('copies a v8 save before migrating it', () => {
    const text = JSON.stringify(v8());
    const store = memoryStore({ [STORAGE_KEY]: text });
    expect(load(store).data.version).toBe(CURRENT_VERSION);
    expect(store.items[PRE_MIGRATION_KEY]).toBe(text);
  });

  it('rejects a malformed rhythm', () => {
    expect(() => migrate({ ...fullData(), rhythm: 'nope' })).toThrow();
  });
});

describe('migration v10 → v11 (D-66)', () => {
  const NEW = ['pull_bag', 'hamstring_floor', 'back_extension', 'bag_curl', 'bottle_raise'];

  /** A document as v10 wrote it: none of the ladders of D-66, pulling with the Superman. */
  function v10() {
    const data = fullData();
    const programme = data.programme!;
    const states = Object.fromEntries(Object.entries(programme.states).filter(([id]) => !NEW.includes(id)));
    return { ...data, version: 10, programme: { ...programme, states } };
  }

  it('keeps every stored field as it is', () => {
    expect(migrate(v10())).toEqual({ ...v10(), version: CURRENT_VERSION });
  });

  it('keeps a test without a max, and a session composed with the new exercises, through export and import', () => {
    const data = fullData();
    const tests = [{ progressionId: 'hinge', stepId: 'glute_bridge', max: 0, noMax: true as const }];
    const full: StoredData = {
      ...data,
      assessment: { ...data.assessment!, tests },
      programme: { ...data.programme!, customSessions: { A: { exercises: NEW, mainCount: 2 } } },
    };
    expect(importJson(exportJson(full))).toEqual(full);
  });

  it('copies a v10 save before migrating it', () => {
    const text = JSON.stringify(v10());
    const store = memoryStore({ [STORAGE_KEY]: text });
    expect(load(store).data.version).toBe(CURRENT_VERSION);
    expect(store.items[PRE_MIGRATION_KEY]).toBe(text);
  });
});

describe('migration v9 → v10 (D-57)', () => {
  const NEW = ['side_lunge', 'hip_side', 'calves'];

  /** A document as v9 wrote it: the programme knows nothing of the leg ladders of D-58. */
  function v9() {
    const data = fullData();
    const programme = data.programme!;
    const states = Object.fromEntries(Object.entries(programme.states).filter(([id]) => !NEW.includes(id)));
    return { ...data, version: 9, programme: { ...programme, states } };
  }

  it('keeps every stored field, and makes up neither an age nor an accent', () => {
    const data = migrate(v9());
    expect(data).toEqual({ ...v9(), version: CURRENT_VERSION });
    for (const part of [data.assessment!, data.programme!]) {
      expect(part).not.toHaveProperty('ageBracket');
      expect(part).not.toHaveProperty('accent');
    }
  });

  it('keeps the age bracket and the accent through export and import', () => {
    const a = assessment({ ageBracket: 'senior', accent: 'legs' });
    const r = generateProgramme(a);
    if (r.status !== 'ok') throw new Error('expected a programme');
    const data: StoredData = { ...fullData(), assessment: a, programme: r.programme };
    expect(importJson(exportJson(data))).toEqual(data);
    expect(data.programme).toMatchObject({ ageBracket: 'senior', accent: 'legs' });
  });

  it('keeps a session composed with the new exercises through export and import', () => {
    const data = fullData();
    const composed: StoredData = { ...data, programme: { ...data.programme!, customSessions: { A: { exercises: NEW, mainCount: 3 } } } };
    expect(importJson(exportJson(composed))).toEqual(composed);
  });

  it('copies a v9 save before migrating it', () => {
    const text = JSON.stringify(v9());
    const store = memoryStore({ [STORAGE_KEY]: text });
    expect(load(store).data.version).toBe(CURRENT_VERSION);
    expect(store.items[PRE_MIGRATION_KEY]).toBe(text);
  });
});
