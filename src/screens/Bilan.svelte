<script lang="ts">
  // The bilan: health screening, goal, rhythm, equipment, max tests. One question block per screen.
  import ImportBackup from '../components/ImportBackup.svelte';
  import Stepper from '../components/Stepper.svelte';
  import {
    GOAL_PARAMS,
    screen,
    testOptions,
    type Assessment,
    type Equipment,
    type Goal,
    type ScreeningAnswers,
    type SecondaryGoal,
    type TestResult,
  } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';
  import { localToday } from '../lib/platform';

  interface Props {
    app: AppState;
  }
  let { app }: Props = $props();

  const STEPS = ['intro', 'health', 'goal', 'rhythm', 'equipment', 'tests'] as const;
  let stepIndex = $state(0);
  const step = $derived(STEPS[stepIndex]);

  // Each step starts at its top: the health questions leave the page scrolled down.
  $effect(() => {
    void stepIndex;
    void needsClearance;
    window.scrollTo(0, 0);
  });

  // --- Health -------------------------------------------------------------
  const QUESTIONS: { key: keyof ScreeningAnswers; text: string }[] = [
    { key: 'chestPain', text: 'Ressens-tu une douleur dans la poitrine, au repos ou à l’effort ?' },
    { key: 'dizziness', text: 'As-tu déjà eu des vertiges ou un malaise pendant un effort ?' },
    { key: 'heartCondition', text: 'Un médecin t’a-t-il diagnostiqué un problème cardiaque, ou conseillé de limiter l’activité physique ?' },
    { key: 'recentSurgery', text: 'As-tu été opéré·e dans les 6 derniers mois ?' },
    { key: 'pregnancyOrPostpartum', text: 'Es-tu enceinte, ou as-tu accouché récemment ?' },
    { key: 'jointPainOrInjury', text: 'As-tu en ce moment une douleur articulaire ou une blessure (dos, épaule, genou, poignet…) ?' },
  ];
  let answers = $state<Partial<Record<keyof ScreeningAnswers, boolean>>>({});
  const healthComplete = $derived(QUESTIONS.every((q) => answers[q.key] !== undefined));

  // --- Goal ---------------------------------------------------------------
  const GOAL_HINTS: Record<Goal, string> = {
    strength: 'Peu de répétitions, des variantes difficiles, des repos longs.',
    hypertrophy: 'Des séries de 8 à 12 répétitions pour construire du muscle.',
    endurance: 'Beaucoup de répétitions, des repos courts.',
    skills: 'Les bases de la callisthénie et des figures : équilibre, muscle-up.',
    toning: 'Des circuits enchaînés, intenses et rythmés.',
  };
  let goal = $state<Goal | null>(null);
  // Optional second goal (D-25): only the two that add their own block.
  const SECONDARY: { key: SecondaryGoal; label: string; hint: string }[] = [
    { key: 'skills', label: 'Figures', hint: 'Callisthénie en début de séance.' },
    { key: 'toning', label: 'Circuit final', hint: 'Affinage : les exercices de fin enchaînés en circuit.' },
  ];
  let secondaryGoal = $state<SecondaryGoal | null>(null);
  function chooseGoal(g: Goal) {
    goal = g;
    if (secondaryGoal === g) secondaryGoal = null;
  }

  // --- Rhythm -------------------------------------------------------------
  let sessionsPerWeek = $state(3);
  let sessionMinutes = $state<30 | 45 | 60>(45);

  // --- Equipment ----------------------------------------------------------
  const EQUIPMENT: { key: Equipment; label: string }[] = [
    { key: 'pullup_bar', label: 'Barre de traction' },
    { key: 'dumbbells', label: 'Haltères' },
    { key: 'bands', label: 'Élastiques de musculation' },
  ];
  let equipment = $state<Equipment[]>([]);
  let maxDumbbellKg = $state(10);
  function toggleEquipment(key: Equipment) {
    equipment = equipment.includes(key) ? equipment.filter((e) => e !== key) : [...equipment, key];
  }

  // --- Tests --------------------------------------------------------------
  const options = $derived(goal ? testOptions(goal, equipment, secondaryGoal ?? undefined) : []);
  /** Chosen rung per ladder; '' = « je ne sais pas » (no test, start at the bottom). */
  let chosenStep = $state<Record<string, string>>({});
  let maxValue = $state<Record<string, number>>({});

  function metricOf(progressionId: string): 'reps' | 'seconds' {
    const option = options.find((o) => o.progressionId === progressionId);
    return option?.steps.find((s) => s.id === chosenStep[progressionId])?.metric ?? 'reps';
  }

  // --- Submit -------------------------------------------------------------
  let needsClearance = $state(false);
  let clearance = $state(false);
  let error = $state<string | null>(null);

  function buildAssessment(): Assessment {
    const tests: TestResult[] = options
      .filter((o) => chosenStep[o.progressionId])
      .map((o) => ({ progressionId: o.progressionId, stepId: chosenStep[o.progressionId]!, max: maxValue[o.progressionId] ?? 0 }));
    return {
      date: localToday(),
      goal: goal!,
      ...(secondaryGoal ? { secondaryGoal } : {}),
      sessionsPerWeek,
      sessionMinutes,
      equipment: [...equipment],
      ...(equipment.includes('dumbbells') ? { maxDumbbellKg } : {}),
      screening: answers as ScreeningAnswers,
      medicalClearance: clearance,
      tests,
    };
  }

  function submit() {
    error = null;
    try {
      const result = app.completeAssessment(buildAssessment());
      needsClearance = result.status === 'needs_clearance';
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }

  const canNext = $derived(
    step === 'intro' || (step === 'health' && healthComplete) || (step === 'goal' && goal !== null) || step === 'rhythm' || step === 'equipment',
  );
</script>

<section class="stack bilan">
  {#if needsClearance}
    <h1>Un avis médical d'abord</h1>
    <p>
      Tes réponses au questionnaire santé demandent l'avis d'un professionnel de santé (médecin, kinésithérapeute) avant de
      commencer un programme de renforcement.
    </p>
    <p class="muted">fluide.training n'est pas un dispositif médical et ne peut pas évaluer ces situations à ta place.</p>
    <button class="choice" aria-pressed={clearance} onclick={() => (clearance = !clearance)}>
      Un professionnel de santé m'a autorisé·e à pratiquer le renforcement musculaire.
    </button>
    <div class="spacer"></div>
    <button class="btn btn-primary" disabled={!clearance} onclick={submit}>Générer mon programme</button>
    <button class="btn btn-ghost" onclick={() => { needsClearance = false; stepIndex = 1; }}>Revoir mes réponses</button>
  {:else}
    <div class="progress" aria-hidden="true">
      {#each STEPS as _, i}<span class:done={i <= stepIndex}></span>{/each}
    </div>

    {#if step === 'intro'}
      <h1>Ton bilan</h1>
      <p>Quelques questions, puis quelques tests simples : environ 10 minutes. fluide.training construit ensuite un programme à ton niveau.</p>
      <p class="notice">
        fluide.training n'est pas un dispositif médical. En cas de doute sur ta santé, demande l'avis d'un professionnel. Arrête un exercice
        dès qu'il provoque une douleur.
      </p>
      <!-- A new phone has no settings tab yet: restoring an export starts here (D-22). -->
      <p class="muted small restore">Tu changes de téléphone ? Reprends là où tu en étais :</p>
      <ImportBackup {app} label="Importer une sauvegarde" />
    {:else if step === 'health'}
      <h2>Ta santé</h2>
      {#each QUESTIONS as q (q.key)}
        <div class="question">
          <p>{q.text}</p>
          <div class="segmented">
            <button class="choice" aria-pressed={answers[q.key] === false} onclick={() => (answers[q.key] = false)}>Non</button>
            <button class="choice" aria-pressed={answers[q.key] === true} onclick={() => (answers[q.key] = true)}>Oui</button>
          </div>
        </div>
      {/each}
      {#if healthComplete && screen(answers as ScreeningAnswers) === 'caution'}
        <p class="notice">Ton programme démarrera en mode prudent, un cran en dessous de ton niveau. Arrête tout exercice douloureux.</p>
      {/if}
    {:else if step === 'goal'}
      <h2>Ton objectif</h2>
      {#each Object.keys(GOAL_PARAMS) as g (g)}
        <button class="choice" aria-pressed={goal === g} onclick={() => chooseGoal(g as Goal)}>
          <strong>{GOAL_PARAMS[g as Goal].label}</strong><br />
          <span class="muted small">{GOAL_HINTS[g as Goal]}</span>
        </button>
      {/each}
      {#if goal}
        <h2 class="second">En plus, si tu veux</h2>
        <button class="choice" aria-pressed={secondaryGoal === null} onclick={() => (secondaryGoal = null)}>Rien de plus</button>
        {#each SECONDARY.filter((s) => s.key !== goal) as s (s.key)}
          <button class="choice" aria-pressed={secondaryGoal === s.key} onclick={() => (secondaryGoal = s.key)}>
            <strong>{s.label}</strong><br />
            <span class="muted small">{s.hint}</span>
          </button>
        {/each}
      {/if}
      {#if goal === 'toning' || secondaryGoal === 'toning'}
        <p class="notice">
          Pour affiner la silhouette, l'alimentation compte davantage que l'entraînement. fluide.training s'occupe de l'entraînement, et
          ne promet aucune perte de poids.
        </p>
      {/if}
    {:else if step === 'rhythm'}
      <h2>Ton rythme</h2>
      <p class="muted">Séances par semaine</p>
      <div class="segmented">
        {#each [2, 3, 4] as n (n)}
          <button class="choice" aria-pressed={sessionsPerWeek === n} onclick={() => (sessionsPerWeek = n)}>{n}</button>
        {/each}
      </div>
      <p class="muted">Durée d'une séance</p>
      <div class="segmented">
        {#each [30, 45, 60] as const as m (m)}
          <button class="choice" aria-pressed={sessionMinutes === m} onclick={() => (sessionMinutes = m)}>{m} min</button>
        {/each}
      </div>
    {:else if step === 'equipment'}
      <h2>Ton matériel</h2>
      <p class="muted">Le poids du corps suffit. Coche ce que tu as en plus.</p>
      {#each EQUIPMENT as item (item.key)}
        <button class="choice" aria-pressed={equipment.includes(item.key)} onclick={() => toggleEquipment(item.key)}>{item.label}</button>
      {/each}
      {#if equipment.includes('dumbbells')}
        <div class="card stack">
          <p>Haltère le plus lourd dont tu disposes (par main)</p>
          <Stepper bind:value={maxDumbbellKg} min={1} max={60} unit="kg" label="Charge maximale" />
        </div>
      {/if}
    {:else if step === 'tests'}
      <h2>Tes tests</h2>
      <p class="muted">
        Pour chaque mouvement, choisis la variante la plus difficile que tu fais proprement, puis fais <strong>une série au maximum</strong>
        et note le résultat. Repose-toi 2 à 3 minutes entre deux tests. Tu ne sais pas ? Laisse « Je débute ».
      </p>
      {#each options as o (o.progressionId)}
        <div class="card stack">
          <strong>{o.name}</strong>
          <select bind:value={chosenStep[o.progressionId]} aria-label={`Variante — ${o.name}`}>
            <option value="">Je débute / je ne sais pas</option>
            {#each o.steps as s (s.id)}<option value={s.id}>{s.name}</option>{/each}
          </select>
          {#if chosenStep[o.progressionId]}
            {@const seconds = metricOf(o.progressionId) === 'seconds'}
            <Stepper
              bind:value={() => maxValue[o.progressionId] ?? 0, (v) => (maxValue[o.progressionId] = v)}
              step={seconds ? 5 : 1}
              unit={seconds ? 's' : 'reps'}
              label={`Maximum — ${o.name}`}
            />
          {/if}
        </div>
      {/each}
      {#if error}
        <!-- The engine's messages are for developers: the user gets French, the detail stays for a bug report. -->
        <div class="notice">
          <p>Ton programme n'a pas pu être créé. Reviens en arrière pour vérifier tes réponses ; si ça se reproduit, c'est un défaut de l'app.</p>
          <p class="muted small detail">Détail technique : {error}</p>
        </div>
      {/if}
    {/if}

    <div class="spacer"></div>
    <div class="nav">
      {#if stepIndex > 0}
        <button class="btn btn-ghost" onclick={() => stepIndex--}>Retour</button>
      {/if}
      {#if step === 'tests'}
        <button class="btn btn-primary" onclick={submit}>Créer mon programme</button>
      {:else}
        <button class="btn btn-primary" disabled={!canNext} onclick={() => stepIndex++}>
          {step === 'intro' ? 'Commencer' : 'Suivant'}
        </button>
      {/if}
    </div>
  {/if}
</section>

<style>
  h2.second {
    margin-top: 0.75rem;
  }
  .bilan {
    flex: 1;
  }
  .progress {
    display: flex;
    gap: 6px;
    margin-bottom: 0.5rem;
  }
  .progress span {
    flex: 1;
    height: 4px;
    border-radius: 2px;
    background: var(--surface-2);
  }
  .progress span.done {
    background: var(--accent);
  }
  .question p {
    margin-bottom: 0.5rem;
  }
  .nav {
    display: flex;
    gap: 0.75rem;
  }
  .detail {
    margin: 0;
  }
</style>
