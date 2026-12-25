import type Phaser from 'phaser';
import { FANG_DAUER, type Ballon, type BallonLauf } from '../../belohnung/achsenburg/ballonjagd';
import { HUETCHEN, HUETCHEN_R, TORE, type HuetchenLauf, type Tor } from '../../belohnung/achsenburg/huetchenkurs';
import { KISTEN, PRESSE, type TraubenLauf } from '../../belohnung/achsenburg/traubenlese';
import type { EigenerLauf, Punkt } from '../../belohnung/spielart';
import { DUNKEL, HELL, ORANGE, zeichenAnsicht, type LaufAnsicht, type LaufAnsichten } from './ansicht';

type Graphics = Phaser.GameObjects.Graphics;

// ---- Ballonjagd ----
const BALLON_FARBEN = [0x3a70c2, 0x3f9b57, 0x8e5cc4, 0xe77fa6] as const;
const GOLD = 0xf8b425;
/** Über Figuren und Fahrzeugen (bis 10), unter der Navi-Marke. */
const LUFT_DEPTH = 10.4;
/** Höhe des Ballons über der Stelle, an der die Schnur endet (px). */
const HOEHE = 26;

function ballon(g: Graphics, b: Ballon, steps: number): void {
  // Goldene blinken in den letzten drei Sekunden.
  if (b.rest < 3 && Math.floor(steps / 8) % 2) return;
  const wippen = Math.sin((steps + b.nr * 37) / 22);
  const farbe = b.gold ? GOLD : BALLON_FARBEN[b.farbe % BALLON_FARBEN.length]!;
  const x = b.x + wippen * 2;
  const y = b.y - HOEHE + Math.cos((steps + b.nr * 53) / 30) * 2;
  const r = b.gold ? 11 : 10;
  g.fillStyle(DUNKEL, 0.22).fillEllipse(b.x, b.y + 4, 16, 6);
  g.lineStyle(1, DUNKEL, 0.7).lineBetween(x, y + r + 3, b.x, b.y);
  g.fillStyle(DUNKEL, 1).fillEllipse(x, y, r * 2 + 2, r * 2.3 + 2);
  g.fillStyle(farbe, 1).fillEllipse(x, y, r * 2, r * 2.3);
  g.fillTriangle(x - 3, y + r + 4, x + 3, y + r + 4, x, y + r);
  g.fillStyle(HELL, 0.75).fillEllipse(x - r * 0.35, y - r * 0.45, r * 0.5, r * 0.75);
  if (b.gold) {
    const f = 0.4 + 0.6 * Math.abs(Math.sin(steps / 12));
    for (const [dx, dy] of [[-17, -6], [16, -12], [14, 9]] as const) {
      g.fillStyle(GOLD, f).fillRect(x + dx - 1, y + dy - 4, 2, 8).fillRect(x + dx - 4, y + dy - 1, 8, 2);
    }
  }
}

function ballonAnsicht(scene: Phaser.Scene, lauf: EigenerLauf): LaufAnsicht {
  const l = lauf as BallonLauf;
  return zeichenAnsicht(scene, (steps) => String(steps), (g, steps) => {
    for (const b of l.ballons) ballon(g, b, steps);
    // Konfetti an der Stelle des gefangenen Ballons
    for (const f of l.faenge) {
      const t = f.alter / FANG_DAUER;
      const n = f.punkte > 1 ? 14 : 8;
      for (let i = 0; i < n; i++) {
        const w = (i / n) * 2 * Math.PI;
        const d = 6 + 26 * Math.sqrt(t);
        g.fillStyle(f.punkte > 1 ? GOLD : BALLON_FARBEN[i % BALLON_FARBEN.length]!, 1 - t).fillRect(f.x + Math.cos(w) * d - 2, f.y - HOEHE + Math.sin(w) * d + 14 * t * t - 2, 4, 4);
      }
    }
  }, LUFT_DEPTH);
}

// ---- Traubenlese ----
const HOLZ = 0xb98046;
const HOLZ_DUNKEL = 0x7a5330;
const TRAUBE = 0x7a3fa0;

function kiste(g: Graphics, p: Punkt, puls: number): void {
  g.lineStyle(4, ORANGE, 0.9).strokeCircle(p.x, p.y, 22 - puls / 2);
  g.fillStyle(DUNKEL, 0.3).fillEllipse(p.x + 1, p.y + 8, 28, 10);
  g.fillStyle(HOLZ_DUNKEL, 1).fillRect(p.x - 13, p.y - 8, 26, 17);
  g.fillStyle(HOLZ, 1).fillRect(p.x - 12, p.y, 24, 8);
  g.fillStyle(HOLZ_DUNKEL, 1).fillRect(p.x - 12, p.y + 3, 24, 1);
  for (let i = 0; i < 9; i++) {
    const x = p.x - 9 + (i % 5) * 4.5 + (i > 4 ? 2 : 0);
    const y = p.y - (i > 4 ? 8 : 4);
    g.fillStyle(TRAUBE, 1).fillCircle(x, y, 3);
    g.fillStyle(HELL, 0.5).fillCircle(x - 1, y - 1, 0.9);
  }
  g.fillStyle(0x4f8f3a, 1).fillEllipse(p.x + 3, p.y - 11, 8, 4);
}

function traubenAnsicht(scene: Phaser.Scene, lauf: EigenerLauf): LaufAnsicht {
  const l = lauf as TraubenLauf;
  const puls = (steps: number): number => Math.floor(steps / 6) % 8;
  return zeichenAnsicht(scene, (steps) => `${l.offen.size}|${puls(steps)}`, (g, steps) => {
    for (const i of l.offen) kiste(g, KISTEN[i]!, puls(steps));
    const fertig = l.offen.size === 0;
    g.lineStyle(fertig ? 6 : 3, HELL, fertig ? 1 : 0.4).strokeCircle(PRESSE.x, PRESSE.y, PRESSE.r - (fertig ? puls(steps) / 2 : 0));
    for (let k = -4; k < 4; k++) g.fillStyle(k % 2 ? DUNKEL : HELL, fertig ? 1 : 0.4).fillRect(PRESSE.x + k * 10, PRESSE.y - 4, 10, 8);
  });
}

// ---- Hütchenkurs ----
function torPfeil(g: Graphics, t: Tor, versatz: number, alpha: number): void {
  const c = Math.cos(t.heading);
  const s = Math.sin(t.heading);
  const p = (l: number, q: number): [number, number] => [t.x + c * (l + versatz) - s * q, t.y + s * (l + versatz) + c * q];
  g.lineStyle(5, ORANGE, alpha);
  for (const l of [-12, 0]) {
    const [ax, ay] = p(l - 8, -9);
    const [bx, by] = p(l, 0);
    const [dx, dy] = p(l - 8, 9);
    g.lineBetween(ax, ay, bx, by).lineBetween(bx, by, dx, dy);
  }
}

function huetchenAnsicht(scene: Phaser.Scene, lauf: EigenerLauf): LaufAnsicht {
  const l = lauf as HuetchenLauf;
  const puls = (steps: number): number => Math.floor(steps / 6) % 8;
  return zeichenAnsicht(scene, (steps) => `${l.naechstes}|${l.umgefallen.size}|${puls(steps)}`, (g, steps) => {
    TORE.forEach((t, i) => {
      if (i < l.naechstes) return;
      const aktiv = i === l.naechstes;
      const [a, b] = [HUETCHEN[2 * i]!, HUETCHEN[2 * i + 1]!];
      if (aktiv || i === l.naechstes + 1) {
        g.lineStyle(3, i === TORE.length - 1 ? HELL : ORANGE, aktiv ? 0.9 : 0.3).lineBetween(a.x, a.y, b.x, b.y);
        torPfeil(g, t, aktiv ? puls(steps) : 0, aktiv ? 1 : 0.3);
      }
    });
    HUETCHEN.forEach((h, i) => {
      const r = HUETCHEN_R + 1;
      if (l.umgefallen.has(i)) {
        g.fillStyle(0x8a8f94, 1).fillEllipse(h.x + 2, h.y + 2, r * 2.4, r * 1.2);
        return;
      }
      const erledigt = i < 2 * l.naechstes;
      const alpha = erledigt ? 0.55 : 1;
      g.fillStyle(DUNKEL, 0.35).fillEllipse(h.x + 1, h.y + 3, r * 2.2, r);
      g.fillStyle(ORANGE, alpha).fillTriangle(h.x - r, h.y + 3, h.x + r, h.y + 3, h.x, h.y - 9);
      g.fillStyle(HELL, alpha).fillRect(h.x - 3, h.y - 3, 6, 2);
    });
  });
}

/** Darstellung der Belohnungsspiele in Achsenburg. */
export const ACHSENBURG_ANSICHTEN: LaufAnsichten = {
  'achsenburg-ballonjagd': ballonAnsicht,
  'achsenburg-traubenlese': traubenAnsicht,
  'achsenburg-huetchenkurs': huetchenAnsicht,
};
