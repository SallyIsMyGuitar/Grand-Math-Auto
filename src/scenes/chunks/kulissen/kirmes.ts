/** WL-1 – Kulissen der Kirmes: Standflächen der Fahrgeschäfte, Festzelt, Buden und Kleinteile. Bewegtes: `scenes/leben/wurzelburg`. */
import type { Maler } from '.';
import { balken, BUNT, F, kasten, kreis, KONTUR, linie, markise, OHNE, oval, person, schatten, schattenOval, schrift, tafel, vieleck, wurf, type Ctx } from './pinsel';

/** Runder Zaun mit Lücke im Süden. */
function rundzaun(c: Ctx, cx: number, cy: number, r: number): void {
  c.beginPath();
  c.arc(cx, cy, r, Math.PI * 0.6, Math.PI * 2.4);
  c.strokeStyle = KONTUR;
  c.lineWidth = 5;
  c.stroke();
  c.strokeStyle = F.N8;
  c.lineWidth = 2.6;
  c.stroke();
  for (let i = 0; i <= 18; i++) {
    const a = Math.PI * (0.6 + (1.8 * i) / 18);
    kreis(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.2, i % 2 ? F.A2 : F.A1, KONTUR, 1.2);
  }
}

const kettenkarussell: Maler = (c, b) => {
  const [cx, cy, r] = [b.w / 2, b.h / 2, b.w / 2 - 6];
  kreis(c, cx, cy, r, F.S3, KONTUR, 2);
  for (let i = 1; i < 5; i++) kreis(c, cx, cy, r * (1 - i * 0.16), i % 2 ? F.S4 : F.S3, F.S2, 1);
  rundzaun(c, cx, cy, r - 2);
  // Stufen am Eingang
  for (let i = 0; i < 3; i++) kasten(c, cx - 22 + i * 3, b.h - 12 - i * 6, 44 - i * 6, 7, [F.N5, F.N6, F.N7][i]!, 2, KONTUR, 1);
  kreis(c, cx, cy, 24, F.A2, KONTUR, 2);
  for (let i = 0; i < 12; i++) kreis(c, cx + Math.cos((i / 6) * Math.PI) * 19, cy + Math.sin((i / 6) * Math.PI) * 19, 2.2, F.A1, OHNE);
};

const autoscooter: Maler = (c, b) => {
  schatten(c, 0, 0, b.w, b.h, 8);
  kasten(c, 0, 0, b.w, b.h, F.A5, 10, KONTUR, 2);
  kasten(c, 8, 26, b.w - 16, b.h - 34, F.B2, 6, KONTUR, 1.5);
  c.save();
  c.beginPath();
  c.roundRect(9, 27, b.w - 18, b.h - 36, 5);
  c.clip();
  for (let x = 9; x < b.w; x += 32) for (let y = 27; y < b.h; y += 32) if (((x - 9) / 32 + (y - 27) / 32) % 2 === 0) {
    c.fillStyle = 'rgba(255,255,255,0.07)';
    c.fillRect(x, y, 32, 32);
  }
  c.restore();
  // Stern in der Mitte der Fahrfläche, Lampenband ringsum
  c.globalAlpha = 0.35;
  stern(c, b.w / 2, b.h / 2 + 10, 34, F.A1);
  c.globalAlpha = 1;
  for (let x = 14; x < b.w - 8; x += 15) for (const y of [4.5, b.h - 4]) kreis(c, x, y === 4.5 ? 22 : y, 2, x % 30 < 15 ? F.A1 : F.N8, OHNE);
  schrift(c, 'AUTOSCOOTER', b.w / 2, 12, 14, F.A1, F.N1);
  for (const x of [22, b.w - 22]) stern(c, x, 12, 7, F.A7);
};

function stern(c: Ctx, x: number, y: number, r: number, farbe: string): void {
  vieleck(c, Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.45 : r;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q] as const;
  }), farbe, KONTUR, 1.1);
}

/** Podest und Gestell der Schiffschaukel; das Schiff schwingt in der Szene. */
const schiffschaukel: Maler = (c, b) => {
  schatten(c, 4, b.h - 44, b.w - 8, 42, 6);
  kasten(c, 4, b.h - 46, b.w - 8, 44, F.E2, 6, KONTUR, 2);
  for (let x = 18; x < b.w - 10; x += 14) linie(c, x, b.h - 44, x, b.h - 14, F.E1, 1);
  kasten(c, 4, b.h - 14, b.w - 8, 12, F.R3, 4);
  for (let x = 14; x < b.w - 8; x += 14) kreis(c, x, b.h - 8, 2, F.A1, OHNE);
  const cx = b.w / 2;
  for (const s of [-1, 1]) balken(c, cx, 12, cx + s * (b.w / 2 - 20), b.h - 26, F.A1, 7);
};

const festzelt: Maler = (c, b) => {
  schatten(c, 2, 8, b.w - 4, b.h - 10, 6);
  // Vorderseite mit Eingängen
  kasten(c, 4, b.h - 46, b.w - 8, 42, F.N7, 3, KONTUR, 2);
  const n = Math.max(3, Math.round(b.w / 80));
  for (let i = 0; i < n; i++) {
    const x = 4 + ((b.w - 8) * (i + 0.5)) / n;
    kasten(c, x - 22, b.h - 38, 44, 34, F.H1, 6, KONTUR, 1.5);
    for (let k = 0; k < 4; k++) kreis(c, x - 15 + k * 10, b.h - 32, 2.2, F.A1, OHNE);
    if (i === (n - 1) / 2) kasten(c, x - 14, b.h - 22, 28, 18, F.E3, 2, KONTUR, 1);
    else person(c, x - 7, b.h - 17, BUNT[i % 8]!, i), person(c, x + 9, b.h - 15, BUNT[(i + 3) % 8]!, i + 1);
  }
  markise(c, 0, 6, b.w, b.h - 58, F.G3, F.N8, 22);
  linie(c, 6, (b.h - 46) / 2, b.w - 6, (b.h - 46) / 2, 'rgba(22,20,27,0.35)', 2);
  tafel(c, 'FESTZELT ZUR KNOLLE', b.w / 2, b.h - 58, 178, 18, F.H1, F.A1);
  for (const x of [8, b.w / 2, b.w - 8]) {
    linie(c, x, 0, x, 16, KONTUR, 2);
    vieleck(c, [[x, 0], [x + 14, 4], [x, 8]], F.A2, KONTUR, 1);
  }
};

const biertisch: Maler = (c, b, v) => {
  const l = b.w - 6;
  schatten(c, 3, 2, l, b.h - 6, 3);
  for (const y of [2, b.h - 10]) kasten(c, 3, y, l, 7, F.E3, 2, KONTUR, 1.2);
  kasten(c, 3, 13, l, 15, F.E4, 2);
  linie(c, 5, 20, l, 20, F.E3, 1);
  for (let i = 0; i < 3; i++) {
    const x = 14 + i * ((l - 16) / 2);
    if ((i + v) % 2) {
      // Limo mit Trinkhalm
      kreis(c, x, 20, 3.4, F.A6, KONTUR, 1);
      linie(c, x, 20, x + 3, 15, F.A2, 1.3);
    } else {
      kreis(c, x, 20.5, 4.6, F.N8, KONTUR, 1);
      oval(c, x, 20.5, 3, 2, F.H2, OHNE);
    }
  }
};

const BUDEN = [
  { text: 'ZUCKERWATTE', farbe: F.A7 },
  { text: 'WAFFELN', farbe: F.R4 },
  { text: 'HERZEN', farbe: F.A2 },
  { text: 'DOSEN', farbe: F.A4 },
  { text: 'POPCORN', farbe: F.A1 },
  { text: 'LIMO', farbe: F.G3 },
] as const;

const bude: Maler = (c, b, v) => {
  const { text, farbe } = BUDEN[v % BUDEN.length]!;
  schatten(c, 2, 12, b.w - 4, b.h - 14);
  kasten(c, 2, 14, b.w - 4, b.h - 16, F.H1, 3, KONTUR, 1.8);
  person(c, b.w / 2, b.h - 27, farbe, v + 1);
  // Auslage
  const y = b.h - 24;
  if (v === 0) for (let i = 0; i < 4; i++) {
    const x = 12 + i * ((b.w - 24) / 3);
    linie(c, x, y + 8, x, y - 2, F.N8, 1.5);
    kreis(c, x, y - 4, 6, i % 2 ? F.W4 : F.A7, KONTUR, 1);
  }
  if (v === 2) for (let i = 0; i < 5; i++) {
    const x = 11 + i * ((b.w - 22) / 4);
    vieleck(c, [[x, y + 6], [x - 6, y - 1], [x - 3, y - 5], [x, y - 2], [x + 3, y - 5], [x + 6, y - 1]], F.H2, KONTUR, 1);
    kreis(c, x, y - 0.5, 1.6, i % 2 ? F.A7 : F.N8, OHNE);
  }
  if (v === 3) for (const x of [16, b.w - 16]) for (const [dx, dy] of [[-5, 3], [0, 3], [5, 3], [-2.5, -4], [2.5, -4], [0, -10]] as const) kasten(c, x + dx - 2.2, y + dy - 3, 4.6, 6.4, dy < -8 ? F.A2 : F.N6, 1, KONTUR, 0.9);
  if (v === 4) for (const x of [14, 26, b.w - 26, b.w - 14]) {
    vieleck(c, [[x - 5, y - 3], [x + 5, y - 3], [x + 3.5, y + 7], [x - 3.5, y + 7]], F.A2, KONTUR, 1);
    for (const dx of [-3, 0, 3]) kreis(c, x + dx, y - 4, 2.4, F.N8, F.E4, 0.7);
  }
  if (v === 1 || v === 5) for (const x of [13, 24, b.w - 24, b.w - 13]) {
    if (v === 1) kasten(c, x - 4.5, y - 4, 9, 9, F.E4, 2, KONTUR, 1), linie(c, x, y - 4, x, y + 5, F.E2, 1), linie(c, x - 4, y, x + 4, y, F.E2, 1);
    else kasten(c, x - 3, y - 6, 6, 12, [F.A6, F.A2, F.G4, F.A1][Math.round(x) % 4]!, 2, KONTUR, 1);
  }
  kasten(c, 0, b.h - 18, b.w, 16, F.N7, 2);
  for (let x = 8; x < b.w - 2; x += 12) linie(c, x, b.h - 17, x, b.h - 3, F.H4, 1.2);
  markise(c, -2, 8, b.w + 4, b.h * 0.4, farbe);
  tafel(c, text, b.w / 2, 7, Math.min(b.w, text.length * 7.4 + 12), 13, F.N1, F.A1);
};

const entenangeln: Maler = (c, b) => {
  const [cx, cy, r] = [b.w / 2, b.h / 2, b.w / 2 - 4];
  schattenOval(c, cx, cy, r, r);
  kreis(c, cx, cy, r, F.A1, KONTUR, 2);
  for (let i = 0; i < 16; i++) {
    c.beginPath();
    c.arc(cx, cy, r - 1.5, (i / 8) * Math.PI, ((i + 0.5) / 8) * Math.PI);
    c.strokeStyle = F.A2;
    c.lineWidth = 6;
    c.stroke();
  }
  kreis(c, cx, cy, r - 8, F.W3, KONTUR, 1.5);
  kreis(c, cx, cy, r - 17, F.W2, OHNE);
  kreis(c, cx, cy, 13, F.N7, KONTUR, 1.5);
  schrift(c, '?', cx, cy + 0.5, 15, F.A2);
};

/** Hau den Lukas: Turm mit Skala und Glocke; der Schlitten steigt in der Szene. */
const lukas: Maler = (c, b) => {
  const cx = b.w / 2;
  schatten(c, cx - 11, 14, 22, b.h - 18);
  kasten(c, cx - 11, 14, 22, b.h - 24, F.A4, 3, KONTUR, 1.8);
  kasten(c, cx - 3, 20, 6, b.h - 40, F.N1, 2, OHNE);
  for (let i = 0; i < 6; i++) linie(c, cx + 5, 24 + i * 9, cx + 9, 24 + i * 9, F.A1, 1.6);
  kreis(c, cx, 9, 8, F.A1, KONTUR, 1.6);
  kreis(c, cx, 10, 2.4, F.E2, OHNE);
  kasten(c, 4, b.h - 16, b.w - 8, 13, F.E2, 4, KONTUR, 1.6);
  oval(c, cx, b.h - 10, 8, 3.6, F.A2, KONTUR, 1.2);
};

const torpfosten: Maler = (c, b) => {
  schatten(c, 2, 4, b.w - 4, b.h - 8);
  kasten(c, 2, 2, b.w - 4, b.h - 6, F.E2, 4, KONTUR, 1.8);
  for (let y = 7; y < b.h - 8; y += 8) linie(c, 4, y, b.w - 4, y - 3, F.A1, 2);
  oval(c, b.w / 2, b.h - 5, b.w / 2 - 1, 4, F.G3, KONTUR, 1.2);
};

const konfetti: Maler = (c, b) => {
  // verstreute Schnipsel, begehbar
  for (let i = 0; i < (b.w * b.h) / 260; i++) {
    const [x, y] = [wurf(i, 1) * b.w, wurf(i, 2) * b.h];
    c.save();
    c.translate(x, y);
    c.rotate(wurf(i, 3) * 3);
    c.fillStyle = BUNT[i % BUNT.length]!;
    c.fillRect(-1.6, -0.9, 3.2, 1.8);
    c.restore();
  }
};

export const KIRMES_MOTIVE = { kettenkarussell, autoscooter, schiffschaukel, festzelt, biertisch, bude, entenangeln, lukas, torpfosten, konfetti } as const satisfies Record<string, Maler>;
