/**
 * Gemeinsame Pfade der Asset-Skripte. ROOT ergibt sich aus dem Speicherort dieser Datei, nicht aus dem
 * Arbeitsverzeichnis: Alle Skripte lassen sich von jedem Verzeichnis aus aufrufen (GRAFIK-04.1.4).
 *
 * Ausgaben (GR-54): Die Erzeugung schreibt ausschließlich in einen neu angelegten Ausgabeordner (lib/ausgabe.mjs),
 * nie ins Repository. Eingaben (KI-Quelle von R-08) liegen unter ROOT bzw. GMA_ASSET_QUELLEN (nur gelesen).
 */
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const REF = join(ROOT, 'docs/zahlenheim/grafik-04/referenz');
export const REF_REL = 'docs/zahlenheim/grafik-04/referenz';
/** Bereiche, die die Erzeugung vollständig schreibt (Produktionsregression vergleicht genau diese). */
export const BEREICHE = ['art/palette', 'art/src', REF_REL];
/** Nicht erzeugte Dateien in diesen Bereichen: Vorher-nachher-Bilder (vorher-nachher.mjs) und Prüfbericht. */
export const NICHT_ERZEUGT = /(^|\/)(r091_[^/]*\.png|pruefbericht\.md)$/;

/**
 * true, wenn p die wurzel selbst ist oder darin liegt (GR-55, gemeinsam seit GR-58). Verglichen werden ganze
 * Pfadbestandteile, nie Zeichenkettenpräfixe: „..bericht.md“ oder „..beweise“ sind Einträge innerhalb der wurzel,
 * nur „..“ selbst und „../…“ liegen außerhalb. Beide Pfade absolut; die Auflösung von Symlinks ist Sache des Aufrufers.
 */
export function liegtIn(wurzel, p) {
  const r = relative(wurzel, p);
  return r === '' || !(isAbsolute(r) || r === '..' || r.startsWith(`..${sep}`));
}

/** Wurzel der Eingaben (KI-Quellen); Standard ROOT, für Tests über GMA_ASSET_QUELLEN umlenkbar. */
export function quellWurzel() {
  return process.env.GMA_ASSET_QUELLEN ? resolve(process.env.GMA_ASSET_QUELLEN) : ROOT;
}

/**
 * Erzeugungsmodule (grafik-04-1.mjs, grafik-04-1-r08.mjs) sind keine eigenständigen Skripte (GR-54): Nur
 * erzeugen.mjs ruft sie mit einem neu angelegten Ausgabeordner auf. Ein Direktaufruf endet ohne zu schreiben.
 */
export function nurAlsModul(url) {
  if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(url)) {
    console.error('Fehler: Erzeugungsmodule nicht direkt aufrufen. Verbindlicher Einstieg: „node scripts/assets/erzeugen.mjs [--ziel <neuer ordner>]“ (schreibt nur in einen neuen Ausgabeordner).');
    process.exit(1);
  }
}

/** Verständliche Fehlermeldung statt Stacktrace für Erzeugungs- und Prüfskripte. */
export function fehlerAbfangen() {
  process.on('uncaughtException', (e) => {
    console.error(`Fehler: ${e.message}`);
    process.exit(1);
  });
}
