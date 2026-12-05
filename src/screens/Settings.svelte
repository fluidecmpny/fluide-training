<script lang="ts">
  // Settings tab (D-13). Holds "Refaire le bilan", moved from the home screen.
  // S05 adds here: theme Sombre · Clair · Auto (D-14) and export / import.
  import { GOAL_PARAMS } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';

  interface Props {
    app: AppState;
  }
  let { app }: Props = $props();

  const programme = $derived(app.data.programme);
  let confirmRestart = $state(false);
</script>

{#if programme}
  <section class="stack">
    <h1>Réglages</h1>

    <div class="card stack">
      <h2>Programme</h2>
      <dl>
        <dt>Objectif</dt>
        <dd>{GOAL_PARAMS[programme.goal].label}</dd>
        <dt>Rythme</dt>
        <dd>{programme.sessionsPerWeek} séances / semaine</dd>
        <dt>Durée</dt>
        <dd>{programme.sessionMinutes} min</dd>
        <dt>Dernier bilan</dt>
        <dd>{new Date(`${programme.lastAssessedAt}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</dd>
      </dl>

      {#if confirmRestart}
        <p>Refaire le bilan remplace ton programme actuel. Ton historique est conservé.</p>
        <button class="btn btn-danger" onclick={() => app.restartAssessment()}>Refaire le bilan</button>
        <button class="btn btn-ghost" onclick={() => (confirmRestart = false)}>Annuler</button>
      {:else}
        <button class="btn" onclick={() => (confirmRestart = true)}>Refaire le bilan</button>
      {/if}
    </div>
  </section>
{/if}

<style>
  h2 {
    margin: 0;
    font-size: 1.1rem;
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.5rem 1rem;
    margin: 0;
  }
  dt {
    color: var(--muted);
  }
  dd {
    margin: 0;
    text-align: right;
  }
</style>
