/** WL-5 – Kulissen am See: Boote am Kai, Fischmarkt, Strandkörbe, Sonnenschirme, Sandburgen, Spielfeld. */
import type { Maler } from '.';
import { balken, BUNT, F, HAUT, kasten, kreis, KONTUR, linie, markise, OHNE, oval, person, schatten, schattenOval, schrift, tafel, vieleck, wurf } from './pinsel';

/** Kutter quer am Kai, Bug nach Osten. */
const kutter: Maler = (c, b, v) => {
  const [m, farbe] = [b.h * 0.6, [F.A4, F.R3, F.G2][v % 3]!];
  oval(c, b.w / 2, m + 8, b.w / 2 - 2, b.h * 0.34, 'rgba(22,20,27,0.24)', OHNE);
  const rumpf = (q: number): void => {
    c.beginPath();
    c.moveTo(4 + q, m - 15 + q);
    c.lineTo(b.w * 0.7, m - 17 + q);
    c.quadraticCurveTo(b.w * 0.9, m - 14 + q, b.w - 2 - q * 1.6, m);
    c.quadraticCurveTo(b.w * 0.9, m + 14 - q, b.w * 0.7, m + 17 - q);
    c.lineTo(4 + q, m + 15 - q);
    c.closePath();
  };
  for (const [q, f] of [[0, farbe], [4, F.E3]] as const) {
    rumpf(q);
    c.fillStyle = f;
    c.fill();
    c.strokeStyle = KONTUR;
    c.lineWidth = q ? 1.1 : 1.9;
    c.stroke();
  }
  kasten(c, 24, m - 22, 34, 28, F.N8, 3, KONTUR, 1.7);
  kasten(c, 21, m - 25, 40, 11, farbe, 3, KONTUR, 1.6);
  for (const x of [29, 43]) kasten(c, x, m - 11, 10, 8, F.W3, 1, KONTUR, 1.1);
  balken(c, 74, m - 4, 74, 3, F.E2, 3);
  linie(c, 74, 5, b.w - 10, m - 3, KONTUR, 1);
  linie(c, 74, 5, 56, m - 24, KONTUR, 1);
  vieleck(c, [[75, 4], [87, 8], [75, 12]], F.A1, KONTUR, 1);
  oval(c, 88, m + 5, 10, 6, F.G2, KONTUR, 1.1);
  for (let i = 0; i < 4; i++) linie(c, 81 + i * 4, m + 1, 83 + i * 4, m + 9, F.G4, 0.9);
};

const segler: Maler = (c, b, v) => {
  const m = b.h - 14;
  oval(c, b.w / 2, m + 3, b.w / 2 - 3, 9, 'rgba(22,20,27,0.24)', OHNE);
  c.beginPath();
  c.moveTo(3, m - 6);
  c.lineTo(b.w - 2, m - 6);
  c.quadraticCurveTo(b.w - 12, m + 9, b.w - 22, m + 9);
  c.lineTo(14, m + 9);
  c.closePath();
  c.fillStyle = F.N8;
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.7;
  c.stroke();
  linie(c, 9, m + 1, b.w - 10, m + 1, BUNT[v % 8]!, 3);
  balken(c, b.w * 0.45, m - 6, b.w * 0.45, 3, F.E2, 2.4);
  kasten(c, b.w * 0.45 + 2, m - 15, b.w * 0.4, 6, BUNT[v % 8]!, 3, KONTUR, 1.1);
};

const tretboot: Maler = (c, b, v) => {
  oval(c, b.w / 2, b.h / 2 + 3, b.w / 2 - 1, b.h / 2 - 3, 'rgba(22,20,27,0.24)', OHNE);
  for (const y of [2, b.h - 11]) kasten(c, 2, y, b.w - 4, 9, BUNT[v % 8]!, 4.5, KONTUR, 1.4);
  kasten(c, 9, 6, b.w - 20, b.h - 13, F.N8, 3, KONTUR, 1.3);
  for (const y of [9, b.h - 15]) kasten(c, 14, y, 9, 7, F.A1, 2, KONTUR, 1);
};

const fischstand: Maler = (c, b, v) => {
  schatten(c, 2, 12, b.w - 4, b.h - 14);
  kasten(c, 2, 14, b.w - 4, b.h - 17, F.W1, 3, KONTUR, 1.8);
  person(c, b.w / 2, b.h - 30, F.N8, v);
  kasten(c, 0, b.h - 24, b.w, 14, F.W4, 2);
  kasten(c, 1, b.h - 11, b.w - 2, 9, F.B3, 2);
  for (let i = 0; i < 5; i++) {
    const x = 10 + i * ((b.w - 20) / 4);
    oval(c, x, b.h - 17, 6, 2.8, [F.B3, F.R5, F.N6][(i + v) % 3]!, KONTUR, 1);
    vieleck(c, [[x - 5, b.h - 17], [x - 9, b.h - 20], [x - 9, b.h - 14]], [F.B3, F.R5, F.N6][(i + v) % 3]!, KONTUR, 0.9);
    kreis(c, x + 3, b.h - 17.6, 0.8, F.N1, OHNE);
  }
  markise(c, -1, 7, b.w + 2, b.h * 0.36, v % 2 ? F.R3 : F.W2);
  tafel(c, v % 2 ? 'FISCHSEMMEL' : 'FISCH', b.w / 2, 6.5, v % 2 ? b.w - 2 : 50, 12, F.N1, F.W4);
};

const kisten: Maler = (c, b, v) => {
  schatten(c, 2, 5, b.w - 4, b.h - 8);
  const kiste = (x: number, y: number, f: string): void => {
    kasten(c, x, y, 20, 16, f, 2, KONTUR, 1.5);
    linie(c, x + 1, y + 5.5, x + 19, y + 5.5, 'rgba(46,44,54,0.5)', 1);
    linie(c, x + 1, y + 10.5, x + 19, y + 10.5, 'rgba(46,44,54,0.5)', 1);
  };
  kiste(2, b.h - 19, F.E3);
  kiste(23, b.h - 19, v % 2 ? F.A4 : F.E4);
  kiste(12, b.h - 34, v % 2 ? F.E4 : F.E3);
};

const netz: Maler = (c, b, v) => {
  c.save();
  c.beginPath();
  c.ellipse(b.w / 2, b.h / 2, b.w / 2 - 2, b.h / 2 - 2, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(42,90,40,0.35)';
  c.fill();
  c.clip();
  for (let i = -b.h; i < b.w; i += 6) {
    linie(c, i, 0, i + b.h, b.h, v % 2 ? F.G1 : F.W1, 0.9);
    linie(c, i + b.h, 0, i, b.h, v % 2 ? F.G1 : F.W1, 0.9);
  }
  c.restore();
  for (let i = 0; i < 7; i++) kreis(c, b.w / 2 + Math.cos(i * 0.9) * (b.w / 2 - 3), b.h / 2 + Math.sin(i * 0.9) * (b.h / 2 - 3), 2.8, i % 2 ? F.R4 : F.N8, KONTUR, 1);
};

const anker: Maler = (c, b) => {
  const cx = b.w / 2;
  schatten(c, 4, b.h - 16, b.w - 8, 12);
  kasten(c, 4, b.h - 18, b.w - 8, 15, F.S3, 3, KONTUR, 1.7);
  schrift(c, 'WURZELBURG', cx, b.h - 10, 6.4, F.N1);
  c.beginPath();
  c.arc(cx, b.h - 42, 18, Math.PI * 0.08, Math.PI * 0.92);
  for (const [f, w] of [[KONTUR, 8], [F.B2, 5]] as const) {
    c.strokeStyle = f;
    c.lineWidth = w;
    c.stroke();
  }
  balken(c, cx, 14, cx, b.h - 24, F.B2, 5);
  balken(c, cx - 11, 19, cx + 11, 19, F.B2, 4);
  kreis(c, cx, 8, 5.5, 'rgba(0,0,0,0)', KONTUR, 5);
  kreis(c, cx, 8, 5.5, 'rgba(0,0,0,0)', F.B2, 2.6);
  for (const s of [-1, 1]) vieleck(c, [[cx + s * 22, b.h - 46], [cx + s * 13, b.h - 38], [cx + s * 21, b.h - 35]], F.B2, KONTUR, 1.3);
};

const raeucherofen: Maler = (c, b) => {
  schatten(c, 3, 14, b.w - 6, b.h - 18);
  kasten(c, 3, 14, b.w - 6, b.h - 18, F.S2, 3, KONTUR, 1.7);
  for (let y = 21; y < b.h - 6; y += 7) linie(c, 4, y, b.w - 4, y, F.S1, 1);
  kasten(c, 9, b.h - 20, b.w - 18, 13, F.N1, 4, KONTUR, 1.2);
  kasten(c, 12, b.h - 13, b.w - 24, 5, F.R4, 2, OHNE);
  kasten(c, b.w / 2 - 5, 2, 10, 14, F.N3, 2, KONTUR, 1.4);
};

const rettungsring: Maler = (c, b) => {
  const cx = b.w / 2;
  schattenOval(c, cx, b.h - 3, 6, 3);
  balken(c, cx, 8, cx, b.h - 4, F.N8, 3);
  kreis(c, cx, 10, 6.2, 'rgba(0,0,0,0)', KONTUR, 6);
  kreis(c, cx, 10, 6.2, 'rgba(0,0,0,0)', F.N8, 3.6);
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.arc(cx, 10, 6.2, i * 1.571, i * 1.571 + 0.75);
    c.strokeStyle = F.A2;
    c.lineWidth = 3.6;
    c.stroke();
  }
};

const poller: Maler = (c, b, v) => {
  schattenOval(c, 8, b.h - 4, 6, 3.4);
  kasten(c, 3, 5, 10, b.h - 8, F.N3, 3, KONTUR, 1.4);
  oval(c, 8, 5, 6.4, 3.6, F.N4, KONTUR, 1.3);
  if (v % 2 === 0) for (let i = 0; i < 3; i++) oval(c, 22, b.h - 6 - i * 2.4, 8, 3.8, 'rgba(0,0,0,0)', i % 2 ? F.E3 : F.E4, 2);
};

/** Sonnenschirm mit Badetuch, Person oder Tasche; begehbar. */
const strandplatz: Maler = (c, _b, v) => {
  const farbe = BUNT[v % 8]!;
  const x = 34;
  kasten(c, x, 10, 22, 42, BUNT[(v + 3) % 8]!, 2, KONTUR, 1.2);
  for (let y = 16; y < 50; y += 9) linie(c, x + 1, y, x + 21, y, F.N8, 2.4);
  if (v % 3 !== 2) {
    // Sonnenbad: Kopf oben, Füße unten
    const h = HAUT[v % 3]!;
    for (const dx of [-3, 3]) kasten(c, x + 11 + dx - 2, 34, 4, 15, h, 2, KONTUR, 0.9);
    kasten(c, x + 5, 20, 12, 17, BUNT[(v + 5) % 8]!, 4, KONTUR, 1.1);
    kreis(c, x + 11, 16, 4.8, h, KONTUR, 1.1);
    c.beginPath();
    c.arc(x + 11, 15, 4.8, Math.PI, 0);
    c.fillStyle = [F.H1, F.E4, F.N2][v % 3]!;
    c.fill();
  } else {
    kasten(c, x + 4, 14, 13, 10, F.A6, 3, KONTUR, 1.1);
    kreis(c, x + 12, 40, 5, F.A2, KONTUR, 1.1);
    linie(c, x + 8, 38, x + 16, 42, F.N8, 1.6);
  }
  schattenOval(c, 21, 25, 18, 17);
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.moveTo(19, 20);
    c.arc(19, 20, 17.5, (i / 4) * Math.PI, ((i + 1) / 4) * Math.PI);
    c.closePath();
    c.fillStyle = i % 2 ? F.N8 : farbe;
    c.fill();
  }
  kreis(c, 19, 20, 17.5, 'rgba(0,0,0,0)', KONTUR, 1.5);
  kreis(c, 19, 20, 2, F.A1, KONTUR, 1);
};

const strandkorb: Maler = (c, b, v) => {
  schatten(c, 2, 5, b.w - 4, b.h - 9);
  kasten(c, 2, 2, b.w - 4, b.h - 6, F.E4, 7, KONTUR, 1.7);
  markise(c, 4, 4, b.w - 8, 10, BUNT[v % 8]!, F.N8, 5);
  kasten(c, 5, 18, b.w - 10, b.h - 26, BUNT[v % 8]!, 3, KONTUR, 1.2);
  for (let x = 10; x < b.w - 6; x += 6) linie(c, x, 19, x, b.h - 9, F.N8, 2);
};

const sandburg: Maler = (c, b, v) => {
  schattenOval(c, b.w / 2, b.h - 8, b.w / 2 - 4, 7);
  oval(c, b.w / 2, b.h - 10, b.w / 2 - 3, 8, F.E3, OHNE);
  kasten(c, 9, b.h - 24, b.w - 18, 15, F.E4, 2, KONTUR, 1.3);
  for (const [x, h] of [[7, 21], [b.w - 17, 21], [b.w / 2 - 6, 28]] as const) {
    kasten(c, x, b.h - h - 6, 11, h, F.E4, 2, KONTUR, 1.3);
    for (const dx of [0, 4.2, 8.4]) kasten(c, x + dx, b.h - h - 9, 2.8, 4, F.E4, 0.5, KONTUR, 0.8);
  }
  linie(c, b.w / 2, b.h - 36, b.w / 2, b.h - 44, KONTUR, 1.2);
  vieleck(c, [[b.w / 2, b.h - 44], [b.w / 2 + 8, b.h - 41], [b.w / 2, b.h - 38]], BUNT[v % 8]!, KONTUR, 0.9);
};

const volleyballfeld: Maler = (c, b) => {
  kasten(c, 3, 3, b.w - 6, b.h - 6, 'rgba(251,243,222,0.28)', 1, F.A4, 3);
  linie(c, b.w / 2 + 5, 6, b.w / 2 + 5, b.h - 3, 'rgba(22,20,27,0.25)', 4);
};

const wachturm: Maler = (c, b) => {
  schatten(c, 6, 24, b.w - 12, b.h - 28);
  for (const x of [9, b.w - 9]) balken(c, x, 30, x, b.h - 3, F.E3, 3.4);
  for (const y of [42, 52]) balken(c, b.w / 2 - 7, y, b.w / 2 + 7, y, F.E4, 2);
  kasten(c, 5, 14, b.w - 10, 22, F.N8, 2, KONTUR, 1.7);
  person(c, b.w / 2, 23, F.A2, 1, 0.9);
  kasten(c, 5, 29, b.w - 10, 8, F.A2, 2, KONTUR, 1.3);
  vieleck(c, [[1, 16], [b.w / 2, 1], [b.w - 1, 16]], F.A2, KONTUR, 1.7);
  vieleck(c, [[b.w / 2 - 7, 9], [b.w / 2, 1], [b.w / 2 + 7, 9], [b.w / 2 + 11, 16], [b.w / 2 - 11, 16]], F.N8, KONTUR, 1);
};

const umkleide: Maler = (c, b, v) => {
  const farbe = [F.A4, F.A2, F.A1, F.G3, F.A7][v % 5]!;
  schatten(c, 3, 10, b.w - 6, b.h - 14);
  for (let i = 0; i < 5; i++) kasten(c, 3 + (i * (b.w - 6)) / 5, 14, (b.w - 6) / 5, b.h - 17, i % 2 ? F.N8 : farbe, 0, OHNE);
  kasten(c, 3, 14, b.w - 6, b.h - 17, 'rgba(0,0,0,0)', 2, KONTUR, 1.7);
  kasten(c, b.w / 2 - 6, 25, 12, b.h - 29, F.E3, 2, KONTUR, 1.3);
  kreis(c, b.w / 2, 31, 2, F.N1, OHNE);
  vieleck(c, [[0, 17], [b.w / 2, 1], [b.w, 17]], farbe, KONTUR, 1.7);
};

const eiswagen: Maler = (c, b) => {
  schatten(c, 3, 10, b.w - 6, b.h - 15);
  for (const x of [16, b.w - 22]) kreis(c, x, b.h - 7, 6, F.N1, KONTUR, 1.4), kreis(c, x, b.h - 7, 2.4, F.N6, OHNE);
  kasten(c, 2, 10, b.w - 18, b.h - 18, F.A7, 5, KONTUR, 1.8);
  kasten(c, b.w - 24, 20, 22, b.h - 28, F.N8, 6, KONTUR, 1.8);
  kasten(c, b.w - 16, 23, 12, 11, F.W3, 3, KONTUR, 1.2);
  kasten(c, 12, 20, 38, 17, F.H1, 2, KONTUR, 1.4);
  person(c, 31, 29, F.N8, 1, 0.85);
  markise(c, 9, 13, 44, 8, F.W3, F.N8, 7);
  kasten(c, 9, 36, 44, 4, F.N8, 1, KONTUR, 1.1);
  vieleck(c, [[56, 6], [66, 6], [61, 19]], F.E3, KONTUR, 1.2);
  for (const [x, y, f] of [[57.5, 5, F.A7], [64.5, 5, F.N8], [61, 1.6, F.E2]] as const) kreis(c, x, y + 1, 4, f, KONTUR, 1);
};

const picknick: Maler = (c, b, v) => {
  const farbe = [F.A2, F.A4, F.G3][v % 3]!;
  kasten(c, 3, 3, b.w - 6, b.h - 6, F.N8, 2, KONTUR, 1.2);
  c.save();
  c.globalAlpha = 0.55;
  for (let x = 3; x < b.w - 6; x += 12) (c.fillStyle = farbe), c.fillRect(x, 3, 6, b.h - 6);
  for (let y = 3; y < b.h - 6; y += 12) c.fillRect(3, y, b.w - 6, 6);
  c.restore();
  kasten(c, 7, 9, 17, 12, F.E3, 3, KONTUR, 1.3);
  linie(c, 8, 14, 23, 14, F.E1, 1);
  kreis(c, 38, 15, 6, F.N8, KONTUR, 1.1);
  for (const [dx, f] of [[-2, F.A2], [2, F.G4]] as const) kreis(c, 38 + dx, 15, 2.2, f, KONTUR, 0.6);
  kasten(c, 28, 27, 6, 11, F.A6, 2, KONTUR, 1);
  if (b.w > 50) kreis(c, 46, 33, 4.6, BUNT[(v + 2) % 8]!, KONTUR, 1.1);
};

const surfbretter: Maler = (c, b) => {
  balken(c, 2, b.h - 9, b.w - 2, b.h - 9, F.E2, 3);
  for (let i = 0; i < 4; i++) {
    const x = 9 + i * ((b.w - 18) / 3);
    oval(c, x + 3, b.h / 2 + 3, 5.4, b.h / 2 - 3, 'rgba(22,20,27,0.25)', OHNE);
    oval(c, x, b.h / 2, 5.6, b.h / 2 - 1, BUNT[(i * 3) % 8]!, KONTUR, 1.4);
    linie(c, x, 5, x, b.h - 5, F.N8, 1.7);
  }
};

const muscheln: Maler = (c, b, v) => {
  for (let i = 0; i < 3; i++) {
    const [x, y] = [5 + wurf(i, v) * (b.w - 10), 5 + wurf(i, v + 4) * (b.h - 10)];
    if (i === 0 && v % 3 === 0) vieleck(c, Array.from({ length: 10 }, (_, k) => [x + Math.cos(k * 0.628 - 1.57) * (k % 2 ? 2.4 : 5.4), y + Math.sin(k * 0.628 - 1.57) * (k % 2 ? 2.4 : 5.4)] as const), F.R4, KONTUR, 0.9);
    else {
      c.beginPath();
      c.arc(x, y, 3.4, Math.PI, 0);
      c.closePath();
      c.fillStyle = i % 2 ? F.H4 : F.N8;
      c.fill();
      c.strokeStyle = F.S2;
      c.lineWidth = 0.9;
      c.stroke();
    }
  }
};

export const SEE_MOTIVE = {
  kutter, segler, tretboot, fischstand, kisten, netz, anker, raeucherofen, rettungsring, poller, strandplatz, strandkorb, sandburg, volleyballfeld, wachturm, umkleide,
  eiswagen, picknick, surfbretter, muscheln,
} as const satisfies Record<string, Maler>;
