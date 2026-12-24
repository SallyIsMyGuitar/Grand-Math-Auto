/** WL-3 – Bewegtes am Burgfelsen und im Wurzelwald: Feuer, Zugbrücke, Glühwürmchen, Fledermäuse, Rauch. */
import { F, kasten, KONTUR, kreis, linie, OHNE, oval, vieleck, type Ctx } from '../../chunks/kulissen/pinsel';
import type { Rect } from '../../../world/types';
import { TIEFE, type Szene } from './buehne';

function maleFlamme(c: Ctx): void {
  for (const [f, s] of [[F.R4, 1], [F.A1, 0.68], [F.N8, 0.34]] as const) {
    c.beginPath();
    c.moveTo(0, 9 - 18 * s);
    c.bezierCurveTo(10 * s, 9 - 8 * s, 8 * s, 9, 0, 9);
    c.bezierCurveTo(-8 * s, 9, -10 * s, 9 - 8 * s, 0, 9 - 18 * s);
    c.fillStyle = f;
    c.fill();
    if (s === 1) {
      c.strokeStyle = F.R2;
      c.lineWidth = 1;
      c.stroke();
    }
  }
}

function maleSchein(c: Ctx): void {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 46);
  g.addColorStop(0, 'rgba(255,214,110,0.5)');
  g.addColorStop(0.5, 'rgba(255,190,80,0.18)');
  g.addColorStop(1, 'rgba(255,190,80,0)');
  c.fillStyle = g;
  c.fillRect(-46, -46, 92, 92);
}

/** Flackernde Flamme mit Lichtschein; `f` = Größe. */
export const feuer = (x: number, y: number, f: number, rauch = false): Szene => ({
  rahmen: { x: x - 50, y: y - (rauch ? 110 : 50), w: 100, h: rauch ? 160 : 100 },
  baue: (b) => {
    const schein = b.bild('schein', 92, 92, TIEFE.boden, maleSchein).setPosition(x, y);
    const flamme = b.bild('flamme', 22, 22, TIEFE.sockel + 0.5, maleFlamme).setPosition(x, y).setOrigin(0.5, 0.9);
    const wolken = rauch ? Array.from({ length: 3 }, () => b.bild('rauch', 26, 26, TIEFE.hoch, maleRauch)) : [];
    return (zeit) => {
      const z = zeit + x;
      flamme.setScale(0.5 * f * (1 + Math.sin(z / 5) * 0.1), 0.5 * f * (1 + Math.sin(z / 3.7) * 0.16)).setRotation(Math.sin(z / 8) * 0.08);
      schein.setScale(0.5 * f * (0.9 + Math.sin(z / 7) * 0.08)).setAlpha(0.8 + Math.sin(z / 4) * 0.15);
      wolken.forEach((w, i) => rauchen(w, zeit + i * 80, x, y - 12, 240));
    };
  },
});

export function maleRauch(c: Ctx): void {
  const g = c.createRadialGradient(0, 0, 1, 0, 0, 12);
  g.addColorStop(0, 'rgba(240,236,232,0.75)');
  g.addColorStop(0.6, 'rgba(225,218,212,0.45)');
  g.addColorStop(1, 'rgba(225,218,212,0)');
  c.fillStyle = g;
  c.fillRect(-13, -13, 26, 26);
}

/** Eine Rauchwolke steigt auf, wird größer und verweht nach Osten. */
export function rauchen(w: { setPosition(x: number, y: number): { setScale(s: number): { setAlpha(a: number): unknown } } }, zeit: number, x: number, y: number, dauer: number): void {
  const f = (((zeit % dauer) + dauer) % dauer) / dauer;
  w.setPosition(x + f * 26 + Math.sin(f * 6 + x) * 3, y - f * 56).setScale(0.28 + f * 0.62).setAlpha(Math.min(1, f * 8) * (1 - f) * 0.85);
}

function maleBruecke(c: Ctx): void {
  kasten(c, -36, -36, 72, 72, F.E3, 2, KONTUR, 2);
  for (let y = -27; y < 34; y += 9) linie(c, -35, y, 35, y, F.E1, 1.4);
  for (const x of [-32, 32]) {
    kasten(c, x - 3.5, -36, 7, 72, F.E2, 2, KONTUR, 1.3);
    for (let y = -30; y <= 30; y += 10) oval(c, x, y, 2, 3.4, F.N5, KONTUR, 0.9);
  }
}

const flecken = (r: Rect, n: number): { x: number; y: number }[] => Array.from({ length: n }, (_, i) => ({ x: r.x + ((i * 197) % r.w), y: r.y + ((i * 131) % r.h) }));

/** Glühwürmchen: ein Bild je Tier, schwebt um seinen Fleck und glimmt. */
const gluehen = (r: Rect, n: number): Szene => ({
  rahmen: r,
  baue: (b) => {
    const tiere = flecken(r, n).map((p) => ({ ...p, img: b.bild('gluehwurm', 18, 18, TIEFE.hoch, (c) => {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 9);
      g.addColorStop(0, 'rgba(255,250,190,1)');
      g.addColorStop(0.25, 'rgba(214,232,90,0.8)');
      g.addColorStop(1, 'rgba(188,203,58,0)');
      c.fillStyle = g;
      c.fillRect(-9, -9, 18, 18);
    }) }));
    return (zeit) => tiere.forEach((t, i) => t.img.setPosition(t.x + Math.sin(zeit / 90 + i * 2) * 22, t.y + Math.cos(zeit / 70 + i * 3) * 14).setAlpha(0.35 + 0.65 * Math.max(0, Math.sin(zeit / 45 + i * 1.7))));
  },
});

function maleFledermaus(c: Ctx): void {
  vieleck(c, [[0, 0], [-6, -5], [-14, -4], [-11, 0], [-8, 1], [-5, 4], [0, 3], [5, 4], [8, 1], [11, 0], [14, -4], [6, -5]], F.N2, KONTUR, 0.8);
  kreis(c, 0, -1, 2.8, F.N2, KONTUR, 0.8);
  for (const x of [-1, 1]) kreis(c, x, -1.6, 0.6, F.A1, OHNE);
}

export const WALD: readonly Szene[] = [
  {
    rahmen: { x: 1660, y: 806, w: 88, h: 84 },
    baue: (b) => {
      b.bild('zugbruecke', 80, 80, TIEFE.boden - 0.2, maleBruecke).setPosition(1704, 848);
      return () => undefined;
    },
  },
  feuer(1621, 549, 1.1, true),
  ...([[1605, 890], [1803, 890], [1605, 1046], [1803, 1046]] as const).map(([x, y]) => feuer(x, y, 0.8)),
  {
    // Funken vom Amboss im Takt der Schläge
    rahmen: { x: 1630, y: 530, w: 60, h: 50 },
    baue: (b) => {
      const g = b.grafik(TIEFE.sockel);
      return (zeit) => {
        g.clear();
        const f = (zeit % 80) / 22;
        if (f < 1) for (let i = 0; i < 7; i++) g.fillStyle(i % 2 ? 0xf8b425 : 0xfff3b0, 1 - f).fillCircle(1654 + Math.cos(i * 0.9 + 3) * f * 20, 548 - Math.sin(i * 0.5) * f * 18 + f * f * 10, 1.4);
      };
    },
  },
  feuer(4591, 922, 1.5, true),
  gluehen({ x: 4060, y: 560, w: 560, h: 160 }, 16),
  gluehen({ x: 3420, y: 420, w: 560, h: 260 }, 12),
  gluehen({ x: 5150, y: 560, w: 280, h: 160 }, 7),
  {
    rahmen: { x: 5160, y: 440, w: 320, h: 260 },
    baue: (b) => {
      const tiere = Array.from({ length: 4 }, () => b.bild('fledermaus', 32, 16, TIEFE.luft, maleFledermaus));
      return (zeit) => tiere.forEach((t, i) => t.setPosition(5312 + Math.sin(zeit / 75 + i * 1.6) * (70 + i * 16), 560 + Math.sin(zeit / 48 + i * 2.3) * 70).setScale(0.5, 0.5 * (0.55 + 0.45 * Math.abs(Math.sin(zeit / 5 + i)))));
    },
  },
];
