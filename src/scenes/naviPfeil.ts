import Phaser from 'phaser';
import type { Punkt } from '../missions/spezial';

// ZW-E1: Navi-Pfeil der Spezialmissionen. Er kreist um die Spielfigur (bzw. ihr Fahrzeug) und zeigt in die Richtung, in die
// es entlang des Wegs weitergeht – um Zäune, Stände und Häuser herum, nicht in Luftlinie. Reine Darstellung; die Animation
// hängt allein von den Simulationsschritten ab (keine Wanduhr, kein Zufall).

/** Über Figuren und Fahrzeugen, unter den Spezialmarken. */
const PFEIL_DEPTH = 10.5;
const ORANGE = 0xff8a1f;
const DUNKEL = 0x23272b;
/** Abstand der Pfeilspitze vom Mittelpunkt der Figur (zu Fuß / im Fahrzeug). */
export const PFEIL_ABSTAND_FUSS = 30;
export const PFEIL_ABSTAND_FAHRZEUG = 48;

export class NaviPfeil {
  private readonly gfx: Phaser.GameObjects.Graphics;
  private schluessel = '';

  constructor(scene: Phaser.Scene) {
    this.gfx = scene.add.graphics().setDepth(PFEIL_DEPTH);
  }

  /** Sichtbar (Testschnittstelle). */
  get sichtbar(): boolean {
    return this.gfx.visible;
  }

  update(steps: number, mitte: Punkt, richtung: Punkt | null, fahrzeug: boolean): void {
    if (!richtung) {
      this.gfx.setVisible(false);
      this.schluessel = '';
      return;
    }
    // Leichtes Vor- und Zurückwippen in Laufrichtung (8 Stufen).
    const hub = Math.round(Math.sin(((Math.floor(steps / 6) % 8) / 8) * Math.PI * 2) * 2);
    const winkel = Math.round(Math.atan2(richtung.y, richtung.x) * 100) / 100;
    const key = `${winkel}|${hub}|${fahrzeug}`;
    this.gfx.setPosition(Math.round(mitte.x), Math.round(mitte.y)).setVisible(true);
    if (key === this.schluessel) return;
    this.schluessel = key;
    const g = this.gfx;
    g.clear();
    const a = (fahrzeug ? PFEIL_ABSTAND_FAHRZEUG : PFEIL_ABSTAND_FUSS) + hub;
    const c = Math.cos(winkel);
    const s = Math.sin(winkel);
    // Pfeil in lokalen Koordinaten (x = vorwärts), gedreht.
    const pkt = (vx: number, vy: number): Phaser.Math.Vector2 => new Phaser.Math.Vector2(vx * c - vy * s, vx * s + vy * c);
    const form = [pkt(a + 9, 0), pkt(a - 5, -10), pkt(a - 1, 0), pkt(a - 5, 10)];
    g.fillStyle(DUNKEL, 0.35).fillPoints(form.map((p) => new Phaser.Math.Vector2(p.x + 1, p.y + 2)), true);
    g.fillStyle(ORANGE, 1).lineStyle(2, DUNKEL, 1);
    g.fillPoints(form, true);
    g.strokePoints(form, true);
  }

  destroy(): void {
    this.gfx.destroy();
  }
}
