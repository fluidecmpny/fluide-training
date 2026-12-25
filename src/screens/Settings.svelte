<script lang="ts">
  // Settings tab (D-13). Holds "Refaire le bilan", moved from the home screen, the theme (D-14)
  // the data export / import (D-22) and the equipment, changeable at any time (D-29).
  import EquipmentPicker from '../components/EquipmentPicker.svelte';
  import ImportBackup from '../components/ImportBackup.svelte';
  import { goalsLabel, retestTests, type Equipment } from '../lib/engine';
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
    app.changeEquipment(draftEquipment, draftEquipment.includes('dumbbells') ? draftMaxKg : undefined);
    editingEquipment = false;
    equipmentSaved = true;
  }

  function formatDate(iso: string): string {
    return new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
</script>

{#if programme}
  <section class="stack">
    <h1>Réglages</h1>

    <div class="card stack">
      <h2>Affichage</h2>
      <div class="segmented" role="group" aria-label="Thème">
        {#each THEMES as t (t.id)}
          <button class="choice" aria-pressed={app.data.settings.theme === t.id} onclick={() => app.setTheme(t.id)}>{t.label}</button>
        {/each}
      </div>
      <p class="muted small hint">Auto suit le réglage clair ou sombre de ton téléphone.</p>
    </div>

    <div class="card stack">
      <h2>Programme</h2>
      <dl>
        <dt>Objectif</dt>
        <dd>{goalsLabel(programme)}</dd>
        <dt>Rythme</dt>
        <dd>{programme.sessionsPerWeek} séances / semaine</dd>
        <dt>Durée</dt>
        <dd>{programme.sessionMinutes} min</dd>
        <dt>Dernier test</dt>
        <dd>{formatDate(programme.lastAssessedAt)}</dd>
      </dl>

      {#if canRetest && !confirmRestart}
        <button class="btn" onclick={() => app.startRetest(localToday())}>Refaire mes tests</button>
        <p class="muted small hint">Une série au maximum par mouvement, pour ajuster ton programme sans repartir de zéro.</p>
      {/if}
      {#if confirmRestart}
        <p>Refaire le bilan remplace ton programme actuel. Ton historique est conservé.{#if programme.customSessions}{' '}Tes séances modifiées reviennent à la version proposée.{/if}</p>
        <button class="btn btn-danger" onclick={() => app.restartAssessment()}>Refaire le bilan</button>
        <button class="btn btn-ghost" onclick={() => (confirmRestart = false)}>Annuler</button>
      {:else}
        <button class="btn" onclick={() => (confirmRestart = true)}>Refaire le bilan</button>
      {/if}
    </div>

    <div class="card stack">
      <h2>Matériel</h2>
      {#if editingEquipment}
        <p class="muted small hint">
          Tes progrès sont gardés. Un exercice dont tu retires le matériel sort de tes séances, et reprend où tu en étais si tu le remets.
        </p>
        <EquipmentPicker bind:equipment={draftEquipment} bind:maxDumbbellKg={draftMaxKg} />
        <button class="btn btn-primary" onclick={saveEquipment}>Enregistrer</button>
        <button class="btn btn-ghost" onclick={() => (editingEquipment = false)}>Annuler</button>
      {:else}
        <p class="small hint">{equipmentSummary}</p>
        {#if equipmentSaved}<p class="muted small hint" role="status">Séances mises à jour.</p>{/if}
        <button class="btn" onclick={startEquipment}>Modifier mon matériel</button>
      {/if}
    </div>

    <div class="card stack">
      <h2>Mes données</h2>
      <p class="muted small hint">
        Tes séances ne sont enregistrées que sur ce téléphone. Exporte-les de temps en temps, et avant de changer de téléphone.
      </p>
      <p class="small hint">Dernière sauvegarde : {lastExportAt ? formatDate(lastExportAt) : 'jamais'}</p>
      <button class="btn btn-primary" onclick={() => exportBackup(app)}>Exporter mes données</button>
      <ImportBackup {app} />
    </div>
  </section>
{/if}

<style>
  h2 {
    margin: 0;
    font-size: 1.1rem;
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.5rem 1rem;
    margin: 0;
  }
  dt {
    color: var(--muted);
  }
  dd {
    margin: 0;
    text-align: right;
  }
  .hint {
    margin: 0;
  }
</style>
