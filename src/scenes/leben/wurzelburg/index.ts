import type Phaser from 'phaser';
import type { Rect } from '../../../world/types';
import type { KindFactory } from '../reaktionenView';
import type { WorldSpecV2 } from '../../../world/spec/types';
import { ALTSTADT } from './altstadt';
import { BRUCH } from './bruch';
import { Buehne } from './buehne';
import { KIRMES } from './kirmes';
import { NEUSTADT, trampoline } from './neustadt';
import { Schornsteine } from './schornsteine';
import { SEE } from './see';
import { WALD } from './wald';

/** WL – Alle bewegten Szenen Wurzelburgs, nach Stadtabschnitten geordnet. */
export class WurzelburgView {
  private readonly buehne: Buehne;
  private readonly rauch: Schornsteine;
  private readonly ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(scene: Phaser.Scene, spec: WorldSpecV2, kind: KindFactory | null) {
    this.buehne = new Buehne(scene, [...KIRMES, ...ALTSTADT, ...WALD, ...BRUCH, ...SEE, ...NEUSTADT, ...trampoline(spec)], kind);
    this.rauch = new Schornsteine(scene, spec);
  }

  update(steps: number, sicht: Rect): void {
    const zeit = this.ruhig ? 600 : steps;
    this.buehne.update(zeit, sicht);
    this.rauch.update(zeit, sicht);
  }
}
