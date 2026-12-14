#!/usr/bin/env node
/**
 * Verbindlicher Einstieg der Asset-Erzeugung (GR-54, Variante B: Erzeugung, Validierung und Übernahme getrennt).
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/erzeugen.mjs [--ziel <neuer ordner>]
 *
 * 1. Vorprüfung: ImageMagick (convert, identify) und Eingaben (KI-Quelle von R-08) lesbar; noch nichts angelegt.
 * 2. Neuer Ausgabeordner (lib/ausgabe.mjs): ohne --ziel ein neuer eindeutiger Ordner im temporären Verzeichnis,
 *    mit --ziel ein neu anzulegender Ordner außerhalb des Repositorys; vorhandene Pfade werden abgelehnt.
 * 3. Erzeugung aller Assets in diesen Ordner, nur als neue Dateien (nie überschreibend).
 * 4. Vollständige Ausgabevalidierung (pruefen.mjs --ausgabe, GR-55): Asset-Prüfung und gesamter Ordner gegen den
 *    Sollbestand (52 Dateien; fehlende, unerwartete Einträge und Symlinks werden benannt).
 * Ergebnis: Exit 0 erst nach bestandener Prüfung („technisch geprüft“, keine gestalterische Freigabe), sonst
 * Exit 1 mit Ursache und dem Vermerk „NICHT freigegeben“. Der Ausgabeordner bleibt in jedem Fall erhalten
 * (Sichtung bzw. Diagnose); es gibt keine automatische Übernahme ins Repository und keine automatische Löschung.
 * Übernahme freigegebener Dateien: manuell nach der Anleitung zur Asset-Produktion (Abschnitt 12.12).
 * Reproduktionsnachweis: node scripts/assets/regression.mjs.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { im, Img } from './lib/image.mjs';
import { quellWurzel, fehlerAbfangen } from './lib/pfade.mjs';
import { SOLLBESTAND } from './sollbestand.mjs';
import { neuerAusgabeordner } from './lib/ausgabe.mjs';
import * as basis from './grafik-04-1.mjs';
import * as r08 from './grafik-04-1-r08.mjs';

fehlerAbfangen();
const HIER = dirname(fileURLToPath(import.meta.url));
export const SCHRITTE = [['grafik-04-1.mjs', basis.erzeugen], ['grafik-04-1-r08.mjs', r08.erzeugen]];
export const EINGABEN = ['docs/zahlenheim/grafik-04/quellen/r08_herr-winkel_chatgpt_2026-12-13.png'];

const i = process.argv.indexOf('--ziel');
const ANGABE = i > 0 ? (process.argv[i + 1] ?? '') : undefined;

// 1. Vorprüfung (vor dem Anlegen des Ausgabeordners)
im('convert', ['-version'], { stdio: 'ignore' });
im('identify', ['-version'], { stdio: 'ignore' });
for (const e of EINGABEN) {
  const p = join(quellWurzel(), e);
  if (!existsSync(p)) throw new Error(`Eingabe fehlt: ${p}`);
  Img.read(p);
}

// 2. Neuer Ausgabeordner; ein Fehler hier hat nichts angelegt
const AUS = neuerAusgabeordner(ANGABE);
console.log(`Ausgabeordner: ${AUS}`);
const nichtFreigegeben = (grund) => {
  console.error(`Fehler: ${grund}`);
  console.error(`Ausgabe NICHT freigegeben, zur Diagnose erhalten: ${AUS}`);
  process.exit(1);
};

// 3. Erzeugung
for (const [name, schritt] of SCHRITTE) {
  try { schritt(AUS); } catch (e) { nichtFreigegeben(`Erzeugung abgebrochen in ${name}: ${e.message}`); }
}

// 4. Vollständige Ausgabevalidierung im Ausgabeordner (verbindlich, GR-55)
try {
  execFileSync(process.execPath, [join(HIER, 'pruefen.mjs'), '--ziel', AUS, '--ausgabe'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
} catch (e) {
  const befunde = String(e.stdout || '').split('\n').filter((z) => z.includes('**Fehler:**')).map((z) => z.split('|').filter((x) => x.trim()).filter((x, k) => k === 0 || x.includes('Fehler')).join(':')).join('\n  ');
  nichtFreigegeben(`Ausgabevalidierung im Ausgabeordner fehlgeschlagen.\n  ${befunde || String(e.stderr || e.message).trim()}`);
}
console.log(`Erzeugung abgeschlossen: ${AUS} (${SOLLBESTAND.length} von ${SOLLBESTAND.length} erwarteten Dateien, vollständige Ausgabevalidierung und Asset-Prüfung bestanden).`);
console.log('Technisch geprüft, nicht gestalterisch freigegeben und nicht ins Repository übernommen. Ordner bleibt zur Sichtung erhalten.');
