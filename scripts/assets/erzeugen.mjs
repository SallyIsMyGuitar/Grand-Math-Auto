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
 *    temporäre Datei und rename geschrieben.
 * 6. Bei einem Fehler werden gesicherte Dateien zurückgeschrieben, neu angelegte Dateien und Ordner entfernt:
 *    Der ursprüngliche Zielbestand bleibt vollständig erhalten.
 * 7. Arbeitsordner und Sicherung werden in jedem Fall entfernt.
 * Testhaken (nur für die Gegenprobe der Rücksicherung): GMA_ASSET_TEST_UEBERNAHME_FEHLER=<n> bricht die Übernahme
 * nach n erfolgreich übernommenen Dateien kontrolliert ab.
 * Reproduktionsnachweis: node scripts/assets/regression.mjs.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, rmdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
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

const dateien = (basis) => {
  const lauf = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? lauf(join(d, n)) : [relative(basis, join(d, n))]));
  return lauf(basis).sort();
};

const arbeit = mkdtempSync(join(tmpdir(), 'gma-assets-'));
const sicherung = mkdtempSync(join(tmpdir(), 'gma-sicherung-'));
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
  // 4. Zielkonflikte vor jeder Änderung prüfen
  const konflikte = [];
  for (const f of neu) {
    const p = join(ZIEL, f);
    if (existsSync(p) && statSync(p).isDirectory()) konflikte.push(`${p} ist ein Verzeichnis`);
    const teile = f.split(sep);
    for (let k = 1; k < teile.length; k++) {
      const d = join(ZIEL, ...teile.slice(0, k));
      if (existsSync(d) && !statSync(d).isDirectory()) konflikte.push(`${d} ist eine Datei, erwartet Verzeichnis`);
    }
  }
  if (existsSync(ZIEL) && !statSync(ZIEL).isDirectory()) konflikte.push(`${ZIEL} ist eine Datei, erwartet Verzeichnis`);
  if (konflikte.length) throw new Error(`Zielkonflikt, keine Übernahme, Ziel ${ZIEL} unverändert: ${[...new Set(konflikte)].join('; ')}`);
  // 5. Übernahme mit Rücksicherung
  const gesichert = [], angelegt = [], ordner = [];
  const testFehler = process.env.GMA_ASSET_TEST_UEBERNAHME_FEHLER;
  try {
    for (const f of neu) {
      if (testFehler !== undefined && gesichert.length + angelegt.length >= Number(testFehler)) {
        throw new Error(`kontrollierter Testabbruch nach ${testFehler} übernommenen Dateien`);
      }
      const p = join(ZIEL, f);
      for (let d = dirname(p), fehlend = []; ; d = dirname(d)) {
        if (existsSync(d)) { for (const x of fehlend.reverse()) { mkdirSync(x); ordner.push(x); } break; }
        fehlend.push(d);
      }
      if (existsSync(p)) {
        mkdirSync(dirname(join(sicherung, f)), { recursive: true });
        copyFileSync(p, join(sicherung, f));
        gesichert.push(f);
      } else angelegt.push(f);
      copyFileSync(join(arbeit, f), `${p}.gma-neu`);
      renameSync(`${p}.gma-neu`, p);
    }
  } catch (e) {
    // 6. Rücksicherung
    for (const f of neu) rmSync(join(ZIEL, `${f}.gma-neu`), { force: true });
    for (const f of gesichert) copyFileSync(join(sicherung, f), join(ZIEL, f));
    for (const f of angelegt) rmSync(join(ZIEL, f), { force: true });
    for (const d of ordner.reverse()) { try { rmdirSync(d); } catch { /* nicht leer: vorhandene Inhalte bleiben */ } }
    throw new Error(`Übernahme fehlgeschlagen (${e.message}); Zielbestand ${ZIEL} wiederhergestellt (${gesichert.length} Dateien zurückgeschrieben, ${angelegt.length} neue entfernt).`);
  }
  console.log(`Erzeugung abgeschlossen: ${ZIEL} (${neu.length} Dateien, Asset-Prüfung vor der Übernahme bestanden)`);
} finally {
  // 7. Aufräumen
  rmSync(arbeit, { recursive: true, force: true });
  rmSync(sicherung, { recursive: true, force: true });
}
