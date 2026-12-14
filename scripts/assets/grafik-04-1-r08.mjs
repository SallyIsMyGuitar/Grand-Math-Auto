/**
 * GRAFIK-04.1.2 – R-08 Porträt Herr Winkel: KI-Ausgangsbild (ChatGPT, 13.12.2026) skriptgestützt
 * auf 128 × 128 und Palette v2 bringen. Deterministisch, ohne npm-Abhängigkeiten (ImageMagick).
 *
 * Ablauf: Quellpixel → nächste Farbe einer Porträt-Teilpalette (CIELAB) → Mehrheitsentscheid je
 * Zielzelle (Rand der Zelle ausgespart, keine Mischfarben) → Einzelpixel bereinigen → gezielte
 * Korrekturen zur Abstimmung mit der Weltfigur R-07 → PNG nativ und 4× Vorschau.
 */
import { join, dirname } from 'node:path';
import { mkdirSync, existsSync } from 'node:fs';
import { Img } from './lib/image.mjs';
import { C } from './lib/palette.mjs';
import { quellWurzel, nurAlsModul, REF_REL } from './lib/pfade.mjs';

nurAlsModul(import.meta.url); // Modul ohne eigenen Aufruf (GR-54): erzeugen.mjs ruft erzeugen(ausgabe) auf
const QUELLE_REL = 'docs/zahlenheim/grafik-04/quellen/r08_herr-winkel_chatgpt_2026-12-13.png';
const N = 128;

// Teilpalette des Porträts, abgestimmt auf R-07 (Sakko A7/A5/B1, Haar N6/N5/N4, Haut H4/H3/H2,
// Brille N0, Krawatte N1/N2, Hemd N8/N7, Geodreieck W4/W3/W2, Hintergrund S4/S3/S2)
const TEIL = ['N0', 'N1', 'N2', 'N4', 'N5', 'N6', 'N7', 'N8', 'S2', 'S3', 'S4', 'H1', 'H2', 'H3', 'H4', 'A5', 'A7', 'B1', 'W2', 'W3', 'W4'];
const TEIL_ALLG = TEIL.filter((id) => !['A5', 'A7', 'B1', 'H1', 'H2', 'H3', 'H4'].includes(id));

const lab = ([r, g, b]) => {
  const f = (c) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const [R, G, B] = [f(r), f(g), f(b)];
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * h(Y) - 16, 500 * (h(X) - h(Y)), 200 * (h(Y) - h(Z))];
};
const TLAB = TEIL.map((id) => [id, lab(C[id])]);
// Farbfamilien: Die Quelle ist gesättigter als Palette v2. Haut (orange) wird nur nach Helligkeit auf
// H4–H1 abgebildet, Sakko (violett) auf A7/A5/B1 wie in R-07; alles andere über den CIELAB-Abstand.
const FAMILIE = {
  haut: { test: (r, g, b) => r > 120 && r - b > 70 && r > g + 25 && g > b + 10, ids: ['H4', 'H3', 'H2', 'H1'], nurL: true },
  sakko: { test: (r, g, b) => b > g + 25 && r > g + 15 && !(g > 150 && b > 200), ids: ['A7', 'A5', 'B1'], nurL: false },
};
const cache = new Map();
const naechste = (r, g, b) => {
  const k = (r << 16) | (g << 8) | b;
  if (!cache.has(k)) {
    const L = lab([r, g, b]);
    const fam = Object.values(FAMILIE).find((f) => f.test(r, g, b));
    const kandidaten = fam ? TLAB.filter(([id]) => fam.ids.includes(id)) : TLAB.filter(([id]) => TEIL_ALLG.includes(id));
    let best = null, bd = Infinity;
    for (const [id, t0] of kandidaten) {
      const t = fam && fam.nurL ? [t0[0], L[1], L[2]] : t0; const d = (L[0] - t[0]) ** 2 + (L[1] - t[1]) ** 2 + (L[2] - t[2]) ** 2; if (d < bd) { bd = d; best = id; } }
    cache.set(k, best);
  }
  return cache.get(k);
};

/** Schreibt R-08 (Porträt, Vorschauen, Abgleichbild) unter die Ausgabewurzel Z; liest R-07 aus Z. */
export function erzeugen(Z) {
  const QUELLE = join(quellWurzel(), QUELLE_REL);
  const ZIEL = join(Z, 'art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png');
  const VORSCHAU = join(Z, REF_REL, 'vorschau/zh_por_herr-winkel_v1_4x.png');
  if (!existsSync(QUELLE)) throw new Error(`KI-Quelle fehlt: ${QUELLE}`);
  const quelle = Img.read(QUELLE); // verständlicher Fehler mit Pfad, falls beschädigt
  const SW = quelle.w, SH = quelle.h, raw = quelle.d;
  if (SW < 512 || SH < 512 || SW !== SH) throw new Error(`KI-Quelle ungeeignet (${SW} × ${SH}, verlangt quadratisch ab 512 px): ${QUELLE}`);

  // 1. Mehrheitsentscheid je Zielzelle
  let feld = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const x0 = (x * SW) / N, x1 = ((x + 1) * SW) / N, y0 = (y * SH) / N, y1 = ((y + 1) * SH) / N;
    const rx = (x1 - x0) * 0.2, ry = (y1 - y0) * 0.2;
    const zaehler = new Map();
    for (let sy = Math.ceil(y0 + ry); sy < y1 - ry; sy++) for (let sx = Math.ceil(x0 + rx); sx < x1 - rx; sx++) {
      const i = (sy * SW + sx) * 4;
      const id = naechste(raw[i], raw[i + 1], raw[i + 2]);
      zaehler.set(id, (zaehler.get(id) || 0) + 1);
    }
    feld.push([...zaehler].sort((a, b) => b[1] - a[1] || TEIL.indexOf(a[0]) - TEIL.indexOf(b[0]))[0][0]);
  }
  const at = (f, x, y) => f[Math.min(N - 1, Math.max(0, y)) * N + Math.min(N - 1, Math.max(0, x))];

  // 2. Einzelpixel bereinigen: Farbe ohne gleichfarbigen Nachbarn (8er-Nachbarschaft) → häufigste Nachbarfarbe.
  //    Kontur N0 bleibt erhalten (dünne Linien).
  for (let runde = 0; runde < 2; runde++) {
    const neu = feld.slice();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = at(feld, x, y);
      if (c === 'N0') continue;
      const nb = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) nb.push(at(feld, x + dx, y + dy));
      if (nb.includes(c)) continue;
      const z = new Map(); nb.forEach((n) => z.set(n, (z.get(n) || 0) + 1));
      neu[y * N + x] = [...z].sort((a, b) => b[1] - a[1] || TEIL.indexOf(a[0]) - TEIL.indexOf(b[0]))[0][0];
    }
    feld = neu;
  }

  // 3. Ausgabe
  const img = new Img(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) img.set(x, y, at(feld, x, y));
  mkdirSync(dirname(ZIEL), { recursive: true });
  img.write(ZIEL);
  img.scale(4).write(VORSCHAU);
  const farben = new Set(feld);
  console.log(`R-08: ${N} × ${N}, ${farben.size} Farben (${[...farben].join(' ')})`);

  // Abgleichbild (kein Asset): Porträt 4-fach (512 × 512) neben Weltfigur R-07 16-fach (256 × 384), Grund N6
  const welt = Img.read(join(Z, 'art/src/zahlenheim/lehrkraft/zh_lk_herr-winkel_idle-s-0.png'));
  const abgleich = new Img(512 + 32 + 256 + 32, 512 + 32);
  abgleich.rect(0, 0, abgleich.w, abgleich.h, 'N6');
  abgleich.blit(img.scale(4), 16, 16);
  abgleich.blit(welt.scale(16), 512 + 32 + 0, 16 + 64);
  abgleich.write(join(Z, REF_REL, 'r08_abgleich-weltfigur.png'));
  img.write(join(Z, REF_REL, 'vorschau/zh_por_herr-winkel_v1_1x.png'));
}
