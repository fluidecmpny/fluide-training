import { describe, expect, it } from 'vitest';
import { LOADED_EXERCISES, PROGRESSIONS } from './catalog';
import { isProgressionAvailable } from '../engine/catalogQueries';
import type { Family } from '../engine/types';

describe('catalog integrity', () => {
  const allIds = [...PROGRESSIONS.map((p) => p.id), ...LOADED_EXERCISES.map((e) => e.id)];

  it('has unique exercise ids', () => {
    expect(new Set(allIds).size).toBe(allIds.length);
  });

  it('has unique step ids within each ladder, and at least two rungs', () => {
    for (const p of PROGRESSIONS) {
      const ids = p.steps.map((s) => s.id);
      expect(new Set(ids).size, p.id).toBe(ids.length);
      expect(p.steps.length, p.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('gives every rung and exercise a name and a cue', () => {
    for (const p of PROGRESSIONS) {
      for (const s of p.steps) {
        expect(s.name.trim(), s.id).not.toBe('');
        expect(s.cue.trim(), s.id).not.toBe('');
      }
    }
    for (const e of LOADED_EXERCISES) {
      expect(e.name.trim(), e.id).not.toBe('');
      expect(e.cue.trim(), e.id).not.toBe('');
    }
  });

  it('points every unlock gate at an existing ladder and rung', () => {
    for (const p of PROGRESSIONS.filter((x) => x.unlockAt)) {
      const gate = PROGRESSIONS.find((x) => x.id === p.unlockAt!.progression);
      expect(gate, p.id).toBeDefined();
      expect(gate!.steps.some((s) => s.id === p.unlockAt!.step), p.id).toBe(true);
    }
  });

  it('offers a bodyweight-only ladder for every main family', () => {
    const families: Family[] = ['push', 'pull', 'legs', 'core'];
    for (const family of families) {
      const ok = PROGRESSIONS.some((p) => p.family === family && isProgressionAvailable(p, []));
      expect(ok, family).toBe(true);
    }
  });

  it('starts every bodyweight ladder with a rung doable without equipment', () => {
    for (const p of PROGRESSIONS.filter((x) => !x.requires)) {
      expect(p.steps[0]!.requires, p.id).toBeUndefined();
    }
  });
});
