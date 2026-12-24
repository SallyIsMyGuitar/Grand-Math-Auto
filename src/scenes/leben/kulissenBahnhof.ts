/** TB-3 – Bilder des Bahnhofsviertels: Gepäck, Fahrplan, Taxistand, Gartenschach und Picknick. Ursprung jeweils in der Mitte. */
import { bunt, CREME, HOLZ, HOLZ_DUNKEL, kasten, KONTUR, punkt, schatten, schrift, type Ctx } from './kulissenPinsel';

/** Rollkoffer, dazu je nach Variante Rucksack oder Reisetasche. */
export function maleGepaeck(c: Ctx, v: number): void {
  schatten(c, -10, -5, 14, 16);
  kasten(c, -8, -12, 6, 5, 1, 'rgba(0,0,0,0)', 1.2);
  kasten(c, -11, -7, 12, 16, 2, bunt(v + 3));
  for (const x of [-8, -5, -2]) kasten(c, x, -5, 0.8, 12, 0, 'rgba(46,44,54,0.45)', 0);
  if (v % 2) {
    kasten(c, 3, -1, 9, 11, 3, bunt(v), 1);
    kasten(c, 5, 4, 5, 4, 1, bunt(v + 1), 0.7);
  } else if (v % 3 === 0) {
    kasten(c, 3, 2, 10, 7, 2, HOLZ, 1);
    kasten(c, 6, -0.5, 4, 3, 1, HOLZ_DUNKEL, 0.7);
  }
}

export function maleFahrplan(c: Ctx): void {
  schatten(c, -14, -2, 33, 10);
  for (const x of [-15, 12]) kasten(c, x, -8, 3, 13, 0.5, '#5e5e68', 0.8);
  kasten(c, -17, -13, 34, 16, 1.5, '#3a70c2');
  kasten(c, -14, -8, 13, 9, 0.5, CREME, 0.6);
  kasten(c, 1, -8, 13, 9, 0.5, '#f8b425', 0.6);
  c.fillStyle = KONTUR;
  for (const x of [-12.5, 2.5]) for (let i = 0; i < 3; i++) c.fillRect(x, -6.5 + i * 2.4, 10 - i * 2, 0.9);
}

export function maleBahnsteiglinie(c: Ctx, w: number, h: number): void {
  c.fillStyle = 'rgba(251,243,222,0.9)';
  c.fillRect(-w / 2, -h / 2, w, h);
}

export function maleTaxistand(c: Ctx): void {
  kasten(c, -88, -18, 176, 36, 3, '#5e5e68', 1);
  c.strokeStyle = CREME;
  c.lineWidth = 1.2;
  for (const x of [-78, -18]) c.strokeRect(x, -14, 54, 28);
  // Haltestellenschild
  punkt(c, 76, 8, 2.2, KONTUR);
  kasten(c, 60, -12, 26, 13, 2, '#f8b425');
  schrift(c, 'Taxi', 73, -5, 9);
}

/** Cremefarbenes Taxi von oben, Front nach rechts. */
export function maleTaxi(c: Ctx): void {
  schatten(c, -19, -8, 43, 22);
  for (const [x, y] of [[-15, -11], [9, -11], [-15, 8], [9, 8]] as const) kasten(c, x, y, 8, 3, 1, KONTUR, 0);
  kasten(c, -22, -10, 44, 20, 6, '#f0dcae', 1.4);
  kasten(c, 6, -8, 6, 16, 2, '#3bbfd6', 0.8);
  kasten(c, -16, -7.5, 4, 15, 1.5, '#3bbfd6', 0.8);
  kasten(c, -11, -8, 16, 16, 2, CREME, 0.8);
  kasten(c, -6, -5, 6, 10, 1, '#f8b425', 0.9);
  for (const y of [-8, 5]) kasten(c, 19, y, 2.4, 3, 0.5, '#fbf3de', 0.5);
  for (const y of [-8, 5]) kasten(c, -21.4, y, 2, 3, 0.5, '#dc3132', 0.5);
}

/** Gartenschach: Brett aus Platten mit einer laufenden Partie. */
export function maleSchach(c: Ctx): void {
  kasten(c, -32, -32, 64, 64, 1, '#c9c1ba');
  for (let i = 0; i < 64; i++) {
    const [x, y] = [i % 8, Math.floor(i / 8)];
    c.fillStyle = (x + y) % 2 ? '#5e5e68' : CREME;
    c.fillRect(-28 + x * 7, -28 + y * 7, 7, 7);
  }
  const figur = (x: number, y: number, hell: boolean, gross: boolean): void => {
    const [px, py] = [-24.5 + x * 7, -24.5 + y * 7];
    punkt(c, px + 1, py + 1.4, 3, 'rgba(22,20,27,0.3)');
    punkt(c, px, py, gross ? 3 : 2.4, hell ? '#d4ae6e' : '#4e3524', 0.8);
    punkt(c, px, py - 1, gross ? 1.5 : 1, hell ? CREME : '#a87c4e', 0.5);
  };
  for (const [x, y, g] of [[0, 0, 1], [0, 3, 1], [0, 4, 1], [0, 7, 1], [1, 1, 0], [1, 2, 0], [1, 6, 0], [2, 5, 1], [3, 3, 0], [2, 7, 0]] as const) figur(x, y, true, g === 1);
  for (const [x, y, g] of [[7, 0, 1], [7, 4, 1], [7, 5, 1], [6, 1, 0], [6, 2, 0], [6, 7, 0], [5, 2, 1], [4, 4, 0], [5, 6, 0]] as const) figur(x, y, false, g === 1);
}

/** Karierte Decke mit Korb, Obst und Bechern. */
export function malePicknick(c: Ctx, v: number): void {
  const farbe = v % 2 ? '#3a70c2' : '#dc3132';
  kasten(c, -22, -18, 44, 36, 1.5, CREME, 1);
  c.globalAlpha = 0.55;
  c.fillStyle = farbe;
  for (let x = -22; x < 22; x += 11) c.fillRect(x, -18, 5.5, 36);
  for (let y = -18; y < 18; y += 9) c.fillRect(-22, y, 44, 4.5);
  c.globalAlpha = 1;
  kasten(c, -6, -11, 14, 9, 2, HOLZ, 1);
  c.fillStyle = HOLZ_DUNKEL;
  c.fillRect(-5, -7, 12, 1);
  punkt(c, -11, 6, 4, CREME, 0.8);
  punkt(c, -11, 6, 2, '#f8b425');
  for (const [x, y, f] of [[4, 6, '#dc3132'], [8, 8, '#4f8a2a'], [14, -4, '#3bbfd6'], [-14, -8, '#ea6634']] as const) punkt(c, x, y, 2.2, f, 0.7);
}
