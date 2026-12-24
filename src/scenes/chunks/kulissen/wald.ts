/** WL-3 – Kulissen am Burgfelsen und im Wurzelwald: Ritterlager, Schmiede, Zeltplatz, Försterei, Höhleneingang. */
import type { Maler } from '.';
import { pilz } from './altstadt';
import { balken, BUNT, F, kasten, kreis, KONTUR, linie, markise, OHNE, oval, person, schatten, schattenOval, vieleck, wurf, type Ctx } from './pinsel';

const ritterzelt: Maler = (c, b, v) => {
  const [cx, farbe] = [b.w / 2, [F.A2, F.A4, F.G3, F.A5][v % 4]!];
  schatten(c, 6, 30, b.w - 12, b.h - 34, 10);
  // Wand in Streifen, davor der Eingang
  const n = 7;
  c.save();
  c.beginPath();
  c.roundRect(6, 30, b.w - 12, b.h - 36, [0, 0, 12, 12]);
  c.clip();
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? F.N8 : farbe;
    c.fillRect(6 + (i * (b.w - 12)) / n, 28, (b.w - 12) / n + 1, b.h);
  }
  c.restore();
  kasten(c, 6, 30, b.w - 12, b.h - 36, 'rgba(0,0,0,0)', 10, KONTUR, 1.8);
  vieleck(c, [[cx, 34], [cx + 9, b.h - 7], [cx - 9, b.h - 7]], F.N1, KONTUR, 1);
  vieleck(c, [[cx, 6], [b.w - 1, 36], [1, 36]], farbe, KONTUR, 1.8);
  vieleck(c, [[cx, 6], [cx + 10, 36], [cx - 10, 36]], F.N8, KONTUR, 1);
  linie(c, cx, 0, cx, 8, KONTUR, 1.6);
  vieleck(c, [[cx, 0], [cx + 11, 3], [cx, 6]], F.A1, KONTUR, 0.9);
};

const schmiede: Maler = (c, b) => {
  schatten(c, 2, 6, b.w - 4, b.h - 10);
  kasten(c, 2, 26, b.w - 4, b.h - 30, F.S2, 3, KONTUR, 1.8);
  // Esse: Feuerstelle (Glut flackert in der Szene), Amboss, Person am Amboss
  kasten(c, 8, 34, 26, 20, F.S1, 3, KONTUR, 1.4);
  kasten(c, 12, 38, 18, 11, F.R2, 3, OHNE);
  person(c, b.w - 20, 40, F.H1, 1);
  vieleck(c, [[b.w - 48, 42], [b.w - 28, 42], [b.w - 32, 47], [b.w - 34, 54], [b.w - 43, 54], [b.w - 42, 47]], F.B2, KONTUR, 1.3);
  kasten(c, 0, 2, b.w, 26, F.H1, 3, KONTUR, 1.8);
  for (let x = 7; x < b.w; x += 9) linie(c, x, 3, x, 27, 'rgba(22,20,27,0.3)', 1);
  kasten(c, 12, 0, 16, 14, F.S2, 2, KONTUR, 1.4);
};

const zielscheibe: Maler = (c, b) => {
  const cx = b.w / 2;
  for (const s of [-1, 1]) balken(c, cx, 12, cx + s * 10, b.h - 2, F.E2, 2.4);
  schattenOval(c, cx, 14, 12, 12);
  for (const [r, f] of [[12, F.N8], [9, F.A2], [6, F.N8], [3, F.A1]] as const) kreis(c, cx, 13, r, f, r === 12 ? KONTUR : OHNE, 1.5);
  balken(c, cx + 1, 12, cx + 10, 6, F.E4, 1.2);
};

const schilde: Maler = (c, b) => {
  schatten(c, 2, 8, b.w - 4, b.h - 12);
  balken(c, 3, b.h - 8, b.w - 3, b.h - 8, F.E2, 3);
  for (let i = 0; i < 3; i++) {
    const x = 11 + i * ((b.w - 22) / 2);
    linie(c, x + 7, 1, x + 7, b.h - 6, F.E3, 2);
    vieleck(c, [[x - 7, 7], [x + 7, 7], [x + 6, 18], [x, 26], [x - 6, 18]], [F.A2, F.A4, F.G3][i]!, KONTUR, 1.4);
    if (i % 2) linie(c, x - 6, 15, x + 6, 15, F.N8, 3);
    else linie(c, x, 8, x, 24, F.A1, 3);
  }
};

const fackel: Maler = (c, b) => {
  schattenOval(c, b.w / 2, b.h - 4, 5, 3);
  balken(c, b.w / 2, 10, b.w / 2, b.h - 4, F.E2, 3);
  kasten(c, b.w / 2 - 4.5, 7, 9, 6, F.N3, 2, KONTUR, 1.2);
};

const heuballen: Maler = (c, b, v) => {
  schatten(c, 1, 3, b.w - 2, b.h - 6, 7);
  if (v % 2) {
    kasten(c, 1, 2, b.w - 2, b.h - 5, F.E4, 4, KONTUR, 1.5);
    for (const x of [b.w * 0.33, b.w * 0.66]) linie(c, x, 3, x, b.h - 4, F.E2, 1.5);
    for (let i = 0; i < 9; i++) linie(c, 5 + wurf(i) * (b.w - 14), 6 + wurf(i, 2) * (b.h - 14), 9 + wurf(i) * (b.w - 14), 5 + wurf(i, 2) * (b.h - 14), F.A1, 1);
  } else {
    kasten(c, 1, 2, b.w - 2, b.h - 5, F.E4, 9, KONTUR, 1.5);
    oval(c, 9, b.h / 2 - 1, 7, b.h / 2 - 4, F.A1, KONTUR, 1.2);
    oval(c, 9, b.h / 2 - 1, 3, b.h / 4 - 1, F.E4, F.E2, 1);
  }
};

const felsblock: Maler = (c, b, v) => {
  schattenOval(c, b.w / 2, b.h * 0.62, b.w / 2 - 3, b.h * 0.34);
  const p = Array.from({ length: 8 }, (_, i) => {
    const [a, q] = [(i / 4) * Math.PI, 0.8 + wurf(i, v) * 0.2];
    return [b.w / 2 + Math.cos(a) * (b.w / 2 - 2) * q, b.h / 2 + Math.sin(a) * (b.h / 2 - 2) * q] as const;
  });
  vieleck(c, p, F.S2, KONTUR, 1.7);
  vieleck(c, p.map(([x, y]) => [b.w / 2 + (x - b.w / 2) * 0.66 - 2, b.h / 2 + (y - b.h / 2) * 0.6 - b.h * 0.1] as const), v % 2 ? F.N5 : F.S3, OHNE);
  linie(c, b.w * 0.55, b.h * 0.5, b.w * 0.66, b.h * 0.78, 'rgba(22,20,27,0.4)', 1.3);
  if (v % 3 === 0) for (const [dx, dy] of [[0.3, 0.3], [0.42, 0.24], [0.24, 0.42]] as const) kreis(c, b.w * dx, b.h * dy, 3, F.G3, OHNE);
};

const stamm: Maler = (c, b) => {
  schatten(c, 2, 3, b.w - 4, b.h - 6, 6);
  kasten(c, 2, 2, b.w - 4, b.h - 5, F.E2, 7, KONTUR, 1.5);
  oval(c, b.w - 8, b.h / 2 - 0.5, 5, b.h / 2 - 4, F.E4, KONTUR, 1.2);
  oval(c, b.w - 8, b.h / 2 - 0.5, 2, b.h / 4 - 1, F.E3, OHNE);
  for (const x of [8, 17]) kreis(c, x, 5, 3.4, F.G3, OHNE);
};

const stumpf: Maler = (c, b, v) => {
  schattenOval(c, b.w / 2, b.h / 2 + 2, b.w / 2 - 3, b.h / 2 - 4);
  for (const [x, y] of [[2, b.h - 5], [b.w - 2, b.h - 6], [b.w / 2, b.h - 1]] as const) balken(c, b.w / 2, b.h / 2, x, y, F.E1, 4);
  kasten(c, 4, 7, b.w - 8, b.h - 11, F.E2, 5, KONTUR, 1.4);
  oval(c, b.w / 2, 8, b.w / 2 - 4, 5.4, F.E4, KONTUR, 1.3);
  oval(c, b.w / 2, 8, b.w / 4 - 2, 2.6, 'rgba(0,0,0,0)', F.E3, 1.1);
  if (v % 2) pilz(c, b.w - 6, b.h - 8, 0.7, F.A2);
};

const farn: Maler = (c, b, v) => {
  const [cx, cy] = [b.w / 2, b.h / 2 + 2];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 2 * Math.PI + v;
    c.beginPath();
    c.ellipse(cx + Math.cos(a) * b.w * 0.24, cy + Math.sin(a) * b.h * 0.24, b.w * 0.25, 2.8, a, 0, Math.PI * 2);
    c.fillStyle = i % 2 ? F.G2 : F.G3;
    c.fill();
  }
  kreis(c, cx, cy, 2.4, F.G4, OHNE);
};

/** Oberirdische Wurzelarme der „Alten Wurzel“; ungerade Varianten gespiegelt. */
const wurzelarm: Maler = (c, b, v) => {
  if (v % 2) {
    c.translate(b.w, 0);
    c.scale(-1, 1);
  }
  const arm = (y0: number, y1: number, l: number, d: number): void => {
    for (const [f, q] of [[KONTUR, 3], [F.E2, 0], [F.E3, -d * 0.62]] as const) {
      c.beginPath();
      c.moveTo(b.w, y0);
      c.quadraticCurveTo(b.w * 0.55, y0 - 8, b.w - l, y1);
      c.strokeStyle = f;
      c.lineWidth = d + q;
      c.lineCap = 'round';
      c.stroke();
    }
    c.lineCap = 'butt';
  };
  arm(b.h * 0.3, 10, b.w * 0.8, 9);
  arm(b.h * 0.55, b.h * 0.62, b.w - 8, 12);
  arm(b.h * 0.8, b.h - 9, b.w * 0.66, 8);
  for (let i = 0; i < 5; i++) kreis(c, b.w * (0.3 + i * 0.13), b.h * (0.5 + 0.12 * Math.sin(i * 3)), 3.4, F.G3, OHNE);
};

const iglu: Maler = (c, b, v) => {
  const farbe = [F.A6, F.W2, F.A2, F.G4][v % 4]!;
  schattenOval(c, b.w / 2, b.h - 10, b.w / 2 - 4, 9);
  c.beginPath();
  c.moveTo(3, b.h - 6);
  c.quadraticCurveTo(b.w / 2, -b.h * 0.72, b.w - 3, b.h - 6);
  c.closePath();
  c.fillStyle = farbe;
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.8;
  c.stroke();
  vieleck(c, [[b.w / 2, b.h * 0.3], [b.w * 0.68, b.h - 6], [b.w * 0.32, b.h - 6]], F.N1, KONTUR, 1.2);
  vieleck(c, [[b.w / 2, b.h * 0.3], [b.w * 0.32, b.h - 6], [b.w * 0.24, b.h - 6]], F.N8, KONTUR, 1);
  linie(c, 9, b.h - 12, b.w / 2, 9, 'rgba(255,255,255,0.35)', 2);
};

const feuerstelle: Maler = (c, b) => {
  const [cx, cy] = [b.w / 2, b.h / 2 + 4];
  oval(c, cx, cy, 15, 10, F.S1, OHNE);
  for (let i = 0; i < 9; i++) kreis(c, cx + Math.cos((i / 4.5) * Math.PI) * 16, cy + Math.sin((i / 4.5) * Math.PI) * 10, 4, i % 2 ? F.S3 : F.S2, KONTUR, 1.1);
  balken(c, cx - 9, cy + 3, cx + 9, cy - 3, F.E2, 3.4);
  balken(c, cx - 9, cy - 3, cx + 9, cy + 3, F.E3, 3.4);
};

const bienenstock: Maler = (c, b, v) => {
  schatten(c, 2, 6, b.w - 4, b.h - 10);
  for (const x of [5, b.w - 5]) linie(c, x, b.h - 8, x, b.h - 1, KONTUR, 3);
  kasten(c, 2, 8, b.w - 4, b.h - 14, [F.A1, F.W4, F.A7][v % 3]!, 2, KONTUR, 1.5);
  linie(c, 3, 18, b.w - 3, 18, 'rgba(46,44,54,0.5)', 1);
  kasten(c, b.w / 2 - 5, b.h - 12, 10, 3, F.N1, 1, OHNE);
  kasten(c, 0, 3, b.w, 7, F.N6, 2, KONTUR, 1.4);
};

const hochsitz: Maler = (c, b) => {
  schatten(c, 8, 20, b.w - 16, b.h - 24);
  for (const s of [-1, 1]) balken(c, b.w / 2 + s * 12, 28, b.w / 2 + s * 20, b.h - 3, F.E2, 3.4);
  for (const y of [44, 53, 62]) balken(c, b.w / 2 - 9, y, b.w / 2 + 9, y, F.E3, 2);
  kasten(c, 7, 14, b.w - 14, 24, F.E3, 2, KONTUR, 1.6);
  kasten(c, 14, 18, b.w - 28, 9, F.N1, 1, OHNE);
  vieleck(c, [[3, 17], [b.w / 2, 1], [b.w - 3, 17]], F.G2, KONTUR, 1.7);
};

const waldlaterne: Maler = (c, b) => {
  schattenOval(c, b.w / 2, b.h - 4, 5, 3);
  balken(c, b.w / 2, 12, b.w / 2, b.h - 4, F.E1, 2.6);
  kasten(c, b.w / 2 - 5, 4, 10, 11, F.A1, 2, KONTUR, 1.3);
  vieleck(c, [[b.w / 2 - 7, 5], [b.w / 2, 0], [b.w / 2 + 7, 5]], F.N2, KONTUR, 1);
};

const kristall: Maler = (c, b, v) => {
  schattenOval(c, b.w / 2, b.h - 6, b.w / 2 - 4, 5);
  const [f, h] = v % 2 ? [F.A5, F.A7] : [F.W3, F.W4];
  for (const [x, y, w, t] of [[b.w * 0.25, b.h - 5, 5, 12], [b.w * 0.75, b.h - 5, 5, 14], [b.w * 0.5, b.h - 3, 7, 24]] as const) {
    vieleck(c, [[x - w, y], [x - w, y - t + 5], [x, y - t - 3], [x + w, y - t + 5], [x + w, y]], f, KONTUR, 1.4);
    vieleck(c, [[x - w + 1.5, y - 2], [x - w + 1.5, y - t + 5], [x, y - t], [x, y - 2]], h, OHNE);
  }
};

const seerosen: Maler = (c, b, v) => {
  for (let i = 0; i < 5; i++) {
    const [x, y] = [9 + wurf(i, v) * (b.w - 18), 8 + wurf(i, v + 3) * (b.h - 16)];
    c.beginPath();
    c.moveTo(x, y);
    c.ellipse(x, y, 8, 5.6, 0, 0.5, Math.PI * 2);
    c.closePath();
    c.fillStyle = i % 2 ? F.G3 : F.G4;
    c.fill();
    c.strokeStyle = F.G1;
    c.lineWidth = 1;
    c.stroke();
    if (i % 2 === 0) kreis(c, x - 2, y - 1, 2.8, F.A7, F.N8, 1.2);
  }
};

const steg: Maler = (c, b) => {
  const l = b.w > b.h;
  schatten(c, 0, 0, b.w - 3, b.h - 4, 2);
  kasten(c, 0, 0, b.w, b.h, F.E3, 2, KONTUR, 1.6);
  for (let t = 9; t < (l ? b.w : b.h) - 2; t += 9) l ? linie(c, t, 1, t, b.h - 1, F.E2, 1.2) : linie(c, 1, t, b.w - 1, t, F.E2, 1.2);
  for (const [x, y] of [[3, b.h - 3], [b.w - 3, b.h - 3]] as const) kreis(c, x, y, 3, F.E1, KONTUR, 1);
};

const kinderbude = (c: Ctx, b: { w: number; h: number }): void => {
  schatten(c, 2, 12, b.w - 4, b.h - 14);
  kasten(c, 2, 16, b.w - 4, b.h - 18, F.E2, 3, KONTUR, 1.7);
  person(c, b.w / 2, b.h - 26, F.G3, 2);
  kasten(c, 0, b.h - 17, b.w, 15, F.E4, 2);
  for (let i = 0; i < 5; i++) kasten(c, 6 + i * ((b.w - 20) / 4), b.h - 22, 8, 8, BUNT[i]!, 2, KONTUR, 1);
  markise(c, -1, 6, b.w + 2, b.h * 0.36, F.G2, F.E4);
};

export const WALD_MOTIVE = {
  ritterzelt, schmiede, zielscheibe, schilde, fackel, heuballen, felsblock, fels: felsblock, stamm, stumpf, farn, wurzelarm, iglu, feuerstelle,
  bienenstock, hochsitz, waldlaterne, kristall, seerosen, steg, ritterbude: (c, b) => kinderbude(c, b),
} as const satisfies Record<string, Maler>;
