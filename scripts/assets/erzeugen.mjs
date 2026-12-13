#!/usr/bin/env node
/**
 * Verbindlicher Einstieg für die Asset-Erzeugung (GRAFIK-04.1.4, sichere Übernahme GRAFIK-04.1.6 / GRAFIK-N02).
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/erzeugen.mjs [--ziel <ordner>]   (Standard: Repository)
 *
 * Ablauf:
 * 1. Vorprüfung: ImageMagick (convert, identify) vorhanden, Eingaben lesbar (KI-Quelle von R-08).
 * 2. Alle Erzeugungsskripte schreiben den vollständigen Bestand in einen leeren, isolierten Arbeitsordner.
 * 3. Vollständige Asset-Prüfung (pruefen.mjs) im Arbeitsordner; bei Fehlern keine Übernahme.
 * 4. Zielpfade vor der Übernahme auf Konflikte prüfen (Verzeichnis an einem Dateipfad, Datei an einem Ordnerpfad).
 * 5. Übernahme mit Rücksicherung: vorhandene Zieldateien werden zuvor gesichert, jede Datei wird über eine
 *    exklusiv angelegte, eindeutige temporäre Datei und rename geschrieben.
 * 6. Bei einem Fehler werden gesicherte Dateien zurückgeschrieben, neu angelegte Dateien und Ordner entfernt:
 *    Der ursprüngliche Zielbestand bleibt vollständig erhalten.
 * 7. Arbeitsordner und Sicherung werden in jedem Fall entfernt.
 * Die Übernahme (Schritte 4–6) liegt in lib/uebernahme.mjs und ist dort isoliert testbar; dieser Einstieg kennt
 * keine Testhaken (GRAFIK-04.1.9).
 * Reproduktionsnachweis: node scripts/assets/regression.mjs.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { im, Img } from './lib/image.mjs';
import { ROOT, quellWurzel, fehlerAbfangen } from './lib/pfade.mjs';
import { uebernehmen } from './lib/uebernahme.mjs';

fehlerAbfangen();
const HIER = dirname(fileURLToPath(import.meta.url));
export const SKRIPTE = ['grafik-04-1.mjs', 'grafik-04-1-r08.mjs'];
export const EINGABEN = ['docs/zahlenheim/grafik-04/quellen/r08_herr-winkel_chatgpt_2026-12-13.png'];

const i = process.argv.indexOf('--ziel');
const ZIEL = i > 0 ? resolve(process.cwd(), process.argv[i + 1]) : ROOT;

// 1. Vorprüfung
im('convert', ['-version'], { stdio: 'ignore' });
im('identify', ['-version'], { stdio: 'ignore' });
for (const e of EINGABEN) {
  const p = join(quellWurzel(), e);
  if (!existsSync(p)) throw new Error(`Eingabe fehlt: ${p}`);
  Img.read(p);
}

const dateien = (basis) => {
  const lauf = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? lauf(join(d, n)) : [relative(basis, join(d, n))]));
  return lauf(basis).sort();
};

const arbeit = mkdtempSync(join(tmpdir(), 'gma-assets-'));
try {
  // 2. Erzeugung im isolierten Arbeitsordner
  for (const s of SKRIPTE) {
    try {
      execFileSync(process.execPath, [join(HIER, s)], { stdio: 'inherit', env: { ...process.env, GMA_ASSET_ZIEL: arbeit } });
    } catch {
      throw new Error(`Erzeugung abgebrochen in ${s}; Ziel ${ZIEL} unverändert.`);
    }
  }
  // 3. Vollständige Asset-Prüfung vor der Übernahme
  try {
    execFileSync(process.execPath, [join(HIER, 'pruefen.mjs'), '--ziel', arbeit], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
  } catch (e) {
    const befunde = String(e.stdout || '').split('\n').filter((z) => z.includes('**Fehler:**')).map((z) => z.split('|').filter((x) => x.trim()).filter((x, k) => k === 0 || x.includes('Fehler')).join(':')).join('\n  ');
    throw new Error(`Asset-Prüfung im Arbeitsordner fehlgeschlagen; keine Übernahme, Ziel ${ZIEL} unverändert.\n  ${befunde || String(e.stderr || e.message).trim()}`);
  }
  const neu = dateien(arbeit);
  // 4.–6. Konfliktprüfung, Übernahme mit Rücksicherung (lib/uebernahme.mjs)
  uebernehmen(arbeit, ZIEL, neu);
  console.log(`Erzeugung abgeschlossen: ${ZIEL} (${neu.length} Dateien, Asset-Prüfung vor der Übernahme bestanden)`);
} finally {
  // 7. Aufräumen
  rmSync(arbeit, { recursive: true, force: true });
}
