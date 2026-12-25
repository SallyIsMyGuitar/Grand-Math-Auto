import Phaser from 'phaser';
import type { EigenerLauf } from '../../belohnung/spielart';
import { GespenstLauf, RennLauf, type Zuruf } from '../../belohnung/wurzelburg';
import { FANG_RADIUS } from '../../belohnung/wurzelburg/gespenst';
import { TURBO_RADIUS } from '../../belohnung/wurzelburg/rennen';
import type { VehicleKind } from '../../entities/vehicle';
import { canvasTextur } from '../canvasTextur';
import { FAHRZEUG_AUFLOESUNG, rahmenGroesse, SCHATTEN_VERSATZ, zeichneFahrzeug, zeichneSchatten, type FahrerAussehen, type Zeichenflaeche } from '../glatt/fahrzeugGlatt';
import { maleGespenst } from '../leben/wurzelburg/kirmes';
import { BODEN_DEPTH, DUNKEL, HELL, ORANGE, type LaufAnsicht, type LaufAnsichten } from './ansicht';

/** Darstellung der Belohnungsspiele in Wurzelburg (WR-1, WR-2): Gegner, Turbofelder, Kontrollpunkte, Gespenst und Zurufe. */

const S = FAHRZEUG_AUFLOESUNG;
/** Knapp unter dem Fahrzeug der Spielfigur (5) bzw. über Figuren und Dächern. */
const GEGNER_DEPTH = 4.95;
const SCHILD_DEPTH = 30;
const GEIST_DEPTH = 20;
const TURBO = 0x3bbfd6;
/** Dauer eines Zurufs in Simulationsschritten. */
const ZURUF_SCHRITTE = 55;

/** Farbe des Namens und Kleidung je Gegner; kräftig und untereinander verschieden. */
const GEGNER: readonly { readonly farbe: string; readonly fahrer: FahrerAussehen }[] = [
  { farbe: '#d9b8f5', fahrer: { jacke: ['#46454c', '#8e5cc4', '#e77fa6'], haare: ['#a87c4e', '#d4ae6e', '#f0e1c7'], muetze: false } },
  { farbe: '#8ff0b0', fahrer: { jacke: ['#2a5a28', '#3fbf6f', '#bccb3a'], haare: ['#16141b', '#2e2c36', '#46454c'], muetze: false } },
  { farbe: '#f8b425', fahrer: { jacke: ['#be4329', '#f8b425', '#fbf3de'], haare: ['#5e5e68', '#a69e99', '#c9c1ba'], muetze: false } },
];

const schrift = (px: number, farbe = '#ffffff'): Phaser.Types.GameObjects.Text.TextStyle => ({
  fontFamily: 'system-ui, sans-serif', fontSize: `${px}px`, fontStyle: 'bold', color: farbe, stroke: '#23272b', strokeThickness: Math.max(3, px / 7), resolution: 2,
});

function gegnerTexturen(scene: Phaser.Scene, art: VehicleKind, nr: number): { wagen: string; schatten: string } {
  const { w, h } = rahmenGroesse(art);
  const { fahrer } = GEGNER[nr]!;
  const wagen = `gma-rennen-${art}-${nr}`;
  const schatten = `gma-rennen-schatten-${art}`;
  if (!scene.textures.exists(wagen)) {
    canvasTextur(scene, wagen, w * S, h * S, (c) => {
      c.scale(S, S);
      zeichneFahrzeug(c as unknown as Zeichenflaeche, art, undefined, fahrer);
    });
  }
  if (!scene.textures.exists(schatten)) {
    canvasTextur(scene, schatten, w * S, h * S, (c) => {
      c.scale(S, S);
      zeichneSchatten(c as unknown as Zeichenflaeche, art);
    });
  }
  return { wagen, schatten };
}

/** Kurzer Text über dem Fahrzeug, der aufsteigt und verblasst. */
class ZurufAnzeige {
  private readonly text: Phaser.GameObjects.Text;
  private nr = 0;
  private seit = 0;
  constructor(scene: Phaser.Scene) {
    this.text = scene.add.text(0, 0, '', schrift(20)).setOrigin(0.5, 1).setDepth(SCHILD_DEPTH + 1).setVisible(false);
  }
  update(steps: number, ruf: Zuruf | null, x: number, y: number): void {
    if (ruf && ruf.nr !== this.nr) {
      this.nr = ruf.nr;
      this.seit = steps;
      this.text.setText(ruf.text).setFontSize(ruf.gross ? 44 : 20).setVisible(true);
    }
    const t = (steps - this.seit) / ZURUF_SCHRITTE;
    if (t >= 1) this.text.setVisible(false);
    else if (this.text.visible) this.text.setPosition(x, y - 30 - 18 * t).setAlpha(t < 0.6 ? 1 : (1 - t) / 0.4);
  }
  destroy(): void {
    this.text.destroy();
  }
}

/** Mitte der Kamera; sie folgt dem Fahrzeug der Spielfigur. */
const mitte = (scene: Phaser.Scene): { x: number; y: number } => scene.cameras.main.midPoint;

function rennAnsicht(scene: Phaser.Scene, l: EigenerLauf): LaufAnsicht {
  const lauf = l as RennLauf;
  const r = lauf.rennen;
  const boden = scene.add.graphics().setDepth(BODEN_DEPTH);
  const ringe = scene.add.graphics().setDepth(BODEN_DEPTH + 0.1);
  const zuruf = new ZurufAnzeige(scene);
  const gegner = r.gegner.map((g, i) => {
    const t = gegnerTexturen(scene, r.strecke.fahrzeug, i);
    return {
      schatten: scene.add.image(0, 0, t.schatten).setScale(1 / S).setDepth(GEGNER_DEPTH - 0.1),
      // Leicht getönt, damit das eigene Fahrzeug derselben Art erkennbar bleibt.
      wagen: scene.add.image(0, 0, t.wagen).setScale(1 / S).setDepth(GEGNER_DEPTH).setTint(Phaser.Display.Color.HexStringToColor(GEGNER[i]!.farbe).color),
      schild: scene.add.text(0, 0, g.name, schrift(11, GEGNER[i]!.farbe)).setOrigin(0.5, 1).setDepth(SCHILD_DEPTH),
    };
  });
  let turboTakt = -1;
  let ringSchluessel = '';

  const zeichneTurbos = (takt: number): void => {
    boden.clear();
    for (const t of r.turboFelder) {
      const c = Math.cos(t.heading);
      const s = Math.sin(t.heading);
      const p = (vor: number, quer: number): Phaser.Math.Vector2 => new Phaser.Math.Vector2(t.x + c * vor - s * quer, t.y + s * vor + c * quer);
      const [l0, b0] = [TURBO_RADIUS + 6, TURBO_RADIUS - 5];
      boden.fillStyle(DUNKEL, 0.55).fillPoints([p(-l0, -b0), p(l0, -b0), p(l0, b0), p(-l0, b0)], true);
      for (let i = 0; i < 3; i++) {
        const x = -l0 + 4 + i * 15;
        boden.fillStyle(TURBO, i === takt ? 1 : 0.5).fillPoints([p(x, -b0 + 3), p(x + 6, -b0 + 3), p(x + 14, 0), p(x + 6, b0 - 3), p(x, b0 - 3), p(x + 8, 0)], true);
      }
    }
  };

  const zeichneRinge = (puls: number): void => {
    ringe.clear();
    const z = r.ziel;
    const d = r.danach;
    if (d) ringe.lineStyle(3, ORANGE, 0.35).strokeCircle(d.x, d.y, d.r);
    if (!z) return;
    ringe.lineStyle(6, DUNKEL, 0.5).strokeCircle(z.x, z.y + 2, z.r);
    ringe.lineStyle(5, r.letzter ? HELL : ORANGE, 1).strokeCircle(z.x, z.y, z.r - puls / 2);
    if (!r.letzter) return;
    // Ziellinie quer zur Fahrbahn
    const h = r.startPose.heading;
    const [qx, qy] = [Math.round(Math.abs(Math.sin(h))), Math.round(Math.abs(Math.cos(h)))];
    for (let i = -4; i < 4; i++) {
      for (let j = 0; j < 2; j++) ringe.fillStyle((i + j) % 2 ? DUNKEL : HELL, 1).fillRect(z.x + qx * i * 8 + qy * (j * 8 - 8), z.y + qy * i * 8 + qx * (j * 8 - 8), 8, 8);
    }
  };

  return {
    update: (steps) => {
      const takt = Math.floor(steps / 8) % 3;
      if (takt !== turboTakt) zeichneTurbos((turboTakt = takt));
      const puls = Math.floor(steps / 6) % 8;
      const key = `${r.geschafft}|${puls}`;
      if (key !== ringSchluessel) {
        ringSchluessel = key;
        zeichneRinge(puls);
      }
      r.gegner.forEach((g, i) => {
        const p = r.weg.bei(g.s, g.seite);
        const e = gegner[i]!;
        e.wagen.setPosition(p.x, p.y).setRotation(p.heading);
        e.schatten.setPosition(p.x + SCHATTEN_VERSATZ.x, p.y + SCHATTEN_VERSATZ.y).setRotation(p.heading);
        e.schild.setPosition(p.x, p.y - 20);
      });
      const m = mitte(scene);
      zuruf.update(steps, lauf.zuruf, m.x, m.y);
    },
    destroy: () => {
      boden.destroy();
      ringe.destroy();
      zuruf.destroy();
      for (const e of gegner) for (const o of [e.schatten, e.wagen, e.schild]) o.destroy();
    },
  };
}

function gespenstAnsicht(scene: Phaser.Scene, l: EigenerLauf): LaufAnsicht {
  const lauf = l as GespenstLauf;
  const j = lauf.jagd;
  const key = 'gma-gespenst-schauder';
  if (!scene.textures.exists(key)) {
    canvasTextur(scene, key, 40 * S, 48 * S, (c) => {
      c.scale(S, S);
      c.translate(20, 24);
      maleGespenst(c);
    });
  }
  const kreis = scene.add.graphics().setDepth(BODEN_DEPTH);
  const balken = scene.add.graphics().setDepth(SCHILD_DEPTH);
  const geist = scene.add.image(j.x, j.y, key).setScale(1.25 / S).setDepth(GEIST_DEPTH);
  const zuruf = new ZurufAnzeige(scene);
  return {
    update: (steps) => {
      const hoehe = Math.sin(steps / 12) * 4;
      const { x, y } = j;
      kreis.clear();
      kreis.fillStyle(j.nah ? 0x3fbf6f : HELL, j.nah ? 0.22 : 0.12).fillCircle(x, y, FANG_RADIUS);
      kreis.lineStyle(3, j.nah ? 0x3fbf6f : HELL, 0.8).strokeCircle(x, y, FANG_RADIUS);
      kreis.fillStyle(DUNKEL, 0.3).fillEllipse(x, y + 22, 28, 9);
      geist.setPosition(x, y - 6 + hoehe).setFlipX(Math.cos(j.heading) < -0.5).setAngle(Math.cos(j.heading) * 8).setAlpha(j.spurtet ? 0.6 : 0.95);
      balken.clear();
      balken.fillStyle(DUNKEL, 0.85).fillRoundedRect(x - 27, y - 50, 54, 10, 4);
      if (j.fang > 0.02) balken.fillStyle(0x3fbf6f, 1).fillRoundedRect(x - 25, y - 48, 50 * j.fang, 6, Math.min(3, 25 * j.fang));
      const m = mitte(scene);
      zuruf.update(steps, lauf.zuruf, m.x, m.y);
    },
    destroy: () => {
      kreis.destroy();
      balken.destroy();
      geist.destroy();
      zuruf.destroy();
    },
  };
}

export const WURZELBURG_ANSICHTEN: LaufAnsichten = {
  'wb-rennen-ring': rennAnsicht,
  'wb-rennen-see': rennAnsicht,
  'wb-rennen-burg': rennAnsicht,
  'wb-gespenst': gespenstAnsicht,
};
