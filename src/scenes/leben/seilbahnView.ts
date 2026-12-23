/** Darstellung der Standseilbahn (W3-6): zwei offene Wagen, Zugseil mit Umlenkrolle und Bahnsteigkanten. Nur Palette v2. */
import Phaser from 'phaser';
import { nurImAusschnitt, umkreis } from '../sichtpruefung';
import { WAGEN_BREITE, WAGEN_LANG, type SeilbahnSim } from '../../leben/seilbahn';

const TIEFE = 3;
const FARBEN = [0xdc3132, 0x3a70c2] as const;

export class SeilbahnView {
  private readonly seil: Phaser.GameObjects.Graphics;
  private readonly wagen: Phaser.GameObjects.Graphics[];

  constructor(scene: Phaser.Scene, private readonly bahn: SeilbahnSim) {
    this.bahnsteige(scene);
    this.seil = nurImAusschnitt(scene.add.graphics().setDepth(TIEFE), bahn.trasse);
    this.wagen = FARBEN.map((farbe) => {
      const g = scene.add.graphics().setDepth(TIEFE + 0.1);
      const [w, l] = [WAGEN_BREITE, WAGEN_LANG];
      g.fillStyle(0x16141b, 0.25).fillRoundedRect(-w / 2 + 2, -l / 2 + 3, w, l, 4);
      g.fillStyle(0x16141b, 1).fillRoundedRect(-w / 2, -l / 2, w, l, 4);
      g.fillStyle(farbe, 1).fillRoundedRect(-w / 2 + 1, -l / 2 + 1, w - 2, l - 2, 3);
      // Gestufter Boden mit Sitzbänken: Der Wagen steht am Hang.
      for (let i = 0; i < 3; i++) {
        const y = -l / 2 + 4 + i * 11;
        g.fillStyle(0xd4ae6e, 1).fillRect(-w / 2 + 3, y, w - 6, 9);
        g.fillStyle(0x7a5434, 1).fillRect(-w / 2 + 3, y, w - 6, 3);
      }
      g.fillStyle(0xfbf3de, 1).fillRect(-w / 2 + 3, -l / 2 + 1.5, w - 6, 1.5).fillRect(-w / 2 + 3, l / 2 - 3, w - 6, 1.5);
      return nurImAusschnitt(g, umkreis(WAGEN_LANG));
    });
    this.update();
  }

  private bahnsteige(scene: Phaser.Scene): void {
    const g = nurImAusschnitt(scene.add.graphics().setDepth(1), this.bahn.trasse);
    const { x } = this.bahn.trasse;
    for (const s of ['tal', 'berg'] as const) {
      const b = this.bahn.bahnsteig(s);
      g.fillStyle(0xf8b425, 1).fillRect(x - 5, b.y - WAGEN_LANG / 2, 3, WAGEN_LANG);
      // Pfeil zum Einstieg
      g.fillStyle(0xfbf3de, 0.9).fillTriangle(x - 8, b.y, x - 15, b.y - 5, x - 15, b.y + 5).fillRect(x - 24, b.y - 1.5, 9, 3);
    }
  }

  update(): void {
    const pos = this.bahn.wagen();
    const { y } = this.bahn.trasse;
    this.seil.clear().lineStyle(1.2, 0x2e2c36, 1);
    pos.forEach((p, i) => {
      this.wagen[i]!.setPosition(p.x, Math.round(p.y * 4) / 4);
      this.seil.lineBetween(p.x, y + 4, p.x, p.y - WAGEN_LANG / 2);
    });
    const m = (pos[0].x + pos[1].x) / 2;
    this.seil.strokeCircle(m, y + 5, (pos[1].x - pos[0].x) / 2);
  }
}
