/**
 * OV-2 – Erzeugt die Figurentexturen des glatten Stils einmal je Szene (Canvas, vierfache Auflösung, lineare Filterung)
 * und legt Spielfigur, Fußgänger, Fußballer und Lehrkräfte als Bilder an. Bildnamen wie bei den Pixel-Sprites, damit
 * `spielerBild`/`passantBild` unverändert gelten (Atlaspräfix entfällt).
 */
import Phaser from 'phaser';
import { canvasTextur } from '../canvasTextur';
import { idlePose } from '../../characters/figure';
import { passantVariante } from '../pixelArt/passanten';
import { personVon } from '../../progress/welten';
import { ALLE_PASSANTEN, LEHRKRAFT_AUSSEHEN, MIA_AUSSEHEN, fussballAussehen, passantAussehen, spielerAussehen } from './figurAussehen';
import { figurSchluessel, type FigurWahl } from '../../progress/figur';
import type { FahrerAussehen } from './fahrzeugGlatt';
import { hutVonOben } from './figurZubehoer';
import { setzeGlattFahrer } from './glattFahrzeuge';
export { glattSpielerBild } from './figurGlatt';
import { FIGUR_AUFLOESUNG, FIGUR_H, FIGUR_W, SPIELER_RAND, bildListe, lehrkraftBilder, zeichneFigur, type FigurAussehen, type Pose, type Zeichenflaeche } from './figurGlatt';

const S = FIGUR_AUFLOESUNG;
/** FA-1: Texturname der Spielfigur je Aussehen (genau eine Spielertextur lebt; beim Wechsel wird die alte entfernt). */
export const glattSpieler = (wahl?: FigurWahl): string => `gma-gl-spieler-${figurSchluessel(wahl)}`;
export const glattPassant = (look: number): string => `gma-gl-passant-${passantVariante(look)}`;
export const glattFussball = (team: 0 | 1, slot: number): string => `gma-gl-fussball-${team}-${slot}`;
export const glattLehrkraft = (id: string): string => `gma-gl-lk-${id}`;

function textur(scene: Phaser.Scene, key: string, a: FigurAussehen, bilder: readonly { name: string; pose: Pose }[], rand: { oben: number; seite: number } = { oben: 0, seite: 0 }): void {
  if (scene.textures.exists(key)) return;
  const w = (FIGUR_W + 2 * rand.seite) * S;
  const h = (FIGUR_H + rand.oben) * S;
  const tex = canvasTextur(scene, key, w * bilder.length, h, (ctx) =>
    bilder.forEach((b, i) => {
      ctx.save();
      ctx.translate(i * w, 0);
      ctx.scale(S, S);
      ctx.translate(rand.seite, rand.oben);
      zeichneFigur(ctx as unknown as Zeichenflaeche, a, b.pose);
      ctx.restore();
    }),
  );
  bilder.forEach((b, i) => tex?.add(b.name, 0, i * w, 0, w, h));
}

/** FA-1: Fahrer auf dem Fahrrad im Aussehen der Spielfigur (Jacke, Haare, Schirmmütze). */
export function fahrerAussehen(wahl?: FigurWahl): FahrerAussehen {
  const a = spielerAussehen(wahl);
  const z = a.zubehoer;
  const hut = z?.kopf ? hutVonOben(z.kopf, z.akzent) : undefined;
  return { jacke: a.jacke, haare: a.haare, muetze: a.frisur === 'muetze' && !hut, ...(hut ? { hut } : {}), ...(z?.ruecken ? { ruecken: z.ruecken === 'gitarre' ? '#a87c4e' : z.ruecken === 'geodreieck' ? '#c9edf0' : z.akzent[1] } : {}) };
}

/** Spielertextur (und Fahrradfahrer) für ein Aussehen anlegen; liefert den Texturnamen. */
export function ensureGlattSpieler(scene: Phaser.Scene, wahl?: FigurWahl): string {
  const key = glattSpieler(wahl);
  textur(scene, key, spielerAussehen(wahl), bildListe(), SPIELER_RAND);
  setzeGlattFahrer(scene, figurSchluessel(wahl), fahrerAussehen(wahl));
  return key;
}

/**
 * FA-1: Aussehen der Spielfigur zur Laufzeit wechseln (Menü „Figur ändern“): neue Textur anlegen, Bild umhängen, alte
 * Textur freigeben. Grafikspeicher je Spielertextur rund 1,4 MB (104 × 152 px × 24 Bilder).
 */
export function wechsleGlattSpieler(scene: Phaser.Scene, img: Phaser.GameObjects.Image, wahl?: FigurWahl): void {
  const alt = img.texture.key;
  const neu = ensureGlattSpieler(scene, wahl);
  if (alt === neu) return;
  img.setTexture(neu, img.frame.name);
  if (alt.startsWith('gma-gl-spieler-') && scene.textures.exists(alt)) scene.textures.remove(alt);
}

/** Alle Figurentexturen des glatten Stils (Spielfigur, 16 Fußgänger, 10 Fußballer). Lehrkräfte entstehen einzeln, nur für die Karte. */
export function ensureGlattFiguren(scene: Phaser.Scene, spieler?: FigurWahl): void {
  const bilder = bildListe();
  ensureGlattSpieler(scene, spieler);
  for (const v of ALLE_PASSANTEN) textur(scene, glattPassant(v), passantAussehen(v), bilder);
  for (const team of [0, 1] as const) for (let slot = 0; slot < 5; slot++) textur(scene, glattFussball(team, slot), fussballAussehen(team, slot), bilder);
}

/** KS-1: Anker der Spielfigur im höheren Rahmen: dieselbe Stelle (10, 15) der Figur wie ohne Rand. */
const SPIELER_ANKER_Y = (FIGUR_H / 2 + SPIELER_RAND.oben) / (FIGUR_H + SPIELER_RAND.oben);

const skaliert = (img: Phaser.GameObjects.Image): Phaser.GameObjects.Image => img.setScale(1 / S);

export const createGlattPlayer = (scene: Phaser.Scene, wahl?: FigurWahl): Phaser.GameObjects.Image =>
  skaliert(scene.add.image(0, 0, ensureGlattSpieler(scene, wahl), 'idle-s-0').setOrigin(0.5, SPIELER_ANKER_Y).setDepth(10));
export const createGlattPassant = (scene: Phaser.Scene, look: number): Phaser.GameObjects.Image => skaliert(scene.add.image(0, 0, glattPassant(look), 'idle-s-0').setDepth(4));
/** TU-2: Mia, etwas kleiner als die Spielfigur. */
export function createGlattMia(scene: Phaser.Scene): Phaser.GameObjects.Image {
  textur(scene, 'gma-gl-mia', MIA_AUSSEHEN, bildListe());
  return scene.add.image(0, 0, 'gma-gl-mia', 'idle-s-0').setScale(0.92 / S).setDepth(4);
}
export const createGlattFussballer = (scene: Phaser.Scene, team: 0 | 1, slot: number): Phaser.GameObjects.Image =>
  skaliert(scene.add.image(0, 0, glattFussball(team, slot), 'idle-s-0').setDepth(4));

export const hasGlattTeacher = (id: string): boolean => personVon(id) in LEHRKRAFT_AUSSEHEN;

/** Lehrkraft im glatten Stil; Ruhebild aus `idlePose` wie die Pixel-Figur. */
export class GlattTeacherFigure {
  readonly gfx: Phaser.GameObjects.Image;
  poseIndex = -1;
  constructor(scene: Phaser.Scene, readonly id: string, x: number, y: number, depth: number) {
    const person = personVon(id);
    textur(scene, glattLehrkraft(person), LEHRKRAFT_AUSSEHEN[person]!, lehrkraftBilder());
    this.gfx = skaliert(scene.add.image(x, y, glattLehrkraft(person), '0').setDepth(depth));
    this.update(0);
  }
  update(steps: number): void {
    const pose = idlePose(this.id, steps);
    if (pose.index === this.poseIndex) return;
    this.poseIndex = pose.index;
    this.gfx.setFrame(String(pose.index % 4));
  }
}
