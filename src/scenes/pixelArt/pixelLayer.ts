import Phaser from 'phaser';
import { idlePose } from '../../characters/figure';
import { BRUNNEN, PIXEL_LEHRKRAEFTE, SPRITE_ATLAS, SPRITE_ATLAS_KEY, WELT, WELT_KEY } from './assets';
import { brunnenBild, fahrzeugBild, fahrzeugLack, spielerBild } from './frames';
import type { ChunkOverlay } from '../chunks/chunkPainter';

/** Tiefen wie die bisherigen Grafiken: Brunnen knapp über den Chunks, Lehrkraft 4, Fahrzeug 5, Spielfigur 10. */
export const BRUNNEN_DEPTH = 1;

/** Lädt Atlas und Weltschicht (nur Vertikalschnitt-Karte). */
export function preloadPixelArt(scene: Phaser.Scene): void {
  scene.load.atlas(SPRITE_ATLAS_KEY, SPRITE_ATLAS.url, SPRITE_ATLAS.json);
  scene.load.image(WELT_KEY, WELT.url);
}

/** True, wenn beide Texturen geladen sind; setzt pixelgenaue Filterung (NEAREST). Sonst bleibt die Vektorgrafik. */
export function pixelArtReady(scene: Phaser.Scene): boolean {
  const ok = scene.textures.exists(SPRITE_ATLAS_KEY) && scene.textures.exists(WELT_KEY);
  if (ok) for (const k of [SPRITE_ATLAS_KEY, WELT_KEY]) scene.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);
  return ok;
}

export function weltOverlay(scene: Phaser.Scene): ChunkOverlay {
  const image = scene.textures.get(WELT_KEY).getSourceImage() as CanvasImageSource;
  // Die Weltschicht enthält alle Poller des Bereichs als Pixel-Art (Kartenmodell der Serienerzeugung); ihre
  // Vektorfassung (Ebene `post`) wird dort nicht mehr gezeichnet (GRAFIK-05.2).
  return { image, ...WELT.region, ersetzt: ['post'] };
}

export const hasPixelTeacher = (id: string): boolean => id in PIXEL_LEHRKRAEFTE;

/**
 * Lehrkraft als Pixel-Art-Sprite (F-02, F-03). Posenindex wie die Vektorfigur aus `idlePose` (nur Simulationsschritte);
 * das Ruhebild ist Index mod 4. Kein Zeitgeber, kein Zufall.
 */
export class PixelTeacherFigure {
  readonly gfx: Phaser.GameObjects.Image;
  poseIndex = -1;
  private readonly prefix: string;

  constructor(scene: Phaser.Scene, readonly id: string, x: number, y: number, depth: number) {
    this.prefix = PIXEL_LEHRKRAEFTE[id]!;
    this.gfx = scene.add.image(x, y, SPRITE_ATLAS_KEY, `${this.prefix}0`).setDepth(depth);
    this.update(0);
  }

  update(steps: number): void {
    const pose = idlePose(this.id, steps);
    if (pose.index === this.poseIndex) return;
    this.poseIndex = pose.index;
    this.gfx.setFrame(`${this.prefix}${pose.index % 4}`);
  }
}

export const createPixelVehicle = (scene: Phaser.Scene, index: number, heading: number): Phaser.GameObjects.Image =>
  scene.add.image(0, 0, SPRITE_ATLAS_KEY, fahrzeugBild(heading, fahrzeugLack(index))).setDepth(5);

export const createPixelPlayer = (scene: Phaser.Scene, facing: number): Phaser.GameObjects.Image =>
  scene.add.image(0, 0, SPRITE_ATLAS_KEY, spielerBild(facing, false, 0)).setDepth(10);

export const createBrunnen = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  scene.add.image(BRUNNEN.x, BRUNNEN.y, SPRITE_ATLAS_KEY, brunnenBild(0)).setOrigin(0, 0).setDepth(BRUNNEN_DEPTH);
