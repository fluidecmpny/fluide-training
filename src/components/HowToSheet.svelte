<script lang="ts">
  // « Comment faire » sheet (D-28): full screen, scrolls on its own, closes with one big button.
  // It never pauses anything underneath: the rest timer keeps running (timestamps, flow.ts).
  import { onDestroy, onMount } from 'svelte';
  import type { ExerciseGuide } from '../lib/engine';

  interface Props {
    guide: ExerciseGuide;
    /** How far to push each set. Only said during a session: a max test goes further. */
    effort?: string;
    onclose: () => void;
  }
  let { guide, effort, onclose }: Props = $props();

  // Lock the page behind the sheet, so that scrolling the sheet never scrolls the screen below.
  let previousOverflow = '';
  onMount(() => {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  });
  onDestroy(() => {
    document.body.style.overflow = previousOverflow;
  });

  function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') onclose();
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="howto-title">
  <div class="sheet-inner stack">
    <header>
      <p class="label">Comment faire</p>
      <h2 id="howto-title" class="wide">{guide.name}</h2>
      <p class="headline">{guide.cue}</p>
    </header>

    <section>
      <h3>Placement</h3>
      <p>{guide.howTo.setup}</p>
    </section>

    <section>
      <h3>Mouvement</h3>
      <ol>
        {#each guide.howTo.steps as step, i (i)}
          <li>{step}</li>
        {/each}
      </ol>
    </section>

    {#if effort}
      <section>
        <h3>Effort</h3>
        <p>{effort}</p>
      </section>
    {/if}

    {#if guide.howTo.breathing}
      <section>
        <h3>Respiration</h3>
        <p>{guide.howTo.breathing}</p>
      </section>
    {/if}

    <section>
      <h3>Erreurs fréquentes</h3>
      <ul>
        {#each guide.howTo.mistakes as mistake, i (i)}
          <li>{mistake}</li>
        {/each}
      </ul>
    </section>

    {#if guide.howTo.safety}
      <section class="notice safety">
        <h3>Sécurité</h3>
        <p>{guide.howTo.safety}</p>
      </section>
    {/if}

    {#if guide.easier || guide.harder}
      <section class="muted small">
        {#if guide.easier}<p>Plus facile : <strong>{guide.easier}</strong></p>{/if}
        {#if guide.harder}<p>Plus dur : <strong>{guide.harder}</strong></p>{/if}
      </section>
    {/if}

    <button class="btn btn-primary" onclick={onclose}>Fermer</button>
  </div>
</div>

<style>
  .sheet {
    z-index: 50;
  }
  header p,
  header h2 {
    margin: 0;
  }
  h2 {
    font-size: 1.8rem;
    margin: 0.25rem 0 0.5rem;
  }
  .headline {
    color: var(--muted);
    font-size: 1.1rem;
  }
  h3 {
    margin: 0.25rem 0 0.3rem;
  }
  section p {
    margin: 0 0 0.25rem;
    line-height: 1.5;
  }
  ol,
  ul {
    margin: 0;
    padding-left: 1.4rem;
    line-height: 1.5;
  }
  li + li {
    margin-top: 0.35rem;
  }
  .safety h3 {
    margin-top: 0;
  }
</style>
