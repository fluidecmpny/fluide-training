<script lang="ts">
  // Home tab = today (D-34): this week, held weeks, notices, the next session (main action).
  // The month calendar lives in the Progrès tab.
  import ExercisePicker from '../components/ExercisePicker.svelte';
  import SunFigure from '../components/SunFigure.svelte';
  import {
    addToSession,
    estimatedDayMinutes,
    filterList,
    GOAL_PARAMS,
    heldWeekDates,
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
  // Folded by default (D-61): the accessories, and the choice of another session.
  let showAll = $state(false);
  let choosing = $state(false);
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
    // The editor is long and « Commencer » is at the top.
    if (editing) window.scrollTo(0, 0);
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
    choosing = false;
    chosenId = id === proposedId ? null : id;
    edits = null;
    closeEditor();
  }
  function chooseRetest() {
    choosing = false;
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
  const BLOCK_LABELS: Record<Block, string> = { skill: 'Figures', main: 'Bloc principal', accessory: 'Exercices complémentaires' };
  const circuitTitle = $derived(params.format === 'circuit' ? 'Circuit' : 'Circuit final');
  const hasCircuit = $derived(session.some((rx) => rx.circuit && rx.sets > 0));
  // `index` = position in today's list, used by the edits. Removed exercises (0 sets) only
  // show while editing, to be put back.
  type Item = { rx: Prescription; index: number };
  const accessoryCount = $derived(session.filter((rx) => rx.block === 'accessory' && rx.sets > 0).length);
  // Nothing to fold when the accessories are all there is.
  const unfolded = $derived(showAll || editing || accessoryCount === keptCount);
  const sections = $derived.by(() => {
    const out: { key: string; title: string; groups: Item[][] }[] = [];
    session.forEach((rx, index) => {
      if (rx.sets === 0 && !editing) return;
      if (rx.block === 'accessory' && !unfolded) return;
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
  // In total, not in a row (D-71): one missed session must not wipe out months.
  const held = $derived(heldWeekDates(app.trainingDays, app.data.rhythm).length);
  const backup = $derived(backupStatus(app.data, today));

  const DAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  const dateLabel = new Date(`${today}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const left = $derived(week.target - week.done);
  const title = $derived(left <= 0 ? 'Semaine tenue' : week.done === 0 ? 'Cette semaine' : `Encore ${left} séance${left > 1 ? 's' : ''}`);

  /** « 3 × 8 par côté · 7 kg ». The unit is only said for holds: everything else is counted in reps. */
  function dose(rx: Prescription): string {
    const load = rx.loadKg === undefined ? '' : ` · ${rx.loadKg} kg`;
    return `${rx.sets} × ${rx.target}${rx.metric === 'seconds' ? ' s' : ''}${rx.perSide ? ' par côté' : ''}${load}`;
  }
</script>

{#if programme}
<section class="stack home">
  <header>
    <p class="muted date">{dateLabel}</p>
    <h1>{title}</h1>
  </header>

  <div>
    <ol class="days">
      {#each week.days as day, i (day.date)}
        <li class:trained={day.trained} class:today={day.date === today} aria-label="{DAY_LETTERS[i]}{day.trained ? ', entraîné' : ''}">{DAY_LETTERS[i]}</li>
      {/each}
    </ol>
    <p class="muted small count">
      <strong>{week.done} séance{week.done > 1 ? 's' : ''} sur {week.target}</strong>{#if held > 0}, {held} semaine{held > 1 ? 's' : ''} tenue{held > 1 ? 's' : ''} au total{/if}
    </p>
    {#if left <= 0}
      <p class="muted small count">Une séance de plus reste possible si tu te sens frais.</p>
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

  {#if !editing}
    <div class="hero next">
      <div class="sun"><SunFigure /></div>
      {#if programme.templates.length > 1 || tests.length > 0}
        <button class="pill change" aria-expanded={choosing} onclick={() => (choosing = !choosing)}>{tests.length > 0 ? 'Changer ou tester' : 'Changer'}</button>
      {/if}
      <div class="next-text">
        <h2 class="wide">{showRetest ? 'Nouveau test' : programme.templates.find((t) => t.id === nextId)?.name}</h2>
        {#if showRetest}
          <p class="muted">Environ {retestMinutes(tests)} min, {tests.length} test{tests.length > 1 ? 's' : ''}</p>
          <button class="btn btn-primary" onclick={() => app.startRetest(localToday())}>Commencer le test</button>
        {:else}
          <p class="muted">Environ {minutes} min, {keptCount} exercice{keptCount > 1 ? 's' : ''}{#if isCustom(nextId)}, modifiée{/if}</p>
          <!-- An active session always takes over the screen (App.svelte), so there is no "resume" here. -->
          <button class="btn btn-primary" onclick={start}>Commencer</button>
        {/if}
      </div>
    </div>
  {/if}

  <!-- A due re-test is offered next to the sessions (D-45), and announced by « Changer ». -->
  {#if !editing && choosing}
    <div class="template-choice" role="radiogroup" aria-label="Séance du jour">
      {#each programme.templates as t (t.id)}
        <button role="radio" aria-checked={!showRetest && t.id === nextId} class:active={!showRetest && t.id === nextId} onclick={() => chooseTemplate(t.id)}>
          {t.name}{#if t.id === proposedId}<span class="small muted">prévue</span>{/if}{#if isCustom(t.id)}<span class="small muted">modifiée</span>{/if}
        </button>
      {/each}
      {#if tests.length > 0}
        <button role="radio" aria-checked={showRetest} class:active={showRetest} onclick={chooseRetest}>Nouveau test<span class="small muted">6 semaines passées</span></button>
      {/if}
    </div>
  {/if}

  {#if showRetest}
    <div>
      <h2>Au programme</h2>
      <p class="small muted">Une série au maximum sur chaque mouvement, pour ajuster ton programme. Il compte comme une séance.</p>
      <ol class="exercises">
        {#each tests as t (t.progressionId)}
          <li><div class="row"><span class="name">{t.name}</span><span class="dose">max</span></div></li>
        {/each}
      </ol>
    </div>
  {:else}
    <div class="programme">
      <div class="next-head">
        <h2>{editing ? 'Modifier la séance' : 'Au programme'}</h2>
        <button class="edit-btn" onclick={() => (editing ? cancelEdits() : openEditor())}>{editing ? 'Annuler' : 'Modifier'}</button>
      </div>
      {#each sections as section (section.key)}
        <div class="section">
          {#if sections.length > 1}<h3 class="muted">{section.title}</h3>{/if}
          <ol class="exercises">
            {#each section.groups as group (group[0]!.index)}
              <li>
                {#if unfolded && isPair(group)}<p class="pair-label">En alternance</p>{/if}
                {#each group as { rx, index } (index)}
                  <div class="row" class:removed={rx.sets === 0}>
                    <span class="name">{rx.name}{#if items[index] && items[index].id !== items[index].original}<span class="small muted">{' · '}aujourd'hui</span>{/if}</span>
                    <span class="dose">{rx.sets > 0 ? dose(rx) : 'retiré'}</span>
                  </div>
                  {#if editing}
                    {@const choices = rx.sets > 0 ? sessionChoices(programme, list.exercises, rx.exerciseId) : []}
                    <div class="edit-row">
                      {#if choices.length > 0}
                        <button class="edit-btn small" onclick={() => { replacingAt = replacingAt === index ? null : index; adding = false; }}>Remplacer</button>
                      {/if}
                      <button class="edit-btn small" disabled={rx.sets > 0 && keptCount <= 1} onclick={() => toggleRemoved(index)}>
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
      {#if !editing && accessoryCount > 0 && accessoryCount < keptCount}
        <button class="line fold muted" aria-expanded={showAll} onclick={() => (showAll = !showAll)}>
          <span class="grow">{showAll ? 'Replier les exercices complémentaires' : `Et ${accessoryCount} exercice${accessoryCount > 1 ? 's' : ''} complémentaire${accessoryCount > 1 ? 's' : ''}`}</span>
        </button>
      {/if}
    </div>

    {#if editing}
      <button class="btn" aria-expanded={adding} onclick={() => { adding = !adding; replacingAt = null; }}>+ Ajouter un exercice</button>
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
      <p class="muted small rest">Environ {minutes} min, échauffement et retour au calme compris.</p>
    {/if}
    {#if hasCircuit && unfolded}
      <p class="muted small rest">
        {circuitTitle} : enchaîne les exercices, {GOAL_PARAMS.toning.roundRestSeconds} s de repos entre les tours.
      </p>
    {/if}
    {#if minutes <= programme.sessionMinutes - UNFILLED_MINUTES && !changed && !isCustom(nextId)}
      <!-- An honest short session rather than filler (D-47). Only for the sessions the engine proposes. -->
      <p class="muted small rest">
        C'est moins que les {programme.sessionMinutes} min prévues.{' '}
        {programme.ageBracket === 'minor'
          ? 'Avant 18 ans, deux séries par exercice suffisent pour débuter.'
          : "Ton matériel et ton niveau actuels n'offrent pas assez d'exercices différents pour remplir la durée."}
      </p>
    {/if}
    {#if minutes > programme.sessionMinutes}
      <p class="notice small">C'est plus que les {programme.sessionMinutes} min prévues.</p>
    {/if}
    {#if editing}
      <!-- One decision at a time: « Commencer » comes back once the edits are settled. -->
      <button class="btn btn-primary" disabled={!changed} onclick={closeEditor}>Aujourd'hui seulement</button>
      <button class="btn" disabled={!changed} onclick={keep}>Garder pour les prochaines fois</button>
      {#if isCustom(nextId)}
        <button class="btn btn-ghost" onclick={reset}>Revenir à la séance proposée</button>
      {/if}
      <p class="muted small rest">Si tu gardes, les séries sont réparties à nouveau pour tenir la durée prévue. Tes progrès ne changent pas.</p>
    {/if}
  {/if}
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
  header h1,
  h2 {
    margin: 0;
  }
  .date::first-letter {
    text-transform: uppercase;
  }

  /* Week */
  .days {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 6px;
  }
  .days li {
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 14px;
    background: var(--surface);
    color: var(--muted);
    font-size: 0.9rem;
    font-weight: 700;
  }
  .days li.trained {
    background: var(--accent);
    color: var(--accent-ink);
  }
  .days li.today {
    box-shadow: inset 0 0 0 2px var(--text);
  }
  .count {
    margin: 0.6rem 0 0;
  }
  .count + .count {
    margin-top: 0.1rem;
  }
  .count strong {
    color: var(--text);
  }

  /* Next session: the sun, and the only orange button of the screen. */
  .next {
    position: relative;
    overflow: hidden;
    margin-inline: -0.5rem;
    padding: 15.4rem 1.25rem 1.25rem;
  }
  .sun {
    position: absolute;
    top: 0;
    right: -22px;
    width: 270px;
    height: 270px;
  }
  .change {
    position: absolute;
    top: 1rem;
    left: 1rem;
    background: var(--bg);
  }
  .next-text {
    position: relative;
  }
  .next-text h2 {
    font-size: 2.3rem;
    line-height: 1;
  }
  .next-text p {
    margin: 0.5rem 0 1.1rem;
  }
  .template-choice {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }
  .template-choice button {
    min-height: var(--tap);
    padding: 0.5rem;
    border-radius: var(--radius);
    border: 2px solid transparent;
    background: var(--surface);
    font-weight: 600;
  }
  .template-choice button.active {
    border-color: var(--accent);
  }
  .template-choice span {
    display: block;
    font-weight: 500;
  }

  /* What is in it, and today's edits (D-31, D-41) */
  .next-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
  }
  .edit-btn {
    min-height: 48px;
    padding: 0 0.5rem;
    margin-right: -0.5rem;
    background: transparent;
    color: var(--accent-text);
    font-weight: 600;
  }
  .edit-btn:disabled {
    opacity: 0.4;
  }
  .section h3 {
    margin: 0.75rem 0 0.15rem;
    font-size: 0.9rem;
    font-weight: 600;
  }
  .exercises {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .exercises li {
    padding: 0.2rem 0;
  }
  .row {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.4rem 0;
  }
  .name {
    font-weight: 500;
  }
  .pair-label {
    margin: 0.35rem 0 0;
    color: var(--muted);
    font-size: 0.8rem;
  }
  .dose {
    color: var(--muted);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .row.removed .name {
    text-decoration: line-through;
    color: var(--muted);
  }
  .rest {
    margin: 0;
  }
  .edit-row {
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;
  }
</style>
