<script lang="ts">
  // Safety net around the whole app (D-69): if a screen cannot be drawn, at launch or later, the
  // rescue screen takes its place instead of a blank page.
  import App from './App.svelte';
  import Rescue from './screens/Rescue.svelte';
</script>

<!-- Logged, so that the smoke test still fails on it. -->
<svelte:boundary onerror={(error) => console.error(error)}>
  <App />
  {#snippet failed()}
    <Rescue store={window.localStorage} />
  {/snippet}
</svelte:boundary>
