<script lang="ts">
  // Screen routing, driven by the stored state only (no router: a handful of screens).
  import { onMount } from 'svelte';
  import { AppState } from './lib/app.svelte';
  import { isStandalone, requestPersistentStorage } from './lib/platform';
  import Bilan from './screens/Bilan.svelte';
  import Home from './screens/Home.svelte';
  import InstallGuide from './screens/InstallGuide.svelte';
  import Session from './screens/Session.svelte';
  import Summary from './screens/Summary.svelte';

  const app = new AppState(window.localStorage);
  const standalone = isStandalone();

  onMount(() => {
    void requestPersistentStorage();
  });

  const screenName = $derived.by(() => {
    if (app.lastSummary) return 'summary';
    if (app.data.activeSession) return 'session';
    if (app.data.programme) return 'home';
    if (!standalone && !app.data.settings.installGuideDismissed) return 'install';
    return 'bilan';
  });
</script>

{#if app.recoveredFromCorruption}
  <p class="notice small">
    Tes données enregistrées étaient illisibles. Une copie a été mise de côté sur ce téléphone ; l'app repart de zéro.
  </p>
{/if}

{#if screenName === 'summary' && app.lastSummary}
  <Summary record={app.lastSummary} onClose={() => app.dismissSummary()} />
{:else if screenName === 'session'}
  <Session {app} />
{:else if screenName === 'home'}
  <Home {app} />
{:else if screenName === 'install'}
  <InstallGuide onContinue={() => app.dismissInstallGuide()} />
{:else}
  <Bilan {app} />
{/if}
