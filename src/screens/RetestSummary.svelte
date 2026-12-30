<script lang="ts">
  // After a re-test: each max, compared with the previous one, and what changes in the programme.
  import NewMedals from '../components/NewMedals.svelte';
  import { getStepName, maxTests, newMedals, type Assessment, type RetestRecord, type RetestResult } from '../lib/engine';
  import type { StoredData } from '../lib/storage/storage';

  interface Props {
    record: RetestRecord;
    assessment: Assessment | null;
    /** What medals and past tests are read from. The re-tests already end with `record`. */
    source: Pick<StoredData, 'history' | 'retests' | 'rhythm'>;
    onClose: () => void;
  }
  let { record, assessment, source, onClose }: Props = $props();

  const before = $derived(source.retests.slice(0, -1));
  const earned = $derived(newMedals({ ...source, retests: before }, source));

  const unit = (r: RetestResult) => (r.metric === 'seconds' ? 's' : 'rép.');
  /** Last max on the same variant: another variant would compare nothing. */
  function previousMax(r: RetestResult): number | undefined {
    return maxTests(assessment, before, r.progressionId)
      .filter((t) => t.stepId === r.stepId)
      .at(-1)?.max;
  }
  function change(r: RetestResult): { text: string; up: boolean } {
    if (r.after.stepId !== r.before.stepId) {
      const name = getStepName(r.progressionId, r.after.stepId);
      // A max reaching the target never costs a rung (D-44).
      return r.max >= r.before.target
        ? { text: `Niveau suivant : ${name}`, up: true }
        : { text: `Retour à ${name} pour consolider`, up: false };
    }
    if (r.after.target === r.before.target) return { text: `Objectif inchangé : ${r.after.target} ${unit(r)} par série`, up: false };
    return { text: `Objectif par série : ${r.before.target} → ${r.after.target} ${unit(r)}`, up: r.after.target > r.before.target };
  }
</script>

<section class="stack summary">
  <h1>Tes résultats</h1>
  <NewMedals medals={earned} />
  {#each record.results as r (r.progressionId)}
    {@const previous = previousMax(r)}
    {@const c = change(r)}
    <div class="card">
      <strong>{r.name}</strong>
      <p class="max"><strong class="wide">{r.max}</strong> {unit(r)}{#if previous !== undefined}<span class="muted small">{' · '}{previous} au test précédent</span>{/if}</p>
      <p class:positive={c.up}>{c.text}</p>
    </div>
  {/each}
  <p class="muted small">Ton programme est à jour. Prochain test dans 6 semaines.</p>
  <div class="spacer"></div>
  <button class="btn btn-primary" onclick={onClose}>Retour au programme</button>
</section>

<style>
  .summary {
    flex: 1;
  }
  .card p {
    margin: 0.25rem 0 0;
  }
  .max strong {
    font-size: 2.6rem;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }
  .positive {
    color: var(--accent-text);
    font-weight: 600;
  }
</style>
