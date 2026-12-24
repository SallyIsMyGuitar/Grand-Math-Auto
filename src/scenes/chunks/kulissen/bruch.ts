/** WL-4 – Kulissen für Schlucht, Steinbruch und Windpark. */
import type { Maler } from '.';
import { balken, BUNT, F, kasten, kreis, KONTUR, linie, OHNE, oval, person, schatten, schattenOval, schrift, vieleck, wurf } from './pinsel';

const steinhaufen: Maler = (c, b, v) => {
  schattenOval(c, b.w / 2, b.h - 12, b.w / 2 - 4, 10);
  const farben = v % 2 ? [F.S2, F.S3, F.S4] : [F.B2, F.B3, F.N5];
  for (let z = 0; z < 4; z++) {
    const n = 6 - z;
    for (let i = 0; i < n; i++) {
      const r = 7 - z * 0.5 + wurf(i, z + v) * 2;
      kreis(c, b.w / 2 + (i - (n - 1) / 2) * ((b.w - 18) / 6), b.h - 10 - z * 9 + wurf(i, z) * 3, r, farben[(i + z) % 3]!, KONTUR, 1.2);
    }
  }
};

const bagger: Maler = (c, b) => {
  schatten(c, 6, 24, 62, b.h - 30, 6);
  for (const y of [22, b.h - 18]) {
    kasten(c, 4, y, 66, 14, F.N2, 7, KONTUR, 1.6);
    for (let x = 10; x < 66; x += 7) linie(c, x, y + 2, x, y + 12, F.N4, 1.6);
  }
  kasten(c, 8, 28, 56, b.h - 42, F.A1, 5, KONTUR, 1.8);
  kasten(c, 10, 31, 15, b.h - 48, F.A6, 3, KONTUR, 1.2);
  kasten(c, 38, 30, 22, 17, F.W3, 3, KONTUR, 1.5);
  person(c, 48, 40, F.A6, 0, 0.75);
};

const kipper: Maler = (c, b) => {
  schatten(c, 2, 6, b.w - 4, b.h - 10, 6);
  for (const x of [14, b.w - 24, b.w - 40]) for (const y of [1, b.h - 9]) kasten(c, x, y, 13, 7, F.N1, 3, OHNE);
  kasten(c, 28, 4, b.w - 30, b.h - 9, F.A6, 3, KONTUR, 1.8);
  kasten(c, 33, 9, b.w - 40, b.h - 19, F.S1, 2, KONTUR, 1.2);
  for (let i = 0; i < 9; i++) kreis(c, 39 + wurf(i) * (b.w - 52), 13 + wurf(i, 5) * (b.h - 27), 4.6, i % 2 ? F.S3 : F.N5, KONTUR, 1);
  kasten(c, 3, 6, 23, b.h - 13, F.A1, 5, KONTUR, 1.8);
  kasten(c, 6, 9, 7, b.h - 19, F.W3, 2, KONTUR, 1.2);
};

const warnbake: Maler = (c, b) => {
  schattenOval(c, b.w / 2, b.h - 3, 7, 3);
  c.save();
  c.beginPath();
  c.roundRect(3, 2, b.w - 6, b.h - 7, 2);
  c.clip();
  c.fillStyle = F.N8;
  c.fillRect(0, 0, b.w, b.h);
  for (let y = -4; y < b.h; y += 9) vieleck(c, [[0, y + 6], [b.w, y], [b.w, y + 5], [0, y + 11]], F.A2, OHNE);
  c.restore();
  kasten(c, 3, 2, b.w - 6, b.h - 7, 'rgba(0,0,0,0)', 2, KONTUR, 1.3);
  kasten(c, 1, b.h - 6, b.w - 2, 5, F.N2, 2, OHNE);
};

const schienen: Maler = (c, b) => {
  for (let x = 4; x < b.w; x += 12) kasten(c, x, 2, 5, b.h - 4, F.E1, 1, OHNE);
  for (const y of [6, b.h - 8]) {
    c.fillStyle = F.N2;
    c.fillRect(0, y - 0.8, b.w, 3.8);
    c.fillStyle = F.N5;
    c.fillRect(0, y, b.w, 1.4);
  }
};

/** Abbauwand mit Stufen und Schichten für die festen Felsflächen. */
const abbauwand: Maler = (c, b, v) => {
  for (let i = 0; i < 3; i++) {
    const y = (b.h / 3) * i;
    c.fillStyle = [F.S3, F.S2, F.S1][i]!;
    c.fillRect(0, y, b.w, b.h / 3 + 1);
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.fillRect(0, y, b.w, 4);
    c.fillStyle = 'rgba(22,20,27,0.38)';
    c.fillRect(0, y + b.h / 3 - 4, b.w, 4);
    for (let k = 0; k < 5; k++) {
      const x = wurf(k, i + v * 3) * (b.w - 10) + 5;
      linie(c, x, y + 7, x + 5 - wurf(k, 8) * 10, y + b.h / 3 - 6, 'rgba(22,20,27,0.28)', 1.4);
    }
  }
};

const gelaender: Maler = (c, b) => {
  linie(c, 2, b.h - 1, b.w, b.h - 1, 'rgba(22,20,27,0.25)', 3);
  for (let x = 4; x <= b.w; x += (b.w - 8) / 6) balken(c, x, 2, x, b.h - 3, F.E2, 2.6);
  for (const y of [4, 9]) balken(c, 1, y, b.w - 1, y, F.E3, 2);
};

const fernrohr: Maler = (c, b) => {
  schattenOval(c, b.w / 2, b.h - 4, 7, 3.4);
  balken(c, b.w / 2, 14, b.w / 2, b.h - 4, F.B2, 4);
  balken(c, 4, 13, b.w - 4, 6, F.A4, 7);
  kreis(c, b.w - 4, 6, 4, F.W4, KONTUR, 1.3);
};

const infotafel: Maler = (c, b, v) => {
  schatten(c, 3, 6, b.w - 6, b.h - 12);
  for (const x of [7, b.w - 7]) balken(c, x, 14, x, b.h - 2, F.E2, 3);
  kasten(c, 2, 2, b.w - 4, b.h - 13, F.N8, 3, KONTUR, 1.6);
  kasten(c, 5, 5, b.w * 0.4, b.h - 19, [F.G4, F.W3, F.A1][v % 3]!, 1, KONTUR, 0.9);
  for (let y = 7; y < b.h - 15; y += 4) linie(c, b.w * 0.56, y, b.w - 7, y, F.N5, 1.4);
};

const blumenwiese: Maler = (c, b, v) => {
  const farben = [[F.A2, F.N8], [F.A5, F.N8], [F.A1, F.N8], [F.A7, F.A1], [F.W3, F.N8]][v % 5]!;
  for (let i = 0; i < 16; i++) {
    const [x, y] = [4 + wurf(i, v) * (b.w - 8), 5 + wurf(i, v + 6) * (b.h - 9)];
    linie(c, x, y, x, y + 4, F.G2, 1.1);
    kreis(c, x, y, 1.9 + (i % 3) * 0.4, farben[i % 2]!, OHNE);
    kreis(c, x, y, 0.8, i % 2 ? F.A1 : F.E1, OHNE);
  }
};

const sonnenblumen: Maler = (c, b, v) => {
  for (let i = 0; i < 6; i++) {
    const [x, y] = [9 + i * ((b.w - 18) / 5), 14 + ((i + v) % 2) * 9];
    oval(c, x + 2, b.h - 5, 6, 3, 'rgba(22,20,27,0.25)', OHNE);
    linie(c, x, y, x, b.h - 5, F.G2, 2.4);
    oval(c, x + 4, y + 11, 4.4, 2, F.G3, OHNE, 0, 0.4);
    for (let k = 0; k < 9; k++) oval(c, x + Math.cos(k * 0.7) * 5.4, y + Math.sin(k * 0.7) * 5.4, 3, 1.8, F.A1, F.A6, 0.7, k * 0.7);
    kreis(c, x, y, 3.8, F.H1, KONTUR, 0.9);
  }
};

const kuerbisse: Maler = (c, b, v) => {
  for (let i = 0; i < 4; i++) {
    const [x, y, r] = [10 + wurf(i, v) * (b.w - 22), 10 + wurf(i, v + 2) * (b.h - 20), 5.5 + wurf(i, v + 5) * 3];
    oval(c, x - r, y + 3, 6, 3, F.G3, OHNE, 0, 0.6);
    oval(c, x, y, r, r * 0.8, F.A6, KONTUR, 1.2);
    oval(c, x, y, r * 0.45, r * 0.78, 'rgba(0,0,0,0)', F.R3, 0.9);
    linie(c, x, y - r * 0.7, x + 2, y - r * 1.15, F.G2, 2);
  }
};

const vogelscheuche: Maler = (c, b) => {
  const cx = b.w / 2;
  schattenOval(c, cx, b.h - 4, 8, 3.5);
  balken(c, cx, 14, cx, b.h - 4, F.E2, 3);
  balken(c, 3, 23, b.w - 3, 23, F.E3, 3);
  kasten(c, cx - 8, 19, 16, 16, F.A4, 3, KONTUR, 1.4);
  for (const s of [-1, 1]) kasten(c, cx + s * 11 - 4, 19.5, 8, 7, F.A4, 2, KONTUR, 1.2);
  kasten(c, cx - 3, 26, 6, 6, F.A2, 1, KONTUR, 0.8);
  kreis(c, cx, 13, 6, F.E4, KONTUR, 1.4);
  for (const s of [-2.2, 2.2]) kreis(c, cx + s, 12.5, 0.9, F.N1, OHNE);
  oval(c, cx, 8.5, 10, 2.8, F.H1, KONTUR, 1.2);
  kasten(c, cx - 5, 1.5, 10, 7, F.H1, 3, KONTUR, 1.2);
};

const trafo: Maler = (c, b) => {
  schatten(c, 3, 8, b.w - 6, b.h - 14);
  kasten(c, 3, 14, b.w - 6, b.h - 18, F.B3, 3, KONTUR, 1.7);
  for (let x = 9; x < b.w - 6; x += 6) linie(c, x, 26, x, b.h - 7, F.B1, 2);
  for (let i = 0; i < 3; i++) {
    const x = 11 + i * ((b.w - 22) / 2);
    for (let k = 0; k < 3; k++) oval(c, x, 15 - k * 4.5, 4 - k * 0.6, 2.2, F.H2, KONTUR, 0.9);
  }
  vieleck(c, [[b.w / 2 + 2, 24], [b.w / 2 - 5, 35], [b.w / 2, 35], [b.w / 2 - 2, 43], [b.w / 2 + 6, 31], [b.w / 2 + 1, 31]], F.A1, KONTUR, 1);
};

const strommast: Maler = (c, b) => {
  const cx = b.w / 2;
  schattenOval(c, cx, b.h - 4, 13, 4);
  for (const s of [-1, 1]) balken(c, cx, 3, cx + s * 11, b.h - 4, F.B3, 2.2);
  for (let y = 18; y < b.h - 8; y += 11) linie(c, cx - y * 0.18, y, cx + y * 0.18 + 2, y + 9, F.B2, 1.5);
  for (const [y, w] of [[12, 15], [24, 18]] as const) {
    balken(c, cx - w, y, cx + w, y, F.B3, 2.2);
    for (const s of [-1, 1]) kasten(c, cx + s * w - 1.6, y, 3.2, 6, F.H2, 1, KONTUR, 0.8);
  }
};

const werkzeug: Maler = (c, b) => {
  schatten(c, 2, 12, b.w - 4, b.h - 16);
  kasten(c, 2, 12, b.w - 4, 9, F.E3, 2, KONTUR, 1.4);
  for (const x of [6, b.w - 6]) balken(c, x, 21, x, b.h - 3, F.E2, 2.6);
  kasten(c, 8, 3, 18, 13, F.N6, 2, KONTUR, 1.3);
  schrift(c, '√', 17, 10, 11, F.N2);
  balken(c, b.w - 22, 13, b.w - 9, 5, F.E4, 2);
  kasten(c, b.w - 12, 1, 8, 6, F.B2, 1, KONTUR, 1);
  kreis(c, b.w / 2 + 4, 9, 3, BUNT[1], KONTUR, 1);
};

export const BRUCH_MOTIVE = {
  steinhaufen, bagger, kipper, warnbake, schienen, abbauwand, gelaender, fernrohr, infotafel, blumenwiese, sonnenblumen, kuerbisse, vogelscheuche, trafo, strommast, werkzeug,
} as const satisfies Record<string, Maler>;
