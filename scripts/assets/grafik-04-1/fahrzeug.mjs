/**
 * GRAFIK-04.1, R-05: Kleinwagen in Draufsicht, Richtung r00 (Front nach Osten), Grundmaß 44 × 22 (Fahrzeugphysik),
 * Rahmen 52 × 52, Anker (26, 26) = Fahrzeugmitte. Licht von Nordwesten: Nordseite heller, Südseite dunkler;
 * Schlagschatten der Silhouette 2 px nach Südosten (N0, 35 %).
 *
 * Aufbau von hinten (x 0) nach vorn (x 43): Stoßfänger mit Rückleuchten, Kofferraum, Heckscheibe, Dach mit
 * Seitenscheiben, Frontscheibe, Motorhaube, Stoßfänger mit Scheinwerfern; Außenspiegel und Reifenflanken
 * stehen 1 px über die Karosserie hinaus (y 0 und y 21).
 */
import { Img, dropShadow } from '../lib/image.mjs';

/** Farbsatz je Lackfarbe: base, lo (Schattenseite), hi (Glanz). */
export const LACK = {
  blau: { base: 'A4', lo: 'W1', hi: 'W4' },
};

export function kleinwagenR00(farbe = 'blau') {
  const { base, lo, hi } = LACK[farbe];
  const W = 44, H = 22;
  const car = new Img(W, H);
  const cut = (x, y) => {
    const rear = y === 1 || y === 20 ? 2 : y === 2 || y === 19 ? 1 : 0;
    const front = y === 1 || y === 20 ? 3 : y === 2 || y === 19 ? 1 : 0;
    return x < rear || x > W - 1 - front;
  };
  const body = (x, y) => y >= 1 && y <= 20 && x >= 0 && x < W && !cut(x, y);
  // Karosserie: Fläche, Schattenseite im Süden
  for (let y = 1; y <= 20; y++) for (let x = 0; x < W; x++) if (body(x, y)) car.set(x, y, y >= 18 ? lo : base);
  // Kontur
  for (let y = 1; y <= 20; y++) for (let x = 0; x < W; x++) {
    if (body(x, y) && (!body(x - 1, y) || !body(x + 1, y) || !body(x, y - 1) || !body(x, y + 1))) car.set(x, y, 'N0');
  }
  // Reifenflanken und Außenspiegel (1 px über der Karosserie)
  for (const x of [7, 8, 9, 10, 11, 33, 34, 35, 36, 37]) { car.set(x, 0, 'N1'); car.set(x, 21, 'N1'); }
  for (const x of [26, 27]) { car.set(x, 0, 'N0'); car.set(x, 21, 'N0'); }
  // Heck: Rückleuchten; Front: Scheinwerfer und Blinker
  for (const y of [3, 4, 17, 18]) car.set(1, y, 'A2');
  for (const y of [3, 4, 5, 16, 17, 18]) car.set(42, y, 'N8');
  car.set(41, 3, 'A1'); car.set(41, 18, 'A1');
  // Lichtkante Nordseite (Karosserieschulter) auf Kofferraum und Haube
  for (let x = 3; x <= 8; x++) car.set(x, 2, hi);
  for (let x = 34; x <= 39; x++) car.set(x, 2, hi);
  // Glaszelle x 10–32, y 3–18: Seitenscheiben als 1-px-Streifen (Nord hell, Süd dunkel), Heckscheibe x 11–13,
  // Dach x 15–25, Frontscheibe x 26–31 (vorn eingezogen), Rahmen und Säulen in der Schattenfarbe.
  for (let y = 3; y <= 18; y++) { car.set(10, y, lo); car.set(32, y, lo); }
  for (let x = 11; x <= 31; x++) { car.set(x, 3, 'W3'); car.set(x, 18, 'W2'); }
  for (let y = 4; y <= 17; y++) {
    for (let x = 11; x <= 13; x++) car.set(x, y, y >= 15 ? 'W2' : 'W3');
    car.set(14, y, lo);
    for (let x = 15; x <= 25; x++) car.set(x, y, y >= 16 ? lo : base);
    for (let x = 26; x <= 31; x++) {
      const edge = x >= 30 && (y === 4 || y === 17);
      car.set(x, y, edge ? lo : (x - 26) + (y - 4) > 15 ? 'W2' : 'W3');
    }
  }
  for (const y of [3, 18]) { car.set(14, y, lo); car.set(20, y, y === 3 ? base : lo); }
  for (let x = 16; x <= 24; x++) car.set(x, 5, hi);
  car.set(11, 5, hi); car.set(12, 5, 'W4');
  car.set(27, 5, hi); car.set(28, 5, hi); car.set(27, 6, hi); car.set(29, 5, hi);
  // Motorhaube mit zwei Sicken
  for (let x = 34; x <= 40; x++) { car.set(x, 7, lo); car.set(x, 14, lo); }
  // Rahmen 52 × 52, Anker (26, 26): Fahrzeug bei (4, 15)
  const frame = new Img(52, 52);
  frame.blit(car, 4, 15);
  return dropShadow(frame, 2, 2);
}
