<script lang="ts">
  // Home tab = today (D-34): this week, held weeks, notices, the next session (main action).
  // The month calendar lives in the Progrès tab.
  import ExercisePicker from '../components/ExercisePicker.svelte';
  import {
    addToSession,
    estimatedDayMinutes,
    filterList,
    GOAL_PARAMS,
    goalsLabel,
    heldWeeksStreak,
    hiddenExercises,
    isRetestDue,
    missingFamilies,
    nextTemplateId,
    prescribeExercises,
    removeFromDay,
    retestMinutes,
    retestTests,
    sessionChoices,
    templateList,
    UNFILLED_MINUTES,
    weekSummary,
  } from '../lib/engine';
  import type { Block, Family, Prescription } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';
  import { exportBackup } from '../lib/backup';
  import { localToday } from '../lib/platform';
  import { backupStatus } from '../lib/storage/storage';

  interface Props {
    app: AppState;
  }
  let { app }: Props = $props();

  // Read once per display of the tab: switching tabs refreshes it.
  const today = localToday();

  // Guarded: this screen may be re-evaluated once more right after the programme is reset.
  const programme = $derived(app.data.programme);
  const history = $derived(app.data.history);
  const perWeek = $derived(programme?.sessionsPerWeek ?? 3);
  const params = $derived(GOAL_PARAMS[programme?.goal ?? 'hypertrophy']);
  const proposedId = $derived(programme ? nextTemplateId(programme, history.at(-1)?.templateId) : 'A');

  // Today's choice (D-31, D-41): another template than the proposed one, exercises replaced, added
  // or removed. In memory until « Commencer » (today) or « Garder » (stored in the programme):
  // leaving the tab forgets it.
  type DayItem = { id: string; removed: boolean; /** The template's exercise at this place; none = added. */ original?: string };
  let chosenId = $state<string | null>(null);
  let edits = $state<DayItem[] | null>(null);
  /** Edits as they were when « Modifier » was opened, for « Annuler ». */
  let before: DayItem[] | null = null;
  let editing = $state(false);
  let replacingAt = $state<number | null>(null);
  let adding = $state(false);
  // Re-test (D-45): offered next to the sessions once due, never chosen for the user.
  const tests = $derived(programme && isRetestDue(programme, today) ? retestTests(programme) : []);
  let retestChosen = $state(false);
  const showRetest = $derived(retestChosen && tests.length > 0);
  const nextId = $derived(chosenId ?? proposedId);
  const own = $derived(programme ? templateList(programme, nextId) : { exercises: [], mainCount: 0 });
  const items = $derived<DayItem[]>(edits ?? own.exercises.map((id) => ({ id, removed: false, original: id })));
  const list = $derived({ exercises: items.map((it) => it.id), mainCount: own.mainCount });
  const removed = $derived(items.flatMap((it, i) => (it.removed ? [i] : [])));
  const changed = $derived(items.some((it) => it.removed || it.id !== it.original));
  const session = $derived(programme ? removeFromDay(programme, prescribeExercises(programme, list.exercises, list.mainCount), removed) : []);
  const minutes = $derived(programme ? estimatedDayMinutes(programme, session) : 0);
  const keptCount = $derived(items.length - removed.length);
  const isCustom = (templateId: string) => programme?.customSessions?.[templateId] !== undefined;

  // Warnings, never a block (D-41): a family none of the week's sessions trains any more, and
  // exercises of a kept session that cannot be done today.
  const FAMILY_NAMES: Record<Family, string> = { push: 'poussée', pull: 'tirage', legs: 'jambes', core: 'gainage', skill: 'figures' };
  const missing = $derived(
    programme
      ? missingFamilies([
          items.filter((it) => !it.removed).map((it) => it.id),
          ...programme.templates.filter((t) => t.id !== nextId).map((t) => t.exercises),
        ]).map((f) => FAMILY_NAMES[f])
      : [],
  );
  const hiddenCount = $derived(programme ? hiddenExercises(programme, nextId).length : 0);

  function closeEditor() {
    editing = false;
    replacingAt = null;
    adding = false;
  }
  function openEditor() {
    before = edits;
    editing = true;
  }
  function cancelEdits() {
    edits = before;
    closeEditor();
  }
  function chooseTemplate(id: string) {
    retestChosen = false;
    chosenId = id === proposedId ? null : id;
    edits = null;
    closeEditor();
  }
  function chooseRetest() {
    retestChosen = true;
    edits = null;
    closeEditor();
  }
  function replaceAt(index: number, id: string) {
    edits = items.map((it, i) => (i === index ? { ...it, id } : it));
    replacingAt = null;
  }
  function toggleRemoved(index: number) {
    const item = items[index]!;
    // An exercise added a moment ago simply goes away; the session's own can be put back.
    edits = item.original === undefined ? items.filter((_, i) => i !== index) : items.map((it, i) => (i === index ? { ...it, removed: !it.removed } : it));
    replacingAt = null;
  }
  function add(id: string) {
    edits = addToSession(items, { id, removed: false });
    replacingAt = null;
    adding = false;
  }
  function keep() {
    app.keepSession(nextId, filterList(list, (_, i) => !items[i]!.removed));
    edits = null;
    closeEditor();
  }
  function reset() {
    app.resetSession(nextId);
    edits = null;
    closeEditor();
  }
  function start() {
    app.startSession(localToday(), { templateId: nextId, list, removed });
  }

  // The next session shown the way it will run (D-18): blocks in order, supersets side by side.
  // The circuit runs round by round whatever the blocks: shown as one list, last (D-25).
  const BLOCK_LABELS: Record<Block, string> = { skill: 'Figures', main: 'Bloc principal', accessory: 'Accessoires' };
  const circuitTitle = $derived(params.format === 'circuit' ? 'Circuit' : 'Circuit final');
  const hasCircuit = $derived(session.some((rx) => rx.circuit && rx.sets > 0));
  // `index` = position in today's list, used by the edits. Removed exercises (0 sets) only
  // show while editing, to be put back.
  type Item = { rx: Prescription; index: number };
  const sections = $derived.by(() => {
    const out: { key: string; title: string; groups: Item[][] }[] = [];
    session.forEach((rx, index) => {
      if (rx.sets === 0 && !editing) return;
      const key = rx.circuit ? 'circuit' : rx.block;
      let section = out.find((s) => s.key === key);
      if (!section) {
        section = { key, title: rx.circuit ? circuitTitle : BLOCK_LABELS[rx.block], groups: [] };
        out.push(section);
      }
      const group = section.groups.find((g) => g[0]!.rx.group === rx.group);
      if (group) group.push({ rx, index });
      else section.groups.push([{ rx, index }]);
    });
    return out;
  });
  // Alternated only if both are still in today's session.
  const isPair = (group: Item[]) => group.filter((it) => it.rx.sets > 0).length > 1;

  const week = $derived(weekSummary(app.trainingDays, today, perWeek));
  const streak = $derived(heldWeeksStreak(app.trainingDays, today, app.data.rhythm));
  const backup = $derived(backupStatus(app.data, today));

  const DAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  // TODO: Svelte drops the leading space inside {#if} blocks: « reps· 8 kg », « reps/côté » here,
  // and the same pattern in Session.svelte (objective, last time) and Summary.svelte. Write {' · '}.
  function unit(metric: 'reps' | 'seconds'): string {
    return metric === 'seconds' ? 's' : 'reps';
  }
</script>

{#if programme}
<section class="stack home">
  <header>
    <p class="muted small">Objectif · {goalsLabel(programme)}</p>
    <h1>Cette semaine</h1>
  </header>

  <div class="card week">
    <div class="week-head">
      <p class="count"><strong>{week.done}</strong><span class="muted">{' / '}{week.target} séances</span></p>
      {#if streak > 0}
        <p class="streak small">{streak} semaine{streak > 1 ? 's' : ''} tenue{streak > 1 ? 's' : ''} d'affilée</p>
      {/if}
    </div>
    <ol class="days">
      {#each week.days as day, i (day.date)}
        <li class:trained={day.trained} class:today={day.date === today} aria-label="{DAY_LETTERS[i]}{day.trained ? ', entraîné' : ''}">
          <span class="dot"></span>
          <span class="letter">{DAY_LETTERS[i]}</span>
        </li>
      {/each}
    </ol>
    {#if week.done >= week.target}
      <p class="muted small done-msg">Semaine tenue. Une séance de plus reste possible si tu te sens frais.</p>
    {/if}
  </div>

  {#if backup.reminderDue}
    <div class="notice backup">
      <p class="small">
        {backup.daysSinceExport === null
          ? 'Tes séances ne sont que sur ce téléphone, et tu ne les as jamais sauvegardées.'
          : `Dernière sauvegarde il y a ${backup.daysSinceExport} jours.`}
      </p>
      <button class="btn" onclick={() => exportBackup(app)}>Exporter mes données</button>
    </div>
  {/if}

  {#if app.data.assessment?.screening.jointPainOrInjury ?? programme.conservative}
    <p class="notice">Mode prudent : tu as signalé une douleur. Arrête tout exercice qui la réveille.</p>
  {/if}
  {#if programme.goal === 'toning' || programme.secondaryGoal === 'toning'}
    <p class="notice small">Rappel : pour affiner la silhouette, l'alimentation compte davantage que l'entraînement.</p>
  {/if}

  <div class="card next stack">
    <div class="next-head">
      <h2>Prochaine séance</h2>
      {#if !showRetest}
        <button class="btn-ghost edit-btn" onclick={() => (editing ? cancelEdits() : openEditor())}>
          {editing ? 'Annuler' : 'Modifier'}
        </button>
      {/if}
    </div>
    {#if programme.templates.length > 1 || tests.length > 0}
      <div class="template-choice" class:many={programme.templates.length > 2} role="radiogroup" aria-label="Séance du jour">
        {#each programme.templates as t (t.id)}
          <button role="radio" aria-checked={!showRetest && t.id === nextId} class:active={!showRetest && t.id === nextId} onclick={() => chooseTemplate(t.id)}>
            {t.name}{#if t.id === proposedId}<span class="small">&nbsp;· prévue</span>{/if}{#if isCustom(t.id)}<span class="small muted custom">modifiée</span>{/if}
          </button>
        {/each}
        {#if tests.length > 0}
          <button role="radio" aria-checked={showRetest} class:active={showRetest} onclick={chooseRetest}>Re-test</button>
        {/if}
      </div>
    {/if}
    {#if showRetest}
      <p class="small rest">
        Ton dernier test a plus de 6 semaines. Refais une série au maximum sur chaque mouvement pour ajuster ton programme. Il compte comme
        une séance. Environ {retestMinutes(tests)} min, échauffement et repos compris.
      </p>
      <ol class="exercises">
        {#each tests as t (t.progressionId)}
          <li><div class="row"><span class="name">{t.name}</span><span class="dose">max</span></div></li>
        {/each}
      </ol>
      <button class="btn btn-primary" onclick={() => app.startRetest(localToday())}>Commencer le re-test</button>
    {:else}
    {#each sections as section (section.key)}
      <div class="section">
        <h3 class="muted">{section.title}</h3>
        <ol class="exercises">
          {#each section.groups as group (group[0]!.index)}
            <li class:pair={isPair(group)}>
              {#if isPair(group)}<p class="pair-label small">En alternance</p>{/if}
              {#each group as { rx, index } (index)}
                <div class="row" class:removed={rx.sets === 0}>
                  <span class="name">{rx.name}{#if items[index] && items[index].id !== items[index].original}<span class="small muted"> · aujourd'hui</span>{/if}</span>
                  {#if rx.sets > 0}
                    <span class="dose">
                      {rx.sets} × {rx.target} {unit(rx.metric)}{#if rx.perSide} /côté{/if}{#if rx.loadKg !== undefined} · {rx.loadKg} kg{/if}
                    </span>
                  {:else}
                    <span class="dose">retiré</span>
                  {/if}
                </div>
                {#if editing}
                  {@const choices = rx.sets > 0 ? sessionChoices(programme, list.exercises, rx.exerciseId) : []}
                  <div class="edit-row">
                    {#if choices.length > 0}
                      <button class="btn-ghost small" onclick={() => { replacingAt = replacingAt === index ? null : index; adding = false; }}>Remplacer</button>
                    {/if}
                    <button class="btn-ghost small" disabled={rx.sets > 0 && keptCount <= 1} onclick={() => toggleRemoved(index)}>
                      {rx.sets === 0 ? 'Remettre' : 'Retirer'}
                    </button>
                  </div>
                  {#if replacingAt === index}
                    <ExercisePicker {programme} groups={choices} openFirst onpick={(id) => replaceAt(index, id)} />
                  {/if}
                {/if}
              {/each}
            </li>
          {/each}
        </ol>
      </div>
    {/each}
    {#if editing}
      <button class="btn btn-ghost" aria-expanded={adding} onclick={() => { adding = !adding; replacingAt = null; }}>+ Ajouter un exercice</button>
      {#if adding}<ExercisePicker {programme} groups={sessionChoices(programme, list.exercises)} onpick={add} />{/if}
      {#if hiddenCount > 0}
        <p class="notice small">
          {hiddenCount} exercice{hiddenCount > 1 ? 's' : ''} de ta séance {hiddenCount > 1 ? 'sont masqués' : 'est masqué'} : matériel absent ou
          niveau pas encore atteint. Si tu gardes une nouvelle version, {hiddenCount > 1 ? 'ils n\'y seront' : 'il n\'y sera'} plus.
        </p>
      {/if}
      {#if missing.length > 0}
        <p class="notice small">Il manque dans ta semaine : {missing.join(', ')}. Tu peux continuer, mais ton programme sera moins équilibré.</p>
      {/if}
    {/if}
    <p class="muted small rest">
      {#if params.format === 'circuit'}
        Circuit : enchaîne les exercices, {params.roundRestSeconds} s de repos entre les tours.
      {:else}
        Environ {minutes} min, échauffement et retour au calme compris.{#if hasCircuit}{' '}
          Circuit final : enchaîne les exercices, {GOAL_PARAMS.toning.roundRestSeconds} s de repos entre les tours.{/if}
      {/if}
    </p>
    {#if minutes <= programme.sessionMinutes - UNFILLED_MINUTES && !changed && !isCustom(nextId)}
      <!-- An honest short session rather than filler (D-47). Only for the sessions the engine proposes. -->
      <p class="muted small rest">
        {params.format === 'circuit' ? `Environ ${minutes} min : c'est` : "C'est"} moins que les {programme.sessionMinutes} min prévues.{' '}
        {programme.ageBracket === 'minor'
          ? 'Avant 18 ans, deux séries par exercice suffisent pour débuter.'
          : "Ton matériel et ton niveau actuels n'offrent pas assez d'exercices différents pour remplir la durée."}
      </p>
    {/if}
    {#if minutes > programme.sessionMinutes}
      <!-- The estimate is already given just above, except for a session run as a circuit. -->
      <p class="notice small">
        {params.format === 'circuit' ? `Environ ${minutes} min : c'est` : "C'est"} plus que les {programme.sessionMinutes} min prévues.
      </p>
    {/if}
    {#if editing}
      <!-- One decision at a time: « Commencer » comes back once the edits are settled. -->
      <button class="btn btn-primary" disabled={!changed} onclick={closeEditor}>Aujourd'hui seulement</button>
      <button class="btn" disabled={!changed} onclick={keep}>Garder pour les prochaines fois</button>
      {#if isCustom(nextId)}
        <button class="btn btn-ghost" onclick={reset}>Revenir à la séance proposée</button>
      {/if}
      <p class="muted small rest">Si tu gardes, les séries sont réparties à nouveau pour tenir la durée prévue. Tes progrès ne changent pas.</p>
    {:else}
      <!-- An active session always takes over the screen (App.svelte), so there is no "resume" here. -->
      <button class="btn btn-primary" onclick={start}>Commencer la séance</button>
    {/if}
    {/if}
  </div>

</section>
{/if}

<style>
  .home {
    flex: 1;
  }
  .backup p {
    margin: 0 0 0.6rem;
  }
  header p,
  header h1 {
    margin: 0;
  }
  h2 {
    margin: 0;
    font-size: 1.1rem;
  }

  /* Week */
  .week-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .count {
    margin: 0;
    font-size: 1.1rem;
  }
  .count strong {
    font-size: 2rem;
    font-variant-numeric: tabular-nums;
  }
  .streak {
    margin: 0;
    color: var(--accent-text);
    font-weight: 600;
  }
  .days {
    list-style: none;
    margin: 0.75rem 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
  }
  .days li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.3rem;
  }
  .dot {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 2px solid var(--border);
  }
  .days li.trained .dot {
    background: var(--accent);
    border-color: var(--accent);
  }
  .days li.today .dot {
    border-color: var(--text);
  }
  .letter {
    font-size: 0.8rem;
    color: var(--muted);
  }
  .days li.today .letter {
    color: var(--text);
    font-weight: 700;
  }
  .done-msg {
    margin: 0.75rem 0 0;
  }

  /* Next session */
  .exercises {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .section h3 {
    margin: 0 0 0.15rem;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .exercises li {
    padding: 0.55rem 0;
    border-bottom: 1px solid var(--border);
  }
  .exercises li:last-child {
    border-bottom: none;
  }
  .row {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
  }
  /* Superset: a bar on the left ties the two exercises together. */
  .exercises li.pair {
    border-left: 3px solid var(--accent);
    padding-left: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .pair-label {
    margin: 0;
    color: var(--accent-text);
    font-weight: 600;
  }
  .dose {
    color: var(--muted);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .rest {
    margin: 0;
  }

  /* Today's choice and edits (D-31, D-41) */
  .next-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
  }
  .edit-btn {
    min-height: 48px;
    padding: 0 0.75rem;
    color: var(--accent-text);
    font-weight: 600;
  }
  .template-choice {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: 0.5rem;
  }
  /* Upper / lower cycle (D-47): four sessions, and the re-test, do not fit in one row on a phone. */
  .template-choice.many {
    grid-auto-flow: row;
    grid-template-columns: 1fr 1fr;
  }
  .template-choice button {
    min-height: 48px;
    padding: 0.4rem 0.5rem;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: transparent;
    font-weight: 600;
  }
  .custom {
    display: block;
    font-weight: 500;
  }
  .template-choice button.active {
    background: var(--surface-2);
    border-color: var(--accent);
  }
  .row.removed .name {
    text-decoration: line-through;
    color: var(--muted);
  }
  .edit-row {
    display: flex;
    gap: 0.5rem;
    justify-content: flex-end;
  }
  .edit-row button {
    min-height: 48px;
    padding: 0 0.75rem;
    color: var(--accent-text);
  }
  .edit-row button:disabled {
    opacity: 0.4;
  }
</style>
