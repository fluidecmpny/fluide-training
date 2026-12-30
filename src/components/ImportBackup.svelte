<script lang="ts">
  // Import of an export file (D-22): pick, check, show what it holds, replace only on confirmation.
  // Used in the settings and on the first bilan screen (a new phone has no settings yet).
  import type { AppState } from '../lib/app.svelte';
  import { readBackup } from '../lib/backup';
  import type { StoredData } from '../lib/storage/storage';

  interface Props {
    app: AppState;
    label?: string;
    /** Shown as a line of a list (settings) rather than a button. */
    line?: boolean;
  }
  let { app, label = 'Importer une sauvegarde', line = false }: Props = $props();

  let input: HTMLInputElement;
  let pending = $state<StoredData | null>(null);
  let error = $state<string | null>(null);

  async function onPick(): Promise<void> {
    const file = input.files?.[0];
    input.value = ''; // picking the same file again must fire again
    if (!file) return;
    const result = await readBackup(file);
    pending = result.ok ? result.data : null;
    error = result.ok ? null : result.message;
  }

  function formatDate(iso: string): string {
    return new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function confirm(): void {
    try {
      if (pending) app.importData($state.snapshot(pending) as StoredData);
    } catch {
      // The file was already tried out when picked: what is left is a full storage.
      error = 'L’import n’a pas pu se faire : ce téléphone manque peut-être de place. Tes données n’ont pas bougé.';
    }
    pending = null;
  }
</script>

<input bind:this={input} type="file" accept="application/json,.json" hidden onchange={onPick} />

{#if pending}
  <div class="stack confirm">
    <p>
      Ce fichier contient {pending.history.length} séance{pending.history.length > 1 ? 's' : ''}{#if pending.programme}, programme du
        {formatDate(pending.programme.lastAssessedAt)}{/if}.
      <strong>Il remplacera tout ce qui est sur ce téléphone.</strong>
    </p>
    <button class="btn btn-danger" onclick={confirm}>Remplacer mes données</button>
    <button class="btn btn-ghost" onclick={() => (pending = null)}>Annuler</button>
  </div>
{:else}
  <button class={line ? 'line' : 'btn'} onclick={() => input.click()}><span class:grow={line}>{label}</span></button>
{/if}
{#if error}
  <p class="notice small" role="alert">{error}</p>
{/if}

<style>
  .confirm {
    padding: 0.75rem 0;
  }
  .confirm p {
    margin: 0;
  }
</style>
