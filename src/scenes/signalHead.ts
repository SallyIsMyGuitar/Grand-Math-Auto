import type Phaser from 'phaser';
import type { SignalColor } from '../traffic/signals';
import { nurImAusschnitt, umkreis } from './sichtpruefung';

/** Tiefe der Signalgeber: über dem Boden, unter Fahrzeugen (5) und Spielfigur. */
export const SIGNAL_DEPTH = 4;

/** Palette v2 (docs/grafik/ASSET_PRODUCTION.md): A2 Signalrot, A1 Gold (Ampel gelb), A3 Signalgrün; Gehäuse und erloschene Lampen dunkel. */
const LIT: Record<SignalColor, number> = { red: 0xdc3132, yellow: 0xf8b425, green: 0x3fbf6f };
const HOUSING = 0x23262b;
const OFF = 0x4a4f57;

/**
 * Signalgeber einer Ampelzufahrt in Draufsicht (LW-2, Stilregel „Mast mit drei Lichtpunkten, Richtung ablesbar“,
 * harter Phasenwechsel ohne Überblendung). Programmgesteuert, vorläufige Grafik ohne Asset-Datei; keine Kollision.
 * Die drei Lampen liegen entlang der Fahrtrichtung, Rot vorn (zur Kreuzung hin).
 */
export class SignalHead {
  private shown: SignalColor | null = null;

  constructor(
    private readonly g: Phaser.GameObjects.Graphics,
    private readonly dir: { x: number; y: number },
  ) {
    nurImAusschnitt(g.setDepth(SIGNAL_DEPTH), umkreis(16));
  }

  get color(): SignalColor | null {
    return this.shown;
  }

  update(color: SignalColor): void {
    if (color === this.shown) return;
    this.shown = color;
    const g = this.g;
    g.clear();
    const along = this.dir;
    const across = { x: -along.y, y: along.x };
    // Gehäuse 16 × 7 px entlang der Fahrtrichtung.
    const w = 16, h = 7;
    const cx = 0, cy = 0;
    const corners = [
      [-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2],
    ].map(([a, b]) => ({ x: cx + along.x * a! + across.x * b!, y: cy + along.y * a! + across.y * b! }));
    g.fillStyle(HOUSING, 1);
    g.fillPoints(corners, true);
    const lamps: [SignalColor, number][] = [['red', 5], ['yellow', 0], ['green', -5]];
    for (const [c, off] of lamps) {
      g.fillStyle(c === color ? LIT[c] : OFF, 1);
      g.fillCircle(along.x * off, along.y * off, 2);
    }
  }
}
