import type Phaser from 'phaser';
import type { Rect } from '../../../world/types';
import type { KindFactory } from '../reaktionenView';
import { ALTSTADT } from './altstadt';
import { Buehne } from './buehne';
import { KIRMES } from './kirmes';

/** WL – Alle bewegten Szenen Wurzelburgs, nach Stadtabschnitten geordnet. */
export class WurzelburgView {
  private readonly buehne: Buehne;
  private readonly ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(scene: Phaser.Scene, kind: KindFactory | null) {
    this.buehne = new Buehne(scene, [...KIRMES, ...ALTSTADT], kind);
  }

  update(steps: number, sicht: Rect): void {
    const zeit = this.ruhig ? 600 : steps;
    this.buehne.update(zeit, sicht);
  }
}
