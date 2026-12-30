<script lang="ts">
  // One medal (D-71): a disc, orange once earned (« c'est fait », CHARTE.md). Held weeks carry
  // their number, levels the stairs. Decorative: the name is always written next to it.
  import type { Medal } from '../lib/engine';

  interface Props {
    medal: Medal;
  }
  let { medal }: Props = $props();
</script>

<span class="mark" class:earned={medal.earnedOn !== null} aria-hidden="true">
  {#if medal.count === 'weeks'}
    <span class="wide">{medal.goal}</span>
  {:else}
    <svg viewBox="0 0 24 24">
      {#if medal.count === 'sessions'}
        <!-- The sun on the horizon -->
        <path class="fill" d="M6 16a6 6 0 0 1 12 0Z" /><path d="M3 19.5h18M12 4v2.5M4.8 7.8l1.7 1.7M19.2 7.8l-1.7 1.7" />
      {:else if medal.count === 'comebacks'}
        <path d="M9 5 4.5 9.5 9 14M5 9.5h9a5 5 0 0 1 0 10h-4" />
      {:else if medal.count === 'levels'}
        <path class="fill" d="M3.5 15h4v5h-4zM10 10h4v10h-4zM16.5 4h4v16h-4z" />
      {:else if medal.count === 'tops'}
        <path d="M3 20 11 8l8 12ZM11 8V3" /><path class="fill" d="M11 3h6l-1.8 2L17 7h-6z" />
      {:else}
        <circle cx="12" cy="13.5" r="7" /><path d="M12 13.5V9.5M9.5 3h5M12 3v3.5" />
      {/if}
    </svg>
  {/if}
</span>

<style>
  .mark {
    flex: none;
    width: 56px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    border: 2px solid var(--border);
    color: var(--muted);
    font-size: 1.35rem;
    font-variant-numeric: tabular-nums;
  }
  .mark.earned {
    border-color: var(--accent);
    background: var(--accent);
    color: var(--accent-ink);
  }
  svg {
    width: 30px;
    height: 30px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .fill {
    fill: currentColor;
    stroke-width: 1;
  }
</style>
