/** AL-2 – Bilder und Bewegung von Altstadt und Bahnhofplatz (Lage in `world/maps/achsenburg/belebung/altstadt.ts`). */
import { BODEN, BUNT, F, FIGURHOCH, HOCH, kasten, kreis, linie, markise, oval, schattenKasten, schattenOval, schrift, stab, vieleck, type Ctx, type Malerei } from './malen';

const TAU = Math.PI * 2;

/** Achsenstein: Obelisk auf drei Stufen, darauf ein kleines Achsenkreuz. */
function achsenstein(c: Ctx): void {
  schattenKasten(c, -24, -22, 48, 44, 3, 5);
  for (const [r, f] of [[24, F.grau], [18, F.hellgrau], [12, F.beige]] as const) kasten(c, -r, -r + 2, 2 * r, 2 * r - 4, f, F.kontur, 2);
  vieleck(c, [[-8, 6], [-5, -44], [0, -54], [0, 6]], F.creme);
  vieleck(c, [[8, 6], [5, -44], [0, -54], [0, 6]], F.hellgrau);
  linie(c, -6, -18, 6, -18, F.blau, 2.2);
  linie(c, 0, -28, 0, -9, F.blau, 2.2);
  schrift(c, '0', 0, 1, 9, F.nacht);
}

/** Auslage je Stand: Obst, Blumen, Brot, Käse, Gemüse, Honig, Gewürze, Stoffe. */
const MARKISE = [F.rot, F.rosa, F.holz, F.gelb, F.laub, F.orange, F.lila, F.blau] as const;
function marktbude(c: Ctx, v: number): void {
  schattenKasten(c, -28, -20, 56, 38, 3, 5);
  kasten(c, -27, -6, 54, 24, F.holz, F.kontur, 2);
  for (let i = 0; i < 5; i++) {
    const x = -21 + i * 10.5;
    kasten(c, x - 4.6, 0, 9.2, 13, F.holzDunkel, null, 1);
    for (let j = 0; j < 3; j++) {
      const y = 3 + j * 3.8;
      if (v === 0) kreis(c, x + (j % 2) * 2 - 1, y, 2.6, [F.rot, F.laubHell, F.gelb, F.orange, F.rot][i]!);
      else if (v === 1) { kreis(c, x - 2, y, 2, F.laub); kreis(c, x + 1, y, 2.3, BUNT[(i + j) % BUNT.length]!); }
      else if (v === 2) oval(c, x, y, 3.8, 1.8, i % 2 ? F.holzHell : F.hautDunkel, F.holzDunkel, 0.5);
      else if (v === 3) kasten(c, x - 3, y - 1.6, 6, 3.2, i % 2 ? F.gelb : F.holzHell, F.holzDunkel, 0.5, 0.5);
      else if (v === 4) kreis(c, x + (j % 2) * 2 - 1, y, 2.6, [F.laubHell, F.orange, F.laub, F.lila, F.rot][i]!);
      else if (v === 5) kasten(c, x - 2, y - 1.8, 4, 3.6, F.gelb, F.hautDunkel, 1, 0.6);
      else if (v === 6) kreis(c, x, y, 2.6, [F.ziegel, F.gelb, F.laubDunkel, F.orange, F.erde][i]!, F.holzHell, 0.7);
      else kasten(c, x - 4, y - 1.7, 8, 3.4, BUNT[(i * 2 + j) % BUNT.length]!, null, 0.5);
    }
  }
  markise(c, -29, -22, 58, 17, MARKISE[v % MARKISE.length]!);
}

function kisten(c: Ctx, v: number): void {
  schattenKasten(c, -7, -9, 14, 20, 1, 2);
  for (const [i, y] of [-9, 1].entries()) {
    kasten(c, -7, y, 14, 9.5, F.holzHell, F.holzDunkel, 1, 1);
    for (let k = 0; k < 3; k++) kreis(c, -3.6 + k * 3.6, y + 4.6, 2, (i + v) % 2 ? F.laubHell : F.rot);
  }
}

/** Café-Tisch mit zwei Stühlen unter einem Sonnenschirm. */
function cafetisch(c: Ctx, v: number): void {
  const farbe = [F.rot, F.blau, F.gelb][v % 3]!;
  schattenOval(c, 5, 6, 20, 18);
  for (const s of [-1, 1]) kasten(c, s * 17 - 4.5, -3, 9, 10, F.holzDunkel, F.kontur, 2, 1);
  oval(c, 0, 5, 11, 9, F.creme, F.kontur);
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.moveTo(0, -7);
    c.ellipse(0, -7, 19, 14, 0, (i / 8) * TAU, ((i + 1) / 8) * TAU);
    c.closePath();
    c.fillStyle = i % 2 ? F.creme : farbe;
    c.fill();
  }
  oval(c, 0, -7, 19, 14, null, F.kontur, 1.2);
  kreis(c, 0, -7, 2, F.kontur);
}

function taxi(c: Ctx, v: number): void {
  schattenKasten(c, -12, -24, 24, 48, 7, 4);
  for (const y of [-14, 13]) for (const s of [-1, 1]) kasten(c, s * 11.5 - 2, y - 4.5, 4, 9, F.kontur, null, 1);
  kasten(c, -11.5, -24, 23, 48, v === 1 ? F.creme : F.gelb, F.kontur, 7, 1.4);
  kasten(c, -8.5, -11, 17, 6, F.nacht, F.kontur, 2, 0.8);
  kasten(c, -8.5, 11, 17, 5, F.nacht, F.kontur, 2, 0.8);
  kasten(c, -8.5, -4, 17, 14, 'rgba(255,255,255,0.35)', null, 2);
  kasten(c, -7.5, -1, 15, 6.5, F.kontur, null, 1);
  schrift(c, 'TAXI', 0, 2.6, 5, F.creme);
  for (const s of [-1, 1]) kreis(c, s * 7, -21.5, 1.7, F.creme);
}

function kiosk(c: Ctx): void {
  schattenKasten(c, -34, -24, 68, 48, 3, 5);
  kasten(c, -33, -24, 66, 46, F.wasser, F.kontur, 3, 1.5);
  kasten(c, -27, -4, 54, 15, F.eis);
  for (let i = 0; i < 6; i++) kasten(c, -24 + i * 8.4, 0, 6, 9, BUNT[i]!, F.creme, 0.5, 0.7);
  markise(c, -35, -20, 70, 13, F.nacht);
  kasten(c, -19, -34, 38, 13, F.creme, F.kontur, 3);
  schrift(c, 'Kiosk', 0, -27, 9);
  // Zeitungsständer
  kasten(c, 24, 13, 11, 9, F.creme, F.kontur, 1, 0.8);
}

function koffer(c: Ctx, v: number): void {
  schattenKasten(c, -10, -7, 20, 14, 2, 2.5);
  const teil = (x: number, y: number, w: number, h: number, f: string): void => {
    kasten(c, x + w / 2 - 3, y - 2.6, 6, 4, null, F.kontur, 1.5, 1.2);
    kasten(c, x, y, w, h, f, F.kontur, 2, 1);
    linie(c, x + w * 0.28, y, x + w * 0.28, y + h, 'rgba(46,44,54,0.45)', 1);
    linie(c, x + w * 0.72, y, x + w * 0.72, y + h, 'rgba(46,44,54,0.45)', 1);
  };
  teil(-10, -6, 12, 13, [F.holz, F.blau, F.rot][v]!);
  teil(3, -2, 8, 9, [F.lila, F.orange, F.laub][v]!);
}

function beet(c: Ctx, v: number): void {
  schattenOval(c, 3, 4, 44, 13);
  oval(c, 0, 0, 44, 13, F.grau, F.kontur);
  oval(c, 0, 0, 40, 10, F.laubDunkel);
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4;
    const r = Math.sqrt((i + 0.5) / 34);
    kreis(c, Math.cos(a) * 36 * r, Math.sin(a) * 7.5 * r, 2, r > 0.75 ? [F.gelb, F.rosa][v]! : r > 0.4 ? F.rot : F.creme);
  }
}

function wegweiser(c: Ctx): void {
  linie(c, 0, 0, 12, 9, 'rgba(22,20,27,0.25)', 3);
  stab(c, 0, 2, 0, -46, F.holz, 3);
  vieleck(c, [[-2, -46], [28, -46], [35, -40], [28, -34], [-2, -34]], F.creme);
  schrift(c, 'x → ∞', 14, -40, 8);
  vieleck(c, [[2, -30], [-24, -30], [-31, -24], [-24, -18], [2, -18]], F.creme);
  schrift(c, 'Burg', -12, -24, 8);
}

function wimpel(c: Ctx, v: number): void {
  const y = (x: number): number => -16 + 12 * (1 - (x / 66) ** 2);
  c.beginPath();
  c.moveTo(-66, y(-66));
  for (let x = -60; x <= 66; x += 6) c.lineTo(x, y(x));
  c.strokeStyle = F.kontur;
  c.lineWidth = 1.2;
  c.stroke();
  for (let i = 0; i < 9; i++) {
    const x = -56 + i * 14;
    vieleck(c, [[x - 5, y(x - 5)], [x + 5, y(x + 5)], [x, y(x) + 12]], [[F.blau, F.creme], [F.rot, F.gelb], [F.laubHell, F.creme]][v]![i % 2]!, F.kontur, 0.9);
  }
}

export const ALTSTADT_MALEREI = {
  achsenstein: { bild: [64, 116], tiefe: BODEN, male: achsenstein },
  marktbude: { bild: [72, 56], tiefe: BODEN, male: marktbude },
  kisten: { bild: [22, 28], tiefe: BODEN, male: kisten },
  cafetisch: { bild: [56, 56], tiefe: BODEN, male: cafetisch },
  terrasse: {
    bild: [236, 128],
    tiefe: 0.6,
    male: (c, v) => {
      const b = v ? 104 : 224;
      kasten(c, -b / 2, -58, b, 112, F.holzHell, F.holzDunkel, 3, 1.5);
      for (let y = -46; y < 52; y += 12) linie(c, -b / 2 + 1, y, b / 2 - 1, y, 'rgba(122,84,52,0.45)', 1);
    },
  },
  taxi: { bild: [36, 60], tiefe: BODEN, male: taxi },
  kiosk: { bild: [84, 76], tiefe: BODEN, male: kiosk },
  koffer: { bild: [30, 24], tiefe: BODEN, male: koffer },
  beet: { bild: [100, 36], tiefe: BODEN, male: beet },
  wegweiser: { bild: [76, 104], tiefe: BODEN, male: wegweiser },
  wimpel: { bild: [2, 2], tiefe: BODEN, male: () => undefined, teile: [{ bild: [138, 40], tiefe: HOCH, male: wimpel }] },
  // Hut mit Münzen, Verstärker, aufsteigende Noten
  strassenmusik: {
    bild: [44, 30],
    tiefe: BODEN,
    male: (c) => {
      oval(c, 0, 4, 9, 5, F.erde, F.kontur);
      oval(c, 0, 3, 5.5, 3, F.kontur);
      kreis(c, -1.5, 3, 1.3, F.gelb);
      kreis(c, 2, 3.4, 1.3, F.hellgrau);
    },
    teile: [0, 1, 2].map((i) => ({
      bild: [14, 16] as const,
      tiefe: FIGURHOCH,
      male: (c: Ctx) => {
        oval(c, -2, 4, 3, 2.2, F.nacht);
        linie(c, 0.6, 4, 0.6, -6, F.nacht, 1.5);
        if (i % 2) linie(c, 0.6, -6, 5, -3, F.nacht, 1.8);
      },
      bewege: (t: number) => {
        const p = ((t / 150 + i / 3) % 1 + 1) % 1;
        return { dx: -14 + i * 14 + Math.sin(p * 7 + i) * 5, dy: -46 - p * 34, alpha: Math.min(1, p * 5, (1 - p) * 2.5) };
      },
    })),
  },
  // Wasserspiel im vorhandenen Brunnen
  fontaene: {
    bild: [2, 2],
    tiefe: BODEN,
    male: () => undefined,
    teile: [{
      bild: [52, 60],
      tiefe: BODEN + 0.2,
      bilder: 6,
      dy: -8,
      male: (c, _, b) => {
        for (let r = 0; r < 2; r++) oval(c, 0, 8, 6 + ((b / 6 + r / 2) % 1) * 13, 4 + ((b / 6 + r / 2) % 1) * 11, null, 'rgba(251,243,222,0.55)', 1);
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU;
          for (let k = 0; k < 6; k++) {
            const p = (k + b / 6) / 6;
            kreis(c, Math.cos(a) * 14 * p, 8 + Math.sin(a) * 9 * p - Math.sin(p * Math.PI) * 26, 1.7 - p * 0.6, k % 2 ? F.creme : F.eis);
          }
        }
      },
      bewege: (t) => ({ bild: Math.floor(t / 6) % 6 }),
    }],
  },
  uhr: {
    bild: [40, 110],
    tiefe: BODEN,
    male: (c) => {
      linie(c, 0, 0, 14, 10, 'rgba(22,20,27,0.25)', 4);
      stab(c, 0, 2, 0, -30, F.nacht, 3);
      kreis(c, 0, -40, 12, F.creme, F.nacht, 2.6);
      for (let i = 0; i < 12; i++) kreis(c, Math.cos((i / 12) * TAU) * 9, -40 + Math.sin((i / 12) * TAU) * 9, i % 3 ? 0.6 : 1.1, F.kontur);
    },
    teile: [
      { bild: [24, 24], tiefe: BODEN + 0.1, dy: -40, male: (c) => linie(c, 0, 1, 0, -5, F.kontur, 2), bewege: (t) => ({ winkel: (t / 43200) * TAU }) },
      // Der Sekundenzeiger springt wie bei Bahnhofsuhren.
      { bild: [24, 24], tiefe: BODEN + 0.2, dy: -40, male: (c) => linie(c, 0, 2, 0, -8, F.rot, 1.2), bewege: (t) => ({ winkel: (Math.floor(t / 60) / 60) * TAU }) },
    ],
  },
} satisfies Record<string, Malerei>;
