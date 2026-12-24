/** AL-1 – Bilder und Bewegung von Jahrmarkt und Messevorplatz (Lage in `world/maps/achsenburg/belebung/jahrmarkt.ts`). */
import { BODEN, BUNT, F, FIGURHOCH, HOCH, fahrgast, kasten, kreis, linie, markise, oval, schattenKasten, schattenOval, schrift, stab, vieleck, type Ctx, type Malerei } from './malen';

const TAU = Math.PI * 2;

function kettenDach(c: Ctx): void {
  const r = 46;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const [x, y] = [Math.cos(a), Math.sin(a)];
    for (const d of [-0.035, 0.035]) linie(c, Math.cos(a + d) * (r - 4), Math.sin(a + d) * (r - 4), x * 78, y * 78, F.dunkel, 0.9);
    c.save();
    c.translate(x * 80, y * 80);
    c.rotate(a);
    kasten(c, -4, -5, 8, 10, BUNT[i % BUNT.length]!, F.kontur, 2, 1);
    fahrgast(c, 1, 0, i);
    c.restore();
  }
  for (let i = 0; i < 12; i++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r, (i / 12) * TAU, ((i + 1) / 12) * TAU);
    c.closePath();
    c.fillStyle = i % 2 ? F.creme : F.blau;
    c.fill();
  }
  kreis(c, 0, 0, r, null, F.kontur, 2);
  for (let i = 0; i < 24; i++) kreis(c, Math.cos((i / 24) * TAU) * (r - 3), Math.sin((i / 24) * TAU) * (r - 3), 1.8, i % 2 ? F.gelb : F.rot);
  kreis(c, 0, 0, 13, F.gelb, F.kontur, 1.6);
  kreis(c, 0, 0, 5, F.rot, F.kontur, 1.2);
}

function schiff(c: Ctx): void {
  for (const x of [-30, 30]) stab(c, 0, 0, x, 46, F.hellgrau, 2);
  vieleck(c, [[-46, 40], [46, 40], [34, 58], [-34, 58]], F.rot);
  c.fillStyle = F.gelb;
  c.fillRect(-41, 46, 82, 3);
  vieleck(c, [[-46, 40], [-56, 28], [-40, 40]], F.gelb);
  vieleck(c, [[46, 40], [56, 28], [40, 40]], F.gelb);
  for (let i = 0; i < 6; i++) fahrgast(c, -30 + i * 12, 35, i + 1);
}

function scooter(c: Ctx, farbe: string, i: number): void {
  kasten(c, -13, -9, 26, 18, F.kontur, null, 8);
  kasten(c, -11, -7, 22, 14, farbe, null, 6);
  kasten(c, -6, -5, 10, 10, F.dunkel, null, 3);
  c.fillStyle = 'rgba(255,255,255,0.4)';
  c.fillRect(5, -4, 3, 8);
  fahrgast(c, -1, -1, i);
}

function pavillon(c: Ctx, v: number): void {
  const farbe = [F.blau, F.orange, F.laub, F.lila][v % 4]!;
  schattenKasten(c, -36, -28, 72, 52, 3, 5);
  // Tresen mit Auslage unter dem Zeltdach
  kasten(c, -34, 8, 68, 18, F.creme);
  c.fillStyle = farbe;
  c.fillRect(-33, 18, 66, 7);
  for (let i = 0; i < 4; i++) kasten(c, -27 + i * 15, 10, 9, 6, v % 2 ? BUNT[i]! : F.eis, F.kontur, 1, 0.8);
  vieleck(c, [[-38, 10], [0, -12], [38, 10]], farbe);
  vieleck(c, [[-38, -30], [0, -12], [-38, 10]], F.creme);
  vieleck(c, [[38, -30], [0, -12], [38, 10]], F.beige);
  vieleck(c, [[-38, -30], [38, -30], [0, -12]], farbe);
  kreis(c, 0, -12, 3, F.gelb, F.kontur, 1);
}

function imbiss(c: Ctx, v: number): void {
  const farbe = [F.rot, F.gelb, F.rosa, F.blau][v % 4]!;
  schattenKasten(c, -32, -18, 64, 36, 5, 4);
  for (const x of [-20, 20]) kreis(c, x, 16, 5, F.dunkel, F.kontur, 1);
  kasten(c, -32, -18, 64, 32, F.creme, F.kontur, 4, 1.5);
  kasten(c, -24, -2, 48, 11, F.dunkel, null, 1);
  for (let i = 0; i < 6; i++) {
    const x = -20 + i * 8;
    if (v === 0) kreis(c, x, 4, 3, i % 2 ? F.gelb : F.creme);
    else if (v === 1) kasten(c, x - 2, 0, 4, 8, F.holzHell, null, 1);
    else if (v === 2) vieleck(c, [[x - 2.5, 3], [x + 2.5, 3], [x, 9]], F.holzHell, null);
    else kasten(c, x - 2, 1, 4, 7, F.wasserHell, null, 1);
    if (v === 2) kreis(c, x, 2, 2.6, i % 2 ? F.rosa : F.creme);
  }
  markise(c, -34, -20, 68, 16, farbe);
}

function kasse(c: Ctx, v: number): void {
  const farbe = [F.rot, F.blau, F.orange, F.lila][v % 4]!;
  schattenKasten(c, -15, -16, 30, 30, 3, 4);
  kasten(c, -15, -8, 30, 21, F.creme);
  kasten(c, -9, 0, 18, 8, F.eis);
  vieleck(c, [[-18, -8], [0, -26], [18, -8]], farbe);
  kreis(c, 0, -13, 3.4, F.gelb, F.kontur, 1);
}

function luftballons(c: Ctx, v: number): void {
  const b = [[-10, -20], [2, -26], [13, -20], [-15, -8], [-3, -12], [8, -9], [18, -7]] as const;
  for (const [x, y] of b) linie(c, x, y, 0, 26, 'rgba(46,44,54,0.6)', 0.8);
  b.forEach(([x, y], i) => {
    oval(c, x, y, 6.5, 8, BUNT[(i + v * 3) % BUNT.length]!, F.kontur, 1);
    oval(c, x - 2, y - 3, 1.6, 2.4, 'rgba(255,255,255,0.7)');
  });
}

function ausstellung(c: Ctx): void {
  kreis(c, 0, 0, 40, F.hellgrau, F.kontur, 1.5);
  for (let i = 0; i < 12; i++) kreis(c, Math.cos((i / 12) * TAU) * 35, Math.sin((i / 12) * TAU) * 35, 1.8, i % 2 ? F.gelb : F.wasserHell);
  // Solarmobil
  kasten(c, -28, -13, 56, 26, F.kontur, null, 11);
  kasten(c, -26, -11, 52, 22, F.gruen, null, 9);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) kasten(c, -20 + i * 8, -7 + j * 7.5, 7, 6.5, F.nacht, F.eis, 0.5, 0.6);
  kasten(c, 14, -8, 7, 16, F.eis, F.kontur, 3, 1);
}

const wehen = (v: number) => (c: Ctx, _: number, bild: number): void => {
  const farbe = [F.blau, F.rot, F.gelb][v % 3]!;
  for (const [y0, y1, f] of [[-9, 0, farbe], [0, 9, F.creme]] as const) {
    c.beginPath();
    c.moveTo(-16, y0);
    for (let i = 1; i <= 8; i++) c.lineTo(-16 + i * 4, y0 + Math.sin(i * 0.8 - bild * 1.57) * i * 0.28);
    for (let i = 8; i >= 0; i--) c.lineTo(-16 + i * 4, y1 + Math.sin(i * 0.8 - bild * 1.57) * i * 0.28);
    c.closePath();
    c.fillStyle = f;
    c.fill();
    c.strokeStyle = 'rgba(46,44,54,0.55)';
    c.lineWidth = 0.9;
    c.stroke();
  }
};

/** Bahn eines Autoscooters: alle fahren dieselbe Acht im gleichen Abstand, damit sich keine zwei überdecken. */
export function scooterLage(steps: number, i: number): { x: number; y: number; winkel: number } {
  const t = (steps / 620 + i / 5) * TAU;
  const ort = (q: number): [number, number] => [Math.cos(q) * 88 + Math.cos(3 * q + i) * 6, Math.sin(q) * 40 + Math.sin(2 * q + i) * 5];
  const [x, y] = ort(t);
  const [x1, y1] = ort(t + 0.02);
  return { x, y, winkel: Math.atan2(y1 - y, x1 - x) };
}

export const JAHRMARKT_MALEREI = {
  kettenkarussell: {
    bild: [130, 130],
    tiefe: BODEN,
    male: (c) => {
      schattenOval(c, 5, 6, 57, 57);
      kreis(c, 0, 0, 56, F.holz, F.kontur, 2);
      for (let r = 14; r < 54; r += 10) kreis(c, 0, 0, r, null, F.holzDunkel, 0.8);
    },
    teile: [
      { bild: [190, 190], tiefe: BODEN + 0.1, dx: 12, dy: 18, alpha: 0.16, male: (c) => { for (let i = 0; i < 12; i++) kreis(c, Math.cos((i / 12) * TAU) * 80, Math.sin((i / 12) * TAU) * 80, 6, F.kontur); }, bewege: (t) => ({ winkel: (t / 480) * TAU }) },
      { bild: [190, 190], tiefe: HOCH, male: kettenDach, bewege: (t) => ({ winkel: (t / 480) * TAU }) },
    ],
  },
  schiffschaukel: {
    bild: [170, 130],
    tiefe: BODEN,
    male: (c) => {
      schattenKasten(c, -74, 2, 148, 24, 4, 5);
      kasten(c, -74, -4, 148, 28, F.holz, F.kontur, 3, 1.6);
      for (let x = -60; x < 72; x += 14) linie(c, x, -3, x, 23, F.holzDunkel, 0.8);
      for (const s of [-1, 1]) stab(c, 0, -52, s * 58, 14, F.blau, 5);
    },
    teile: [
      { bild: [130, 130], tiefe: BODEN + 0.2, dy: -52, male: schiff, bewege: (t) => ({ winkel: Math.sin((t / 210) * TAU) * 0.62 }) },
      { bild: [24, 24], tiefe: BODEN + 0.3, dy: -52, male: (c) => { kreis(c, 0, 0, 9, F.gelb, F.kontur, 1.6); kreis(c, 0, 0, 3.5, F.rot, F.kontur, 1); } },
    ],
  },
  autoscooter: {
    bild: [250, 146],
    tiefe: BODEN,
    male: (c) => {
      schattenKasten(c, -118, -66, 236, 132, 5, 5);
      kasten(c, -118, -66, 236, 132, F.rot, F.kontur, 5, 2);
      kasten(c, -111, -59, 222, 118, F.schiefer, F.kontur, 3);
      for (let x = -89; x < 111; x += 22) linie(c, x, -58, x, 58, 'rgba(201,237,240,0.13)', 1);
      for (let y = -37; y < 59; y += 22) linie(c, -110, y, 110, y, 'rgba(201,237,240,0.13)', 1);
      for (let x = -108; x <= 108; x += 18) for (const y of [-62.5, 62.5]) kreis(c, x, y, 1.9, F.gelb);
    },
    teile: Array.from({ length: 5 }, (_, i) => ({
      bild: [30, 24] as const,
      tiefe: BODEN + 0.2 + i / 100,
      male: (c: Ctx) => scooter(c, BUNT[i]!, i),
      bewege: (t: number) => { const p = scooterLage(t, i); return { dx: p.x, dy: p.y, winkel: p.winkel }; },
    })),
  },
  kasse: { bild: [46, 60], tiefe: BODEN, male: kasse },
  ballons: { bild: [2, 2], tiefe: BODEN, male: () => undefined, teile: [{ bild: [54, 72], tiefe: FIGURHOCH, dy: -18, male: luftballons, bewege: (t) => ({ winkel: Math.sin(t / 55) * 0.07 }) }] },
  stehtisch: {
    bild: [30, 30],
    tiefe: BODEN,
    male: (c) => {
      schattenOval(c, 3, 4, 9, 8);
      oval(c, 0, 0, 9, 8, F.creme, F.kontur);
      kreis(c, -3, -1, 2, F.rot, F.kontur, 0.7);
      kreis(c, 3, 1, 2, F.gelb, F.kontur, 0.7);
    },
  },
  imbiss: { bild: [80, 56], tiefe: BODEN, male: imbiss },
  fahne: {
    bild: [24, 90],
    tiefe: BODEN,
    male: (c) => {
      linie(c, 0, 0, 14, 12, 'rgba(22,20,27,0.25)', 3);
      kreis(c, 0, 0, 4, F.grau, F.kontur, 1);
      stab(c, 0, 0, 0, -40, F.creme, 1.6);
      kreis(c, 0, -41, 2, F.gelb, F.kontur, 0.8);
    },
    teile: [{ bild: [40, 30], tiefe: FIGURHOCH, dx: 17, dy: -29, bilder: 4, male: (c, v, b) => wehen(v)(c, v, b), bewege: (t) => ({ bild: Math.floor(t / 10) % 4 }) }],
  },
  bogenpfosten: { bild: [22, 100], tiefe: BODEN, male: (c) => { schattenOval(c, 4, 4, 7, 5); kasten(c, -5, -44, 10, 48, F.creme); for (let y = -40; y < 2; y += 12) c.fillRect(-4.4, y, 8.8, 5); } },
  torbogen: {
    bild: [2, 2],
    tiefe: BODEN,
    male: () => undefined,
    teile: [{
      bild: [184, 44],
      tiefe: HOCH,
      dy: -50,
      male: (c, v) => {
        kasten(c, -86, -13, 172, 26, [F.rot, F.nacht, F.lila][v]!, F.kontur, 6, 1.8);
        kasten(c, -82, -9, 164, 18, null, F.gelb, 4, 1);
        schrift(c, ['Jahrmarkt', 'Messe', 'Traubenfest'][v]!, 0, 0.5, 14, F.creme);
        if (!v) for (let x = -80; x <= 80; x += 10) kreis(c, x, -14, 2.4, BUNT[Math.abs(x / 10) % BUNT.length]!, F.kontur, 0.8);
      },
    }],
  },
  pavillon: { bild: [92, 74], tiefe: BODEN, male: pavillon },
  teppich: { bild: [44, 184], tiefe: 0.6, male: (c) => { kasten(c, -18, -88, 36, 176, F.ziegel, null, 0); c.fillStyle = F.gelb; for (const x of [-15, 13]) c.fillRect(x, -88, 2, 176); } },
  drehbuehne: {
    bild: [112, 112],
    tiefe: BODEN,
    male: (c) => {
      schattenOval(c, 4, 5, 48, 48);
      kreis(c, 0, 0, 47, F.nacht, F.kontur, 2);
    },
    teile: [{ bild: [84, 84], tiefe: BODEN + 0.1, male: ausstellung, bewege: (t) => ({ winkel: (t / 1500) * TAU }) }],
  },
} satisfies Record<string, Malerei>;
