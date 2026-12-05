<script lang="ts">
  // Shown BEFORE the bilan (D-08): Safari and the installed app do not share storage,
  // so data entered in the browser would not follow into the installed app.
  import { isIos } from '../lib/platform';

  interface Props {
    onContinue: () => void;
  }
  let { onContinue }: Props = $props();

  const ios = isIos();
</script>

<section class="stack">
  <h1>Installe fluide.training</h1>
  <p class="muted">
    Pour l'utiliser pendant tes séances, même sans réseau, ajoute l'app à ton écran d'accueil. C'est aussi ce qui protège ton
    historique : un iPhone efface au bout de 7 jours les données des sites non installés.
  </p>

  <ol class="card steps">
    {#if ios}
      <li>Ouvre cette page dans <strong>Safari</strong>.</li>
      <li>Touche le bouton <strong>Partager</strong> (le carré avec une flèche vers le haut).</li>
      <li>Choisis <strong>« Sur l'écran d'accueil »</strong>, puis <strong>Ajouter</strong>.</li>
      <li>Ouvre fluide.training <strong>depuis l'icône</strong> de ton écran d'accueil.</li>
    {:else}
      <li>Ouvre le <strong>menu du navigateur</strong> (⋮ en haut à droite).</li>
      <li>Choisis <strong>« Installer l'application »</strong> ou <strong>« Ajouter à l'écran d'accueil »</strong>.</li>
      <li>Ouvre fluide.training <strong>depuis l'icône</strong>.</li>
    {/if}
  </ol>

  <p class="notice">
    Fais ton bilan <strong>dans l'app installée</strong> : ce que tu saisis ici, dans le navigateur, ne la suivra pas.
  </p>

  <div class="spacer"></div>
  <button class="btn btn-ghost" onclick={onContinue}>Continuer dans le navigateur</button>
</section>

<style>
  section {
    flex: 1;
  }
  .steps {
    margin: 0;
    padding-left: 2.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }
</style>
