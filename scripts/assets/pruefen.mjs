#!/usr/bin/env node
/**
 * Automatisierte Asset-Prüfung (Prüfliste Punkte 1–5 aus ASSET_PRODUCTION.md 4.5, Grundfassung GRAFIK-04.1).
 *
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/pruefen.mjs [--ziel <ordner> [--ausgabe]] [--bericht <neue datei.md>]
 * Liest nur; --bericht legt den Bericht als neue Datei an (vorhandene Dateien werden nicht überschrieben, GR-54).
 * Zwei Prüfumfänge (GR-55):
 * - Manifestprüfung (Standard, auch für das Repository): 22 Manifest-Assets, Bestand art/src/, beide Palettendateien.
 * - Vollständige Ausgabevalidierung (--ausgabe, nur mit --ziel; verbindlich in erzeugen.mjs): zusätzlich der gesamte
 *   Ordner gegen den Sollbestand aus sollbestand.mjs (52 Dateien): fehlende, unerwartete Dateien und Ordner, Symlinks
 *   und andere Typen werden einzeln benannt; Referenzausgaben müssen reguläre PNG-Dateien sein (Signatur). Eine
 *   Bestandsprüfung erkennt keine beliebige inhaltliche Änderung der Referenzausgaben; dafür dient der Bytevergleich
 *   der Produktionsregression (regression.mjs).
 * Prüft je Asset aus manifest.mjs: Maße, nur Palettenfarben, Alpha nur 0/255 (Schattenpixel: N0 mit 35 %),
 * Dateiname nach Namensregel, nahtlose Kacheln und Kachelgruppen 2 × 2, Nachbarkanten im Dach-Kachelsatz,
 * Außenrand in Konturfarbe, Ankerpunkt mit exaktem Begrenzungsrahmen, bei Porträts Farbobergrenze und
 * isolierte Einzelpixel. Zusätzlich: Palettendatei vollständig (45 Farben, keine Reserve belegt).
 * Exit-Code 1 bei einem Fehler, 2 bei fehlendem ImageMagick.
 */
import { closeSync, existsSync, lstatSync, openSync, readFileSync, readSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve, relative } from 'node:path';
import { Img, neueDatei } from './lib/image.mjs';
import { PALETTE, PALETTE_GPL, RGB_TO_ID, SHADOW_ALPHA } from './lib/palette.mjs';
import { MANIFEST } from './manifest.mjs';
import { PALETTENDATEIEN, SOLLBESTAND } from './sollbestand.mjs';
import { dachBelegung } from './grafik-04-1/dach.mjs';
import { gruppenNaht, naht, pruefeDachNachbarn, randLinien, schattenAnalyse } from './lib/regeln.mjs';
import { ROOT, fehlerAbfangen } from './lib/pfade.mjs';

fehlerAbfangen();
// Prüfwurzel: Repository oder ein Zielordner der Erzeugung (--ziel, z. B. aus regression.mjs)
const zi = process.argv.indexOf('--ziel');
const BASIS = zi > 0 ? resolve(process.cwd(), process.argv[zi + 1]) : ROOT;
const AUSGABE = process.argv.includes('--ausgabe');
if (AUSGABE && zi < 0) throw new Error('--ausgabe prüft einen Ausgabeordner und verlangt --ziel <ordner>.');

const NAME = /^(zh|shared)_[a-z0-9]+(-[a-z0-9]+)*_[a-z0-9]+(-[a-z0-9]+)*_[a-z0-9]+(-[a-z0-9]+)*$/;
const ergebnisse = [];

for (const m of MANIFEST) {
  const fehler = [], hinweise = [];
  const pfad = join(BASIS, m.pfad);
  if (!existsSync(pfad)) { ergebnisse.push({ m, fehler: ['Datei fehlt'], hinweise, farben: 0 }); continue; }
  let img;
  try { img = Img.read(pfad); } catch (e) { ergebnisse.push({ m, fehler: [e.message.replace(BASIS + '/', '')], hinweise, farben: 0 }); continue; }
  if (img.w !== m.w || img.h !== m.h) fehler.push(`Maß ${img.w} × ${img.h} statt ${m.w} × ${m.h}`);
  if (!NAME.test(m.id) || !m.pfad.endsWith(`/${m.id}.png`)) fehler.push('Dateiname verletzt die Namensregel');
  const farben = new Set();
  let fremd = 0, halb = 0, schatten = 0, transparent = 0;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const [r, g, b, a] = img.rgba(x, y);
    if (a === 0) { transparent++; continue; }
    const id = RGB_TO_ID.get([r, g, b].join(','));
    if (a === SHADOW_ALPHA && id === 'N0') { schatten++; continue; }
    if (a !== 255) { halb++; continue; }
    if (!id) fremd++; else farben.add(id);
  }
  if (fremd) fehler.push(`${fremd} Pixel außerhalb der Palette`);
  if (halb) fehler.push(`${halb} halbtransparente Pixel (nicht Schatten)`);
  if (m.art === 'kachelsatz') {
    const t = m.kachelsatz.t, leer = new Set(m.kachelsatz.leer.map(([i, j]) => `${i},${j}`));
    for (let j = 0; j < img.h / t; j++) for (let i = 0; i < img.w / t; i++) {
      let opak = 0, sichtbar = 0;
      for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) {
        const a = img.alpha(i * t + x, j * t + y);
        if (a === 255) opak++;
        if (a !== 0) sichtbar++;
      }
      if (leer.has(`${i},${j}`)) { if (sichtbar) fehler.push(`Leere Zelle (${i}, ${j}): ${sichtbar} Pixel mit Alpha > 0 (verlangt: vollständig Alpha 0)`); }
      else if (opak !== t * t) fehler.push(`Zelle (${i}, ${j}): ${opak} deckende Pixel statt ${t * t}`);
    }
    if (img.w % t || img.h % t) fehler.push('Kachelsatz nicht auf dem 16-px-Raster');
    if (m.kachelsatz.kompositionen) {
      const kompositionen = m.kachelsatz.kompositionen.map((k) => ({ id: k.id, belegung: dachBelegung(k.w, k.h), freigabe: k.freigabe || [] }));
      const r = pruefeDachNachbarn(img, t, kompositionen, m.kachelsatz.ausnahmen || []);
      fehler.push(...r.fehler);
      hinweise.push(r.hinweis);
    }
  }
  if (m.art === 'kachel' || m.art === 'deckend') {
    if (transparent || schatten) fehler.push(`${transparent + schatten} nicht deckende Pixel in deckendem Asset`);
  }
  if (m.art === 'schatten' && farben.size) fehler.push('Schattenasset enthält deckende Pixel');
  if (m.maxFarben && farben.size > m.maxFarben) fehler.push(`${farben.size} Farben, höchstens ${m.maxFarben} zulässig`);
  if (m.minFarben && farben.size < m.minFarben) fehler.push(`${farben.size} Farben, mindestens ${m.minFarben} verlangt`);
  if (m.maxFarben) {
    // Pixelraster: keine isolierten Einzelpixel außer Kontur N0 (Rauschen/Kantenglättung)
    let einzel = 0;
    for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
      const c = img.rgba(x, y).slice(0, 3).join(',');
      if (RGB_TO_ID.get(c) === 'N0') continue;
      let gleich = false;
      for (let dy = -1; dy <= 1 && !gleich; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!(dx || dy)) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= img.w || ny >= img.h) continue;
        if (img.rgba(nx, ny).slice(0, 3).join(',') === c) { gleich = true; break; }
      }
      if (!gleich) einzel++;
    }
    (einzel ? fehler : hinweise).push(`${einzel} isolierte Einzelpixel${einzel ? '' : ' – sauberes Pixelraster'}; ${farben.size} Farben`);
  }
  if (m.art === 'sprite' && !schatten) hinweise.push('kein Schlagschatten');
  // Schattengeometrie je Assettyp (GRAFIK-R03, GRAFIK-N03): vollständige Maske einschließlich der Pixel außerhalb
  // des Bildrahmens; sichtbarer Teil exakt verglichen, Beschnitt nur bei Figuren (schattenBeschnitt) zulässig
  const regel = m.schattenVersatz ? { versatz: m.schattenVersatz } : m.schattenGebaeude ? { gebaeude: m.schattenGebaeude } : null;
  let schattenWerte = null;
  if (regel) {
    const s = schattenAnalyse(img, regel);
    schattenWerte = s;
    if (s.zuviel || s.fehlt) fehler.push(`Schattengeometrie: ${s.zuviel} Schattenpixel außerhalb, ${s.fehlt} fehlende Schattenpixel (Soll sichtbar ${s.sichtbar})`);
    if (s.abgeschnitten && !m.schattenBeschnitt) fehler.push(`Schattenbeschnitt unzulässig: ${s.abgeschnitten} von ${s.voll} Schattenpixeln liegen außerhalb des Bildrahmens`);
    if (!s.zuviel && !s.fehlt) {
      hinweise.push(`Schattengeometrie exakt: Maske ${s.voll}, sichtbar ${s.sichtbar}, abgeschnitten ${s.abgeschnitten}${s.abgeschnitten && m.schattenBeschnitt ? ' (regelkonformer Beschnitt am Figurenrahmen)' : ''}`);
    }
  } else if (schatten && m.art !== 'kachel' && m.art !== 'deckend') {
    fehler.push(`${schatten} Schattenpixel ohne Schattenregel im Manifest`);
  }
  if (m.art === 'kachel' && m.naht) {
    for (const achse of m.naht) {
      const { neu, n } = naht(img, achse);
      (neu === 0 ? hinweise : fehler).push(`Naht ${achse}: ${neu} von ${n} Übergängen nur an der Naht${neu === 0 ? ' – nahtlos' : ' – sichtbare Naht'}`);
    }
    fehler.push(...randLinien(img, img.w, m.naht));
  }
  if (m.rand) {
    // Außenrand: deckende Pixel, die an Transparenz, Schatten oder Bildrand grenzen, müssen Konturfarbe haben
    let falsch = 0;
    const deckend = (x, y) => x >= 0 && y >= 0 && x < img.w && y < img.h && img.alpha(x, y) === 255;
    for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
      if (!deckend(x, y)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => deckend(x + dx, y + dy))) continue;
      const [r, g, b] = img.rgba(x, y);
      if (!m.rand.includes(RGB_TO_ID.get([r, g, b].join(',')))) falsch++;
    }
    if (falsch) fehler.push(`${falsch} Randpixel ohne Konturfarbe (${m.rand.join('/')})`);
  }
  if (m.anker) {
    const [ax, ay] = m.anker;
    if (img.alpha(ax, ay) !== 255) fehler.push(`Ankerpunkt (${ax}, ${ay}) liegt nicht auf der Figur`);
    let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
    for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.alpha(x, y) === 255) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    const ist = [x0, y0, x1, y1];
    if (m.rahmen && ist.join() !== m.rahmen.join()) fehler.push(`Begrenzungsrahmen [${ist}] statt [${m.rahmen}] (Lage gegenüber dem Anker verändert)`);
    const mitte = [(x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2];
    for (const [k, a, mm] of [['x', ax, mitte[0]], ['y', ay, mitte[1]]]) {
      if ((m.ankerMitte || '').includes(k) && Math.abs(a - mm) > 1) fehler.push(`Anker ${k} = ${a}, Rahmenmitte ${mm} (Abweichung > 1 px)`);
    }
    if (!m.rahmen) fehler.push('Kein Soll-Begrenzungsrahmen im Manifest');
    else hinweise.push(`Anker (${ax}, ${ay}), Rahmen [${ist}]`);
  }
  ergebnisse.push({ m, fehler, hinweise, farben: farben.size, schatten, schattenWerte });
}

// Kachelgruppen 2 × 2 (GRAFIK-R02): zulässig sind nur Übergänge im Inneren der Einzelkacheln. Innere Grenzen
// (v1|v2, v3|v4, v1/v3, v2/v4) und äußere Grenzen (Umbruch des Verbunds) werden getrennt dagegen geprüft.
for (const name of [...new Set(MANIFEST.filter((m) => m.gruppe).map((m) => m.gruppe))]) {
  const teile = MANIFEST.filter((m) => m.gruppe === name);
  const e1 = ergebnisse.find((e) => e.m === teile[0]);
  if (teile.length !== 4 || teile.some((m) => !existsSync(join(BASIS, m.pfad)))) { e1.fehler.push(`Kachelgruppe ${name} unvollständig`); continue; }
  let kacheln;
  try { kacheln = teile.map((m) => Img.read(join(BASIS, m.pfad))); } catch { continue; }
  if (kacheln.some((k) => k.w !== 16 || k.h !== 16)) continue;
  const g = new Img(32, 32);
  kacheln.forEach((k, i) => g.blit(k, (i % 2) * 16, Math.floor(i / 2) * 16));
  const erg = gruppenNaht(g, 16);
  for (const [art, achse, neu, n] of erg) {
    (neu === 0 ? e1.hinweise : e1.fehler).push(`Gruppe ${art} Grenze ${achse}: ${neu} von ${n} Übergängen nicht im Kachelinneren${neu === 0 ? ' – nahtlos' : ' – sichtbare Naht'}`);
  }
  for (const r of randLinien(g, 16, 'xy')) e1.fehler.push(r);
}

// Bestandsabgleich (GRAFIK-R05): jede Datei unter art/src/ muss im Manifest stehen und umgekehrt
const bestandFehler = [];
{
  const soll = new Set(MANIFEST.map((m) => m.pfad));
  const lauf = (d) => existsSync(d) ? readdirSync(d).flatMap((n) => statSync(join(d, n)).isDirectory() ? lauf(join(d, n)) : [relative(BASIS, join(d, n))]) : [];
  for (const f of lauf(join(BASIS, 'art/src'))) if (!soll.has(f)) bestandFehler.push(`nicht im Manifest: ${f}`);
}

// Vollständige Ausgabevalidierung (GR-55): gesamter Ordner gegen den Sollbestand, ohne Symlinks zu folgen
const ausgabeFehler = [];
if (AUSGABE) {
  const soll = new Set(SOLLBESTAND), ordner = new Set(SOLLBESTAND.flatMap((f) => f.split('/').slice(0, -1).map((_, k, t) => t.slice(0, k + 1).join('/'))));
  const st = (p) => { try { return lstatSync(p); } catch { return null; } };
  const wurzel = st(BASIS);
  if (!wurzel || !wurzel.isDirectory()) ausgabeFehler.push(`Ausgabeordner fehlt oder ist kein Ordner (Symlink?): ${BASIS}`);
  else {
    const lauf = (d) => {
      for (const n of readdirSync(d).sort()) {
        const p = join(d, n), r = relative(BASIS, p), s = st(p);
        if (!s) ausgabeFehler.push(`nicht lesbar: ${r}`);
        else if (s.isSymbolicLink()) ausgabeFehler.push(`Symlink (nicht verfolgt): ${r}`);
        else if (s.isDirectory()) { if (ordner.has(r)) lauf(p); else ausgabeFehler.push(`unerwarteter Ordner: ${r}`); }
        else if (!s.isFile()) ausgabeFehler.push(`unzulässiger Dateityp: ${r}`);
        else if (!soll.has(r)) ausgabeFehler.push(`unerwartete Datei: ${r}`);
      }
    };
    lauf(BASIS);
    const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const f of SOLLBESTAND) {
      const s = st(join(BASIS, f));
      if (!s) { ausgabeFehler.push(`fehlt: ${f}`); continue; }
      if (!s.isFile()) { if (!s.isSymbolicLink()) ausgabeFehler.push(`keine reguläre Datei: ${f}`); continue; } // Symlink oben gemeldet
      if (f.endsWith('.png')) {
        const kopf = Buffer.alloc(8), fd = openSync(join(BASIS, f), 'r');
        try { readSync(fd, kopf, 0, 8, 0); } finally { closeSync(fd); }
        if (!kopf.equals(PNG)) ausgabeFehler.push(`keine PNG-Datei: ${f}`);
      }
    }
  }
}

// Palettendateien: PNG (45 × 1, Palette v2) und GPL (Format, Farbwerte und Reihenfolge exakt, GR-55)
const palFehler = [];
const gplPfad = join(BASIS, PALETTENDATEIEN.gpl);
if (!existsSync(gplPfad)) palFehler.push('GPL-Palettendatei fehlt');
else if (readFileSync(gplPfad, 'utf8') !== PALETTE_GPL) {
  const ist = readFileSync(gplPfad, 'utf8').split('\n'), sollZ = PALETTE_GPL.split('\n');
  const k = sollZ.findIndex((z, n) => ist[n] !== z);
  palFehler.push(`GPL-Palettendatei weicht von Palette v2 ab (Zeile ${(k < 0 ? sollZ.length : k) + 1})`);
}
const palPfad = join(BASIS, PALETTENDATEIEN.png);
if (!existsSync(palPfad)) palFehler.push('Palettendatei fehlt');
else {
  const p = Img.read(palPfad);
  if (p.w !== 45 || p.h !== 1) palFehler.push(`Palettendatei ${p.w} × ${p.h} statt 45 × 1`);
  const ids = new Set();
  for (let x = 0; x < p.w; x++) { const [r, g, b] = p.rgba(x, 0); ids.add(RGB_TO_ID.get([r, g, b].join(','))); }
  if (ids.size !== PALETTE.length || ids.has(undefined)) palFehler.push('Palettendatei weicht von Palette v2 ab');
}

const alle = ergebnisse.flatMap((e) => e.fehler).length + palFehler.length + bestandFehler.length + ausgabeFehler.length;
const zeilen = [
  '# Prüfbericht GRAFIK-04.1 bis 04.1.9 (automatisch erzeugt)',
  '',
  'Erzeugt mit `node scripts/assets/pruefen.mjs --bericht …`. Prüfliste Punkte 1–5 (Palette, Maße, Alpha, Dateiname, nahtlose Kacheln und Kachelgruppen 2 × 2, Randlinien-Heuristik ab 8 px) sowie aus den Kompositionen abgeleitete Dachnachbarschaften mit exakt eingefrorenen, je Komposition freigegebenen Ausnahmen, Schattenmasken (vollständig, sichtbar, abgeschnitten; Beschnitt nur bei Figuren zulässig), Konturrand, Ankerpunkt mit Begrenzungsrahmen, Bestandsabgleich und – bei Porträts – Farbgrenzen 16–24 und isolierte Einzelpixel. Die Sichtprüfung (Punkte 6–11) ist nicht Teil dieses Berichts.',
  '',
  `**Ergebnis:** ${alle === 0 ? 'bestanden' : `${alle} Fehler`} · ${ergebnisse.length} Assets · Palettendatei ${palFehler.length ? `**Fehler:** ${palFehler.join('; ')}` : 'in Ordnung (45 Farben, Reserve unbelegt)'} · Bestand art/src/ ${bestandFehler.length ? `**Fehler:** ${bestandFehler.join('; ')}` : 'deckungsgleich mit dem Manifest'}`,
  '',
  ...(AUSGABE ? [`**Ausgabebestand (${SOLLBESTAND.length} erwartete Dateien):** ${ausgabeFehler.length ? `**Fehler:** ${ausgabeFehler.join('; ')}` : 'vollständig, keine unerwarteten Einträge, keine Symlinks'}`, ''] : []),
  '| ID | Bezug | Datei | Maß | Farben | Schattenpixel | Ergebnis | Hinweise |',
  '|---|---|---|---|---|---|---|---|',
  ...ergebnisse.map(({ m, fehler, hinweise, farben, schatten }) =>
    `| ${m.id} | ${m.ref} | \`${m.pfad}\` | ${m.w} × ${m.h} | ${farben} | ${schatten ?? 0} | ${fehler.length ? `**Fehler:** ${fehler.join('; ')}` : 'bestanden'} | ${hinweise.join('; ') || '–'} |`),
  '',
];
const i = process.argv.indexOf('--bericht');
if (i > 0) { // nur neu anlegen (GR-54); Elternordner aufgelöst, damit Symlinks oberhalb (z. B. /var) zulässig bleiben
  const p = resolve(process.cwd(), process.argv[i + 1] ?? '');
  let eltern;
  try { eltern = realpathSync.native(dirname(p)); } catch (e) { throw new Error(`Bericht nicht geschrieben: Ordner ${dirname(p)} nicht vorhanden (${e.code || e.message}).`); }
  neueDatei(join(eltern, basename(p)), zeilen.join('\n'));
}
console.log(zeilen.join('\n'));
console.log(`Geprüfter Ordner: ${BASIS} (${AUSGABE ? 'vollständige Ausgabevalidierung' : 'Manifestprüfung'})`);
process.exit(alle === 0 ? 0 : 1);
