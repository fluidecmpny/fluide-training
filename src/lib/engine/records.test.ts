import { describe, expect, it } from 'vitest';
import { exerciseRecords, newRecords, progressSeries, type RecordedExercise, type RecordedSession } from './records';

const push = (name: string, values: number[]): RecordedExercise => ({ exerciseId: 'push', name, metric: 'reps', values });
const curl = (loadKg: number, values: number[]): RecordedExercise => ({ exerciseId: 'curl', name: 'Curl', metric: 'reps', values, loadKg });
const s = (date: string, ...exercises: RecordedExercise[]): RecordedSession => ({ date, exercises });

describe('exerciseRecords', () => {
  it('keeps the best single set per variant, with the first date it was reached', () => {
    const history = [
      s('2026-12-01', push('Pompes inclinées', [10, 9, 8])),
      s('2026-12-03', push('Pompes inclinées', [12, 12, 10])),
      s('2026-12-05', push('Pompes inclinées', [12, 11, 11])),
    ];
    expect(exerciseRecords(history, 'push')).toEqual({
      variants: [{ name: 'Pompes inclinées', metric: 'reps', best: 12, date: '2026-12-03' }],
    });
  });

  it('never compares two variants: a harder one starts its own record', () => {
    const history = [
      s('2026-12-01', push('Pompes inclinées', [15, 15, 15])),
      s('2026-12-03', push('Pompes genoux', [8, 7, 6])),
    ];
    expect(exerciseRecords(history, 'push').variants.map((v) => [v.name, v.best])).toEqual([
      ['Pompes inclinées', 15],
      ['Pompes genoux', 8],
    ]);
  });

  it('keeps one record per load for dumbbells, and the heaviest load done', () => {
    const history = [s('2026-12-01', curl(8, [12, 12])), s('2026-12-03', curl(10, [8, 7])), s('2026-12-05', curl(8, [14]))];
    const records = exerciseRecords(history, 'curl');
    expect(records.variants.map((v) => [v.loadKg, v.best])).toEqual([
      [8, 14],
      [10, 8],
    ]);
    expect(records.maxLoadKg).toBe(10);
  });

  it('ignores exercises removed for the day (no logged set) and other exercises', () => {
    const history = [s('2026-12-01', push('Pompes', []), curl(8, [10]))];
    expect(exerciseRecords(history, 'push')).toEqual({ variants: [] });
  });

  it('reads the history in date order whatever its storage order', () => {
    const history = [s('2026-12-05', push('Pompes', [10])), s('2026-12-01', push('Pompes', [10]))];
    expect(exerciseRecords(history, 'push').variants[0]!.date).toBe('2026-12-01');
  });

  it('does not mix reps and seconds on a variant that shares a name', () => {
    const history = [s('2026-12-01', { exerciseId: 'push', name: 'Planche', metric: 'seconds', values: [30] }, )];
    history.push(s('2026-12-02', { exerciseId: 'push', name: 'Planche', metric: 'reps', values: [5] }));
    expect(exerciseRecords(history, 'push').variants).toHaveLength(2);
  });
});

describe('newRecords', () => {
  const history = [s('2026-12-01', push('Pompes inclinées', [10, 9])), s('2026-12-01', curl(8, [12]))];

  it('flags a better set on the same variant', () => {
    expect(newRecords(history, s('2026-12-03', push('Pompes inclinées', [11, 9])))).toEqual([
      { exerciseId: 'push', kind: 'set', best: 11, previous: 10 },
    ]);
  });

  it('does not flag an equal set', () => {
    expect(newRecords(history, s('2026-12-03', push('Pompes inclinées', [10, 10])))).toEqual([]);
  });

  it('does not flag the first session on a new variant', () => {
    expect(newRecords(history, s('2026-12-03', push('Pompes genoux', [6])))).toEqual([]);
  });

  it('flags a heavier load than ever, but no set record at a load never done', () => {
    expect(newRecords(history, s('2026-12-03', curl(10, [8])))).toEqual([{ exerciseId: 'curl', kind: 'load', loadKg: 10, previous: 8 }]);
  });

  it('keeps the records of a dumbbell exercise renamed since', () => {
    const renamed = { ...curl(8, [20]), name: 'Curl haltères' };
    const before = exerciseRecords(history, 'curl').variants.find((v) => v.loadKg === 8)!.best;
    expect(newRecords(history, s('2026-12-03', renamed))).toEqual([{ exerciseId: 'curl', kind: 'set', best: 20, previous: before }]);
  });

  it('sets nothing on the very first session of an exercise', () => {
    expect(newRecords([], s('2026-12-01', push('Pompes', [10]), curl(8, [12])))).toEqual([]);
  });

  it('skips an exercise removed for the day', () => {
    expect(newRecords(history, s('2026-12-03', push('Pompes inclinées', [])))).toEqual([]);
  });
});

describe('progressSeries', () => {
  it('gives one point per performed session: its best set and the variant done', () => {
    const history = [
      s('2026-12-03', push('Pompes genoux', [6, 5])),
      s('2026-12-01', push('Pompes inclinées', [15, 14])),
      s('2026-12-02', push('Pompes inclinées', [])),
    ];
    expect(progressSeries(history, 'push')).toEqual([
      { date: '2026-12-01', name: 'Pompes inclinées', metric: 'reps', best: 15 },
      { date: '2026-12-03', name: 'Pompes genoux', metric: 'reps', best: 6 },
    ]);
  });

  it('carries the load for dumbbells', () => {
    expect(progressSeries([s('2026-12-01', curl(8, [12]))], 'curl')).toEqual([
      { date: '2026-12-01', name: 'Curl', metric: 'reps', loadKg: 8, best: 12 },
    ]);
  });
});
