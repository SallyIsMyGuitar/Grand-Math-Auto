// Prüft, dass ein Build-Ordner KEINE Testschnittstelle enthält (Schutz vor versehentlicher Veröffentlichung
// des instrumentierten E2E-Builds). Aufruf: node scripts/verify-prod-build.mjs <ordner>
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Zeichenketten, die nur im E2E-Build vorkommen dürfen. Dazu gehört die Testfixture Diedorf (ZH-R07): Sie darf weder als
 * Karte noch als Name oder Meldung im Produktionsbundle stehen (Schreibweisen „Diedorf“ und „diedorf“, auch in Kartenkennungen
 * wie „diedorf-testkarte“).
 */
export const FORBIDDEN_MARKERS = ['__gma', 'teleportPlayer', 'teleportVehicle', 'gmaBuild', 'installE2eApi', '__gmaOverlay', 'overlay-test', 'overlayTest', 'fixtureMapEntries', 'fixture-kanaele', 'Diedorf', 'diedorf', 'mission-terminal-01', 'mission-lehrkraft-01', 'testMissionCatalog'];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

/** Gibt die Fundstellen (Datei: Marker) zurück; leer = sauber. */
export function findForbidden(dir) {
  const hits = [];
  for (const file of walk(dir)) {
    if (!/\.(js|mjs|html|css|json|map)$/.test(file)) continue;
    const text = readFileSync(file, 'utf8');
    for (const marker of FORBIDDEN_MARKERS) if (text.includes(marker)) hits.push(`${file}: ${marker}`);
  }
  return hits;
}

/**
 * GRAFIK-05.1: Ausgelieferte Fremdinhalte müssen ihre Lizenz mitbringen. Liefert der Build die Pixelschrift „Press Start 2P“
 * aus, muss auch der vollständige OFL-Lizenztext samt Copyright byte-gleich enthalten sein (Quelle: OFL_QUELLE).
 * Gibt die Befunde zurück; leer = in Ordnung.
 */
export const OFL_QUELLE = fileURLToPath(new URL('../art/schrift/press-start-2p/OFL.txt', import.meta.url));
export function findLicenceProblems(dir, oflQuelle = OFL_QUELLE) {
  const dateien = [...walk(dir)];
  const probleme = findPaketProblems(dateien, dir);
  const schrift = dateien.filter((f) => /PressStart2P-Regular[^/]*\.ttf$/.test(f));
  if (schrift.length === 0) return probleme;
  const soll = readFileSync(oflQuelle);
  if (!soll.includes('Copyright 2012 The Press Start 2P Project Authors') || !soll.includes('SIL OPEN FONT LICENSE Version 1.1')) {
    probleme.push(`${oflQuelle}: Lizenzquelle unvollständig (Copyright oder Lizenztitel fehlt)`);
  }
  const ofl = dateien.filter((f) => /\.txt$/.test(f) && readFileSync(f).equals(soll));
  if (ofl.length === 0) probleme.push(`${dir}: Schrift „Press Start 2P“ ausgeliefert, aber kein vollständiger OFL-Lizenztext (byte-gleich mit ${oflQuelle})`);
  const verweis = dateien.filter((f) => /\.js$/.test(f)).some((f) => ofl.some((o) => readFileSync(f, 'utf8').includes(basename(o))));
  if (ofl.length > 0 && !verweis) probleme.push(`${dir}: OFL-Lizenztext ist im Anwendungscode nicht verlinkt`);
  return probleme;
}

/**
 * RT-1: Phaser, KaTeX und die KaTeX-Schriften brauchen ihren vollständigen Lizenztext im Build, verlinkt auf lizenzen.html.
 * Rechtsseiten dürfen keine Platzhalter enthalten.
 */
const PAKETE = [
  { name: 'Phaser', datei: 'lizenzen/phaser.txt', quelle: '../node_modules/phaser/LICENSE.md', erkannt: (f) => /\.js$/.test(f) && readFileSync(f, 'utf8').includes('phaser.io') },
  { name: 'KaTeX', datei: 'lizenzen/katex.txt', quelle: '../node_modules/katex/LICENSE', erkannt: (f) => /KaTeX_[^/]*\.(woff2?|ttf)$/.test(f) },
  { name: 'KaTeX-Schriften', datei: 'lizenzen/katex-schriften.txt', text: 'SIL OPEN FONT LICENSE Version 1.1', erkannt: (f) => /KaTeX_[^/]*\.(woff2?|ttf)$/.test(f) },
];
function findPaketProblems(dateien, dir) {
  const probleme = [];
  const lies = (name) => {
    const f = dateien.find((d) => d === join(dir, name));
    return f ? readFileSync(f, 'utf8') : '';
  };
  const seite = lies('lizenzen.html');
  for (const p of PAKETE) {
    if (!dateien.some(p.erkannt)) continue;
    const soll = p.text ?? readFileSync(fileURLToPath(new URL(p.quelle, import.meta.url)), 'utf8').trim();
    if (!lies(p.datei).includes(soll)) probleme.push(`${dir}: ${p.name} ausgeliefert, aber kein vollständiger Lizenztext in ${p.datei}`);
    if (!seite.includes(p.datei)) probleme.push(`${dir}: Lizenztext ${p.datei} ist auf lizenzen.html nicht verlinkt`);
  }
  for (const name of ['impressum.html', 'datenschutz.html', 'lizenzen.html']) {
    if (/\[[^\]]*\?\s*\]/.test(lies(name))) probleme.push(`${dir}: ${name} enthält einen Platzhalter`);
  }
  return probleme;
}

if (import.meta.url === `file://${resolve(process.argv[1] ?? '')}`) {
  const dir = process.argv[2] ?? 'dist';
  const hits = findForbidden(dir);
  if (hits.length > 0) {
    console.error(`FEHLER: "${dir}" enthält Testschnittstelle (kein regulärer Produktions-Build):\n- ${hits.join('\n- ')}`);
    process.exit(1);
  }
  const lizenz = findLicenceProblems(dir);
  if (lizenz.length > 0) {
    console.error(`FEHLER: "${dir}" verletzt Lizenzpflichten:\n- ${lizenz.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`OK: "${dir}" enthält keine Testschnittstelle; Lizenztexte ausgeliefert.`);
}
