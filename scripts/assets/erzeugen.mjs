#!/usr/bin/env node
/**
 * Einstieg für die Asset-Erzeugung (GRAFIK-04.1.4).
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/erzeugen.mjs [--ziel <ordner>]
 *
 * Ablauf ohne Teilaktualisierung:
 * 1. Vorprüfung: ImageMagick (convert, identify) vorhanden, Eingaben lesbar (KI-Quelle von R-08).
 * 2. Alle Erzeugungsskripte schreiben in einen leeren, isolierten Arbeitsordner (GMA_ASSET_ZIEL).
 * 3. Nur wenn alle erfolgreich waren, werden die Dateien in das Ziel kopiert (Standard: Repository).
 *    Bei einem Fehler bleibt das Ziel unverändert.
 * Danach: node scripts/assets/pruefen.mjs. Reproduktionsnachweis: node scripts/assets/regression.mjs.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, cpSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { im, Img } from './lib/image.mjs';
import { ROOT, quellWurzel, fehlerAbfangen } from './lib/pfade.mjs';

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

// 2. Erzeugung im isolierten Arbeitsordner
const arbeit = mkdtempSync(join(tmpdir(), 'gma-assets-'));
try {
  for (const s of SKRIPTE) {
    try {
      execFileSync(process.execPath, [join(HIER, s)], { stdio: 'inherit', env: { ...process.env, GMA_ASSET_ZIEL: arbeit } });
    } catch {
      throw new Error(`Erzeugung abgebrochen in ${s}; Ziel ${ZIEL} unverändert.`);
    }
  }
  // 3. Übernahme erst nach vollständigem Erfolg
  mkdirSync(ZIEL, { recursive: true });
  cpSync(arbeit, ZIEL, { recursive: true });
  console.log(`Erzeugung abgeschlossen: ${ZIEL}`);
} finally {
  rmSync(arbeit, { recursive: true, force: true });
}
