import type Phaser from 'phaser';
import type { EigenerLauf } from '../../belohnung/spielart';
import type { BelohnungsId } from '../../progress/belohnung';

// BS-2: Darstellung eigener Spielarten. Je Spiel eine Fabrik; die Ansicht entsteht beim Start eines Laufs und verschwindet mit
// ihm. Animationen hängen nur von den Simulationsschritten ab.

export interface LaufAnsicht {
  update(steps: number): void;
  destroy(): void;
}

/** `lauf` ist das Ergebnis von `neuerLauf` desselben Spiels (dort auf die eigene Klasse einengen). */
export type LaufAnsichtFabrik = (scene: Phaser.Scene, lauf: EigenerLauf) => LaufAnsicht;
export type LaufAnsichten = Readonly<Partial<Record<BelohnungsId, LaufAnsichtFabrik>>>;

export const ORANGE = 0xff8a1f;
export const DUNKEL = 0x23272b;
export const HELL = 0xffffff;
/** Unter Figuren (5–10), über dem Boden. */
export const BODEN_DEPTH = 2;

/** Einfache Ansicht aus einer Zeichenebene; neu gezeichnet wird nur, wenn sich `schluessel` ändert. */
export function zeichenAnsicht(
  scene: Phaser.Scene,
  schluessel: (steps: number) => string,
  zeichnen: (g: Phaser.GameObjects.Graphics, steps: number) => void,
  depth = BODEN_DEPTH,
): LaufAnsicht {
  const g = scene.add.graphics().setDepth(depth);
  let alt: string | null = null;
  return {
    update: (steps) => {
      const key = schluessel(steps);
      if (key === alt) return;
      alt = key;
      g.clear();
      zeichnen(g, steps);
    },
    destroy: () => g.destroy(),
  };
}
