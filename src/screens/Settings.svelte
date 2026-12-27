<script lang="ts">
  // Settings tab (D-13). Holds "Refaire le bilan", moved from the home screen, the theme (D-14)
  // the data export / import (D-22), the equipment (D-29), the rhythm (D-47) and the accent (D-56), changeable at any time.
  import AccentPicker from '../components/AccentPicker.svelte';
  import EquipmentPicker from '../components/EquipmentPicker.svelte';
  import ImportBackup from '../components/ImportBackup.svelte';
  import RhythmPicker from '../components/RhythmPicker.svelte';
  import { ACCENT_LABELS, AGE_LABELS, goalsLabel, losesCustomSessions, retestTests, type Accent, type Equipment, type SessionMinutes } from '../lib/engine';
  import type { AppState } from '../lib/app.svelte';
  import { exportBackup } from '../lib/backup';
  import { localToday } from '../lib/platform';
  import type { ThemePreference } from '../lib/storage/storage';

  const THEMES: { id: ThemePreference; label: string }[] = [
    { id: 'dark', label: 'Sombre' },
    { id: 'light', label: 'Clair' },
    { id: 'auto', label: 'Auto' },
  ];

  interface Props {
    app: AppState;
  }
  let { app }: Props = $props();

  const programme = $derived(app.data.programme);
  let confirmRestart = $state(false);
  // Always available here, due or not (D-45); a programme made of dumbbells only has nothing to test.
  const canRetest = $derived(programme ? retestTests(programme).length > 0 : false);
  const lastExportAt = $derived(app.data.settings.lastExportAt);

  // Equipment (D-29): edited on a copy, applied on « Enregistrer ». This tab is out of reach
  // during a session (App.svelte routes to the session screen), and AppState refuses it anyway.
  let editingEquipment = $state(false);
  let draftEquipment = $state<Equipment[]>([]);
  let draftMaxKg = $state(10);
  let equipmentSaved = $state(false);
  /** Composed sessions that did not take the equipment just added: they stay as the user made them (D-41). */
  let untouchedSessions = $state<string[]>([]);
  const EQUIPMENT_NAMES: Record<Equipment, string> = {
    pullup_bar: 'barre de traction',
    dumbbells: 'haltères',
    bands: 'élastiques',
    kettlebell: 'kettlebell',
    swiss_ball: 'swiss ball',
    ab_wheel: 'roue abdominale',
    rings: 'anneaux',
    jump_rope: 'corde à sauter',
    rower: 'rameur',
  };
  const equipmentSummary = $derived.by(() => {
    if (!programme || programme.equipment.length === 0) return 'Poids du corps seulement';
    const text = programme.equipment
      .map((e) => (e === 'dumbbells' && programme.maxDumbbellKg ? `haltères (${programme.maxDumbbellKg} kg max)` : EQUIPMENT_NAMES[e]))
      .join(', ');
    return text.charAt(0).toUpperCase() + text.slice(1);
  });
  function startEquipment() {
    if (!programme) return;
    draftEquipment = [...programme.equipment];
    draftMaxKg = programme.maxDumbbellKg ?? 10;
    equipmentSaved = false;
    editingEquipment = true;
  }
  function saveEquipment() {
    const added = draftEquipment.some((e) => !programme?.equipment.includes(e));
    untouchedSessions = added ? (programme?.templates ?? []).filter((t) => programme?.customSessions?.[t.id]).map((t) => t.name) : [];
    app.changeEquipment(draftEquipment, draftEquipment.includes('dumbbells') ? draftMaxKg : undefined);
    editingEquipment = false;
    equipmentSaved = true;
  }

  // Rhythm (D-47): same draft as the equipment.
  let editingRhythm = $state(false);
  let draftPerWeek = $state(3);
  let draftMinutes = $state<SessionMinutes>(45);
  let rhythmSaved = $state(false);
  const losesSessions = $derived(programme ? losesCustomSessions(programme, draftPerWeek) : false);
  function startRhythm() {
    if (!programme) return;
    draftPerWeek = programme.sessionsPerWeek;
    draftMinutes = programme.sessionMinutes;
    rhythmSaved = false;
    confirmRestart = false;
    editingRhythm = true;
  }
  function saveRhythm() {
    app.changeRhythm(draftPerWeek, draftMinutes, localToday());
    editingRhythm = false;
    rhythmSaved = true;
  }

  // Accent (D-56): same draft again.
  let editingAccent = $state(false);
  let draftAccent = $state<Accent | undefined>(undefined);
  let accentSaved = $state(false);
  function startAccent() {
    if (!programme) return;
    draftAccent = programme.accent;
    accentSaved = false;
    confirmRestart = false;
    editingAccent = true;
  }
  function saveAccent() {
    app.changeAccent(draftAccent);
    editingAccent = false;
    accentSaved = true;
  }

  /** The year only when it is not this one: the value shares its line with a name. */
  function formatDate(iso: string): string {
    const thisYear = iso.slice(0, 4) === localToday().slice(0, 4);
    return new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', ...(thisYear ? {} : { year: 'numeric' }) });
  }
</script>

{#if programme}
  <section class="stack">
    <h1>Réglages</h1>

    <!-- A line opens its editor right below itself: one look for everything that can change (D-61). -->
    <div>
      <h2>Programme</h2>
      <div class="rows">
        <button class="line" aria-expanded={editingRhythm} onclick={() => (editingRhythm ? (editingRhythm = false) : startRhythm())}>
          <span class="grow">Rythme</span><span class="value">{programme.sessionsPerWeek} × {programme.sessionMinutes} min</span>
        </button>
        {#if editingRhythm}
          <div class="stack editor">
            <p class="muted small hint">Tes progrès sont gardés. Tes semaines passées restent jugées sur ton ancien rythme.</p>
            <RhythmPicker bind:sessionsPerWeek={draftPerWeek} bind:sessionMinutes={draftMinutes} pain={app.data.assessment?.screening.jointPainOrInjury ?? programme.conservative} />
            {#if losesSessions}
              <!-- The confirmation of D-51: said before the button that does it. -->
              <p class="notice small">Ce rythme change le découpage de tes séances : celles que tu as modifiées seront effacées, et remplacées par les séances proposées.</p>
            {/if}
            <button class="btn" class:btn-danger={losesSessions} class:btn-primary={!losesSessions} onclick={saveRhythm}>
              {losesSessions ? 'Enregistrer et effacer mes séances modifiées' : 'Enregistrer mon rythme'}
            </button>
          </div>
        {:else if rhythmSaved}<p class="muted small saved" role="status">Rythme mis à jour.</p>{/if}

        <button class="line" aria-expanded={editingAccent} onclick={() => (editingAccent ? (editingAccent = false) : startAccent())}>
          <span class="grow">Accent</span><span class="value">{programme.accent ? ACCENT_LABELS[programme.accent] : 'Équilibré'}</span>
        </button>
        {#if editingAccent}
          <div class="stack editor">
            <p class="muted small hint">Tes progrès sont gardés.{#if programme.customSessions}{' '}Les séances que tu as modifiées gardent leurs exercices.{/if}</p>
            <AccentPicker bind:accent={draftAccent} />
            <button class="btn btn-primary" onclick={saveAccent}>Enregistrer mon accent</button>
          </div>
        {:else if accentSaved}<p class="muted small saved" role="status">Accent mis à jour.</p>{/if}

        <button class="line" aria-expanded={editingEquipment} onclick={() => (editingEquipment ? (editingEquipment = false) : startEquipment())}>
          <span class="grow equipment">Matériel</span><span class="value">{equipmentSummary}</span>
        </button>
        {#if editingEquipment}
          <div class="stack editor">
            <p class="muted small hint">
              Tes progrès sont gardés. Un exercice dont tu retires le matériel sort de tes séances, et reprend où tu en étais si tu le remets.
            </p>
            <EquipmentPicker bind:equipment={draftEquipment} bind:maxDumbbellKg={draftMaxKg} />
            <button class="btn btn-primary" onclick={saveEquipment}>Enregistrer</button>
          </div>
        {:else if equipmentSaved && untouchedSessions.length > 0}
          <p class="small saved" role="status">
            Matériel enregistré. Tes séances modifiées ({untouchedSessions.join(', ')}) ne prennent pas d'elles-mêmes les nouveaux exercices : à
            l'accueil, touche « Modifier » pour en ajouter ou revenir à la séance proposée.
          </p>
        {:else if equipmentSaved}
          <p class="muted small saved" role="status">Séances mises à jour.</p>
        {/if}

        <div class="line"><span class="grow">Objectif</span><span class="value">{goalsLabel(programme)}</span></div>
        {#if programme.ageBracket}
          <div class="line"><span class="grow">Âge</span><span class="value">{AGE_LABELS[programme.ageBracket]}</span></div>
        {/if}
      </div>
    </div>

    <div>
      <h2>Niveau</h2>
      <div class="rows">
        {#if canRetest}
          <button class="line" onclick={() => app.startRetest(localToday())}>
            <span class="grow">Refaire mes tests</span><span class="value">{formatDate(programme.lastAssessedAt)}</span>
          </button>
        {/if}
        <button class="line" aria-expanded={confirmRestart} onclick={() => (confirmRestart = !confirmRestart)}>
          <span class="grow">Refaire le bilan</span>{#if !canRetest}<span class="value">{formatDate(programme.lastAssessedAt)}</span>{/if}
        </button>
        {#if confirmRestart}
          <div class="stack editor">
            <p class="hint">Refaire le bilan remplace ton programme actuel. Ton historique est conservé.{#if programme.customSessions}{' '}Tes séances modifiées reviennent à la version proposée.{/if}</p>
            <button class="btn btn-danger" onclick={() => app.restartAssessment()}>Oui, refaire le bilan</button>
          </div>
        {/if}
      </div>
      <p class="muted small foot">
        {#if canRetest}Les tests ajustent ton programme : une série au maximum par mouvement. Le bilan repart de zéro.{:else}Le bilan repart de zéro.{/if}
      </p>
    </div>

    <div>
      <h2>Mes données</h2>
      <div class="rows">
        <button class="line" onclick={() => exportBackup(app)}>
          <span class="grow">Exporter</span><span class="value">{lastExportAt ? formatDate(lastExportAt) : 'jamais fait'}</span>
        </button>
        <div><ImportBackup {app} line /></div>
      </div>
      <p class="muted small foot">
        Tes séances ne sont enregistrées que sur ce téléphone. Exporte-les de temps en temps, et avant de changer de téléphone.
      </p>
    </div>

    <div>
      <h2>Affichage</h2>
      <div class="themes" role="group" aria-label="Thème">
        {#each THEMES as t (t.id)}
          <button aria-pressed={app.data.settings.theme === t.id} onclick={() => app.setTheme(t.id)}>{t.label}</button>
        {/each}
      </div>
      <p class="muted small foot">Auto suit le réglage clair ou sombre de ton téléphone.</p>
    </div>
  </section>
{/if}

<style>
  h1 {
    margin: 0;
  }
  section.stack {
    gap: 1.5rem;
  }
  .hint {
    margin: 0;
  }
  .editor {
    padding: 0.25rem 0 1.1rem;
  }
  /* An editor or a confirmation belongs to the line above it. */
  .rows > .editor,
  .rows > .saved {
    border-top: none;
  }
  .saved {
    margin: 0;
    padding-bottom: 0.75rem;
  }
  .equipment {
    flex: 0 0 auto !important;
  }
  .equipment + .value {
    flex: 1;
  }
  .foot {
    margin: 0.6rem 0 0;
  }
  .themes {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 4px;
    border-radius: 999px;
    background: var(--surface);
  }
  .themes button {
    min-height: 48px;
    border-radius: 999px;
    background: none;
    color: var(--muted);
    font-weight: 600;
  }
  .themes button[aria-pressed='true'] {
    background: var(--surface-2);
    color: var(--text);
  }
</style>
