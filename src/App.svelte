<script lang="ts">
  // Screen routing, driven by the stored state only (no router: a handful of screens).
  // The current tab lives in memory only: it is navigation, not data (no schema change).
  import { onMount } from 'svelte';
  import TabBar, { type Tab } from './components/TabBar.svelte';
  import { AppState } from './lib/app.svelte';
  import { isStandalone, requestPersistentStorage } from './lib/platform';
  import { applyTheme } from './lib/theme';
  import Bilan from './screens/Bilan.svelte';
  import Exercises from './screens/Exercises.svelte';
  import Home from './screens/Home.svelte';
  import InstallGuide from './screens/InstallGuide.svelte';
  import Retest from './screens/Retest.svelte';
  import RetestSummary from './screens/RetestSummary.svelte';
  import Session from './screens/Session.svelte';
  import Settings from './screens/Settings.svelte';
  import Summary from './screens/Summary.svelte';

  const app = new AppState(window.localStorage);
  const standalone = isStandalone();

  // Paint the chosen palette before the first frame, then follow later changes (D-14).
  applyTheme(app.data.settings.theme)();
  $effect(() => applyTheme(app.data.settings.theme));

  onMount(() => {
    void requestPersistentStorage();
  });

  const screenName = $derived.by(() => {
    if (app.lastSummary) return 'summary';
    if (app.lastRetest) return 'retest-summary';
    if (app.data.activeSession) return 'session';
    if (app.data.activeRetest) return 'retest';
    if (app.data.programme) return 'programme';
    if (!standalone && !app.data.settings.installGuideDismissed) return 'install';
    return 'bilan';
  });

  let tab: Tab = $state('home');

  // Leaving the tabbed screens (session, summary, bilan) always brings the user back to Accueil.
  $effect(() => {
    if (screenName !== 'programme') tab = 'home';
  });

  function selectTab(next: Tab): void {
    tab = next;
    window.scrollTo(0, 0);
  }
</script>

{#if app.recoveredFromCorruption}
  <p class="notice small">
    Tes données enregistrées étaient illisibles. Une copie a été mise de côté sur ce téléphone ; l'app repart de zéro.
  </p>
{/if}

{#if screenName === 'summary' && app.lastSummary}
  <Summary record={app.lastSummary} history={app.data.history} onClose={() => app.dismissSummary()} />
{:else if screenName === 'retest-summary' && app.lastRetest}
  <RetestSummary record={app.lastRetest} assessment={app.data.assessment} retests={app.data.retests} onClose={() => app.dismissRetest()} />
{:else if screenName === 'session'}
  <Session {app} />
{:else if screenName === 'retest'}
  <Retest {app} />
{:else if screenName === 'programme'}
  <div class="tabbed">
    {#if tab === 'home'}
      <Home {app} />
    {:else if tab === 'exercises'}
      <Exercises {app} />
    {:else}
      <Settings {app} />
    {/if}
  </div>
  <TabBar current={tab} onSelect={selectTab} />
{:else if screenName === 'install'}
  <InstallGuide onContinue={() => app.dismissInstallGuide()} />
{:else}
  <Bilan {app} />
{/if}

<style>
  .tabbed {
    flex: 1;
    display: flex;
    flex-direction: column;
    /* Keep the last content clear of the fixed tab bar. */
    padding-bottom: var(--tab-height);
  }
</style>
