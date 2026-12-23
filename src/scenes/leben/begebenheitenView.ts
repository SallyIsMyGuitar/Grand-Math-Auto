import Phaser from 'phaser';
import type { Begebenheit, Begebenheiten, BegebenheitDing } from '../../leben/begebenheiten';
import { passantBild } from '../pixelArt/passanten';
import { beruehrt, nurImAusschnitt, umkreis } from '../sichtpruefung';
import type { KindFactory } from './reaktionenView';
import { TIER_SKALA, ensureTierTexturen, tierBild, tierTextur } from './tierTexturen';

// BE-4: Darstellung der Begebenheiten. Personen stehen fest mit Blick nach unten; ein gelbes „!“ zeigt, wer Hilfe braucht.
// Am Ziel liegt das Gesuchte (Katze in der Linde, Strolch, Ball, Drachen) unter einer Zielmarke; was man gefunden hat,
// schwebt über der Spielfigur, Strolch läuft hinterher. Nur programmgesteuerte Grafik, Animation an Simulationsschritten.

const FIGUR_TIEFE = 4;
const MARKE_TIEFE = 11;
const GELB = 0xffd23f;
const GELB_DUNKEL = 0x8a5a00;
const ZIEL = 0xff8a1f;
/** Kinder unter den Personen (kleiner dargestellt). */
const KINDER = new Set(['minka', 'ball', 'drachen']);
const istKind = (b: Begebenheit): boolean => b.person.kind ?? KINDER.has(b.id);

interface PersonGfx {
  readonly b: Begebenheit;
  readonly gfx: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics;
}

export class BegebenheitenView {
  private readonly personen: PersonGfx[] = [];
  private readonly marken: Phaser.GameObjects.Graphics;
  private readonly dinge: Phaser.GameObjects.Graphics;
  private readonly strolch: Phaser.GameObjects.Image;
  /** Spur der Spielfigur, der Strolch mit Abstand folgt. */
  private spur: { x: number; y: number }[] = [];
  private strolchPos = { x: 0, y: 0 };
  private strolchLaeuft = false;
  private strolchWeg = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly beg: Begebenheiten, kind: KindFactory | null) {
    for (const b of beg.personen) {
      const g = kind ? kind(istKind(b) ? 20 + b.person.look : b.person.look) : scene.add.graphics().fillStyle(0x3a6ea5, 1).fillCircle(0, 0, 9);
      if (g instanceof Phaser.GameObjects.Image) {
        g.setFrame(passantBild(Math.PI / 2, false, 0, 0));
        if (istKind(b)) g.setScale(g.scaleX * 0.85, g.scaleY * 0.85);
      }
      g.setPosition(Math.round(b.person.x), Math.round(b.person.y)).setDepth(FIGUR_TIEFE);
      this.personen.push({ b, gfx: g });
    }
    ensureTierTexturen(scene);
    this.strolch = scene.add.image(0, 0, tierTextur('hund', 0), 'steh').setScale(TIER_SKALA).setDepth(FIGUR_TIEFE).setTint(0xc89a64);
    // Die alte Linde am Spielplatz (Entdeckungsort ohne eigenes Baummodell): Krone als reine Darstellung ohne Kollision
    // (das Kollisionsbudget der Karte ist ausgeschöpft), unter den Figuren gezeichnet.
    const linde = beg.find('minka');
    if (linde) {
      const x = linde.ziel.x;
      const y = linde.ziel.y - 22;
      nurImAusschnitt(scene.add.graphics().setDepth(FIGUR_TIEFE - 0.6), { x: x - 40, y: y - 40, w: 80, h: 80 })
        .fillStyle(0x23272b, 0.22).fillEllipse(x + 6, y + 10, 64, 40)
        .fillStyle(0x6b4a2b, 1).fillRect(x - 3, y + 6, 6, 18)
        .fillStyle(0x3f7d2c, 1).fillCircle(x, y, 26)
        .fillStyle(0x5a9a3a, 1).fillCircle(x - 8, y - 6, 15).fillCircle(x + 9, y - 2, 13)
        .fillStyle(0x7cb84a, 0.8).fillCircle(x - 11, y - 10, 6);
    }
    this.marken = scene.add.graphics().setDepth(MARKE_TIEFE);
    this.dinge = scene.add.graphics().setDepth(FIGUR_TIEFE + 0.2);
  }

  /** `spieler`: Position der Spielfigur im Freien, sonst null (Innenraum). */
  update(steps: number, spieler: { x: number; y: number } | null): void {
    const phase = Math.floor(steps / 8) % 16;
    const hub = Math.round(Math.sin((phase / 16) * Math.PI * 2) * 3);
    const puls = phase % 8;
    const sicht = this.scene.cameras.main.worldView;
    const da = (x: number, y: number): boolean => beruehrt(sicht, umkreis(64), x, y);
    const m = this.marken.clear();
    const d = this.dinge.clear();
    for (const { b } of this.personen) {
      const z = this.beg.zustand(b.id);
      const px = Math.round(b.person.x);
      const py = Math.round(b.person.y);
      if (z === 'offen' && da(px, py)) ausrufezeichen(m, px, py - 34 + hub);
      if (z === 'gefunden' && da(px, py)) zielmarke(m, px, py, hub, puls);
      if (z === 'laeuft' && da(b.ziel.x, b.ziel.y)) {
        zielmarke(m, b.ziel.x, b.ziel.y, hub, puls);
        if (b.ding !== 'paket' && b.ding !== 'brief' && b.ding !== 'hund') zeichneDing(d, b.ding, b.ziel.x, b.ziel.y, steps, 1, b.id !== 'minka');
      }
      if (z === 'gefunden' && spieler && b.ding !== 'hund') zeichneDing(d, b.ding, spieler.x + 14, spieler.y - 26 + hub / 2, steps, 0.8, true);
      if (z === 'laeuft' && spieler && (b.ding === 'paket' || b.ding === 'brief')) zeichneDing(d, b.ding, spieler.x + 10, spieler.y - 30 + hub / 2, steps, 0.8);
      if (z === 'erledigt' && b.ding === 'katze') zeichneDing(d, 'katze', b.person.x + 16, b.person.y + 6, steps, 0.9, true);
    }
    this.strolchAktualisieren(steps, spieler);
  }

  private strolchAktualisieren(steps: number, spieler: { x: number; y: number } | null): void {
    // Je Welt gibt es höchstens eine Begebenheit mit einem Hund.
    const b = this.beg.personen.find((p) => p.ding === 'hund');
    if (!b) return void this.strolch.setVisible(false);
    const z = this.beg.zustand(b.id);
    let ziel: { x: number; y: number };
    if (z === 'offen' || z === 'laeuft') ziel = { x: b.ziel.x, y: b.ziel.y + 4 };
    else if (z === 'erledigt') ziel = { x: b.person.x + 18, y: b.person.y + 8 };
    else {
      // Folgen: Strolch läuft auf der Spur der Spielfigur etwa 30 px hinterher.
      if (spieler) {
        const letzte = this.spur[this.spur.length - 1];
        if (!letzte || Math.hypot(letzte.x - spieler.x, letzte.y - spieler.y) > 4) this.spur.push({ x: spieler.x, y: spieler.y });
        if (this.spur.length > 8) this.spur = this.spur.slice(-8);
      }
      ziel = this.spur[0] ?? this.strolchPos;
    }
    if (z !== 'gefunden') this.spur = [];
    const dx = ziel.x - this.strolchPos.x;
    const dy = ziel.y - this.strolchPos.y;
    const dist = Math.hypot(dx, dy);
    // Weit weg (Spielstart, Code geladen, im Fahrzeug abgehängt): springen statt laufen.
    if (dist > 400 || this.strolchPos.x === 0) this.strolchPos = { ...ziel };
    else if (dist > 1) {
      const s = Math.min(dist, z === 'gefunden' ? Math.max(1.6, dist / 12) : 1.2);
      this.strolchPos = { x: this.strolchPos.x + (dx / dist) * s, y: this.strolchPos.y + (dy / dist) * s };
      this.strolchWeg += s;
      if (Math.abs(dx) > 0.5) this.strolch.setFlipX(dx < 0);
    }
    this.strolchLaeuft = dist > 2;
    this.strolch.setPosition(Math.round(this.strolchPos.x * 4) / 4, Math.round(this.strolchPos.y * 4) / 4).setFrame(tierBild('hund', this.strolchLaeuft, this.strolchWeg, steps, 3));
    this.strolch.setVisible(z !== 'gefunden' || spieler !== null);
  }

  /** Aktuelle Position von Strolch (Testschnittstelle). */
  get strolchPunkt(): { x: number; y: number } {
    return { ...this.strolchPos };
  }

  destroy(): void {
    for (const p of this.personen) p.gfx.destroy();
    this.marken.destroy();
    this.dinge.destroy();
    this.strolch.destroy();
  }
}

function ausrufezeichen(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.fillStyle(0x23272b, 0.35).fillCircle(x, y + 1, 10);
  g.fillStyle(GELB, 1).lineStyle(2, GELB_DUNKEL, 1).fillCircle(x, y, 9).strokeCircle(x, y, 9);
  g.fillStyle(0x23272b, 1).fillRect(x - 1.5, y - 6, 3, 8).fillRect(x - 1.5, y + 4, 3, 3);
}

function zielmarke(g: Phaser.GameObjects.Graphics, x: number, y: number, hub: number, puls: number): void {
  const r = 14 + puls;
  g.lineStyle(3, ZIEL, 1 - puls / 10).strokeEllipse(x, y + 6, r * 2, r);
  g.fillStyle(ZIEL, 1);
  const ay = y - 40 + hub;
  g.fillTriangle(x - 7, ay, x + 7, ay, x, ay + 9);
  g.fillRect(x - 3, ay - 8, 6, 8);
}

function zeichneDing(g: Phaser.GameObjects.Graphics, ding: BegebenheitDing, x: number, y: number, steps: number, s = 1, sitzt = false): void {
  switch (ding) {
    case 'katze': {
      // Graue Katze; in der Linde etwas höher („im Baum“), mit wedelndem Schwanz.
      const cy = sitzt ? y : y - 18;
      const w = Math.sin(steps / 10) * 3;
      g.fillStyle(0x6b6f76, 1).fillEllipse(x, cy, 12 * s, 9 * s).fillCircle(x - 5 * s, cy - 5 * s, 4.5 * s);
      g.fillTriangle(x - 8 * s, cy - 8 * s, x - 6 * s, cy - 12 * s, x - 4 * s, cy - 8 * s).fillTriangle(x - 5 * s, cy - 8 * s, x - 3 * s, cy - 12 * s, x - 1 * s, cy - 8 * s);
      g.lineStyle(2 * s, 0x6b6f76, 1).lineBetween(x + 5 * s, cy, x + 9 * s, cy - 6 * s + w);
      g.fillStyle(0xf2e36b, 1).fillCircle(x - 6.5 * s, cy - 5.5 * s, 0.9 * s).fillCircle(x - 3.5 * s, cy - 5.5 * s, 0.9 * s);
      break;
    }
    case 'ball':
      g.fillStyle(0x23272b, 0.3).fillEllipse(x, y + 4 * s, 10 * s, 4 * s);
      g.fillStyle(0xffffff, 1).lineStyle(1, 0x23272b, 1).fillCircle(x, y, 5 * s).strokeCircle(x, y, 5 * s);
      g.fillStyle(0x23272b, 1).fillCircle(x, y, 1.6 * s);
      break;
    case 'drachen': {
      const w = Math.sin(steps / 12) * 2;
      g.fillStyle(0xe2453c, 1).fillTriangle(x, y - 9 * s, x - 7 * s, y, x + 7 * s, y).fillStyle(0xffc93c, 1).fillTriangle(x - 7 * s, y, x + 7 * s, y, x, y + 9 * s);
      g.lineStyle(1, 0x23272b, 0.8).lineBetween(x, y + 9 * s, x + 4 * s + w, y + 15 * s).lineBetween(x + 4 * s + w, y + 15 * s, x - 2 * s, y + 20 * s);
      break;
    }
    case 'paket':
      g.fillStyle(0xb98a4e, 1).lineStyle(1, 0x5e4020, 1).fillRect(x - 6 * s, y - 5 * s, 12 * s, 10 * s).strokeRect(x - 6 * s, y - 5 * s, 12 * s, 10 * s);
      g.lineStyle(1.5 * s, 0xe9d7a8, 1).lineBetween(x - 6 * s, y, x + 6 * s, y);
      break;
    case 'brief':
      g.fillStyle(0xffffff, 1).lineStyle(1, 0x6b6f76, 1).fillRect(x - 7 * s, y - 4.5 * s, 14 * s, 9 * s).strokeRect(x - 7 * s, y - 4.5 * s, 14 * s, 9 * s);
      g.lineBetween(x - 7 * s, y - 4.5 * s, x, y + 1 * s).lineBetween(x + 7 * s, y - 4.5 * s, x, y + 1 * s);
      break;
    case 'hut':
      g.fillStyle(0x16141b, 0.25).fillEllipse(x + 1, y + 3 * s, 20 * s, 9 * s);
      g.fillStyle(0x1d4f78, 1).lineStyle(1, 0x2e2c36, 1).fillEllipse(x, y, 19 * s, 9 * s).strokeEllipse(x, y, 19 * s, 9 * s);
      g.fillStyle(0x3a70c2, 1).fillRoundedRect(x - 5.5 * s, y - 8 * s, 11 * s, 9 * s, 3 * s).fillStyle(0xf8b425, 1).fillRect(x - 5.5 * s, y - 2 * s, 11 * s, 2.4 * s);
      break;
    case 'schluessel':
      g.lineStyle(3.6 * s, 0x2e2c36, 1).strokeCircle(x - 5 * s, y, 3.6 * s).lineBetween(x - 1 * s, y, x + 9 * s, y);
      g.lineStyle(2 * s, 0xf8b425, 1).strokeCircle(x - 5 * s, y, 3.6 * s).lineBetween(x - 1.4 * s, y, x + 8.6 * s, y).lineBetween(x + 5 * s, y, x + 5 * s, y + 3.6 * s).lineBetween(x + 8 * s, y, x + 8 * s, y + 3 * s);
      break;
    case 'krone':
      g.fillStyle(0x2e2c36, 1).fillRect(x - 9 * s, y - 2 * s, 18 * s, 8 * s);
      for (const i of [-1, 0, 1]) g.fillTriangle(x + (i * 6 - 4) * s, y, x + (i * 6 + 4) * s, y, x + i * 7 * s, y - 9 * s);
      g.fillStyle(0xf8b425, 1).fillRect(x - 8 * s, y - 1 * s, 16 * s, 6 * s);
      for (const i of [-1, 0, 1]) g.fillTriangle(x + (i * 6 - 3) * s, y, x + (i * 6 + 3) * s, y, x + i * 7 * s, y - 7 * s);
      g.fillStyle(0xdc3132, 1).fillCircle(x, y + 2 * s, 1.6 * s).fillStyle(0x3a70c2, 1).fillCircle(x - 5 * s, y + 2 * s, 1.4 * s).fillCircle(x + 5 * s, y + 2 * s, 1.4 * s);
      break;
    case 'fernglas':
      for (const i of [-1, 1]) {
        g.fillStyle(0x2e2c36, 1).fillRoundedRect(x + (i * 4.5 - 4) * s, y - 7 * s, 8 * s, 14 * s, 2 * s);
        g.fillStyle(0x5e5e68, 1).fillRect(x + (i * 4.5 - 2.5) * s, y - 5 * s, 5 * s, 7 * s).fillStyle(0x3bbfd6, 1).fillEllipse(x + i * 4.5 * s, y + 5 * s, 6 * s, 3 * s);
      }
      g.fillStyle(0xf8b425, 1).fillRect(x - 1.5 * s, y - 3 * s, 3 * s, 4 * s);
      break;
    case 'laterne': {
      const schein = 0.22 + 0.06 * Math.sin(steps / 14);
      g.fillStyle(0xf8b425, schein).fillCircle(x, y, 15 * s);
      g.lineStyle(1.4 * s, 0x2e2c36, 1).strokeCircle(x, y - 8 * s, 3 * s);
      g.fillStyle(0x2e2c36, 1).fillRect(x - 5.5 * s, y - 6 * s, 11 * s, 3 * s).fillRect(x - 5.5 * s, y + 5 * s, 11 * s, 3 * s).fillRect(x - 4.5 * s, y - 4 * s, 9 * s, 10 * s);
      g.fillStyle(0xfff3b0, 1).fillRect(x - 3.2 * s, y - 3 * s, 6.4 * s, 8 * s).fillStyle(0xea6634, 1).fillTriangle(x - 1.8 * s, y + 4 * s, x + 1.8 * s, y + 4 * s, x, y - 1 * s);
      break;
    }
    case 'eimer':
      g.lineStyle(1.4 * s, 0x2e2c36, 1).strokeEllipse(x, y - 6 * s, 13 * s, 11 * s);
      g.fillStyle(0x2e2c36, 1).fillRect(x - 7.5 * s, y - 6 * s, 15 * s, 13 * s).fillStyle(0xdc3132, 1).fillRect(x - 6.3 * s, y - 5 * s, 12.6 * s, 11 * s);
      g.fillStyle(0xfbf3de, 1).fillRect(x - 6.3 * s, y - 1 * s, 12.6 * s, 2.6 * s).fillStyle(0x7a1f1d, 1).fillEllipse(x, y - 5.4 * s, 13 * s, 4 * s);
      break;
    default:
      break;
  }
}
