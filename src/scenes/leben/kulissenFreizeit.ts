/** AL-4 – Bilder und Bewegung von Park, Sportplatz, Baggersee und Kieswerk (Lage in `world/maps/achsenburg/belebung/freizeit.ts`). */
import { BODEN, BUNT, F, fahrgast, FIGURHOCH, kasten, kreis, linie, markise, oval, schattenKasten, schattenOval, schrift, stab, vieleck, type Ctx, type Malerei } from './malen';

const LEER = { bild: [2, 2] as [number, number], tiefe: BODEN, male: (): void => undefined };

function sitzend(c: Ctx, x: number, y: number, i: number, gross = 1.6): void {
  c.save();
  c.translate(x, y);
  c.scale(gross, gross);
  fahrgast(c, 0, 0, i);
  c.restore();
}

/** Schwimmende Ente, Kopf nach rechts. */
function ente(c: Ctx, x: number, y: number, g: number, koerper: string, kopf: string): void {
  oval(c, x - 1, y + 2 * g, 9 * g, 5 * g, 'rgba(251,243,222,0.35)');
  oval(c, x, y, 7 * g, 4.4 * g, koerper, F.kontur, 0.9);
  vieleck(c, [[x + 8 * g, y - 5 * g], [x + 12 * g, y - 3.6 * g], [x + 8 * g, y - 2.6 * g]], F.orange, null);
  kreis(c, x + 6 * g, y - 4 * g, 3 * g, kopf, F.kontur, 0.9);
}

/** Ein Schwimmkreis: Lage und Blickwinkel zur Zeit t. */
const runde = (t: number, rx: number, ry: number, tempo: number, start: number): { dx: number; dy: number; winkel: number } => {
  const a = t / tempo + start;
  return { dx: Math.cos(a) * rx, dy: Math.sin(a) * ry, winkel: Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx) };
};

function seerosen(c: Ctx): void {
  for (const [x, y] of [[-88, -58], [-72, -66], [-94, -42], [84, 54], [70, 64], [96, 40]] as const) {
    oval(c, x, y, 8, 5.5, F.laub, F.kontur, 0.8);
    linie(c, x, y, x + 8, y - 1, F.wasser, 1.6);
  }
  for (const [x, y] of [[-80, -60], [80, 58]] as const) {
    for (let i = 0; i < 5; i++) kreis(c, x + Math.cos(i * 1.257) * 3, y + Math.sin(i * 1.257) * 2.4, 2, F.rosa);
    kreis(c, x, y, 1.6, F.gelb);
  }
  for (const [x, y] of [[98, -62], [104, -56], [92, -66], [-100, 62], [-106, 54]] as const) {
    linie(c, x, y + 10, x, y - 10, F.laubDunkel, 1.6);
    linie(c, x, y - 10, x, y - 16, F.erde, 3);
  }
}

function eiswagen(c: Ctx): void {
  schattenKasten(c, -26, -14, 54, 30, 3, 4);
  for (const x of [-16, 16]) kreis(c, x, 14, 5, F.stahl, F.kontur, 1.4);
  kasten(c, -26, -14, 52, 26, F.creme, F.kontur, 4, 1.5);
  kasten(c, -26, 2, 52, 6, F.rosa, null, 0);
  for (let i = 0; i < 4; i++) kreis(c, -16 + i * 10.5, -5, 3.6, [F.rosa, F.gelb, F.laubHell, F.holz][i]!, F.kontur, 0.8);
  stab(c, 0, -14, 0, -28, F.stahl, 2);
  markise(c, -30, -36, 60, 13, F.rosa);
  vieleck(c, [[-5, -44], [5, -44], [0, -34]], F.holzHell);
  kreis(c, 0, -47, 5.5, F.rosa, F.kontur, 1);
}

function spielflaeche(c: Ctx): void {
  kasten(c, -92, -19, 184, 38, F.holz, F.kontur, 2, 1.5);
  for (let y = -12; y < 19; y += 7) linie(c, -91, y, 91, y, F.holzDunkel, 0.8);
  // Bühnenbild: gemalte Burg und Baum, dazwischen bleibt die Tür frei
  kasten(c, -88, -32, 28, 22, F.grau, F.kontur, 1);
  for (const x of [-88, -78, -68]) kasten(c, x, -37, 7, 6, F.grau, F.kontur, 0.5, 0.9);
  kasten(c, -78, -20, 9, 10, F.kontur, null, 3);
  stab(c, 74, -10, 74, -22, F.holzDunkel, 4);
  kreis(c, 74, -29, 11, F.laub, F.kontur);
  for (let x = -84; x <= 84; x += 14) kreis(c, x, 16, 1.8, F.gelb, F.kontur, 0.6);
}

function scheinwerfer(c: Ctx, v: number): void {
  c.scale(v ? -1 : 1, 1);
  schattenOval(c, 3, 3, 9, 5);
  for (const x of [-7, 7]) stab(c, 0, -10, x, 4, F.stahl, 2);
  stab(c, 0, -10, 0, -26, F.stahl, 2.4);
  vieleck(c, [[-7, -36], [4, -38], [10, -26], [0, -23]], F.kontur);
  vieleck(c, [[4, -38], [8, -39], [15, -26], [10, -26]], F.gelb);
}

/** Tor von oben: Latte an der Feldseite, Netz nach außen. */
function tor(c: Ctx, v: number): void {
  c.scale(v ? 1 : -1, 1);
  for (let y = -28; y <= 28; y += 7) linie(c, 0, y, 13, y, 'rgba(251,243,222,0.7)', 0.8);
  for (const x of [4, 8.5, 13]) linie(c, x, -28, x, 28, 'rgba(251,243,222,0.7)', 0.8);
  stab(c, 0, -29, 0, 29, F.creme, 3.4);
}

/** Zwei Sitzreihen, Blick nach Norden zum Spielfeld. */
function tribuene(c: Ctx, v: number): void {
  schattenKasten(c, -76, -20, 152, 42, 3, 5);
  kasten(c, -76, -20, 152, 40, F.grau, F.kontur, 2, 1.5);
  for (const [y, stufe] of [[-14, F.blau], [4, F.nacht]] as const) kasten(c, -73, y, 146, 10, stufe, F.kontur, 1, 0.8);
  for (let i = 0; i < 17; i++) {
    if ((i * 7 + v * 3) % 5 === 0) continue;
    const reihe = i < 9 ? 0 : 1;
    sitzend(c, -64 + (reihe ? i - 9 + 0.5 : i) * 16, reihe ? 6 : -12, i + v, 1.5);
  }
  for (const [x, f] of [[-48, F.rot], [32, F.gelb]] as const) kasten(c, x - 9, -25, 18, 5, f, F.kontur, 1, 0.8);
}

function spielstand(c: Ctx): void {
  schattenKasten(c, -34, -2, 70, 8, 2, 3);
  for (const x of [-28, 28]) stab(c, x, 3, x, -14, F.stahl, 3);
  kasten(c, -38, -46, 76, 34, F.nacht, F.kontur, 3, 1.5);
  schrift(c, 'HEIM   GAST', 0, -38, 8, F.creme);
  schrift(c, '2 : 1', 0, -23, 16, F.gelb);
}

/** Schirm von oben auf einem Badetuch, daneben sonnt sich jemand. */
function sonnenschirm(c: Ctx, v: number): void {
  const farbe = BUNT[v % BUNT.length]!;
  schattenKasten(c, -4, -8, 26, 22, 1, 2);
  kasten(c, -4, -9, 26, 22, BUNT[(v + 2) % BUNT.length]!, F.kontur, 2, 1);
  for (const x of [2, 14]) linie(c, x, -8, x, 12, F.creme, 2);
  sitzend(c, 11, 2, v, 1.6);
  schattenOval(c, -6, 4, 19, 16);
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.moveTo(-9, -4);
    c.arc(-9, -4, 18, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
    c.closePath();
    c.fillStyle = i % 2 ? F.creme : farbe;
    c.fill();
  }
  kreis(c, -9, -4, 18, null, F.kontur, 1.4);
  kreis(c, -9, -4, 2, F.creme, F.kontur, 0.8);
}

function wachturm(c: Ctx): void {
  schattenKasten(c, -14, -6, 30, 18, 4, 4);
  for (const x of [-12, 12]) stab(c, x, 10, x * 0.8, -22, F.holz, 3.4);
  for (const y of [4, -4, -12]) stab(c, -11, y, 11, y, F.holzHell, 2);
  kasten(c, -16, -30, 32, 10, F.holz, F.kontur, 1.5);
  sitzend(c, 0, -30, 1, 1.8);
  markise(c, -20, -54, 40, 14, F.rot);
  for (const x of [-15, 15]) stab(c, x, -30, x, -42, F.holz, 2);
  kreis(c, 9, -2, 6, F.creme, F.kontur, 1);
  kreis(c, 9, -2, 2.6, F.holz, F.rot, 1.6);
}

function sandburg(c: Ctx): void {
  oval(c, 1, 5, 19, 10, F.holzHell, F.holzDunkel, 0.8);
  kasten(c, -11, -7, 22, 12, F.holzHell, F.holzDunkel, 1);
  for (const x of [-11, 0, 11]) {
    kasten(c, x - 4, -12, 8, 16, F.holzHell, F.holzDunkel, 1);
    vieleck(c, [[x - 5, -12], [x + 5, -12], [x, -19]], F.beige, F.holzDunkel, 0.8);
  }
  linie(c, 0, -19, 0, -27, F.kontur, 1);
  vieleck(c, [[0, -27], [8, -24.5], [0, -22]], F.rot, null);
  kasten(c, 17, 4, 8, 8, F.blau, F.kontur, 1.5, 1);
}

function schwimmer(c: Ctx, v: number): void {
  if (v % 2) {
    // Luftmatratze
    kasten(c, -17, -8, 34, 16, F.gelb, F.kontur, 4);
    for (const x of [-8, 0, 8]) linie(c, x, -7, x, 7, F.orange, 1.2);
    sitzend(c, -2, 1, v, 1.5);
  } else {
    // Schwimmring
    oval(c, 0, 2, 14, 11, 'rgba(251,243,222,0.4)');
    kreis(c, 0, 0, 10.5, v % 4 ? F.rosa : F.rot, F.kontur);
    for (let i = 0; i < 4; i++) kreis(c, Math.cos(i * 1.57 + 0.8) * 8, Math.sin(i * 1.57 + 0.8) * 8, 2.2, F.creme);
    kreis(c, 0, 0, 5.5, F.wasser, F.kontur, 0.8);
    sitzend(c, 0, 0, v, 1.35);
  }
}

function kieshaufen(c: Ctx, v: number): void {
  const [w, h] = v ? [72, 56] : [56, 48];
  schattenOval(c, 6, 8, w, h * 0.86);
  oval(c, 0, 2, w, h * 0.88, F.erde, F.kontur, 1.4);
  oval(c, -2, -3, w * 0.86, h * 0.7, F.holz);
  oval(c, -5, -8, w * 0.64, h * 0.5, F.holzHell);
  oval(c, -8, -13, w * 0.36, h * 0.27, F.beige);
  // Steinchen, fest verteilt über den Goldenen Winkel
  for (let i = 0; i < 90; i++) {
    const [a, r] = [i * 2.4, Math.sqrt(i / 90) * 0.94];
    kreis(c, Math.cos(a) * r * w, 2 + Math.sin(a) * r * h * 0.86, 1.3 + (i % 3) * 0.7, [F.grau, F.erde, F.beige, F.stahl][i % 4]!);
  }
}

function baggerOben(c: Ctx): void {
  // Ausleger mit Schaufel, zeigt nach rechts
  vieleck(c, [[8, -5], [44, -3.5], [44, 3.5], [8, 5]], F.gelb);
  vieleck(c, [[40, -3], [62, -2.4], [62, 2.4], [40, 3]], F.orange);
  kreis(c, 42, 0, 3, F.kontur);
  vieleck(c, [[60, -9], [74, -8], [74, 8], [60, 9]], F.stahl);
  for (const y of [-6, -2, 2, 6]) linie(c, 74, y, 78, y, F.kontur, 1.6);
  kasten(c, -22, -15, 36, 30, F.gelb, F.kontur, 4, 1.5);
  kasten(c, -20, -12, 11, 24, F.kontur, null, 2);
  kasten(c, -5, -12, 15, 12, F.eis, F.kontur, 2, 1);
}

function kipper(c: Ctx): void {
  schattenKasten(c, -33, -16, 68, 34, 3, 4);
  for (const x of [-22, -8, 22]) for (const y of [-15, 15]) kasten(c, x - 5, y - 3, 10, 6, F.kontur, null, 2);
  kasten(c, -33, -15, 46, 30, F.rot, F.kontur, 2, 1.5);
  kasten(c, -29, -11, 38, 22, F.erde, F.kontur, 1, 0.8);
  oval(c, -10, 0, 16, 9, F.holzHell);
  for (let i = 0; i < 16; i++) kreis(c, -10 + Math.cos(i * 2.4) * i, Math.sin(i * 2.4) * i * 0.55, 1.6, i % 2 ? F.grau : F.beige);
  kasten(c, 15, -14, 18, 28, F.rot, F.kontur, 4, 1.5);
  kasten(c, 23, -11, 6, 22, F.eis, F.kontur, 2, 0.8);
}

/** Sanftes Hin und Her mit Pausen an beiden Enden (0 bis 1). */
export const schwenk = (t: number, dauer: number): number => {
  const p = (t / dauer) % 2;
  const x = Math.min(1, Math.max(0, ((p < 1 ? p : 2 - p) - 0.2) / 0.6));
  return x * x * (3 - 2 * x);
};

export const FREIZEIT_MALEREI = {
  ententeich: {
    bild: [230, 160],
    tiefe: BODEN,
    male: seerosen,
    teile: [
      { bild: [36, 28], tiefe: BODEN + 0.1, male: (c) => ente(c, 0, 0, 1.2, F.erde, F.laubDunkel), bewege: (t) => runde(t, 78, 44, 260, 0) },
      { bild: [56, 26], tiefe: BODEN + 0.1, male: (c) => { ente(c, 14, 0, 1.1, F.holzHell, F.holz); for (const x of [-4, -13, -21]) ente(c, x, x % 2 ? 1 : -1, 0.55, F.gelb, F.gelb); }, bewege: (t) => runde(t, 52, 26, 230, 2.4) },
      { bild: [36, 28], tiefe: BODEN + 0.1, male: (c) => ente(c, 0, 0, 1.3, F.creme, F.creme), bewege: (t) => runde(t, 84, 50, 310, 4.2) },
    ],
  },
  eiswagen: { bild: [72, 116], tiefe: BODEN, male: eiswagen },
  spielflaeche: { bild: [200, 88], tiefe: BODEN, male: spielflaeche },
  scheinwerfer: { bild: [40, 88], tiefe: BODEN, male: scheinwerfer },
  publikum: { bild: [48, 32], tiefe: BODEN, male: (c, v) => { sitzend(c, -8, -2, v); if (v % 3) sitzend(c, 9, -2, v + 3); } },
  tor: { bild: [36, 68], tiefe: BODEN, male: tor },
  tribuene: { bild: [168, 64], tiefe: BODEN, male: tribuene },
  spielstand: { bild: [88, 100], tiefe: BODEN, male: spielstand },
  sonnenschirm: { bild: [64, 52], tiefe: BODEN, male: sonnenschirm },
  wachturm: { bild: [52, 116], tiefe: BODEN, male: wachturm },
  volleyball: {
    bild: [24, 128],
    tiefe: BODEN,
    male: (c) => {
      for (let y = -44; y <= 40; y += 7) linie(c, -3, y, 3, y, F.creme, 1);
      for (const x of [-3, 0, 3]) linie(c, x, -46, x, 42, F.creme, 1);
      for (const y of [-48, 44]) kreis(c, 0, y, 4, F.blau, F.kontur);
    },
    teile: [{
      bild: [16, 16],
      tiefe: FIGURHOCH,
      male: (c) => { kreis(c, 0, 0, 5.5, F.creme, F.kontur, 1); linie(c, -5, -1, 5, 1, F.blau, 1.4); },
      // Der Ball fliegt im Bogen hin und zurück.
      bewege: (t) => { const p = (t / 48) % 2; const x = p < 1 ? p : 2 - p; return { dx: -46 + x * 92, dy: -20 + (p < 1 ? x : 1 - x) * 14 - Math.sin(x * Math.PI) * 38, winkel: t / 14 }; },
    }],
  },
  sandburg: { bild: [60, 64], tiefe: BODEN, male: sandburg },
  badebucht: {
    ...LEER,
    teile: ([[-50, -20, 0], [10, -50, 1], [40, 10, 2], [-20, 50, 3]] as const).map(([x, y, v]) => ({
      bild: [40, 32] as [number, number],
      tiefe: BODEN + 0.1,
      male: (c: Ctx) => schwimmer(c, v),
      bewege: (t: number) => ({ dx: x + Math.sin(t / 130 + v * 2) * 16, dy: y + Math.sin(t / 34 + v) * 2, winkel: Math.sin(t / 90 + v) * 0.18 }),
    })),
  },
  kieshaufen: { bild: [168, 128], tiefe: BODEN, male: kieshaufen },
  bagger: {
    bild: [68, 52],
    tiefe: BODEN,
    male: (c) => {
      schattenKasten(c, -26, -19, 54, 40, 3, 4);
      for (const y of [-20, 10]) {
        kasten(c, -28, y, 56, 11, F.kontur, F.kontur, 4);
        for (let x = -23; x < 26; x += 7) linie(c, x, y + 1.5, x, y + 9.5, F.stahl, 1.6);
      }
      kasten(c, -12, -11, 24, 22, F.stahl);
    },
    // Schwenkt zwischen Kieshaufen (oben links) und Kipper (unten rechts).
    teile: [{ bild: [164, 40], tiefe: BODEN + 0.2, male: baggerOben, bewege: (t) => ({ winkel: -2.2 + schwenk(t, 260) * 2.9 }) }],
  },
  kipper: { bild: [76, 44], tiefe: BODEN, male: kipper },
} satisfies Record<string, Malerei>;
