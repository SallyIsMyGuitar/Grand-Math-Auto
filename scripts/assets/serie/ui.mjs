/**
 * GRAFIK-04.2, D-06 und U-01 bis U-05: Schilder und UI-Grafiken. Schrift: Press Start 2P (SIL Open Font License 1.1,
 * unverändert, art/schrift/press-start-2p/), Rasterschrift auf 8-px-Gitter; ImageMagick rendert sie ohne
 * Kantenglättung pixelgenau. Nur für Titel, kurze Überschriften und Gebäudeschilder (GR-07, AP-E09); Fließtext,
 * Dialoge und Mathematik bleiben in der bestehenden Schrift.
 */
import { join } from 'node:path';
import { Img, im } from '../lib/image.mjs';
import { ROOT } from '../lib/pfade.mjs';
import { rollen } from './werkzeug.mjs';

export const SCHRIFT = 'art/schrift/press-start-2p/PressStart2P-Regular.ttf';

/** Text als Maske (true = Glyphenpixel), 8 px Rastergröße. */
export function textMaske(text) {
  const raw = im('convert', ['-background', 'black', '-fill', 'white', '-font', join(ROOT, SCHRIFT), '-pointsize', '8', '-density', '72',
    '+antialias', `label:${text}`, '-depth', '8', 'gray:-'], { maxBuffer: 1 << 24 });
  const geo = im('convert', ['-background', 'black', '-fill', 'white', '-font', join(ROOT, SCHRIFT), '-pointsize', '8', '-density', '72',
    '+antialias', `label:${text}`, '-format', '%w %h', 'info:-']).toString().trim().split(' ').map(Number);
  const [w, h] = geo;
  if (raw.length !== w * h) throw new Error(`Schriftbild unerwartet: ${text}`);
  return { w, h, an: (x, y) => x >= 0 && y >= 0 && x < w && y < h && raw[y * w + x] > 127 };
}

/**
 * D-06 Schild (Höhe 12, Breite nach Text): Holzrahmen E1 mit Lichtkante, Grund N8, Schrift N1. Rathaus mit
 * Messingrand (E4). Lesbar ab 1× (8-px-Rasterschrift).
 */
export function schild(text, rand = 'E1') {
  const m = textMaske(text);
  // Rasterschrift: Glyphen in Zeilen 0–6 (Versalhöhe 7) bzw. bis 8 mit Unterlänge – auf 12 px Höhe einpassen
  let y0 = Infinity, y1 = -1;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.an(x, y)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const W = m.w + 5, H = 12, img = new Img(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const aussen = x === 0 || y === 0 || x === W - 1 || y === H - 1;
    const innen = x === 1 || y === 1 || x === W - 2 || y === H - 2;
    img.set(x, y, aussen ? 'N0' : innen ? (x === 1 || y === 1 ? (rand === 'E1' ? 'E3' : 'E4') : rand) : 'N8');
  }
  const oy = Math.floor((H - (y1 - y0 + 1)) / 2) - y0;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.an(x, y) && img.inside(x + 3, y + oy)) img.set(x + 3, y + oy, 'N1');
  return img;
}

/** U-01 Panelrahmen 24 × 24 (9-Slice, Ecken 8 px): Rahmen N0/N2 mit Lichtkante N4, Fläche N1, Eckniete N5. */
export function panel() {
  const rows = [];
  for (let y = 0; y < 24; y++) {
    let r = '';
    for (let x = 0; x < 24; x++) {
      const d = Math.min(x, y, 23 - x, 23 - y);
      const ecke = (x === 0 || x === 23) && (y === 0 || y === 23);
      if (ecke) { r += '.'; continue; }
      r += d === 0 ? 'K' : d === 1 ? (x === 1 || y === 1 ? 'l' : 'm') : d === 2 ? 'k' : 'f';
    }
    rows.push(r);
  }
  const img = rollen(rows, { l: 'N4', m: 'N2', k: 'N0', f: 'N1' });
  for (const [x, y] of [[4, 4], [19, 4], [4, 19], [19, 19]]) { img.set(x, y, 'N5'); img.set(x + 1, y + 1, 'N2'); }
  return img;
}

/** U-02 Aktionstaste 24 × 24 (9-Slice), Zustände normal, gedrückt, gesperrt: Akzent A1 mit Licht und Kante. */
export function taste(zustand = 'normal') {
  const f = { normal: ['N8', 'A1', 'A6', 'E2'], gedrueckt: ['A1', 'A6', 'E3', 'E2'], gesperrt: ['N6', 'N5', 'N4', 'N3'] }[zustand];
  const rows = [];
  for (let y = 0; y < 24; y++) {
    let r = '';
    for (let x = 0; x < 24; x++) {
      const ecke = (x === 0 || x === 23) && (y === 0 || y === 23);
      if (ecke) { r += '.'; continue; }
      const d = Math.min(x, y, 23 - x, 23 - y);
      const unten = zustand !== 'gedrueckt' && y >= 20 && d >= 1; // Tastensockel (Tiefe 2 px)
      r += d === 0 ? 'K' : unten ? 'u' : d === 1 ? (x === 1 || y === 1 ? 'l' : 's') : 'b';
    }
    rows.push(r);
  }
  return rollen(rows, { l: f[0], b: f[1], s: f[2], u: f[3] });
}

/**
 * U-03 Joystick: Basis 70 × 70 und Knopf 30 × 30 (2× ganzzahlig = HUD-Maße 140 und 60 CSS-Pixel). Binäre
 * Transparenz: Die Basis ist ein Ring mit Richtungsmarken (innen durchsichtig), der Knopf eine gewölbte Scheibe.
 */
export function joystickBasis() {
  const N = 70, c = (N - 1) / 2, img = new Img(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = Math.hypot(x - c, y - c);
    let id = null;
    if (r <= 34.6 && r > 33.4) id = 'N0';
    else if (r <= 33.4 && r > 31) id = (x - c) + (y - c) < 0 ? 'N7' : 'N5';
    else if (r <= 31 && r > 30) id = 'N0';
    if (id) img.set(x, y, id);
  }
  // Richtungsmarken (Dreiecke) innen
  const marke = rollen(['..K..', '.KaK.', 'KaaaK', 'KKKKK'], { a: 'N7' });
  const blit = (m, x, y) => img.blit(m, x, y);
  blit(marke, 32, 4);
  const unten = new Img(5, 4); for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { const [r, g, b, a] = marke.rgba(x, 3 - y); if (a) { const i = (y * 5 + x) * 4; unten.d.set([r, g, b, a], i); } }
  blit(unten, 32, 62);
  const links = new Img(4, 5), rechts = new Img(4, 5);
  for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) {
    const s = marke.rgba(y, x); if (s[3]) links.d.set(s, (y * 4 + x) * 4);
    const t = marke.rgba(y, 3 - x); if (t[3]) rechts.d.set(t, (y * 4 + x) * 4);
  }
  blit(links, 4, 32); blit(rechts, 62, 32);
  return img;
}
export function joystickKnopf() {
  const N = 30, c = (N - 1) / 2, img = new Img(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - c, dy = y - c, r = Math.hypot(dx, dy);
    if (r > 14.6) continue;
    const l = -(dx + dy) / 14;
    img.set(x, y, r > 13.4 ? 'N0' : r > 12 ? (l > 0 ? 'N8' : 'N5') : l > 0.6 ? 'N8' : l > -0.3 ? 'N7' : 'N6');
  }
  return img;
}

/** U-04 Gesprächshinweis 16 × 16: Sprechblase mit drei Punkten (Kontur N0, Fläche N8, Schattenkante N6). */
export function gespraechshinweis() {
  return rollen([
    '................',
    '..KKKKKKKKKKKK..',
    '.KaaaaaaaaaaaaK.',
    'KaaaaaaaaaaaaabK',
    'KaaaaaaaaaaaaabK',
    'KaaKKaaKKaaKKabK',
    'KaaKKaaKKaaKKabK',
    'KaaaaaaaaaaaaabK',
    'KaaaaaaaaaaaaabK',
    '.KbbbbbbbbbbbbK.',
    '..KKKKaaKKKKKK..',
    '.....KabK.......',
    '.....KbK........',
    '.....KK.........',
    '................',
    '................',
  ], { a: 'N8', b: 'N6' });
}

/** U-05 Titelschrift-Probe (Abnahmebild): Text in Schrift mit Kontur, nur als Muster. */
export function titelProbe(text) {
  const m = textMaske(text), W = m.w + 4, H = m.h + 4, img = new Img(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (m.an(x - 2, y - 2)) img.set(x, y, 'A1');
    else if ([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]].some(([dx, dy]) => m.an(x - 2 - dx, y - 2 - dy))) img.set(x, y, 'N0');
  }
  return img;
}
