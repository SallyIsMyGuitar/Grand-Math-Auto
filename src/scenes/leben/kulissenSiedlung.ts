/** TB-5 – Bilder der Neubausiedlung: Rohbau, Bagger, Kransockel, Tischtennis und Hüpfkästchen. Ursprung in der Mitte. */
import { bunt, CREME, HOLZ, HOLZ_DUNKEL, kasten, KONTUR, punkt, schatten, schrift, type Ctx } from './kulissenPinsel';

const GRAU = '#a69e99';
const STAHL = '#5e5e68';

/** Betonsockel mit Gittermast; den Ausleger zeichnet `wahrzeichenView.ts`. */
export function maleKransockel(c: Ctx): void {
  schatten(c, -14, -12, 40, 38);
  kasten(c, -18, -18, 36, 36, 2, GRAU, 1.4);
  kasten(c, -11, -11, 22, 22, 0, '#f8b425', 1.4);
  c.beginPath();
  c.moveTo(-10, -10);
  c.lineTo(10, 10);
  c.moveTo(10, -10);
  c.lineTo(-10, 10);
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.6;
  c.stroke();
}

/** Erdgeschoss ohne Dach: Ziegelwände mit Öffnungen, Bodenplatte, erste Deckenbalken und Gerüst. */
export function maleRohbau(c: Ctx): void {
  schatten(c, -62, -36, 136, 84);
  kasten(c, -68, -42, 136, 84, 1, '#c9c1ba', 1.4);
  const wand = (x: number, y: number, w: number, h: number): void => {
    kasten(c, x, y, w, h, 0, '#c65a32', 1);
    c.fillStyle = 'rgba(251,243,222,0.45)';
    if (w > h) for (let q = x + 6; q < x + w - 2; q += 8) c.fillRect(q, y + 1, 1, h - 2);
    else for (let q = y + 6; q < y + h - 2; q += 8) c.fillRect(x + 1, q, w - 2, 1);
  };
  wand(-62, -36, 124, 8);
  wand(-62, -36, 8, 72);
  wand(54, -36, 8, 72);
  wand(-62, 28, 46, 8);
  wand(6, 28, 56, 8);
  wand(-6, -36, 8, 40);
  wand(-62, 2, 26, 7);
  // Deckenbalken über dem rechten Raum
  for (let x = 10; x < 52; x += 10) kasten(c, x, -30, 4, 54, 0, HOLZ, 0.7);
  // Steinstapel und Schubkarre im linken Raum
  for (let i = 0; i < 6; i++) kasten(c, -48 + (i % 3) * 9, -22 + Math.floor(i / 3) * 6, 8, 5, 0, '#ea6634', 0.6);
  kasten(c, -30, 12, 13, 9, 2, '#4f8a2a', 0.9);
  punkt(c, -14, 16.5, 2.6, KONTUR);
  // Gerüst an der Vorderseite
  kasten(c, 6, 36, 56, 5, 0, HOLZ_DUNKEL, 0.8);
  for (let x = 8; x < 62; x += 13) punkt(c, x, 41, 1.6, STAHL, 0.6);
}

/** Fahrwerk und Führerhaus des Baggers; der Arm ist ein eigenes Bild. */
export function maleBagger(c: Ctx): void {
  schatten(c, -26, -12, 60, 34);
  for (const y of [-17, 8]) {
    kasten(c, -28, y, 56, 9, 4, KONTUR, 0);
    c.fillStyle = STAHL;
    for (let x = -24; x < 26; x += 5) c.fillRect(x, y + 1.5, 2.4, 6);
  }
  kasten(c, -22, -12, 38, 24, 4, '#f8b425', 1.4);
  kasten(c, -20, -10, 10, 20, 2, STAHL, 1);
  kasten(c, 2, 1, 12, 9, 1.5, '#3bbfd6', 1);
}

/** Arm nach rechts vom Drehpunkt in der Bildmitte, am Ende die Schaufel. */
export function maleBaggerarm(c: Ctx): void {
  kasten(c, 0, -3.5, 28, 7, 2, '#f8b425', 1.2);
  kasten(c, 24, -2.5, 17, 5, 1.5, '#ea6634', 1.1);
  kasten(c, 38, -7, 10, 14, 2, STAHL, 1.2);
  for (const y of [-5, -1, 3]) kasten(c, 47, y, 3, 2, 0, CREME, 0.5);
  punkt(c, 0, 0, 5, HOLZ_DUNKEL, 1.2);
  punkt(c, 26, 0, 2, KONTUR);
}

export function maleErdhaufen(c: Ctx): void {
  c.beginPath();
  c.ellipse(3, 4, 24, 16, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(22,20,27,0.24)';
  c.fill();
  for (const [rx, ry, f] of [[23, 16, '#7a5434'], [16, 11, '#a87c4e'], [8, 5, '#d4ae6e']] as const) {
    c.beginPath();
    c.ellipse(0, f === '#7a5434' ? 0 : -2, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = f;
    c.fill();
  }
  for (let i = 0; i < 14; i++) punkt(c, Math.cos(i * 2.4) * (6 + i), Math.sin(i * 2.4) * (4 + i * 0.7), 1.3, i % 2 ? '#4e3524' : GRAU);
}

/** Betonmischer mit Trommel. */
export function maleMischer(c: Ctx): void {
  schatten(c, -10, -8, 26, 24);
  kasten(c, -11, 4, 22, 6, 1, STAHL, 1);
  for (const x of [-9, 9]) punkt(c, x, 10, 3, KONTUR);
  punkt(c, 0, -2, 9.5, '#ea6634', 1.3);
  punkt(c, 1, -3, 5, STAHL, 1);
  punkt(c, 1, -3, 3, GRAU);
}

/** Rot-weiße Absperrung. */
export function maleBauzaun(c: Ctx, _v: number, w: number): void {
  c.fillStyle = 'rgba(22,20,27,0.24)';
  c.fillRect(-w / 2 + 3, 2, w, 5);
  for (let i = 0; i < w / 12; i++) {
    c.fillStyle = i % 2 ? CREME : '#dc3132';
    c.fillRect(-w / 2 + i * 12, -5, 12, 7);
  }
  c.strokeStyle = KONTUR;
  c.lineWidth = 1;
  c.strokeRect(-w / 2, -5, w, 7);
  for (const x of [-w / 2 + 4, 0, w / 2 - 4]) kasten(c, x - 1.5, -6, 3, 10, 0.5, STAHL, 0.6);
}

export function maleTischtennis(c: Ctx): void {
  schatten(c, -18, -9, 44, 26);
  kasten(c, -22, -13, 44, 26, 1, '#4f8a2a', 1.3);
  c.strokeStyle = CREME;
  c.lineWidth = 1;
  c.strokeRect(-20, -11, 40, 22);
  c.fillStyle = CREME;
  c.fillRect(-20, -0.4, 40, 0.8);
  kasten(c, -0.9, -15, 1.8, 30, 0, STAHL, 0.5);
}

/** Aufgemalte Hüpfkästchen mit Zahlen, von links nach rechts. */
export function maleHuepfkasten(c: Ctx): void {
  const feld = (x: number, y: number, text: string, i: number): void => {
    c.globalAlpha = 0.45;
    c.fillStyle = bunt(i);
    c.fillRect(x, y, 13, 13);
    c.globalAlpha = 1;
    c.strokeStyle = CREME;
    c.lineWidth = 1.5;
    c.strokeRect(x, y, 13, 13);
    schrift(c, text, x + 6.5, y + 7, 8, CREME);
  };
  let x = -46;
  let n = 1;
  for (const doppelt of [false, true, false, true, false, true, false]) {
    if (doppelt) for (const y of [-13, 0]) feld(x, y, String(n), n++);
    else feld(x, -6.5, String(n), n++);
    x += 13;
  }
}

/** Schutzhelm von schräg oben, sitzt auf dem Kopf der Figur. */
export function maleHelm(c: Ctx): void {
  c.beginPath();
  c.ellipse(0, 1.5, 6.6, 2.4, 0, 0, Math.PI * 2);
  c.fillStyle = '#f8b425';
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.9;
  c.stroke();
  c.beginPath();
  c.arc(0, 1, 5.4, Math.PI, 0);
  c.closePath();
  c.fill();
  c.stroke();
  kasten(c, -1, -4.6, 2, 5, 0.8, CREME, 0);
}
