/**
 * GRAFIK-04.1 / 04.1.1, R-02 bis R-04: Bodenmaterialien (ohne Konturen, max. drei Tonwerte + Fuge).
 *
 * Kachelgruppen: Asphalt, Kleinpflaster und Marktpflaster entstehen als nahtloses Muster auf einem Torus von
 * 32 × 32 px und werden in vier Kacheln 16 × 16 (v1–v4) geteilt. Die vier Kacheln sind im Verbund 2 × 2 nahtlos;
 * Platzierung: Variante = 1 + (kx mod 2) + 2 · (ky mod 2) mit Kachelindex kx = x / 16, ky = y / 16 (Weltkoordinaten).
 * Dadurch verdoppelt sich die Wiederholungsperiode gegenüber einer Einzelkachel. Gehweg und Bordstein bleiben
 * Einzelkacheln 16 × 16 (Torus 16).
 */
import { Img, rng } from '../lib/image.mjs';

export const GRUPPE = 32;
const T = 16;
const mod = (v, n) => ((v % n) + n) % n;

/** Teilt ein Gruppenbild 32 × 32 in vier Kacheln [v1, v2, v3, v4] (oben links, oben rechts, unten links, unten rechts). */
export function teilen(img) {
  return [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => {
    const t = new Img(T, T);
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const s = ((j * T + y) * img.w + i * T + x) * 4, d = (y * T + x) * 4;
      t.d.set(img.d.subarray(s, s + 4), d);
    }
    return t;
  });
}

/**
 * Asphalt (R-02): ruhige Fläche N4 mit weichen, kleinen Flecken N3 (geglättetes Rauschen) und sehr wenigen
 * einzelnen Körnern; kein Splitt in N2, damit die Fläche nicht körnig wirkt.
 */
export function asphalt(seed = 12) {
  const N = GRUPPE, r = rng(seed), n = Array.from({ length: N * N }, () => r()), img = new Img(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let s = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += n[mod(y + j, N) * N + mod(x + i, N)];
    const v = s / 9, g = n[y * N + x];
    img.set(x, y, v < 0.335 || g > 0.99 ? 'N3' : 'N4');
  }
  return img;
}

/** Voronoi-Steine auf dem Torus N × N: Besitzer je Pixel (−1 = Fuge). */
function voronoi(N, spacing, seed, fuge) {
  const r = rng(seed), seeds = [], n = Math.round(N / spacing), cell = N / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    seeds.push([(i + 0.2 + r() * 0.6 + (j % 2) * 0.5) * cell, (j + 0.2 + r() * 0.6) * cell]);
  }
  const owner = new Int16Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let a = Infinity, b = Infinity, k = -1;
    seeds.forEach(([sx, sy], idx) => {
      const dx = Math.min(Math.abs(x + 0.5 - sx), N - Math.abs(x + 0.5 - sx)), dy = Math.min(Math.abs(y + 0.5 - sy), N - Math.abs(y + 0.5 - sy));
      const d = Math.hypot(dx * 0.92, dy);
      if (d < a) { b = a; a = d; k = idx; } else if (d < b) b = d;
    });
    owner[y * N + x] = b - a < fuge ? -1 : k;
  }
  return { owner, at: (x, y) => owner[mod(y, N) * N + mod(x, N)], count: seeds.length, r };
}

/**
 * Kleinpflaster (R-02, Fußgängergassen und Kirchplatz): unregelmäßige kleine Steine (etwa 3–4 px) aus einem
 * Voronoi-Muster; Licht oben/links S4, Fläche S3, Schatten unten/rechts S2, Fuge S1; einzelne Steine dunkler.
 */
export function kleinpflaster(seed = 23) {
  const N = GRUPPE, { at, count, r } = voronoi(N, 4.6, seed, 0.75), img = new Img(N, N);
  const dunkel = new Set(Array.from({ length: Math.round(count * 0.18) }, () => Math.floor(r() * count)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = at(x, y);
    if (k < 0) { img.set(x, y, 'S1'); continue; }
    const nw = at(x - 1, y) !== k || at(x, y - 1) !== k, se = at(x + 1, y) !== k || at(x, y + 1) !== k;
    const dk = dunkel.has(k);
    img.set(x, y, se && !nw ? 'S2' : nw && !se ? (dk ? 'S3' : 'S4') : (dk ? 'S2' : 'S3'));
  }
  return img;
}

/**
 * Marktplatzpflaster (R-04): größere, gerundete Natursteine (etwa 5–7 px), geringer Kontrast: Stein S4, Fuge S3,
 * Schattenkante nur unten (S3), Lichtpunkt N6 nur in der oberen linken Ecke eines Teils der Steine.
 */
export function marktpflaster(seed = 37) {
  const N = GRUPPE, { at, count, r } = voronoi(N, 6, seed, 1.0), img = new Img(N, N);
  const rau = new Set(Array.from({ length: Math.round(count * 0.3) }, () => Math.floor(r() * count)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = at(x, y);
    if (k < 0) { img.set(x, y, 'S3'); continue; }
    const unten = at(x, y + 1) !== k && at(x - 1, y + 1) !== k;
    const nw = at(x - 1, y) !== k && at(x, y - 1) !== k;
    img.set(x, y, unten ? 'S3' : nw && !rau.has(k) ? 'N6' : 'S4');
  }
  return img;
}

/** Gehwegplatten (R-03, unverändert): Platten 8 × 8 mit 1-px-Fuge S2, Fläche S4 mit je ein bis zwei Körnern S3. */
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
 * Bordsteinkante (R-03, unverändert), Kante Süd: Gehweg oben, Fahrbahn schließt unten an.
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
