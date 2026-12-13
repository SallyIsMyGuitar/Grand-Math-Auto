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
import { existsSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
import { Img } from './lib/image.mjs';
import { PALETTE, RGB_TO_ID, SHADOW_ALPHA } from './lib/palette.mjs';
import { MANIFEST } from './manifest.mjs';
import { ROOT, fehlerAbfangen } from './lib/pfade.mjs';

fehlerAbfangen();
// Prüfwurzel: Repository oder ein Zielordner der Erzeugung (--ziel, z. B. aus regression.mjs)
const zi = process.argv.indexOf('--ziel');
const BASIS = zi > 0 ? resolve(process.cwd(), process.argv[zi + 1]) : ROOT;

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

const farbKey = (a, b) => {
  const ka = a.slice(0, 3).join(','), kb = b.slice(0, 3).join(',');
  return ka === kb ? 'gleich' : `${ka}>${kb}`;
};

/** Gruppennaht: Übergänge nur aus dem Inneren der t × t-Einzelkacheln; Grenzen innen/außen getrennt gezählt. */
function gruppenNaht(g, t) {
  const innen = { x: new Set(['gleich']), y: new Set(['gleich']) };
  const grenzen = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if ((x + 1) % t) innen.x.add(farbKey(g.rgba(x, y), g.rgba(x + 1, y)));
    if ((y + 1) % t) innen.y.add(farbKey(g.rgba(x, y), g.rgba(x, y + 1)));
  }
  const zaehl = { 'innen-x': [0, 0], 'außen-x': [0, 0], 'innen-y': [0, 0], 'außen-y': [0, 0] };
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if ((x + 1) % t === 0) {
      const z = zaehl[x === g.w - 1 ? 'außen-x' : 'innen-x'];
      z[1]++; if (!innen.x.has(farbKey(g.rgba(x, y), g.rgba((x + 1) % g.w, y)))) z[0]++;
    }
    if ((y + 1) % t === 0) {
      const z = zaehl[y === g.h - 1 ? 'außen-y' : 'innen-y'];
      z[1]++; if (!innen.y.has(farbKey(g.rgba(x, y), g.rgba(x, (y + 1) % g.h)))) z[0]++;
    }
  }
  for (const [k, [neu, n]] of Object.entries(zaehl)) { const [art, achse] = k.split('-'); grenzen.push([art, achse, neu, n]); }
  return grenzen;
}

/**
 * Randlinien-Prüfung (Ergänzung zur Übergangsprüfung, GRAFIK-R02): Eine Linie aus einer Farbe, die im Kachelinneren
 * vorkommt (z. B. N3 im Asphalt), erzeugt keine neuen Übergänge und fällt der Mengenprüfung nicht auf. Daher:
 * Die längste einfarbige Strecke entlang jeder Rand-Spalte bzw. -Zeile einer Kachel darf nicht länger sein als die
 * längste Strecke derselben Farbe in einer inneren Spalte bzw. Zeile (und höchstens 8 px, falls innen nicht vorhanden).
 */
function randLinien(g, t, achsen) {
  const befunde = [];
  const lauf = (pix) => { // längste Strecke je Farbe
    const m = new Map(); let c = null, n = 0;
    for (const p of pix) { if (p === c) n++; else { c = p; n = 1; } m.set(c, Math.max(m.get(c) || 0, n)); }
    return m;
  };
  for (const achse of achsen) {
    const innen = new Map(), rand = [];
    for (let ky = 0; ky < g.h / t; ky++) for (let kx = 0; kx < g.w / t; kx++) for (let k = 0; k < t; k++) {
      const pix = [];
      for (let s = 0; s < t; s++) {
        const [x, y] = achse === 'x' ? [kx * t + k, ky * t + s] : [kx * t + s, ky * t + k];
        pix.push(g.rgba(x, y).slice(0, 3).join(','));
      }
      const m = lauf(pix);
      if (k === 0 || k === t - 1) rand.push([kx, ky, k, m]);
      else for (const [c, n] of m) innen.set(c, Math.max(innen.get(c) || 0, n));
    }
    for (const [kx, ky, k, m] of rand) for (const [c, n] of m) {
      const grenze = innen.has(c) ? innen.get(c) : 8;
      if (n > grenze && n >= 8) befunde.push(`Randlinie ${achse === 'x' ? 'Spalte' : 'Zeile'} ${k} in Kachel (${kx}, ${ky}): ${n} px Farbe ${RGB_TO_ID.get(c) || c} (innen höchstens ${grenze})`);
    }
  }
  return [...new Set(befunde)];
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
  // Schattengeometrie je Assettyp (GRAFIK-R03): Soll-Maske berechnen und exakt vergleichen
  const istSchatten = (x, y) => img.alpha(x, y) === SHADOW_ALPHA;
  const deckendXY = (x, y) => x >= 0 && y >= 0 && x < img.w && y < img.h && img.alpha(x, y) === 255;
  let sollMaske = null;
  if (m.schattenVersatz) {
    // Schlagschatten als versetzte Silhouette (GR-32): Schatten genau dort, wo die um (dx, dy) verschobene Figur liegt, die Figur selbst aber nicht
    const [dx, dy] = m.schattenVersatz;
    sollMaske = (x, y) => !deckendXY(x, y) && deckendXY(x - dx, y - dy);
  } else if (m.schattenGebaeude) {
    // Gebäudeschatten: Grundriss w × h um v nach Südosten versetzt, ohne den Grundriss selbst
    const [w, h, v] = m.schattenGebaeude;
    sollMaske = (x, y) => x >= v && y >= v && x < w + v && y < h + v && (x >= w || y >= h);
  } else if (schatten && m.art !== 'kachel' && m.art !== 'deckend') {
    fehler.push(`${schatten} Schattenpixel ohne Schattenregel im Manifest`);
  }
  if (sollMaske) {
    let zuviel = 0, fehlt = 0, soll = 0;
    for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
      const s = sollMaske(x, y), i = istSchatten(x, y);
      if (s) soll++;
      if (i && !s) zuviel++;
      if (s && !i) fehlt++;
    }
    if (zuviel || fehlt) fehler.push(`Schattengeometrie: ${zuviel} Schattenpixel außerhalb, ${fehlt} fehlende Schattenpixel (Soll ${soll})`);
    else hinweise.push(`Schattengeometrie exakt (${soll} Pixel)`);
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
  ergebnisse.push({ m, fehler, hinweise, farben: farben.size, schatten });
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

// Palettendatei
const palFehler = [];
const palPfad = join(BASIS, 'art/palette/zahlenheim.png');
if (!existsSync(palPfad)) palFehler.push('Palettendatei fehlt');
else {
  const p = Img.read(palPfad);
  if (p.w !== 45 || p.h !== 1) palFehler.push(`Palettendatei ${p.w} × ${p.h} statt 45 × 1`);
  const ids = new Set();
  for (let x = 0; x < p.w; x++) { const [r, g, b] = p.rgba(x, 0); ids.add(RGB_TO_ID.get([r, g, b].join(','))); }
  if (ids.size !== PALETTE.length || ids.has(undefined)) palFehler.push('Palettendatei weicht von Palette v2 ab');
}

const alle = ergebnisse.flatMap((e) => e.fehler).length + palFehler.length + bestandFehler.length;
const zeilen = [
  '# Prüfbericht GRAFIK-04.1 bis 04.1.4 (automatisch erzeugt)',
  '',
  'Erzeugt mit `node scripts/assets/pruefen.mjs --bericht …`. Prüfliste Punkte 1–5 (Palette, Maße, Alpha, Dateiname, nahtlose Kacheln und Kachelgruppen 2 × 2) sowie Nachbarkanten des Dach-Kachelsatzes, Konturrand, Ankerpunkt mit Begrenzungsrahmen und – bei Porträts – Farbobergrenze und isolierte Einzelpixel. Die Sichtprüfung (Punkte 6–11) ist nicht Teil dieses Berichts.',
  '',
  `**Ergebnis:** ${alle === 0 ? 'bestanden' : `${alle} Fehler`} · ${ergebnisse.length} Assets · Palettendatei ${palFehler.length ? palFehler.join('; ') : 'in Ordnung (45 Farben, Reserve unbelegt)'} · Bestand art/src/ ${bestandFehler.length ? `**Fehler:** ${bestandFehler.join('; ')}` : 'deckungsgleich mit dem Manifest'}`,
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
