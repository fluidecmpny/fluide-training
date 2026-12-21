<script lang="ts">
  // Home tab = dashboard: this week, the next session (main action), held weeks, the month.
  import {
    estimatedDayMinutes,
    exerciseName,
    GOAL_PARAMS,
    goalsLabel,
    heldWeeksStreak,
    monthCalendar,
    nextTemplateId,
    prescribeExercises,
    removeFromDay,
    slotAlternatives,
    weekSummary,
  } from '../lib/engine';
  import type { Block, Prescription } from '../lib/engine';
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
  const [year, month] = today.split('-').map(Number) as [number, number];

  // Guarded: this screen may be re-evaluated once more right after the programme is reset.
  const programme = $derived(app.data.programme);
  const history = $derived(app.data.history);
  const perWeek = $derived(programme?.sessionsPerWeek ?? 3);
  const params = $derived(GOAL_PARAMS[programme?.goal ?? 'hypertrophy']);
  const proposedId = $derived(programme ? nextTemplateId(programme, history.at(-1)?.templateId) : 'A');

  // Today's choice (D-31): another template than the proposed one, exercises replaced or
  // removed for today only. Kept in memory until « Commencer »: leaving the tab forgets it.
  let chosenId = $state<string | null>(null);
  let replaced = $state<Record<number, string>>({});
  let removed = $state<number[]>([]);
  let editing = $state(false);
  let replacingAt = $state<number | null>(null);
  const nextId = $derived(chosenId ?? proposedId);
  const template = $derived(programme?.templates.find((t) => t.id === nextId));
  const day = $derived(template ? template.exercises.map((id, i) => replaced[i] ?? id) : []);
  const session = $derived(programme ? removeFromDay(programme, prescribeExercises(programme, day), removed) : []);
  const minutes = $derived(programme ? estimatedDayMinutes(programme, session) : 0);
  const keptCount = $derived(day.length - removed.length);

  function chooseTemplate(id: string) {
    chosenId = id === proposedId ? null : id;
    replaced = {};
    removed = [];
    replacingAt = null;
  }
  function replaceAt(index: number, id: string) {
    replaced = template!.exercises[index] === id ? Object.fromEntries(Object.entries(replaced).filter(([k]) => Number(k) !== index)) : { ...replaced, [index]: id };
    replacingAt = null;
  }
  function toggleRemoved(index: number) {
    removed = removed.includes(index) ? removed.filter((i) => i !== index) : [...removed, index];
    replacingAt = null;
  }
  function start() {
    app.startSession(localToday(), { templateId: nextId, exercises: day, removed });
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
  const alternativesAt = (index: number) => (programme ? slotAlternatives(programme, nextId, index, day) : []);

  const week = $derived(weekSummary(history, today, perWeek));
  const streak = $derived(heldWeeksStreak(history, today, perWeek));
  const calendar = $derived(monthCalendar(history, year, month));
  const monthName = new Date(year, month - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const trainedThisMonth = $derived(calendar.days.filter((d) => d.trained).length);
  const backup = $derived(backupStatus(app.data, today));

  const DAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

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

  {#if programme.conservative}
    <p class="notice">Mode prudent : tu as signalé une douleur. Arrête tout exercice qui la réveille.</p>
  {/if}
  {#if programme.goal === 'toning' || programme.secondaryGoal === 'toning'}
    <p class="notice small">Rappel : pour affiner la silhouette, l'alimentation compte davantage que l'entraînement.</p>
  {/if}

  <div class="card next stack">
    <div class="next-head">
      <h2>Prochaine séance</h2>
      <button class="btn-ghost edit-btn" onclick={() => { editing = !editing; replacingAt = null; }} aria-pressed={editing}>
        {editing ? 'Terminé' : 'Modifier'}
      </button>
    </div>
    {#if programme.templates.length > 1}
      <div class="template-choice" role="radiogroup" aria-label="Séance du jour">
        {#each programme.templates as t (t.id)}
          <button role="radio" aria-checked={t.id === nextId} class:active={t.id === nextId} onclick={() => chooseTemplate(t.id)}>
            {t.name}{#if t.id === proposedId}<span class="small">&nbsp;· prévue</span>{/if}
          </button>
        {/each}
      </div>
    {/if}
    {#each sections as section (section.key)}
      <div class="section">
        <h3 class="muted">{section.title}</h3>
        <ol class="exercises">
          {#each section.groups as group (group[0]!.index)}
            <li class:pair={isPair(group)}>
              {#if isPair(group)}<p class="pair-label small">En alternance</p>{/if}
              {#each group as { rx, index } (index)}
                <div class="row" class:removed={rx.sets === 0}>
                  <span class="name">{rx.name}{#if replaced[index] !== undefined}<span class="small muted"> · aujourd'hui</span>{/if}</span>
                  {#if rx.sets > 0}
                    <span class="dose">
                      {rx.sets} × {rx.target} {unit(rx.metric)}{#if rx.perSide} /côté{/if}{#if rx.loadKg !== undefined} · {rx.loadKg} kg{/if}
                    </span>
                  {:else}
                    <span class="dose">retiré</span>
                  {/if}
                </div>
                {#if editing}
                  {@const alternatives = rx.sets > 0 ? alternativesAt(index) : []}
                  <div class="edit-row">
                    {#if alternatives.length > 0}
                      <button class="btn-ghost small" onclick={() => (replacingAt = replacingAt === index ? null : index)}>Remplacer</button>
                    {/if}
                    <button class="btn-ghost small" disabled={rx.sets > 0 && keptCount <= 1} onclick={() => toggleRemoved(index)}>
                      {rx.sets === 0 ? 'Remettre' : 'Retirer'}
                    </button>
                  </div>
                  {#if replacingAt === index}
                    <div class="alternatives">
                      {#each alternatives as alt (alt)}
                        <button class="btn" onclick={() => replaceAt(index, alt)}>{exerciseName(programme, alt)}</button>
                      {/each}
                    </div>
                  {/if}
                {/if}
              {/each}
            </li>
          {/each}
        </ol>
      </div>
    {/each}
    {#if editing}
      <p class="muted small">Pour aujourd'hui seulement : ton programme ne change pas. Un exercice retiré ne compte pas comme raté.</p>
    {/if}
    <p class="muted small rest">
      {#if params.format === 'circuit'}
        Circuit : enchaîne les exercices, {params.roundRestSeconds} s de repos entre les tours.
      {:else}
        Environ {minutes} min, échauffement et retour au calme compris.{#if hasCircuit}{' '}
          Circuit final : enchaîne les exercices, {GOAL_PARAMS.toning.roundRestSeconds} s de repos entre les tours.{/if}
      {/if}
    </p>
    <!-- An active session always takes over the screen (App.svelte), so there is no "resume" here. -->
    <button class="btn btn-primary" onclick={start}>Commencer la séance</button>
  </div>

  <div class="card month">
    <div class="month-head">
      <h2>{monthName}</h2>
      <p class="muted small">{trainedThisMonth} jour{trainedThisMonth > 1 ? 's' : ''} d'entraînement</p>
    </div>
    <div class="grid">
      {#each DAY_LETTERS as letter, i (i)}
        <span class="head muted">{letter}</span>
      {/each}
      {#each Array.from({ length: calendar.leadingBlanks }, (_, i) => i) as i (`b${i}`)}
        <span></span>
      {/each}
      {#each calendar.days as day, i (day.date)}
        <span class="cell" class:trained={day.trained} class:today={day.date === today} class:future={day.date > today}>{i + 1}</span>
      {/each}
    </div>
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
  h2::first-letter {
    text-transform: uppercase;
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

  /* Today's choice and edits (D-31) */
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
  .template-choice button {
    min-height: 48px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: transparent;
    font-weight: 600;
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
  .alternatives {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.25rem 0 0.5rem;
  }

  /* Month */
  .month-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
    margin-bottom: 0.75rem;
  }
  .month-head p {
    margin: 0;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .grid .head {
    font-size: 0.75rem;
    padding-bottom: 0.25rem;
  }
  .cell {
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    font-size: 0.85rem;
  }
  .cell.trained {
    background: var(--accent);
    color: var(--accent-ink);
    font-weight: 700;
  }
  .cell.today {
    box-shadow: inset 0 0 0 2px var(--text);
  }
  .cell.future {
    color: var(--muted);
    opacity: 0.5;
  }
</style>
