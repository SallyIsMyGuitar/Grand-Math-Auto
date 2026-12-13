#!/usr/bin/env node
/**
 * Automatisierte Asset-Prüfung (Prüfliste Punkte 1–5 aus ASSET_PRODUCTION.md 4.5, Grundfassung GRAFIK-04.1).
 *
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/pruefen.mjs [--bericht <pfad.md>]
 * Prüft je Asset aus manifest.mjs: Maße, nur Palettenfarben, Alpha nur 0/255 (Schattenpixel: N0 mit 35 %),
 * Dateiname nach Namensregel, nahtlose Kacheln und Kachelgruppen 2 × 2, Nachbarkanten im Dach-Kachelsatz,
 * Außenrand in Konturfarbe, Ankerpunkt mit exaktem Begrenzungsrahmen, bei Porträts Farbobergrenze und
 * isolierte Einzelpixel. Zusätzlich: Palettendatei vollständig (45 Farben, keine Reserve belegt).
 * Exit-Code 1 bei einem Fehler, 2 bei fehlendem ImageMagick.
 */
import { existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Img } from './lib/image.mjs';
import { PALETTE, RGB_TO_ID, SHADOW_ALPHA } from './lib/palette.mjs';
import { MANIFEST } from './manifest.mjs';
import { ROOT } from './lib/pfade.mjs';

const NAME = /^(zh|shared)_[a-z0-9]+(-[a-z0-9]+)*_[a-z0-9]+(-[a-z0-9]+)*_[a-z0-9]+(-[a-z0-9]+)*$/;
const ergebnisse = [];

/**
 * Nahtprüfung: Jeder Farbübergang über die Kachelnaht (letzte → erste Spalte bzw. Zeile) muss auch im Inneren der
 * Kachel in derselben Achse vorkommen. So entstehen beim Kacheln keine neuen Kanten; planmäßige Fugen am Rand
 * (Platten, Pflaster) sind zulässig, weil dieselben Übergänge auch innen auftreten. Gleiche Farben gelten nie als Kante.
 */
/** Übergänge über die gemeinsame Kante zweier Zellen A (links bzw. oben) und B, die in keiner der beiden innen vorkommen. */
function nachbarNaht(A, B, achse) {
  const key = (a, b) => {
    const ka = a.slice(0, 3).join(','), kb = b.slice(0, 3).join(',');
    return ka === kb ? 'gleich' : `${ka}>${kb}`;
  };
  const innen = new Set(['gleich']);
  for (const I of [A, B]) for (let y = 0; y < I.h; y++) for (let x = 0; x < I.w; x++) {
    if (achse === 'x' && x < I.w - 1) innen.add(key(I.rgba(x, y), I.rgba(x + 1, y)));
    if (achse === 'y' && y < I.h - 1) innen.add(key(I.rgba(x, y), I.rgba(x, y + 1)));
  }
  let neu = 0;
  for (let t = 0; t < (achse === 'x' ? A.h : A.w); t++) {
    const k = achse === 'x' ? key(A.rgba(A.w - 1, t), B.rgba(0, t)) : key(A.rgba(t, A.h - 1), B.rgba(t, 0));
    if (!innen.has(k)) neu++;
  }
  return neu;
}

function zelle(img, i, j, t) {
  const z = new Img(t, t);
  for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) z.d.set(img.rgba(i * t + x, j * t + y), (y * t + x) * 4);
  return z;
}

function naht(img, achse) {
  const key = (a, b) => {
    const ka = a.slice(0, 3).join(','), kb = b.slice(0, 3).join(',');
    return ka === kb ? 'gleich' : `${ka}>${kb}`;
  };
  const innen = new Set(['gleich']), rand = [];
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const [nx, ny] = achse === 'x' ? [(x + 1) % img.w, y] : [x, (y + 1) % img.h];
    const k = key(img.rgba(x, y), img.rgba(nx, ny));
    if (achse === 'x' ? x === img.w - 1 : y === img.h - 1) rand.push(k); else innen.add(k);
  }
  const neu = rand.filter((k) => !innen.has(k)).length;
  return { neu, n: rand.length };
}

for (const m of MANIFEST) {
  const fehler = [], hinweise = [];
  const pfad = join(ROOT, m.pfad);
  if (!existsSync(pfad)) { ergebnisse.push({ m, fehler: ['Datei fehlt'], hinweise, farben: 0 }); continue; }
  const img = Img.read(pfad);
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
      let opak = 0;
      for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) if (img.alpha(i * t + x, j * t + y) === 255) opak++;
      const soll = leer.has(`${i},${j}`) ? 0 : t * t;
      if (opak !== soll) fehler.push(`Zelle (${i}, ${j}): ${opak} deckende Pixel statt ${soll}`);
    }
    if (img.w % t || img.h % t) fehler.push('Kachelsatz nicht auf dem 16-px-Raster');
    if (m.kachelsatz.nachbarn) {
      const bekannt = m.kachelsatz.bekannt || {};
      const gemessen = {};
      for (const [[ai, aj], [bi, bj], achse] of m.kachelsatz.nachbarn) {
        const neu = nachbarNaht(zelle(img, ai, aj, t), zelle(img, bi, bj, t), achse);
        if (neu) gemessen[`${ai},${aj}>${bi},${bj}:${achse}`] = neu;
      }
      const schluessel = new Set([...Object.keys(gemessen), ...Object.keys(bekannt)]);
      const abw = [...schluessel].filter((k) => (gemessen[k] || 0) !== (bekannt[k] || 0));
      if (abw.length) fehler.push(`Nachbarkanten: ${abw.map((k) => `${k} ${gemessen[k] || 0} statt ${bekannt[k] || 0}`).join(', ')}`);
      const summe = Object.values(gemessen).reduce((a, b) => a + b, 0);
      hinweise.push(`${m.kachelsatz.nachbarn.length} Nachbarkanten geprüft; ${summe} Übergänge nur an Kanten${summe ? ' (bekannte, eingefrorene Abweichung des freigegebenen Assets)' : ''}`);
    }
  }
  if (m.art === 'kachel' || m.art === 'deckend') {
    if (transparent || schatten) fehler.push(`${transparent + schatten} nicht deckende Pixel in deckendem Asset`);
  }
  if (m.art === 'schatten' && farben.size) fehler.push('Schattenasset enthält deckende Pixel');
  if (m.maxFarben && farben.size > m.maxFarben) fehler.push(`${farben.size} Farben, höchstens ${m.maxFarben} zulässig`);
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
  if (m.art === 'kachel' && m.naht) for (const achse of m.naht) {
    const { neu, n } = naht(img, achse);
    (neu === 0 ? hinweise : fehler).push(`Naht ${achse}: ${neu} von ${n} Übergängen nur an der Naht${neu === 0 ? ' – nahtlos' : ' – sichtbare Naht'}`);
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
  ergebnisse.push({ m, fehler, hinweise, farben: farben.size, schatten });
}

// Kachelgruppen: v1–v4 im Verbund 2 × 2 (32 × 32) nahtlos auf dem Torus; Gruppenergebnis an v1 vermerken
for (const name of [...new Set(MANIFEST.filter((m) => m.gruppe).map((m) => m.gruppe))]) {
  const teile = MANIFEST.filter((m) => m.gruppe === name);
  const e1 = ergebnisse.find((e) => e.m === teile[0]);
  if (teile.length !== 4 || teile.some((m) => !existsSync(join(ROOT, m.pfad)))) { e1.fehler.push(`Kachelgruppe ${name} unvollständig`); continue; }
  const g = new Img(32, 32);
  teile.forEach((m, i) => g.blit(Img.read(join(ROOT, m.pfad)), (i % 2) * 16, Math.floor(i / 2) * 16));
  for (const achse of ['x', 'y']) {
    const { neu, n } = naht(g, achse);
    (neu === 0 ? e1.hinweise : e1.fehler).push(`Gruppe 2 × 2, Naht ${achse}: ${neu} von ${n} Übergängen nur an der Naht${neu === 0 ? ' – nahtlos' : ' – sichtbare Naht'}`);
  }
}

// Palettendatei
const palFehler = [];
const palPfad = join(ROOT, 'art/palette/zahlenheim.png');
if (!existsSync(palPfad)) palFehler.push('Palettendatei fehlt');
else {
  const p = Img.read(palPfad);
  if (p.w !== 45 || p.h !== 1) palFehler.push(`Palettendatei ${p.w} × ${p.h} statt 45 × 1`);
  const ids = new Set();
  for (let x = 0; x < p.w; x++) { const [r, g, b] = p.rgba(x, 0); ids.add(RGB_TO_ID.get([r, g, b].join(','))); }
  if (ids.size !== PALETTE.length || ids.has(undefined)) palFehler.push('Palettendatei weicht von Palette v2 ab');
}

const alle = ergebnisse.flatMap((e) => e.fehler).length + palFehler.length;
const zeilen = [
  '# Prüfbericht GRAFIK-04.1 bis 04.1.4 (automatisch erzeugt)',
  '',
  'Erzeugt mit `node scripts/assets/pruefen.mjs --bericht …`. Prüfliste Punkte 1–5 (Palette, Maße, Alpha, Dateiname, nahtlose Kacheln und Kachelgruppen 2 × 2) sowie Nachbarkanten des Dach-Kachelsatzes, Konturrand, Ankerpunkt mit Begrenzungsrahmen und – bei Porträts – Farbobergrenze und isolierte Einzelpixel. Die Sichtprüfung (Punkte 6–11) ist nicht Teil dieses Berichts.',
  '',
  `**Ergebnis:** ${alle === 0 ? 'bestanden' : `${alle} Fehler`} · ${ergebnisse.length} Assets · Palettendatei ${palFehler.length ? palFehler.join('; ') : 'in Ordnung (45 Farben, Reserve unbelegt)'}`,
  '',
  '| ID | Bezug | Datei | Maß | Farben | Schattenpixel | Ergebnis | Hinweise |',
  '|---|---|---|---|---|---|---|---|',
  ...ergebnisse.map(({ m, fehler, hinweise, farben, schatten }) =>
    `| ${m.id} | ${m.ref} | \`${m.pfad}\` | ${m.w} × ${m.h} | ${farben} | ${schatten ?? 0} | ${fehler.length ? `**Fehler:** ${fehler.join('; ')}` : 'bestanden'} | ${hinweise.join('; ') || '–'} |`),
  '',
];
const i = process.argv.indexOf('--bericht');
if (i > 0) writeFileSync(resolve(process.cwd(), process.argv[i + 1]), zeilen.join('\n'));
console.log(zeilen.join('\n'));
process.exit(alle === 0 ? 0 : 1);
