<script lang="ts">
  // Home tab = dashboard: this week, the next session (main action), held weeks, the month.
  import { estimatedMinutes, GOAL_PARAMS, goalsLabel, heldWeeksStreak, monthCalendar, nextTemplateId, prescribe, weekSummary } from '../lib/engine';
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
  const nextId = $derived(programme ? nextTemplateId(programme, history.at(-1)?.templateId) : 'A');
  const session = $derived(programme ? prescribe(programme, nextId) : []);
  const minutes = $derived(programme ? estimatedMinutes(programme, nextId) : 0);

  // The next session shown the way it will run (D-18): blocks in order, supersets side by side.
  // The circuit runs round by round whatever the blocks: shown as one list, last (D-25).
  const BLOCK_LABELS: Record<Block, string> = { skill: 'Figures', main: 'Bloc principal', accessory: 'Accessoires' };
  const circuitTitle = $derived(params.format === 'circuit' ? 'Circuit' : 'Circuit final');
  const hasCircuit = $derived(session.some((rx) => rx.circuit));
  const sections = $derived.by(() => {
    const out: { key: string; title: string; groups: Prescription[][] }[] = [];
    for (const rx of session) {
      const key = rx.circuit ? 'circuit' : rx.block;
      let section = out.find((s) => s.key === key);
      if (!section) {
        section = { key, title: rx.circuit ? circuitTitle : BLOCK_LABELS[rx.block], groups: [] };
        out.push(section);
      }
      const group = section.groups.find((g) => g[0]!.group === rx.group);
      if (group) group.push(rx);
      else section.groups.push([rx]);
    }
    return out;
  });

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
    <h2>Prochaine séance</h2>
    {#each sections as section (section.title)}
      <div class="section">
        <h3 class="muted">{section.title}</h3>
        <ol class="exercises">
          {#each section.groups as group (group[0]!.exerciseId)}
            <li class:pair={group.length > 1}>
              {#if group.length > 1}<p class="pair-label small">En alternance</p>{/if}
              {#each group as rx (rx.exerciseId)}
                <div class="row">
                  <span class="name">{rx.name}</span>
                  <span class="dose">
                    {rx.sets} × {rx.target} {unit(rx.metric)}{#if rx.perSide} /côté{/if}{#if rx.loadKg !== undefined} · {rx.loadKg} kg{/if}
                  </span>
                </div>
              {/each}
            </li>
          {/each}
        </ol>
      </div>
    {/each}
    <p class="muted small rest">
      {#if params.format === 'circuit'}
        Circuit : enchaîne les exercices, {params.roundRestSeconds} s de repos entre les tours.
      {:else}
        Environ {minutes} min, échauffement et retour au calme compris.{#if hasCircuit}{' '}
          Circuit final : enchaîne les exercices, {GOAL_PARAMS.toning.roundRestSeconds} s de repos entre les tours.{/if}
      {/if}
    </p>
    <!-- An active session always takes over the screen (App.svelte), so there is no "resume" here. -->
    <button class="btn btn-primary" onclick={() => app.startSession(localToday())}>Commencer la séance</button>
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
