#!/usr/bin/env node
/**
 * Verbindlicher Einstieg für die Asset-Erzeugung (GRAFIK-04.1.4, sichere Übernahme GRAFIK-04.1.6 / GRAFIK-N02).
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/erzeugen.mjs [--ziel <ordner>]   (Standard: Repository)
 *
 * Ablauf:
 * 1. Vorprüfung: ImageMagick (convert, identify) vorhanden, Eingaben lesbar (KI-Quelle von R-08).
 * 2. Alle Erzeugungsskripte schreiben den vollständigen Bestand in einen leeren, isolierten Arbeitsordner.
 * 3. Vollständige Asset-Prüfung (pruefen.mjs) im Arbeitsordner; bei Fehlern keine Übernahme.
 * 4. Vorprüfung des Ziels ohne Änderung (Konflikte, Symlinks im Zielpfad werden abgelehnt).
 * 5. Transaktionale Übernahme (lib/uebernahme.mjs, ASSET_PRODUCTION.md 12.9): Sperre, Staging im Ziel, vorhandene
 *    Dateien per rename in die Sicherung, Installation nur exklusiv per link, jeder Schritt sofort protokolliert.
 * 6. Bei einem Fehler Rücksicherung ohne Überschreiben oder Löschen fremder Daten; vollständig → „wiederhergestellt“,
 *    sonst bleiben Sicherung und Protokoll erhalten und der Pfad wird gemeldet (Exit-Code 1).
 * 7. Der Arbeitsordner wird ohne rekursives Löschen entfernt (lib/arbeitsordner.mjs, GRAFIK-04.1.14): nur erfasste,
 *    unveränderte Einträge; sonst bleibt er erhalten und sein Pfad wird gemeldet.
 * Fehlerstatus (GR-53): Primärfehler (Erzeugung, Prüfung, Übernahme samt Rücksicherungsstatus und Sicherungspfad)
 * und Bereinigungsfehler des Arbeitsordners werden getrennt erfasst und beide ausgegeben; keiner verdrängt den
 * anderen. Exit-Code 0 nur bei Erfolg mit vollständiger Bereinigung, sonst 1.
 * Die Übernahme (Schritte 4–6) liegt in lib/uebernahme.mjs und ist dort isoliert testbar; dieser Einstieg kennt
 * keine Testhaken (GRAFIK-04.1.9).
 * Reproduktionsnachweis: node scripts/assets/regression.mjs.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { im, Img } from './lib/image.mjs';
import { ROOT, quellWurzel, fehlerAbfangen } from './lib/pfade.mjs';
import { uebernehmen } from './lib/uebernahme.mjs';
import * as arbeitsordner from './lib/arbeitsordner.mjs';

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

const arbeit = arbeitsordner.anlegen('gma-assets-');
let primaer = null, anzahl = 0;
try {
  // 2. Erzeugung im isolierten Arbeitsordner
  for (const s of SKRIPTE) {
    try {
      execFileSync(process.execPath, [join(HIER, s)], { stdio: 'inherit', env: { ...process.env, GMA_ASSET_ZIEL: arbeit.p } });
    } catch {
      throw new Error(`Erzeugung abgebrochen in ${s}; Ziel ${ZIEL} unverändert.`);
    }
  }
  // 3. Vollständige Asset-Prüfung vor der Übernahme
  try {
    execFileSync(process.execPath, [join(HIER, 'pruefen.mjs'), '--ziel', arbeit.p], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
  } catch (e) {
    const befunde = String(e.stdout || '').split('\n').filter((z) => z.includes('**Fehler:**')).map((z) => z.split('|').filter((x) => x.trim()).filter((x, k) => k === 0 || x.includes('Fehler')).join(':')).join('\n  ');
    throw new Error(`Asset-Prüfung im Arbeitsordner fehlgeschlagen; keine Übernahme, Ziel ${ZIEL} unverändert.\n  ${befunde || String(e.stderr || e.message).trim()}`);
  }
  arbeitsordner.erfassen(arbeit); // Bestand unmittelbar nach dem erzeugenden Schritt (Eigentumsnachweis)
  const neu = dateien(arbeit.p);
  // 4.–6. Konfliktprüfung, Übernahme mit Rücksicherung (lib/uebernahme.mjs)
  anzahl = uebernehmen(arbeit.p, ZIEL, neu);
} catch (e) {
  primaer = e;
  arbeitsordner.erfassen(arbeit); // frühestmöglicher Zeitpunkt nach einem Abbruch der Erzeugung
}
// 7. Arbeitsordner entfernen; Bereinigungsfehler verdrängen den Primärfehler nicht
const rest = arbeitsordner.entfernen(arbeit);
if (primaer) console.error(`Fehler: ${primaer.message}`);
if (rest.length) console.error(`${primaer ? 'Zusätzlich' : 'Fehler'}: ${arbeitsordner.meldung(arbeit, rest)}`);
if (primaer || rest.length) {
  if (!primaer) console.error(`Erzeugung und Übernahme selbst sind abgeschlossen: ${ZIEL} (${anzahl} Dateien); nur die Bereinigung ist unvollständig.`);
  process.exit(1);
}
console.log(`Erzeugung abgeschlossen: ${ZIEL} (${anzahl} Dateien, Asset-Prüfung vor der Übernahme bestanden)`);
