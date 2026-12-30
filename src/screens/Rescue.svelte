<script lang="ts">
  // Shown when the app cannot run (D-69). It must work on data the rest of the app cannot read:
  // raw text only, no engine, no AppState.
  import { localToday, saveTextFile } from '../lib/platform';
  import { rawFileName, rescueStatus, startOver, undoImport, type KeyValueStore } from '../lib/storage/storage';

  interface Props {
    store: KeyValueStore;
  }
  let { store }: Props = $props();

  const status = $derived(rescueStatus(store));
  let confirmStartOver = $state(false);
  let failed = $state(false);

  /** Reloads rather than redraws: the app starts again from what is stored. */
  function thenReload(action: () => void): void {
    try {
      action();
    } catch {
      failed = true;
      return;
    }
    window.location.reload();
  }
</script>

<section class="stack">
  <h1>L'app n'arrive pas à s'ouvrir</h1>
  <p>Tes données sont toujours sur ce téléphone. Essaie d'abord de relancer l'app.</p>
  <button class="btn btn-primary" onclick={() => window.location.reload()}>Relancer</button>

  {#if status.canUndoImport}
    <h2>Annuler le dernier import</h2>
    <p class="muted">Tu retrouves les données que l'import avait remplacées.</p>
    <button class="btn" onclick={() => thenReload(() => undoImport(store))}>Revenir à mes données d'avant</button>
  {/if}

  {#if status.raw !== null}
    <h2>Mettre tes données à l'abri</h2>
    <p class="muted">Enregistre-les dans un fichier avant toute autre chose.</p>
    <button class="btn" onclick={() => saveTextFile(rawFileName(localToday()), status.raw!)}>Exporter mes données</button>
  {/if}

  <h2>En dernier recours</h2>
  {#if confirmStartOver}
    <p>L'app repart du bilan, sans ton historique. Tu pourras ensuite importer une sauvegarde.</p>
    <button class="btn btn-danger" onclick={() => thenReload(() => startOver(store))}>Oui, repartir de zéro</button>
    <button class="btn btn-ghost" onclick={() => (confirmStartOver = false)}>Annuler</button>
  {:else}
    <button class="btn btn-ghost" onclick={() => (confirmStartOver = true)}>Repartir de zéro</button>
  {/if}
  {#if failed}
    <p class="notice small" role="alert">Ça n'a pas marché : ce téléphone manque peut-être de place. Exporte tes données, puis libère de l'espace.</p>
  {/if}
</section>

<style>
  h2 {
    margin: 0.75rem 0 0;
  }
  p {
    margin: 0;
  }
</style>
