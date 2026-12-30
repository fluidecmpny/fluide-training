// Export / import flow shared by the settings screen and the home reminder (D-22).
// Glue between the app state, the storage format and the browser: no rule lives here.

import type { AppState } from './app.svelte';
import { localToday, saveTextFile, type SaveFileOutcome } from './platform';
import { rehearse } from './rehearsal';
import { exportFileName, importJson, type StoredData } from './storage/storage';

/** Must run from a tap: iOS only opens the share sheet after a user gesture. */
export async function exportBackup(app: AppState): Promise<SaveFileOutcome> {
  const today = localToday();
  const outcome = await saveTextFile(exportFileName(today), app.exportText(today));
  if (outcome !== 'cancelled') app.markExported(today);
  return outcome;
}

export type ReadResult = { ok: true; data: StoredData } | { ok: false; message: string };

/** Reads and checks a chosen file. Nothing is replaced until the user confirms. */
export async function readBackup(file: File): Promise<ReadResult> {
  try {
    const data = importJson(await file.text());
    // A damaged file is refused here, before the user is asked to replace anything (D-69).
    rehearse(data);
    return { ok: true, data };
  } catch (error) {
    const newer = error instanceof Error && error.message.includes('newer version');
    return {
      ok: false,
      message: newer
        ? 'Ce fichier vient d’une version plus récente de l’app. Mets l’app à jour, puis réessaie.'
        : 'Ce fichier n’est pas une sauvegarde fluide.training utilisable. Tes données n’ont pas bougé.',
    };
  }
}
