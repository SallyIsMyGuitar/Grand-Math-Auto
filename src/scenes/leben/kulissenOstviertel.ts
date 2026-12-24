/** AL-5 – Bilder und Bewegung von Gitterviertel und Gewerbe (Lage in `world/maps/achsenburg/belebung/ostviertel.ts`). */
import { BODEN, BUNT, F, FIGURHOCH, kasten, kreis, linie, oval, schattenKasten, schattenOval, schrift, stab, vieleck, type Ctx, type Malerei } from './malen';

/** Hüpfspiel mit ganzen Zahlen von −3 bis 3, passend zum Gitterviertel. */
function huepfspiel(c: Ctx): void {
  const felder = ['−3', '−2', '−1', '0', '1', '2', '3'];
  felder.forEach((z, i) => {
    const x = (i - 3) * 17;
    kasten(c, x - 8, -9, 16, 18, [F.blau, F.gelb, F.rot, F.creme, F.rot, F.gelb, F.blau][i]!, F.creme, 1.5, 1.4);
    schrift(c, z, x, 0.5, 9, i === 3 || i === 1 || i === 5 ? F.kontur : F.creme);
  });
}

function tischtennis(c: Ctx): void {
  schattenKasten(c, -20, -12, 40, 24, 2, 4);
  kasten(c, -20, -12, 40, 24, F.nacht, F.creme, 1.5, 1.6);
  linie(c, -19, 0, 19, 0, F.creme, 0.7);
  stab(c, 0, -14, 0, 14, F.creme, 1.4);
}

function vorgarten(c: Ctx, v: number): void {
  kasten(c, -30, -6, 60, 12, F.erde, F.kontur, 2, 1);
  for (let i = 0; i < 7; i++) {
    const x = -25 + i * 8.4;
    if ((i + v) % 3 === 0) kreis(c, x, -1, 5.4, F.laub, F.laubDunkel, 1);
    else {
      oval(c, x, 1, 4.4, 3.6, F.laubHell);
      kreis(c, x - 1.6, -1.5, 2.2, BUNT[(i + v * 2) % BUNT.length]!);
      kreis(c, x + 2, 1.5, 1.9, BUNT[(i + v * 2) % BUNT.length]!);
    }
  }
}

function waesche(c: Ctx, v: number): void {
  const farben = v ? [F.rot, F.creme, F.blau] : [F.gelb, F.lila, F.creme];
  vieleck(c, [[-17, -8], [-7, -8], [-5, -4], [-8, -3], [-8, 5], [-16, 5], [-16, -3], [-19, -4]], farben[0]!);
  kasten(c, -3, -8, 8, 12, farben[1]!, F.kontur, 0.5, 1);
  vieleck(c, [[8, -8], [17, -8], [17, 6], [13, 6], [12.5, -2], [12, 6], [8, 6]], farben[2]!);
}

function schachfigur(c: Ctx, x: number, y: number, art: number, hell: boolean): void {
  const [f, r] = hell ? [F.creme, F.kontur] : [F.dunkel, F.creme];
  oval(c, x + 1.5, y + 3, 4.6, 2.4, 'rgba(22,20,27,0.26)');
  vieleck(c, [[x - 4, y + 3], [x + 4, y + 3], [x + 2, y - 4], [x - 2, y - 4]], f, r, 0.7);
  if (art === 0) kreis(c, x, y - 5, 2.8, f, r, 0.7);
  else if (art === 1) kasten(c, x - 3.4, y - 9, 6.8, 5.4, f, r, 0.5, 0.7);
  else {
    kreis(c, x, y - 7, 3.2, f, r, 0.7);
    linie(c, x, y - 13, x, y - 9, F.gelb, 1.4);
    linie(c, x - 2, y - 11.5, x + 2, y - 11.5, F.gelb, 1.4);
  }
}

function freischach(c: Ctx): void {
  const f = 11;
  kasten(c, -4 * f - 4, -4 * f - 4, 8 * f + 8, 8 * f + 8, F.grau, F.kontur, 2, 1.4);
  for (let i = 0; i < 64; i++) {
    c.fillStyle = (i + Math.floor(i / 8)) % 2 ? F.stahl : F.creme;
    c.fillRect(((i % 8) - 4) * f, (Math.floor(i / 8) - 4) * f, f, f);
  }
  // Spalte, Reihe, Art (0 Bauer, 1 Turm, 2 König), hell; von hinten nach vorn
  for (const [s, r, art, hell] of [[4, 0, 2, 0], [7, 0, 1, 0], [0, 1, 0, 0], [5, 1, 0, 0], [6, 1, 0, 0], [3, 3, 0, 0], [4, 4, 0, 1], [2, 5, 1, 1], [5, 6, 0, 1], [6, 6, 0, 1], [6, 7, 2, 1]] as const) schachfigur(c, (s - 3.5) * f, (r - 3.5) * f, art, hell === 1);
}

/** Palette mit Ladung: 0 Fliesen, 1 Kartons, 2 Bretter. */
function ladung(c: Ctx, v: number): void {
  kasten(c, -14, -10, 28, 20, F.holzHell, F.holzDunkel, 1);
  if (v === 0) for (let i = 0; i < 6; i++) kasten(c, -11 + (i % 3) * 7.6, -8 + Math.floor(i / 3) * 8, 7, 7.4, i % 2 ? F.creme : F.wasserHell, F.kontur, 0.5, 0.8);
  else if (v === 1) {
    for (const [x, y] of [[-12, -8], [1, -8], [-6, -1]] as const) {
      kasten(c, x, y, 12, 9.5, F.holz, F.kontur, 1, 0.9);
      linie(c, x + 6, y + 0.5, x + 6, y + 9, F.holzHell, 1.4);
    }
  } else for (let i = 0; i < 5; i++) kasten(c, -13 + (i % 2), -9 + i * 3.5, 25, 3.4, i % 2 ? F.holz : F.holzHell, F.kontur, 0.5, 0.7);
}

function gabelstapler(c: Ctx): void {
  schattenKasten(c, -21, -12, 34, 26, 3, 4);
  for (const x of [-14, 6]) for (const y of [-12, 12]) kasten(c, x - 4, y - 2.5, 9, 5, F.kontur, null, 1.5);
  kasten(c, -21, -11, 32, 22, F.orange, F.kontur, 3, 1.5);
  kasten(c, -20, -8, 7, 16, F.kontur, null, 2);
  kasten(c, -10, -8, 16, 16, F.dunkel, F.creme, 2, 1);
  kreis(c, -3, 0, 5, F.gelb, F.kontur, 1);
  kasten(c, 11, -10, 4, 20, F.stahl, F.kontur, 0.5, 1);
}

function mosaik(c: Ctx): void {
  kasten(c, -46, -23, 92, 46, F.creme, F.kontur, 2, 1.4);
  // Parkett aus Rauten, in drei Farben wie gestapelte Würfel
  c.save();
  c.beginPath();
  c.rect(-43, -20, 86, 40);
  c.clip();
  const [a, h] = [9, 10.4];
  for (let r = -2; r <= 2; r++) for (let s = -3; s <= 3; s++) {
    const [x, y] = [s * a * 2 + (r % 2 ? a : 0), r * h * 1.5];
    vieleck(c, [[x, y - h], [x + a, y - h / 2], [x, y], [x - a, y - h / 2]], F.eis, F.kontur, 0.6);
    vieleck(c, [[x - a, y - h / 2], [x, y], [x, y + h], [x - a, y + h / 2]], F.blau, F.kontur, 0.6);
    vieleck(c, [[x + a, y - h / 2], [x, y], [x, y + h], [x + a, y + h / 2]], F.gelb, F.kontur, 0.6);
  }
  c.restore();
}

function pflanztisch(c: Ctx, v: number): void {
  schattenKasten(c, -30, -11, 60, 22, 2, 4);
  kasten(c, -30, -11, 60, 22, F.holz, F.kontur, 1.5);
  for (let i = 0; i < 10; i++) {
    const [x, y] = [-24 + (i % 5) * 12, i < 5 ? -6 : 5];
    kreis(c, x, y, 4.8, F.laub, F.laubDunkel, 0.8);
    for (const d of [-1.8, 1.8]) kreis(c, x + d, y - d * 0.6, 1.9, BUNT[(Math.floor(i / 2) + v * 3) % BUNT.length]!);
  }
}

function einkaufswagen(c: Ctx): void {
  schattenOval(c, 2, 8, 24, 4);
  for (let i = 0; i < 4; i++) {
    const x = -18 + i * 10;
    vieleck(c, [[x - 5, -8], [x + 10, -6], [x + 8, 4], [x - 3, 4]], F.hellgrau, F.stahl, 1);
    for (const d of [0, 4]) linie(c, x + d, -7, x + d, 4, F.stahl, 0.7);
    linie(c, x - 9, -10, x - 5, -8, F.rot, 2);
    for (const d of [-1, 6]) kreis(c, x + d, 7, 1.8, F.kontur);
  }
}

export const OSTVIERTEL_MALEREI = {
  huepfspiel: { bild: [128, 28], tiefe: BODEN, male: huepfspiel },
  tischtennis: {
    bild: [52, 40],
    tiefe: BODEN,
    male: tischtennis,
    teile: [{
      bild: [8, 8],
      tiefe: FIGURHOCH,
      male: (c) => kreis(c, 0, 0, 2.4, F.creme, F.kontur, 0.8),
      bewege: (t) => { const p = (t / 26) % 2; const x = p < 1 ? p : 2 - p; return { dx: -20 + x * 40, dy: Math.sin(t / 60) * 5 - Math.abs(Math.sin(x * Math.PI * 1.5)) * 9 }; },
    }],
  },
  vorgarten: { bild: [64, 20], tiefe: BODEN, male: vorgarten },
  waescheleine: {
    bild: [56, 36],
    tiefe: BODEN,
    male: (c) => {
      for (const x of [-22, 22]) {
        schattenOval(c, x + 2, 12, 4, 2);
        stab(c, x, 11, x, -11, F.holz, 2.4);
      }
      linie(c, -22, -9, 22, -9, F.creme, 1);
    },
    teile: [{ bild: [42, 22], tiefe: BODEN + 0.1, male: waesche, bewege: (t) => ({ dx: Math.sin(t / 50) * 1.2, winkel: Math.sin(t / 50) * 0.05 }) }],
  },
  freischach: { bild: [104, 104], tiefe: BODEN, male: freischach },
  palette: { bild: [40, 32], tiefe: BODEN, male: (c, v) => { schattenKasten(c, -14, -10, 28, 20, 2, 4); ladung(c, v); } },
  gabelstapler: {
    bild: [60, 44],
    tiefe: BODEN,
    male: gabelstapler,
    // Hebt und senkt eine Palette; der Versatz nach oben zeigt die Höhe.
    teile: [{ bild: [44, 32], tiefe: BODEN + 0.1, male: (c) => { for (const y of [-5, 5]) linie(c, -20, y, 12, y, F.stahl, 2.4); ladung(c, 1); }, bewege: (t) => ({ dx: 31, dy: -5 + Math.cos(t / 80) * 5 }) }],
  },
  mosaik: { bild: [100, 54], tiefe: BODEN, male: mosaik },
  pflanztisch: { bild: [72, 36], tiefe: BODEN, male: pflanztisch },
  einkaufswagen: { bild: [64, 32], tiefe: BODEN, male: einkaufswagen },
} satisfies Record<string, Malerei>;
