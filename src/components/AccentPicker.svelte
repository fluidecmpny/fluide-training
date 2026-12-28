<script lang="ts">
  // Accent of the programme, shared by the bilan and the settings (D-56).
  import { ACCENT_LABELS, type Accent } from '../lib/engine';

  interface Props {
    /** undefined = balanced. */
    accent: Accent | undefined;
    /** Called on a choice made by hand, not on a preselection. */
    onchoose?: () => void;
  }
  let { accent = $bindable(), onchoose }: Props = $props();

  const CHOICES: { key: Accent | undefined; label: string; hint: string }[] = [
    { key: undefined, label: 'Aucune', hint: 'Tout le corps, sans priorité.' },
    { key: 'upper', label: ACCENT_LABELS.upper, hint: 'Priorité aux poussées et aux tirages.' },
    { key: 'legs', label: ACCENT_LABELS.legs, hint: 'Priorité aux squats, aux fentes, aux fessiers et aux ischios.' },
    { key: 'core', label: ACCENT_LABELS.core, hint: 'Priorité aux abdos et au dos gainé.' },
  ];
  function choose(key: Accent | undefined) {
    accent = key;
    onchoose?.();
  }
</script>

{#each CHOICES as c (c.label)}
  <button class="choice" aria-pressed={accent === c.key} onclick={() => choose(c.key)}>
    <strong>{c.label}</strong><br />
    <span class="muted small">{c.hint}</span>
  </button>
{/each}
<p class="muted small">
  Tout le corps reste entraîné. Selon ta durée de séance et ton matériel, la priorité change peu de choses, ou rien : tes séances contiennent parfois
  déjà tout ce qui est possible pour cette zone.
</p>
