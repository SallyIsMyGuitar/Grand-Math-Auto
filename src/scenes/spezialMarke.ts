import Phaser from 'phaser';
import type { Punkt } from '../missions/spezial';
import { PFEIL_OBERKANTE } from './lehrkraftPfeilZustand';

// Spezialmissionen in der Welt (SM-E2, SM-E3): Abzeichen über Lehrkräften, deren Spezialmission bereit ist, und eine Zielmarke
// am genauen Zielpunkt des laufenden Schritts (auch im Innenraum, wo Minimap und Karte nur die Tür zeigen). Reine
// Darstellung; die Animation hängt allein von den Simulationsschritten ab (keine Wanduhr, kein Zufall).

/** Über Figuren, Fahrzeugen (5) und Spielfigur (10): die Marke soll immer sichtbar sein. */
const MARKE_DEPTH = 11;
/** Abstand der Abzeichenmitte über dem Mittelpunkt der Lehrkraft: über dem Lehrkraftpfeil (Sternradius 11, Wippen ±3). */
export const ABZEICHEN_HOEHE = PFEIL_OBERKANTE + 13;
const GOLD = 0xffc93c;
const GOLD_DUNKEL = 0x8a5a00;
const ZIEL = 0xff8a1f;

/** Fünfzackiger Stern um (cx, cy). */
function stern(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number): Phaser.Math.Vector2[] {
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 10; i++) {
    const w = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.48;
    pts.push(new Phaser.Math.Vector2(cx + Math.cos(w) * rr, cy + Math.sin(w) * rr));
  }
  g.fillPoints(pts, true);
  g.strokePoints(pts, true);
  return pts;
}

export class SpezialMarken {
  private readonly abzeichen: Phaser.GameObjects.Graphics;
  private readonly ziel: Phaser.GameObjects.Graphics;
  private schluessel = '';

  constructor(scene: Phaser.Scene, private readonly lehrkraefte: readonly { readonly id: string; readonly x: number; readonly y: number }[]) {
    this.abzeichen = scene.add.graphics().setDepth(MARKE_DEPTH);
    this.ziel = scene.add.graphics().setDepth(MARKE_DEPTH - 8);
  }

  /**
   * `bereit`: Lehrkräfte mit startbarer Spezialmission; `zielpunkte`: genauer Punkt des laufenden Schritts und (ZW-E1) die
   * Außentüren des Zielraums, solange die Spielfigur draußen ist.
   */
  update(steps: number, bereit: ReadonlySet<string>, zielpunkte: readonly Punkt[]): void {
    // Wippen in 8 Stufen (etwa zwei Sekunden je Takt bei 60 Schritten/s): nur bei einem Wechsel neu zeichnen.
    const phase = Math.floor(steps / 8) % 16;
    const hub = Math.round(Math.sin((phase / 16) * Math.PI * 2) * 3);
    const puls = phase % 8;
    const key = `${[...bereit].sort().join(',')}|${zielpunkte.map((z) => `${z.x},${z.y}`).join(';')}|${hub}|${puls}`;
    if (key === this.schluessel) return;
    this.schluessel = key;

    const g = this.abzeichen;
    g.clear();
    for (const l of this.lehrkraefte) {
      if (!bereit.has(l.id)) continue;
      const cx = Math.round(l.x);
      const cy = Math.round(l.y - ABZEICHEN_HOEHE + hub);
      g.fillStyle(0x23272b, 0.35).fillCircle(cx, cy + 1, 12);
      g.fillStyle(GOLD, 1).lineStyle(2, GOLD_DUNKEL, 1);
      stern(g, cx, cy, 11);
      // Ausrufezeichen
      g.fillStyle(0x23272b, 1).fillRect(cx - 1, cy - 5, 3, 6);
      g.fillRect(cx - 1, cy + 3, 3, 2);
    }

    const z = this.ziel;
    z.clear();
    for (const zielpunkt of zielpunkte) {
      const r = 14 + puls;
      z.lineStyle(3, ZIEL, 1 - puls / 10).strokeEllipse(zielpunkt.x, zielpunkt.y + 6, r * 2, r);
      z.fillStyle(ZIEL, 1);
      const ay = zielpunkt.y - 34 + hub;
      z.fillTriangle(zielpunkt.x - 7, ay, zielpunkt.x + 7, ay, zielpunkt.x, ay + 9);
      z.fillRect(zielpunkt.x - 3, ay - 8, 6, 8);
    }
  }

  destroy(): void {
    this.abzeichen.destroy();
    this.ziel.destroy();
  }
}
