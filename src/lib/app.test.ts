// AppState over a fake store: the upgrade path of a phone that already holds data (D-18).

import { describe, expect, it } from 'vitest';
import { AppState } from './app.svelte';
import { generateProgramme } from './engine';
import { assessment } from './engine/testFixtures';
import type { Programme } from './engine/types';
import { CURRENT_VERSION, emptyData, importJson, STORAGE_KEY, type KeyValueStore } from './storage/storage';

function memoryStore(initial: Record<string, string> = {}): KeyValueStore & { items: Record<string, string> } {
  const items = { ...initial };
  return { items, getItem: (k) => items[k] ?? null, setItem: (k, v) => void (items[k] = v) };
}

/** Programme as stored by the S01-S04 engine: one template, states for its four exercises only. */
function legacyProgramme(): Programme {
  const result = generateProgramme(assessment({ equipment: ['pullup_bar'] }));
  if (result.status !== 'ok') throw new Error('expected a programme');
  const p = result.programme;
  const keep = ['push', 'pull_bar', 'pull_row', 'legs', 'core'];
  return {
    ...p,
    templates: [{ id: 'A', name: 'Séance complète', exercises: ['push', 'pull_bar', 'legs', 'core'] }],
    weekPlan: ['A', 'A', 'A'],
    states: Object.fromEntries(keep.map((id) => [id, p.states[id]!])),
  };
}

describe('AppState — upgrade of stored data', () => {
  it('moves a stored programme to A/B at launch and saves it, history untouched', () => {
    const data = { ...emptyData(), programme: legacyProgramme(), history: [{ date: '2026-12-01', templateId: 'A', exercises: [] }] };
    const store = memoryStore({ [STORAGE_KEY]: JSON.stringify(data) });
    const app = new AppState(store);
    expect(app.data.programme!.templates.map((t) => t.id)).toEqual(['A', 'B']);
    const saved = JSON.parse(store.items[STORAGE_KEY]!);
    expect(saved.version).toBe(CURRENT_VERSION); // the A/B upgrade itself changes no stored shape
    expect(saved.programme.templates).toHaveLength(2);
    expect(saved.history).toEqual(data.history);
  });

  it('leaves a session in progress alone, and catches up once it is finished', () => {
    const legacy = legacyProgramme();
    const active = { date: '2026-12-13', templateId: 'A', cursor: 0, queue: [{ exerciseIndex: 0, setIndex: 0, restAfter: 0 }], values: [[], [], [], []], restEndsAt: null };
    const store = memoryStore({ [STORAGE_KEY]: JSON.stringify({ ...emptyData(), programme: legacy, activeSession: active }) });
    const app = new AppState(store);
    expect(app.data.programme!.templates).toHaveLength(1);
    app.logSet(8, 0);
    app.finishSession();
    expect(app.data.programme!.templates.map((t) => t.id)).toEqual(['A', 'B']);
    expect(app.data.history).toHaveLength(1);
  });

  it('alternates A and B from one session to the next', () => {
    const app = new AppState(memoryStore());
    app.completeAssessment(assessment());
    const ids: string[] = [];
    for (let i = 0; i < 3; i++) {
      app.startSession('2026-12-13');
      ids.push(app.data.activeSession!.templateId);
      app.logSet(8, 0);
      app.endSessionEarly();
    }
    expect(ids).toEqual(['A', 'B', 'A']);
  });
});

describe('AppState — export / import (D-22)', () => {
  function appWithProgramme() {
    const result = generateProgramme(assessment());
    if (result.status !== 'ok') throw new Error('expected a programme');
    const data = { ...emptyData(), programme: result.programme, history: [{ date: '2026-12-01', templateId: 'A', exercises: [] }] };
    const store = memoryStore({ [STORAGE_KEY]: JSON.stringify(data) });
    return { app: new AppState(store), store };
  }

  it('writes the export day into the file without marking the export yet', () => {
    const { app } = appWithProgramme();
    const file = importJson(app.exportText('2026-12-13'));
    expect(file.settings.lastExportAt).toBe('2026-12-13');
    expect(file.history).toEqual(app.data.history);
    expect(app.data.settings.lastExportAt).toBeNull(); // a cancelled share sheet must not count
  });

  it('saves the export date once the file was handed over', () => {
    const { app, store } = appWithProgramme();
    app.markExported('2026-12-13');
    expect(JSON.parse(store.items[STORAGE_KEY]!).settings.lastExportAt).toBe('2026-12-13');
  });

  it('replaces everything with an imported file and saves it', () => {
    const { app: source } = appWithProgramme();
    const file = importJson(source.exportText('2026-12-13'));
    const store = memoryStore();
    const fresh = new AppState(store);
    fresh.importData(file);
    expect(fresh.data.history).toEqual(file.history);
    expect(JSON.parse(store.items[STORAGE_KEY]!).programme).toEqual(fresh.data.programme);
  });
});

describe('AppState — equipment change (D-29)', () => {
  it('applies the change, saves it in the same stored version, and keeps the history', () => {
    const store = memoryStore();
    const app = new AppState(store);
    app.completeAssessment(assessment({ equipment: ['pullup_bar'] }));
    app.changeEquipment(['pullup_bar', 'kettlebell']);
    const saved = JSON.parse(store.items[STORAGE_KEY]!);
    expect(saved.version).toBe(CURRENT_VERSION);
    expect(saved.programme.equipment).toEqual(['pullup_bar', 'kettlebell']);
    expect(saved.programme.states.kb_hinge).toBeDefined();
  });

  it('refuses a change during a session', () => {
    const app = new AppState(memoryStore());
    app.completeAssessment(assessment());
    app.startSession('2026-12-20');
    expect(() => app.changeEquipment(['ab_wheel'])).toThrow();
    expect(app.data.programme!.equipment).toEqual([]);
  });
});

describe('AppState — choosing and editing today\'s session (D-31)', () => {
  it('keeps the alternation after a session chosen out of turn', () => {
    const app = new AppState(memoryStore());
    app.completeAssessment(assessment());
    app.startSession('2026-12-21', { templateId: 'B' });
    app.logSet(8, 0);
    app.endSessionEarly();
    expect(app.nextTemplateId()).toBe('A');
  });

  it('stores today\'s list only when an exercise was replaced (D-32)', () => {
    const app = new AppState(memoryStore());
    app.completeAssessment(assessment({ equipment: ['dumbbells'], maxDumbbellKg: 20, sessionMinutes: 60 }));
    const template = app.data.programme!.templates[0]!.exercises;
    app.startSession('2026-12-21', { templateId: 'A', list: { exercises: template, mainCount: 3 } });
    expect(app.data.activeSession).not.toHaveProperty('exercises');
    app.discardSession();
    const day = template.map((id) => (id === 'hinge' ? 'dumbbell_rdl' : id));
    app.startSession('2026-12-21', { templateId: 'A', list: { exercises: day, mainCount: 3 } });
    expect(app.data.activeSession!.exercises).toEqual(day);
  });

  it('refuses a session with every exercise removed, or the same exercise twice', () => {
    const app = new AppState(memoryStore());
    app.completeAssessment(assessment());
    const n = app.data.programme!.templates[0]!.exercises.length;
    expect(() => app.startSession('2026-12-21', { templateId: 'A', removed: [...Array(n).keys()] })).toThrow();
    expect(() => app.startSession('2026-12-21', { templateId: 'A', list: { exercises: ['push', 'push'], mainCount: 2 } })).toThrow();
    expect(app.data.activeSession).toBeNull();
  });
});

describe('AppState — stopping early keeps the cool-down (S11)', () => {
  it('leaves the session open and finished, saved, until it is recorded', () => {
    const store = memoryStore();
    const app = new AppState(store);
    app.completeAssessment(assessment());
    app.startSession('2026-12-21');
    app.logSet(8, 0);
    app.stopEarly();
    const session = app.data.activeSession!;
    expect(session.cursor).toBe(session.queue.length);
    expect(app.data.history).toHaveLength(0);
    // Survives a reload: the cool-down screen comes back, nothing is lost.
    const reloaded = new AppState(store);
    expect(reloaded.data.activeSession!.cursor).toBe(session.queue.length);
    reloaded.finishSession();
    expect(reloaded.data.history).toHaveLength(1);
    expect(reloaded.data.activeSession).toBeNull();
  });
});

describe('AppState — composed sessions (D-41)', () => {
  const LIST = { exercises: ['pull_bag', 'push', 'core'], mainCount: 2 };

  it('keeps a composed session across a reload, and goes back to the proposed one', () => {
    const store = memoryStore();
    const app = new AppState(store);
    app.completeAssessment(assessment());
    const proposed = [...app.data.programme!.templates[0]!.exercises];
    app.keepSession('A', LIST);
    const reloaded = new AppState(store);
    expect(reloaded.data.programme!.templates[0]).toMatchObject(LIST);
    reloaded.resetSession('A');
    expect(new AppState(store).data.programme!.templates[0]!.exercises).toEqual(proposed);
  });

  it('refuses to keep or reset during a session', () => {
    const app = new AppState(memoryStore());
    app.completeAssessment(assessment());
    app.startSession('2026-12-24');
    expect(() => app.keepSession('A', LIST)).toThrow();
    expect(() => app.resetSession('A')).toThrow();
  });

  it('credits the right exercises of a longer list for today, reloaded midway, and leaves the template alone', () => {
    const store = memoryStore();
    const app = new AppState(store);
    app.completeAssessment(assessment());
    const template = [...app.data.programme!.templates[0]!.exercises];
    const exercises = ['l_sit', ...template, 'push_vertical'].filter((id, i, all) => all.indexOf(id) === i);
    app.startSession('2026-12-24', { templateId: 'A', list: { exercises, mainCount: 3 }, removed: [1] });
    app.logSet(10, 0);
    const reloaded = new AppState(store);
    while (reloaded.data.activeSession!.cursor < reloaded.data.activeSession!.queue.length) reloaded.logSet(5, 0);
    reloaded.finishSession();
    expect(reloaded.data.history[0]!.exercises.map((e) => e.exerciseId).sort()).toEqual(exercises.filter((_, i) => i !== 1).sort());
    expect(reloaded.data.programme!.templates[0]!.exercises).toEqual(template);
  });

  it('remembers how many exercises are main ones in a shortened list for today', () => {
    const store = memoryStore();
    const app = new AppState(store);
    app.completeAssessment(assessment());
    app.startSession('2026-12-24', { templateId: 'A', list: LIST });
    expect(new AppState(store).data.activeSession).toMatchObject(LIST);
  });

  it('forgets composed sessions when the bilan is done again', () => {
    const app = new AppState(memoryStore());
    app.completeAssessment(assessment());
    app.keepSession('A', LIST);
    app.restartAssessment();
    app.completeAssessment(assessment());
    expect(app.data.programme).not.toHaveProperty('customSessions');
  });
});

describe('AppState — re-test (D-45, D-46)', () => {
  function appReady() {
    const store = memoryStore();
    const app = new AppState(store);
    app.completeAssessment(assessment({ tests: [{ progressionId: 'push', stepId: 'pushup', max: 15 }] }));
    return { app, store };
  }

  it('resumes after a reload, then updates the programme and keeps the record apart from the history', () => {
    const { app, store } = appReady();
    app.startRetest('2027-01-16');
    app.logMax(24, 0);
    const reloaded = new AppState(store);
    expect(reloaded.data.activeRetest!.results).toEqual([24]);
    expect(reloaded.data.activeRetest!.restEndsAt).toBe(180_000);
    reloaded.stopRetestEarly();
    reloaded.finishRetest();
    expect(reloaded.data.programme!.states.push).toMatchObject({ stepIndex: 4, target: 8 });
    expect(reloaded.data.programme!.lastAssessedAt).toBe('2027-01-16');
    expect(reloaded.data.history).toEqual([]);
    expect(reloaded.lastRetest!.results).toHaveLength(1);
    expect(new AppState(store).data.retests).toHaveLength(1);
  });

  it('counts as a session for the week, without moving the A/B alternation', () => {
    const { app } = appReady();
    app.startSession('2027-01-15');
    app.logSet(8, 0);
    app.endSessionEarly();
    const next = app.nextTemplateId();
    app.startRetest('2027-01-16');
    app.logMax(15, 0);
    app.stopRetestEarly();
    app.finishRetest();
    expect(app.trainingDays.map((d) => d.date)).toEqual(['2027-01-15', '2027-01-16']);
    expect(app.nextTemplateId()).toBe(next);
  });

  it('records nothing when thrown away or when every test is skipped', () => {
    const { app } = appReady();
    const before = JSON.stringify(app.data.programme);
    app.startRetest('2027-01-16');
    app.logMax(24, 0);
    app.discardRetest();
    app.startRetest('2027-01-16');
    app.stopRetestEarly();
    app.finishRetest();
    expect(app.data.retests).toEqual([]);
    expect(app.lastRetest).toBeNull();
    expect(JSON.stringify(app.data.programme)).toBe(before);
  });

  it('never overlaps a session or a change of the programme', () => {
    const { app } = appReady();
    app.startRetest('2027-01-16');
    expect(() => app.startSession('2027-01-16')).toThrow();
    expect(() => app.changeEquipment(['bands'])).toThrow();
    expect(() => app.resetSession('A')).toThrow();
    app.discardRetest();
    app.startSession('2027-01-16');
    expect(() => app.startRetest('2027-01-16')).toThrow();
  });

  it('is dropped by a new bilan, past re-tests are kept', () => {
    const { app } = appReady();
    app.startRetest('2027-01-16');
    app.logMax(15, 0);
    app.stopRetestEarly();
    app.finishRetest();
    app.startRetest('2027-01-17');
    app.restartAssessment();
    expect(app.data.activeRetest).toBeNull();
    expect(app.data.retests).toHaveLength(1);
  });
});

describe('AppState — rhythm change (D-47)', () => {
  it('saves the new rhythm with its date, and keeps the history', () => {
    const store = memoryStore();
    const app = new AppState(store);
    app.completeAssessment(assessment());
    app.changeRhythm(6, 75, '2026-12-26');
    const saved = JSON.parse(store.items[STORAGE_KEY]!);
    expect(saved.programme).toMatchObject({ sessionsPerWeek: 6, sessionMinutes: 75 });
    expect(saved.rhythm).toEqual([{ from: '2026-12-05', sessionsPerWeek: 3 }, { from: '2026-12-26', sessionsPerWeek: 6 }]);
  });

  it('keeps past goals when the bilan is done again', () => {
    const app = new AppState(memoryStore());
    app.completeAssessment(assessment());
    app.restartAssessment();
    app.completeAssessment(assessment({ date: '2026-12-26', sessionsPerWeek: 5 }));
    expect(app.data.rhythm).toEqual([{ from: '2026-12-05', sessionsPerWeek: 3 }, { from: '2026-12-26', sessionsPerWeek: 5 }]);
  });

  it('refuses a change during a session', () => {
    const app = new AppState(memoryStore());
    app.completeAssessment(assessment());
    app.startSession('2026-12-20');
    expect(() => app.changeRhythm(6, 45, '2026-12-20')).toThrow();
    expect(app.data.programme!.sessionsPerWeek).toBe(3);
  });
});

describe('accent (D-56)', () => {
  it('is stored with the programme, and can be removed', () => {
    const store = memoryStore();
    const app = new AppState(store);
    app.completeAssessment(assessment());
    app.changeAccent('legs');
    expect(JSON.parse(store.items[STORAGE_KEY]!).programme.accent).toBe('legs');
    app.changeAccent(undefined);
    expect(JSON.parse(store.items[STORAGE_KEY]!).programme).not.toHaveProperty('accent');
  });

  it('refuses a change during a session', () => {
    const app = new AppState(memoryStore());
    app.completeAssessment(assessment());
    app.startSession('2026-12-27');
    expect(() => app.changeAccent('legs')).toThrow();
    expect(app.data.programme!.accent).toBeUndefined();
  });
});
