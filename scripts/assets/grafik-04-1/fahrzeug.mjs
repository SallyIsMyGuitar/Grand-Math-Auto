/**
 * GRAFIK-04.1 / 04.1.1, R-05: Kleinwagen in Draufsicht, Richtung r00 (Front nach Osten), Grundmaß 44 × 22
 * (Fahrzeugphysik), Rahmen 52 × 52, Anker (26, 26) = Fahrzeugmitte. Licht von Nordwesten; Schlagschatten der
 * Silhouette 2 px nach Südosten (N0, 35 %).
 *
 * Gestaltung nach klassischen Draufsicht-Fahrzeugsprites: gerundete Karosserie mit Taille an den Türen und
 * Kotflügelausbuchtungen über den Rädern (Radpartien), dunkles Glas mit Spiegelung, Dach mit Lichtkante,
 * Haubenfugen, Scheinwerfer, Rückleuchten, Außenspiegel.
 */
import { Img, dropShadow } from '../lib/image.mjs';

/** Farbsatz je Lackfarbe: lo (Schatten), base, hi (Lichtkante), spec (Glanzpunkt). */
export const LACK = {
  blau: { lo: 'W1', base: 'A4', hi: 'W3', spec: 'W4' },
};

const W = 44, H = 22;
/** Senkrechte Ausdehnung [oben, unten] je Spalte x (Silhouette). */
function spalte(x) {
  const ruck = [[3, 18], [2, 19], [1, 20]];
  const front = [[1, 20], [2, 19], [4, 17]];
  if (x <= 2) return ruck[x];
  if (x >= W - 3) return front[x - (W - 3)];
  const rad = (x >= 6 && x <= 11) || (x >= 32 && x <= 37); // Kotflügelausbuchtung
  if (rad) return [0, 21];
  const taille = x >= 16 && x <= 28;
  return taille ? [2, 19] : [1, 20];
}

export function kleinwagenR00(farbe = 'blau') {
  const { lo, base, hi, spec } = LACK[farbe];
  const car = new Img(W, H);
  const inside = (x, y) => x >= 0 && x < W && y >= spalte(x)[0] && y <= spalte(x)[1];
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (inside(x, y)) {
    const [t, b] = spalte(x);
    car.set(x, y, y >= b - 2 ? lo : y === t + 1 && (x <= 9 || x >= 33) ? hi : base);
  }
  // Radpartien: dunkler Radlauf an der Ausbuchtung, Reifenflanke sichtbar
  for (const x0 of [6, 32]) for (let x = x0; x <= x0 + 5; x++) {
    car.set(x, 1, x === x0 || x === x0 + 5 ? lo : 'N1');
    car.set(x, 20, 'N1');
    if (x > x0 && x < x0 + 5) { car.set(x, 2, lo); car.set(x, 19, 'N1'); }
  }
  // Glaszelle: Heckscheibe x 11–13, Dach x 14–25, Frontscheibe x 26–32 (zur Haube hin breiter)
  const glas = (x, y, gx0) => car.set(x, y, (x - gx0 + y) % 6 === 0 ? 'B2' : 'B1');
  for (let x = 11; x <= 13; x++) for (let y = 5; y <= 16; y++) glas(x, y, 11);
  for (let x = 26; x <= 32; x++) { const i = x <= 27 ? 1 : 0; for (let y = 4 + i; y <= 17 - i; y++) glas(x, y, 26); }
  for (let x = 14; x <= 25; x++) {
    car.set(x, 4, 'B2'); car.set(x, 17, 'B1'); // Seitenscheiben
    for (let y = 5; y <= 16; y++) car.set(x, y, y === 5 ? hi : y >= 15 ? lo : base);
  }
  for (let y = 5; y <= 16; y++) { car.set(14, y, y <= 6 ? base : lo); car.set(25, y, lo); } // Säulen
  car.set(20, 4, base); car.set(20, 17, lo); // B-Säule
  for (const [x, y] of [[14, 5], [25, 5], [14, 16], [25, 16]]) car.set(x, y, 'B1'); // gerundete Dachecken
  car.set(17, 6, spec); car.set(18, 6, spec);
  car.set(30, 6, 'W4'); car.set(29, 7, 'W4'); car.set(12, 6, 'W4');
  // Haube: zwei Fugen, Glanzpunkt; Kofferraum: Fuge zur Heckscheibe
  for (let x = 34; x <= 40; x++) { car.set(x, 6, lo); car.set(x, 15, lo); }
  car.set(36, 3, spec); car.set(37, 3, spec); car.set(5, 3, spec);
  for (let y = 4; y <= 17; y++) car.set(10, y, lo);
  // Front: Scheinwerfer, Kühlergrill; Heck: Rückleuchten, Stoßfänger
  for (const y of [3, 4, 5, 16, 17, 18]) car.set(42, y, y === 3 || y === 18 ? 'N7' : 'N8');
  for (let y = 7; y <= 14; y++) car.set(42, y, 'N2');
  for (const y of [3, 4, 5, 16, 17, 18]) car.set(1, y, y === 5 || y === 16 ? 'R2' : 'A2');
  for (let y = 7; y <= 14; y++) car.set(1, y, 'N2');
  // Außenspiegel
  for (const x of [26, 27]) { car.set(x, 1, 'N0'); car.set(x, 20, 'N0'); }
  // Kontur um die Silhouette (ohne Spiegel)
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    if (!inside(x, y)) continue;
    if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) car.set(x, y, 'N0');
  }
  for (const x of [26, 27]) { car.set(x, 1, 'N0'); car.set(x, 20, 'N0'); }
  const frame = new Img(52, 52);
  frame.blit(car, 4, 15);
  return dropShadow(frame, 2, 2);
}
