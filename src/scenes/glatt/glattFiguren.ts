/**
 * OV-2 – Erzeugt die Figurentexturen des glatten Stils einmal je Szene (Canvas, vierfache Auflösung, lineare Filterung)
 * und legt Spielfigur, Fußgänger, Fußballer und Lehrkräfte als Bilder an. Bildnamen wie bei den Pixel-Sprites, damit
 * `spielerBild`/`passantBild` unverändert gelten (Atlaspräfix entfällt).
 */
import Phaser from 'phaser';
import { idlePose } from '../../characters/figure';
import { passantVariante } from '../pixelArt/passanten';
import { ALLE_PASSANTEN, LEHRKRAFT_AUSSEHEN, SPIELER, fussballAussehen, passantAussehen } from './figurAussehen';
export { glattSpielerBild } from './figurGlatt';
import { FIGUR_AUFLOESUNG, FIGUR_H, FIGUR_W, bildListe, lehrkraftBilder, zeichneFigur, type FigurAussehen, type Pose, type Zeichenflaeche } from './figurGlatt';

const S = FIGUR_AUFLOESUNG;
export const GLATT_SPIELER = 'gma-gl-spieler';
export const glattPassant = (look: number): string => `gma-gl-passant-${passantVariante(look)}`;
export const glattFussball = (team: 0 | 1, slot: number): string => `gma-gl-fussball-${team}-${slot}`;
export const glattLehrkraft = (id: string): string => `gma-gl-lk-${id}`;

function textur(scene: Phaser.Scene, key: string, a: FigurAussehen, bilder: readonly { name: string; pose: Pose }[]): void {
  if (scene.textures.exists(key)) return;
  const w = FIGUR_W * S;
  const h = FIGUR_H * S;
  const tex = scene.textures.createCanvas(key, w * bilder.length, h);
  if (!tex) return;
  const ctx = tex.getContext();
  bilder.forEach((b, i) => {
    ctx.save();
    ctx.translate(i * w, 0);
    ctx.scale(S, S);
    zeichneFigur(ctx as unknown as Zeichenflaeche, a, b.pose);
    ctx.restore();
    tex.add(b.name, 0, i * w, 0, w, h);
  });
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
}

/** Alle Figurentexturen des glatten Stils (Spielfigur, 16 Fußgänger, 10 Fußballer, 8 Lehrkräfte). */
export function ensureGlattFiguren(scene: Phaser.Scene): void {
  const bilder = bildListe();
  textur(scene, GLATT_SPIELER, SPIELER, bilder);
  for (const v of ALLE_PASSANTEN) textur(scene, glattPassant(v), passantAussehen(v), bilder);
  for (const team of [0, 1] as const) for (let slot = 0; slot < 5; slot++) textur(scene, glattFussball(team, slot), fussballAussehen(team, slot), bilder);
  for (const [id, a] of Object.entries(LEHRKRAFT_AUSSEHEN)) textur(scene, glattLehrkraft(id), a, lehrkraftBilder());
}

const skaliert = (img: Phaser.GameObjects.Image): Phaser.GameObjects.Image => img.setScale(1 / S);

export const createGlattPlayer = (scene: Phaser.Scene): Phaser.GameObjects.Image => skaliert(scene.add.image(0, 0, GLATT_SPIELER, 'idle-s-0').setDepth(10));
export const createGlattPassant = (scene: Phaser.Scene, look: number): Phaser.GameObjects.Image => skaliert(scene.add.image(0, 0, glattPassant(look), 'idle-s-0').setDepth(4));
export const createGlattFussballer = (scene: Phaser.Scene, team: 0 | 1, slot: number): Phaser.GameObjects.Image =>
  skaliert(scene.add.image(0, 0, glattFussball(team, slot), 'idle-s-0').setDepth(4));

export const hasGlattTeacher = (id: string): boolean => id in LEHRKRAFT_AUSSEHEN;

/** Lehrkraft im glatten Stil; Ruhebild aus `idlePose` wie die Pixel-Figur. */
export class GlattTeacherFigure {
  readonly gfx: Phaser.GameObjects.Image;
  poseIndex = -1;
  constructor(scene: Phaser.Scene, readonly id: string, x: number, y: number, depth: number) {
    this.gfx = skaliert(scene.add.image(x, y, glattLehrkraft(id), '0').setDepth(depth));
    this.update(0);
  }
  update(steps: number): void {
    const pose = idlePose(this.id, steps);
    if (pose.index === this.poseIndex) return;
    this.poseIndex = pose.index;
    this.gfx.setFrame(String(pose.index % 4));
  }
}
