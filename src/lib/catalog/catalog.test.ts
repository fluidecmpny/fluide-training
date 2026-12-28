import { describe, expect, it } from 'vitest';
import { LOADED_EXERCISES, PROGRESSIONS } from './catalog';
import { COOLDOWN_DRILLS, SESSION_BLUEPRINTS, SPLIT_BLUEPRINTS, WARMUP_DRILLS } from './sessions';
import { HOW_TO } from './howto';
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

  // Records and curves (D-35) tell variants apart by the name kept in the history. Renaming a
  // rung splits its history in two on the curve: avoid it once shipped.
  it('has unique rung names within each ladder', () => {
    for (const p of PROGRESSIONS) {
      const names = p.steps.map((s) => s.name);
      expect(new Set(names).size, p.id).toBe(names.length);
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

  it('writes cues in the unit the exercise is counted in', () => {
    const counted = [
      ...PROGRESSIONS.flatMap((p) => p.steps),
      ...LOADED_EXERCISES.map((e) => ({ ...e, metric: 'reps' as const })),
    ];
    for (const e of counted) {
      if (e.metric === 'seconds') expect(e.cue, e.id).not.toMatch(/\breps?\b|répétition/i);
      if (e.perSide) expect(e.cue, e.id).toMatch(e.metric === 'seconds' ? /^Secondes par / : /^Répétitions par /);
    }
    for (const s of counted.filter((x) => x.metric === 'seconds')) {
      const { setup, steps, mistakes } = HOW_TO[s.id]!;
      expect([setup, ...steps, ...mistakes].join(' '), s.id).not.toMatch(/\breps?\b|répétition/i);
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

describe('session blueprints (D-18)', () => {
  const allIds = new Set([...PROGRESSIONS.map((p) => p.id), ...LOADED_EXERCISES.map((e) => e.id)]);

  it('only name exercises that exist', () => {
    for (const bp of [...SESSION_BLUEPRINTS, ...SPLIT_BLUEPRINTS]) {
      for (const slot of bp.slots) for (const id of slot.choices) expect(allIds.has(id), `${bp.id}: ${id}`).toBe(true);
    }
  });

  it('have exactly three main slots, after the skill slots and before the accessories', () => {
    const rank = { skill: 0, main: 1, accessory: 2 } as const;
    for (const bp of [...SESSION_BLUEPRINTS, ...SPLIT_BLUEPRINTS]) {
      expect(bp.slots.filter((s) => s.block === 'main'), bp.id).toHaveLength(3);
      const ranks = bp.slots.map((s) => rank[s.block]);
      expect(ranks, bp.id).toEqual([...ranks].sort((a, b) => a - b));
    }
  });

  it('always fill their main slots with bodyweight only', () => {
    for (const bp of [...SESSION_BLUEPRINTS, ...SPLIT_BLUEPRINTS]) {
      for (const slot of bp.slots.filter((s) => s.block === 'main')) {
        const fallback = slot.choices.some((id) => {
          const p = PROGRESSIONS.find((x) => x.id === id);
          return p !== undefined && !p.unlockAt && isProgressionAvailable(p, []);
        });
        expect(fallback, `${bp.id}: ${slot.choices.join(',')}`).toBe(true);
      }
    }
  });

  it('only let a drill replace a bodyweight drill of the same area, and only with equipment (D-29)', () => {
    for (const drills of [WARMUP_DRILLS, COOLDOWN_DRILLS]) {
      for (const d of drills.filter((x) => x.replaces)) {
        const target = drills.find((x) => x.id === d.replaces);
        expect(target, d.id).toBeDefined();
        expect(target!.requires, d.id).toBeUndefined();
        expect(target!.area, d.id).toBe(d.area);
        expect(d.requires?.length, d.id).toBeGreaterThan(0);
      }
    }
  });

  it('have warm-up and cool-down drills with unique ids and a general drill each', () => {
    for (const drills of [WARMUP_DRILLS, COOLDOWN_DRILLS]) {
      expect(new Set(drills.map((d) => d.id)).size).toBe(drills.length);
      expect(drills.some((d) => d.area === 'general')).toBe(true);
    }
  });
});

describe('« Comment faire » sheets (D-28)', () => {
  // Sheets are keyed by rung, dumbbell exercise or drill id: those ids must not collide.
  const owners = [
    ...PROGRESSIONS.flatMap((p) => p.steps.map((s) => s.id)),
    ...LOADED_EXERCISES.map((e) => e.id),
    ...WARMUP_DRILLS.map((d) => d.id),
    ...COOLDOWN_DRILLS.map((d) => d.id),
  ];

  it('key on ids that are unique across rungs, dumbbell exercises and drills', () => {
    expect(new Set(owners).size).toBe(owners.length);
  });

  it('exist for every rung, dumbbell exercise and drill, with steps and mistakes', () => {
    for (const id of owners) {
      const sheet = HOW_TO[id];
      expect(sheet, `missing sheet: ${id}`).toBeDefined();
      expect(sheet!.setup.trim(), id).not.toBe('');
      expect(sheet!.steps.length, id).toBeGreaterThanOrEqual(2);
      expect(sheet!.mistakes.length, id).toBeGreaterThanOrEqual(1);
      for (const text of [...sheet!.steps, ...sheet!.mistakes, sheet!.breathing ?? 'x', sheet!.safety ?? 'x']) {
        expect(text.trim(), id).not.toBe('');
      }
    }
  });

  it('have no orphan: every sheet belongs to the catalog', () => {
    const known = new Set(owners);
    for (const id of Object.keys(HOW_TO)) expect(known.has(id), `orphan sheet: ${id}`).toBe(true);
  });
});
