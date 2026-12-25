#!/usr/bin/env node
/**
 * Verbindlicher Einstieg der Serienproduktion GRAFIK-04.2 (GR-54, Variante B; gleicher Ablauf wie
 * scripts/assets/erzeugen.mjs für GRAFIK-04.1).
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/serie/erzeugen.mjs [--ziel <neuer ordner>]
 *
 * 1. Vorprüfung: ImageMagick (convert, identify) vorhanden, Eingaben lesbar (freigegebene Referenzassets, Schrift),
 *    Kartenmodell aktuell (kartenmodell.mjs: Auszug = kompiliertes RenderModel). Ein Fehler hier legt nichts an.
 * 2. Neuer Ausgabeordner (lib/ausgabe.mjs): ohne --ziel ein neuer eindeutiger Ordner im temporären Verzeichnis,
 *    mit --ziel ein neu anzulegender Ordner außerhalb des Repositorys; vorhandene Pfade werden abgelehnt.
 * 3. Erzeugung von art/serie/, art/atlas/ (GRAFIK-05) und docs/zahlenheim/grafik-04-2/ (ohne README, Prompt und Prüfbericht) in diesen
 *    Ordner, nur als neue Dateien (produktion.mjs).
 * 4. Vollständige Ausgabevalidierung der Serie im Ausgabeordner (pruefen.mjs --manifest serie --ziel <ausgabe>
 *    --ausgabe): Strukturprüfung gegen den Sollbestand serie/sollbestand.mjs (224 Dateien mit art/atlas, GRAFIK-05) vor jeder Inhaltsprüfung,
 *    danach Asset-Prüfung (GR-55, GR-56, GR-57).
 * Ergebnis: Exit 0 erst nach bestandener Prüfung („technisch geprüft“, keine gestalterische Freigabe), sonst Exit 1
 * mit Ursache und dem Vermerk „NICHT freigegeben“. Der Ausgabeordner bleibt in jedem Fall erhalten; keine
 * automatische Übernahme ins Repository, keine automatische Löschung. Übernahme freigegebener Dateien manuell
 * (docs/grafik/ASSET_PRODUCTION.md 12.12). Reproduktionsnachweis: node scripts/assets/serie/regression.mjs.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { im, Img } from '../lib/image.mjs';
import { ROOT, quellWurzel, fehlerAbfangen } from '../lib/pfade.mjs';
import { neuerAusgabeordner } from '../lib/ausgabe.mjs';
import { MANIFEST as REFERENZ } from '../manifest.mjs';
import { MANIFEST } from './manifest.mjs';
import { SOLLBESTAND } from './sollbestand.mjs';
import { SCHRIFT } from './ui.mjs';
import { pruefeKartenmodell } from './kartenmodell.mjs';
import { erzeugen } from './produktion.mjs';

fehlerAbfangen();
const HIER = dirname(fileURLToPath(import.meta.url));
export const EINGABEN = REFERENZ.map((m) => m.pfad);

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
if (!existsSync(join(ROOT, SCHRIFT))) throw new Error(`Schrift fehlt: ${SCHRIFT}`);
try { await pruefeKartenmodell(); } catch (e) { throw new Error(`${e.message} Keine Erzeugung, nichts angelegt.`); }

// 2. Neuer Ausgabeordner; ein Fehler hier hat nichts angelegt
const AUS = neuerAusgabeordner(ANGABE);
console.log(`Ausgabeordner: ${AUS}`);
const nichtFreigegeben = (grund) => {
  console.error(`Fehler: ${grund}`);
  console.error(`Ausgabe NICHT freigegeben, zur Diagnose erhalten: ${AUS}`);
  process.exit(1);
};

// 3. Erzeugung
try { erzeugen(AUS); } catch (e) { nichtFreigegeben(`Erzeugung abgebrochen in produktion.mjs: ${e.message}`); }

// 4. Asset-Prüfung der Serie im Ausgabeordner
try {
  execFileSync(process.execPath, [join(HIER, '..', 'pruefen.mjs'), '--manifest', 'serie', '--ziel', AUS, '--ausgabe'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
} catch (e) {
  const befunde = String(e.stdout || '').split('\n').filter((z) => z.includes('**Fehler:**')).map((z) => z.split('|').filter((x) => x.trim()).filter((x, k) => k === 0 || x.includes('Fehler')).join(':')).join('\n  ');
  nichtFreigegeben(`Ausgabevalidierung im Ausgabeordner fehlgeschlagen.\n  ${befunde || String(e.stderr || e.message).trim()}`);
}
console.log(`Erzeugung abgeschlossen: ${AUS} (${SOLLBESTAND.length} Dateien, davon ${MANIFEST.length} Serienassets; Ausgabevalidierung bestanden).`);
console.log('Technisch geprüft, nicht gestalterisch freigegeben und nicht ins Repository übernommen. Ordner bleibt zur Sichtung erhalten.');
