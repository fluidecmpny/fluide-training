<script lang="ts">
  // The bilan: age, health screening, goal, accent, rhythm, equipment, max tests. One question block per screen.
  import AccentPicker from '../components/AccentPicker.svelte';
  import EquipmentPicker from '../components/EquipmentPicker.svelte';
  import ImportBackup from '../components/ImportBackup.svelte';
  import RhythmPicker from '../components/RhythmPicker.svelte';
  import Stepper from '../components/Stepper.svelte';
  import {
    AGE_LABELS,
    GOAL_PARAMS,
    goalsFor,
    PROFILE_ACCENTS,
    screen,
    secondaryGoalsFor,
    testOptions,
    type Accent,
    type AgeBracket,
    type Assessment,
    type Equipment,
    type Goal,
    type ScreeningAnswers,
    type SecondaryGoal,
    type SessionMinutes,
    type TestResult,
  } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';
  import { localToday } from '../lib/platform';

  interface Props {
    app: AppState;
  }
  let { app }: Props = $props();

  const STEPS = ['intro', 'about', 'health', 'goal', 'accent', 'rhythm', 'equipment', 'tests'] as const;
  let stepIndex = $state(0);
  const step = $derived(STEPS[stepIndex]);

  // Each step starts at its top: the health questions leave the page scrolled down.
  $effect(() => {
    void stepIndex;
    void needsClearance;
    window.scrollTo(0, 0);
  });

  // --- About (D-55, D-56) ---------------------------------------------------
  let ageBracket = $state<AgeBracket | null>(null);
  const isMinor = $derived(ageBracket === 'minor');
  /** Under 18: an adult supervises. Asked every time, not stored: without it there is no programme. */
  let supervised = $state(false);
  function chooseAge(age: AgeBracket) {
    ageBracket = age;
    supervised = false;
    // A goal no longer offered must not stay selected out of sight.
    if (goal && !goalsFor(age).includes(goal)) goal = null;
  }

  // Optional, and only used to propose an accent: never stored (D-56).
  type Profile = keyof typeof PROFILE_ACCENTS;
  const PROFILES: { key: Profile | null; label: string }[] = [
    { key: 'female', label: 'Une femme' },
    { key: 'male', label: 'Un homme' },
    { key: null, label: 'Ne pas répondre' },
  ];
  let profile = $state<Profile | null>(null);
  let accent = $state<Accent | undefined>(undefined);
  /** Chosen by hand: the profile no longer changes it. */
  let accentChosen = $state(false);
  function chooseProfile(p: Profile | null) {
    profile = p;
    if (!accentChosen) accent = p ? PROFILE_ACCENTS[p] : undefined;
  }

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
    strength: 'Peu de répétitions, des exercices difficiles, des repos longs.',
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
    // A second goal no longer offered must not stay selected out of sight.
    if (secondaryGoal && !secondaryGoalsFor(g).includes(secondaryGoal)) secondaryGoal = null;
  }

  // --- Rhythm -------------------------------------------------------------
  let sessionsPerWeek = $state(3);
  let sessionMinutes = $state<SessionMinutes>(45);

  // --- Equipment ----------------------------------------------------------
  let equipment = $state<Equipment[]>([]);
  let maxDumbbellKg = $state(10);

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
      .map((o) => ({
        progressionId: o.progressionId,
        stepId: chosenStep[o.progressionId]!,
        max: isMinor || o.noMax ? 0 : (maxValue[o.progressionId] ?? 0),
        ...(o.noMax ? { noMax: true as const } : {}),
      }));
    return {
      date: localToday(),
      goal: goal!,
      ...(secondaryGoal ? { secondaryGoal } : {}),
      ...(ageBracket ? { ageBracket } : {}),
      ...(accent ? { accent } : {}),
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
    step === 'intro' || (step === 'about' && ageBracket !== null && (!isMinor || supervised)) || step === 'accent' || (step === 'health' && healthComplete) || (step === 'goal' && goal !== null) || step === 'rhythm' || step === 'equipment',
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
    <button class="btn btn-ghost" onclick={() => { needsClearance = false; stepIndex = STEPS.indexOf('health'); }}>Revoir mes réponses</button>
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
    {:else if step === 'about'}
      <h1>Toi</h1>
      <p class="muted">Ton âge règle la prudence du programme.</p>
      {#each Object.entries(AGE_LABELS) as [age, label] (age)}
        <button class="choice" aria-pressed={ageBracket === age} onclick={() => chooseAge(age as AgeBracket)}>{label}</button>
      {/each}
      {#if isMinor}
        <p class="notice">
          Avant 18 ans, la musculation se pratique avec un adulte compétent : coach, professeur d'EPS, kinésithérapeute. Ton programme démarre
          facile, sans test au maximum.
        </p>
        <button class="choice" aria-pressed={supervised} onclick={() => (supervised = !supervised)}>
          Un adulte compétent m'encadre pendant mes séances.
        </button>
      {:else if ageBracket === 'senior'}
        <p class="notice">
          Ton programme démarre en mode prudent, un cran en dessous de ton niveau, avec un exercice d'équilibre à l'échauffement.
        </p>
      {/if}
      <h2 class="second">Tu es (facultatif)</h2>
      <p class="muted small">Ta réponse sert seulement à te proposer une priorité, que tu pourras changer. Elle n'est pas enregistrée.</p>
      <div class="stack">
        {#each PROFILES as p (p.label)}
          <button class="choice" aria-pressed={profile === p.key} onclick={() => chooseProfile(p.key)}>{p.label}</button>
        {/each}
      </div>
    {:else if step === 'health'}
      <h1>Ta santé</h1>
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
      <h1>Ton objectif</h1>
      {#each goalsFor(ageBracket ?? undefined) as g (g)}
        <button class="choice" aria-pressed={goal === g} onclick={() => chooseGoal(g)}>
          <strong>{GOAL_PARAMS[g].label}</strong><br />
          <span class="muted small">{GOAL_HINTS[g]}</span>
        </button>
      {/each}
      {#if goal}
        <h2 class="second">En plus, si tu veux</h2>
        <button class="choice" aria-pressed={secondaryGoal === null} onclick={() => (secondaryGoal = null)}>Rien de plus</button>
        {#each SECONDARY.filter((s) => goal && secondaryGoalsFor(goal).includes(s.key)) as s (s.key)}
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
    {:else if step === 'accent'}
      <h1>Ta priorité</h1>
      <p class="muted">
        {#if profile && !accentChosen}
          Proposée d'après ta réponse, sur une préférence moyenne : change-la si elle ne te correspond pas.
        {:else}
          Une zone à travailler davantage ?
        {/if}
      </p>
      <AccentPicker bind:accent onchoose={() => (accentChosen = true)} />
    {:else if step === 'rhythm'}
      <h1>Ton rythme</h1>
      <RhythmPicker bind:sessionsPerWeek bind:sessionMinutes pain={screen(answers as ScreeningAnswers) === 'caution'} />
    {:else if step === 'equipment'}
      <h1>Ton matériel</h1>
      <p class="muted">Le poids du corps suffit. Coche ce que tu as en plus.</p>
      <EquipmentPicker bind:equipment bind:maxDumbbellKg />
    {:else if step === 'tests'}
      <h1>{isMinor ? 'Ton niveau' : 'Tes tests'}</h1>
      {#if isMinor}
        <p class="muted">
          Pour chaque mouvement, choisis avec l'adulte qui t'encadre le niveau le plus difficile que tu fais proprement, sans chercher ton
          maximum. Tu ne sais pas ? Laisse « Je débute ».
        </p>
      {:else}
      <p class="muted">
        Pour chaque mouvement, choisis le niveau le plus difficile que tu fais proprement, puis fais <strong>une série au maximum</strong>
        et note le résultat. Repose-toi 2 à 3 minutes entre deux tests. Tu ne sais pas ? Laisse « Je débute ».
      </p>
      {/if}
      {#each options as o (o.progressionId)}
        <div class="card stack">
          <strong>{o.name}</strong>
          {#if o.noMax && !isMinor}<p class="muted small asked">Choisis juste ton niveau, sans test au maximum.</p>{/if}
          <select bind:value={chosenStep[o.progressionId]} aria-label={`Niveau — ${o.name}`}>
            <option value="">Je débute / je ne sais pas</option>
            {#each o.steps as s (s.id)}<option value={s.id}>{s.name}</option>{/each}
          </select>
          {#if chosenStep[o.progressionId] && !isMinor && !o.noMax}
            {@const seconds = metricOf(o.progressionId) === 'seconds'}
            <Stepper
              bind:value={() => maxValue[o.progressionId] ?? 0, (v) => (maxValue[o.progressionId] = v)}
              step={seconds ? 5 : 1}
              unit={seconds ? 's' : 'rép.'}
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
    margin: 0.75rem 0 0;
    font-size: 1.25rem;
  }
  .bilan {
    flex: 1;
  }
  .bilan h1 {
    margin: 0;
  }
  .progress {
    display: flex;
    gap: 6px;
    margin-bottom: 0.5rem;
  }
  .progress span {
    flex: 1;
    height: 6px;
    border-radius: 3px;
    background: var(--border);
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
  .nav .btn-ghost {
    flex: 0 0 auto;
    width: auto;
  }
  .detail,
  .asked {
    margin: 0;
  }
</style>
