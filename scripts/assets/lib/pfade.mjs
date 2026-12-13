/**
 * Gemeinsame Pfade der Asset-Skripte. ROOT ergibt sich aus dem Speicherort dieser Datei, nicht aus dem
 * Arbeitsverzeichnis: Alle Skripte lassen sich von jedem Verzeichnis aus aufrufen (GRAFIK-04.1.4).
 *
 * ziel(): Ausgabewurzel der Erzeugung bzw. Prüfwurzel. Die Erzeugungsskripte schreiben ausschließlich nach
 * GMA_ASSET_ZIEL (von erzeugen.mjs gesetzt, isolierter Arbeitsordner); pruefen.mjs prüft --ziel bzw. ROOT.
 * Eingaben (KI-Quelle von R-08) liegen immer unter ROOT.
 */
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const REF = join(ROOT, 'docs/zahlenheim/grafik-04/referenz');
export const REF_REL = 'docs/zahlenheim/grafik-04/referenz';
/** Bereiche, die die Erzeugung vollständig schreibt (Produktionsregression vergleicht genau diese). */
export const BEREICHE = ['art/palette', 'art/src', REF_REL];
/** Nicht erzeugte Dateien in diesen Bereichen: Vorher-nachher-Bilder (vorher-nachher.mjs) und Prüfbericht. */
export const NICHT_ERZEUGT = /(^|\/)(r091_[^/]*\.png|pruefbericht\.md)$/;

/** Wurzel der Eingaben (KI-Quellen); Standard ROOT, für Tests über GMA_ASSET_QUELLEN umlenkbar. */
export function quellWurzel() {
  return process.env.GMA_ASSET_QUELLEN ? resolve(process.env.GMA_ASSET_QUELLEN) : ROOT;
}

export function ziel() {
  return process.env.GMA_ASSET_ZIEL ? resolve(process.env.GMA_ASSET_ZIEL) : ROOT;
}

/** Erzeugungsskripte laufen nur über erzeugen.mjs (isolierter Arbeitsordner, keine Teilaktualisierung). */
export function erzeugungsZiel() {
  if (!process.env.GMA_ASSET_ZIEL) {
    console.error('Fehler: Erzeugungsskripte nur über „node scripts/assets/erzeugen.mjs“ aufrufen (schreibt erst nach erfolgreichem Gesamtlauf).');
    process.exit(1);
  }
  return ziel();
}

/** Verständliche Fehlermeldung statt Stacktrace für Erzeugungs- und Prüfskripte. */
export function fehlerAbfangen() {
  process.on('uncaughtException', (e) => {
    console.error(`Fehler: ${e.message}`);
    process.exit(1);
  });
}
