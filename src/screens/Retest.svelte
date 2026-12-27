<script lang="ts">
  // Re-test (D-45): a health question, a warm-up, one max per test with a rest in between.
  // Read from a phone on the floor, like the session screen.
  import { onDestroy, onMount } from 'svelte';
  import HowToSheet from '../components/HowToSheet.svelte';
  import Stepper from '../components/Stepper.svelte';
  import { cooldownFor, exerciseGuide, retestMinutes, retestTests, warmupFor } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';
  import { restRemaining } from '../lib/session/flow';
  import { isRetestFinished } from '../lib/session/retest';
  import { keepScreenOn, signalRestOver, unlockAudio, type WakeLockHandle } from '../lib/platform';

  interface Props {
    app: AppState;
  }
  let { app }: Props = $props();

  // Guarded: this screen may be re-evaluated once more right after the re-test is closed.
  const retest = $derived(app.data.activeRetest);
  const programme = $derived(app.data.programme);
  const index = $derived(retest ? retest.results.length : 0);
  const finished = $derived(retest ? isRetestFinished(retest) : false);
  // The programme does not move during a re-test: its tests are the ones stored at the start.
  const infos = $derived(programme ? retestTests(programme) : []);
  const test = $derived(infos.find((t) => t.progressionId === retest?.tests[index]?.progressionId));
  const ids = $derived(retest ? retest.tests.map((t) => t.progressionId) : []);
  const warmup = $derived(programme ? warmupFor(ids, programme.equipment, programme.ageBracket) : []);
  const cooldown = $derived(programme ? cooldownFor(ids, programme.equipment) : []);
  const guide = $derived(test && programme ? exerciseGuide(programme, test.progressionId) : null);
  let showGuide = $state(false);

  // Before the first test. Not stored: a reload asks again, which is harmless.
  let health = $state<'ask' | 'ok' | 'stop'>('ask');
  let warmupDone = $state(false);
  const notStarted = $derived(index === 0);

  // Clock: rest is computed from timestamps, so it stays right after the phone sleeps.
  let now = $state(Date.now());
  const rest = $derived(retest ? restRemaining(retest, now) : 0);
  let wasResting = false;
  $effect(() => {
    if (wasResting && rest === 0 && retest?.restEndsAt != null) signalRestOver();
    wasResting = rest > 0;
  });

  // Starts empty, never from the target: a prefilled number would be saved as a max by a mere tap.
  let value = $state(0);
  $effect(() => {
    void index;
    value = 0;
  });

  // Stopwatch for holds, after a countdown to get into position; the beep marks the start.
  // No beep at the target here: a max goes on past it.
  const HOLD_COUNTDOWN_SECONDS = 5;
  /** When the hold starts (in the future during the countdown). */
  let holdStartsAt = $state<number | null>(null);
  const holdCountdown = $derived(holdStartsAt === null ? 0 : Math.max(0, Math.ceil((holdStartsAt - now) / 1000)));
  const holdElapsed = $derived(holdStartsAt === null ? 0 : Math.max(0, Math.floor((now - holdStartsAt) / 1000)));
  let wasCounting = false;
  $effect(() => {
    if (wasCounting && holdCountdown === 0 && holdStartsAt !== null) signalRestOver();
    wasCounting = holdCountdown > 0;
  });
  function toggleHold() {
    unlockAudio();
    now = Date.now();
    if (holdStartsAt === null) {
      holdStartsAt = now + HOLD_COUNTDOWN_SECONDS * 1000;
    } else {
      // Stopped during the countdown: cancelled, the value entered so far stays.
      if (now >= holdStartsAt) value = Math.floor((now - holdStartsAt) / 1000);
      holdStartsAt = null;
    }
  }

  function log(max: number | null) {
    unlockAudio();
    holdStartsAt = null;
    app.logMax(max, Date.now());
  }

  let menuOpen = $state(false);
  let confirmDiscard = $state(false);
  // Same second tap as in the settings: a new bilan replaces the programme.
  let confirmBilan = $state(false);
  function closeMenu() {
    menuOpen = false;
    confirmDiscard = false;
  }

  let wakeLock: WakeLockHandle | null = null;
  let wakeLockSupported = $state(true);
  let timer: ReturnType<typeof setInterval> | undefined;
  onMount(() => {
    window.scrollTo(0, 0);
    wakeLock = keepScreenOn();
    wakeLockSupported = wakeLock.supported;
    timer = setInterval(() => (now = Date.now()), 250);
  });
  onDestroy(() => {
    wakeLock?.release();
    clearInterval(timer);
  });

  const fmt = (seconds: number) =>
    seconds >= 60 ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : `${seconds}`;
  const doneCount = $derived(retest ? retest.results.filter((r) => r !== null).length : 0);
</script>

{#if retest}
<section class="retest">
  {#if notStarted && health === 'ask'}
    <div class="phase stack">
      <p class="label">Re-test</p>
      <h1 class="name">Avant de commencer</h1>
      <p>Depuis ton dernier bilan, as-tu eu une douleur, une blessure, un malaise ou un changement de santé ?</p>
      <p class="muted">Un test au maximum demande plus qu'une séance normale.</p>
      <p class="muted">{infos.length} test{infos.length > 1 ? 's' : ''}, environ {retestMinutes(infos)} min avec l'échauffement et les repos.</p>
    </div>
    <button class="btn btn-primary big" onclick={() => (health = 'ok')}>Non, rien de tout ça</button>
    <button class="btn big" onclick={() => (health = 'stop')}>Oui</button>
    <button class="btn btn-ghost" onclick={() => app.discardRetest()}>Pas maintenant</button>
  {:else if notStarted && health === 'stop'}
    <div class="phase stack">
      <p class="label">Re-test</p>
      <h1 class="name">Pas de test maximal aujourd'hui</h1>
      <p>Demande d'abord l'avis d'un professionnel de santé (médecin, kinésithérapeute). fluide.training n'est pas un dispositif médical.</p>
      <p>Refaire le bilan adapte ton programme à ta situation.</p>
    </div>
    {#if confirmBilan}
      <p>Refaire le bilan remplace ton programme actuel. Ton historique est conservé.{#if programme?.customSessions}{' '}Tes séances modifiées reviennent à la version proposée.{/if}</p>
      <button class="btn btn-danger" onclick={() => app.restartAssessment()}>Oui, refaire le bilan</button>
      <button class="btn btn-ghost" onclick={() => (confirmBilan = false)}>Annuler</button>
    {:else}
      <button class="btn btn-primary" onclick={() => app.discardRetest()}>Revenir à l'accueil</button>
      <button class="btn" onclick={() => (confirmBilan = true)}>Refaire le bilan</button>
      <button class="btn btn-ghost" onclick={() => (health = 'ask')}>Changer ma réponse</button>
    {/if}
  {:else}
    <header class="top">
      <div class="bar" aria-label="Progression du re-test">
        <span style:width={`${(index / Math.max(1, retest.tests.length)) * 100}%`}></span>
      </div>
      <button class="btn-ghost menu-btn" onclick={() => (menuOpen ? closeMenu() : (menuOpen = true))} aria-expanded={menuOpen} aria-label="Options du re-test">⋯</button>
    </header>

    {#if menuOpen}
      <div class="card stack">
        {#if confirmDiscard}
          <p>Les résultats de ce re-test seront perdus, et ton programme ne bougera pas.</p>
          <button class="btn btn-danger" onclick={() => app.discardRetest()}>Oui, tout abandonner</button>
          <button class="btn btn-ghost" onclick={() => (confirmDiscard = false)}>Non, revenir</button>
        {:else}
          {#if !finished && doneCount > 0}
            <button class="btn" onclick={() => { closeMenu(); app.stopRetestEarly(); }}>Terminer maintenant (garder ce qui est fait)</button>
          {/if}
          <button class="btn btn-danger" onclick={() => (confirmDiscard = true)}>Abandonner sans enregistrer</button>
          <button class="btn btn-ghost" onclick={closeMenu}>Continuer le re-test</button>
        {/if}
      </div>
    {/if}

    {#if !wakeLockSupported}
      <p class="notice small">Ton téléphone ne permet pas de garder l'écran allumé automatiquement : désactive le verrouillage auto le temps du re-test.</p>
    {/if}

    {#if notStarted && !warmupDone && warmup.length > 0}
      <div class="phase stack">
        <p class="label">Échauffement</p>
        <h1 class="name">On chauffe d'abord</h1>
        <ol class="drills">
          {#each warmup as drill (drill.id)}
            <li><strong>{drill.name}</strong><span class="muted">{drill.cue}</span></li>
          {/each}
        </ol>
        <p class="muted">Ne passe pas l'échauffement avant un maximum.</p>
      </div>
      <button class="btn btn-primary big" onclick={() => (warmupDone = true)}>Je suis chaud·e</button>
    {:else if finished}
      <div class="phase stack">
        <p class="label">Re-test terminé</p>
        <h1 class="name">{doneCount > 0 ? 'Retour au calme' : 'Aucun test fait'}</h1>
        {#if doneCount > 0}
          <ol class="drills">
            {#each cooldown as drill (drill.id)}
              <li><strong>{drill.name}</strong><span class="muted">{drill.cue}</span></li>
            {/each}
          </ol>
        {:else}
          <p class="muted">Ton programme ne change pas.</p>
        {/if}
      </div>
      <button class="btn btn-primary big" onclick={() => app.finishRetest()}>{doneCount > 0 ? 'Voir mes résultats' : "Revenir à l'accueil"}</button>
    {:else if rest > 0 && test}
      <div class="center">
        <p class="label">Repos</p>
        <p class="countdown">{fmt(rest)}</p>
        <p class="muted">Ensuite : <strong>{test.name}</strong> — test {index + 1}/{retest.tests.length}</p>
        {#if guide}<button class="btn btn-ghost howto" onclick={() => (showGuide = true)}>Comment faire ?</button>{/if}
      </div>
      <button class="btn" onclick={() => app.skipRetestRest()}>Passer le repos</button>
    {:else if test}
      <div class="exercise">
        <p class="label">Test {index + 1}/{retest.tests.length} · {test.ladderName}</p>
        <h1 class="name">{test.name}</h1>
        <p class="muted cue">{test.cue}</p>
        <p class="goal">
          <strong>Une seule série, au maximum.</strong> Arrête-toi dès que le mouvement n'est plus propre.{#if test.perSide}{' '}Note ton côté le plus faible.{/if}
        </p>
        <p class="muted last">En séance : {test.target} {test.metric === 'seconds' ? 's' : 'reps'} par série</p>
        {#if guide}<button class="btn btn-ghost howto" onclick={() => (showGuide = true)}>Comment faire ?</button>{/if}
      </div>
      {#if test.metric === 'seconds'}
        <button class="btn hold" onclick={toggleHold}>{holdStartsAt === null ? 'Lancer le chrono' : holdCountdown > 0 ? `En place… ${holdCountdown}` : `Stop · ${holdElapsed} s`}</button>
      {/if}
      <Stepper bind:value step={test.metric === 'seconds' ? 5 : 1} unit={test.metric === 'seconds' ? 's' : 'reps'} size="large" label="Maximum" />
      <button class="btn btn-primary big" disabled={value === 0 || holdStartsAt !== null} onclick={() => log(value)}>Valider mon maximum</button>
      <button class="btn btn-ghost" onclick={() => log(null)}>Passer ce test</button>
    {/if}
  {/if}
</section>
{#if showGuide && guide}
  <HowToSheet {guide} onclose={() => (showGuide = false)} />
{/if}
{/if}

<style>
  .retest {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  .bar {
    flex: 1;
    height: 6px;
    border-radius: 3px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--accent);
    transition: width 0.3s ease;
  }
  .menu-btn {
    width: var(--tap);
    height: var(--tap); /* was 44px: below the 48px touch-target rule (CLAUDE.md) */
    font-size: 1.5rem;
    background: transparent;
    color: var(--muted);
  }
  .center {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    text-align: center;
  }
  .label {
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-size: 0.85rem;
    color: var(--muted);
    margin: 0;
  }
  .countdown {
    font-size: 6rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    margin: 0.5rem 0 1rem;
    color: var(--accent-text);
  }
  .exercise {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .name {
    font-size: 2.25rem;
    margin: 0.25rem 0 0.5rem;
  }
  .cue {
    font-size: 1rem;
  }
  .goal {
    font-size: 1.2rem;
  }
  .last {
    margin: 0;
  }
  .hold {
    min-height: 64px;
  }
  .howto {
    align-self: center;
    margin-top: 0.5rem;
  }
  .big {
    min-height: 72px;
    font-size: 1.2rem;
  }
  .phase {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .drills {
    margin: 0;
    padding-left: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    font-size: 1.1rem;
  }
  .drills li {
    display: flex;
    flex-direction: column;
  }
</style>
