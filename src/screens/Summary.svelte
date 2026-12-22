<script lang="ts">
  // After a session: what was done, and what changes in the programme.
  import { newRecords, type ProgressEvent } from '../lib/engine';
  import type { SessionRecord } from '../lib/session/types';

  interface Props {
    record: SessionRecord;
    /** The whole history: it already ends with `record` when a set was logged (app.svelte.ts). */
    history: readonly SessionRecord[];
    onClose: () => void;
  }
  let { record, history, onClose }: Props = $props();

  // Records beaten today (D-35), against the sessions before this one.
  const before = $derived(record.exercises.length > 0 ? history.slice(0, -1) : history);
  const beaten = $derived(newRecords(before, record));
  const recordText = (exerciseId: string) =>
    beaten
      .filter((r) => r.exerciseId === exerciseId)
      .map((r) => (r.kind === 'load' ? `Record de charge : ${r.loadKg} kg` : `Record ! ${r.best} au lieu de ${r.previous}`))
      .join(' · ');

  const EVENT_TEXT: Record<ProgressEvent, string> = {
    target_up: 'Objectif relevé pour la prochaine fois',
    step_up: 'Variante suivante débloquée !',
    load_up: 'Charge augmentée la prochaine fois',
    hold: 'Même objectif la prochaine fois',
    deload: 'Objectif allégé pour repartir',
    step_down: 'Retour à la variante précédente pour consolider',
    maxed: 'Sommet de l’échelle atteint',
  };
  const positive = (e: ProgressEvent) => e === 'target_up' || e === 'step_up' || e === 'load_up' || e === 'maxed';
</script>

<section class="stack summary">
  <h1>Séance enregistrée</h1>
  {#if record.exercises.length === 0}
    <p class="muted">Aucune série n'a été faite : rien n'a changé dans ton programme.</p>
  {/if}
  {#each record.exercises as e (e.exerciseId)}
    <div class="card">
      <strong>{e.name}</strong>
      <p class="muted small">{e.values.join(' · ')} {e.metric === 'seconds' ? 's' : 'reps'}{#if e.loadKg !== undefined} · {e.loadKg} kg{/if}</p>
      {#if recordText(e.exerciseId)}<p class="record">{recordText(e.exerciseId)}</p>{/if}
      <p class="event" class:positive={positive(e.event)}>{EVENT_TEXT[e.event]}</p>
    </div>
  {/each}
  <div class="spacer"></div>
  <button class="btn btn-primary" onclick={onClose}>Retour au programme</button>
</section>

<style>
  .summary {
    flex: 1;
  }
  .card p {
    margin: 0.25rem 0 0;
  }
  .record {
    color: var(--accent-text);
    font-weight: 700;
  }
  .event.positive {
    color: var(--accent-text);
  }
</style>
