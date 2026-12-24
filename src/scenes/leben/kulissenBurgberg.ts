/** AL-3 – Bilder und Bewegung von Burgberg und Weinbergen (Lage in `world/maps/achsenburg/belebung/burgberg.ts`). */
import { BODEN, BUNT, F, fahrgast, FIGURHOCH, HOCH, kasten, kreis, linie, markise, oval, schattenKasten, schattenOval, schrift, stab, vieleck, type Ctx, type Malerei } from './malen';

/** Rundzelt eines Ritterlagers mit Wimpel. */
function zelt(c: Ctx, v: number): void {
  const [a, b] = [[F.blau, F.creme], [F.rot, F.gelb], [F.laub, F.creme]][v % 3]! as [string, string];
  schattenOval(c, 5, 9, 30, 18);
  for (let i = 0; i < 8; i++) {
    const [x0, x1] = [-28 + i * 7, -21 + i * 7];
    const unten = (x: number): number => 8 + Math.sqrt(Math.max(0, 1 - (x / 28) ** 2)) * 11;
    vieleck(c, [[x0, -4], [x1, -4], [x1, unten(x1)], [x0, unten(x0)]], i % 2 ? b : a, null);
    vieleck(c, [[x0 * 1.1, -4], [x1 * 1.1, -4], [0, -34]], i % 2 ? a : b, null);
  }
  linie(c, -31, -4, 31, -4, F.kontur, 1.4);
  c.beginPath();
  c.moveTo(-31, -4);
  c.lineTo(0, -34);
  c.lineTo(31, -4);
  c.moveTo(-28, -4);
  c.lineTo(-28, 8);
  c.ellipse(0, 8, 28, 11, 0, Math.PI, 0, true);
  c.lineTo(28, -4);
  c.strokeStyle = F.kontur;
  c.lineWidth = 1.4;
  c.stroke();
  vieleck(c, [[-7, 19], [0, -3], [7, 19]], F.dunkel);
  linie(c, 0, -34, 0, -44, F.kontur, 1.4);
  vieleck(c, [[0, -44], [12, -40.5], [0, -37]], a, F.kontur, 0.9);
}

function schmiede(c: Ctx): void {
  schattenKasten(c, -32, -20, 64, 40, 3, 5);
  kasten(c, -30, -18, 34, 36, F.grau, F.kontur, 3, 1.5);
  for (let y = -10; y < 18; y += 8) linie(c, -29, y, 3, y, F.stahl, 0.8);
  kasten(c, -24, -8, 22, 17, F.kontur, null, 3);
  // Amboss auf dem Holzklotz
  kreis(c, 18, 6, 10, F.holzDunkel, F.kontur);
  vieleck(c, [[6, -4], [26, -4], [32, -1], [24, 3], [22, 8], [13, 8], [12, 3]], F.stahl);
}

function ziehbrunnen(c: Ctx): void {
  schattenOval(c, 5, 8, 21, 15);
  oval(c, 0, 4, 19, 14, F.grau, F.kontur, 1.5);
  oval(c, 0, 3, 13, 9, F.nacht, F.kontur);
  for (const s of [-1, 1]) stab(c, s * 17, 4, s * 17, -24, F.holz, 3);
  stab(c, -17, -12, 17, -12, F.holzHell, 2);
  linie(c, 2, -11, 2, 0, F.kontur, 1);
  kasten(c, -2, -1, 8, 7, F.holz, F.kontur, 1);
  vieleck(c, [[-25, -20], [-18, -36], [18, -36], [25, -20]], F.nacht);
  linie(c, -21, -28, 21, -28, 'rgba(251,243,222,0.3)', 1);
}

function stroh(c: Ctx, v: number): void {
  const ballen = (x: number, y: number): void => {
    kasten(c, x - 12, y - 7, 24, 14, F.holzHell, F.holzDunkel, 3);
    for (const s of [-5, 5]) linie(c, x + s, y - 6.5, x + s, y + 6.5, F.holzDunkel, 1);
    for (let i = 0; i < 5; i++) linie(c, x - 10 + i * 4, y - 3 + (i % 3) * 3, x - 7 + i * 4, y - 4 + (i % 3) * 3, F.gelb, 1);
  };
  schattenKasten(c, -13, -8, 26, 16, 3, 3);
  ballen(0, 0);
  if (v) ballen(-4, -11);
}

function picknick(c: Ctx, v: number): void {
  const farbe = [F.rot, F.blau, F.laub][v % 3]!;
  schattenKasten(c, -25, -17, 50, 34, 2, 2);
  c.save();
  c.beginPath();
  c.roundRect(-25, -17, 50, 34, 2);
  c.fillStyle = F.creme;
  c.fill();
  c.clip();
  c.globalAlpha = 0.55;
  c.fillStyle = farbe;
  for (let i = 0; i < 5; i++) {
    c.fillRect(-25 + i * 11, -17, 5.5, 34);
    c.fillRect(-25, -17 + i * 9, 50, 4.5);
  }
  c.restore();
  kasten(c, -25, -17, 50, 34, null, F.kontur, 2, 1);
  kasten(c, -6, -7, 13, 9, F.holz, F.kontur, 2, 1);
  c.beginPath();
  c.arc(0.5, -6, 5, Math.PI, 0);
  c.strokeStyle = F.holzDunkel;
  c.lineWidth = 1.5;
  c.stroke();
  kreis(c, 13, 2, 3.4, F.creme, F.kontur, 0.8);
  kreis(c, 13, 2, 1.6, F.rot);
  kreis(c, -11, 8, 2, F.laubHell, F.kontur, 0.6);
  for (const [x, y, i] of [[-17, -6, v], [17, -9, v + 1], [2, 10, v + 2]] as const) {
    c.save();
    c.translate(x, y);
    c.scale(1.6, 1.6);
    fahrgast(c, 0, 0, i);
    c.restore();
  }
}

function traubenhaufen(c: Ctx, x: number, y: number, b: number, h: number): void {
  for (let j = 0; j * 4 < h; j++) for (let i = 0; i * 4.4 < b; i++) kreis(c, x + i * 4.4 + (j % 2) * 2, y + j * 4, 2.6, (i + j) % 4 ? F.lila : F.nacht, F.kontur, 0.4);
}

function traubenwagen(c: Ctx, v: number): void {
  schattenKasten(c, -28, -14, 56, 30, 3, 4);
  for (const x of [-17, 17]) for (const y of [-14, 14]) kasten(c, x - 6, y - 2.5, 12, 5, F.kontur, null, 1.5);
  kasten(c, -28, -13, 56, 26, v ? F.laub : F.holz, F.kontur, 2, 1.5);
  kasten(c, -24, -9, 48, 18, F.erde, null, 1);
  traubenhaufen(c, -20, -6, 42, 14);
  for (const [x, y] of [[-10, -4], [8, 3], [17, -5]] as const) oval(c, x, y, 4, 2.4, F.laubHell);
  stab(c, 28, 0, 40, 0, F.stahl, 2);
}

function faesser(c: Ctx): void {
  schattenKasten(c, -23, -8, 46, 24, 4, 4);
  const fass = (x: number, y: number): void => {
    kreis(c, x, y, 10.5, F.holz, F.kontur, 1.5);
    kreis(c, x, y, 7.5, F.holzHell, F.holzDunkel, 1);
    for (const d of [-3, 0, 3]) linie(c, x + d, y - 6, x + d, y + 6, F.holzDunkel, 0.7);
    kreis(c, x, y + 3, 1.5, F.kontur);
  };
  fass(-11, 5);
  fass(11, 5);
  fass(0, -13);
}

/** Tisch mit zwei Bänken; auf den Bänken sitzen Gäste. */
function festtisch(c: Ctx, v: number): void {
  schattenKasten(c, -32, -14, 64, 30, 2, 3);
  for (const y of [-15, 9]) kasten(c, -30, y, 60, 6, F.holzDunkel, F.kontur, 1, 1);
  kasten(c, -32, -7, 64, 14, F.holzHell, F.kontur, 1.5);
  kasten(c, -32, -2.5, 64, 5, v ? F.blau : F.rot, null, 0);
  for (const x of [-22, -6, 10, 24]) {
    kasten(c, x - 1.5, -5, 3.4, 5, F.lila, F.creme, 1, 0.8);
    kreis(c, x + 5, 3, 2.4, F.creme, F.kontur, 0.6);
  }
  for (const [x, y, i] of [[-20, -13, 0], [6, -13, 1], [22, -13, 2], [-8, 10, 3]] as const) {
    c.save();
    c.translate(x, y);
    c.scale(1.5, 1.5);
    fahrgast(c, 0, 0, i + v * 2);
    c.restore();
  }
}

function saftbar(c: Ctx): void {
  schattenKasten(c, -33, -16, 66, 34, 3, 5);
  kasten(c, -32, -4, 64, 22, F.holz, F.kontur, 2, 1.5);
  for (let x = -24; x < 32; x += 8) linie(c, x, 5, x, 17, F.holzDunkel, 0.8);
  for (let i = 0; i < 6; i++) kasten(c, -25 + i * 9.5, -2, 4, 6, i % 2 ? F.lila : F.laubHell, F.creme, 1, 0.8);
  markise(c, -35, -22, 70, 15, F.lila);
  kasten(c, -33, -37, 66, 14, F.creme, F.kontur, 3);
  schrift(c, 'Traubensaft', 0, -30, 9);
}

function scheuche(c: Ctx): void {
  stab(c, 0, 0, 0, -30, F.holzDunkel, 2);
  stab(c, -15, -23, 15, -23, F.holzDunkel, 2);
  vieleck(c, [[-15, -27], [15, -27], [15, -20], [7, -19], [8, -5], [-8, -5], [-7, -19], [-15, -20]], F.schiefer);
  kasten(c, -3, -15, 5, 5, F.gelb, null, 0.5);
  for (const s of [-1, 1]) for (const d of [-2, 0, 2]) linie(c, s * 15, -23, s * 20, -23 + d * 1.6, F.gelb, 1);
  kreis(c, 0, -33, 6, F.holzHell, F.kontur);
  kreis(c, -2, -33, 0.8, F.kontur);
  kreis(c, 2, -33, 0.8, F.kontur);
  vieleck(c, [[-10, -36], [10, -36], [4, -46], [-4, -45]], F.erde);
}

/** Lage des Papierdrachens über dem Kind; die Schnur zeichnet das Bild der Schnur selbst. */
const flug = (t: number): { dx: number; dy: number; winkel: number } => ({ dx: 46 + Math.sin(t / 90) * 16, dy: -92 + Math.sin(t / 61) * 9, winkel: 0.5 + Math.sin(t / 45) * 0.16 });

export const BURGBERG_MALEREI = {
  zelt: { bild: [80, 104], tiefe: BODEN, male: zelt },
  schmiede: {
    bild: [80, 56],
    tiefe: BODEN,
    male: schmiede,
    teile: [{
      bild: [70, 50],
      tiefe: BODEN + 0.1,
      bilder: 6,
      male: (c, _, b) => {
        for (const [r, f] of [[8, F.orange], [5.5, F.gelb], [2.5, F.creme]] as const) oval(c, -13, 3, r + (b % 2), r * 0.7 + ((b + 1) % 2) * 0.8, f);
        if (b < 4) for (let i = 0; i < 6; i++) kreis(c, 17 + Math.cos(i * 1.1 + 3.3) * (3 + b * 3.4), -5 + Math.sin(i * 1.1 + 3.3) * (3 + b * 2.6), 1.4 - b * 0.25, i % 2 ? F.gelb : F.orange);
      },
      bewege: (t) => ({ bild: Math.floor(t / 8) % 6 }),
    }],
  },
  ziehbrunnen: { bild: [64, 84], tiefe: BODEN, male: ziehbrunnen },
  lagerfeuer: {
    bild: [44, 36],
    tiefe: BODEN,
    male: (c) => {
      for (let i = 0; i < 9; i++) kreis(c, Math.cos(i * 0.7) * 12, 2 + Math.sin(i * 0.7) * 8, 3, F.grau, F.kontur, 0.9);
      oval(c, 0, 2, 9, 5.5, F.kontur);
      linie(c, -8, 5, 7, -1, F.holzDunkel, 3.5);
      linie(c, -7, -1, 8, 5, F.holz, 3.5);
    },
    teile: [{
      bild: [30, 44],
      tiefe: BODEN + 0.1,
      dy: -6,
      bilder: 4,
      male: (c, _, b) => {
        for (const [g, f] of [[1, F.orange], [0.68, F.gelb], [0.36, F.creme]] as const) {
          c.beginPath();
          c.moveTo(-8 * g, 8);
          c.quadraticCurveTo(-11 * g, -2, (b % 2 ? 4 : -4) * g, (-14 - (b % 3) * 3) * g + 2);
          c.quadraticCurveTo(11 * g, 0, 8 * g, 8);
          c.closePath();
          c.fillStyle = f;
          c.fill();
        }
      },
      bewege: (t) => ({ bild: Math.floor(t / 9) % 4 }),
    }],
  },
  stroh: { bild: [44, 48], tiefe: BODEN, male: stroh },
  muenzfernrohr: {
    bild: [36, 64],
    tiefe: BODEN,
    male: (c) => {
      schattenOval(c, 4, 3, 8, 5);
      kasten(c, -6, -2, 12, 6, F.grau, F.kontur, 2);
      stab(c, 0, 0, 0, -18, F.stahl, 3);
      vieleck(c, [[-14, -28], [8, -23], [8, -14], [-14, -17]], F.nacht);
      kasten(c, 7, -23, 5, 9, F.gelb, F.kontur, 1);
    },
  },
  picknick: { bild: [64, 48], tiefe: BODEN, male: picknick },
  drachen: {
    bild: [2, 2],
    tiefe: BODEN,
    male: () => undefined,
    teile: [
      // Die Schnur ist ein Streifen vom Kind zum Drachen; Länge und Winkel folgen dem mittleren Flugweg.
      { bild: [106, 6], tiefe: FIGURHOCH, male: (c) => linie(c, -52, 0, 52, 0, 'rgba(46,44,54,0.5)', 1), bewege: (t) => { const p = flug(t); return { dx: p.dx / 2, dy: (p.dy + 4) / 2, winkel: Math.atan2(p.dy - 4, p.dx) }; } },
      {
        bild: [44, 84],
        tiefe: HOCH,
        male: (c) => {
          for (let i = 0; i < 4; i++) vieleck(c, [[-4, 20 + i * 6], [4, 23 + i * 6], [4, 19 + i * 6], [-4, 24 + i * 6]], BUNT[i]!, null);
          linie(c, 0, 16, 0, 40, F.kontur, 0.8);
          vieleck(c, [[0, -20], [14, -4], [0, 17], [-14, -4]], F.rot);
          vieleck(c, [[0, -20], [14, -4], [0, -4]], F.gelb);
          vieleck(c, [[0, 17], [-14, -4], [0, -4]], F.gelb);
        },
        bewege: flug,
      },
    ],
  },
  traubenwagen: { bild: [92, 48], tiefe: BODEN, male: traubenwagen },
  vogelscheuche: { bild: [2, 2], tiefe: BODEN, male: () => undefined, teile: [{ bild: [48, 104], tiefe: BODEN + 0.1, male: scheuche, bewege: (t) => ({ winkel: Math.sin(t / 70) * 0.05 }) }] },
  festtisch: { bild: [76, 56], tiefe: BODEN, male: festtisch },
  saftbar: { bild: [84, 80], tiefe: BODEN, male: saftbar },
  faesser: { bild: [58, 60], tiefe: BODEN, male: faesser },
} satisfies Record<string, Malerei>;
