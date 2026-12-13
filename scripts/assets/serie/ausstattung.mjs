/**
 * GRAFIK-04.2, A-01 bis A-05: Stadtmobiliar des Marktplatzes in Draufsicht. Darstellungsmaße aus der Karte
 * (Marktstand 44 × 30, Brunnen 52 × 52, Laterne 10 × 10, Bank 34 × 16), Anker (0, 0) = linke obere Ecke des
 * Darstellungsrechtecks; der Rahmen ist um den Schlagschatten größer (Prüfregel: versetzte Silhouette, kein Beschnitt).
 * Collider bleiben unverändert (GR-12).
 */
import { Img, dropShadow } from '../lib/image.mjs';
import { rollen, transponieren } from './werkzeug.mjs';

function rahmen(objekt, w, h, versatz) {
  const f = new Img(w, h);
  f.blit(objekt, 0, 0);
  return dropShadow(f, versatz, versatz);
}

/**
 * A-01 Marktstand 44 × 30 (Rahmen 48 × 34, Schatten 3 px): gestreiftes Sonnendach (Streifen 4 px in Nord-Süd-
 * Richtung, Stoff hell N8/N7 und Farbe), Firstfalte, zur Marktseite (Süden) überstehender Volant mit Bogenkante,
 * darunter die Holzkante des Tischs mit Auslage. variante 0 = rot (A2), 1 = grün (A3) – wie die Karte.
 */
export function marktstand(variante = 0) {
  const farbe = variante === 0 ? { a: 'A2', d: 'R2', l: 'R4' } : { a: 'A3', d: 'G3', l: 'G5' };
  const W = 44, H = 30, img = new Img(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const hell = Math.floor((x - 2) / 4) % 2 === 0;
    let id;
    if (y <= 21) {
      // Sonnendach: Nordhälfte im Licht, Südhälfte etwas dunkler, Firstfalte bei y = 10
      const nord = y < 10;
      id = hell ? (nord ? 'N8' : 'N7') : (nord ? farbe.l : farbe.a);
      if (y === 10) id = hell ? 'N6' : farbe.d;
      if (y >= 19) id = hell ? 'N6' : farbe.d; // Volant
      if (y === 21 && (x % 4 === 1 || x % 4 === 2)) id = 'N0';
    } else if (y <= 26) {
      // Tischkante mit Auslage (Brot, Obst – kleine Farbpunkte)
      id = y === 22 ? 'E2' : 'E3';
      if (y >= 23 && y <= 25 && x > 3 && x < W - 4) {
        const k = (x * 7 + y * 3) % 11;
        id = k === 0 ? 'A1' : k === 3 ? 'A6' : k === 6 ? (variante === 0 ? 'E4' : 'A3') : k === 8 ? 'A2' : 'E4';
      }
      if (y === 26) id = 'E2';
    } else id = (x <= 4 || x >= W - 5) && x % 39 <= 4 ? 'E1' : null; // Tischbeine
    if (id) img.set(x, y, id);
  }
  // Kontur
  const kont = new Img(W, H);
  kont.d.set(img.d);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (img.alpha(x, y) !== 255) continue;
    const rand = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => img.alpha(x + dx, y + dy) !== 255);
    if (rand) kont.set(x, y, 'N0');
  }
  return rahmen(kont, 48, 34, 3);
}

/**
 * A-02 Brunnen 52 × 52 (Rahmen 56 × 56, Schatten 2 px), 3 Animationsbilder (4/s): runder Steinrand aus Quadern
 * (Licht oben links), Wasserbecken W2/W3 mit wandernden Lichtreflexen W4, Mittelsäule mit Wasserschale und
 * Fontäne; die Bilder unterscheiden sich nur im Wasser.
 */
export function brunnen(bild = 0) {
  const N = 52, c = (N - 1) / 2, img = new Img(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - c, dy = y - c, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    let id = null;
    if (r <= 25.6) {
      if (r > 24.6) id = 'N0';
      else if (r > 19.5) {
        // Randquader: 16 Steine, Fugen N5, Licht nach Nordwesten
        const stein = Math.floor(((a + Math.PI) / (2 * Math.PI)) * 16 + 0.5) % 16;
        const fuge = Math.abs(((a + Math.PI) / (2 * Math.PI)) * 16 - Math.round(((a + Math.PI) / (2 * Math.PI)) * 16)) < 0.07;
        const licht = dx * -0.7 + dy * -0.7;
        id = fuge ? 'N5' : r > 23.6 ? (licht > 0 ? 'N7' : 'N5') : r < 20.5 ? 'N6' : (licht > 4 ? 'N8' : licht > -4 ? 'N7' : 'N6');
        if (!fuge && stein % 5 === 2 && r > 21 && r < 23) id = 'N6';
      } else if (r > 18.5) id = 'N0';
      else {
        // Wasser: dunkler Rand im Schatten des Beckenrands (oben links), Wellenringe
        const welle = Math.sin(r * 1.1 - bild * (2 * Math.PI / 3)) + 0.35 * Math.sin(a * 5 + bild * 2.1);
        id = r > 16.5 && dx + dy < 0 ? 'W1' : welle > 0.9 ? 'W3' : 'W2';
        const glanz = (Math.round(x * 3 + y * 5 + bild * 7) % 23) === 0 && r < 16 && r > 7;
        if (glanz) id = 'W4';
      }
    }
    if (r <= 6.6) id = r > 5.6 ? 'N0' : r > 3.8 ? (dx + dy < 0 ? 'N7' : 'N5') : 'W3';
    if (r <= 1.6) id = bild === 1 ? 'W4' : 'N8';
    if (id) img.set(x, y, id);
  }
  // Fontäne: Spritzer um die Schale, je Bild versetzt
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 2 * Math.PI + bild * 0.4, rr = 9 + ((k + bild) % 3);
    img.set(Math.round(c + Math.cos(a) * rr), Math.round(c + Math.sin(a) * rr), 'W4');
  }
  return rahmen(img, 56, 56, 2);
}

/** A-03 Laterne 10 × 10 (Rahmen 12 × 12, Schatten 2 px): runde Leuchte von oben, Dach N1, Glas warm (A1/E4). */
export function laterne() {
  const o = rollen([
    '..KKKKKK..',
    '.KaaabbbK.',
    'KaacccdbbK',
    'KacceedbbK',
    'KacceedbbK',
    'KaddddddbK',
    'KbbddddbbK',
    '.KbbbbbbK.',
    '..KKKKKK..',
    '..........',
  ], { a: 'N3', b: 'N1', c: 'N8', e: 'A1', d: 'E4' });
  return rahmen(o, 12, 12, 2);
}

/**
 * A-04 Bank 34 × 16 (Rahmen 36 × 18, Schatten 2 px), h: Lehne im Norden, Sitzlatten E3/E4 mit Fugen, Armlehnen
 * N2, geschlossene Kontur; v: transponiert (Lehne im Westen) – Licht bleibt im Nordwesten.
 */
export function bank(richtung = 'h') {
  const rows = [];
  for (let y = 0; y < 16; y++) {
    let r = '';
    for (let x = 0; x < 34; x++) {
      const rand = x === 0 || x === 33 || y === 0 || y === 15;
      if (rand) { r += 'K'; continue; }
      if (x <= 2 || x >= 31) { r += 'a'; continue; } // Armlehnen
      if (y <= 3) { r += y === 1 ? 'L' : 'l'; continue; } // Lehne
      if (y === 4) { r += 'K'; continue; }
      r += (y - 5) % 3 === 2 ? 'f' : (y - 5) % 3 === 0 ? 'L' : 'l';
    }
    rows.push(r);
  }
  const img = rollen(rows, { a: 'N2', L: 'E4', l: 'E3', f: 'E2' });
  const o = richtung === 'h' ? img : transponieren(img);
  return rahmen(o, o.w + 2, o.h + 2, 2);
}

/**
 * A-05 Zaun (Kirchplatz): Holzlattenzaun von oben, Auflage auf transparentem Grund. h 16 × 8 und v 8 × 16
 * (kachelbar in Zaunrichtung, Pfosten alle 8 px), Ecke 8 × 8. Der Zaunstreifen der Karte ist 8 px breit.
 */
export function zaun(teil = 'h') {
  const h = rollen([
    '................',
    'KKK.....KKK.....',
    'KaKKKKKKKaKKKKKK',
    'KabbbbbbKabbbbbb',
    'KcccccccKcccccccc'.slice(0, 16),
    'KKKKKKKKKKKKKKKK',
    '................',
    '................',
  ], { a: 'E4', b: 'E3', c: 'E2' });
  if (teil === 'h') return h;
  const v = transponieren(h);
  if (teil === 'v') return v;
  // Ecke (GRAFIK-04.2.1): Anschluss des waagrechten Zauns von Westen und des senkrechten nach Süden; zusammengesetzt aus
  // dem h-Teil (Spalten 0–5) und dem v-Teil (darüber), damit beide Zäune ohne Lücke und ohne Überstand nach Osten anschließen.
  const e = new Img(8, 8);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) if (h.alpha(x, y)) e.d.set(h.d.subarray((y * h.w + x) * 4, (y * h.w + x) * 4 + 4), (y * 8 + x) * 4);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (v.alpha(x, y)) e.d.set(v.d.subarray((y * v.w + x) * 4, (y * v.w + x) * 4 + 4), (y * 8 + x) * 4);
  return e;
}
