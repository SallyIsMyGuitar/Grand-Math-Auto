/**
 * BE-1 – Darstellung von Traktor, Furchen und Tieren. Furchen liegen knapp über dem Boden (unter Figuren und Fahrzeugen),
 * Tiere auf Figurenhöhe, der Traktor auf Fahrzeughöhe. Die abgeschlossenen Furchen werden nur bei einer neuen Bahn neu
 * gezeichnet, die laufende Bahn jedes Bild.
 */
import Phaser from 'phaser';
import type { LebenSim, FeldTraktor } from '../../leben';
import { PFLUG_BAHN, type Furche } from '../../leben/traktor';
import { SPRITE_ATLAS_KEY } from '../pixelArt/assets';
import { fahrzeugArtBild } from '../pixelArt/frames';
import { TIER_SKALA, TIER_VARIANTEN, ensureTierTexturen, tierBild, tierTextur } from './tierTexturen';

const FURCHEN_TIEFE = 0.5;
const TIER_TIEFE = 4;
const TRAKTOR_TIEFE = 5;

function zeichneFurchen(g: Phaser.GameObjects.Graphics, furchen: readonly Furche[]): void {
  const b = PFLUG_BAHN;
  for (const f of furchen) {
    const x = f.x - b / 2;
    const h = f.y1 - f.y0;
    g.fillStyle(0x4e321d, 0.32).fillRect(x + 1, f.y0, b - 2, h);
    for (let i = 3; i < b - 2; i += 5) g.fillStyle(0x3a2414, 0.38).fillRect(x + i, f.y0, 2, h);
    for (let i = 5; i < b - 2; i += 5) g.fillStyle(0x8a6a48, 0.22).fillRect(x + i, f.y0, 1, h);
  }
}

class TraktorView {
  private readonly fertig: Phaser.GameObjects.Graphics;
  private readonly alt: Phaser.GameObjects.Graphics;
  private readonly laufend: Phaser.GameObjects.Graphics;
  private readonly bild: Phaser.GameObjects.Image | null;
  private version = -1;

  constructor(scene: Phaser.Scene, private readonly t: FeldTraktor) {
    this.alt = scene.add.graphics().setDepth(FURCHEN_TIEFE);
    this.fertig = scene.add.graphics().setDepth(FURCHEN_TIEFE);
    this.laufend = scene.add.graphics().setDepth(FURCHEN_TIEFE);
    this.bild = scene.textures.exists(SPRITE_ATLAS_KEY) ? scene.add.image(0, 0, SPRITE_ATLAS_KEY, fahrzeugArtBild('traktor', t.heading, 'blau')).setDepth(TRAKTOR_TIEFE) : null;
  }

  update(): void {
    const t = this.t;
    if (t.version !== this.version) {
      this.version = t.version;
      this.fertig.clear();
      zeichneFurchen(this.fertig, t.furchen);
      this.alt.clear();
      zeichneFurchen(this.alt, t.alteFurchen);
    }
    this.alt.setAlpha(t.alteDeckkraft);
    this.laufend.clear();
    const f = t.laufendeFurche();
    if (f) zeichneFurchen(this.laufend, [f]);
    this.bild?.setPosition(Math.round(t.x), Math.round(t.y)).setFrame(fahrzeugArtBild('traktor', t.heading, 'blau'));
  }
}

export class LebenView {
  private readonly traktoren: TraktorView[];
  private readonly tiere: Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene, private readonly leben: LebenSim) {
    ensureTierTexturen(scene);
    this.traktoren = leben.traktoren.map((t) => new TraktorView(scene, t));
    this.tiere = leben.tiere.tiere.map((t, i) =>
      scene.add.image(0, 0, tierTextur(t.art, i % TIER_VARIANTEN[t.art]), 'steh').setScale(TIER_SKALA).setDepth(t.art === 'ente' ? 1 : TIER_TIEFE),
    );
  }

  update(steps: number): void {
    for (const v of this.traktoren) v.update();
    this.leben.tiere.tiere.forEach((t, i) => {
      const g = this.tiere[i];
      if (!g) return;
      const c = Math.cos(t.facing);
      // Nur deutlich nach links oder rechts wechselt die Blickrichtung; senkrecht bleibt die letzte.
      if (c < -0.2) g.setFlipX(true);
      else if (c > 0.2) g.setFlipX(false);
      g.setPosition(Math.round(t.x * 4) / 4, Math.round(t.y * 4) / 4).setFrame(tierBild(t.art, t.moving, t.walked, steps, i));
    });
  }
}
