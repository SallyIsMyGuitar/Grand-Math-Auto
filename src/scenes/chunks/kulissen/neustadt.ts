/** WL-6 – Kulissen für Bahnhofsvorplatz, Neustadt, Waldschule, Hof und Wohngärten. */
import type { Maler } from '.';
import { balken, BUNT, F, kasten, kreis, KONTUR, linie, markise, OHNE, oval, person, schatten, schattenOval, schrift, tafel, wurf } from './pinsel';

const wartehaus: Maler = (c, b) => {
  schatten(c, 3, 10, b.w - 6, b.h - 14);
  kasten(c, 3, 14, b.w - 6, b.h - 18, 'rgba(201,237,240,0.75)', 2, KONTUR, 1.6);
  kasten(c, 12, b.h - 18, b.w - 40, 7, F.E3, 2, KONTUR, 1.2);
  person(c, 26, b.h - 27, F.A6, 0, 0.9);
  person(c, 44, b.h - 27, F.A4, 3, 0.9);
  kasten(c, b.w - 24, 20, 15, 20, F.N8, 1, KONTUR, 1.1);
  for (let y = 24; y < 38; y += 4) linie(c, b.w - 21, y, b.w - 12, y, F.B2, 1.2);
  kasten(c, 0, 3, b.w, 14, F.G2, 3, KONTUR, 1.7);
  schrift(c, 'BUS', b.w / 2, 10.5, 9.5, F.A1);
};

const bahnhofsuhr: Maler = (c, b) => {
  const cx = b.w / 2;
  schattenOval(c, cx, b.h - 4, 8, 4);
  balken(c, cx, 22, cx, b.h - 5, F.B1, 4.5);
  kasten(c, cx - 8, b.h - 9, 16, 7, F.B2, 2, KONTUR, 1.3);
  kreis(c, cx, 13, 11, F.N8, KONTUR, 2.4);
  for (let i = 0; i < 12; i++) linie(c, cx + Math.cos(i * 0.524) * 8, 13 + Math.sin(i * 0.524) * 8, cx + Math.cos(i * 0.524) * 9.6, 13 + Math.sin(i * 0.524) * 9.6, F.N1, 1.1);
  linie(c, cx, 13, cx + 4, 9.5, F.N1, 2);
  linie(c, cx, 13, cx - 1.5, 5.5, F.N1, 1.4);
};

const litfass: Maler = (c, b, v) => {
  schatten(c, 4, 10, b.w - 8, b.h - 14, 8);
  kasten(c, 4, 9, b.w - 8, b.h - 13, F.N7, 7, KONTUR, 1.7);
  kasten(c, 7, 14, 11, 15, BUNT[v % 8]!, 1, KONTUR, 0.9);
  kasten(c, 17, 22, 9, 13, BUNT[(v + 2) % 8]!, 1, KONTUR, 0.9);
  kreis(c, 12.5, 20, 3, F.N8, OHNE);
  oval(c, b.w / 2, 9, b.w / 2 - 1, 6, F.G2, KONTUR, 1.6);
  kreis(c, b.w / 2, 5, 2.6, F.A1, KONTUR, 1);
};

const kiosk: Maler = (c, b, v) => {
  schatten(c, 2, 12, b.w - 4, b.h - 16);
  kasten(c, 2, 16, b.w - 4, b.h - 19, F.G3, 4, KONTUR, 1.8);
  kasten(c, 9, 27, b.w - 18, 19, F.H1, 2, KONTUR, 1.4);
  person(c, b.w / 2, 38, F.A2, v);
  for (let i = 0; i < 4; i++) kasten(c, 12 + i * 6, 29, 5, 7, BUNT[i]!, 0.5, KONTUR, 0.7), kasten(c, b.w - 35 + i * 6, 29, 5, 7, BUNT[i + 4]!, 0.5, KONTUR, 0.7);
  kasten(c, 5, 45, b.w - 10, 6, F.N8, 1, KONTUR, 1.2);
  markise(c, 0, 12, b.w, 13, F.G2);
  tafel(c, ['KIOSK', 'BREZEN'][v % 2]!, b.w / 2, 7, 62, 13, F.N1, F.A1);
};

const rundbeet: Maler = (c, b, v) => {
  oval(c, b.w / 2, b.h / 2, b.w / 2 - 1, b.h / 2 - 1, F.S4, KONTUR, 1.8);
  oval(c, b.w / 2, b.h / 2, b.w / 2 - 6, b.h / 2 - 6, F.G3, KONTUR, 1.1);
  for (const [q, f] of [[0.76, F.A2], [0.54, F.A1], [0.34, F.A5]] as const) {
    const n = Math.round(q * 26);
    for (let i = 0; i < n; i++) kreis(c, b.w / 2 + Math.cos((i / n) * 6.283) * (b.w / 2 - 6) * q, b.h / 2 + Math.sin((i / n) * 6.283) * (b.h / 2 - 6) * q, 2.7, i % 4 === v % 4 ? F.N8 : f, OHNE);
  }
};

/** Denkmal „Die Wurzel“: das Rechenzeichen aus Holz auf einem Steinsockel. */
const denkmal: Maler = (c, b) => {
  const cx = b.w / 2;
  schatten(c, 8, b.h - 24, b.w - 16, 19);
  kasten(c, 4, b.h - 16, b.w - 8, 14, F.S3, 3, KONTUR, 1.7);
  kasten(c, 12, b.h - 28, b.w - 24, 14, F.S4, 3, KONTUR, 1.7);
  kasten(c, cx - 15, b.h - 25, 30, 8, F.A1, 2, KONTUR, 1);
  const zug = (f: string, w: number): void => {
    c.beginPath();
    c.moveTo(12, b.h * 0.42);
    c.lineTo(21, b.h * 0.36);
    c.lineTo(31, b.h - 31);
    c.lineTo(45, 9);
    c.lineTo(b.w - 6, 9);
    c.lineTo(b.w - 6, 17);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = f;
    c.lineWidth = w;
    c.stroke();
    c.lineCap = 'butt';
  };
  zug(KONTUR, 11);
  zug(F.E2, 8);
  zug(F.E3, 2.6);
  for (const [x, y] of [[25, b.h * 0.5], [48, 6], [b.w - 20, 6]] as const) oval(c, x, y, 5, 2.8, F.G3, KONTUR, 0.9, -0.5);
};

const gepaeck: Maler = (c, b, v) => {
  schatten(c, 2, 6, b.w - 4, b.h - 9);
  kasten(c, 2, 7, 17, b.h - 10, BUNT[v % 8]!, 3, KONTUR, 1.4);
  kasten(c, 7, 2, 7, 6, 'rgba(0,0,0,0)', 2, KONTUR, 1.6);
  kasten(c, 17, 12, 15, b.h - 15, BUNT[(v + 3) % 8]!, 3, KONTUR, 1.4);
  linie(c, 3, b.h * 0.55, 18, b.h * 0.55, F.N8, 1.6);
};

const briefkasten: Maler = (c, b) => {
  schattenOval(c, b.w / 2, b.h - 3, 7, 3);
  balken(c, b.w / 2, 18, b.w / 2, b.h - 3, F.N3, 3);
  kasten(c, 2, 2, b.w - 4, 19, F.A1, 4, KONTUR, 1.6);
  kasten(c, 5, 7, b.w - 10, 3, F.N1, 1, OHNE);
  kasten(c, 6, 13, b.w - 12, 4, F.N8, 1, OHNE);
};

const einkaufswagen: Maler = (c, b) => {
  schatten(c, 2, 5, b.w - 4, b.h - 8);
  for (let i = 0; i < 5; i++) {
    const x = 3 + i * 9;
    kasten(c, x, 3, b.w - 40, b.h - 9, i === 4 ? 'rgba(201,193,186,0.9)' : F.N6, 2, KONTUR, 1.1);
    linie(c, x + 3, 5, x + 3, b.h - 8, F.B2, 0.9);
  }
  for (let y = 7; y < b.h - 7; y += 4) linie(c, 41, y, b.w - 4, y, F.B2, 0.9);
  linie(c, 2, 2, 2, b.h - 5, F.A2, 3);
};

/** Saurierskelett vor dem Museum. */
const saurier: Maler = (c, b) => {
  schatten(c, 6, b.h - 18, b.w - 12, 13);
  kasten(c, 4, b.h - 18, b.w - 8, 15, F.S3, 4, KONTUR, 1.7);
  const knochen = (pts: readonly (readonly [number, number])[], w: number): void => {
    for (const [f, q] of [[KONTUR, 2.6], [F.N7, 0]] as const) {
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.strokeStyle = f;
      c.lineWidth = w + q;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.stroke();
    }
    c.lineCap = 'butt';
  };
  for (const x of [40, 47, 66, 73]) knochen([[x, 34], [x - 3, 45], [x, b.h - 17]], 3);
  knochen([[8, 42], [22, 37], [38, 29], [56, 26], [74, 29], [86, 20], [92, 12]], 4.4);
  for (let x = 44; x < 73; x += 6) knochen([[x, 28], [x - 2, 40]], 1.8);
  kasten(c, 88, 4, 21, 11, F.N7, 5, KONTUR, 1.5);
  kreis(c, 95, 8, 2, F.N1, OHNE);
  linie(c, 99, 12, 108, 12, KONTUR, 1.2);
};

const theodolit: Maler = (c, b) => {
  const cx = b.w / 2;
  schattenOval(c, cx, b.h - 4, 10, 4);
  for (const x of [3, cx, b.w - 3]) balken(c, cx, 17, x, b.h - 3, F.A1, 2.4);
  kasten(c, cx - 6, 4, 12, 13, F.A2, 3, KONTUR, 1.5);
  kreis(c, cx, 10, 3.4, F.W4, KONTUR, 1.2);
};

const huepfspiel: Maler = (c) => {
  const feld = (x: number, y: number, z: string, i: number): void => {
    kasten(c, x, y, 17, 15, 'rgba(255,255,255,0.18)', 1, [F.N8, F.A7, F.W4][i % 3]!, 1.8);
    schrift(c, z, x + 8.5, y + 8, 9, F.N8);
  };
  feld(10, 100, '1', 0);
  feld(10, 84, '4', 1);
  feld(1, 68, '9', 2);
  feld(19, 68, '16', 0);
  feld(10, 52, '25', 1);
  feld(1, 36, '36', 2);
  feld(19, 36, '49', 0);
  feld(10, 20, '64', 1);
  feld(10, 4, '81', 2);
};

const tischtennis: Maler = (c, b) => {
  schatten(c, 2, 4, b.w - 4, b.h - 9);
  kasten(c, 2, 3, b.w - 4, b.h - 8, F.G2, 2, KONTUR, 1.7);
  linie(c, 4, b.h / 2 - 1, b.w - 4, b.h / 2 - 1, F.N8, 1.1);
  balken(c, b.w / 2, 1, b.w / 2, b.h - 4, F.N8, 1.8);
  for (const [x, y, f] of [[12, 11, F.A2], [b.w - 14, 23, F.A4]] as const) kreis(c, x, y, 3.8, f, KONTUR, 1);
};

const korbwand: Maler = (c, b) => {
  const cx = b.w / 2;
  schattenOval(c, cx, b.h - 4, 7, 3.5);
  balken(c, cx, 18, cx, b.h - 5, F.B2, 3.6);
  kasten(c, 2, 2, b.w - 4, 20, F.N8, 2, KONTUR, 1.7);
  kasten(c, cx - 6, 7, 12, 9, 'rgba(0,0,0,0)', 1, F.A2, 1.5);
  oval(c, cx, 21, 7, 3, 'rgba(0,0,0,0)', F.R4, 2.2);
  for (const x of [-5, 0, 5]) linie(c, cx + x, 22, cx + x * 0.6, 30, F.N8, 1.1);
};

const trampolin: Maler = (c, b) => {
  const r = b.w / 2 - 3;
  schattenOval(c, b.w / 2, b.h / 2 + 2, r, r);
  kreis(c, b.w / 2, b.h / 2, r, F.A4, KONTUR, 1.8);
  kreis(c, b.w / 2, b.h / 2, r - 6, F.N2, KONTUR, 1.2);
  for (let i = 0; i < 8; i++) kreis(c, b.w / 2 + Math.cos(i * 0.785) * r, b.h / 2 + Math.sin(i * 0.785) * r, 2.4, F.A1, KONTUR, 0.9);
};

const pool: Maler = (c, b, v) => {
  schatten(c, 2, 3, b.w - 4, b.h - 6, 16);
  kasten(c, 2, 2, b.w - 4, b.h - 5, F.N8, 18, KONTUR, 1.7);
  kasten(c, 7, 7, b.w - 14, b.h - 15, F.W3, 14, KONTUR, 1.2);
  for (const [x, y] of [[20, 16], [38, 27], [26, 32]] as const) linie(c, x, y, x + 9, y, F.W4, 1.7);
  kreis(c, b.w - 23, 19, 7, BUNT[v % 8]!, KONTUR, 1.4);
  kreis(c, b.w - 23, 19, 3.2, F.W2, KONTUR, 1);
};

const waeschespinne: Maler = (c, b, v) => {
  const [cx, cy] = [b.w / 2, b.h / 2 - 2];
  schattenOval(c, cx + 2, cy + 8, 17, 14);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.571 + 0.785;
    balken(c, cx, cy, cx + Math.cos(a) * 20, cy + Math.sin(a) * 18, F.N5, 1.6);
  }
  for (const r of [10, 17]) for (let i = 0; i < 4; i++) {
    const [a, q] = [i * 1.571 + 0.785, i * 1.571 + 2.356];
    linie(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, cx + Math.cos(q) * r, cy + Math.sin(q) * r * 0.9, F.N8, 1);
  }
  for (let i = 0; i < 5; i++) kasten(c, cx - 14 + i * 6, cy + 11 - (i % 2) * 10, 6, 11, BUNT[(i + v) % 8]!, 1, KONTUR, 1);
};

const grill: Maler = (c, b) => {
  schattenOval(c, b.w / 2, b.h - 4, 9, 4);
  for (const x of [7, b.w - 7]) balken(c, b.w / 2, 14, x, b.h - 3, F.N4, 2);
  oval(c, b.w / 2, 11, b.w / 2 - 2, 9, F.N2, KONTUR, 1.6);
  oval(c, b.w / 2, 9, b.w / 2 - 5, 6, F.R2, OHNE);
  for (const [x, f] of [[9, F.H2], [14, F.R4], [19, F.H2]] as const) oval(c, x, 9, 2, 4, f, KONTUR, 0.8);
};

const misthaufen: Maler = (c, b) => {
  schattenOval(c, b.w / 2, b.h - 9, b.w / 2 - 3, 8);
  oval(c, b.w / 2, b.h / 2 + 4, b.w / 2 - 3, b.h / 2 - 5, F.E1, KONTUR, 1.6);
  oval(c, b.w / 2 - 2, b.h / 2 - 1, b.w / 2 - 11, b.h / 2 - 10, F.E2, OHNE);
  for (let i = 0; i < 14; i++) linie(c, 9 + wurf(i) * (b.w - 22), 9 + wurf(i, 3) * (b.h - 18), 14 + wurf(i) * (b.w - 22), 7 + wurf(i, 3) * (b.h - 18), F.A1, 1);
  balken(c, b.w - 12, b.h - 9, b.w - 5, 3, F.E4, 2);
};

const anhaenger: Maler = (c, b) => {
  schatten(c, 6, 5, b.w - 8, b.h - 10);
  for (const x of [20, b.w - 22]) for (const y of [0, b.h - 9]) kasten(c, x, y, 14, 8, F.N1, 3, OHNE);
  balken(c, 1, b.h / 2, 12, b.h / 2, F.N3, 3);
  kasten(c, 10, 4, b.w - 12, b.h - 9, F.R3, 3, KONTUR, 1.7);
  kasten(c, 14, 8, b.w - 20, b.h - 17, F.E4, 2, KONTUR, 1.1);
  for (let i = 0; i < 12; i++) linie(c, 17 + wurf(i) * (b.w - 36), 11 + wurf(i, 2) * (b.h - 24), 24 + wurf(i) * (b.w - 36), 12 + wurf(i, 2) * (b.h - 24), F.A1, 1.2);
};

const gemuesebeet: Maler = (c, b, v) => {
  kasten(c, 1, 1, b.w - 2, b.h - 2, F.E1, 3, F.E3, 2.4);
  for (let y = 9; y < b.h - 3; y += 11) for (let x = 9; x < b.w - 5; x += 11) {
    const f = [F.G4, F.G3, F.A5][(Math.floor(y / 11) + v) % 3]!;
    kreis(c, x, y, 4, f, F.G1, 0.9);
    kreis(c, x - 0.8, y - 0.8, 1.7, F.G5, OHNE);
  }
};

export const NEUSTADT_MOTIVE = {
  wartehaus, bahnhofsuhr, litfass, kiosk, rundbeet, denkmal, gepaeck, briefkasten, einkaufswagen, saurier, theodolit, huepfspiel, tischtennis, korbwand, trampolin, pool,
  waeschespinne, grill, misthaufen, anhaenger, gemuesebeet,
} as const satisfies Record<string, Maler>;
