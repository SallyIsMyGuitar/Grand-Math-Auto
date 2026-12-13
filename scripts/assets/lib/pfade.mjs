/**
 * Gemeinsame Pfade der Asset-Skripte. ROOT ergibt sich aus dem Speicherort dieser Datei, nicht aus dem
 * Arbeitsverzeichnis: Alle Skripte lassen sich von jedem Verzeichnis aus aufrufen (GRAFIK-04.1.4).
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const REF = join(ROOT, 'docs/zahlenheim/grafik-04/referenz');
