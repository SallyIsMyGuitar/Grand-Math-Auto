/**
 * GRAFIK-04.1, R-01: Ziegel-Satteldach mit First in Nord-Süd-Richtung (ridge 'v', wie die Bäckerei laut Karte),
 * Schornstein und Gebäudeschatten.
 *
 * Kachelsatz 16 × 16: Spalten Traufe West | Fläche West | First | Fläche Ost | Traufe Ost, Zeilen Ortgang Nord |
 * Mitte | Ortgang Süd (15 Kacheln). Ein Dach beliebiger Breite (ungerade Kachelzahl, First in der Mittelspalte) und
 * Höhe entsteht durch Wiederholen der Flächen- und Mittelkacheln. Licht von Nordwesten: Westseite hell (R5/R4/R3,
 * Fuge R2), Ostseite im Schatten (R4/R3/R2, Fuge R1); Kontur R1; First als helle Kante R5.
 */
import { Img } from '../lib/image.mjs';
import { darker } from '../lib/palette.mjs';

const T = 16;
export const COLS = ['traufe-w', 'flaeche-w', 'first', 'flaeche-o', 'traufe-o'];
export const ROWS = ['ortgang-n', 'mitte', 'ortgang-s'];

/** Feste Pseudozufallszahl 0…1 je ganzzahliger Position (für verwitterte Einzelziegel). */
function hash(a, b) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Ziegelmuster einer Dachseite an globaler Position (x, y). Reihen (4 px) laufen parallel zur Traufe, Ziegel sind
 * 4 px lang und je Reihe um 2 px versetzt; das untere (traufseitige) Ziegelende ist gerundet. Einzelne Ziegel sind
 * etwas dunkler oder heller (Verwitterung, Periode 32 px, damit sich die Flächenkacheln nicht sichtbar wiederholen).
 */
function ziegel(x, y, side) {
  const course = Math.floor(x / 4), cx = x % 4, yy = y + 2 * (course % 2), ry = yy % 4;
  const tile = hash(mod32(course, 8), mod32(Math.floor(yy / 4), 8));
  const tone = tile < 0.1 ? -1 : 0;
  // Stufen je Seite: [Fuge, Schatten, Fläche, Licht]
  const st = side === 'w' ? ['R2', 'R3', 'R4', 'R5'] : ['R1', 'R2', 'R3', 'R4'];
  const at = (i) => st[Math.max(1, Math.min(3, i + tone))];
  if (ry === 3 || cx === 0) return st[0];
  // Ziegel 3 × 3: Lichtkante oben/links, Fläche, gerundete Schattenecke unten rechts
  const lx = cx - 1;
  if (ry === 0 && lx < 2) return at(3);
  if (ry === 1 && lx === 0) return at(3);
  if (ry === 2 && lx === 2) return at(1);
  return at(2);
}
function mod32(v, n) { return ((v % n) + n) % n; }

/** Firstabdeckung (4 px breit) an lokaler Spalte 6–9 der Firstkachel; Firstziegel je 4 px, überlappend. */
function firstPixel(lx, y) {
  const seg = y % 4 === 0;
  if (lx === 6) return seg ? 'R3' : 'R5';
  if (lx === 7) return seg ? 'R2' : 'R4';
  if (lx === 8) return seg ? 'R2' : 'R3';
  return 'R1';
}

/**
 * Eine Kachel des Satzes; variante (0–3) verschiebt nur das Verwitterungsmuster (Periode 32), nicht die Geometrie,
 * damit jede Variante an jede Nachbarkachel passt.
 */
export function kachel(col, row, variante = 0) {
  const img = new Img(T, T);
  const ox = (variante % 2) * T, oy = Math.floor(variante / 2) * T;
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    let id;
    const side = col.endsWith('-w') || (col === 'first' && x < 6) ? 'w' : 'o';
    if (col === 'first' && x >= 6 && x <= 9) id = firstPixel(x, y);
    else {
      id = ziegel(x + ox, y + oy, side);
      if (side === 'o' && col === 'first' && x === 10) id = darkerRoof(id);
      // Dachrinne an den Traufen (Metall), Kontur außen
      if (col === 'traufe-w' && x === 1) id = 'N6';
      if (col === 'traufe-o' && x === 14) id = 'N5';
      // Ortgangziegel: Nordrand im Licht, Südrand im Schatten, segmentiert
      if (row === 'ortgang-n' && y === 1) id = (x % 4 === 0) ? (side === 'w' ? 'R3' : 'R2') : (side === 'w' ? 'R5' : 'R4');
      if (row === 'ortgang-s' && y === 14) id = (x % 4 === 0) ? 'R1' : (side === 'w' ? 'R3' : 'R2');
    }
    if ((col === 'traufe-w' && x === 0) || (col === 'traufe-o' && x === 15)) id = 'R1';
    if (row === 'ortgang-n' && y === 0) id = 'R1';
    if (row === 'ortgang-s' && y === 15) id = 'R1';
    if (col === 'first' && row === 'ortgang-n' && y === 1 && x >= 6 && x <= 8) id = 'R5';
    if (col === 'first' && row === 'ortgang-s' && y === 14 && x >= 6 && x <= 8) id = 'R2';
    img.set(x, y, id);
  }
  return img;
}
const RAMP = ['R1', 'R2', 'R3', 'R4', 'R5'];
function darkerRoof(id) { const i = RAMP.indexOf(id); return i > 0 ? RAMP[i - 1] : id; }

/** Varianten der Flächenkacheln (Zeile „mitte“): v1–v4; Kanten- und Firstkacheln haben eine Variante. */
export const VARIANTEN = 4;

/**
 * Kachelbogen 80 × 80: Zeilen 0–2 = COLS × ROWS (Variante 1); Zeile 3 = Fläche West v2–v4, Zeile 4 = Fläche Ost
 * v2–v4 (jeweils Spalten 0–2; Spalten 3–4 dieser Zeilen bleiben leer/transparent).
 */
export function kachelsatz() {
  const sheet = new Img(T * COLS.length, T * 5);
  ROWS.forEach((r, j) => COLS.forEach((c, i) => sheet.blit(kachel(c, r), i * T, j * T)));
  [1, 2, 3].forEach((v, i) => {
    sheet.blit(kachel('flaeche-w', 'mitte', v), i * T, 3 * T);
    sheet.blit(kachel('flaeche-o', 'mitte', v), i * T, 4 * T);
  });
  return sheet;
}

/** Setzt ein Dach (w, h Vielfache von 16, w/16 ungerade) aus dem Kachelsatz zusammen; Flächenvariante nach Lage. */
export function dach(w, h) {
  const belegung = dachBelegung(w, h);
  const img = new Img(w, h);
  for (const { i, j, col, row, v } of belegung) img.blit(kachel(col, row, v), i * T, j * T);
  return img;
}

/**
 * Belegung eines Dachs w × h mit Kacheln (GRAFIK-04.1.6): je Dachzelle (i, j) Kacheltyp (col, row), Variante v und
 * Lage (sx, sy) im Kachelsatz zh_tileset_dach-ziegel-first-v_v1. Einzige Quelle für dach() und für die Ableitung
 * der zulässigen Dachnachbarschaften in pruefen.mjs.
 */
export function dachBelegung(w, h) {
  const nx = w / T, ny = h / T, mid = (nx - 1) / 2;
  if (!Number.isInteger(nx) || !Number.isInteger(ny) || nx % 2 !== 1) throw new Error('Dachmaß nicht auf dem Kachelraster');
  const out = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const col = i === 0 ? 'traufe-w' : i === nx - 1 ? 'traufe-o' : i === mid ? 'first' : i < mid ? 'flaeche-w' : 'flaeche-o';
    const row = j === 0 ? 'ortgang-n' : j === ny - 1 ? 'ortgang-s' : 'mitte';
    const v = row === 'mitte' && col.startsWith('flaeche') ? (i % 2) + 2 * (j % 2) : 0;
    const [sx, sy] = v === 0 ? [COLS.indexOf(col), ROWS.indexOf(row)] : [v - 1, col === 'flaeche-w' ? 3 : 4];
    out.push({ i, j, col, row, v, sx, sy });
  }
  return out;
}

/** Schornstein 8 × 8 (Anker Mitte (4, 4)): Kopf hell oben/links, dunkle Öffnung. */
export function schornstein() {
  const rows = [
    'KKKKKKKK',
    'KLLLLLLK',
    'KLnnnnMK',
    'KLnKKnMK',
    'KLnKKnMK',
    'KLnnnnMK',
    'KMMMMMMK',
    'KKKKKKKK',
  ];
  const leg = { K: 'N0', L: 'N6', M: 'N5', n: 'N1' };
  const img = new Img(8, 8);
  rows.forEach((r, y) => [...r].forEach((ch, x) => img.set(x, y, leg[ch])));
  return img;
}

/**
 * Setzt den Schornstein auf das Dach; sein Schatten fällt nach Südosten (Versatz 3 px) und wird innerhalb der Palette
 * gezeichnet: Die Dachpixel darunter werden um zwei Rampenstufen abgedunkelt (keine Halbtransparenz auf dem Dach).
 */
export function schornsteinAufDach(roof, x, y, versatz = 3) {
  const s = schornstein();
  const id = (px, py) => {
    const [r, g, b] = roof.rgba(px, py);
    return [r, g, b].join(',');
  };
  const lookup = new Map();
  for (const k of ['R1', 'R2', 'R3', 'R4', 'R5']) { const t = new Img(1, 1); t.set(0, 0, k); lookup.set(t.rgba(0, 0).slice(0, 3).join(','), k); }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const px = x + i + versatz, py = y + j + versatz;
    if (!roof.inside(px, py)) continue;
    const k = lookup.get(id(px, py));
    if (k) roof.set(px, py, darker(darker(k)));
  }
  roof.blit(s, x, y);
  return roof;
}

/** Gebäudeschatten: Grundriss um (v, v) nach Südosten versetzt, nur außerhalb des Grundrisses; Rahmen (w+v) × (h+v). */
export function gebaeudeschatten(w, h, v) {
  const img = new Img(w + v, h + v);
  for (let y = v; y < h + v; y++) for (let x = v; x < w + v; x++) if (x >= w || y >= h) img.shadow(x, y);
  return img;
}

/** R-01: Dach der Bäckerei (176 × 144, 2 Geschosse → Schatten 4 px) mit Schornstein auf der Ostseite. */
export function baeckerei() {
  const roof = schornsteinAufDach(dach(176, 144), 124, 26);
  return { roof, shadow: gebaeudeschatten(176, 144, 4) };
}
