<script lang="ts">
  // Equipment checklist, shared by the bilan and the settings (D-06, D-29).
  // The optional accessories come under their own heading: nobody needs them.
  import Stepper from './Stepper.svelte';
  import type { Equipment } from '../lib/engine';

  interface Props {
    equipment: Equipment[];
    maxDumbbellKg: number;
  }
  let { equipment = $bindable(), maxDumbbellKg = $bindable() }: Props = $props();

  const MAIN: { key: Equipment; label: string }[] = [
    { key: 'pullup_bar', label: 'Barre de traction' },
    { key: 'dumbbells', label: 'Haltères' },
    { key: 'bands', label: 'Élastiques de musculation' },
  ];
  const OPTIONAL: { key: Equipment; label: string }[] = [
    { key: 'kettlebell', label: 'Kettlebell' },
    { key: 'swiss_ball', label: 'Swiss ball (gros ballon de gym)' },
    { key: 'ab_wheel', label: 'Roue abdominale' },
    { key: 'rings', label: 'Anneaux ou sangles de suspension' },
    { key: 'jump_rope', label: 'Corde à sauter' },
    { key: 'rower', label: 'Rameur (pour l’échauffement)' },
  ];

  function toggle(key: Equipment) {
    equipment = equipment.includes(key) ? equipment.filter((e) => e !== key) : [...equipment, key];
  }
</script>

{#each MAIN as item (item.key)}
  <button class="choice" aria-pressed={equipment.includes(item.key)} onclick={() => toggle(item.key)}>{item.label}</button>
{/each}
{#if equipment.includes('dumbbells')}
  <div class="card stack">
    <p>Haltère le plus lourd dont tu disposes (par main)</p>
    <Stepper bind:value={maxDumbbellKg} min={1} max={60} unit="kg" label="Charge maximale" />
  </div>
{/if}
<h3>Facultatif</h3>
{#each OPTIONAL as item (item.key)}
  <button class="choice" aria-pressed={equipment.includes(item.key)} onclick={() => toggle(item.key)}>{item.label}</button>
{/each}

<style>
  h3 {
    margin: 0.5rem 0 0;
    font-size: 1rem;
    color: var(--muted);
  }
</style>
