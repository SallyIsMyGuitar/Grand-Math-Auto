/**
 * GRAFIK-04.2, K-02 und K-05 bis K-08: Bodenmaterialien und Auflagen der Serienproduktion. Asphalt (K-01),
 * Marktplatzpflaster (K-03) und Kleinpflaster (K-04) liegen mit je vier Varianten bereits als freigegebene
 * Referenzassets vor (R-02, R-04) und werden unverändert übernommen.
 */
import { Img, rng } from '../lib/image.mjs';
import { gehweg, GRUPPE, teilen } from '../grafik-04-1/boden.mjs';

const T = 16;
const mod = (v, n) => ((v % n) + n) % n;

/** K-02 Gehwegplatten v2–v4 (v1 = R-03): gleicher Plattenverband, andere Körnung. */
export const GEHWEG_SEEDS = { v2: 44, v3: 47, v4: 53 };
export const gehwegVariante = (v) => gehweg(GEHWEG_SEEDS[v]);

/**
 * K-05 Bordsteinkanten (12): Gehweg innen, Fahrbahn auf den genannten Seiten. Kante je Seite: Fuge S2 zum Gehweg,
 * Bordsteinoberkante N6 (Stoßfugen N5 alle 8 px), zur Fahrbahn Rinne bzw. Schattenkante. Licht von Nordwesten: Auf
 * der Süd- und Ostseite wirft der Bordstein einen dunklen Rand N2 auf die Rinne, auf der Nord- und Westseite liegt
 * eine helle Stirnkante N7 im Licht.
 * Typen: Kanten n, o, s, w; Außenecken no, so, sw, nw (Fahrbahn auf zwei Seiten); Innenecken no-i, so-i, sw-i, nw-i
 * (Fahrbahn nur in der Ecke).
 */
export const BORDSTEIN_TYPEN = ['n', 'o', 's', 'w', 'no', 'so', 'sw', 'nw', 'no-i', 'so-i', 'sw-i', 'nw-i'];
export function bordstein(typ) {
  const img = gehweg(43 + BORDSTEIN_TYPEN.indexOf(typ));
  const innen = typ.endsWith('-i'), seiten = innen ? '' : typ;
  // Abstand zum Rand je Seite: 0 Stirnkante/Rinne, 1 Oberkante, 2 Fuge
  const band = (d, joint) => (d === 0 ? null : d === 1 ? (joint ? 'N5' : 'N6') : 'S2');
  const setze = (x, y, id) => id && img.set(x, y, id);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const ab = { n: y, s: T - 1 - y, w: x, o: T - 1 - x };
    let best = null;
    for (const s of seiten) {
      const d = ab[s];
      if (d > 2) continue;
      const along = s === 'n' || s === 's' ? x : y;
      const id = d === 0 ? (s === 'n' || s === 'w' ? 'N7' : 'N2') : band(d, along % 8 === 7);
      if (best === null || d < best.d) best = { d, id };
    }
    if (innen) {
      const ecke = { 'no-i': [T - 1 - x, y], 'so-i': [T - 1 - x, T - 1 - y], 'sw-i': [x, T - 1 - y], 'nw-i': [x, y] }[typ];
      const d = Math.max(ecke[0], ecke[1]);
      if (d <= 2) {
        const dunkel = typ === 'so-i' || typ === 'no-i' && ecke[0] <= ecke[1] || typ === 'sw-i' && ecke[1] <= ecke[0];
        best = { d, id: d === 0 ? (dunkel ? 'N2' : 'N7') : band(d, false) };
      }
    }
    if (best) setze(x, y, best.id);
  }
  return img;
}

/**
 * K-06 Stellplatzmarkierung (Auflage über Asphalt, transparent, N7) in Nord-Süd-Richtung, 32 × 16 je Teil (GRAFIK-04.2.1).
 * Maße aus dem RenderModel: Umriss 30 × 52 mit Strichbreite 2 (mittig auf der Kante) = 32 px Außenbreite. Anfang
 * (Querstrich oben und beide Seiten), Mitte (beide Seiten, in Längsrichtung kachelbar), Ende (Querstrich unten und beide
 * Seiten). Die Komposition setzt die Teile lückenlos auf die Außenhöhe 54 (Mitte bei Bedarf beschnitten).
 */
export const PARKBUCHT_BREITE = 32;
export function parkbucht(teil) {
  const img = new Img(PARKBUCHT_BREITE, T);
  img.rect(0, 0, 2, T, 'N7');
  img.rect(PARKBUCHT_BREITE - 2, 0, 2, T, 'N7');
  if (teil === 'anfang') img.rect(0, 0, PARKBUCHT_BREITE, 2, 'N7');
  if (teil === 'ende') img.rect(0, T - 2, PARKBUCHT_BREITE, 2, 'N7');
  return img;
}

/** K-07 Poller 8 × 8: runder Stahlpfosten (Durchmesser 6) mit Lichtkante und Schatten 1 px nach Südosten. */
export function poller() {
  const legend = { K: 'N0', L: 'N6', M: 'N4', N: 'N3', o: 'N7' };
  const raster = [
    '.KKKK...',
    'KoLMMK..',
    'KLMMNK..',
    'KMMNNK..',
    'KMNNNK..',
    '.KKKK...',
    '........',
    '........',
  ];
  const img = new Img(8, 8);
  raster.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') img.set(x, y, legend[c]); }));
  const out = new Img(8, 8);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (img.alpha(x, y) === 255) out.shadow(x + 1, y + 1);
  out.blit(img, 0, 0);
  return out;
}

/**
 * K-08 Rasen (im Ausschnitt laut RenderModel sichtbar: Grundfläche „gras“ in schmalen Restflächen zwischen Gassen
 * und Gebäuden). Kachelgruppe 2 × 2 auf dem Torus 32 × 32: Grasbüschel in G3 mit Lichtspitzen G4 und Schattenfuß G2
 * auf ruhiger Fläche G3/G2, vereinzelt G5-Halme.
 */
export function rasen(seed = 61) {
  const N = GRUPPE, r = rng(seed), img = new Img(N, N);
  const n = Array.from({ length: N * N }, () => r());
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let s = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += n[mod(y + j, N) * N + mod(x + i, N)];
    img.set(x, y, s / 9 < 0.4 ? 'G2' : 'G3');
  }
  const bueschel = Array.from({ length: 34 }, () => [Math.floor(r() * N), Math.floor(r() * N), r()]);
  for (const [bx, by, t] of bueschel) {
    img.set(mod(bx, N), mod(by, N), t > 0.85 ? 'G5' : 'G4');
    img.set(mod(bx + 1, N), mod(by + 1, N), 'G2');
    if (t > 0.5) img.set(mod(bx - 1, N), mod(by + 1, N), 'G4');
  }
  return img;
}
export { teilen };
