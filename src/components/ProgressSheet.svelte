<script lang="ts">
  // Progress sheet of one exercise (D-35), opened from the Progrès tab: the record on the
  // current variant, the curve, the records left on easier variants, and « Comment faire ».
  // Full screen like the « Comment faire » sheet, which opens on top of it.
  import { onDestroy, onMount } from 'svelte';
  import HowToSheet from './HowToSheet.svelte';
  import ProgressChart from './ProgressChart.svelte';
  import { exerciseGuide, exerciseRecords, progressSeries, type ExerciseGuide, type ExerciseOverview, type MaxTest, type Programme, type RecordedSession } from '../lib/engine';

  interface Props {
    programme: Programme;
    history: readonly RecordedSession[];
    row: ExerciseOverview;
    /** Last max test on this ladder, bilan or re-test. Out of the record and the curve (D-46). */
    lastMax?: MaxTest | undefined;
    onclose: () => void;
  }
  let { programme, history, row, lastMax, onclose }: Props = $props();

  // Sessions shown on the curve: beyond that, the oldest points would be crushed together.
  const CURVE_SESSIONS = 24;
  // Fewer points draw a line that says nothing yet.
  const CURVE_MIN_POINTS = 3;

  const records = $derived(exerciseRecords(history, row.exerciseId));
  const current = $derived(
    records.variants.find((v) => v.name === row.name && v.metric === row.metric && v.loadKg === row.loadKg),
  );
  const earlier = $derived(row.kind === 'ladder' ? records.variants.filter((v) => v.name !== row.name) : []);
  // One axis: only the sessions in the current unit. Some ladders change unit on the way
  // (a hold in seconds, then reps): the curve restarts with the reps.
  const points = $derived(progressSeries(history, row.exerciseId).filter((p) => p.metric === row.metric).slice(-CURVE_SESSIONS));
  const guide = $derived(exerciseGuide(programme, row.exerciseId));
  let openGuide = $state<ExerciseGuide | null>(null);

  const unit = (metric: 'reps' | 'seconds') => (metric === 'seconds' ? 's' : 'reps');
  const fmt = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

  let previousOverflow = '';
  onMount(() => {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  });
  onDestroy(() => {
    document.body.style.overflow = previousOverflow;
  });
  function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape' && !openGuide) onclose();
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="progress-title">
  <div class="inner stack">
    <header>
      <p class="label">{row.ladderName ?? 'Haltères'}{#if row.rung !== undefined}{' · '}variante {row.rung}/{row.rungCount}{/if}</p>
      <h2 id="progress-title">{row.name}</h2>
    </header>

    <section class="card record">
      <h3>Record{#if row.loadKg !== undefined}{' '}à {row.loadKg} kg{/if}</h3>
      {#if current}
        <p class="hero"><strong>{current.best}</strong> {unit(current.metric)}<span class="muted small">{' · '}le {fmt(current.date)}</span></p>
      {:else}
        <p class="muted">Pas encore de série sur {row.loadKg !== undefined ? 'cette charge' : 'cette variante'}.</p>
      {/if}
      {#if records.maxLoadKg !== undefined}
        <p class="muted small">Charge la plus lourde faite : {records.maxLoadKg} kg</p>
      {/if}
      {#if lastMax}
        <p class="muted small">Dernier test max : {lastMax.max} {unit(lastMax.metric)}{#if lastMax.name !== row.name}{' '}({lastMax.name}){/if}, le {fmt(lastMax.date)}</p>
      {/if}
    </section>

    <section>
      <h3>Meilleure série de chaque séance</h3>
      {#if points.length >= CURVE_MIN_POINTS}
        <ProgressChart {points} />
      {:else}
        <p class="muted small">La courbe apparaît après {CURVE_MIN_POINTS} séances comptées en {row.metric === 'seconds' ? 'secondes' : 'répétitions'}.</p>
      {/if}
    </section>

    {#if earlier.length > 0}
      <section>
        <h3>Variantes précédentes</h3>
        <ul class="earlier">
          {#each earlier as v (v.name)}
            <li><span>{v.name}</span><span class="muted">{v.best} {unit(v.metric)}</span></li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if guide}
      <button class="btn" onclick={() => (openGuide = guide)}>Comment faire ?</button>
    {/if}
    <button class="btn btn-primary" onclick={onclose}>Fermer</button>
  </div>
</div>
{#if openGuide}
  <HowToSheet guide={openGuide} onclose={() => (openGuide = null)} />
{/if}

<style>
  .sheet {
    position: fixed;
    inset: 0;
    z-index: 40;
    background: var(--bg);
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }
  .inner {
    max-width: 40rem;
    margin: 0 auto;
    padding: calc(env(safe-area-inset-top) + 1rem) 1.25rem calc(env(safe-area-inset-bottom) + 1.5rem);
  }
  header p,
  header h2 {
    margin: 0;
  }
  h2 {
    font-size: 1.8rem;
    margin-top: 0.25rem;
  }
  .label {
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-size: 0.85rem;
    color: var(--muted);
  }
  h3 {
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
    margin: 0 0 0.4rem;
  }
  .record p {
    margin: 0;
  }
  .hero {
    font-size: 1.2rem;
    font-variant-numeric: tabular-nums;
  }
  .hero strong {
    font-size: 2.4rem;
  }
  .earlier {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .earlier li {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.45rem 0;
    border-bottom: 1px solid var(--border);
    font-variant-numeric: tabular-nums;
  }
  .earlier li:last-child {
    border-bottom: none;
  }
</style>
