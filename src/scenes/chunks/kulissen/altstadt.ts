/** WL-2 – Kulissen der Altstadt: Warenstände, Schirmtische, Fässer, Blumenbeete, Pilze. */
import type { Maler } from '.';
import { BUNT, F, kasten, kreis, KONTUR, linie, markise, OHNE, oval, person, schatten, schattenOval, tafel, vieleck, wurf, type Ctx } from './pinsel';

type Ware = (c: Ctx, x: number, y: number, i: number) => void;
const kugeln = (farben: readonly string[], r: number): Ware => (c, x, y, i) => {
  kasten(c, x - 8, y - 5, 16, 12, F.E3, 2, KONTUR, 1.1);
  for (const [dx, dy] of [[-4, -2], [0, -3], [4, -2], [-2, 1.5], [2.5, 1.5]] as const) kreis(c, x + dx, y + dy, r, farben[i % farben.length]!, KONTUR, 0.7);
};
export function pilz(c: Ctx, x: number, y: number, f: number, hut: string): void {
  kasten(c, x - 1.8 * f, y - 1, 3.6 * f, 5 * f, F.N8, 1.5, KONTUR, 0.9);
  c.beginPath();
  c.arc(x, y, 5 * f, Math.PI, 0);
  c.closePath();
  c.fillStyle = hut;
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 1;
  c.stroke();
  for (const [dx, dy] of [[-2.2, -1.6], [1.6, -2.6]] as const) kreis(c, x + dx * f, y + dy * f, 0.9 * f, F.N8, OHNE);
}

const WAREN: readonly { text: string; farbe: string; ware: Ware }[] = [
  { text: 'OBST', farbe: F.R3, ware: kugeln([F.A2, F.A1, F.G4, F.A6], 2.7) },
  { text: 'KÄSE', farbe: F.A1, ware: (c, x, y, i) => (i % 2 ? vieleck(c, [[x - 7, y + 5], [x + 7, y + 5], [x + 5, y - 4]], F.A1, KONTUR, 1) : oval(c, x, y + 1, 7, 4.6, F.E4, KONTUR, 1.1)) },
  { text: 'BLUMEN', farbe: F.A7, ware: (c, x, y, i) => {
    kasten(c, x - 5, y, 10, 7, F.B3, 2, KONTUR, 1);
    for (const [dx, dy] of [[-4, -2], [0, -5], [4, -2]] as const) kreis(c, x + dx, y + dy, 3, BUNT[(i * 3 + dx + 8) % 8]!, KONTUR, 0.7);
  } },
  { text: 'PILZE', farbe: F.G2, ware: (c, x, y, i) => {
    kasten(c, x - 8, y, 16, 7, F.E3, 2, KONTUR, 1.1);
    pilz(c, x - 3.5, y, 0.8, i % 2 ? F.H2 : F.R3);
    pilz(c, x + 3.5, y, 0.8, F.E4);
  } },
  { text: 'HONIG', farbe: F.A6, ware: (c, x, y) => {
    for (const dx of [-4, 4]) {
      kasten(c, x + dx - 3, y - 3, 6.4, 9, F.A1, 1.6, KONTUR, 1);
      kasten(c, x + dx - 3.4, y - 5, 7.2, 3, F.N8, 1, KONTUR, 0.9);
    }
  } },
  { text: 'TÖPFE', farbe: F.W2, ware: (c, x, y, i) => {
    kasten(c, x - 5.5, y - 4, 11, 11, i % 2 ? F.H3 : F.A4, 4, KONTUR, 1.1);
    oval(c, x, y - 4, 4.4, 1.8, F.N1, OHNE);
  } },
];

const warenstand: Maler = (c, b, v) => {
  const w = WAREN[v % WAREN.length]!;
  schatten(c, 2, 12, b.w - 4, b.h - 14);
  kasten(c, 2, 14, b.w - 4, b.h - 18, F.E1, 3, KONTUR, 1.8);
  person(c, b.w * 0.3, b.h - 28, F.N8, v);
  kasten(c, 0, b.h - 23, b.w, 14, F.E4, 2);
  kasten(c, 1, b.h - 10, b.w - 2, 9, F.E2, 2);
  for (let i = 0; i < 4; i++) w.ware(c, 11 + i * ((b.w - 22) / 3), b.h - 18, i);
  markise(c, -1, 7, b.w + 2, b.h * 0.36, w.farbe);
  tafel(c, w.text, b.w / 2, 6.5, w.text.length * 7.4 + 14, 12, F.H1, F.N8);
};

const schirmtisch: Maler = (c, b, v) => {
  const [cx, cy, r] = [b.w / 2, b.h / 2, b.w / 2 - 5];
  schattenOval(c, cx + 2, cy + 3, r, r);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1]] as const) kasten(c, cx + dx * (r - 2) - 5, cy + dy * (r - 2) - 5, 10, 10, F.E3, 3, KONTUR, 1.2);
  const farbe = [F.R3, F.G3, F.A1, F.A4, F.A7, F.W2][v % 6]!;
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.moveTo(cx, cy - 2);
    c.arc(cx, cy - 2, r - 2, (i / 4) * Math.PI, ((i + 1) / 4) * Math.PI);
    c.closePath();
    c.fillStyle = i % 2 ? F.N8 : farbe;
    c.fill();
    c.strokeStyle = 'rgba(46,44,54,0.45)';
    c.lineWidth = 0.9;
    c.stroke();
  }
  kreis(c, cx, cy - 2, r - 2, 'rgba(0,0,0,0)', KONTUR, 1.5);
  kreis(c, cx, cy - 2, 2.4, F.A1, KONTUR, 1);
};

const fass: Maler = (c, b) => {
  schatten(c, 2, 3, b.w - 4, b.h - 6, 8);
  kasten(c, 2, 2, b.w - 4, b.h - 5, F.E2, 6, KONTUR, 1.6);
  for (const y of [b.h * 0.42, b.h * 0.72]) linie(c, 2.6, y, b.w - 2.6, y, F.N5, 2);
  oval(c, b.w / 2, 6, b.w / 2 - 3, 4, F.E3, KONTUR, 1.3);
};

const blumenbeet: Maler = (c, b, v) => {
  kasten(c, 1, 1, b.w - 2, b.h - 2, F.S3, 5, KONTUR, 1.2);
  kasten(c, 3.5, 3.5, b.w - 7, b.h - 7, F.G2, 4, OHNE);
  for (let i = 0; i < (b.w * b.h) / 46; i++) {
    const [x, y] = [6 + wurf(i, v) * (b.w - 12), 6 + wurf(i, v + 9) * (b.h - 12)];
    if (i % 3 === 0) kreis(c, x, y, 3, F.G3, OHNE);
    else {
      kreis(c, x, y, 2.4, [F.A2, F.A1, F.A7, F.N8, F.A5][(i + v) % 5]!, OHNE);
      kreis(c, x, y, 0.8, F.E1, OHNE);
    }
  }
};

const pilze: Maler = (c, b, v) => {
  for (let i = 0; i < 4 + (v % 3); i++) pilz(c, 6 + wurf(i, v) * (b.w - 12), 7 + wurf(i, v + 4) * (b.h - 14), 0.7 + wurf(i, v + 7) * 0.6, [F.A2, F.R4, F.A5, F.H3][(v + (i >> 1)) % 4]!);
};

const gitarrenkoffer: Maler = (c, b) => {
  schattenOval(c, b.w / 2, b.h / 2, b.w / 2 - 2, b.h / 2 - 4);
  kasten(c, 16, 4, b.w - 18, b.h - 8, F.H1, 6, KONTUR, 1.4);
  kreis(c, 12, b.h / 2, b.h / 2 - 1, F.H1, KONTUR, 1.4);
  kreis(c, 13, b.h / 2, b.h / 2 - 4, F.R3, OHNE);
  for (let i = 0; i < 6; i++) kreis(c, 8 + wurf(i) * 14, 6 + wurf(i, 3) * (b.h - 12), 1.3, i % 2 ? F.A1 : F.N6, OHNE);
};

export const ALTSTADT_MOTIVE = { warenstand, schirmtisch, fass, blumenbeet, pilze, gitarrenkoffer } as const satisfies Record<string, Maler>;
