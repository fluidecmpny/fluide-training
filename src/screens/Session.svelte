<script lang="ts">
  // Session mode: built to be read from a phone lying on the floor, and used with one hand.
  import { onDestroy, onMount } from 'svelte';
  import HowToSheet from '../components/HowToSheet.svelte';
  import Stepper from '../components/Stepper.svelte';
  import { EFFORT_CUE, exerciseGuide, lastPerformance } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';
  import { currentSlot, isFinished, restRemaining, sessionPrescriptions } from '../lib/session/flow';
  import { keepScreenOn, signalRestOver, unlockAudio, type WakeLockHandle } from '../lib/platform';

  interface Props {
    app: AppState;
  }
  let { app }: Props = $props();

  // Guarded: this screen may be re-evaluated once more right after the session is closed.
  const session = $derived(app.data.activeSession);
  const programme = $derived(app.data.programme);
  const prescriptions = $derived(session && programme ? sessionPrescriptions(programme, session) : []);
  const slot = $derived(session ? currentSlot(session) : null);
  const rx = $derived(slot ? prescriptions[slot.exerciseIndex] : undefined);
  const finished = $derived(session ? isFinished(session) : false);
  // What was done last time on this exercise: the number to beat, without opening another tab.
  const last = $derived(rx ? lastPerformance(app.data.history, rx.exerciseId) : null);
  // « Comment faire » sheet (D-28) for the current or next exercise; hidden if it has no sheet.
  const guide = $derived(rx && programme ? exerciseGuide(programme, rx.exerciseId) : null);
  let showGuide = $state(false);

  // Clock: rest is computed from timestamps, so it stays right after the phone sleeps.
  let now = $state(Date.now());
  const rest = $derived(session ? restRemaining(session, now) : 0);
  let wasResting = false;
  $effect(() => {
    if (wasResting && rest === 0 && session?.restEndsAt != null) signalRestOver();
    wasResting = rest > 0;
  });

  // Value being entered for the current set, reset to the target on each new set.
  let value = $state(0);
  $effect(() => {
    value = rx?.target ?? 0;
  });

  // Optional stopwatch for holds.
  let holdStartedAt = $state<number | null>(null);
  const holdElapsed = $derived(holdStartedAt === null ? 0 : Math.floor((now - holdStartedAt) / 1000));
  // Same beep as the end of rest when the hold reaches its target: no need to watch the screen.
  let holdSignalled = false;
  $effect(() => {
    if (holdStartedAt === null) {
      holdSignalled = false;
    } else if (!holdSignalled && rx && holdElapsed >= rx.target) {
      holdSignalled = true;
      signalRestOver();
    }
  });
  function toggleHold() {
    unlockAudio();
    if (holdStartedAt === null) {
      holdStartedAt = Date.now();
    } else {
      value = Math.floor((Date.now() - holdStartedAt) / 1000);
      holdStartedAt = null;
    }
  }

  function validateSet() {
    unlockAudio();
    holdStartedAt = null;
    app.logSet(value, Date.now());
  }

  let menuOpen = $state(false);
  // Discarding loses every set of the session: one more tap, never a single mis-tap.
  let confirmDiscard = $state(false);
  function closeMenu() {
    menuOpen = false;
    confirmDiscard = false;
  }
  let wakeLock: WakeLockHandle | null = null;
  let wakeLockSupported = $state(true);
  let timer: ReturnType<typeof setInterval> | undefined;

  onMount(() => {
    wakeLock = keepScreenOn();
    wakeLockSupported = wakeLock.supported;
    timer = setInterval(() => (now = Date.now()), 250);
  });
  onDestroy(() => {
    wakeLock?.release();
    clearInterval(timer);
  });

  function fmt(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}`;
  }
  const unit = (metric: 'reps' | 'seconds') => (metric === 'seconds' ? 's' : 'reps');
</script>

{#if session}
<section class="session">
  <header class="top">
    <div class="bar" aria-label="Progression de la séance">
      <span style:width={`${(session.cursor / Math.max(1, session.queue.length)) * 100}%`}></span>
    </div>
    <button class="btn-ghost menu-btn" onclick={() => (menuOpen ? closeMenu() : (menuOpen = true))} aria-expanded={menuOpen} aria-label="Options de la séance">⋯</button>
  </header>

  {#if menuOpen}
    <div class="card stack">
      {#if confirmDiscard}
        <p>Toutes les séries de cette séance seront perdues, et ton programme ne bougera pas.</p>
        <button class="btn btn-danger" onclick={() => app.discardSession()}>Oui, tout abandonner</button>
        <button class="btn btn-ghost" onclick={() => (confirmDiscard = false)}>Non, revenir</button>
      {:else}
        <button class="btn" onclick={() => { closeMenu(); app.endSessionEarly(); }}>Terminer maintenant (garder ce qui est fait)</button>
        <button class="btn btn-danger" onclick={() => (confirmDiscard = true)}>Abandonner sans enregistrer</button>
        <button class="btn btn-ghost" onclick={closeMenu}>Continuer la séance</button>
      {/if}
    </div>
  {/if}

  {#if !wakeLockSupported}
    <p class="notice small">Ton téléphone ne permet pas de garder l'écran allumé automatiquement : désactive le verrouillage auto le temps de la séance.</p>
  {/if}

  {#if finished}
    <div class="center stack">
      <h1>Séance terminée</h1>
      <p class="muted">Bravo. Enregistre-la pour mettre ton programme à jour.</p>
    </div>
    <button class="btn btn-primary" onclick={() => app.finishSession()}>Enregistrer la séance</button>
  {:else if rest > 0 && rx}
    <div class="center">
      <p class="label">Repos</p>
      <p class="countdown">{fmt(rest)}</p>
      <p class="muted">
        Ensuite : <strong>{rx.name}</strong> — {rx.circuit ? 'tour' : 'série'} {slot!.setIndex + 1}/{rx.sets}
      </p>
      {#if guide}
        <button class="btn btn-ghost howto" onclick={() => (showGuide = true)}>Comment faire ?</button>
      {/if}
    </div>
    <button class="btn" onclick={() => app.skipRest()}>Passer le repos</button>
  {:else if rx && slot}
    <div class="exercise">
      <p class="label">{rx.circuit ? 'Tour' : 'Série'} {slot.setIndex + 1}/{rx.sets}</p>
      <h1 class="name">{rx.name}</h1>
      <p class="muted cue">{rx.cue}</p>
      <p class="muted cue">{EFFORT_CUE}</p>
      {#if guide}
        <button class="btn btn-ghost howto" onclick={() => (showGuide = true)}>Comment faire ?</button>
      {/if}
      <p class="goal">
        Objectif : <strong>{rx.target} {unit(rx.metric)}{#if rx.perSide} par côté{/if}</strong>{#if rx.loadKg !== undefined} · <strong>{rx.loadKg} kg</strong>{/if}
        <span class="muted small">(haut de fourchette : {rx.rangeTop})</span>
      </p>
      {#if last}
        <p class="muted last">
          Dernière fois : {last.values.join(' · ')} {unit(rx.metric)}{#if last.loadKg !== undefined} · {last.loadKg} kg{/if}{#if last.name !== rx.name}
            ({last.name}){/if}
        </p>
      {/if}
    </div>

    {#if rx.metric === 'seconds'}
      <button class="btn hold" onclick={toggleHold}>
        {holdStartedAt === null ? 'Lancer le chrono' : `Stop · ${holdElapsed} s`}
      </button>
    {/if}

    <Stepper bind:value step={rx.metric === 'seconds' ? 5 : 1} unit={unit(rx.metric)} size="large" label="Résultat de la série" />
    <button class="btn btn-primary big" onclick={validateSet}>Valider la série</button>
  {/if}
</section>
{#if showGuide && guide}
  <HowToSheet {guide} onclose={() => (showGuide = false)} />
{/if}
{/if}

<style>
  .session {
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
</style>
