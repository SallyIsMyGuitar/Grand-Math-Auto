/** TB-6 – Bilder für Gewerbehafen und Burgberg: Fischmarkt, Gabelstapler, Lastwagen, Ritterlager. Ursprung in der Mitte. */
import { bunt, CREME, HOLZ, HOLZ_DUNKEL, kasten, KONTUR, punkt, schatten, type Ctx } from './kulissenPinsel';

const STAHL = '#5e5e68';
const GRAU = '#a69e99';

function fisch(c: Ctx, x: number, y: number, farbe: string): void {
  c.beginPath();
  c.ellipse(x, y, 3.6, 1.7, 0, 0, Math.PI * 2);
  c.moveTo(x + 3, y);
  c.lineTo(x + 5.6, y - 1.8);
  c.lineTo(x + 5.6, y + 1.8);
  c.closePath();
  c.fillStyle = farbe;
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.5;
  c.stroke();
}

/** Stand mit Fisch auf Eis unter blau-weißer Markise. */
export function maleFischstand(c: Ctx, v: number): void {
  schatten(c, -21, -9, 47, 26);
  kasten(c, -24, -4, 48, 18, 2, HOLZ);
  kasten(c, -22, -1, 44, 12, 1, '#c9edf0', 0.8);
  for (let i = 0; i < 8; i++) fisch(c, -17 + (i % 4) * 11, 2 + Math.floor(i / 4) * 5.5, ['#75828f', '#ea6634', '#a69e99'][(i + v) % 3]!);
  for (let i = 0; i < 8; i++) {
    const x = -26 + i * 6.5;
    c.fillStyle = i % 2 ? CREME : v % 2 ? '#3bbfd6' : '#3a70c2';
    c.fillRect(x, -14, 6.6, 12);
    c.beginPath();
    c.arc(x + 3.25, -2, 3.25, 0, Math.PI);
    c.fill();
  }
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.2;
  c.strokeRect(-26, -14, 52, 12);
}

export function maleFischkisten(c: Ctx, v: number): void {
  schatten(c, -14, -7, 34, 22);
  for (const [x, i] of [[-17, 0], [1, 1]] as const) {
    kasten(c, x, -10, 16, 20, 1, (i + v) % 2 ? '#3a70c2' : HOLZ_DUNKEL, 1);
    kasten(c, x + 2, -8, 12, 16, 0.5, '#c9edf0', 0.5);
    for (let k = 0; k < 3; k++) fisch(c, x + 7, -4.5 + k * 4.6, k % 2 ? '#ea6634' : '#75828f');
  }
}

/** Gabelstapler, Gabel mit Palette nach rechts. */
export function maleGabelstapler(c: Ctx, v: number): void {
  schatten(c, -18, -8, 44, 24);
  for (const [x, y] of [[-19, -12], [-2, -12], [-19, 9], [-2, 9]] as const) kasten(c, x, y, 8, 3.4, 1, KONTUR, 0);
  kasten(c, -23, -10, 28, 20, 4, v % 2 ? '#ea6634' : '#f8b425', 1.4);
  kasten(c, -15, -7, 15, 14, 2, STAHL, 1);
  kasten(c, 5, -9, 3, 18, 0.5, STAHL, 0.8);
  for (const y of [-6, 4]) kasten(c, 8, y, 15, 2.4, 0, GRAU, 0.6);
  kasten(c, 9, -9, 14, 18, 1, HOLZ, 1);
  kasten(c, 10.5, -7, 11, 6, 0.5, bunt(v + 3), 0.8);
  kasten(c, 10.5, 1, 11, 6, 0.5, CREME, 0.8);
}

/** Lastwagen mit offener Ladefläche, Front nach rechts. */
export function maleLastwagen(c: Ctx): void {
  schatten(c, -52, -14, 112, 36);
  for (const x of [-46, -32, 30]) for (const y of [-19, 15]) kasten(c, x, y, 12, 4, 1.5, KONTUR, 0);
  kasten(c, -56, -17, 80, 34, 2, HOLZ_DUNKEL, 1.5);
  kasten(c, -53, -14, 74, 28, 1, HOLZ, 0.8);
  [[-50, -11], [-50, 2], [-34, -11], [-34, 2], [-16, -8]].forEach(([x, y], i) => kasten(c, x!, y!, i === 4 ? 26 : 14, i === 4 ? 17 : 10, 1, i === 4 ? '#3bbfd6' : bunt(i), 1));
  kasten(c, 27, -16, 28, 32, 5, '#dc3132', 1.5);
  kasten(c, 43, -13, 7, 26, 2, '#3bbfd6', 1);
  for (const y of [-13, 9]) kasten(c, 53, y, 2.6, 4, 0.5, CREME, 0.5);
}

export function malePoller(c: Ctx): void {
  c.beginPath();
  c.ellipse(0, 1, 6, 5, 0, 0, Math.PI * 2);
  c.strokeStyle = '#d4ae6e';
  c.lineWidth = 2;
  c.stroke();
  punkt(c, 0, 0, 3.8, KONTUR);
  punkt(c, -0.6, -0.8, 2.2, STAHL);
}

/** Rundzelt mit gestreiftem Spitzdach und Wimpel. */
export function maleRitterzelt(c: Ctx, v: number): void {
  schatten(c, -20, -8, 50, 34);
  const farbe = bunt(v);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? CREME : farbe;
    c.fillRect(-24 + i * 8, 2, 8, 20);
  }
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.3;
  c.strokeRect(-24, 2, 48, 20);
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.moveTo(0, -20);
    c.lineTo(-27 + i * 9, 3);
    c.lineTo(-18 + i * 9, 3);
    c.closePath();
    c.fillStyle = i % 2 ? farbe : CREME;
    c.fill();
  }
  c.beginPath();
  c.moveTo(0, -20);
  c.lineTo(27, 3);
  c.lineTo(-27, 3);
  c.closePath();
  c.stroke();
  // Eingang
  c.beginPath();
  c.moveTo(0, 6);
  c.lineTo(6, 22);
  c.lineTo(-6, 22);
  c.closePath();
  c.fillStyle = '#4e3524';
  c.fill();
  c.stroke();
  kasten(c, -0.8, -27, 1.6, 8, 0, HOLZ_DUNKEL, 0);
  c.beginPath();
  c.moveTo(0.8, -27);
  c.lineTo(9, -24.5);
  c.lineTo(0.8, -22);
  c.closePath();
  c.fillStyle = '#f8b425';
  c.fill();
}

/** Steinkreis mit Holzscheiten; die Flamme ist ein eigenes Bild. */
export function maleFeuerstelle(c: Ctx): void {
  punkt(c, 0, 2, 9, '#4e3524');
  for (let i = 0; i < 9; i++) punkt(c, Math.cos((i / 9) * 2 * Math.PI) * 11, 2 + Math.sin((i / 9) * 2 * Math.PI) * 9, 3, i % 2 ? GRAU : STAHL, 0.8);
  for (const w of [0.5, -0.5]) {
    c.save();
    c.translate(0, 3);
    c.rotate(w);
    kasten(c, -8, -1.6, 16, 3.2, 1, HOLZ, 0.7);
    c.restore();
  }
}

export function maleFlamme(c: Ctx, i: number): void {
  punkt(c, 0, 4, 13, 'rgba(248,180,37,0.2)');
  const neigung = [-2.5, 0.5, 3][i]!;
  for (const [b, h, f] of [[7, 17 + (i % 2) * 3, '#ea6634'], [4.6, 11 + (i % 3) * 2, '#f8b425'], [2.4, 6, CREME]] as const) {
    c.beginPath();
    c.moveTo(-b, 7);
    c.quadraticCurveTo(-b, 0, neigung, 8 - h);
    c.quadraticCurveTo(b, 0, b, 7);
    c.quadraticCurveTo(0, 12, -b, 7);
    c.closePath();
    c.fillStyle = f;
    c.fill();
  }
}

/** Hängendes Wappenbanner an der Mauer. */
export function maleBanner(c: Ctx, v: number): void {
  kasten(c, -8, -15, 16, 2.4, 0.5, HOLZ_DUNKEL, 0.6);
  c.beginPath();
  c.moveTo(-6.5, -13);
  c.lineTo(6.5, -13);
  c.lineTo(6.5, 10);
  c.lineTo(0, 15);
  c.lineTo(-6.5, 10);
  c.closePath();
  c.fillStyle = bunt(v);
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 1;
  c.stroke();
  punkt(c, 0, -2, 4, '#f8b425', 0.7);
  c.fillStyle = CREME;
  c.fillRect(-0.8, -5, 1.6, 6);
  c.fillRect(-3, -2.8, 6, 1.6);
}

/** Topfhelm mit Sehschlitz und Federbusch. */
export function maleRitterhelm(c: Ctx): void {
  kasten(c, -5.6, -4.5, 11.2, 9, 4, GRAU, 0.9);
  c.fillStyle = KONTUR;
  c.fillRect(-4, 0, 8, 1.4);
  kasten(c, -1.4, -9, 2.8, 5, 1.3, '#dc3132', 0.7);
}
