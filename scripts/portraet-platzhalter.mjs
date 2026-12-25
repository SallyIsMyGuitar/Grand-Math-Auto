#!/usr/bin/env node
/**
 * Porträts aller 20 Lehrkräfte in einem gemeinsamen Zeichenstil (128 × 128, nur Palette v2, ohne KI-Bildquelle,
 * deterministisch): PP-1 die zwölf aus Termstadt, Achsenburg und Wurzelburg, LP-1 die acht aus Zahlenheim. Haar, Haut,
 * Jacke, Frisur und Kennzeichen folgen der Spielfigur (`LEHRKRAFT_AUSSEHEN` in src/scenes/glatt/figurAussehen.ts), bei
 * Zahlenheim zusätzlich den früheren Porträts (O-5, R-08), damit die Personen erkennbar bleiben. Alle Figuren sind
 * fiktiv (N05).
 *
 * Aufruf: node scripts/portraet-platzhalter.mjs <neuer ordner außerhalb des Repositorys>
 * Schreibt zh_por_<id>_v0.png (PP-1), zh_por_<id>_v2.png (Zahlenheim) und uebersicht.png. Übernahme nach
 * art/portraet/ und als Byte-Kopie nach art/atlas/ von Hand (GR-54).
 */
import { join } from 'node:path';
import { Img } from './assets/lib/image.mjs';
import { neuerAusgabeordner } from './assets/lib/ausgabe.mjs';

const G = 128;
const innen = (x, y) => x >= 0 && y >= 0 && x < G && y < G;

// ---- Flächen: Masken aus Vielecken, Ellipsen und geglätteten Umrissen ----
const maske = (test) => {
  const m = new Uint8Array(G * G);
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (test(x + 0.5, y + 0.5)) m[y * G + x] = 1;
  return m;
};
const ell = (cx, cy, rx, ry) => maske((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
const vieleck = (pts) => maske((x, y) => {
  let drin = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) drin = !drin;
  }
  return drin;
});
/** Geschlossener Umriss durch die Punkte (Catmull-Rom). */
const rund = (pts) => {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let s = 0; s < 10; s++) {
      const t = s / 10;
      out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
    }
  }
  return vieleck(out);
};
const strich = (pts, r) => maske((x, y) => pts.slice(1).some(([bx, by], i) => {
  const [ax, ay] = pts[i], dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= r * r;
}));
const vereint = (...ms) => ms.reduce((a, b) => a.map((v, i) => v | b[i]));
const ohne = (a, b) => a.map((v, i) => (v && !b[i] ? 1 : 0));
const spiegel = (pts) => [...pts, ...pts.map(([x, y]) => [128 - x, y]).reverse()];

/** Zeichenfläche: Teil mit Kontur N0, Licht von oben links, Schatten nach unten rechts. */
class Blatt {
  constructor() { this.img = new Img(G, G); }
  fuelle(m, farbe) { for (let i = 0; i < m.length; i++) if (m[i]) this.img.set(i % G, Math.floor(i / G), farbe); }
  /** farben = [dunkel, mittel, hell]; ds/dl: Breite von Schatten und Licht in Pixeln (0 = keins). */
  teil(m, [dunkel, mittel, hell], { ds = 4, dl = 2, kontur = 'N0' } = {}) {
    const in_ = (x, y) => (y >= G && x >= 0 && x < G ? m[(G - 1) * G + x] : innen(x, y) && m[y * G + x]);
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      if (!m[y * G + x]) continue;
      let c = mittel;
      if (ds && !in_(x + ds, y + Math.ceil(ds / 2))) c = dunkel;
      else if (dl && !in_(x - dl - 1, y - dl - 1)) c = hell;
      if (kontur && (!in_(x - 1, y) || !in_(x + 1, y) || !in_(x, y - 1) || !in_(x, y + 1))) c = kontur;
      this.img.set(x, y, c);
    }
  }
  linie(pts, farbe, r = 0.75) { this.fuelle(strich(pts, r), farbe); }
}

// ---- Farben (Palette v2) wie LEHRKRAFT_AUSSEHEN ----
const GRAU = ['N4', 'N5', 'N6'], SCHWARZ = ['N0', 'N1', 'N2'], BRAUN = ['E1', 'E2', 'E3'], ROT = ['R1', 'R2', 'R3'], BLOND = ['E3', 'E4', 'N7'];
const HELL = ['H3', 'H4', 'N7'], MITTEL = ['H2', 'H3', 'H4'], DUNKEL = ['H1', 'H2', 'H3'];

/**
 * b: Kopfbreite, k: Kinnbreite; ausschnitt: 'hemd' | 'rund' | 'krawatte' | 'schal' | 'schuerze' | 'kragen'; aermel: eigene
 * Ärmelfarbe (Weste); schlips: Farben der Krawatte; braue: 'streng' | 'skeptisch'.
 */
const ZAHLENHEIM = {
  'herr-ziffer': { jacke: ['W1', 'A4', 'W3'], haar: SCHWARZ, haut: HELL, frisur: 'seite', zeichen: 'tafel', brille: 'eckig', mund: 'laecheln', ausschnitt: 'hemd' },
  'frau-bruchmann': { frau: true, jacke: ['R3', 'A6', 'A1'], haar: BRAUN, haut: HELL, frisur: 'dutt', zeichen: 'pizza', brille: 'eckig', mund: 'laecheln', ausschnitt: 'schuerze' },
  'herr-komma': { jacke: ['G2', 'G3', 'G4'], aermel: ['N6', 'N7', 'N8'], haar: GRAU, haut: HELL, frisur: 'kurz', zeichen: 'preisschild', brille: 'eckig', alt: true, mund: 'laecheln', ausschnitt: 'hemd', b: 21, k: 13 },
  'frau-mass': { frau: true, jacke: ['E2', 'E4', 'N7'], haar: ROT, haut: MITTEL, frisur: 'zopf', zeichen: 'massband', brille: 'rund', mund: 'laecheln', ausschnitt: 'rund' },
  'herr-winkel': { jacke: ['N2', 'A5', 'A7'], haar: GRAU, haut: HELL, frisur: 'seite', zeichen: 'geodreieck', brille: 'eckig', alt: true, mund: 'schmal', braue: 'streng', ausschnitt: 'krawatte', schlips: ['N0', 'N1', 'N2'], b: 18 },
  'frau-kubik': { frau: true, jacke: ['B1', 'B2', 'B3'], haar: BLOND, haut: HELL, frisur: 'dutt', zeichen: 'kiste', brille: 'rund', mund: 'laecheln', ausschnitt: 'rund' },
  'herr-unbekannt': { jacke: ['N0', 'B1', 'B2'], haar: SCHWARZ, haut: MITTEL, frisur: 'wirr', zeichen: 'fragekarte', brille: 'eckig', mund: 'schmal', braue: 'skeptisch', ausschnitt: 'kragen', k: 11 },
  'frau-zufall': { frau: true, jacke: ['R2', 'A7', 'N8'], haar: BLOND, haut: MITTEL, frisur: 'locken', zeichen: 'wuerfel', mund: 'lachen', ausschnitt: 'hemd' },
};
const PERSONEN = {
  ...ZAHLENHEIM,
  'frau-zirkel': { frau: true, jacke: ['W1', 'W3', 'W4'], haar: GRAU, haut: HELL, frisur: 'dutt', zeichen: 'zirkel', brille: 'rund', alt: true, mund: 'laecheln', ausschnitt: 'hemd' },
  'herr-pfeil': { jacke: ['R2', 'R4', 'R5'], haar: SCHWARZ, haut: DUNKEL, frisur: 'muetze', zeichen: 'pfeil', mund: 'lachen', ausschnitt: 'rund', b: 21, k: 13 },
  'herr-zins': { jacke: ['N0', 'G2', 'G3'], haar: BRAUN, haut: HELL, frisur: 'seite', zeichen: 'muenze', brille: 'eckig', mund: 'schmal', ausschnitt: 'krawatte', b: 18 },
  'frau-kehrwert': { frau: true, jacke: ['R3', 'A1', 'N8'], haar: ['N0', 'E1', 'E2'], haut: MITTEL, frisur: 'zopf', zeichen: 'kehrpfeil', mund: 'lachen', ausschnitt: 'rund' },
  'herr-gerade': { jacke: ['B1', 'N5', 'N8'], haar: BLOND, haut: HELL, frisur: 'stacheln', zeichen: 'lineal', mund: 'schmal', ausschnitt: 'hemd', b: 19, k: 14 },
  'herr-binom': { jacke: ['R1', 'R2', 'R3'], haar: SCHWARZ, haut: MITTEL, frisur: 'locken', zeichen: 'klammern', brille: 'rund', bart: true, mund: 'laecheln', ausschnitt: 'hemd', b: 21 },
  'frau-scheitel': { frau: true, jacke: ['G2', 'A3', 'G5'], haar: ROT, haut: HELL, frisur: 'bob', zeichen: 'gipfel', sprossen: true, mund: 'lachen', ausschnitt: 'rund' },
  'frau-raute': { frau: true, jacke: ['N2', 'A5', 'A7'], haar: SCHWARZ, haut: DUNKEL, frisur: 'dutt', zeichen: 'raute', mund: 'laecheln', ausschnitt: 'schal' },
  'herr-kathete': { jacke: ['E1', 'E2', 'E3'], haar: GRAU, haut: HELL, frisur: 'muetze', zeichen: 'leiter', alt: true, bart: true, mund: 'laecheln', ausschnitt: 'hemd', b: 21, k: 13 },
  'frau-wurzel': { frau: true, jacke: ['G2', 'G4', 'G5'], haar: BRAUN, haut: MITTEL, frisur: 'lang', zeichen: 'spaten', mund: 'laecheln', ausschnitt: 'hemd', sprossen: true },
  'frau-kreisel': { frau: true, jacke: ['W1', 'A4', 'W3'], haar: BLOND, haut: HELL, frisur: 'locken', zeichen: 'kreisel', brille: 'rund', mund: 'lachen', ausschnitt: 'rund' },
  'frau-strahl': { frau: true, jacke: ['R3', 'A6', 'A1'], haar: SCHWARZ, haut: DUNKEL, frisur: 'kurz', zeichen: 'lupe', brille: 'eckig', mund: 'laecheln', ausschnitt: 'schal' },
};

// ---- Frisuren: hinten (vor dem Kopf gezeichnet) und vorne ----
const kreise = (liste) => vereint(...liste.map(([x, y, r]) => ell(x, y, r, r)));
function haarHinten(p, bl) {
  const { haar, b, frisur } = p, o = { ds: 5, dl: 2 };
  if (frisur === 'dutt') { bl.teil(ell(66, 11, 12, 9.5), haar, o); bl.linie([[58, 11], [64, 14], [72, 12]], haar[0]); bl.linie([[61, 6], [67, 5]], haar[2]); }
  if (frisur === 'lang') bl.teil(rund([[64, 12], [84, 20], [90, 44], [93, 70], [97, 92], [80, 96], [48, 96], [31, 92], [35, 70], [38, 44], [44, 20]]), haar, { ds: 7, dl: 3 });
  if (frisur === 'bob') bl.teil(rund([[64, 12], [84, 20], [91, 42], [92, 62], [84, 72], [44, 72], [36, 62], [37, 42], [44, 20]]), haar, { ds: 6, dl: 3 });
  if (frisur === 'zopf') bl.teil(rund([[64, 13], [82, 20], [87, 44], [84, 62], [44, 62], [41, 44], [46, 20]]), haar, o);
  if (frisur === 'locken') {
    const lang = p.frau ? [[36, 62, 10], [92, 62, 10], [34, 75, 9], [94, 75, 9]] : [];
    bl.teil(kreise([[42, 26, 11], [54, 17, 11], [68, 14, 11], [82, 20, 11], [89, 33, 10], [39, 39, 10], [90, 48, 9], [38, 50, 9], ...lang]), haar, o);
  }
  if (frisur === 'kurz') bl.teil(ell(64, 34, b + 5, 25), haar, o);
  if (frisur === 'wirr') bl.teil(vieleck([[42, 52], [34, 49], [39, 42], [31, 37], [39, 32], [34, 22], [44, 22], [45, 11], [54, 15], [62, 5], [68, 13], [79, 7], [80, 17], [92, 16], [88, 27], [97, 32], [89, 38], [94, 47], [86, 52]]), haar, o);
}
function haarVorne(p, bl) {
  const { haar, b, frisur } = p, l = 64 - b, r = 64 + b, o = { ds: 4, dl: 2 };
  if (frisur === 'dutt') {
    bl.teil(rund([[l - 2, 46], [l - 3, 30], [50, 17], [66, 14], [80, 18], [r + 3, 31], [r + 2, 46], [r - 2, 36], [74, 28], [62, 25], [l + 6, 34]]), haar, o);
    for (const [a, c, d] of [[50, 23, 60], [60, 20, 65], [76, 24, 69]]) bl.linie([[a, c + 5], [d, c - 3]], haar[0]);
    bl.linie([[53, 21], [58, 18]], haar[2]);
  }
  if (frisur === 'muetze') {
    bl.teil(vereint(vieleck([[l - 1, 34], [l + 5, 34], [l + 3, 50], [l, 50]]), vieleck([[r - 5, 34], [r + 1, 34], [r, 50], [r - 3, 50]])), haar, { ds: 1, dl: 0 });
    const [d, m, h] = p.jacke;
    bl.teil(rund([[l - 3, 33], [l - 1, 19], [52, 10], [66, 8], [80, 12], [r + 2, 21], [r + 3, 33], [64, 30]]), [d, m, h], { ds: 6, dl: 3 });
    bl.linie([[64, 9], [62, 18], [62, 28]], d);
    bl.teil(rund([[l - 5, 34], [50, 29], [72, 28], [r + 2, 31], [r + 4, 36], [74, 35], [54, 36], [l - 4, 39]]), [d, m, h], { ds: 0, dl: 1 });
  }
  if (frisur === 'seite') {
    bl.teil(rund([[l - 2, 46], [l - 3, 28], [48, 15], [62, 10], [80, 13], [r + 4, 26], [r + 2, 45], [r - 2, 36], [r - 5, 30], [70, 31], [54, 25], [l + 4, 33]]), haar, o);
    for (const s of [0, 6, 12]) bl.linie([[53 + s, 22 - s / 4], [64 + s, 17 + s / 4], [73 + s / 2, 24 + s / 6]], haar[s === 6 ? 2 : 0]);
  }
  if (frisur === 'stacheln') {
    bl.teil(vieleck([[l - 2, 46], [l - 4, 28], [l - 6, 19], [l + 3, 21], [47, 9], [54, 15], [61, 4], [67, 14], [77, 6], [78, 17], [r + 6, 15], [r + 2, 26], [r + 2, 46], [r - 3, 35], [76, 28], [70, 32], [64, 27], [57, 32], [52, 27], [l + 5, 35]]), haar, o);
    for (const [a, c] of [[50, 16], [62, 12], [75, 13]]) bl.linie([[a, c], [a + 1, c + 9]], haar[0]);
  }
  if (frisur === 'locken') {
    bl.teil(kreise([[46, 27, 8], [55, 22, 8], [66, 21, 8], [76, 24, 8], [83, 32, 6], [l + 1, 37, 6]]), haar, { ds: 3, dl: 2 });
    for (const [x, y] of [[48, 26], [59, 21], [71, 21], [80, 29], [56, 12], [74, 12]]) bl.linie([[x - 3, y], [x, y - 3], [x + 3, y]], haar[2]);
  }
  if (frisur === 'lang' || frisur === 'bob') {
    bl.teil(rund([[l - 3, 58], [l - 4, 34], [48, 17], [62, 12], [80, 16], [r + 4, 34], [r + 3, 58], [r - 2, 42], [r - 6, 32], [72, 27], [60, 21], [54, 31], [l + 4, 39]]), haar, o);
    bl.linie([[61, 14], [58, 20], [51, 29]], haar[0]); bl.linie([[66, 16], [76, 21], [r - 2, 31]], haar[0]); bl.linie([[54, 17], [47, 25]], haar[2]);
  }
  if (frisur === 'zopf') {
    bl.teil(rund([[l - 2, 48], [l - 3, 30], [50, 16], [64, 12], [80, 17], [r + 3, 32], [r + 2, 48], [r - 3, 36], [74, 27], [64, 23], [54, 28], [l + 5, 36]]), haar, o);
    bl.linie([[64, 14], [64, 21]], haar[0]); bl.linie([[56, 18], [49, 27]], haar[2]); bl.linie([[72, 18], [81, 28]], haar[0]);
    for (const [x, y] of [[90, 60], [93, 70], [92, 80], [90, 90], [87, 99]]) bl.teil(ell(x, y, 6.5, 7), haar, { ds: 3, dl: 2 });
    bl.teil(vieleck([[82, 104], [92, 104], [91, 109], [83, 109]]), ['R2', 'A2', 'A2'], { ds: 0, dl: 0 });
    bl.teil(rund([[83, 109], [91, 109], [92, 118], [86, 122], [82, 117]]), haar, { ds: 3, dl: 1 });
  }
  if (frisur === 'wirr') {
    bl.teil(vieleck([[l - 2, 45], [l - 5, 32], [l + 1, 22], [52, 14], [64, 11], [77, 14], [r + 2, 23], [r + 5, 33], [r + 2, 45], [r - 3, 34], [r - 8, 40], [74, 29], [67, 37], [61, 28], [54, 37], [l + 7, 30], [l + 3, 39]]), haar, o);
    for (const [a, c, d, e] of [[50, 20, 47, 30], [59, 16, 57, 27], [68, 16, 71, 27], [78, 20, 82, 31]]) bl.linie([[a, c], [d, e]], haar[2]);
  }
  if (frisur === 'kurz') {
    bl.teil(rund([[l - 2, 46], [l - 5, 30], [48, 13], [64, 8], [80, 12], [r + 5, 28], [r + 2, 46], [r - 3, 35], [74, 28], [62, 28], [50, 30], [l + 4, 37]]), haar, o);
    for (const [x, y] of [[50, 19], [57, 14], [66, 13], [75, 17], [61, 21], [70, 22], [80, 25], [47, 27]]) bl.linie([[x, y], [x + 2, y - 1]], haar[2]);
  }
}

// ---- Gesicht ----
function gesicht(p, bl) {
  const { haut: [d, m], frau, haar } = p, braue = p.haar === GRAU ? 'N4' : p.haar === BLOND ? 'E3' : haar[0];
  for (const x of [55, 74]) {
    const s = x < 64 ? 1 : -1;
    if (p.braue === 'streng') bl.linie([[x - s * 5, 37], [x + s * 5, 40]], braue, 1.3);
    else if (p.braue === 'skeptisch' && s < 0) bl.linie([[x - 5, 37], [x, 34], [x + 5, 36]], braue, 1.3);
    else bl.linie([[x - 5, p.mund === 'schmal' ? 39 : 40], [x, 38], [x + 5, 40]], braue, frau ? 0.8 : 1.3);
    bl.fuelle(ell(x, 47, 4.6, p.mund === 'lachen' ? 3.6 : 3.1), 'N8');
    bl.linie([[x - 5, 46], [x - 2, 43.5], [x + 2, 43.5], [x + 5, 46]], 'N0', 0.8);
    if (frau) bl.linie(x < 64 ? [[x - 5, 45.5], [x - 7, 43.5]] : [[x + 5, 45.5], [x + 7, 43.5]], 'N0', 0.7);
    bl.fuelle(vieleck([[x - 2, 44], [x + 2, 44], [x + 2, 50], [x - 2, 50]]), 'N0');
    bl.fuelle(vieleck([[x - 1, 45], [x + 1, 45], [x + 1, 46], [x - 1, 46]]), 'N8');
  }
  bl.linie([[66, 48], [68, 55], [64, 56]], d, 0.8);
  bl.fuelle(ell(51, 57, 4, 2.4), p.haut === DUNKEL ? 'H3' : p.haut === MITTEL ? 'H4' : 'R5');
  bl.fuelle(ell(79, 57, 3.4, 2.2), p.haut === DUNKEL ? 'H3' : p.haut === MITTEL ? 'H4' : 'R5');
  if (p.sprossen) for (const [x, y] of [[48, 53], [54, 54], [60, 54], [72, 54], [77, 53]]) bl.fuelle(vieleck([[x, y], [x + 2, y], [x + 2, y + 1], [x, y + 1]]), d);
  if (p.alt) for (const s of [-1, 1]) bl.linie([[64 + s * 10, 57], [64 + s * 12, 62]], d, 0.7);
  if (p.bart) {
    const b = p.b, voll = ohne(rund(spiegel([[64 - b, 52], [64 - b + 1, 64], [52, 73], [62, 77]])), rund([[64 - b + 4, 50], [55, 58], [64, 59], [73, 58], [64 + b - 4, 50], [64, 40]]));
    bl.teil(voll, haar, { ds: 3, dl: 1 });
  }
  if (p.mund === 'lachen') {
    bl.teil(vieleck([[56, 61], [74, 61], [72, 66], [68, 69], [62, 69], [58, 66]]), ['R1', 'R1', 'R1'], { ds: 0, dl: 0 });
    bl.fuelle(vieleck([[58, 62], [72, 62], [71, 64], [59, 64]]), 'N8');
    bl.fuelle(vieleck([[62, 67], [68, 67], [68, 68], [62, 68]]), 'A2');
  } else if (p.mund === 'schmal') bl.linie([[59, 64], [68, 64], [72, 62.5]], 'N0', 0.8);
  else {
    if (p.bart) bl.fuelle(ell(65, 64, 7, 3), m);
    bl.linie([[57, 62], [60, 65], [69, 65], [73, 62]], frau ? 'R2' : 'N0', 0.9);
    if (frau) bl.linie([[62, 67], [68, 67]], 'R3', 0.8);
  }
  if (p.brille) {
    for (const x of [55, 74]) {
      const [a, i] = p.brille === 'rund' ? [ell(x, 47, 8.2, 7.6), ell(x, 47, 6.9, 6.3)] : [vieleck([[x - 8, 41], [x + 8, 41], [x + 7, 53], [x - 7, 53]]), vieleck([[x - 6.6, 42.4], [x + 6.6, 42.4], [x + 5.8, 51.6], [x - 5.8, 51.6]])];
      bl.fuelle(ohne(a, i), 'N0');
    }
    bl.linie([[62, 46], [67, 46]], 'N0'); bl.linie([[47, 45], [64 - p.b, 43]], 'N0'); bl.linie([[82, 45], [64 + p.b, 43]], 'N0');
  }
}

// ---- Kennzeichen in der linken Bildhälfte, Hand davor bei (hx, hy) ----
const HOLZ = ['E2', 'E3', 'E4'], STAHL = ['B2', 'B3', 'N6'], PAPIER = ['N7', 'N8', 'N8'];
const ZEICHEN = {
  zirkel(bl) {
    bl.teil(strich([[24, 62], [8, 98]], 2.6), STAHL, { ds: 2, dl: 0 }); bl.teil(strich([[24, 62], [22, 102]], 2.6), STAHL, { ds: 2, dl: 0 });
    bl.linie([[8, 98], [5, 105]], 'N0', 1); bl.teil(vieleck([[19, 95], [25, 95], [25, 104], [22, 111], [19, 104]]), ['R2', 'A2', 'R4'], { ds: 2, dl: 1 });
    bl.teil(ell(24, 60, 5.5, 5.5), ['E3', 'A1', 'N8'], { ds: 3, dl: 1 }); bl.teil(vieleck([[22, 46], [26, 46], [26, 55], [22, 55]]), STAHL, { ds: 1, dl: 0 });
    return [31, 66];
  },
  pfeil(bl) {
    bl.teil(vieleck([[14, 98], [30, 80], [23, 73], [48, 62], [42, 90], [36, 85], [20, 104]]), ['R2', 'A2', 'R4'], { ds: 3, dl: 2 });
    return [22, 98];
  },
  muenze(bl) {
    for (let y = 96; y >= 72; y -= 6) {
      bl.teil(vereint(ell(31, y, 13, 5), ell(31, y + 4, 13, 5), maske((x, z) => Math.abs(x - 31) < 13 && z > y && z < y + 4)), ['E3', 'A1', 'A1'], { ds: 4, dl: 0 });
      bl.teil(ell(31, y, 13, 5), ['A1', 'A1', 'N8'], { ds: 0, dl: 2 });
    }
    bl.fuelle(ohne(ell(31, 72, 8, 2.8), ell(31, 72, 6, 1.6)), 'E3');
    return [31, 104];
  },
  kehrpfeil(bl) {
    bl.teil(vieleck([[13, 62], [47, 62], [47, 100], [13, 100]]), PAPIER, { ds: 2, dl: 0 });
    bl.fuelle(vieleck([[23, 67], [29, 76], [25, 76], [25, 92], [21, 92], [21, 76], [17, 76]]), 'A4');
    bl.fuelle(vieleck([[37, 95], [31, 86], [35, 86], [35, 70], [39, 70], [39, 86], [43, 86]]), 'A2');
    return [18, 102];
  },
  lineal(bl) {
    bl.teil(vieleck([[36, 50], [47, 53], [34, 100], [23, 97]]), ['E3', 'A1', 'N8'], { ds: 2, dl: 1 });
    for (let i = 0; i < 8; i++) { const x = 46 - i * 1.4, y = 58 + i * 5; bl.linie([[x, y], [x - (i % 2 ? 3 : 5), y - 1]], 'N1', 0.6); }
    return [28, 94];
  },
  klammern(bl) {
    bl.teil(vieleck([[8, 66], [52, 66], [52, 97], [8, 97]]), PAPIER, { ds: 2, dl: 0 });
    bl.linie([[18, 71], [14, 77], [14, 86], [18, 92]], 'A4', 1.5); bl.linie([[42, 71], [46, 77], [46, 86], [42, 92]], 'A4', 1.5);
    bl.linie([[24, 81.5], [36, 81.5]], 'A2', 1.5); bl.linie([[30, 75.5], [30, 87.5]], 'A2', 1.5);
    return [15, 100];
  },
  gipfel(bl) {
    bl.teil(strich([[32, 50], [32, 108]], 2), HOLZ, { ds: 1, dl: 0 });
    bl.teil(vieleck([[32, 50], [10, 58], [32, 68]]), ['R2', 'A2', 'R4'], { ds: 2, dl: 2 });
    return [32, 92];
  },
  raute(bl) {
    bl.teil(vieleck([[30, 58], [48, 80], [30, 102], [12, 80]]), ['A5', 'A7', 'N8'], { ds: 0, dl: 0 });
    bl.fuelle(vieleck([[30, 60], [46, 79.5], [30, 79.5]]), 'N8'); bl.fuelle(vieleck([[30, 100], [14, 80.5], [30, 80.5]]), 'N8');
    bl.linie([[30, 60], [30, 100]], 'N0'); bl.linie([[14, 80], [46, 80]], 'N0');
    return [18, 98];
  },
  leiter(bl) {
    for (let y = 58; y < 124; y += 12) bl.teil(strich([[18, y + 2], [40, y]], 1.9), HOLZ, { ds: 1, dl: 0 });
    bl.teil(strich([[16, 46], [16, 130]], 2.8), HOLZ, { ds: 2, dl: 1 }); bl.teil(strich([[41, 44], [41, 130]], 2.8), HOLZ, { ds: 2, dl: 1 });
    return [41, 92];
  },
  spaten(bl) {
    bl.teil(strich([[30, 80], [30, 130]], 2.6), HOLZ, { ds: 2, dl: 1 });
    bl.teil(rund([[30, 44], [39, 54], [42, 66], [41, 80], [30, 82], [19, 80], [18, 66], [21, 54]]), STAHL, { ds: 4, dl: 3 });
    bl.linie([[30, 54], [30, 78]], 'B2', 1);
    return [30, 98];
  },
  kreisel(bl) {
    bl.teil(strich([[30, 56], [30, 70]], 2.2), HOLZ, { ds: 1, dl: 0 }); bl.teil(ell(30, 55, 4, 3), ['R2', 'A2', 'R4'], { ds: 1, dl: 1 });
    bl.teil(rund([[12, 76], [30, 70], [48, 76], [44, 86], [34, 98], [30, 104], [26, 98], [16, 86]]), ['R2', 'A2', 'R4'], { ds: 5, dl: 3 });
    bl.teil(ell(30, 76, 17.5, 5.5), ['A1', 'A1', 'N8'], { ds: 0, dl: 2 });
    bl.fuelle(ell(30, 76, 9, 2.5), 'A3');
    return [22, 102];
  },
  lupe(bl) {
    bl.teil(strich([[30, 84], [30, 116]], 3.4), HOLZ, { ds: 2, dl: 1 });
    bl.teil(ell(30, 67, 17, 17), ['B1', 'B2', 'B3'], { ds: 2, dl: 2 }); bl.teil(ell(30, 67, 13, 13), ['W3', 'W4', 'N8'], { ds: 3, dl: 2 });
    bl.linie([[22, 68], [29, 58]], 'N8', 1.2); bl.linie([[27, 71], [33, 62]], 'N8', 0.8);
    return [30, 98];
  },
  tafel(bl) {
    bl.teil(vieleck([[6, 60], [52, 60], [52, 96], [6, 96]]), HOLZ, { ds: 1, dl: 1 });
    bl.teil(vieleck([[9, 63], [49, 63], [49, 93], [9, 93]]), ['G1', 'G2', 'G2'], { ds: 2, dl: 0 });
    for (const [x, y] of [[13, 67], [31, 67], [13, 80]]) {
      for (let i = 0; i < 4; i++) bl.linie([[x + i * 3.6, y], [x + i * 3.6, y + 9]], 'N8', 0.6);
      bl.linie([[x - 1.5, y + 7], [x + 12.5, y + 2]], 'N8', 0.6);
    }
    for (let i = 0; i < 2; i++) bl.linie([[31 + i * 3.6, 80], [31 + i * 3.6, 89]], 'N8', 0.6);
    return [16, 101];
  },
  pizza(bl) {
    bl.teil(vieleck([[10, 62], [50, 62], [30, 104]]), ['A6', 'A1', 'A1'], { ds: 3, dl: 0 });
    bl.teil(rund([[9, 58], [30, 53], [51, 58], [51, 64], [30, 61], [9, 64]]), ['E2', 'E3', 'E4'], { ds: 1, dl: 1 });
    for (const [x, y] of [[21, 70], [36, 70], [29, 83]]) bl.teil(ell(x, y, 4.6, 4.4), ['R2', 'A2', 'R4'], { ds: 2, dl: 1, kontur: 'R1' });
    for (const [x, y] of [[29, 66], [23, 79], [36, 79], [30, 93]]) bl.fuelle(ell(x, y, 1.4, 1.1), 'G3');
    return [15, 96];
  },
  preisschild(bl) {
    bl.linie([[29, 88], [25, 70], [30, 60]], 'E2', 0.9);
    bl.teil(vieleck([[24, 60], [36, 60], [44, 69], [44, 101], [16, 101], [16, 69]]), PAPIER, { ds: 2, dl: 0 });
    bl.teil(ell(30, 67, 2.6, 2.6), ['S3', 'S3', 'S3'], { ds: 0, dl: 0 });
    bl.fuelle(ell(30, 80, 5.5, 5.5), 'A2');
    bl.linie([[22, 93], [38, 93]], 'N5', 1);
    bl.linie([[30, 66], [27, 56], [32, 51]], 'E2', 0.9);
    return [19, 103];
  },
  massband(bl) {
    const band = ['E3', 'A1', 'A1'];
    bl.teil(strich([[82, 82], [78, 96], [74, 128]], 4.5), band, { ds: 2, dl: 0 });
    bl.teil(strich([[47, 82], [48, 94], [40, 101], [28, 97], [21, 84], [22, 66]], 4.5), band, { ds: 2, dl: 0 });
    for (let i = 0; i < 4; i++) bl.linie([[18, 65 + i * 6], [i % 2 ? 20.5 : 23, 65 + i * 6]], 'N0', 0.6);
    for (let i = 0; i < 6; i++) bl.linie([[81 - i * 0.9, 94 + i * 6], [(i % 2 ? 78.5 : 76) - i * 0.9, 94 + i * 6]], 'N0', 0.6);
    return [24, 95];
  },
  geodreieck(bl) {
    // rechtwinklig und gleichschenklig
    bl.teil(ohne(vieleck([[7, 50], [7, 97], [54, 97]]), vieleck([[17, 73], [17, 87], [31, 87]])), ['W3', 'W4', 'N8'], { ds: 2, dl: 2 });
    for (let x = 14; x < 46; x += 6) bl.linie([[x, 95], [x, 92]], 'W1', 0.55);
    return [20, 102];
  },
  kiste(bl) {
    bl.teil(vieleck([[6, 70], [32, 78], [32, 110], [6, 101]]), ['E3', 'E4', 'E4'], { ds: 0, dl: 1 });
    bl.teil(vieleck([[32, 78], [54, 69], [54, 100], [32, 110]]), ['E2', 'E3', 'E3'], { ds: 2, dl: 0 });
    bl.teil(vieleck([[6, 70], [28, 61], [54, 69], [32, 78]]), ['E4', 'N7', 'N7'], { ds: 0, dl: 0 });
    bl.teil(vieleck([[15, 66], [20, 64], [45, 73], [45, 82], [40, 84], [40, 75]]), ['S3', 'S4', 'S4'], { ds: 0, dl: 0, kontur: 'S2' });
    return [13, 104];
  },
  fragekarte(bl) {
    bl.teil(vieleck([[13, 58], [44, 54], [48, 95], [17, 99]]), PAPIER, { ds: 2, dl: 0 });
    bl.linie([[24, 70], [25, 65], [30, 63], [35, 65], [36, 70], [32, 75], [31, 81]], 'A4', 1.9);
    bl.fuelle(ell(32, 88, 2.5, 2.5), 'A4');
    return [20, 101];
  },
  wuerfel(bl) { // sichtbar 1, 2 und 3 (Gegenseiten ergeben 7)
    bl.teil(vieleck([[10, 66], [32, 73], [32, 98], [10, 90]]), ['N7', 'N8', 'N8'], { ds: 0, dl: 0 });
    bl.teil(vieleck([[32, 73], [52, 65], [52, 89], [32, 98]]), ['N6', 'N7', 'N7'], { ds: 2, dl: 0 });
    bl.teil(vieleck([[10, 66], [30, 58], [52, 65], [32, 73]]), PAPIER, { ds: 0, dl: 0 });
    bl.fuelle(ell(31, 65.5, 3.4, 2), 'A2');
    for (const [x, y] of [[15, 73], [21, 82], [27, 91]]) bl.fuelle(ell(x, y, 2, 2.4), 'N0');
    for (const [x, y] of [[37, 79], [47, 85]]) bl.fuelle(ell(x, y, 1.9, 2.4), 'N0');
    return [24, 103];
  },
};
function hand(p, bl, hx, hy) {
  bl.teil(strich([[hx + 3, hy + 9], [hx + 9, 131]], 9), p.aermel ?? p.jacke, { ds: 4, dl: 2 });
  bl.teil(rund([[hx - 8, hy - 5], [hx + 2, hy - 8], [hx + 9, hy - 4], [hx + 10, hy + 5], [hx + 3, hy + 10], [hx - 7, hy + 7]]), p.haut, { ds: 3, dl: 0 });
  for (const s of [-3, 1, 5]) bl.linie([[hx - 7, hy + s], [hx + 1, hy + s - 1]], p.haut === DUNKEL ? 'N0' : p.haut[0], 0.7);
}

export function portraet(id) {
  const p = { b: 19, k: 10, ...PERSONEN[id] }, bl = new Blatt(), { b, k, haut } = p;
  bl.img.rect(0, 0, G, G, 'S4');
  bl.fuelle(vieleck([[128, 42], [128, 128], [20, 128], [20, 102]]), 'S3');
  haarHinten(p, bl);
  // Hals, Oberkörper, Ausschnitt
  const breit = p.frau ? 42 : 48;
  bl.teil(rund([[64 - breit, 134], [64 - breit + 3, 104], [64 - breit + 12, 92], [50, 85], [78, 85], [64 + breit - 12, 92], [64 + breit - 3, 104], [64 + breit, 134]]), p.aermel ?? p.jacke, { ds: 8, dl: 3 });
  if (p.aermel) bl.teil(rund([[36, 136], [37, 110], [41, 92], [50, 86], [78, 86], [87, 92], [91, 110], [92, 136]]), p.jacke, { ds: 5, dl: 2 });
  bl.linie([[64 + breit - 14, 108], [64 + breit - 17, 128]], (p.aermel ?? p.jacke)[0], 1);
  if (p.ausschnitt === 'schuerze') {
    bl.teil(vieleck([[45, 86], [51, 84], [54, 104], [76, 104], [78, 84], [84, 86], [84, 106], [88, 132], [42, 132], [46, 106]]), PAPIER, { ds: 3, dl: 0 });
    bl.linie([[50, 118], [79, 118]], 'N6', 0.8);
  } else if (p.ausschnitt === 'rund') bl.teil(rund([[48, 84], [80, 84], [76, 97], [64, 102], [52, 97]]), PAPIER, { ds: 0, dl: 0 });
  else bl.teil(vieleck([[47, 84], [81, 84], [68, 130], [60, 130]]), PAPIER, { ds: 2, dl: 0 });
  bl.teil(vieleck([[54, 62], [74, 62], [75, 88], [64, 95], [53, 88]]), haut, { ds: 5, dl: 0 });
  bl.fuelle(vieleck([[55, 70], [73, 70], [73, 79], [64, 82], [55, 76]]), haut[0]);
  if (p.ausschnitt === 'hemd' || p.ausschnitt === 'krawatte') {
    if (p.ausschnitt === 'krawatte') bl.teil(vieleck([[60, 94], [68, 94], [67, 99], [71, 124], [64, 130], [57, 124], [61, 99]]), p.schlips ?? ['R2', 'A1', 'A1'], { ds: 2, dl: 0 });
    for (const s of [1, -1]) bl.teil(vieleck([[64 - s * 13, 82], [64 - s * 19, 88], [64 - s * 12, 100], [64, 94]]), PAPIER, { ds: s < 0 ? 2 : 0, dl: 0 });
    if (p.ausschnitt === 'hemd') for (const y of [104, 114, 124]) bl.fuelle(ell(64, y, 1.2, 1.2), 'N5');
  }
  for (const s of [1, -1]) if (!p.aermel && !['rund', 'schuerze'].includes(p.ausschnitt)) bl.teil(vieleck([[64 - s * 18, 86], [64 - s * 27, 92], [64 - s * 23, 104], [64 - s * 27, 107], [64 - s * 5, 130], [64 - s * 4, 128]]), p.jacke, { ds: s < 0 ? 3 : 0, dl: 2 });
  if (p.ausschnitt === 'kragen') for (const s of [1, -1]) bl.teil(vieleck([[64 - s * 13, 74], [64 - s * 25, 70], [64 - s * 29, 90], [64 - s * 20, 104], [64 - s * 7, 101]]), p.jacke, { ds: s < 0 ? 4 : 0, dl: 2 });
  if (p.ausschnitt === 'schal') {
    const f = p.haar === SCHWARZ && p.jacke[1] === 'A6' ? ['W1', 'W2', 'W3'] : ['E3', 'A1', 'N8'];
    bl.teil(rund([[46, 82], [64, 90], [82, 82], [84, 92], [66, 102], [44, 93]]), f, { ds: 4, dl: 2 }); bl.teil(vieleck([[66, 98], [77, 95], [80, 118], [69, 120]]), f, { ds: 3, dl: 1 });
  }
  // Kopf
  for (const x of [64 - b - 1, 64 + b + 1]) bl.teil(ell(x, 50, 5, 7), haut, { ds: 2, dl: 0 });
  bl.teil(rund(spiegel([[62, 15], [64 - b + 5, 22], [64 - b, 36], [64 - b, 52], [64 - b + 4, 65], [64 - k + 2, 74], [61, 77]])), haut, { ds: 4, dl: 0 });
  if (p.frau && p.frisur !== 'lang' && p.frisur !== 'bob') for (const x of [64 - b - 2, 64 + b + 2]) bl.teil(ell(x, 59, 2.6, 2.6), ['A1', 'A1', 'A1'], { ds: 0, dl: 0 });
  gesicht(p, bl);
  haarVorne(p, bl);
  if (p.brille) for (const s of [-1, 1]) bl.linie([[64 + s * (b - 1), 44], [64 + s * (b + 2), 44]], 'N0');
  hand(p, bl, ...ZEICHEN[p.zeichen](bl));
  return bereinigt(bl.img);
}

/** Isolierte Einzelpixel (außer Kontur N0) übernehmen die häufigste Nachbarfarbe, wie bei R-08. */
function bereinigt(img) {
  const f = (x, y) => (innen(x, y) ? img.d.subarray((y * G + x) * 4, (y * G + x) * 4 + 3).join(',') : null);
  for (let lauf = 0; lauf < 3; lauf++) for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    const c = f(x, y);
    if (c === '22,20,27') continue;
    const n = [];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && innen(x + i, y + j)) n.push(f(x + i, y + j));
    if (n.includes(c)) continue;
    const haeufig = n.sort((p, q) => n.filter((z) => z === q).length - n.filter((z) => z === p).length || (p < q ? -1 : 1))[0];
    img.d.set(haeufig.split(',').map(Number), (y * G + x) * 4);
  }
  return img;
}

const AUS = neuerAusgabeordner(process.argv[2], 'gma-portraets-');
const ids = Object.keys(PERSONEN), bogen = new Img(5 * 136 + 8, 4 * 136 + 8);
bogen.rect(0, 0, bogen.w, bogen.h, 'N1');
ids.forEach((id, i) => {
  const bild = portraet(id);
  bild.write(join(AUS, `zh_por_${id}_${id in ZAHLENHEIM ? 'v2' : 'v0'}.png`));
  bogen.blit(bild, 8 + (i % 5) * 136, 8 + Math.floor(i / 5) * 136);
});
bogen.scale(2).write(join(AUS, 'uebersicht.png'));
console.log(AUS);
