// Szenen-Einkleidung (NS-1): öffentliche Schnittstelle.
import type { MathTask } from '../../math/types';
import { einkleidenMit } from './einkleidung';
import { SZENEN } from './katalog';

export type { Einkleider, Einkleidung, Szene } from './einkleidung';
export { SZENEN } from './katalog';

/** Kennung einer Szene aus `SZENEN` (z. B. 'baeckerei', 'markt-kaese'). */
export type SzeneId = string;

/**
 * Kleidet eine erzeugte Aufgabe für den Ort `szeneId` ein: neue Aufgabe (mit neuem Fingerprint), unveränderte Aufgabe
 * (Familie ohne Einkleider) oder null (Aufgabe passt nicht zum Ort, nächste ziehen). Unbekannte Szene: Fehler.
 */
export function einkleiden(task: MathTask, szeneId: SzeneId): MathTask | null {
  const szene = SZENEN[szeneId];
  if (szene === undefined) throw new Error(`Unbekannte Szene: ${szeneId}`);
  return einkleidenMit(task, szene, szeneId);
}
