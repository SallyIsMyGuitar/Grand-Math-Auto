/** WL-2 – Rauch aus Schornsteinen: ein fester Vorrat an Bildern für die gerade sichtbaren Häuser. */
import type Phaser from 'phaser';
import type { WorldSpecV2 } from '../../../world/spec/types';
import { dachRect } from '../../../world/spec/buildingPaint';
import type { Rect } from '../../../world/types';
import { Bau, TIEFE } from './buehne';
import { maleRauch, rauchen } from './wald';

const VORRAT = 18;
const JE_HAUS = 3;

export class Schornsteine {
  private readonly orte: { x: number; y: number }[] = [];
  private bilder: Phaser.GameObjects.Image[] = [];

  constructor(private readonly scene: Phaser.Scene, spec: WorldSpecV2) {
    (spec.buildings ?? []).forEach((b, i) => {
      const s = b.style;
      // Etwa jedes dritte Haus heizt oder kocht gerade.
      if (!s?.features?.includes('schornstein') || i % 3) return;
      const r = dachRect(b.rect);
      const zwei = (s.storeys ?? 1) >= 2 && r.w >= 96;
      const t = zwei ? 0.3 : 0.5;
      const quer = (s.ridge ?? (r.w >= r.h ? 'h' : 'v')) === 'h';
      this.orte.push(quer ? { x: r.x + r.w * t, y: r.y + r.h / 2 } : { x: r.x + r.w / 2, y: r.y + r.h * t });
    });
    // Grills in den Gärten und der Räucherofen am Hafen
    for (const d of spec.decorations ?? []) if (d.motiv === 'grill' || d.motiv === 'raeucherofen') this.orte.push({ x: d.rect.x + d.rect.w / 2, y: d.rect.y + 6 });
  }

  update(zeit: number, sicht: Rect): void {
    let n = 0;
    for (const o of this.orte) {
      if (n >= VORRAT) break;
      if (o.x < sicht.x - 40 || o.x > sicht.x + sicht.w + 20 || o.y < sicht.y - 10 || o.y > sicht.y + sicht.h + 60) continue;
      if (this.bilder.length === 0) {
        const b = new Bau(this.scene, null);
        this.bilder = Array.from({ length: VORRAT }, () => b.bild('rauch', 26, 26, TIEFE.hoch, maleRauch));
      }
      for (let k = 0; k < JE_HAUS; k++) rauchen(this.bilder[n++]!.setVisible(true), zeit + k * 110 + o.x, o.x, o.y - 6, 330);
    }
    for (; n < this.bilder.length; n++) this.bilder[n]!.setVisible(false);
  }
}
