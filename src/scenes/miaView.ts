import Phaser from 'phaser';
import type { Mia } from '../tutorial/mia';
import { passantBild } from './pixelArt/passanten';

// TU-2: Darstellung von Mia. Beim Winken hüpft sie leicht und hebt den Arm; Animation nur aus den Simulationsschritten.

const JACKE = 0x3bbfd6;
const HAUT = 0xebc09b;
const KONTUR = 0x2e2c36;

export class MiaView {
  private readonly arm: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, private readonly mia: Mia, private readonly figur: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics) {
    this.arm = scene.add.graphics().setDepth(4.1);
  }

  update(steps: number): void {
    const m = this.mia;
    const winkt = m.winkt && !m.moving;
    const hub = winkt ? Math.abs(Math.sin(steps / 9)) * 2.5 : 0;
    const x = Math.round(m.x);
    const y = Math.round((m.y - hub) * 4) / 4;
    this.figur.setPosition(x, y);
    // Beim Winken Blick nach vorn, damit der gehobene Arm zur Figur passt.
    if (this.figur instanceof Phaser.GameObjects.Image) this.figur.setFrame(passantBild(winkt ? Math.PI / 2 : m.facing, m.moving, m.walked, steps));
    const g = this.arm.clear();
    if (!winkt) return;
    const schwung = Math.sin(steps / 6) * 2.5;
    const hand = { x: x + 9 + schwung, y: y - 9 };
    g.lineStyle(4, KONTUR, 1).lineBetween(x + 5, y, hand.x, hand.y);
    g.lineStyle(2.4, JACKE, 1).lineBetween(x + 5, y, hand.x, hand.y);
    g.fillStyle(KONTUR, 1).fillCircle(hand.x, hand.y, 2.2);
    g.fillStyle(HAUT, 1).fillCircle(hand.x, hand.y, 1.6);
  }
}
