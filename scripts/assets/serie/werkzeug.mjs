/**
 * GRAFIK-04.2 – Hilfsfunktionen der Serienproduktion: Umfärben per Rampentausch, Transponieren, Spiegeln, Drehen um
 * 90°, Einfärben von Rollenrastern und automatische Schattierung (Licht von Nordwesten). Alle Funktionen arbeiten
 * auf Palettenfarben und erzeugen deterministisch dieselben Pixel.
 */
import { Img } from '../lib/image.mjs';
import { RGB_TO_ID } from '../lib/palette.mjs';

/** Paletten-ID eines deckenden Pixels (sonst null). */
export function idAt(img, x, y) {
  const [r, g, b, a] = img.rgba(x, y);
  return a === 255 ? RGB_TO_ID.get(`${r},${g},${b}`) ?? null : null;
}

/** Rampentausch: ersetzt Palettenfarben nach map (ID → ID); Schatten und Transparenz bleiben. */
export function umfaerben(img, map) {
  const o = new Img(img.w, img.h);
  o.d.set(img.d);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const id = idAt(img, x, y);
    if (id && map[id]) o.set(x, y, map[id]);
  }
  return o;
}

/** Transponiert (x ↔ y). Licht von Nordwesten bleibt dabei Licht von Nordwesten. */
export function transponieren(img) {
  const o = new Img(img.h, img.w);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const s = (y * img.w + x) * 4, t = (x * o.w + y) * 4;
    o.d.set(img.d.subarray(s, s + 4), t);
  }
  return o;
}

/** Spiegelt waagrecht. */
export function spiegelnX(img) {
  const o = new Img(img.w, img.h);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const s = (y * img.w + x) * 4, t = (y * img.w + img.w - 1 - x) * 4;
    o.d.set(img.d.subarray(s, s + 4), t);
  }
  return o;
}

/** Spiegelt senkrecht. */
export function spiegelnY(img) {
  const o = new Img(img.w, img.h);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const s = (y * img.w + x) * 4, t = ((img.h - 1 - y) * img.w + x) * 4;
    o.d.set(img.d.subarray(s, s + 4), t);
  }
  return o;
}

/** Dreht um k · 90° im Uhrzeigersinn (pixelgenau). */
export function drehen90(img, k = 1) {
  let o = img;
  for (let n = 0; n < ((k % 4) + 4) % 4; n++) o = spiegelnX(transponieren(o));
  return o;
}

/** Ausschnitt (x, y, w, h) als neues Bild. */
export function ausschnitt(img, x0, y0, w, h) {
  const o = new Img(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!img.inside(x0 + x, y0 + y)) continue;
    const s = ((y0 + y) * img.w + x0 + x) * 4;
    o.d.set(img.d.subarray(s, s + 4), (y * w + x) * 4);
  }
  return o;
}

/** Entfernt Schattenpixel (nur deckende Pixel bleiben). */
export function ohneSchatten(img) {
  const o = new Img(img.w, img.h);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.alpha(x, y) === 255) {
    const i = (y * img.w + x) * 4;
    o.d.set(img.d.subarray(i, i + 4), i);
  }
  return o;
}

/**
 * Rollenraster einfärben mit automatischer Schattierung: rows (Zeichenketten), legend: Zeichen → Rolle
 * { hi, base, lo } bzw. Paletten-ID (ohne Schattierung). '.' transparent. Ein Pixel einer schattierten Rolle wird
 * hell (hi), wenn sein Nachbar im Norden oder Westen nicht zur Rolle gehört, dunkel (lo), wenn der Nachbar im Süden
 * oder Osten nicht dazugehört (Licht von Nordwesten), sonst base. Kontur: Zeichen 'K' (N0).
 */
export function rollen(rows, legend) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length));
  const ch = (x, y) => (y >= 0 && y < h && x >= 0 && x < w ? rows[y][x] ?? '.' : '.');
  const img = new Img(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = ch(x, y);
    if (c === '.' || c === ' ') continue;
    if (c === 'K') { img.set(x, y, 'N0'); continue; }
    const r = legend[c];
    if (!r) throw new Error(`Zeichen ohne Rolle: '${c}' (Zeile ${y})`);
    if (typeof r === 'string') { img.set(x, y, r); continue; }
    const nw = ch(x - 1, y) !== c || ch(x, y - 1) !== c, se = ch(x + 1, y) !== c || ch(x, y + 1) !== c;
    img.set(x, y, nw && !se ? r.hi : se && !nw ? r.lo : r.base);
  }
  return img;
}

/** Setzt um deckende Pixel eine 1-px-Kontur N0 (8er-Nachbarschaft nach außen). */
export function kontur(img, farbe = 'N0') {
  const o = new Img(img.w, img.h);
  o.d.set(img.d);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    if (img.alpha(x, y) === 255) continue;
    let n = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (img.alpha(x + dx, y + dy) === 255) n = true;
    if (n) o.set(x, y, farbe);
  }
  return o;
}

/** Deterministischer Hash 0…1 je ganzzahliger Position und Startwert. */
export function hash3(a, b, c = 0) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
