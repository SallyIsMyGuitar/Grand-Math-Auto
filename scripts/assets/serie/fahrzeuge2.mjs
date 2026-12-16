/**
 * F-1 (F-E1, 16.12.2026): weitere Fahrzeuge in Draufsicht, Richtung r00 (Front nach Osten), 32 Richtungen wie V-01.
 * Gestaltung wie R-05: geschlossene Außenkontur N0, Licht von Nordwesten (Lichtkante oben, Schattenseite unten),
 * Front hell, Heck dunkler, Schlagschatten der Silhouette 2 px nach Südosten. Nur Palette v2, keine Markenanlehnung.
 *
 * Arten (Grundmaß = Fahrzeugphysik bzw. Verkehr, Rahmen quadratisch, Anker = Rahmenmitte = Fahrzeugmitte):
 *   lieferwagen  48 × 22, Rahmen 56  Kastenwagen, Kabine blau, Kasten hell
 *   bus          72 × 24, Rahmen 80  Stadtbus, rot mit hellem Dach
 *   traktor      34 × 20, Rahmen 44  roter Traktor mit großen Hinterrädern und Kabinendach
 *   fahrrad      22 × 12, Rahmen 28  Fahrrad mit Spielfigur (rote Jacke, wie F-01), während der Fahrt
 *   fahrrad-leer 22 × 12, Rahmen 28  abgestelltes Fahrrad ohne Fahrerin bzw. Fahrer
 */
import { Img, dropShadow } from '../lib/image.mjs';
import { idAt, ohneSchatten } from './werkzeug.mjs';

export const FAHRZEUGARTEN = {
  lieferwagen: { w: 48, h: 22, rahmen: 56 },
  bus: { w: 72, h: 24, rahmen: 80 },
  traktor: { w: 34, h: 20, rahmen: 44 },
  fahrrad: { w: 22, h: 12, rahmen: 28 },
  'fahrrad-leer': { w: 22, h: 12, rahmen: 28 },
};

/** Rechteck füllen (inklusive Grenzen). */
function fill(img, x0, y0, x1, y1, id) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) img.set(x, y, id);
}

/** Geschlossene Außenkontur N0 um alle deckenden Pixel (4er-Nachbarschaft), Spiegel/Anbauten eingeschlossen. */
function kontur(img) {
  const o = new Img(img.w, img.h);
  o.d.set(img.d);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    if (img.alpha(x, y) !== 255) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => img.alpha(x + dx, y + dy) !== 255)) {
      const id = idAt(img, x, y);
      if (id !== 'N0' && id !== 'N1') o.set(x, y, 'N0');
    }
  }
  return o;
}

/** Gerundete Karosserie: Ecken um r Pixel abgeschrägt. */
function karosserie(img, x0, y0, x1, y1, r, base, hi, lo) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = Math.min(x - x0, x1 - x), dy = Math.min(y - y0, y1 - y);
    if (dx + dy < r) continue;
    img.set(x, y, y <= y0 + 1 ? hi : y >= y1 - 2 ? lo : base);
  }
}

function lieferwagen() {
  const { w: W, h: H } = FAHRZEUGARTEN.lieferwagen;
  const c = new Img(W, H);
  // Räder (seitlich sichtbar)
  for (const x0 of [6, 36]) { fill(c, x0, 0, x0 + 5, 0, 'N1'); fill(c, x0, H - 1, x0 + 5, H - 1, 'N1'); }
  // Kasten hell (Heck x 0–33), Dach mit Rippen
  karosserie(c, 0, 1, 33, H - 2, 2, 'N7', 'N8', 'N5');
  for (const x of [8, 16, 24]) for (let y = 3; y <= H - 4; y++) c.set(x, y, 'N6');
  for (let y = 4; y <= H - 5; y++) c.set(1, y, 'N5'); // Hecktüren-Fuge
  c.set(1, 3, 'R2'); c.set(1, H - 4, 'R2');
  // Kabine blau (x 33–47), Frontscheibe, Haube
  karosserie(c, 33, 1, W - 1, H - 2, 3, 'A4', 'W3', 'W1');
  for (let x = 35; x <= 40; x++) { const i = x <= 36 ? 1 : 0; for (let y = 4 + i; y <= H - 5 - i; y++) c.set(x, y, (x + y) % 5 === 0 ? 'B2' : 'B1'); }
  c.set(38, 5, 'W4'); c.set(37, 6, 'W4');
  for (let x = 42; x <= 45; x++) { c.set(x, 6, 'W1'); c.set(x, H - 7, 'W1'); }
  // Scheinwerfer, Grill
  for (const y of [3, 4, H - 5, H - 4]) c.set(W - 1, y, 'N8');
  for (let y = 7; y <= H - 8; y++) c.set(W - 1, y, 'N2');
  // Außenspiegel
  c.set(36, 0, 'N0'); c.set(36, H - 1, 'N0');
  return c;
}

function bus() {
  const { w: W, h: H } = FAHRZEUGARTEN.bus;
  const c = new Img(W, H);
  for (const x0 of [8, 54]) { fill(c, x0, 0, x0 + 6, 0, 'N1'); fill(c, x0, H - 1, x0 + 6, H - 1, 'N1'); }
  karosserie(c, 0, 1, W - 1, H - 2, 2, 'R3', 'R4', 'R2');
  // Helles Dach mit Lüftungsklappen, Fensterband seitlich
  fill(c, 4, 4, W - 8, H - 5, 'N6');
  for (let x = 4; x <= W - 8; x++) { c.set(x, 4, 'N7'); c.set(x, H - 5, 'N5'); }
  for (const x of [14, 30, 46]) { fill(c, x, 8, x + 5, H - 9, 'N5'); fill(c, x, 8, x + 5, 8, 'N4'); }
  for (let x = 4; x <= W - 8; x++) if (x % 8 !== 0) { c.set(x, 2, 'B1'); c.set(x, H - 3, 'B1'); }
  // Frontscheibe, Ziel-Anzeige
  for (let x = W - 6; x <= W - 3; x++) for (let y = 3; y <= H - 4; y++) c.set(x, y, (x + y) % 5 === 0 ? 'B2' : 'B1');
  c.set(W - 5, 4, 'W4'); c.set(W - 4, 5, 'W4');
  for (let y = 8; y <= H - 9; y++) c.set(W - 7, y, 'A1');
  // Scheinwerfer, Rückleuchten
  for (const y of [3, H - 4]) { c.set(W - 1, y, 'N8'); c.set(0, y, 'A2'); }
  for (let y = 6; y <= H - 7; y++) c.set(0, y, 'N2');
  c.set(W - 6, 0, 'N0'); c.set(W - 6, H - 1, 'N0');
  return c;
}

function traktor() {
  const { w: W, h: H } = FAHRZEUGARTEN.traktor;
  const c = new Img(W, H);
  // Große Hinterräder (x 2–11) und kleine Vorderräder (x 25–30) außen an der Karosserie
  for (const [x0, x1, t] of [[2, 11, 0], [25, 30, 2]]) {
    fill(c, x0, t, x1, t + 3, 'N1');
    fill(c, x0, H - 4 - t, x1, H - 1 - t, 'N1');
    for (let x = x0 + 1; x < x1; x += 2) { c.set(x, t, 'N2'); c.set(x, H - 1 - t, 'N2'); }
  }
  // Schmale Motorhaube vorn (x 18–33), breitere Kabine hinten (x 1–17)
  karosserie(c, 18, 6, W - 1, H - 7, 1, 'R3', 'R4', 'R2');
  for (let x = 20; x <= W - 3; x += 3) c.set(x, 9, 'R2');
  c.set(W - 1, 7, 'N8'); c.set(W - 1, H - 8, 'N8');
  // Auspuff
  c.set(20, 7, 'N0'); c.set(20, 8, 'N2');
  karosserie(c, 1, 4, 17, H - 5, 2, 'R3', 'R4', 'R2');
  // Kabinendach hell mit Lichtkante
  fill(c, 3, 6, 15, H - 7, 'N6');
  for (let x = 3; x <= 15; x++) { c.set(x, 6, 'N7'); c.set(x, H - 7, 'N5'); }
  c.set(5, 7, 'N8'); c.set(6, 7, 'N8');
  return c;
}

function fahrrad(mitFahrer = true) {
  const { w: W, h: H } = FAHRZEUGARTEN.fahrrad;
  const c = new Img(W, H);
  const m = Math.floor(H / 2);
  // Räder vorn und hinten, Rahmen, Lenker
  fill(c, 0, m - 1, 6, m, 'N1');
  fill(c, W - 7, m - 1, W - 1, m, 'N1');
  fill(c, 5, m - 2, W - 6, m + 1, 'A3'); // grüner Rahmen, 4 px breit (nach der Kontur 2 px sichtbar)
  fill(c, W - 8, 1, W - 8, H - 2, 'N2');
  c.set(W - 8, 1, 'N1'); c.set(W - 8, H - 2, 'N1');
  if (!mitFahrer) {
    // Sattel und Gepäckträger
    fill(c, 7, m - 1, 9, m, 'N1');
    fill(c, 3, m - 2, 6, m + 1, 'N5');
    c.set(W - 1, m - 1, 'N8');
    c.set(0, m, 'A2');
    return c;
  }
  // Fahrerin bzw. Fahrer: Schultern in roter Jacke (wie F-01), Arme zum Lenker, Kopf mit Haaren
  karosserie(c, 6, 0, 12, H - 1, 2, 'R3', 'R4', 'R2');
  fill(c, 13, 2, W - 9, 3, 'R3');
  fill(c, 13, H - 4, W - 9, H - 3, 'R2');
  fill(c, 8, 3, 12, H - 4, 'H2');
  c.set(9, 4, 'H3'); c.set(10, 4, 'H3');
  c.set(W - 1, m - 1, 'N8');
  c.set(0, m, 'A2');
  return c;
}

const MASTER = { lieferwagen, bus, traktor, fahrrad: () => fahrrad(true), 'fahrrad-leer': () => fahrrad(false) };

/** Richtung r00 einer Art im Rahmen (Fahrzeugmitte in der Rahmenmitte), mit Kontur und Schatten. */
export function fahrzeugR00(art) {
  const { w, h, rahmen } = FAHRZEUGARTEN[art];
  const frame = new Img(rahmen, rahmen);
  frame.blit(kontur(MASTER[art]()), Math.floor((rahmen - w) / 2), Math.floor((rahmen - h) / 2));
  return dropShadow(frame, 2, 2);
}

/** Richtung k (0–31) wie V-01: Drehung mit 4 × 4 Abtastpunkten, Mehrheitswert, Kontur neu, Schatten neu. */
export function fahrzeug(art, richtung) {
  const quelle = ohneSchatten(fahrzeugR00(art));
  const R = quelle.w, C = R / 2;
  if (richtung === 0) return fahrzeugR00(art);
  const theta = (richtung * Math.PI * 2) / 32, c = Math.cos(-theta), s = Math.sin(-theta);
  const out = new Img(R, R);
  for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) {
    const zaehl = new Map();
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const dx = x + (i + 0.5) / 4 - C, dy = y + (j + 0.5) / 4 - C;
      const sx = Math.floor(C + dx * c - dy * s + 1e-9), sy = Math.floor(C + dx * s + dy * c + 1e-9);
      const id = sx >= 0 && sy >= 0 && sx < R && sy < R ? idAt(quelle, sx, sy) : null;
      zaehl.set(id, (zaehl.get(id) || 0) + 1);
    }
    const leer = zaehl.get(null) || 0;
    zaehl.delete(null);
    if (leer >= 8 || zaehl.size === 0) continue;
    const best = [...zaehl.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
    out.set(x, y, best);
  }
  return dropShadow(kontur(out), 2, 2);
}

/** Bild-IDs aller neuen Fahrzeugbilder (Reihenfolge = Atlasreihenfolge). */
export const FAHRZEUG2_IDS = Object.keys(FAHRZEUGARTEN).flatMap((art) =>
  Array.from({ length: 32 }, (_, k) => `shared_veh_${art}_r${String(k).padStart(2, '0')}`));
