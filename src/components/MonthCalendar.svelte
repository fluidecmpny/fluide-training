<script lang="ts">
  // Calendar of the current month, trained days filled. Moved from Accueil to Progrès (D-34):
  // it is the path travelled, not what to do today.
  import { monthCalendar, type DatedSession } from '../lib/engine';
  import { localToday } from '../lib/platform';

  interface Props {
    history: readonly DatedSession[];
  }
  let { history }: Props = $props();

  // Read once per display of the tab: switching tabs refreshes it.
  const today = localToday();
  const [year, month] = today.split('-').map(Number) as [number, number];
  const calendar = $derived(monthCalendar(history, year, month));
  const monthName = new Date(year, month - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const trainedThisMonth = $derived(calendar.days.filter((d) => d.trained).length);

  const DAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
</script>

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

<style>
  h2 {
    margin: 0;
    font-size: 1.1rem;
  }
  h2::first-letter {
    text-transform: uppercase;
  }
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
