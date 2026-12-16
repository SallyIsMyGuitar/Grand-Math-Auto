/**
 * GRAFIK-04.2, F-01 bis F-03: Figuren in Draufsicht (Rahmen 16 × 24, Anker (8, 12) = Weltposition).
 *
 * Grundlage ist das freigegebene Körperraster Blick Süden (R-06/R-07, grafik-04-1/figur.mjs). Die übrigen Richtungen
 * entstehen auf Ebene der Rollenraster:
 *   s  Originalraster (Laufbilder durch versetzte Füße),
 *   n  senkrecht um den Anker gespiegelt, Gesicht und Kragen werden Haar bzw. Rücken,
 *   o  um den Anker transponiert (Kopf zeigt nach Osten),
 *   w  o waagrecht um den Anker gespiegelt,
 *   Diagonalen (nur Vergleichsbogen T-L4/8): Drehung um 45° mit Mehrfachabtastung (Mehrheitswert) um den Anker.
 * Nach jeder Umformung wird das Licht neu verteilt (Licht von Nordwesten: Kante zu Nord/West hell, zu Süd/Ost dunkel),
 * sodass alle Richtungen dieselbe Lichtrichtung haben. Schlagschatten 2 px nach Südosten (N0, 35 %), Beschnitt am
 * Figurenrahmen zulässig (GRAFIK-N03).
 */
import { fromRows, dropShadow } from '../lib/image.mjs';
import { KOERPER_SUED, patch } from '../grafik-04-1/figur.mjs';

const W = 16, H = 24, AX = 8, AY = 12;
const leer = () => Array.from({ length: H }, () => Array(W).fill('.'));
const zuZeilen = (g) => g.map((r) => r.join(''));
const zuGitter = (rows) => rows.map((r) => [...r.padEnd(W, '.')]);

/**
 * Laufbilder Blick Süden: Fußstellung und Armschwung je Bild (0 Westfuß vor und Osthand vor, 1 neutral, 2 Ostfuß vor
 * und Westhand vor, 3 neutral). Der vordere Fuß reicht zwei Zeilen weiter nach vorn, der hintere verschwindet unter
 * dem Körper.
 */
const FUESSE = {
  0: [[18, '.....KnnKKKK....'], [19, '.....KnnK.......'], [20, '.....KnnK.......'], [21, '......KK........']],
  2: [[18, '.....KKKKnnK....'], [19, '........KnnK....'], [20, '........KnnK....'], [21, '.........KK.....']],
};
const ARME = {
  0: [[2, 15, 's'], [2, 16, 'K'], [13, 16, 'r'], [13, 17, 's'], [13, 18, 'K']],
  2: [[13, 15, 's'], [13, 16, 'K'], [2, 16, 'o'], [2, 17, 's'], [2, 18, 'K'], [1, 17, 'K']],
};
function fuesse(rows, bild) {
  const g = zuGitter(rows);
  const f = FUESSE[bild];
  if (!f) return g;
  for (const [y, z] of f) g[y] = [...z];
  for (const [x, y, c] of ARME[bild]) g[y][x] = c;
  return g;
}

/** Idle-Bild 1 (Spielfigur): Hände eine Zeile höher (ruhiges Atmen, 2 Bilder/s). */
function idle1(g) {
  const o = g.map((r) => [...r]);
  for (const x of [2, 13]) if (o[16][x] === 's') { o[15][x] = 's'; o[16][x] = 'K'; }
  return o;
}

const KLASSEN = { o: 'J', R: 'J', r: 'J', e: 'H', h: 'H', d: 'H' };
const SCHATTIERT = { J: ['o', 'R', 'r'], H: ['e', 'h', 'd'] };
/** Licht neu verteilen (nur Jacke und Haar; Haut, Kontur und Kennzeichen bleiben). */
function neuBeleuchten(g) {
  const k = (x, y) => (y >= 0 && y < H && x >= 0 && x < W ? KLASSEN[g[y][x]] : undefined);
  return g.map((r, y) => r.map((c, x) => {
    const kl = KLASSEN[c];
    if (!kl) return c;
    const [hi, base, lo] = SCHATTIERT[kl];
    const nw = k(x - 1, y) !== kl || k(x, y - 1) !== kl, se = k(x + 1, y) !== kl || k(x, y + 1) !== kl;
    return nw && !se ? hi : se && !nw ? lo : base;
  }));
}

function spiegelY(g) { const o = leer(); for (let y = 1; y < H; y++) o[y] = [...g[2 * AY - y]]; return o; }
function spiegelX(g) { const o = leer(); for (let y = 0; y < H; y++) for (let x = 1; x < W; x++) o[y][x] = g[y][2 * AX - x]; return o; }
/**
 * Transposition um den Anker mit 2 px Versatz nach Westen: Der Körper liegt danach mittig um den Anker (Raster Blick
 * Süden reicht von Zeile 7 bis 21), und der vordere Fuß bleibt beim Laufen innerhalb des Rahmens.
 */
const T_VERSATZ = 2;
function transponiere(g) {
  const o = leer();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const sx = AX + (y - AY), sy = AY + (x + T_VERSATZ - AX);
    if (sx >= 0 && sx < W && sy >= 0 && sy < H) o[y][x] = g[sy][sx];
  }
  return o;
}
/** Drehung um phi (Bogenmaß, im Uhrzeigersinn auf dem Bildschirm) um den Ankerpixel, 4 × 4 Abtastpunkte, Mehrheitswert. */
function drehe(g, phi) {
  const o = leer(), c = Math.cos(-phi), s = Math.sin(-phi);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = new Map();
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const dx = x + (i + 0.5) / 4 - (AX + 0.5), dy = y + (j + 0.5) / 4 - (AY + 0.5);
      const sx = Math.floor(AX + 0.5 + dx * c - dy * s), sy = Math.floor(AY + 0.5 + dx * s + dy * c);
      const ch = sx >= 0 && sx < W && sy >= 0 && sy < H ? g[sy][sx] : '.';
      n.set(ch, (n.get(ch) || 0) + 1);
    }
    const leerAnteil = n.get('.') || 0;
    n.delete('.');
    if (leerAnteil >= 9 || n.size === 0) continue;
    // Kontur bevorzugt, damit die Außenlinie geschlossen bleibt
    const best = [...n.entries()].sort((a, b) => (b[1] + (b[0] === 'K' ? 2 : 0)) - (a[1] + (a[0] === 'K' ? 2 : 0)) || (a[0] < b[0] ? -1 : 1))[0][0];
    o[y][x] = best;
  }
  // Außenkontur schließen: Pixel ohne Kontur an der Außenkante werden Kontur
  return o.map((r, y) => r.map((ch, x) => {
    if (ch === '.' || ch === 'K') return ch;
    const aussen = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (o[y + dy]?.[x + dx] ?? '.') === '.');
    return aussen ? 'K' : ch;
  }));
}

/** Rückansicht: Gesicht → Haar, Kragen/Krawatte → Rücken (Jacke). */
function rueckseite(g, ersetzung) {
  return g.map((r) => r.map((c) => ersetzung[c] ?? c));
}

/** Rollenraster einer Figur für Richtung und Bild (zustand 'lauf' oder 'idle'). */
export function raster(basis, richtung, zustand, bild, opt = {}) {
  let g = zustand === 'lauf' ? fuesse(basis, bild) : zuGitter(basis);
  if (zustand === 'idle' && opt.idle) g = opt.idle(g, bild);
  const rueck = opt.rueck || { s: 'h', S: 'd', w: 'R', n: 'R' };
  const DIAG = { so: ['s', -Math.PI / 4], sw: ['s', Math.PI / 4], no: ['n', Math.PI / 4], nw: ['n', -Math.PI / 4] };
  if (richtung === 's') return g;
  if (richtung === 'n') return neuBeleuchten(rueckseite(spiegelY(g), rueck));
  if (richtung === 'o') return neuBeleuchten(transponiere(g));
  if (richtung === 'w') return neuBeleuchten(spiegelX(transponiere(g)));
  const [quelle, phi] = DIAG[richtung];
  const q = quelle === 'n' ? rueckseite(spiegelY(g), rueck) : g;
  return neuBeleuchten(drehe(q, phi));
}

/** Farben der Spielfigur (wie R-06). */
export const SPIELER = { K: 'N0', o: 'R4', R: 'A2', r: 'R2', e: 'E3', h: 'E2', d: 'E1', s: 'H3', S: 'H2', w: 'N7', n: 'N1' };

/** F-01 Spielfigur: Bild zu Richtung, Zustand und Nummer (mit Schlagschatten). */
export function spieler(richtung, zustand, bild) {
  const basis = zustand === 'idle' && bild === 1 ? zuZeilen(idle1(zuGitter(KOERPER_SUED))) : KOERPER_SUED;
  return dropShadow(fromRows(zuZeilen(raster(basis, richtung, zustand === 'idle' ? 'idle' : 'lauf', bild)), SPIELER), 2, 2);
}

/** Raster Herr Winkel (identisch zu R-07, grafik-04-1/figur.mjs). */
const WINKEL_PATCH = [
  [6, 8, 'd'], [6, 9, 'd'], [6, 10, 'd'], [6, 11, 'd'],
  [6, 12, 'K'], [7, 12, 'x'], [8, 12, 'x'], [9, 12, 'K'],
  [7, 16, 'n'], [8, 16, 'n'],
  [11, 17, 'K'], [12, 17, 'K'], [14, 17, 'K'], [15, 17, 'K'],
  [11, 18, 'K'], [12, 18, 'x'], [13, 18, 'x'], [14, 18, 'x'], [15, 18, 'K'],
  [11, 19, 'K'], [12, 19, 'x'], [13, 19, 'y'], [14, 19, 'K'],
  [11, 20, 'K'], [12, 20, 'y'], [13, 20, 'K'],
  [11, 21, 'K'], [12, 21, 'K'],
];
export const WINKEL = { K: 'N0', o: 'A7', R: 'A5', r: 'B1', e: 'N6', h: 'N5', d: 'N4', s: 'H4', S: 'H3', w: 'N8', n: 'N1', x: 'W4', y: 'W3' };

/**
 * Idle-Bilder der Lehrkräfte (4 Bilder, Reihenfolge deterministisch aus den Simulationsschritten wie ZH-22):
 * 0 Grundhaltung, 1 Kennzeichen eine Zeile angehoben, 2 Grundhaltung, 3 freie Hand (Westen) angehoben.
 */
function lehrkraftIdle(rows, bild, kennzeichen) {
  const g = zuGitter(rows);
  if (bild === 1) {
    // Kennzeichenpixel (Zeilen 17–21, Spalten 11–15) um eine Zeile anheben; frei werdende Zeile transparent
    const o = g.map((r) => [...r]);
    for (let y = 16; y <= 21; y++) for (let x = 11; x <= 15; x++) {
      if (kennzeichen.has(g[y][x]) || (y >= 17 && g[y][x] === 'K')) o[y][x] = y === 17 ? g[y][x] : '.';
    }
    for (let y = 17; y <= 21; y++) for (let x = 11; x <= 15; x++) {
      if (kennzeichen.has(g[y][x]) || g[y][x] === 'K') o[y - 1][x] = g[y][x];
    }
    // Körperkontur rechts erhalten und Außenkontur schließen (freigelegte Pixel an Transparenz werden Kontur)
    o[16][14] = g[16][14]; o[16][13] = g[16][13];
    return o.map((r, y) => r.map((c, x) => (c !== '.' && c !== 'K' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (o[y + dy]?.[x + dx] ?? '.') === '.') ? 'K' : c)));
  }
  if (bild === 3) {
    const o = g.map((r) => [...r]);
    if (o[16][2] === 's') { o[15][2] = 's'; o[16][2] = 'K'; }
    return o;
  }
  return g;
}

/** F-02 Herr Winkel, Idle 0–3 (Blick Süden); Bild 0 entspricht R-07. */
export function winkel(bild) {
  const rows = patch(KOERPER_SUED, WINKEL_PATCH);
  return dropShadow(fromRows(zuZeilen(lehrkraftIdle(rows, bild, new Set(['x', 'y']))), WINKEL), 2, 2);
}

/**
 * F-03 Frau Bruchmann: terrakottafarbene Jacke (A6/R5/E2, Katalogfarbe Terrakotta, deutlich von der roten Jacke der
 * Spielfigur unterscheidbar), weiße Schürze, dunkelbraunes hochgestecktes Haar (Dutt), Kennzeichen Pizzastück
 * (ZD-20) in der rechten Hand: Teig E4, Rand E3, Käse A1, Salami A2, Spitze nach Süden.
 */
const BRUCHMANN_PATCH = [
  // Dutt am Hinterkopf (Nordrand) und Haar
  [7, 6, 'K'], [8, 6, 'K'], [7, 7, 'e'], [8, 7, 'h'],
  // Schürze über der Jacke
  [6, 15, 'w'], [9, 15, 'w'], [6, 16, 'w'], [7, 16, 'w'], [8, 16, 'w'], [9, 16, 'w'], [7, 17, 'w'], [8, 17, 'w'],
  // Pizzastück (Rand oben, Spitze unten)
  [11, 16, 'K'], [12, 16, 'K'], [13, 16, 'K'], [14, 16, 'K'], [15, 16, 'K'],
  [11, 17, 'K'], [12, 17, 'c'], [13, 17, 'c'], [14, 17, 'c'], [15, 17, 'K'],
  [11, 18, 'K'], [12, 18, 'x'], [13, 18, 'z'], [14, 18, 'x'], [15, 18, 'K'],
  [12, 19, 'K'], [13, 19, 'x'], [14, 19, 'K'],
  [12, 20, 'K'], [13, 20, 'K'],
];
export const BRUCHMANN = { K: 'N0', o: 'R5', R: 'A6', r: 'E2', e: 'E2', h: 'E1', d: 'H1', s: 'H4', S: 'H3', w: 'N8', n: 'N1', x: 'A1', z: 'A2', c: 'E3' };
export function bruchmann(bild) {
  const rows = patch(KOERPER_SUED, BRUCHMANN_PATCH);
  return dropShadow(fromRows(zuZeilen(lehrkraftIdle(rows, bild, new Set(['x', 'z', 'c']))), BRUCHMANN), 2, 2);
}

/**
 * O-3 (Optik Zahlenheim): Weltfiguren der übrigen sechs Lehrkräfte nach demselben Körperraster und denselben
 * Idle-Regeln wie F-02/F-03. Jackenfarbe nach der Katalogfarbe (src/characters/teachers.ts), auf Palette v2 abgebildet;
 * Kennzeichen (ZD-20, Katalog `accessory`) in der rechten Hand (Spalten 11–15, Zeilen 16–21). Nicht freigegeben.
 */
const RAHMEN_K = (zeilen) => zeilen.flatMap((z, i) => [...z].map((c, j) => [11 + j, 16 + i, c]).filter(([, , c]) => c !== '.'));
export const WEITERE_LEHRKRAEFTE = {
  // Herr Ziffer: blaue Jacke (Katalog 0x4f7fb8), kurzes schwarzes Haar, Kennzeichen Tafel mit Zählstrichen
  'herr-ziffer': {
    farben: { K: 'N0', o: 'B3', R: 'A4', r: 'W1', e: 'N2', h: 'N1', d: 'N0', s: 'H4', S: 'H3', w: 'N8', n: 'N1', x: 'G2', y: 'N8' },
    patch: RAHMEN_K(['KKKKK', 'KyxyK', 'KyyyK', 'KyxyK', 'KKKKK']),
    kennzeichen: ['x', 'y'],
  },
  // Herr Komma: grüne Jacke (0x5e9e6e), graues Haar, Kennzeichen Preisschild
  'herr-komma': {
    farben: { K: 'N0', o: 'G4', R: 'G3', r: 'G2', e: 'N6', h: 'N5', d: 'N4', s: 'H4', S: 'H3', w: 'N8', n: 'B1', x: 'N8', z: 'A2' },
    patch: RAHMEN_K(['.KKKK', 'KxxzK', 'KxxxK', '.KxxK', '..KK.']),
    kennzeichen: ['x', 'z'],
  },
  // Frau Maß: ockerfarbene Jacke (0xd49a3a), rotbraunes Haar mit Zopf, Kennzeichen Maßband
  'frau-mass': {
    farben: { K: 'N0', o: 'E4', R: 'E3', r: 'E2', e: 'H2', h: 'H1', d: 'R1', s: 'H4', S: 'H3', w: 'N8', n: 'N1', x: 'A1', z: 'N1' },
    patch: [[7, 6, 'K'], [8, 6, 'K'], [7, 7, 'h'], [8, 7, 'd'], [7, 5, 'K'], [8, 5, 'K'], ...RAHMEN_K(['.KKK.', 'KxxxK', 'KxzxK', 'KxxxK', '.KKK.'])],
    kennzeichen: ['x', 'z'],
  },
  // Frau Kubik: blaugraue Jacke (0x6c7a89), blondes Haar mit Dutt, Kennzeichen Kiste
  'frau-kubik': {
    farben: { K: 'N0', o: 'B3', R: 'B2', r: 'B1', e: 'E4', h: 'E3', d: 'E2', s: 'H4', S: 'H3', w: 'N8', n: 'N1', x: 'E4', y: 'E3', z: 'E2' },
    patch: [[7, 6, 'K'], [8, 6, 'K'], [7, 7, 'e'], [8, 7, 'h'], ...RAHMEN_K(['KKKKK', 'KxxxK', 'KyyyK', 'KyyzK', 'KKKKK'])],
    kennzeichen: ['x', 'y', 'z'],
  },
  // Herr Unbekannt: dunkelblaue Jacke (0x3f4a73), dunkles Haar, Kennzeichen Karte mit Fragezeichen
  'herr-unbekannt': {
    farben: { K: 'N0', o: 'B2', R: 'B1', r: 'N1', e: 'N3', h: 'N2', d: 'N1', s: 'H3', S: 'H2', w: 'N8', n: 'N1', x: 'N8', y: 'A4' },
    patch: RAHMEN_K(['KKKKK', 'KyyxK', 'KxxyK', 'KxyxK', 'KxxxK', 'KKKKK']),
    kennzeichen: ['x', 'y'],
  },
  // Frau Zufall: rosa Jacke (0xb8567c), lockiges blondes Haar, Kennzeichen Würfel
  'frau-zufall': {
    farben: { K: 'N0', o: 'H4', R: 'A7', r: 'R2', e: 'E4', h: 'E3', d: 'E2', s: 'H3', S: 'H2', w: 'N8', n: 'N1', x: 'N8', y: 'N0' },
    patch: [[4, 9, 'K'], [11, 9, 'K'], [5, 9, 'h'], [10, 9, 'd'], ...RAHMEN_K(['KKKKK', 'KyxxK', 'KxyxK', 'KxxyK', 'KKKKK'])],
    kennzeichen: ['x', 'y'],
  },
};
export const WEITERE_IDS = Object.keys(WEITERE_LEHRKRAEFTE);
/** Idle-Bild 0–3 einer der weiteren Lehrkräfte (Blick Süden). */
export function weitereLehrkraft(id, bild) {
  const lk = WEITERE_LEHRKRAEFTE[id];
  if (!lk) throw new Error(`Unbekannte Lehrkraft ${id}`);
  const rows = patch(KOERPER_SUED, lk.patch);
  return dropShadow(fromRows(zuZeilen(lehrkraftIdle(rows, bild, new Set(lk.kennzeichen))), lk.farben), 2, 2);
}

export const RICHTUNGEN_4 = ['n', 'o', 's', 'w'];
export const RICHTUNGEN_8 = ['n', 'no', 'o', 'so', 's', 'sw', 'w', 'nw'];
