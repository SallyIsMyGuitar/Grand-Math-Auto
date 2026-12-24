/** TB-4 – Bilder für Badesee und Stadion: Strandtücher, Sandburg, Hochsitz, Eiswagen, Volleyball, Tribüne. Ursprung in der Mitte. */
import { bunt, CREME, HOLZ, HOLZ_DUNKEL, kasten, KONTUR, punkt, schatten, schrift, type Ctx } from './kulissenPinsel';
import { figuerchen } from './kulissenVolksfest';

/** Gestreiftes Tuch, darauf Tasche, Buch oder Wasserball. */
export function maleStrandtuch(c: Ctx, v: number): void {
  kasten(c, -10, -16, 20, 32, 1.5, bunt(v), 0.9);
  c.fillStyle = CREME;
  for (let y = -12; y < 14; y += 8) c.fillRect(-9.5, y, 19, 3);
  if (v % 3 === 0) {
    kasten(c, -6, -11, 9, 7, 2, HOLZ, 0.8);
    kasten(c, 1, 3, 6, 8, 0.5, bunt(v + 3), 0.7);
  } else if (v % 3 === 1) {
    punkt(c, 1, 5, 5.5, CREME, 0.9);
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(1, 5);
      c.arc(1, 5, 5, (i * 2 * Math.PI) / 3, (i * 2 * Math.PI) / 3 + 1);
      c.closePath();
      c.fillStyle = bunt(i);
      c.fill();
    }
  } else {
    kasten(c, -5, -4, 11, 8, 0.5, CREME, 0.8);
    kasten(c, 0.2, -4, 0.8, 8, 0, KONTUR, 0);
    punkt(c, -4, 10, 2, '#3bbfd6', 0.7);
  }
}

export function maleSandburg(c: Ctx): void {
  c.beginPath();
  c.ellipse(0, 2, 16, 11, 0, 0, Math.PI * 2);
  c.fillStyle = '#a87c4e';
  c.fill();
  kasten(c, -9, -6, 18, 13, 2, '#d4ae6e', 1);
  for (const [x, y] of [[-9, -6], [9, -6], [-9, 7], [9, 7]] as const) {
    punkt(c, x, y, 4, '#d4ae6e', 1);
    punkt(c, x, y, 1.8, '#a87c4e');
  }
  c.fillStyle = '#dc3132';
  c.fillRect(0, -10, 6, 4);
  c.fillStyle = KONTUR;
  c.fillRect(-0.6, -10, 1, 11);
  // Eimer und Schaufel
  punkt(c, 14, 9, 3, '#3a70c2', 0.8);
  kasten(c, -17, 7, 6, 2, 1, '#f8b425', 0.6);
}

/** Hochsitz der Wasserwacht mit Sitz, Leiter und Rettungsring. */
export function maleHochsitz(c: Ctx): void {
  schatten(c, -10, -9, 28, 28);
  kasten(c, -12, -12, 24, 22, 2, CREME, 1.4);
  kasten(c, -9, -9, 18, 12, 1, '#dc3132', 1);
  figuerchen(c, 0, -5, 0);
  for (const x of [-6, 5]) kasten(c, x, 8, 1.6, 9, 0, HOLZ_DUNKEL, 0.5);
  for (const y of [10, 13]) kasten(c, -6, y, 12, 1.4, 0, HOLZ, 0.4);
  c.beginPath();
  c.arc(12, 6, 4, 0, Math.PI * 2);
  c.strokeStyle = KONTUR;
  c.lineWidth = 4;
  c.stroke();
  c.strokeStyle = '#ea6634';
  c.lineWidth = 2.6;
  c.stroke();
}

export function maleEiswagen(c: Ctx): void {
  schatten(c, -28, -12, 66, 34);
  for (const x of [-22, 12]) kasten(c, x, 13, 11, 6, 3, KONTUR, 0);
  kasten(c, -32, -17, 64, 33, 5, CREME, 1.5);
  kasten(c, 20, -8, 10, 14, 2, '#3bbfd6', 1);
  kasten(c, -27, -3, 42, 13, 1, KONTUR, 0);
  figuerchen(c, -16, 3, 7);
  for (let i = 0; i < 4; i++) {
    const x = -7 + i * 5.5;
    c.beginPath();
    c.moveTo(x - 1.8, 3.5);
    c.lineTo(x + 1.8, 3.5);
    c.lineTo(x, 8.5);
    c.closePath();
    c.fillStyle = '#d4ae6e';
    c.fill();
    punkt(c, x, 2.4, 2.3, ['#dc3132', CREME, '#a87c4e', '#4f8a2a'][i]!, 0.4);
  }
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? CREME : '#3bbfd6';
    c.fillRect(-29 + i * 6.6, -7, 6.6, 5);
  }
  c.strokeStyle = KONTUR;
  c.lineWidth = 1;
  c.strokeRect(-29, -7, 46.2, 5);
  schrift(c, 'Eis', -6, -11.5, 8, '#dc3132');
}

export function maleVolleyballfeld(c: Ctx, _v: number, w: number, h: number): void {
  kasten(c, -w / 2, -h / 2, w, h, 6, '#d4ae6e', 0);
  c.strokeStyle = CREME;
  c.lineWidth = 2;
  c.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);
  for (let i = 0; i < 60; i++) punkt(c, -w / 2 + 5 + ((i * 47) % (w - 10)), -h / 2 + 5 + ((i * 83) % (h - 10)), 0.9, i % 2 ? '#a87c4e' : CREME);
}

export function maleVolleyballnetz(c: Ctx, _v: number, w: number): void {
  c.fillStyle = 'rgba(22,20,27,0.24)';
  c.fillRect(-w / 2 + 4, 2, w - 4, 6);
  kasten(c, -w / 2, -5, w, 8, 0, 'rgba(251,243,222,0.55)', 0.8);
  c.fillStyle = 'rgba(46,44,54,0.45)';
  for (let x = -w / 2 + 4; x < w / 2; x += 4) c.fillRect(x, -5, 0.6, 8);
  c.fillRect(-w / 2, -1.3, w, 0.6);
  for (const x of [-w / 2, w / 2]) punkt(c, x, 0, 3.4, HOLZ_DUNKEL, 1.2);
}

export function maleVolleyball(c: Ctx): void {
  punkt(c, 0, 0, 4.2, CREME, 1);
  c.beginPath();
  c.arc(-3, 0, 4, -0.9, 0.9);
  c.moveTo(4, -1);
  c.lineTo(0.8, 0);
  c.strokeStyle = '#3a70c2';
  c.lineWidth = 0.9;
  c.stroke();
}

/** Zwei Sitzreihen mit Publikum, Blick nach Norden zum Spielfeld. */
export function maleTribuene(c: Ctx, v: number): void {
  schatten(c, -106, -16, 224, 44);
  kasten(c, -112, -22, 224, 44, 2, '#a69e99', 1.5);
  for (const y of [-8, 10]) kasten(c, -109, y, 218, 6, 1, HOLZ, 0.8);
  for (let reihe = 0; reihe < 2; reihe++) {
    for (let i = 0; i < 17; i++) {
      // Einzelne Plätze bleiben frei, die Treppe in der Mitte auch
      if ((i * 7 + reihe * 5 + v * 3) % 6 === 0 || i === 8) continue;
      figuerchen(c, -100 + i * 12.5, -9 + reihe * 18, i * 5 + reihe * 3 + v);
    }
  }
  kasten(c, -7, -21, 14, 42, 0, '#c9c1ba', 0.8);
  c.fillStyle = 'rgba(46,44,54,0.4)';
  for (let y = -15; y < 20; y += 7) c.fillRect(-7, y, 14, 1);
}

/** Vereinsfahne über dem Kopf. */
export function maleFahne(c: Ctx): void {
  kasten(c, -1, -20, 2, 34, 0.5, HOLZ_DUNKEL, 0.6);
  kasten(c, 1, -20, 22, 7, 0, '#3a70c2', 0);
  kasten(c, 1, -13, 22, 7, 0, CREME, 0);
  c.strokeStyle = KONTUR;
  c.lineWidth = 1;
  c.strokeRect(1, -20, 22, 14);
}
