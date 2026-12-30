<script lang="ts">
  // Sessions a week and duration, shared by the bilan and the settings (D-47).
  import { SESSION_MINUTES, SPLIT_FROM_SESSIONS, type SessionMinutes } from '../lib/engine';

  interface Props {
    sessionsPerWeek: number;
    sessionMinutes: SessionMinutes;
    /** A joint pain was reported in the health questions. */
    pain: boolean;
  }
  let { sessionsPerWeek = $bindable(), sessionMinutes = $bindable(), pain }: Props = $props();
</script>

<p class="muted">Séances par semaine</p>
<div class="segmented" role="group" aria-label="Séances par semaine">
  {#each [2, 3, 4, 5, 6] as n (n)}
    <button class="choice" aria-pressed={sessionsPerWeek === n} onclick={() => (sessionsPerWeek = n)}>{n}</button>
  {/each}
</div>
{#if sessionsPerWeek >= SPLIT_FROM_SESSIONS}
  <p class="muted small">Tes séances alternent le haut et le bas du corps, pour que chaque moitié récupère.</p>
  <!-- A warning, never a block (D-47). The bilan asks the rhythm before the tests: the level is not known yet. -->
  <p class="notice small">
    {#if pain}
      Tu as signalé une douleur : commence plutôt par 2 ou 3 séances, et augmente quand elle a disparu.
    {:else}
      Tu débutes ou tu reprends ? Commence plutôt par 3 séances, et augmente dans quelques semaines dans Réglages.
    {/if}
  </p>
{:else}
  <p class="muted small">Quand c'est possible, laisse un jour de repos entre deux séances.</p>
{/if}
<p class="muted">Durée d'une séance, en minutes</p>
<div class="segmented" role="group" aria-label="Durée d'une séance">
  {#each SESSION_MINUTES as m (m)}
    <button class="choice" aria-pressed={sessionMinutes === m} onclick={() => (sessionMinutes = m)}>{m}</button>
  {/each}
</div>
