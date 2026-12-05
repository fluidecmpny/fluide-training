<script lang="ts">
  // Programme overview: what the next session holds, and the button to start it.
  import { GOAL_PARAMS, prescribe } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';
  import { localToday } from '../lib/platform';

  interface Props {
    app: AppState;
  }
  let { app }: Props = $props();

  // Guarded: this screen may be re-evaluated once more right after the programme is reset.
  const programme = $derived(app.data.programme);
  const params = $derived(GOAL_PARAMS[programme?.goal ?? 'hypertrophy']);
  const nextTemplateId = $derived(programme ? (programme.weekPlan[app.data.history.length % programme.weekPlan.length] ?? 'A') : 'A');
  const session = $derived(programme ? prescribe(programme, nextTemplateId) : []);
  const sessionsDone = $derived(app.data.history.length);

  let confirmRestart = $state(false);

  function unit(metric: 'reps' | 'seconds'): string {
    return metric === 'seconds' ? 's' : 'reps';
  }
</script>

{#if programme}
<section class="stack home">
  <header>
    <p class="muted small">Objectif · {params.label} · {programme.sessionsPerWeek} séances / semaine</p>
    <h1>Prochaine séance</h1>
    {#if sessionsDone > 0}
      <p class="muted small">{sessionsDone} séance{sessionsDone > 1 ? 's' : ''} réalisée{sessionsDone > 1 ? 's' : ''}</p>
    {/if}
  </header>

  {#if programme.conservative}
    <p class="notice">Mode prudent : tu as signalé une douleur. Arrête tout exercice qui la réveille.</p>
  {/if}
  {#if programme.goal === 'toning'}
    <p class="notice small">Rappel : pour affiner la silhouette, l'alimentation compte davantage que l'entraînement.</p>
  {/if}

  <ol class="card exercises">
    {#each session as rx (rx.exerciseId)}
      <li>
        <span class="name">{rx.name}</span>
        <span class="dose">
          {rx.sets} × {rx.target} {unit(rx.metric)}{#if rx.loadKg !== undefined} · {rx.loadKg} kg{/if}
        </span>
      </li>
    {/each}
  </ol>
  <p class="muted small">
    {#if params.format === 'circuit'}
      Circuit : enchaîne les exercices, {params.roundRestSeconds} s de repos entre les tours.
    {:else}
      Repos : {params.restSeconds} s entre les séries.
    {/if}
  </p>

  <div class="spacer"></div>

  <!-- An active session always takes over the screen (App.svelte), so there is no "resume" here. -->
  <button class="btn btn-primary" onclick={() => app.startSession(localToday())}>Commencer la séance</button>

  {#if confirmRestart}
    <div class="card stack">
      <p>Refaire le bilan remplace ton programme actuel. Ton historique est conservé.</p>
      <button class="btn btn-danger" onclick={() => app.restartAssessment()}>Refaire le bilan</button>
      <button class="btn btn-ghost" onclick={() => (confirmRestart = false)}>Annuler</button>
    </div>
  {:else}
    <button class="btn btn-ghost" onclick={() => (confirmRestart = true)}>Refaire le bilan</button>
  {/if}
</section>
{/if}

<style>
  .home {
    flex: 1;
  }
  .exercises {
    margin: 0;
    padding: 0.25rem 1rem;
    list-style: none;
  }
  .exercises li {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.8rem 0;
    border-bottom: 1px solid var(--border);
  }
  .exercises li:last-child {
    border-bottom: none;
  }
  .dose {
    color: var(--muted);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
</style>
