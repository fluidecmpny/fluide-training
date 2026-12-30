<script lang="ts">
  // Medals in the Progrès tab (D-71): one line, unfolded on a tap (CHARTE.md: fold before piling up).
  import MedalMark from './MedalMark.svelte';
  import type { Medal, MedalGroup } from '../lib/engine';

  interface Props {
    medals: readonly Medal[];
  }
  let { medals }: Props = $props();

  let open = $state(false);
  const earned = $derived(medals.filter((m) => m.earnedOn !== null).length);
  const GROUPS: { id: MedalGroup; title: string }[] = [
    { id: 'regularity', title: 'Assiduité' },
    { id: 'progress', title: 'Progression' },
  ];

  function note(m: Medal): string {
    if (m.earnedOn !== null) return new Date(`${m.earnedOn}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    if (m.goal > 1) return `${m.current} sur ${m.goal}`;
    return m.count === 'comebacks' ? 'Après une pause' : 'À venir';
  }
</script>

<div>
  <button class="line" aria-expanded={open} onclick={() => (open = !open)}>
    <h2 class="grow">Médailles</h2><span class="value">{earned} sur {medals.length}</span>
  </button>
  {#if open}
    <p class="muted small rule">Une médaille gagnée ne se perd jamais. Les semaines tenues s'additionnent, même avec des pauses entre elles.</p>
    {#each GROUPS as group (group.id)}
      <h3>{group.title}</h3>
      <ul>
        {#each medals.filter((m) => m.group === group.id) as medal (medal.id)}
          <li>
            <MedalMark {medal} />
            <span class="name" class:muted={medal.earnedOn === null}>{medal.name}</span>
            <span class="muted note">{note(medal)}</span>
          </li>
        {/each}
      </ul>
    {/each}
  {/if}
</div>

<style>
  h2 {
    margin: 0;
  }
  .line .grow {
    font-weight: 700;
  }
  h3 {
    margin: 1.1rem 0 0.75rem;
  }
  .rule {
    margin: 0;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.1rem 0.5rem;
  }
  li {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .name {
    margin-top: 0.5rem;
    font-size: 0.9rem;
    font-weight: 600;
    line-height: 1.25;
  }
  .note {
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
  }
</style>
