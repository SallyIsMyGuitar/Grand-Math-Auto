// Szenen-Einkleidung (NS-1): öffentliche Schnittstelle.
import type { MathTask } from '../../math/types';
import { einkleidenMit } from './einkleidung';
import type { Szene } from './einkleidung';
import { SZENEN as SZENEN_BASIS } from './katalog';
import { SZENEN_ACHSENBURG } from './katalogAchsenburg';
import { SZENEN_BETRIEBE34 } from './katalogBetriebe34';
import { SZENEN_HAEUSER } from './katalogHaeuser';
import { SZENEN_TERMSTADT } from './katalogTermstadt';
import { SZENEN_WELTEN } from './katalogWelten';
import { SZENEN_WURZELBURG } from './katalogWurzelburg';

export type { Einkleider, Einkleidung, Szene } from './einkleidung';

/** Alle Szenen nach Kennung: Zahlenheim und gemeinsame Orte (`katalog.ts`), Welten 2 bis 4 (`katalogWelten.ts` und je Welt ein eigener Katalog). */
export const SZENEN: Readonly<Record<string, Szene>> = { ...SZENEN_BASIS, ...SZENEN_WELTEN, ...SZENEN_TERMSTADT, ...SZENEN_ACHSENBURG, ...SZENEN_WURZELBURG, ...SZENEN_BETRIEBE34, ...SZENEN_HAEUSER };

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
