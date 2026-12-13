/**
 * GRAFIK-04.1, R-02 bis R-04: Bodenkacheln 16 × 16 (nahtlos kachelbar, ohne Konturen, max. drei Tonwerte + Fuge).
 * Alle Muster entstehen auf dem Torus (Koordinaten modulo 16), deshalb sind die Kacheln nahtlos.
 */
import { Img, rng } from '../lib/image.mjs';

const T = 16;
const wrap = (v) => ((v % T) + T) % T;

/**
 * Asphalt (R-02): N4 mit feiner, unregelmäßiger Körnung (N3, etwa 22 %) und vereinzeltem dunklem Splitt (N2).
 * Keine hellen Körner und keine großflächigen Flecken: Beides erzeugt bei 16 px sichtbare Wiederholung.
 */
export function asphalt(seed = 12) {
  const r = rng(seed), img = new Img(T, T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const v = r();
    img.set(x, y, v < 0.03 ? 'N2' : v < 0.25 ? 'N3' : 'N4');
  }
  return img;
}

/**
 * Pflastermuster aus Steinen auf dem Torus. stones: Liste von Rechtecken {x, y, w, h} (Steinfläche ohne Fuge,
 * Koordinaten dürfen über den Rand laufen). Schattierung je Stein: Lichtkante oben/links (hi), Schattenkante
 * unten/rechts (lo), Fläche (base); Fugen (joint) dort, wo kein Stein liegt.
 */
function pave(stones, { hi, base, lo, joint }, seed, { hiCorner = false, chip = 0, dark = [] } = {}) {
  const owner = Array.from({ length: T * T }, () => -1);
  stones.forEach((s, k) => {
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) owner[wrap(s.y + j) * T + wrap(s.x + i)] = k;
  });
  const r = rng(seed), img = new Img(T, T);
  const at = (x, y) => owner[wrap(y) * T + wrap(x)];
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const k = at(x, y);
    if (k < 0) { img.set(x, y, joint); continue; }
    const up = at(x, y - 1) !== k, left = at(x - 1, y) !== k, down = at(x, y + 1) !== k, right = at(x + 1, y) !== k;
    const dk = dark.includes(k);
    let id = dk ? lo : base;
    if (down || right) id = dk ? joint : lo;
    if (up || left) id = (down || right) ? (dk ? lo : base) : (dk ? base : hi);
    if (hiCorner && !(up && left)) id = (id === hi) ? base : id; // Licht nur in der Ecke oben links
    if (chip && id === base && r() < chip) id = lo;
    img.set(x, y, id);
  }
  return img;
}

/**
 * Kleinpflaster (R-02, Fußgängergassen und Kirchplatz): kleine Steine (Breite 3–4, Höhe 3) mit 1-px-Fuge in
 * versetzten Reihen; einzelne Steine dunkler (S2), damit kein Knopfraster entsteht.
 */
export function kleinpflaster() {
  const rowsW = [[4, 3, 4, 5], [3, 5, 4, 4], [5, 4, 3, 4], [4, 4, 5, 3]];
  const offs = [0, 2, 1, 3];
  const stones = [];
  rowsW.forEach((ws, row) => {
    let x = offs[row];
    for (const w of ws) { stones.push({ x, y: row * 4, w: w - 1, h: 3 }); x += w; }
  });
  return pave(stones, { hi: 'S4', base: 'S3', lo: 'S2', joint: 'S1' }, 21, { dark: [2, 7, 13] });
}

/**
 * Marktplatzpflaster (R-04): unregelmäßige, gerundete Natursteine (etwa 4–6 px) aus einem Voronoi-Muster auf dem
 * Torus (nahtlos). Fuge S2, Stein S4, Lichtkante oben/links N7 (nur kurze Kanten), Schattenkante unten/rechts S3;
 * einzelne Steine in S3 als ruhige Tonvariation.
 */
export function marktpflaster(seed = 31) {
  const r = rng(seed), seeds = [];
  const n = 3, cell = T / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) seeds.push([(i + 0.25 + r() * 0.5) * cell + (j % 2) * cell * 0.5, (j + 0.25 + r() * 0.5) * cell]);
  const dist = (x, y, [sx, sy]) => {
    const dx = Math.min(Math.abs(x - sx), T - Math.abs(x - sx)), dy = Math.min(Math.abs(y - sy), T - Math.abs(y - sy));
    return Math.hypot(dx, dy);
  };
  const owner = new Int16Array(T * T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const d = seeds.map((sd) => dist(x + 0.5, y + 0.5, sd)).map((v, k) => [v, k]).sort((a, b) => a[0] - b[0]);
    owner[y * T + x] = d[1][0] - d[0][0] < 1.0 ? -1 : d[0][1];
  }
  const at = (x, y) => owner[wrap(y) * T + wrap(x)];
  const dark = new Set([Math.floor(r() * 9)]);
  const img = new Img(T, T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const k = at(x, y);
    if (k < 0) { img.set(x, y, 'S2'); continue; }
    const up = at(x, y - 1) !== k, left = at(x - 1, y) !== k, down = at(x, y + 1) !== k, right = at(x + 1, y) !== k;
    const dk = dark.has(k);
    let id = dk ? 'S3' : 'S4';
    if (down || right) id = dk ? 'S2' : 'S3';
    else if (up && left) id = dk ? 'S4' : 'N7';
    else if (up || left) id = dk ? 'S3' : 'S4';
    img.set(x, y, id);
  }
  return img;
}

/** Gehwegplatten (R-03): Platten 8 × 8 mit 1-px-Fuge S2, Plattenfläche S4 mit je ein bis zwei einzelnen Körnern S3. */
export function gehweg(seed = 41) {
  const r = rng(seed), img = new Img(T, T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) img.set(x, y, x % 8 === 7 || y % 8 === 7 ? 'S2' : 'S4');
  for (const [px, py] of [[0, 0], [8, 0], [0, 8], [8, 8]]) {
    const k = 1 + Math.floor(r() * 2);
    for (let i = 0; i < k; i++) img.set(px + 1 + Math.floor(r() * 5), py + 1 + i * 3 + Math.floor(r() * 2), 'S3');
  }
  return img;
}

/**
 * Bordsteinkante (R-03), Kante Süd: Gehweg oben, Fahrbahn schließt unten an.
 * Zeilen 0–12 Gehwegplatten, 13 Fuge, 14 Bordstein-Oberkante (Licht), 15 Rinne (dunkel).
 */
export function bordsteinSued() {
  const img = gehweg(43);
  for (let x = 0; x < T; x++) {
    img.set(x, 13, 'S2');
    img.set(x, 14, x % 8 === 7 ? 'N5' : 'N6');
    img.set(x, 15, 'N2');
  }
  return img;
}
