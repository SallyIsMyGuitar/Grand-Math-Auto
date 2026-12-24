/**
 * FZ-1 – Fahrzeugtexturen des glatten Stils (Canvas, vierfache Auflösung, lineare Filterung) und Fahrzeugdarstellung aus
 * Karosseriebild und Bodenschatten. Die Karosserie dreht sich stufenlos mit der Fahrtrichtung; der Schatten dreht mit,
 * bleibt aber nach Südosten versetzt.
 */
import Phaser from 'phaser';
import { canvasTextur } from '../canvasTextur';
import { nurImAusschnitt, umkreis } from '../sichtpruefung';
import {
  FAHRZEUG_AUFLOESUNG, GLATT_FAHRZEUGE, KLEINWAGEN_LACKE, KLEINWAGEN_LACK_NAMEN, SCHATTEN_VERSATZ, glattLackIndex, rahmenGroesse,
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
 * FA-1: Fahrrad mit Spielfigur je Szene im gewählten Aussehen. Der Texturname trägt den Figurschlüssel; beim Wechsel
 * entsteht eine neue kleine Textur (unter 20 KB), die alte wird beim nächsten Bildwechsel freigegeben.
 */
const fahrerJeSzene = new WeakMap<Phaser.Scene, { schluessel: string; aussehen: FahrerAussehen }>();

export function setzeGlattFahrer(scene: Phaser.Scene, schluessel: string, aussehen: FahrerAussehen): void {
  fahrerJeSzene.set(scene, { schluessel, aussehen });
}

function fahrradMitFahrer(scene: Phaser.Scene): string {
  const f = fahrerJeSzene.get(scene) ?? { schluessel: 'standard', aussehen: STANDARD_FAHRER };
  const key = `gma-gl-fz-fahrer-${f.schluessel}`;
  textur(scene, key, 'fahrrad', (c) => zeichneFahrzeug(c, 'fahrrad', undefined, f.aussehen));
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

/** Alle Fahrzeugtexturen (6 Kleinwagenlacke, Lieferwagen, Bus, Traktor, Fahrrad mit und ohne Fahrer, Schatten). */
export function ensureGlattFahrzeuge(scene: Phaser.Scene): void {
  KLEINWAGEN_LACKE.forEach((lack, i) => textur(scene, glattFahrzeugBild('kleinwagen', i), 'kleinwagen', (c) => zeichneFahrzeug(c, 'kleinwagen', lack)));
  for (const art of Object.keys(GLATT_FAHRZEUGE) as GlattFahrzeugArt[]) {
    if (art !== 'kleinwagen' && art !== 'fahrrad') textur(scene, glattFahrzeugBild(art), art, (c) => zeichneFahrzeug(c, art));
    textur(scene, schattenBild(art), art, (c) => zeichneSchatten(c, art));
  }
}

/** Größter Abstand vom Mittelpunkt zum Fahrzeugrand (Bus, Traktor mit Gerät), großzügig gerundet (px). */
const REICHWEITE = 90;

/** Ein Fahrzeug im glatten Stil: Karosserie und Schatten als zwei Bilder, Bildwahl nach Art (Fahrrad mit/ohne Fahrer). */
export class GlattFahrzeug {
  readonly body: Phaser.GameObjects.Image;
  readonly schatten: Phaser.GameObjects.Image;
  private art: GlattFahrzeugArt;

  constructor(private readonly scene: Phaser.Scene, art: GlattFahrzeugArt, private readonly lack: number, depth = FAHRZEUG_TIEFE) {
    ensureGlattFahrzeuge(scene);
    this.art = art;
    // Gezeichnet wird nur im Ausschnitt; auf der Karte fahren und parken Dutzende Fahrzeuge.
    this.schatten = nurImAusschnitt(scene.add.image(0, 0, schattenBild(art)).setScale(1 / S).setDepth(depth === FAHRZEUG_TIEFE ? SCHATTEN_TIEFE : depth - 0.1), umkreis(REICHWEITE));
    this.body = nurImAusschnitt(scene.add.image(0, 0, this.bild(art)).setScale(1 / S).setDepth(depth), umkreis(REICHWEITE));
  }

  private bild(art: GlattFahrzeugArt): string {
    return art === 'fahrrad' ? fahrradMitFahrer(this.scene) : glattFahrzeugBild(art, this.lack);
  }

  /** Position (Fahrzeugmitte), Fahrtrichtung (heading 0 = Osten) und ggf. Bildwechsel (Fahrrad mit oder ohne Fahrer). */
  update(x: number, y: number, heading: number, art: GlattFahrzeugArt = this.art): void {
    const bild = art === this.art && art !== 'fahrrad' ? null : this.bild(art);
    if (bild !== null && (art !== this.art || this.body.texture.key !== bild)) {
      const alt = this.body.texture.key;
      this.art = art;
      this.body.setTexture(bild);
      this.schatten.setTexture(schattenBild(art));
      // Veraltetes Fahrradbild einer früheren Figur freigeben (nur das Fahrrad der Spielfigur trägt einen Fahrer).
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
