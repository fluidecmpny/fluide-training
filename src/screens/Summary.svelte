<script lang="ts">
  // After a session: what was done, and what changes in the programme.
  import NewMedals from '../components/NewMedals.svelte';
  import SunFigure from '../components/SunFigure.svelte';
  import { newMedals, newRecords, type ProgressEvent } from '../lib/engine';
  import type { SessionRecord } from '../lib/session/types';
  import type { StoredData } from '../lib/storage/storage';

  interface Props {
    record: SessionRecord;
    /** What medals and records are read from. The history already ends with `record` when a set was logged (app.svelte.ts). */
    source: Pick<StoredData, 'history' | 'retests' | 'rhythm'>;
    onClose: () => void;
  }
  let { record, source, onClose }: Props = $props();

  // Records beaten today (D-35), against the sessions before this one.
  const before = $derived(record.exercises.length > 0 ? source.history.slice(0, -1) : source.history);
  const beaten = $derived(newRecords(before, record));
  const earned = $derived(newMedals({ ...source, history: before }, source));
  const recordText = (exerciseId: string) =>
    beaten
      .filter((r) => r.exerciseId === exerciseId)
      .map((r) => (r.kind === 'load' ? `Record de charge : ${r.loadKg} kg` : `Record ! ${r.best} au lieu de ${r.previous}`))
      .join(' · ');

  const EVENT_TEXT: Record<ProgressEvent, string> = {
    target_up: 'Objectif relevé pour la prochaine fois',
    step_up: 'Niveau suivant débloqué !',
    load_up: 'Charge augmentée la prochaine fois',
    hold: 'Même objectif la prochaine fois',
    deload: 'Objectif allégé pour repartir',
    step_down: 'Retour au niveau précédent pour consolider',
    maxed: 'Sommet de l’échelle atteint',
  };
  const positive = (e: ProgressEvent) => e === 'target_up' || e === 'step_up' || e === 'load_up' || e === 'maxed';
</script>

<section class="stack summary">
  {#if record.exercises.length === 0}
    <h1>Séance enregistrée</h1>
    <p class="muted">Aucune série n'a été faite : rien n'a changé dans ton programme.</p>
  {:else}
    <div class="hero top">
      <div class="sun"><SunFigure /></div>
      <h1>Séance enregistrée</h1>
      {#if beaten.length > 0}<p class="muted">{beaten.length} record{beaten.length > 1 ? 's' : ''} battu{beaten.length > 1 ? 's' : ''}</p>{/if}
    </div>
    <NewMedals medals={earned} />
  {/if}
  <ul>
    {#each record.exercises as e (e.exerciseId)}
      <li>
        <div class="row">
          <strong>{e.name}</strong>
          <span class="muted">{e.values.join(' · ')}{#if e.metric === 'seconds'}{' '}s{/if}{#if e.loadKg !== undefined}{' · '}{e.loadKg} kg{/if}</span>
        </div>
        {#if recordText(e.exerciseId)}<p class="record">{recordText(e.exerciseId)}</p>{/if}
        <p class="small" class:muted={!positive(e.event)}>{EVENT_TEXT[e.event]}</p>
      </li>
    {/each}
  </ul>
  <div class="spacer"></div>
  <button class="btn btn-primary big" onclick={onClose}>Retour au programme</button>
</section>

<style>
  .summary {
    flex: 1;
  }
  .top {
    position: relative;
    overflow: hidden;
    margin-inline: -0.5rem;
    padding: 13rem 1.25rem 1.25rem;
  }
  .sun {
    position: absolute;
    top: 0;
    right: -16px;
    width: 230px;
    height: 230px;
  }
  .top h1,
  .top p {
    position: relative;
    margin: 0;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    padding: 0.75rem 0;
  }
  li + li {
    border-top: 1px solid var(--border);
  }
  .row {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    font-variant-numeric: tabular-nums;
  }
  .row span {
    text-align: right;
  }
  li p {
    margin: 0.15rem 0 0;
  }
  .record {
    color: var(--accent-text);
    font-weight: 700;
  }
</style>
