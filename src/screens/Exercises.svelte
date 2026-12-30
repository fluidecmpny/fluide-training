<script lang="ts">
  // Progrès tab (D-34): the path travelled. The month calendar, the medals (D-71), then where the user stands on
  // each exercise; a row opens its progress sheet (record, curve, « Comment faire », D-35).
  // The file keeps its name (no renaming without agreement); only the tab label changed.
  import MedalShelf from '../components/MedalShelf.svelte';
  import MonthCalendar from '../components/MonthCalendar.svelte';
  import ProgressSheet from '../components/ProgressSheet.svelte';
  import { exerciseOverview, maxTests, medals, programmeExercises, type ExerciseOverview, type ExerciseStatus } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';

  interface Props {
    app: AppState;
  }
  let { app }: Props = $props();

  const programme = $derived(app.data.programme);
  const rows = $derived(
    programme ? programmeExercises(programme).map((id) => exerciseOverview(programme, app.data.history, id)) : [],
  );

  let openRow = $state<ExerciseOverview | null>(null);

  // Ready ones come first, in the panel of the screen. Only what asks for attention gets a word.
  const ready = $derived(rows.filter((r) => r.status === 'ready'));
  const others = $derived(rows.filter((r) => r.status !== 'ready'));
  const NOTES: Partial<Record<ExerciseStatus, string>> = { stuck: 'Ça coince', maxed: 'Sommet atteint' };

  /** Reps are not said, as on the home screen: only seconds are. */
  function unit(metric: 'reps' | 'seconds'): string {
    return metric === 'seconds' ? ' s' : '';
  }
</script>

{#snippet mark(row: ExerciseOverview)}
  {#if row.rung !== undefined && row.rungCount !== undefined}
    <!-- The ladder as stairs, filled up to the current rung (CHARTE.md). -->
    <span class="stairs" role="img" aria-label="Niveau {row.rung} sur {row.rungCount}">
      {#each Array.from({ length: row.rungCount }, (_, i) => i) as i (i)}
        <span class:done={i < row.rung} style:height={`${25 + (75 * i) / Math.max(1, row.rungCount - 1)}%`}></span>
      {/each}
    </span>
  {:else if row.loadKg !== undefined}
    <strong class="load">{row.loadKg} kg</strong>
  {/if}
{/snippet}

{#if programme}
  <section class="stack">
    <h1>Progrès</h1>
    <MonthCalendar history={app.trainingDays} />
    <MedalShelf medals={medals(app.data)} />

    {#if ready.length > 0}
      <div class="hero ready">
        <h2 class="wide">Prêt{ready.length > 1 ? 's' : ''} à monter</h2>
        {#each ready as row (row.exerciseId)}
          <button class="line" onclick={() => (openRow = row)}>
            <span class="grow">
              {row.name}
              <span class="muted small">Tiens {row.rangeTop}{unit(row.metric)} à chaque série</span>
            </span>
            {@render mark(row)}
          </button>
        {/each}
      </div>
    {/if}

    {#if others.length > 0}
      <div>
        <h2>En cours</h2>
        <p class="muted small rule">En haut de la fourchette à chaque série, tu passes à la suite : niveau plus dur ou charge plus lourde.</p>
        <div class="list">
          {#each others as row (row.exerciseId)}
            <button class="line" onclick={() => (openRow = row)}>
              <span class="grow">
                {row.name}
                <span class="muted small">
                  {#if NOTES[row.status]}<span class="note" class:stuck={row.status === 'stuck'}>{NOTES[row.status]}</span>{' · '}{/if}Objectif {row.target}{unit(row.metric)}{#if row.target < row.rangeTop}, monte à {row.rangeTop}{unit(row.metric)}{/if}
                </span>
              </span>
              {@render mark(row)}
            </button>
          {/each}
        </div>
      </div>
    {/if}
  </section>
  {#if openRow}
    <ProgressSheet {programme} history={app.data.history} row={openRow} lastMax={maxTests(app.data.assessment, app.data.retests, openRow.exerciseId).at(-1)} onclose={() => (openRow = null)} />
  {/if}
{/if}

<style>
  h1 {
    margin: 0;
  }
  .stack {
    gap: 1.5rem;
  }
  .ready {
    margin-inline: -0.5rem;
    padding: 1.25rem 1.25rem 0.6rem;
    --border: color-mix(in srgb, var(--accent) 32%, var(--hero));
  }
  .ready h2 {
    font-size: 1.4rem;
    margin-bottom: 0.25rem;
  }
  .rule {
    margin: 0 0 0.4rem;
  }
  .list .line {
    border-top: 1px solid var(--border);
  }
  .line {
    min-height: 68px;
  }
  .grow {
    font-weight: 600;
    line-height: 1.3;
  }
  .grow > .small {
    display: block;
    font-weight: 400;
    font-variant-numeric: tabular-nums;
  }
  .note {
    font-weight: 600;
    color: var(--text);
  }
  .note.stuck {
    color: var(--warn);
  }
  .stairs {
    flex: none;
    height: 28px;
    display: flex;
    align-items: flex-end;
    gap: 3px;
  }
  .stairs span {
    width: 6px;
    border-radius: 2px;
    background: var(--border);
  }
  .stairs span.done {
    background: var(--accent);
  }
  .load {
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
</style>
