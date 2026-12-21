import Phaser from 'phaser';
import { idlePose } from '../../characters/figure';
import { personVon } from '../../progress/welten';
import { BRUNNEN, PIXEL_LEHRKRAEFTE, SPRITE_ATLAS, SPRITE_ATLAS_KEY, WELT, WELT_KEY } from './assets';
import { brunnenBild, fahrzeugArtBild, fahrzeugLack, spielerBild } from './frames';
import type { VehicleKind } from '../../entities/vehicle';
import { farbenTauschen, fussballFarben, fussballTextur, PASSANT_VARIANTEN, passantFarben, passantTextur, passantVariante } from './passanten';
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

export const hasPixelTeacher = (id: string): boolean => personVon(id) in PIXEL_LEHRKRAEFTE;

/**
 * Lehrkraft als Pixel-Art-Sprite (F-02, F-03). Posenindex wie die Vektorfigur aus `idlePose` (nur Simulationsschritte);
 * das Ruhebild ist Index mod 4. Kein Zeitgeber, kein Zufall.
 */
export class PixelTeacherFigure {
  readonly gfx: Phaser.GameObjects.Image;
  poseIndex = -1;
  private readonly prefix: string;

  constructor(scene: Phaser.Scene, readonly id: string, x: number, y: number, depth: number) {
    this.prefix = PIXEL_LEHRKRAEFTE[personVon(id)]!;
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

export const createPixelVehicle = (scene: Phaser.Scene, index: number, heading: number, kind: VehicleKind | 'fahrrad-leer' = 'kleinwagen'): Phaser.GameObjects.Image =>
  scene.add.image(0, 0, SPRITE_ATLAS_KEY, fahrzeugArtBild(kind, heading, fahrzeugLack(index))).setDepth(5);

export const createPixelPlayer = (scene: Phaser.Scene, facing: number): Phaser.GameObjects.Image =>
  scene.add.image(0, 0, SPRITE_ATLAS_KEY, spielerBild(facing, false, 0)).setDepth(10);

export const createBrunnen = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  scene.add.image(BRUNNEN.x, BRUNNEN.y, SPRITE_ATLAS_KEY, brunnenBild(0)).setOrigin(0, 0).setDepth(BRUNNEN_DEPTH);

/**
 * LW-3: Erzeugt einmal je Variante eine Canvas-Textur mit den umgefärbten Spielerbildern (Vorschlag L-E5). Bildnamen ohne
 * Satzpräfix (`lauf-s-0`, `idle-o-1`, …). Liefert false, wenn der Atlas fehlt (dann bleibt die Vektordarstellung).
 */
export function ensurePassantTextures(scene: Phaser.Scene): boolean {
  const list = Array.from({ length: PASSANT_VARIANTEN }, (_, v) => ({ key: passantTextur(v), map: passantFarben(v) }));
  return umgefaerbteSpielerTexturen(scene, list);
}

/** LW-5: Texturen der Fußballer (zwei Mannschaften zu je fünf, Torhüter dunkel). */
export function ensureFussballTextures(scene: Phaser.Scene): boolean {
  const list: { key: string; map: Map<string, string> }[] = [];
  for (const team of [0, 1] as const) for (let slot = 0; slot < 5; slot++) list.push({ key: fussballTextur(team, slot), map: fussballFarben(team, slot) });
  return umgefaerbteSpielerTexturen(scene, list);
}

function umgefaerbteSpielerTexturen(scene: Phaser.Scene, list: readonly { key: string; map: ReadonlyMap<string, string> }[]): boolean {
  if (!scene.textures.exists(SPRITE_ATLAS_KEY)) return false;
  const atlas = scene.textures.get(SPRITE_ATLAS_KEY);
  const names = atlas.getFrameNames().filter((n) => n.startsWith(SPIELER_PRAEFIX));
  if (names.length === 0) return false;
  const source = atlas.getSourceImage() as CanvasImageSource;
  const first = atlas.get(names[0]!);
  const w = first.cutWidth;
  const h = first.cutHeight;
  for (const { key, map } of list) {
    if (scene.textures.exists(key)) continue;
    const tex = scene.textures.createCanvas(key, w * names.length, h);
    if (!tex) return false;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    names.forEach((n, i) => {
      const f = atlas.get(n);
      ctx.drawImage(source, f.cutX, f.cutY, f.cutWidth, f.cutHeight, i * w, 0, f.cutWidth, f.cutHeight);
    });
    const img = ctx.getImageData(0, 0, w * names.length, h);
    farbenTauschen(img.data, map);
    ctx.putImageData(img, 0, 0);
    names.forEach((n, i) => tex.add(n.slice(SPIELER_PRAEFIX.length), 0, i * w, 0, w, h));
    tex.refresh();
    tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  return true;
}

const SPIELER_PRAEFIX = 'shared_fig_spieler_';

/** Fußgänger als umgefärbte Spielfigur; Tiefe 4 wie die Lehrkräfte (unter Fahrzeugen und Spielfigur). */
export const createPixelPassant = (scene: Phaser.Scene, look: number): Phaser.GameObjects.Image =>
  scene.add.image(0, 0, passantTextur(passantVariante(look)), 'idle-s-0').setDepth(4);

/** LW-5: Fußballer als Sprite in Mannschaftsfarben; Tiefe wie Fußgänger. */
export const createPixelFussballer = (scene: Phaser.Scene, team: 0 | 1, slot: number): Phaser.GameObjects.Image =>
  scene.add.image(0, 0, fussballTextur(team, slot), 'idle-s-0').setDepth(4);
