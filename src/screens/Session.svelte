<script lang="ts">
  // Session mode: built to be read from a phone lying on the floor, and used with one hand.
  import { onDestroy, onMount } from 'svelte';
  import HowToSheet from '../components/HowToSheet.svelte';
  import RestSun from '../components/RestSun.svelte';
  import Stepper from '../components/Stepper.svelte';
  import { cooldownFor, EFFORT_CUES, EFFORT_REMINDERS, exerciseGuide, lastPerformance, warmupFor } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';
  import { currentSlot, isBeforeStart, isFinished, restRemaining, sessionPrescriptions } from '../lib/session/flow';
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

  // Where we are in the session: one bar per exercise, in the order they are met, as long as its sets.
  const bars = $derived.by(() => {
    const out: { exercise: number; sets: number; done: number }[] = [];
    session?.queue.forEach(({ exerciseIndex }, i) => {
      let bar = out.find((b) => b.exercise === exerciseIndex);
      if (!bar) out.push((bar = { exercise: exerciseIndex, sets: 0, done: 0 }));
      bar.sets++;
      if (i < session.cursor) bar.done++;
    });
    return out;
  });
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
  const unit = $derived(`${rx?.metric === 'seconds' ? 'secondes' : 'répétitions'}${rx?.perSide ? ' par côté' : ''}`);
</script>

{#if session}
<section class="session">
  <header class="top">
    <div class="bars" role="img" aria-label="{session.cursor} séries faites sur {session.queue.length}">
      {#each bars as bar (bar.exercise)}
        <span style:flex-grow={bar.sets}><span style:width={`${(bar.done / bar.sets) * 100}%`}></span></span>
      {/each}
    </div>
    <button class="menu-btn" onclick={() => (menuOpen ? closeMenu() : (menuOpen = true))} aria-expanded={menuOpen} aria-label="Options de la séance">⋯</button>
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
    <div class="rest">
      <RestSun seconds={rest} text={fmt(rest)} />
      <div class="after">
        <div>
          <p class="muted small">Ensuite, {rx.circuit ? 'tour' : 'série'} {slot!.setIndex + 1} sur {rx.sets}</p>
          <p class="wide">{rx.name}</p>
        </div>
        {#if guide}<button class="pill" onclick={() => (showGuide = true)}>Comment faire</button>{/if}
      </div>
    </div>
    <button class="btn big" onclick={() => app.skipRest()}>Passer le repos</button>
  {:else if rx && slot}
    <div class="exercise">
      <p class="label">{rx.circuit ? 'Tour' : 'Série'} {slot.setIndex + 1} sur {rx.sets}{#if rx.loadKg !== undefined}{' · '}{rx.loadKg} kg{/if}</p>
      <h1 class="name">{rx.name}</h1>
      <p class="muted">{rx.cue}</p>
      {#if guide}<button class="pill" onclick={() => (showGuide = true)}>Comment faire</button>{/if}
    </div>

    {#if rx.metric === 'seconds'}
      <button class="btn hold" onclick={toggleHold}>
        {holdStartedAt === null ? 'Lancer le chrono' : `Stop · ${holdElapsed} s`}
      </button>
    {/if}

    <Stepper bind:value step={rx.metric === 'seconds' ? 5 : 1} {unit} size="large" label="Résultat de la série" />
    <p class="muted target">
      Objectif {rx.target}{#if last}. Dernière fois : {last.values.join(', ')}{#if last.metric !== rx.metric}{' '}{last.metric === 'seconds' ? 's' : 'répétitions'}{/if}{#if last.loadKg !== undefined && last.loadKg !== rx.loadKg}{' '}à {last.loadKg} kg{/if}{#if last.name !== rx.name}{' '}({last.name}){/if}{/if}
      <span class="reserve">{EFFORT_REMINDERS[rx.metric]}</span>
    </p>
    <button class="btn btn-primary big" onclick={validateSet}>Valider la série</button>
  {/if}
</section>
{#if showGuide && guide}
  <HowToSheet {guide} {...(rx ? { effort: EFFORT_CUES[rx.metric] } : {})} onclose={() => (showGuide = false)} />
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
    gap: 1rem;
  }
  .menu-btn {
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    font-size: 1.35rem;
    line-height: 1;
    background: var(--surface);
  }
  .bars {
    flex: 1;
    display: flex;
    gap: 4px;
  }
  .bars > span {
    flex-basis: 0;
    height: 6px;
    border-radius: 3px;
    background: var(--border);
    overflow: hidden;
  }
  .bars > span > span {
    display: block;
    height: 100%;
    background: var(--accent);
    transition: width 0.3s ease;
  }
  .target {
    margin: 0;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .reserve {
    display: block;
    color: var(--text);
  }
  .rest {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 1rem;
  }
  .after {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
  }
  .after p {
    margin: 0;
  }
  .after .wide {
    font-size: 1.4rem;
    line-height: 1.2;
  }
  .after .pill {
    flex: none;
  }
  .exercise {
    flex: 1;
  }
  .name {
    font-size: 2.2rem;
    line-height: 1.05;
    margin: 0.35rem 0 0.6rem;
    overflow-wrap: break-word;
  }
  .hold {
    min-height: 64px;
  }
  .phase {
    flex: 1;
  }
  .phase .name {
    margin-bottom: 0;
  }
  .drills {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .drills li {
    display: flex;
    flex-direction: column;
    padding: 0.7rem 0;
  }
  .drills li + li {
    border-top: 1px solid var(--border);
  }
</style>
