<script lang="ts">
  // Progress sheet of one exercise (D-35), opened from the Progrès tab: the record on the
  // current variant, the curve, the whole ladder with the records left on easier rungs (D-62), and « Comment faire ».
  // Full screen like the « Comment faire » sheet, which opens on top of it.
  import { onDestroy, onMount } from 'svelte';
  import HowToSheet from './HowToSheet.svelte';
  import ProgressChart from './ProgressChart.svelte';
  import { EQUIPMENT_NAMES, exerciseGuide, exerciseRecords, ladderRungs, progressSeries, type ExerciseGuide, type ExerciseOverview, type LadderRung, type MaxTest, type Programme, type RecordedSession } from '../lib/engine';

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
    records.variants.find((v) => (row.loadKg !== undefined || v.name === row.name) && v.metric === row.metric && v.loadKg === row.loadKg),
  );
  // Hardest rung on top: one climbs. For reading only: touching a rung opens its sheet, never moves the user.
  const ladder = $derived(ladderRungs(programme, row.exerciseId).reverse());
  const canClimb = $derived(ladder.some((r) => r.position === 'ahead' && r.missing.length === 0));
  function rungNote(r: LadderRung): string {
    if (r.position === 'current') {
      if (canClimb) return `Tu es ici. Tiens ${row.rangeTop}${row.metric === 'seconds' ? ' s' : ''} à chaque série pour monter`;
      return ladder[0] === r ? "Tu es ici, au sommet de l'échelle" : 'Tu es ici, au dernier niveau possible avec ton matériel';
    }
    const best = records.variants.find((v) => v.name === r.name);
    const record = best ? `Record : ${best.best} ${unit(best.metric)}` : '';
    const needs = r.missing.length > 0 ? `Matériel : ${r.missing.map((e) => EQUIPMENT_NAMES[e]).join(', ')}` : '';
    return [record, needs].filter(Boolean).join(' · ');
  }
  // One axis: only the sessions in the current unit. Some ladders change unit on the way
  // (a hold in seconds, then reps): the curve restarts with the reps.
  const points = $derived(progressSeries(history, row.exerciseId).filter((p) => p.metric === row.metric).slice(-CURVE_SESSIONS));
  const guide = $derived(exerciseGuide(programme, row.exerciseId));
  let openGuide = $state<ExerciseGuide | null>(null);

  const unit = (metric: 'reps' | 'seconds') => (metric === 'seconds' ? 's' : 'rép.');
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
  <div class="sheet-inner stack">
    <header>
      <p class="label">{row.ladderName ?? 'Haltères'}{#if row.rung !== undefined}{' · '}niveau {row.rung}/{row.rungCount}{/if}</p>
      <h2 id="progress-title" class="wide">{row.name}</h2>
    </header>

    <section class="hero record">
      <h3>Record{#if row.loadKg !== undefined}{' '}à {row.loadKg} kg{/if}</h3>
      {#if current}
        <p class="best"><strong class="wide">{current.best}</strong> {unit(current.metric)}<span class="muted small">{' · '}le {fmt(current.date)}</span></p>
      {:else}
        <p class="muted">Pas encore de série sur {row.loadKg !== undefined ? 'cette charge' : 'ce niveau'}.</p>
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

    {#if ladder.length > 0}
      <section>
        <h3>L'échelle</h3>
        <p class="muted small">Du plus dur au plus facile. Touche un niveau pour voir comment le faire.</p>
        <ol class="ladder" reversed>
          {#each ladder as r (r.stepId)}
            {@const note = rungNote(r)}
            <li class={r.position} class:missing={r.missing.length > 0}>
              <button class="line" disabled={!r.guide} aria-current={r.position === 'current' ? 'step' : undefined} onclick={() => (openGuide = r.guide)}>
                <span class="mark" aria-hidden="true">
                  {#if r.position === 'passed' && r.missing.length === 0}<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" /></svg>{/if}
                </span>
                <span class="grow">
                  {r.name}{#if r.position === 'passed' && r.missing.length === 0}<span class="sr-only">, passé</span>{/if}
                  {#if note}<span class="note small">{note}</span>{/if}
                </span>
              </button>
            </li>
          {/each}
        </ol>
      </section>
    {/if}

    {#if guide}
      <button class="btn" onclick={() => (openGuide = guide)}>Comment faire</button>
    {/if}
    <button class="btn btn-primary" onclick={onclose}>Fermer</button>
  </div>
</div>
{#if openGuide}
  <HowToSheet guide={openGuide} onclose={() => (openGuide = null)} />
{/if}

<style>
  .sheet {
    z-index: 40;
  }
  header p,
  header h2 {
    margin: 0;
  }
  h2 {
    font-size: 1.8rem;
    margin-top: 0.25rem;
  }
  h3 {
    margin: 0 0 0.4rem;
  }
  .record {
    padding: 1.1rem 1.25rem;
  }
  .record p {
    margin: 0;
  }
  .best {
    font-size: 1.2rem;
    font-variant-numeric: tabular-nums;
  }
  .best strong {
    font-size: 3.4rem;
    line-height: 1.1;
  }
  .ladder {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .ladder li + li {
    border-top: 1px solid var(--border);
  }
  .note {
    display: block;
    color: var(--muted);
    font-weight: 400;
  }
  /* Orange = done or here; the rest of the climb stays quiet (CHARTE.md). */
  .ahead .grow,
  .missing .grow {
    color: var(--muted);
  }
  .current .grow {
    font-weight: 700;
  }
  .mark {
    flex: none;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 2px solid var(--border);
  }
  .passed:not(.missing) .mark {
    border: none;
    background: var(--accent);
  }
  .current .mark {
    border: 7px solid var(--accent);
  }
  .mark svg {
    display: block;
    fill: none;
    stroke: var(--accent-ink);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
</style>
