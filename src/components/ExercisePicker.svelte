<script lang="ts">
  // Exercises to choose from when composing a session (D-41), folded by family so that the list
  // stays short on a phone. With `openFirst`, the first family is open: the replaced exercise's, when it has other choices.
  import { exerciseName, type ChoiceGroup, type Family, type Programme } from '../lib/engine';

  interface Props {
    programme: Programme;
    groups: ChoiceGroup[];
    openFirst?: boolean;
    onpick: (exerciseId: string) => void;
  }
  let { programme, groups, openFirst = false, onpick }: Props = $props();

  const LABELS: Record<Family, string> = { push: 'Poussée', pull: 'Tirage', legs: 'Jambes', core: 'Gainage', skill: 'Figures' };
</script>

<div class="picker">
  {#each groups as group, i (group.family)}
    <details open={openFirst && i === 0}>
      <summary>{LABELS[group.family]}<span class="muted small">{group.exercises.length}</span></summary>
      <div class="choices">
        {#each group.exercises as id (id)}
          <button class="btn" onclick={() => onpick(id)}>{exerciseName(programme, id)}</button>
        {/each}
      </div>
    </details>
  {/each}
</div>

<style>
  .picker {
    padding: 0.25rem 0 0.5rem;
  }
  summary {
    min-height: 48px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 600;
    cursor: pointer;
  }
  .choices {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding-bottom: 0.5rem;
  }
</style>
