// Imports that would stop the app (D-69, audit A03): refused before anything is replaced.

import { describe, expect, it } from 'vitest';
import { AppState } from './app.svelte';
import type { Accent, AgeBracket, Equipment, Goal, SessionMinutes } from './engine';
import { assessment } from './engine/testFixtures';
import { rehearse } from './rehearsal';
import {
  BEFORE_IMPORT_KEY,
  CORRUPTED_KEY,
  emptyData,
  importJson,
  rescueStatus,
  startOver,
  STORAGE_KEY,
  undoImport,
  type KeyValueStore,
  type StoredData,
} from './storage/storage';

function memoryStore(): KeyValueStore & { items: Record<string, string> } {
  const items: Record<string, string> = {};
  return { items, getItem: (k) => items[k] ?? null, setItem: (k, v) => void (items[k] = v) };
}

/** An app after a few sessions, through the same calls as the screens. */
function usedApp(overrides: Parameters<typeof assessment>[0] = {}, sessions = 4) {
  const store = memoryStore();
  const app = new AppState(store);
  if (app.completeAssessment(assessment(overrides)).status !== 'ok') throw new Error('expected a programme');
  for (let i = 0; i < sessions; i++) {
    app.startSession(`2026-12-${String(7 + 2 * i).padStart(2, '0')}`);
    while (app.data.activeSession!.cursor < app.data.activeSession!.queue.length) app.logSet(12, 0);
    app.finishSession();
    app.dismissSummary();
  }
  return { app, store };
}

const file = (app: AppState) => app.exportText('2026-12-30');
/** The export of a used app, damaged by `damage`. */
function damaged(app: AppState, damage: (data: any) => void): StoredData {
  const data = JSON.parse(file(app));
  damage(data);
  return importJson(JSON.stringify(data));
}

describe('rehearse — real exports pass', () => {
  it('accepts an empty app', () => {
    expect(() => rehearse(emptyData())).not.toThrow();
  });

  const goals: Goal[] = ['strength', 'hypertrophy', 'endurance', 'skills', 'toning'];
  const kits: Equipment[][] = [[], ['pullup_bar', 'dumbbells', 'bands'], ['kettlebell', 'rings', 'swiss_ball', 'ab_wheel', 'jump_rope', 'rower']];
  it.each(goals)('accepts %s with every equipment, rhythm, age and accent', (goal) => {
    for (const equipment of kits) {
      for (const [sessionsPerWeek, sessionMinutes, ageBracket, accent] of [
        [2, 30, 'senior', 'legs'],
        [3, 45, 'adult', undefined],
        [6, 75, 'adult', 'upper'],
        [4, 60, goal === 'strength' ? 'adult' : 'minor', 'core'],
      ] as [number, SessionMinutes, AgeBracket, Accent | undefined][]) {
        const { app } = usedApp({
          goal, equipment, sessionsPerWeek, sessionMinutes, ageBracket,
          ...(accent ? { accent } : {}),
          ...(equipment.includes('dumbbells') ? { maxDumbbellKg: 20 } : {}),
        }, 2);
        expect(() => rehearse(importJson(file(app))), `${goal} ${equipment.join()} ${sessionsPerWeek}`).not.toThrow();
      }
    }
  });

  it('accepts a session or a re-test in progress, and a bilan being redone', () => {
    const session = usedApp().app;
    session.startSession('2026-12-20');
    session.logSet(8, 0);
    expect(() => rehearse(importJson(file(session)))).not.toThrow();

    const retest = usedApp().app;
    retest.startRetest('2026-12-20');
    retest.logMax(20, 0);
    expect(() => rehearse(importJson(file(retest)))).not.toThrow();
    retest.stopRetestEarly();
    retest.finishRetest();
    expect(() => rehearse(importJson(file(retest)))).not.toThrow();

    const redone = usedApp().app;
    redone.restartAssessment();
    expect(() => rehearse(importJson(file(redone)))).not.toThrow();
  });

  it('accepts a version 1 file', () => {
    const { app } = usedApp();
    const { assessment: a, programme, history } = JSON.parse(file(app));
    expect(() => rehearse(importJson(JSON.stringify({ version: 1, assessment: a, programme, history, activeSession: null })))).not.toThrow();
  });
});

describe('rehearse — damaged files are refused', () => {
  const cases: [string, (data: any) => void][] = [
    ['an empty programme', (d) => (d.programme = {})],
    ['a programme without its states', (d) => delete d.programme.states],
    ['an unknown goal', (d) => (d.programme.goal = 'magic')],
    ['a target that is not a number', (d) => (d.programme.states.push.target = 'ten')],
    ['a rung out of the ladder', (d) => (d.programme.states.push.stepIndex = 99)],
    ['a session that is null', (d) => d.history.push(null)],
    ['a session without exercises', (d) => delete d.history[0].exercises],
    ['a session without a date', (d) => delete d.history[0].date],
    ['sets that are not numbers', (d) => (d.history[0].exercises[0].values = [null])],
    ['an empty assessment', (d) => (d.assessment = {})],
    ['a re-test without results', (d) => d.retests.push({ date: '2026-12-20' })],
    ['a weekly goal without a date', (d) => d.rhythm.push({})],
    ['a session in progress without a programme', (d) => { d.programme = null; d.activeSession = { date: '2026-12-20', templateId: 'A', cursor: 0, queue: [], values: [], restEndsAt: null }; }],
    ['a session in progress without its sets', (d) => (d.activeSession = { date: '2026-12-20', templateId: 'A', cursor: 0 })],
  ];

  it.each(cases)('%s: nothing is replaced, and the app starts again', (_, damage) => {
    const { app, store } = usedApp();
    const before = { ...store.items };
    const bad = damaged(app, damage);
    expect(() => app.importData(bad)).toThrow();
    expect(store.items).toEqual(before);
    expect(app.data.history).toHaveLength(4);
    expect(new AppState(store).data.history).toHaveLength(4);
  });
});

describe('import — copy of what is replaced', () => {
  it('copies the data in place before replacing it, and can put it back', () => {
    const { app, store } = usedApp();
    const before = store.items[STORAGE_KEY]!;
    app.importData(importJson(file(usedApp({}, 1).app)));
    expect(store.items[BEFORE_IMPORT_KEY]).toBe(before);
    expect(new AppState(store).data.history).toHaveLength(1);
    const imported = store.items[STORAGE_KEY]!;
    expect(rescueStatus(store)).toEqual({ raw: imported, canUndoImport: true });
    undoImport(store);
    expect(store.items[CORRUPTED_KEY]).toBe(imported);
    expect(rescueStatus(store).canUndoImport).toBe(false);
    expect(new AppState(store).data.history).toHaveLength(4);
  });

  it('does not let an empty app erase an earlier copy', () => {
    const { app, store } = usedApp();
    const other = importJson(file(usedApp({}, 1).app));
    app.importData(other);
    const copy = store.items[BEFORE_IMPORT_KEY];
    startOver(store);
    const fresh = new AppState(store);
    expect(fresh.data.programme).toBeNull();
    fresh.importData(other);
    expect(store.items[BEFORE_IMPORT_KEY]).toBe(copy);
  });

  it('replaces nothing when the storage is full', () => {
    const { app, store } = usedApp();
    const before = { ...store.items };
    const full: KeyValueStore = { getItem: store.getItem, setItem: () => { throw new Error('QuotaExceededError'); } };
    const stuck = new AppState(full);
    expect(stuck.data.history).toHaveLength(4);
    expect(() => stuck.importData(importJson(file(usedApp({}, 1).app)))).toThrow('Quota');
    expect(stuck.data.history).toHaveLength(app.data.history.length);
    expect(store.items).toEqual(before);
  });
});

describe('import — the original key names', () => {
  it('are stored on phones and must not change', () => {
    expect(BEFORE_IMPORT_KEY).toBe('fluide:before-import');
  });
});
