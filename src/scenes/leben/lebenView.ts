/**
 * BE-1 – Darstellung von Traktor, Furchen und Tieren. Furchen liegen knapp über dem Boden (unter Figuren und Fahrzeugen),
 * Tiere auf Figurenhöhe, der Traktor auf Fahrzeughöhe. Die abgeschlossenen Furchen werden nur bei einer neuen Bahn neu
 * gezeichnet, die laufende Bahn jedes Bild.
 */
import Phaser from 'phaser';
import { beruehrt, nurImAusschnitt } from '../sichtpruefung';
import type { LebenSim, FeldTraktor } from '../../leben';
import type { WorldSpecV2 } from '../../world/spec/types';
import { PFLUG_BAHN, type Furche } from '../../leben/traktor';
import { SPRITE_ATLAS_KEY } from '../pixelArt/assets';
import { fahrzeugArtBild } from '../pixelArt/frames';
import { ZugView } from './zugView';
import { GlattFahrzeug } from '../glatt/glattFahrzeuge';
import { ReaktionenView, type KindFactory } from './reaktionenView';
import type { TierArt } from '../../leben';
import { passantBild } from '../pixelArt/passanten';
import { AkzenteView } from './akzenteView';
import { StimmungView } from './stimmungView';
import { WurzelburgView } from './wurzelburg';
import { TIER_SKALA, TIER_VARIANTEN, ensureTierTexturen, tierBild, tierTextur } from './tierTexturen';

const FURCHEN_TIEFE = 0.5;
const TIER_TIEFE = 4;
const TRAKTOR_TIEFE = 5;
/** Zeichenfläche einer Person um ihren Standpunkt. */
const PERSON_BEREICH = { x: -16, y: -16, w: 32, h: 32 } as const;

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
  /** FZ-1: Traktor im glatten Stil (statt Pixel-Sprite). */
  private readonly glattBild: GlattFahrzeug | null;
  private version = -1;

  constructor(scene: Phaser.Scene, private readonly t: FeldTraktor, glatt: boolean) {
    this.alt = nurImAusschnitt(scene.add.graphics().setDepth(FURCHEN_TIEFE), t.acker);
    this.fertig = nurImAusschnitt(scene.add.graphics().setDepth(FURCHEN_TIEFE), t.acker);
    this.laufend = nurImAusschnitt(scene.add.graphics().setDepth(FURCHEN_TIEFE), t.acker);
    this.glattBild = glatt ? new GlattFahrzeug(scene, 'traktor', 0, TRAKTOR_TIEFE) : null;
    this.bild = !glatt && scene.textures.exists(SPRITE_ATLAS_KEY) ? scene.add.image(0, 0, SPRITE_ATLAS_KEY, fahrzeugArtBild('traktor', t.heading, 'blau')).setDepth(TRAKTOR_TIEFE) : null;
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
    this.glattBild?.update(Math.round(t.x * 4) / 4, Math.round(t.y * 4) / 4, t.heading);
  }
}

export class LebenView {
  private readonly traktoren: TraktorView[];
  private readonly tiere: Phaser.GameObjects.Image[];
  private readonly personen: (Phaser.GameObjects.Image | Phaser.GameObjects.Graphics)[];
  private readonly stimmung: StimmungView;
  private readonly wurzelburg: WurzelburgView | null;
  private readonly akzente: AkzenteView;
  private readonly zug: ZugView | null;
  private readonly reaktionen: ReaktionenView;

  constructor(scene: Phaser.Scene, private readonly leben: LebenSim, spec: WorldSpecV2, kind: KindFactory | null, glatt = false) {
    const uebergang = bahnuebergang(spec);
    ensureTierTexturen(scene);
    this.traktoren = leben.traktoren.map((t) => new TraktorView(scene, t, glatt));
    this.tiere = leben.tiere.tiere.map((t, i) =>
      scene.add.image(0, 0, tierTextur(t.art as TierArt, i % TIER_VARIANTEN[t.art as TierArt]), 'steh').setScale(TIER_SKALA).setDepth(t.art === 'ente' ? 1 : TIER_TIEFE),
    );
    this.personen = leben.personen.tiere.map((_, i) => nurImAusschnitt((kind ? kind(5 + i * 7) : scene.add.graphics().fillStyle(0xf8b425, 1).fillCircle(0, 0, 7)).setDepth(TIER_TIEFE), PERSON_BEREICH));
    this.stimmung = new StimmungView(scene, spec.id);
    this.wurzelburg = spec.id === 'wurzelburg' ? new WurzelburgView(scene, spec, kind) : null;
    this.akzente = new AkzenteView(scene, spec, glatt);
    this.zug = leben.zug && uebergang ? new ZugView(scene, leben.zug, uebergang) : null;
    this.reaktionen = new ReaktionenView(scene, spec, leben.voegel, leben.fische, kind);
  }

  /** `sicht`: aktuell sichtbarer Weltausschnitt (Glitzern und Schwimmer nur dort). */
  update(steps: number, sicht: { x: number; y: number; w: number; h: number }): void {
    for (const v of this.traktoren) v.update();
    this.zug?.update(steps);
    this.reaktionen.update(steps, sicht);
    this.stimmung.update(steps, sicht);
    this.wurzelburg?.update(steps, sicht);
    this.akzente.update(steps, sicht);
    const ausschnitt = { x: sicht.x, y: sicht.y, width: sicht.w, height: sicht.h };
    this.akzente.update(steps, sicht);
    this.leben.personen.tiere.forEach((q, i) => {
      const g = this.personen[i];
      g?.setPosition(Math.round(q.x), Math.round(q.y));
      // Das Bild wechselt nur, wer zu sehen ist: Auf der Karte sind Dutzende Personen unterwegs.
      if (g instanceof Phaser.GameObjects.Image && beruehrt(ausschnitt, PERSON_BEREICH, q.x, q.y)) g.setFrame(passantBild(q.facing, q.moving, q.walked, steps));
    });
    this.leben.tiere.tiere.forEach((t, i) => {
      const g = this.tiere[i];
      if (!g) return;
      const c = Math.cos(t.facing);
      // Nur deutlich nach links oder rechts wechselt die Blickrichtung; senkrecht bleibt die letzte.
      if (c < -0.2) g.setFlipX(true);
      else if (c > 0.2) g.setFlipX(false);
      g.setPosition(Math.round(t.x * 4) / 4, Math.round(t.y * 4) / 4).setFrame(tierBild(t.art as TierArt, t.moving, t.walked, steps, i));
    });
  }
}

/** BE-2: Warnlichter am geschlossenen Bahnübergang (Sperre am Ostende der Bahnhofstraße), je eins nördlich und südlich der Fahrbahn. */
export function bahnuebergang(spec: WorldSpecV2 | undefined | null): { x: number; y0: number; y1: number } | null {
  const sperre = spec?.props?.find((p) => p.id === 'sperre-ost' || p.id === 'sperre-bahn');
  const strasse = spec?.roads?.find((r) => r.id === 'ausfall-ost' || r.id === 'bahnuebergang');
  if (!sperre || !strasse) return null;
  // Die Lichter stehen auf der Gleisseite der Sperre: in Achsenburg liegt die Bahn im Westen.
  const westlich = sperre.rect.x < (strasse.from + strasse.to) / 2;
  return { x: westlich ? sperre.rect.x + 10 : sperre.rect.x + sperre.rect.w - 10, y0: strasse.at - 58, y1: strasse.at + 52 };
}
