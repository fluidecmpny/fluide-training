<script lang="ts" module>
  export type Tab = 'home' | 'exercises' | 'settings';
</script>

<script lang="ts">
  // Bottom tab bar (D-13). Hidden during the install guide, the bilan and session mode:
  // App.svelte only renders it on the programme screens.
  interface Props {
    current: Tab;
    onSelect: (tab: Tab) => void;
  }
  let { current, onSelect }: Props = $props();

  const tabs: { id: Tab; label: string; icon: string }[] = [
    // 24×24 stroke icons, drawn inline: no icon dependency.
    { id: 'home', label: 'Accueil', icon: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5' },
    // The 'exercises' id stays (navigation only); the tab became Progrès (D-34).
    { id: 'exercises', label: 'Progrès', icon: 'M5 20V14M10 20V9M15 20V12M20 20V4' },
    {
      id: 'settings',
      label: 'Réglages',
      icon: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 4.5v5M10 14.5v5',
    },
  ];
</script>

<nav class="tabbar" aria-label="Navigation">
  {#each tabs as tab (tab.id)}
    <button
      class="tab"
      aria-current={current === tab.id ? 'page' : undefined}
      onclick={() => onSelect(tab.id)}
    >
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
        <path d={tab.icon} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span>{tab.label}</span>
    </button>
  {/each}
</nav>

<style>
  .tabbar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 10;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    max-width: 560px;
    margin: 0 auto;
    padding-bottom: env(safe-area-inset-bottom);
    background: color-mix(in srgb, var(--surface) 92%, transparent);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-top: 1px solid var(--border);
  }
  .tab {
    /* ≥ 48px touch target (CLAUDE.md, mode séance rule applied everywhere). */
    min-height: var(--tab-height);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    background: transparent;
    color: var(--muted);
    font-size: 0.75rem;
    font-weight: 600;
  }
  .tab[aria-current='page'] {
    color: var(--accent-text);
  }
</style>
