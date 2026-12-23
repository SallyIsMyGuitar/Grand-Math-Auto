import Phaser from 'phaser';
import { PALETTE_V2 as P } from './chunks/palette';
import { nurImAusschnitt, umkreis } from './sichtpruefung';
import { BREITE, HOEHE, PFEIL_TIEFE, SPITZE, pfeilZustand } from './lehrkraftPfeilZustand';

// LK-1: Pfeil über jeder Lehrkraft, damit man sie als besondere Figur erkennt (Game Director 17.12.2026, Entscheidung
// LK-E1 „Immer, Gefundene ruhiger“). Unentdeckte Lehrkräfte tragen einen gelb blinkenden, wippenden Pfeil; nach dem
// ersten Gespräch bleibt ein ruhiger Pfeil ohne Blinken. Die Bewegung hängt allein von den Simulationsschritten ab
// (wie die Ruhe-Animation der Figuren): ohne neue Schritte (Pause, Dialog) steht der Pfeil still.

export { PFEIL_OBERKANTE, PFEIL_TIEFE, pfeilZustand, type PfeilZustand } from './lehrkraftPfeilZustand';

export class LehrkraftPfeil {
  readonly gfx: Phaser.GameObjects.Graphics;
  private letzter = '';

  constructor(scene: Phaser.Scene, readonly id: string, x: number, y: number) {
    this.gfx = nurImAusschnitt(scene.add.graphics({ x: Math.round(x), y: Math.round(y) }).setDepth(PFEIL_TIEFE), umkreis(64));
  }

  update(steps: number, gefunden: boolean): void {
    const z = pfeilZustand(steps, gefunden);
    const key = `${z.hub}|${z.alpha}|${z.farbe}`;
    if (key === this.letzter) return;
    this.letzter = key;
    const g = this.gfx.clear();
    const tip = -SPITZE - z.hub;
    const top = tip - HOEHE;
    const half = Math.floor(BREITE / 2);
    // Pixelgenauer Pfeil nach unten aus Rechtecken (Schaft und gestufte Spitze), damit alle Kanten auf dem Weltpixelraster
    // liegen (E2-Rasterphase, GRAFIK-05). Erst Kontur, dann Füllung.
    const schaft = 6;
    const pfeil = (grow: number, farbe: number, alpha: number): void => {
      g.fillStyle(farbe, alpha);
      g.fillRect(-4 - grow, top - grow, 8 + 2 * grow, schaft + grow);
      for (let row = 0; row < HOEHE - schaft; row++) {
        const w = Math.max(1, half - row);
        g.fillRect(-w - grow, top + schaft + row, 2 * w + 2 * grow, 1 + (row === HOEHE - schaft - 1 ? grow : 0));
      }
    };
    pfeil(1, P.N0, z.alpha);
    pfeil(0, z.farbe, z.alpha);
    g.fillStyle(P.N8, z.alpha * 0.8);
    g.fillRect(-3, top + 1, 1, 4);
  }

  destroy(): void {
    this.gfx.destroy();
  }
}
