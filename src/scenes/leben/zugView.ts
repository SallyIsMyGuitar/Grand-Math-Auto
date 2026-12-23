/**
 * BE-2 – Darstellung des Regionalzugs (Draufsicht, programmgesteuerte Canvas-Bilder in vierfacher Auflösung) und der
 * Warnlichter am Bahnübergang. Der Zug ist auf die sichtbaren Gleise beschnitten: Im Norden und Süden fährt er in den Wald.
 */
import Phaser from 'phaser';
import { nurImAusschnitt } from '../sichtpruefung';
import type { ZugSim } from '../../leben';
import { LOK_LAENGE, WAGEN_LAENGE } from '../../leben/zug';

const S = 4;
const BREITE = 24;
const ZUG_TIEFE = 3;
const LICHT_TIEFE = 3.5;
const LOK = 'gma-zug-lok';
const WAGEN = 'gma-zug-wagen';

function rund(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string): void {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}

/** Fahrzeug nach Norden ausgerichtet (Spitze oben). */
function zeichne(c: CanvasRenderingContext2D, laenge: number, lok: boolean): void {
  // Schatten, Wagenkasten mit Seitenstreifen, Dach mit Lüftern; Lok mit Frontscheibe und Spitzenlicht.
  rund(c, 1.5, 2, BREITE - 1, laenge - 2, 5, 'rgba(20,25,20,0.28)');
  rund(c, 1, 0.5, BREITE - 2, laenge - 1, lok ? 8 : 4, '#2f6b45');
  rund(c, 3, 2, BREITE - 6, laenge - 4, lok ? 7 : 3, '#e9e2cf');
  rund(c, 5, lok ? 14 : 4, BREITE - 10, laenge - (lok ? 18 : 8), 2, '#b9b5aa');
  const lueft = lok ? [28, 44] : [14, laenge / 2 - 4, laenge - 22];
  for (const y of lueft) rund(c, 7.5, y, BREITE - 15, 8, 1.5, '#8f8b82');
  if (lok) {
    rund(c, 5, 3, BREITE - 10, 7, 3, '#25313a');
    rund(c, 6.5, 4, 3, 2, 1, 'rgba(255,255,255,0.5)');
    c.fillStyle = '#fff6c8';
    c.beginPath();
    c.arc(BREITE / 2, 1.6, 1.3, 0, Math.PI * 2);
    c.fill();
  } else {
    // Übergänge zwischen den Wagen
    rund(c, 8, 0, BREITE - 16, 2, 1, '#4b4f52');
    rund(c, 8, laenge - 2, BREITE - 16, 2, 1, '#4b4f52');
  }
}

function textur(scene: Phaser.Scene, key: string, laenge: number, lok: boolean): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, BREITE * S, laenge * S);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.scale(S, S);
  zeichne(ctx, laenge, lok);
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
}

export class ZugView {
  private readonly teile: Phaser.GameObjects.Image[];
  private readonly licht: Phaser.GameObjects.Graphics;
  private lichtZustand = -1;

  constructor(scene: Phaser.Scene, private readonly zug: ZugSim, private readonly uebergang: { x: number; y0: number; y1: number }) {
    textur(scene, LOK, LOK_LAENGE, true);
    textur(scene, WAGEN, WAGEN_LAENGE, false);
    const { y0, y1 } = zug.sichtbar;
    const maske = scene.make.graphics({}, false).fillStyle(0xffffff).fillRect(zug.bahn.x, y0, zug.bahn.w, y1 - y0).createGeometryMask();
    this.teile = Array.from({ length: 4 }, (_, i) => scene.add.image(0, 0, i === 0 ? LOK : WAGEN).setScale(1 / S).setDepth(ZUG_TIEFE).setVisible(false).setMask(maske));
    this.licht = nurImAusschnitt(scene.add.graphics().setDepth(LICHT_TIEFE), { x: uebergang.x - 16, y: uebergang.y0 - 16, w: 32, h: uebergang.y1 - uebergang.y0 + 32 });
    this.zeichneLicht(0);
  }

  /** Andreaskreuz und zwei Lampen je Straßenseite; `an`: 0 aus, 1 linke, 2 rechte Lampe leuchtet. */
  private zeichneLicht(an: number): void {
    const g = this.licht.clear();
    const { x, y0, y1 } = this.uebergang;
    for (const y of [y0, y1]) {
      g.fillStyle(0x3b3f44, 1).fillRect(x - 1, y - 2, 2, 12);
      // Andreaskreuz
      g.lineStyle(2.5, 0xffffff, 1).lineBetween(x - 6, y - 8, x + 6, y + 2).lineBetween(x - 6, y + 2, x + 6, y - 8);
      g.lineStyle(1, 0xc0392b, 1).lineBetween(x - 6, y - 8, x + 6, y + 2).lineBetween(x - 6, y + 2, x + 6, y - 8);
      g.fillStyle(0x222428, 1).fillRoundedRect(x - 7, y + 3, 14, 6, 2);
      for (const [i, dx] of [[1, -3.5], [2, 3.5]] as const) {
        const leuchtet = an === i;
        if (leuchtet) g.fillStyle(0xff4a3a, 0.35).fillCircle(x + dx, y + 6, 5);
        g.fillStyle(leuchtet ? 0xff4a3a : 0x5a2a26, 1).fillCircle(x + dx, y + 6, 2);
      }
    }
  }

  update(steps: number): void {
    const teile = this.zug.teile();
    const z = this.zug.zug;
    this.teile.forEach((img, i) => {
      const t = teile[i];
      if (!t || !z) {
        img.setVisible(false);
        return;
      }
      img.setVisible(true).setPosition(z.x, Math.round(t.y * 4) / 4).setFlipY(z.richtung === 1);
    });
    const an = this.zug.warnung() ? (Math.floor(steps / 24) % 2) + 1 : 0;
    if (an !== this.lichtZustand) {
      this.lichtZustand = an;
      this.zeichneLicht(an);
    }
  }
}
