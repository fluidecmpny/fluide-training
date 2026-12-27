<script lang="ts">
  // Session mode: built to be read from a phone lying on the floor, and used with one hand.
  import { onDestroy, onMount } from 'svelte';
  import HowToSheet from '../components/HowToSheet.svelte';
  import Stepper from '../components/Stepper.svelte';
  import { cooldownFor, EFFORT_CUES, exerciseGuide, GOAL_PARAMS, lastPerformance, warmupFor, type Block } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';
  import { currentSlot, isBeforeStart, isFinished, partnersOf, restRemaining, sessionPrescriptions } from '../lib/session/flow';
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

  // Warm-up before the first set, cool-down after the last (D-31). Not timed, not stored: the
  // warm-up shows again if the app reloads before the first set, which is harmless.
  const todayIds = $derived.by(() => {
    if (!session) return [];
    const inQueue = new Set(session.queue.map((s) => s.exerciseIndex));
    return prescriptions.flatMap((p, i) => (inQueue.has(i) ? [p.exerciseId] : []));
  });
  const warmup = $derived(programme ? warmupFor(todayIds, programme.equipment, programme.ageBracket) : []);
  const cooldown = $derived(programme ? cooldownFor(todayIds, programme.equipment) : []);
  let warmupDone = $state(false);
  const showWarmup = $derived(session ? isBeforeStart(session) && !warmupDone && warmup.length > 0 : false);

  // Where we are in the session: block name, and the exercise alternated with this one.
  const BLOCK_LABELS: Record<Block, string> = { skill: 'Figures', main: 'Bloc principal', accessory: 'Accessoires' };
  const circuitLabel = $derived(programme && GOAL_PARAMS[programme.goal].format === 'circuit' ? 'Circuit' : 'Circuit final');
  const blockLabel = $derived(rx ? (rx.circuit ? circuitLabel : BLOCK_LABELS[rx.block]) : '');
  const partnerNames = $derived(
    session && slot ? partnersOf(session, prescriptions, slot.exerciseIndex).map((j) => prescriptions[j]!.name) : [],
  );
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
        {#if !finished}
          <!-- With at least one set logged, stop to the cool-down screen; with none, there is nothing to cool down from. -->
          <button class="btn" onclick={() => { closeMenu(); if (isBeforeStart(session)) app.endSessionEarly(); else app.stopEarly(); }}>Terminer maintenant (garder ce qui est fait)</button>
        {/if}
        <button class="btn btn-danger" onclick={() => (confirmDiscard = true)}>Abandonner sans enregistrer</button>
        <button class="btn btn-ghost" onclick={closeMenu}>Continuer la séance</button>
      {/if}
    </div>
  {/if}

  {#if !wakeLockSupported}
    <p class="notice small">Ton téléphone ne permet pas de garder l'écran allumé automatiquement : désactive le verrouillage auto le temps de la séance.</p>
  {/if}

  {#if showWarmup}
    <div class="phase stack">
      <p class="label">Échauffement</p>
      <h1 class="name">On chauffe d'abord</h1>
      <ol class="drills">
        {#each warmup as drill (drill.id)}
          <li><strong>{drill.name}</strong><span class="muted">{drill.cue}</span></li>
        {/each}
      </ol>
    </div>
    <button class="btn btn-primary big" onclick={() => (warmupDone = true)}>C'est parti</button>
    <button class="btn btn-ghost" onclick={() => (warmupDone = true)}>Passer l'échauffement</button>
  {:else if finished}
    <div class="phase stack">
      <p class="label">Séance terminée</p>
      <h1 class="name">Retour au calme</h1>
      {#if cooldown.length > 0}
        <ol class="drills">
          {#each cooldown as drill (drill.id)}
            <li><strong>{drill.name}</strong><span class="muted">{drill.cue}</span></li>
          {/each}
        </ol>
      {/if}
      <p class="muted">Bravo. Enregistre la séance pour mettre ton programme à jour.</p>
    </div>
    <button class="btn btn-primary big" onclick={() => app.finishSession()}>Enregistrer la séance</button>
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
      <p class="label">{blockLabel} · {rx.circuit ? 'Tour' : 'Série'} {slot.setIndex + 1}/{rx.sets}</p>
      <h1 class="name">{rx.name}</h1>
      {#if partnerNames.length > 0}
        <p class="pair">En alternance avec {partnerNames.join(' et ')}</p>
      {/if}
      <p class="muted cue">{rx.cue}</p>
      <p class="muted cue">{EFFORT_CUES[rx.metric]}</p>
      {#if guide}
        <button class="btn btn-ghost howto" onclick={() => (showGuide = true)}>Comment faire ?</button>
      {/if}
      <p class="goal">
        Objectif : <strong>{rx.target} {unit(rx.metric)}{#if rx.perSide} par côté{/if}</strong>{#if rx.loadKg !== undefined} · <strong>{rx.loadKg} kg</strong>{/if}
        <span class="muted small">(haut de fourchette : {rx.rangeTop})</span>
      </p>
      {#if last}
        <p class="muted last">
          Dernière fois : {last.values.join(' · ')} {unit(last.metric)}{#if last.loadKg !== undefined} · {last.loadKg} kg{/if}{#if last.name !== rx.name}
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
  .pair {
    margin: 0 0 0.5rem;
    color: var(--accent-text);
    font-weight: 600;
  }
</style>
