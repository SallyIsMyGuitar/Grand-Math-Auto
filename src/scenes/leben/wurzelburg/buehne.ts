/**
 * WL – Bühne für bewegte Szenen: Eine Szene entsteht erst, wenn ihr Rahmen zum ersten Mal ins Bild kommt (kürzere
 * Ladezeit, weniger Grafikspeicher), und wird nur bewegt und gezeichnet, solange er sichtbar ist.
 */
import type Phaser from 'phaser';
import type { Rect } from '../../../world/types';
import { canvasTextur } from '../../canvasTextur';
import type { Ctx } from '../../chunks/kulissen/pinsel';
import type { KindFactory } from '../reaktionenView';

export const S = 2;
/** Zeichentiefen: auf dem Boden, auf Sockeln, über Figuren und Fahrzeugen, in der Luft. */
export const TIEFE = { boden: 1.2, sockel: 2, figur: 4, hoch: 11, luft: 12.5 } as const;

export type Teil = Phaser.GameObjects.Image | Phaser.GameObjects.Graphics;

export class Bau {
  readonly teile: Teil[] = [];
  constructor(readonly scene: Phaser.Scene, readonly kind: KindFactory | null) {}

  /** Bild mit dem Bezugspunkt in der Mitte; gleiche Schlüssel teilen sich eine Textur. */
  bild(key: string, w: number, h: number, tiefe: number, male: (c: Ctx) => void): Phaser.GameObjects.Image {
    const k = `gma-wl-${key}`;
    if (!this.scene.textures.exists(k)) {
      canvasTextur(this.scene, k, Math.ceil(w * S), Math.ceil(h * S), (c) => {
        c.scale(S, S);
        c.translate(w / 2, h / 2);
        male(c);
      });
    }
    const img = this.scene.add.image(0, 0, k).setScale(1 / S).setDepth(tiefe);
    this.teile.push(img);
    return img;
  }

  grafik(tiefe: number): Phaser.GameObjects.Graphics {
    const g = this.scene.add.graphics().setDepth(tiefe);
    this.teile.push(g);
    return g;
  }

  figur(look: number, x: number, y: number, tiefe: number = TIEFE.figur): Teil | null {
    const f = this.kind?.(look);
    if (!f) return null;
    f.setPosition(x, y).setDepth(tiefe);
    this.teile.push(f);
    return f;
  }
}

export type Bewegung = (zeit: number) => void;
export interface Szene {
  readonly rahmen: Rect;
  readonly baue: (b: Bau) => Bewegung;
}

const RAND = 24;

export class Buehne {
  private readonly stand: { szene: Szene; teile: Teil[] | null; bewege: Bewegung; da: boolean }[];

  constructor(private readonly scene: Phaser.Scene, szenen: readonly Szene[], private readonly kind: KindFactory | null) {
    this.stand = szenen.map((szene) => ({ szene, teile: null, bewege: () => undefined, da: false }));
  }

  update(zeit: number, sicht: Rect): void {
    for (const s of this.stand) {
      const r = s.szene.rahmen;
      const da = r.x < sicht.x + sicht.w + RAND && r.x + r.w > sicht.x - RAND && r.y < sicht.y + sicht.h + RAND && r.y + r.h > sicht.y - RAND;
      if (da && !s.teile) {
        const b = new Bau(this.scene, this.kind);
        s.bewege = s.szene.baue(b);
        s.teile = b.teile;
        s.da = true;
      }
      if (da !== s.da) for (const t of s.teile!) t.setVisible(da);
      s.da = da;
      if (da) s.bewege(zeit);
    }
  }
}
