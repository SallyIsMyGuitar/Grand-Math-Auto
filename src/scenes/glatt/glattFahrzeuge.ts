/**
 * FZ-1 – Fahrzeugtexturen des glatten Stils (Canvas, vierfache Auflösung, lineare Filterung) und Fahrzeugdarstellung aus
 * Karosseriebild und Bodenschatten. Die Karosserie dreht sich stufenlos mit der Fahrtrichtung; der Schatten dreht mit,
 * bleibt aber nach Südosten versetzt.
 */
import Phaser from 'phaser';
import { canvasTextur } from '../canvasTextur';
import { istOffen, type OffeneArt } from '../../entities/vehicle';
import { nurImAusschnitt, umkreis } from '../sichtpruefung';
import {
  FAHRZEUG_AUFLOESUNG, KLEINWAGEN_LACKE, KLEINWAGEN_LACK_NAMEN, SCHATTEN_VERSATZ, glattLackIndex, rahmenGroesse,
  STANDARD_FAHRER, zeichneFahrzeug, zeichneSchatten, type FahrerAussehen, type GlattFahrzeugArt, type Zeichenflaeche,
} from './fahrzeugGlatt';

const S = FAHRZEUG_AUFLOESUNG;
const FAHRZEUG_TIEFE = 5;
const SCHATTEN_TIEFE = 4.9;

/** Texturname eines Fahrzeugbilds; Kleinwagen je Lack. */
export const glattFahrzeugBild = (art: GlattFahrzeugArt, lack = 0): string =>
  art === 'kleinwagen' ? `gma-gl-fz-kleinwagen-${KLEINWAGEN_LACK_NAMEN[glattLackIndex(lack)]}` : `gma-gl-fz-${art}`;
const schattenBild = (art: GlattFahrzeugArt): string => `gma-gl-fz-schatten-${art}`;

/**
 * FA-1: Offenes Fahrzeug (Fahrrad, Motorroller, Cabrio, Quad) mit Spielfigur je Szene im gewählten Aussehen. Der Texturname trägt den Figurschlüssel; beim Wechsel
 * entsteht eine neue kleine Textur (unter 20 KB), die alte wird beim nächsten Bildwechsel freigegeben.
 */
const fahrerJeSzene = new WeakMap<Phaser.Scene, { schluessel: string; aussehen: FahrerAussehen }>();

export function setzeGlattFahrer(scene: Phaser.Scene, schluessel: string, aussehen: FahrerAussehen): void {
  fahrerJeSzene.set(scene, { schluessel, aussehen });
}

function mitFahrer(scene: Phaser.Scene, art: OffeneArt): string {
  const f = fahrerJeSzene.get(scene) ?? { schluessel: 'standard', aussehen: STANDARD_FAHRER };
  const key = `gma-gl-fz-fahrer-${art}-${f.schluessel}`;
  textur(scene, key, art, (c) => zeichneFahrzeug(c, art, undefined, f.aussehen));
  return key;
}

function textur(scene: Phaser.Scene, key: string, art: GlattFahrzeugArt, malen: (c: Zeichenflaeche) => void): void {
  if (scene.textures.exists(key)) return;
  const { w, h } = rahmenGroesse(art);
  canvasTextur(scene, key, w * S, h * S, (ctx) => {
    ctx.scale(S, S);
    malen(ctx as unknown as Zeichenflaeche);
  });
}

/** Texturen einer Fahrzeugart samt Schatten; entstehen erst, wenn die Art in der Welt vorkommt (FZ-2). */
function ensureGlattFahrzeug(scene: Phaser.Scene, art: GlattFahrzeugArt): void {
  textur(scene, schattenBild(art), art, (c) => zeichneSchatten(c, art));
  if (art === 'kleinwagen') KLEINWAGEN_LACKE.forEach((lack, i) => textur(scene, glattFahrzeugBild(art, i), art, (c) => zeichneFahrzeug(c, art, lack)));
  else if (!istOffen(art)) textur(scene, glattFahrzeugBild(art), art, (c) => zeichneFahrzeug(c, art));
}

/** Größter Abstand vom Mittelpunkt zum Fahrzeugrand (Bus, Traktor mit Gerät), großzügig gerundet (px). */
const REICHWEITE = 90;

/** Ein Fahrzeug im glatten Stil: Karosserie und Schatten als zwei Bilder, Bildwahl nach Art (offene Fahrzeuge mit/ohne Spielfigur). */
export class GlattFahrzeug {
  readonly body: Phaser.GameObjects.Image;
  readonly schatten: Phaser.GameObjects.Image;
  private art: GlattFahrzeugArt;

  constructor(private readonly scene: Phaser.Scene, art: GlattFahrzeugArt, private readonly lack: number, depth = FAHRZEUG_TIEFE) {
    ensureGlattFahrzeug(scene, art);
    this.art = art;
    // Gezeichnet wird nur im Ausschnitt; auf der Karte fahren und parken Dutzende Fahrzeuge.
    this.schatten = nurImAusschnitt(scene.add.image(0, 0, schattenBild(art)).setScale(1 / S).setDepth(depth === FAHRZEUG_TIEFE ? SCHATTEN_TIEFE : depth - 0.1), umkreis(REICHWEITE));
    this.body = nurImAusschnitt(scene.add.image(0, 0, this.bild(art)).setScale(1 / S).setDepth(depth), umkreis(REICHWEITE));
  }

  private bild(art: GlattFahrzeugArt): string {
    ensureGlattFahrzeug(this.scene, art);
    return istOffen(art) ? mitFahrer(this.scene, art) : glattFahrzeugBild(art, this.lack);
  }

  /** Position (Fahrzeugmitte), Fahrtrichtung (heading 0 = Osten) und ggf. Bildwechsel (offenes Fahrzeug mit oder ohne Spielfigur). */
  update(x: number, y: number, heading: number, art: GlattFahrzeugArt = this.art): void {
    const bild = art === this.art && !istOffen(art) ? null : this.bild(art);
    if (bild !== null && (art !== this.art || this.body.texture.key !== bild)) {
      const alt = this.body.texture.key;
      this.art = art;
      this.body.setTexture(bild);
      this.schatten.setTexture(schattenBild(art));
      // Bild mit Spielfigur nach dem Aussteigen oder Figurwechsel freigeben (es gibt höchstens eines).
      if (alt.startsWith('gma-gl-fz-fahrer-') && alt !== bild && this.scene.textures.exists(alt)) this.scene.textures.remove(alt);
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
