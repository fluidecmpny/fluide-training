<script lang="ts">
  // Progrès tab (D-34): the path travelled. The month calendar, then where the user stands on
  // each exercise; a row opens its progress sheet (record, curve, « Comment faire », D-35).
  // The file keeps its name (no renaming without agreement); only the tab label changed.
  import MonthCalendar from '../components/MonthCalendar.svelte';
  import ProgressSheet from '../components/ProgressSheet.svelte';
  import { exerciseOverview, maxTests, programmeExercises, type ExerciseOverview, type ExerciseStatus } from '../lib/engine';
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

  // `steady` has no badge: nothing to report.
  const BADGES: Record<Exclude<ExerciseStatus, 'steady'>, string> = {
    ready: 'Prêt à monter',
    progressing: 'En progrès',
    stuck: 'Ça coince',
    maxed: 'Sommet atteint',
  };

  function unit(metric: 'reps' | 'seconds'): string {
    return metric === 'seconds' ? 's' : 'reps';
  }
</script>

{#if programme}
  <section class="stack">
    <h1>Progrès</h1>
    <MonthCalendar history={app.trainingDays} />
    <p class="muted small">
      Atteins le haut de la fourchette sur toutes les séries pour passer à la variante suivante{#if rows.some((r) => r.kind === 'loaded')}, ou ajouter de la charge{/if}.
    </p>

    <ul class="list">
      {#each rows as row (row.exerciseId)}
        <li>
          <button class="card row" onclick={() => (openRow = row)} aria-label="{row.name} : ma progression">
          <div class="head">
            <div>
              <p class="muted small family">{row.ladderName ?? 'Haltères'}</p>
              <p class="name">{row.name}</p>
            </div>
            {#if row.status !== 'steady'}
              <span class="badge {row.status}">{BADGES[row.status]}</span>
            {/if}
          </div>

          {#if row.rung !== undefined && row.rungCount !== undefined}
            <div class="ladder" aria-label="Variante {row.rung} sur {row.rungCount}">
              {#each Array.from({ length: row.rungCount }, (_, i) => i) as i (i)}
                <span class="rung" class:done={i < row.rung}></span>
              {/each}
            </div>
          {/if}

          <p class="dose">
            {#if row.rung !== undefined}Variante {row.rung}/{row.rungCount} · {/if}
            {#if row.loadKg !== undefined}{row.loadKg} kg · {/if}
            objectif {row.target} {unit(row.metric)} par série
            <span class="muted">(jusqu'à {row.rangeTop})</span>
          </p>
          <p class="muted small more">Ma progression ›</p>
          </button>
        </li>
      {/each}
    </ul>
  </section>
  {#if openRow}
    <ProgressSheet {programme} history={app.data.history} row={openRow} lastMax={maxTests(app.data.assessment, app.data.retests, openRow.exerciseId).at(-1)} onclose={() => (openRow = null)} />
  {/if}
{/if}

<style>
  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .row {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    width: 100%;
    text-align: left;
    font: inherit;
    color: inherit;
    cursor: pointer;
  }
  .more {
    margin: 0;
    color: var(--accent-text);
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.75rem;
  }
  .head p {
    margin: 0;
  }
  .family {
    text-transform: uppercase;
    letter-spacing: 0.04em;
    font-size: 0.75rem;
  }
  .name {
    font-weight: 600;
    font-size: 1.1rem;
  }
  .badge {
    flex-shrink: 0;
    font-size: 0.8rem;
    font-weight: 600;
    padding: 0.25rem 0.6rem;
    border-radius: 999px;
    border: 1px solid currentColor;
    white-space: nowrap;
  }
  /* Ready = the next session can move up: filled, so it stands out from "in progress". */
  .badge.ready {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--accent-ink);
  }
  .badge.progressing {
    color: var(--accent-text);
  }
  .badge.stuck {
    color: var(--warn);
  }
  .badge.maxed {
    color: var(--text);
  }
  .ladder {
    display: flex;
    gap: 4px;
  }
  .rung {
    flex: 1;
    height: 6px;
    border-radius: 3px;
    background: var(--surface-2);
  }
  .rung.done {
    background: var(--accent);
  }
  .dose {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
</style>
