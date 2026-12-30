<script lang="ts">
  // Medals just earned (D-71), at the end of a session or of a re-test. Nothing when there are none.
  import MedalMark from './MedalMark.svelte';
  import type { Medal } from '../lib/engine';

  interface Props {
    medals: readonly Medal[];
  }
  let { medals }: Props = $props();
</script>

{#if medals.length > 0}
  <ul aria-label={medals.length > 1 ? 'Nouvelles médailles' : 'Nouvelle médaille'}>
    {#each medals as medal (medal.id)}
      <li>
        <MedalMark {medal} />
        <span><span class="muted small">Nouvelle médaille</span><strong>{medal.name}</strong></span>
      </li>
    {/each}
  </ul>
{/if}

<style>
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.75rem;
  }
  li {
    display: flex;
    align-items: center;
    gap: 0.9rem;
  }
  li span span,
  strong {
    display: block;
    line-height: 1.3;
  }
</style>
