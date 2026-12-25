import type Phaser from 'phaser';
import { HALTEZONE, KurierLauf, puenktlichkeit, restAnteil, type Lieferung } from '../../belohnung/termstadt/kurier';
import { KURIERFAHRTEN } from '../../belohnung/termstadt/strecken';
import type { EigenerLauf } from '../../belohnung/spielart';
import { DUNKEL, HELL, zeichenAnsicht, type LaufAnsicht, type LaufAnsichten } from './ansicht';

// TK-1: Kurierfahrten. An jeder offenen Adresse eine Haltezone mit ablaufender Uhr und Paket, am Lager eine blaue Zone. Rund um das
// Fahrzeug weisen Pfeile zu allen Zielen. Die Dringlichkeit steckt in Farbe und Form: Uhr voll, ein „!“, zwei „!“.

const STUFENFARBE = [0x2fa84f, 0xff8a1f, 0xd8382f] as const;
const LAGERBLAU = 0x2b7bd6;
const KARTON = 0xc99a5b;
/** Pfeile über Fahrzeugen und Figuren (5–10). */
const PFEIL_DEPTH = 11;
const PFEIL_ABSTAND = 48;
/** Näher als das ist die Zone selbst im Bild, der Pfeil entfällt. */
const PFEIL_AB = 130;
const OBEN = -Math.PI / 2;

function paket(g: Phaser.GameObjects.Graphics, x: number, y: number, alpha: number): void {
  g.fillStyle(DUNKEL, 0.3 * alpha).fillEllipse(x, y + 11, 26, 8);
  g.fillStyle(DUNKEL, alpha).fillRect(x - 12, y - 11, 24, 21);
  g.fillStyle(KARTON, alpha).fillRect(x - 10, y - 9, 20, 17);
  g.fillStyle(HELL, 0.85 * alpha).fillRect(x - 2, y - 9, 4, 17);
}

function adresse(g: Phaser.GameObjects.Graphics, l: Lieferung, zeit: number, puls: number, blass: boolean): void {
  const stufe = puenktlichkeit(l, zeit);
  const farbe = STUFENFARBE[stufe];
  const alpha = blass ? 0.4 : 1;
  const r = HALTEZONE - 4;
  g.fillStyle(farbe, 0.18 * alpha).fillCircle(l.x, l.y, r);
  g.lineStyle(8, DUNKEL, 0.45 * alpha).strokeCircle(l.x, l.y, r);
  const rest = restAnteil(l, zeit);
  g.lineStyle(6, farbe, alpha);
  if (rest > 0) g.beginPath().arc(l.x, l.y, r, OBEN, OBEN + rest * 2 * Math.PI).strokePath();
  else g.strokeCircle(l.x, l.y, r);
  const hoch = blass ? 0 : Math.abs(puls - 4) / 2;
  paket(g, l.x, l.y - hoch, alpha);
  for (let i = 0; i < stufe; i++) {
    const x = l.x + (stufe === 2 ? -4 + i * 8 : 0);
    g.fillStyle(DUNKEL, alpha).fillRect(x - 3, l.y - 34, 6, 19);
    g.fillStyle(farbe, alpha).fillRect(x - 2, l.y - 33, 4, 10).fillRect(x - 2, l.y - 21, 4, 4);
  }
}

function lager(g: Phaser.GameObjects.Graphics, lauf: KurierLauf, puls: number): void {
  const { x, y } = lauf.spiel.lager;
  const alpha = lauf.mussLaden ? 1 : 0.5;
  g.fillStyle(LAGERBLAU, 0.22 * alpha).fillCircle(x, y, HALTEZONE - 4);
  g.lineStyle(6, LAGERBLAU, alpha).strokeCircle(x, y, HALTEZONE - 4 - (lauf.mussLaden ? puls / 2 : 0));
  paket(g, x - 13, y + 6, alpha);
  paket(g, x + 13, y + 6, alpha);
  paket(g, x, y - 12, alpha);
}

function pfeil(g: Phaser.GameObjects.Graphics, lauf: KurierLauf, ziel: { x: number; y: number }, farbe: number): void {
  const dx = ziel.x - lauf.x;
  const dy = ziel.y - lauf.y;
  const d = Math.hypot(dx, dy);
  if (d < PFEIL_AB) return;
  const c = dx / d;
  const s = dy / d;
  // Nahe Ziele bekommen einen größeren Pfeil.
  const k = d < 700 ? 1.25 : d < 1500 ? 1 : 0.8;
  const spitze = (vor: number, quer: number): [number, number] => [lauf.x + c * (PFEIL_ABSTAND + vor) - s * quer, lauf.y + s * (PFEIL_ABSTAND + vor) + c * quer];
  // Schlanke Pfeilspitze mit Kerbe, damit die Richtung auch bei mehreren Pfeilen nebeneinander klar bleibt
  const spitzeZeichnen = (l: number, b: number, kerbe: number, f: number): void => {
    const [ax, ay] = spitze(l, 0);
    const [bx, by] = spitze(-l, b);
    const [kx, ky] = spitze(-l + kerbe, 0);
    const [ex, ey] = spitze(-l, -b);
    g.fillStyle(f, 1).fillTriangle(ax, ay, bx, by, kx, ky).fillTriangle(ax, ay, ex, ey, kx, ky);
  };
  spitzeZeichnen(13 * k, 10 * k, 5 * k, DUNKEL);
  spitzeZeichnen(9 * k, 6 * k, 4 * k, farbe);
}

function kurierAnsicht(scene: Phaser.Scene, eigener: EigenerLauf): LaufAnsicht {
  const lauf = eigener as KurierLauf;
  const pulsVon = (steps: number): number => Math.floor(steps / 6) % 8;
  const boden = zeichenAnsicht(scene, (steps) => `${pulsVon(steps)}|${lauf.geliefert.size}|${lauf.geladen}`, (g, steps) => {
    const puls = pulsVon(steps);
    if (lauf.kannLaden) lager(g, lauf, puls);
    for (const { lieferung } of lauf.offeneLieferungen) adresse(g, lieferung, lauf.zeit, puls, lauf.mussLaden);
  });
  const pfeile = zeichenAnsicht(scene, () => `${Math.round(lauf.x)},${Math.round(lauf.y)}|${lauf.geliefert.size}|${lauf.geladen}`, (g) => {
    if (lauf.mussLaden) pfeil(g, lauf, lauf.spiel.lager, LAGERBLAU);
    else for (const { lieferung } of lauf.offeneLieferungen) pfeil(g, lauf, lieferung, STUFENFARBE[puenktlichkeit(lieferung, lauf.zeit)]);
  }, PFEIL_DEPTH);
  return {
    update: (steps) => {
      boden.update(steps);
      pfeile.update(steps);
    },
    destroy: () => {
      boden.destroy();
      pfeile.destroy();
    },
  };
}

/** Darstellung der Belohnungsspiele in Termstadt. */
export const TERMSTADT_ANSICHTEN: LaufAnsichten = Object.fromEntries(KURIERFAHRTEN.map((k) => [k.id, kurierAnsicht]));
