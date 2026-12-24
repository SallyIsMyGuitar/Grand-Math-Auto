/** TB-2 – Bilder des Volksfests: Fahrgeschäfte, Buden, Festzelt, Wege. Riesenrad und Karussell dreht `wahrzeichenView.ts`. */
import { bunt, CREME, HOLZ, HOLZ_DUNKEL, kasten, KONTUR, punkt, schatten, schrift, type Ctx } from './kulissenPinsel';

/** Podest des Riesenrads aus Holzbohlen; Rad, Stützen und Gondeln zeichnet `wahrzeichenView.ts`. */
export function malePodest(c: Ctx): void {
  schatten(c, -118, -116, 248, 248);
  kasten(c, -124, -124, 248, 248, 4, HOLZ_DUNKEL, 2);
  c.fillStyle = '#4e3524';
  for (let y = -112; y < 120; y += 14) c.fillRect(-122, y, 244, 2);
  punkt(c, 0, -14, 96, 'rgba(46,44,54,0.55)');
  // Kassenhaus und Geländer am Eingang
  kasten(c, 58, 84, 44, 30, 3, CREME, 1.5);
  kasten(c, 64, 92, 32, 12, 1, '#3bbfd6', 1);
  for (let x = 58; x < 102; x += 11) kasten(c, x, 80, 11, 7, 1, (x - 58) % 22 ? CREME : '#8e5cc4', 0.8);
}

export function maleKarussellboden(c: Ctx): void {
  punkt(c, 4, 6, 78, 'rgba(22,20,27,0.24)');
  punkt(c, 0, 0, 79, '#c9c1ba', 1.5);
}

export function figuerchen(c: Ctx, x: number, y: number, i: number): void {
  punkt(c, x, y + 3.5, 3.6, bunt(i), 0.8);
  punkt(c, x, y, 3.2, i % 3 ? '#ebc09b' : '#8d5a3b', 0.8);
  c.beginPath();
  c.arc(x, y - 0.4, 3.2, Math.PI, 2 * Math.PI);
  c.fillStyle = i % 2 ? '#4e3524' : '#2e2c36';
  c.fill();
}

export function maleKettenboden(c: Ctx): void {
  punkt(c, 0, 0, 86, '#c9c1ba', 1.5);
  punkt(c, 0, 0, 80, '#a69e99');
  punkt(c, 0, 0, 26, HOLZ_DUNKEL, 1.5);
}

/** Drehender Teil von oben: Ketten, zwölf Sitze und das gestreifte Dach. */
export function maleKettenkarussell(c: Ctx): void {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI;
    const [x, y] = [Math.cos(a) * 70, Math.sin(a) * 70];
    c.beginPath();
    c.moveTo(Math.cos(a) * 40, Math.sin(a) * 40);
    c.lineTo(x, y);
    c.strokeStyle = KONTUR;
    c.lineWidth = 1;
    c.stroke();
    punkt(c, x, y, 6, bunt(i), 1.2);
    punkt(c, x, y, 3.2, i % 3 ? '#4e3524' : '#d4ae6e', 0.8);
  }
  for (let i = 0; i < 16; i++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 44, (i / 8) * Math.PI, ((i + 1) / 8) * Math.PI);
    c.closePath();
    c.fillStyle = i % 2 ? CREME : '#3a70c2';
    c.fill();
  }
  c.beginPath();
  c.arc(0, 0, 44, 0, Math.PI * 2);
  c.strokeStyle = KONTUR;
  c.lineWidth = 2;
  c.stroke();
  for (let i = 0; i < 16; i++) punkt(c, Math.cos((i / 8) * Math.PI) * 40, Math.sin((i / 8) * Math.PI) * 40, 1.8, '#f8b425');
  punkt(c, 0, 0, 9, '#f8b425', 1.5);
}

/** Gestell der Schiffschaukel; das Schiff hängt an der Achse oben. */
export function maleSchaukelgestell(c: Ctx): void {
  kasten(c, -76, 26, 152, 22, 3, HOLZ_DUNKEL, 1.5);
  kasten(c, -76, 26, 152, 5, 2, HOLZ, 1);
  c.lineCap = 'round';
  for (const [b, f] of [[8, KONTUR], [5, '#dc3132']] as const) {
    c.strokeStyle = f;
    c.lineWidth = b;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, -42);
      c.lineTo(s * 46, 34);
      c.stroke();
    }
  }
}

export function maleSchiff(c: Ctx): void {
  c.strokeStyle = KONTUR;
  c.lineWidth = 2;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(s * 30, 52);
    c.stroke();
  }
  for (let i = 0; i < 6; i++) figuerchen(c, -30 + i * 12, 48, i);
  c.beginPath();
  c.moveTo(-56, 40);
  c.quadraticCurveTo(-44, 53, 0, 53);
  c.quadraticCurveTo(44, 53, 56, 40);
  c.quadraticCurveTo(48, 72, 0, 74);
  c.quadraticCurveTo(-48, 72, -56, 40);
  c.closePath();
  c.fillStyle = '#f8b425';
  c.fill();
  c.stroke();
  for (let i = 0; i < 5; i++) punkt(c, -28 + i * 14, 63, 3, '#3a70c2', 0.8);
  punkt(c, 0, 0, 5, '#f8b425', 1.5);
}

/** Bude von vorn: Dach, Theke mit Waren und Schild. Varianten: Zuckerwatte, Lose, Ringwerfen, Lebkuchen, Kiosk, Imbiss. */
export function maleBude(c: Ctx, v: number): void {
  schatten(c, -32, -16, 74, 44);
  kasten(c, -34, -8, 68, 30, 2, HOLZ_DUNKEL, 1.5);
  kasten(c, -30, -4, 60, 14, 1, KONTUR, 0);
  figuerchen(c, v % 2 ? 12 : -12, 3, v * 2 + 1);
  for (let i = 0; i < 5; i++) {
    const x = (v % 2 ? -25 : 1) + i * 5.5;
    if (v === 0) {
      kasten(c, x - 0.5, 3, 1, 6, 0, CREME, 0);
      punkt(c, x, 1.5, 2.6, i % 2 ? '#f5a6c0' : CREME);
    } else if (v === 1) kasten(c, x - 2, 0, 4.5, 6, 0.5, bunt(i), 0.5);
    else if (v === 2) {
      c.beginPath();
      c.arc(x, 4, 2.4, 0, Math.PI * 2);
      c.strokeStyle = bunt(i);
      c.lineWidth = 1.4;
      c.stroke();
    } else if (v === 4) {
      kasten(c, x - 2.2, 0, 4.4, 6, 0, CREME, 0.5);
      kasten(c, x - 1.5, 1, 3, 1.6, 0, bunt(i), 0);
    } else if (v === 5) {
      kasten(c, x - 2.4, 2.4, 4.8, 3, 1.4, '#d4ae6e', 0.5);
      kasten(c, x - 2.6, 3.4, 5.2, 1.2, 0.6, '#9a3324', 0);
    } else {
      punkt(c, x - 1.2, 2.5, 1.9, '#a87c4e');
      punkt(c, x + 1.2, 2.5, 1.9, '#a87c4e');
      punkt(c, x, 4.6, 1.9, '#a87c4e');
    }
  }
  kasten(c, -36, 9, 72, 13, 2, HOLZ, 1.5);
  c.fillStyle = bunt(v + 2);
  for (let x = -32; x < 30; x += 13) c.fillRect(x, 12, 7, 7);
  for (let i = 0; i < 9; i++) {
    const x = -38 + i * 8.45;
    c.fillStyle = i % 2 ? CREME : bunt(v);
    c.fillRect(x, -24, 8.5, 17);
    c.beginPath();
    c.arc(x + 4.22, -7, 4.22, 0, Math.PI);
    c.fill();
  }
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.4;
  c.strokeRect(-38, -24, 76, 17);
  kasten(c, -27, -22, 54, 11, 2, CREME, 1.2);
  schrift(c, ['Zuckerwatte', 'Lose', 'Ringwerfen', 'Lebkuchen', 'Kiosk', 'Imbiss'][v % 6]!, 0, -16, 8);
}

export function maleFestzelt(c: Ctx): void {
  schatten(c, -86, -50, 184, 112);
  for (let i = 0; i < 12; i++) {
    const x = -92 + i * (184 / 12);
    c.fillStyle = i % 2 ? CREME : '#3a70c2';
    c.fillRect(x, -56, 184 / 12 + 0.3, 88);
  }
  c.fillStyle = 'rgba(22,20,27,0.14)';
  c.fillRect(-92, -12, 184, 44);
  c.strokeStyle = KONTUR;
  c.lineWidth = 2;
  c.strokeRect(-92, -56, 184, 88);
  c.beginPath();
  c.moveTo(-92, -12);
  c.lineTo(92, -12);
  c.stroke();
  // Vorderseite mit offenem Eingang, dahinter gedeckte Tische
  kasten(c, -92, 32, 184, 24, 1, CREME, 2);
  kasten(c, -34, 32, 68, 24, 1, '#4e3524', 1.5);
  for (const x of [-22, 0, 22]) kasten(c, x - 8, 42, 16, 5, 1, HOLZ, 0.8);
  for (const x of [-22, 0, 22]) punkt(c, x, 40, 2.6, '#ebc09b', 0.7);
  kasten(c, -34, -4, 68, 16, 3, '#dc3132', 1.5);
  schrift(c, 'Festzelt', 0, 4.5, 11, CREME);
  for (const x of [-92, 0, 92]) {
    kasten(c, x - 1, -26, 2, 14, 0, KONTUR, 0);
    c.beginPath();
    c.moveTo(x + 1, -26);
    c.lineTo(x + 12, -22);
    c.lineTo(x + 1, -18);
    c.closePath();
    c.fillStyle = '#f8b425';
    c.fill();
    c.lineWidth = 0.8;
    c.stroke();
  }
}

/** Kiesweg mit unregelmäßigem Korn; die Streuung ist fest, damit jedes Bild gleich aussieht. */
export function maleWeg(c: Ctx, w: number, h: number): void {
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 18);
  c.fillStyle = '#d4ae6e';
  c.fill();
  c.strokeStyle = 'rgba(122,84,52,0.45)';
  c.lineWidth = 2;
  c.stroke();
  for (let i = 0; i < (w * h) / 260; i++) {
    const [x, y] = [((i * 97.3) % (w - 16)) - w / 2 + 8, ((i * 53.7 + (i % 7) * 11) % (h - 12)) - h / 2 + 6];
    punkt(c, x, y, i % 3 ? 1 : 1.6, i % 2 ? 'rgba(122,84,52,0.35)' : 'rgba(251,243,222,0.55)');
  }
}

export function maleFestschild(c: Ctx): void {
  for (const x of [-46, 42]) kasten(c, x, 0, 4, 13, 0, HOLZ_DUNKEL, 1);
  kasten(c, -52, -13, 104, 20, 4, '#dc3132', 1.6);
  schrift(c, 'Volksfest', 0, -2.5, 13, CREME);
  for (let i = 0; i < 8; i++) punkt(c, -46 + i * 13.2, i % 2 ? -10.5 : 4.5, 1.4, '#f8b425');
}

/** Ballontraube über der Verkäuferin bzw. dem Verkäufer. */
export function maleBallons(c: Ctx): void {
  const p = [[-11, -8], [0, -13], [11, -8], [-6, 0], [6, 0]] as const;
  for (const [x, y] of p) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(1, 22);
    c.strokeStyle = 'rgba(46,44,54,0.7)';
    c.lineWidth = 0.7;
    c.stroke();
  }
  p.forEach(([x, y], i) => {
    punkt(c, x, y, 6.4, bunt(i), 1);
    punkt(c, x - 2, y - 2.2, 1.5, 'rgba(255,255,255,0.75)');
  });
}
