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

/** Ziegelmuster einer Dachseite an globaler Position (x, y); Reihen (4 px) laufen parallel zur Traufe. */
function ziegel(x, y, side) {
  const cx = x % 4, course = Math.floor(x / 4), ry = (y + 2 * (course % 2)) % 4;
  // einzelne verwitterte Ziegel (fest, aus Position abgeleitet; Periode 16 wie die Kachel)
  const tileId = (Math.floor((y + 2 * (course % 2)) / 4) * 7 + course * 3) % 16;
  const alt = tileId === 5 || tileId === 12;
  if (side === 'w') {
    if (cx === 0 || ry === 3) return 'R2';
    if (cx === 1 && ry === 0) return alt ? 'R4' : 'R5';
    if (cx === 3 || ry === 2) return 'R3';
    return alt ? 'R3' : 'R4';
  }
  if (cx === 0 || ry === 3) return 'R1';
  if (cx === 1 && ry === 0) return alt ? 'R3' : 'R4';
  if (cx === 3) return 'R2';
  return alt ? 'R2' : 'R3';
}

/** Firstabdeckung (4 px breit) an lokaler Spalte 6–9 der Firstkachel. */
function firstPixel(lx, y) {
  const seg = y % 4 === 3;
  if (lx === 6) return seg ? 'R4' : 'R5';
  if (lx === 7) return seg ? 'R3' : 'R5';
  if (lx === 8) return seg ? 'R2' : 'R4';
  return 'R1';
}

/** Eine Kachel des Satzes. */
export function kachel(col, row) {
  const img = new Img(T, T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    let id;
    if (col === 'first' && x >= 6 && x <= 9) id = firstPixel(x, y);
    else {
      const side = col.endsWith('-w') || (col === 'first' && x < 6) ? 'w' : 'o';
      id = ziegel(x, y, side);
      if (col === 'traufe-w' && x === 0) id = 'R1';
      if (col === 'traufe-o' && x === 15) id = 'R1';
      if (col === 'traufe-o' && x === 14) id = 'R2';
      if (row === 'ortgang-n' && y === 1) id = side === 'w' ? 'R5' : 'R4';
      if (row === 'ortgang-s' && y === 14) id = side === 'w' ? 'R3' : 'R2';
      if ((col === 'traufe-w' && x === 0) || (col === 'traufe-o' && x === 15)) id = 'R1';
    }
    if (row === 'ortgang-n' && y === 0) id = 'R1';
    if (row === 'ortgang-s' && y === 15) id = 'R1';
    if (col === 'first' && row === 'ortgang-n' && y === 1 && x >= 6 && x <= 8) id = 'R5';
    img.set(x, y, id);
  }
  return img;
}

/** Kachelbogen 80 × 48 (5 Spalten × 3 Zeilen in der Reihenfolge COLS × ROWS). */
export function kachelsatz() {
  const sheet = new Img(T * COLS.length, T * ROWS.length);
  ROWS.forEach((r, j) => COLS.forEach((c, i) => sheet.blit(kachel(c, r), i * T, j * T)));
  return sheet;
}

/** Setzt ein Dach (w, h Vielfache von 16, w/16 ungerade) aus dem Kachelsatz zusammen. */
export function dach(w, h) {
  const nx = w / T, ny = h / T, mid = (nx - 1) / 2;
  if (!Number.isInteger(nx) || !Number.isInteger(ny) || nx % 2 !== 1) throw new Error('Dachmaß nicht auf dem Kachelraster');
  const img = new Img(w, h);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const col = i === 0 ? 'traufe-w' : i === nx - 1 ? 'traufe-o' : i === mid ? 'first' : i < mid ? 'flaeche-w' : 'flaeche-o';
    const row = j === 0 ? 'ortgang-n' : j === ny - 1 ? 'ortgang-s' : 'mitte';
    img.blit(kachel(col, row), i * T, j * T);
  }
  return img;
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
