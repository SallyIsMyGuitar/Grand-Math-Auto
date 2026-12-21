/**
 * FZ-1 – Fahrzeugtexturen des glatten Stils (Canvas, vierfache Auflösung, lineare Filterung) und Fahrzeugdarstellung aus
 * Karosseriebild und Bodenschatten. Die Karosserie dreht sich stufenlos mit der Fahrtrichtung; der Schatten dreht mit,
 * bleibt aber nach Südosten versetzt.
 */
import Phaser from 'phaser';
import {
  FAHRZEUG_AUFLOESUNG, GLATT_FAHRZEUGE, KLEINWAGEN_LACKE, KLEINWAGEN_LACK_NAMEN, SCHATTEN_VERSATZ, glattLackIndex, rahmenGroesse,
  zeichneFahrzeug, zeichneSchatten, type GlattFahrzeugArt, type Zeichenflaeche,
} from './fahrzeugGlatt';

const S = FAHRZEUG_AUFLOESUNG;
const FAHRZEUG_TIEFE = 5;
const SCHATTEN_TIEFE = 4.9;

/** Texturname eines Fahrzeugbilds; Kleinwagen je Lack. */
export const glattFahrzeugBild = (art: GlattFahrzeugArt, lack = 0): string =>
  art === 'kleinwagen' ? `gma-gl-fz-kleinwagen-${KLEINWAGEN_LACK_NAMEN[glattLackIndex(lack)]}` : `gma-gl-fz-${art}`;
const schattenBild = (art: GlattFahrzeugArt): string => `gma-gl-fz-schatten-${art}`;

function textur(scene: Phaser.Scene, key: string, art: GlattFahrzeugArt, malen: (c: Zeichenflaeche) => void): void {
  if (scene.textures.exists(key)) return;
  const { w, h } = rahmenGroesse(art);
  const tex = scene.textures.createCanvas(key, w * S, h * S);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.save();
  ctx.scale(S, S);
  malen(ctx as unknown as Zeichenflaeche);
  ctx.restore();
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
}

/** Alle Fahrzeugtexturen (6 Kleinwagenlacke, Lieferwagen, Bus, Traktor, Fahrrad mit und ohne Fahrer, Schatten). */
export function ensureGlattFahrzeuge(scene: Phaser.Scene): void {
  KLEINWAGEN_LACKE.forEach((lack, i) => textur(scene, glattFahrzeugBild('kleinwagen', i), 'kleinwagen', (c) => zeichneFahrzeug(c, 'kleinwagen', lack)));
  for (const art of Object.keys(GLATT_FAHRZEUGE) as GlattFahrzeugArt[]) {
    if (art !== 'kleinwagen') textur(scene, glattFahrzeugBild(art), art, (c) => zeichneFahrzeug(c, art));
    textur(scene, schattenBild(art), art, (c) => zeichneSchatten(c, art));
  }
}

/** Ein Fahrzeug im glatten Stil: Karosserie und Schatten als zwei Bilder, Bildwahl nach Art (Fahrrad mit/ohne Fahrer). */
export class GlattFahrzeug {
  readonly body: Phaser.GameObjects.Image;
  readonly schatten: Phaser.GameObjects.Image;
  private art: GlattFahrzeugArt;

  constructor(scene: Phaser.Scene, art: GlattFahrzeugArt, private readonly lack: number, depth = FAHRZEUG_TIEFE) {
    ensureGlattFahrzeuge(scene);
    this.art = art;
    this.schatten = scene.add.image(0, 0, schattenBild(art)).setScale(1 / S).setDepth(depth === FAHRZEUG_TIEFE ? SCHATTEN_TIEFE : depth - 0.1);
    this.body = scene.add.image(0, 0, glattFahrzeugBild(art, lack)).setScale(1 / S).setDepth(depth);
  }

  /** Position (Fahrzeugmitte), Fahrtrichtung (heading 0 = Osten) und ggf. Bildwechsel (Fahrrad mit oder ohne Fahrer). */
  update(x: number, y: number, heading: number, art: GlattFahrzeugArt = this.art): void {
    if (art !== this.art) {
      this.art = art;
      this.body.setTexture(glattFahrzeugBild(art, this.lack));
      this.schatten.setTexture(schattenBild(art));
    }
    this.body.setPosition(x, y).setRotation(heading);
    this.schatten.setPosition(x + SCHATTEN_VERSATZ.x, y + SCHATTEN_VERSATZ.y).setRotation(heading);
  }

  setVisible(v: boolean): this {
    this.body.setVisible(v);
    this.schatten.setVisible(v);
    return this;
  }

  destroy(): void {
    this.body.destroy();
    this.schatten.destroy();
  }
}
