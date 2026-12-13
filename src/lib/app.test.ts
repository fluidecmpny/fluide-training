// AppState over a fake store: the upgrade path of a phone that already holds data (D-18).

import { describe, expect, it } from 'vitest';
import { AppState } from './app.svelte';
import { generateProgramme } from './engine';
import { assessment } from './engine/testFixtures';
import type { Programme } from './engine/types';
import { CURRENT_VERSION, emptyData, STORAGE_KEY, type KeyValueStore } from './storage/storage';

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
