/**
 * IM-2 – Darstellung des Lebens auf dem Wasser (leben/fluss.ts): Fähre mit Anlegern, Boote auf dem Fluss, Frachter im Hafen,
 * Ruderboote und Badegäste auf dem Badesee, Möwen. Canvas-Bilder in doppelter Auflösung, nur Palette v2, keine Asset-Dateien.
 */
import type Phaser from 'phaser';
import { FAEHRE_BREITE, FAEHRE_LANG, FAEHRE_X, flussAbschnitte, MOEWEN, moewe, RUDERBOOTE, ruderboot, type FlussSim, type Lage } from '../../leben/fluss';
import type { WorldSpecV2 } from '../../world/spec/types';
import type { Rect } from '../../world/types';
import { canvasTextur } from '../canvasTextur';
import { nurImAusschnitt } from '../sichtpruefung';

const S = 2;
type Ctx = CanvasRenderingContext2D;
const KONTUR = '#2e2c36';
const CREME = '#fbf3de';
const HOLZ = '#a87c4e';
const HOLZ_DUNKEL = '#7a5434';
/** Boote unter der Spielfigur (4), die auf der Fähre mitfährt; Möwen in der Luft. */
const BOOT_TIEFE = 3;
const LUFT_TIEFE = 12;
const schneidet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/** Zeichnet ein Canvas-Bild mit dem Ursprung in der Mitte und legt es als Textur ab. */
export function textur(scene: Phaser.Scene, key: string, w: number, h: number, male: (c: Ctx) => void): string {
  if (!scene.textures.exists(key)) {
    canvasTextur(scene, key, w * S, h * S, (c) => {
      c.scale(S, S);
      c.translate(w / 2, h / 2);
      male(c);
    });
  }
  return key;
}

function flaeche(c: Ctx, x: number, y: number, w: number, h: number, r: number, farbe: string, rand = 0): void {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = farbe;
  c.fill();
  if (rand) {
    c.strokeStyle = KONTUR;
    c.lineWidth = rand;
    c.stroke();
  }
}

function kopf(c: Ctx, x: number, y: number, haar: string, kleidung: string): void {
  flaeche(c, x - 4.5, y - 3, 9, 6, 3, kleidung, 1);
  c.beginPath();
  c.arc(x, y, 2.8, 0, Math.PI * 2);
  c.fillStyle = haar;
  c.fill();
}

/** Bootsrumpf nach rechts mit spitzem Bug. */
export function rumpf(c: Ctx, l: number, b: number, bug: number, farbe: string, deck: string): void {
  const form = (m: number): void => {
    c.beginPath();
    c.moveTo(-l / 2 + m, -b / 2 + 3 + m);
    c.lineTo(-l / 2 + 4 + m, -b / 2 + m);
    c.lineTo(l / 2 - bug, -b / 2 + m);
    c.quadraticCurveTo(l / 2 - bug * 0.25, -b / 2 + m, l / 2 - m * 1.6, 0);
    c.quadraticCurveTo(l / 2 - bug * 0.25, b / 2 - m, l / 2 - bug, b / 2 - m);
    c.lineTo(-l / 2 + 4 + m, b / 2 - m);
    c.lineTo(-l / 2 + m, b / 2 - 3 - m);
    c.closePath();
  };
  form(1);
  c.fillStyle = farbe;
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 2;
  c.stroke();
  form(5);
  c.fillStyle = deck;
  c.fill();
}

const CONTAINER = ['#dc3132', '#3a70c2', '#f8b425', '#4f8a2a', '#ea6634'] as const;

function maleKahn(c: Ctx, l: number): void {
  rumpf(c, l, 40, 24, '#556070', '#75828f');
  for (let i = 0; i < Math.floor((l - 57) / 25); i++) {
    const x = -l / 2 + 40 + i * 25;
    flaeche(c, x, -13, 22, 26, 1, CONTAINER[(i * 2) % 5]!, 1.2);
    c.fillStyle = 'rgba(46,44,54,0.35)';
    for (let k = 4; k < 20; k += 4) c.fillRect(x + k, -12, 1, 24);
  }
  flaeche(c, -l / 2 + 9, -12, 24, 24, 3, CREME, 1.5);
  flaeche(c, -l / 2 + 26, -9, 5, 18, 1, '#3bbfd6');
}

function maleAusflug(c: Ctx, l: number): void {
  rumpf(c, l, 34, 22, CREME, HOLZ);
  // Sonnensegel in Streifen, davor Fahrgäste auf dem Vordeck
  flaeche(c, -l / 2 + 10, -11, 48, 22, 3, '#3a70c2', 1.5);
  c.fillStyle = CREME;
  for (let x = 6; x < 46; x += 12) c.fillRect(-l / 2 + 10 + x, -10, 6, 20);
  kopf(c, l / 2 - 30, -6, '#4e3524', '#dc3132');
  kopf(c, l / 2 - 28, 6, '#f8b425', '#4f8a2a');
  kopf(c, l / 2 - 18, 0, '#2e2c36', '#8e5cc4');
}

/** Fähre von oben: offenes Deck mit Klappen an beiden Enden, Reling und Steuerhaus an der Ostseite. */
function maleFaehre(c: Ctx): void {
  const [b, l] = [FAEHRE_BREITE, FAEHRE_LANG];
  flaeche(c, -b / 2 + 1, -l / 2 + 7, b - 2, l - 14, 6, '#dc3132', 2);
  flaeche(c, -b / 2 + 6, -l / 2 + 1, b - 12, l - 2, 2, HOLZ, 1.5);
  c.fillStyle = HOLZ_DUNKEL;
  for (let y = -l / 2 + 8; y < l / 2 - 4; y += 7) c.fillRect(-b / 2 + 7, y, b - 14, 1);
  c.fillStyle = '#f8b425';
  for (const y of [-l / 2 + 2, l / 2 - 5]) for (let x = -b / 2 + 8; x < b / 2 - 10; x += 8) c.fillRect(x, y, 4, 3);
  c.fillStyle = CREME;
  for (const x of [-b / 2 + 3, b / 2 - 5]) c.fillRect(x, -l / 2 + 11, 2, l - 22);
  flaeche(c, b / 2 - 19, -9, 15, 18, 2, CREME, 1.5);
  flaeche(c, b / 2 - 19, -6, 4, 12, 1, '#3bbfd6');
  // Rettungsring an der Westreling
  c.beginPath();
  c.arc(-b / 2 + 10, 12, 4, 0, Math.PI * 2);
  c.strokeStyle = '#dc3132';
  c.lineWidth = 2.4;
  c.stroke();
}

export function maleRuderboot(c: Ctx, farbe: string): void {
  rumpf(c, 40, 17, 12, farbe, HOLZ);
  c.fillStyle = HOLZ_DUNKEL;
  for (const x of [-9, 3]) c.fillRect(x, -6, 4, 12);
  kopf(c, -7, 0, '#7a5434', '#f8b425');
  kopf(c, 5, 0, '#2e2c36', CREME);
}

export function maleMoewe(c: Ctx, offen: boolean): void {
  const w = offen ? 10 : 7;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(2.5, 0);
    c.quadraticCurveTo(0, s * w * 0.6, -3, s * w);
    c.lineTo(-4, s * w * 0.8);
    c.quadraticCurveTo(-3, s * w * 0.4, -2.5, 0);
    c.fillStyle = CREME;
    c.fill();
    c.strokeStyle = '#75828f';
    c.lineWidth = 0.8;
    c.stroke();
    c.fillStyle = KONTUR;
    c.fillRect(-4.2, s * w - (s > 0 ? 1.6 : 0), 2, 1.6);
  }
  c.beginPath();
  c.ellipse(0, 0, 5, 1.9, 0, 0, Math.PI * 2);
  c.fillStyle = CREME;
  c.fill();
  c.fillStyle = '#f8b425';
  c.fillRect(4.6, -0.6, 2.2, 1.2);
}

/** Riemen eines Ruderboots: ein Schlag alle zwei Sekunden, beide Seiten gleich. */
export function zeichneRiemen(g: Phaser.GameObjects.Graphics, p: Lage, zeit: number, i: number): void {
  const schlag = Math.sin(((zeit + i * 40) / 120) * 2 * Math.PI) * 0.6;
  for (const s of [-1, 1]) {
    const quer = p.winkel + (s * Math.PI) / 2;
    const a = p.winkel + s * (Math.PI / 2 + schlag);
    const [x0, y0] = [p.x - Math.cos(p.winkel) * 3 + Math.cos(quer) * 7, p.y - Math.sin(p.winkel) * 3 + Math.sin(quer) * 7];
    const [x1, y1] = [x0 + Math.cos(a) * 17, y0 + Math.sin(a) * 17];
    g.lineStyle(1.6, 0x7a5434, 1).lineBetween(x0, y0, x1, y1);
    g.fillStyle(0xfbf3de, 1).fillCircle(x1, y1, 2);
  }
}

/** Bojenkette von `x0` bis `x1` und drei schwimmende Badegäste zwischen Kette und Ufer (`ufer`: 1 im Süden, −1 im Norden). */
export function zeichneBadezone(g: Phaser.GameObjects.Graphics, x0: number, x1: number, bojeY: number, ufer: 1 | -1, zeit: number): void {
  for (let x = x0; x <= x1; x += 40) {
    const y = bojeY + Math.sin(zeit / 50 + x) * 1.5;
    g.fillStyle(0xfbf3de, 1).fillCircle(x, y, 3.4).fillStyle(0xdc3132, 1).fillCircle(x, y - 0.6, 2.4);
  }
  ([[120, 60, 0x4e3524], [290, 40, 0xf8b425], [460, 70, 0x2e2c36]] as const).forEach(([dx, dy, haar], i) => {
    const x = x0 + dx + Math.sin(zeit / 260 + i * 2) * 60;
    const y = bojeY + ufer * dy + Math.sin(zeit / 40 + i) * 1.2;
    const zug = Math.sin(zeit / 14 + i * 2) * 4;
    g.lineStyle(1, 0xe8f6ff, 0.7).strokeEllipse(x, y, 20 + zug, 11 + zug / 2);
    g.lineStyle(2.4, 0xebc09b, 1).lineBetween(x - 2, y, x + 7, y - 6 + zug).lineBetween(x - 2, y, x + 7, y + 6 - zug);
    g.fillStyle(0xebc09b, 1).fillCircle(x, y, 3.8).fillStyle(haar, 1).fillCircle(x - 0.8, y, 3);
  });
}

interface FlussBild {
  readonly img: Phaser.GameObjects.Image;
  readonly abschnitt: Rect;
}

export class FlussView {
  private readonly faehre: Phaser.GameObjects.Image;
  private readonly boote: FlussBild[][];
  private readonly ruder: Phaser.GameObjects.Image[];
  private readonly riemen: Phaser.GameObjects.Graphics;
  private readonly wellen: Phaser.GameObjects.Graphics;
  private readonly moewen: Phaser.GameObjects.Image[] = [];
  private readonly see: Rect | null;
  private readonly hafen: Rect | null;
  private readonly ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(scene: Phaser.Scene, spec: WorldSpecV2, private readonly fluss: FlussSim) {
    const gebiet = (id: string): Rect | null => spec.terrain?.find((t) => t.id === id)?.rect ?? null;
    const belebt = fluss.boote.length > 0;
    this.see = belebt ? gebiet('gelaende-weiher') : null;
    this.hafen = belebt ? gebiet('gelaende-hafenbecken') : null;
    this.anleger(scene);
    this.wellen = nurImAusschnitt(scene.add.graphics().setDepth(BOOT_TIEFE - 0.2), fluss.fluss);
    this.riemen = scene.add.graphics().setDepth(BOOT_TIEFE + 0.1);
    const bild = (key: string, w: number, h: number, male: (c: Ctx) => void): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, textur(scene, key, w, h, male)).setScale(1 / S).setDepth(BOOT_TIEFE);
    this.faehre = bild('gma-faehre', FAEHRE_BREITE + 2, FAEHRE_LANG + 2, maleFaehre);
    const abschnitte = flussAbschnitte(spec);
    this.boote = fluss.boote.map((b) =>
      abschnitte.map((abschnitt) => ({
        abschnitt,
        img: bild(`gma-boot-${b.art}`, b.laenge, 44, (c) => {
          if (b.richtung < 0) c.scale(-1, 1);
          (b.art === 'kahn' ? maleKahn : maleAusflug)(c, b.laenge);
        }),
      })),
    );
    if (this.hafen) {
      // Frachter am Kai unter den beiden Kränen (IM-1)
      bild('gma-frachter', 250, 48, (c) => maleKahn(c, 248)).setPosition(this.hafen.x + 138, this.hafen.y + 214).setRotation(-Math.PI / 2).setDepth(1.2);
      this.moewen = Array.from({ length: MOEWEN }, () => scene.add.image(0, 0, textur(scene, 'gma-moewe-0', 24, 24, (c) => maleMoewe(c, true))).setScale(1.25 / S).setDepth(LUFT_TIEFE));
      textur(scene, 'gma-moewe-1', 24, 24, (c) => maleMoewe(c, false));
    }
    this.ruder = this.see ? ['#dc3132', '#3a70c2', '#4f8a2a'].slice(0, RUDERBOOTE).map((f, i) => bild(`gma-ruderboot-${i}`, 44, 20, (c) => maleRuderboot(c, f)).setDepth(BOOT_TIEFE)) : [];
  }

  /** Stege an beiden Ufern mit Pfeil zum Einstieg und Schild. */
  private anleger(scene: Phaser.Scene): void {
    const { y, h } = this.fluss.fluss;
    for (const [kante, s] of [[y, -1], [y + h, 1]] as const) {
      const oben = s < 0 ? kante - 26 : kante;
      const g = nurImAusschnitt(scene.add.graphics().setDepth(1), { x: FAEHRE_X - 31, y: oben - 1, w: 62, h: 28 });
      g.fillStyle(0x2e2c36, 1).fillRect(FAEHRE_X - 31, oben - 1, 62, 28);
      g.fillStyle(0xa87c4e, 1).fillRect(FAEHRE_X - 30, oben, 60, 26);
      g.fillStyle(0x7a5434, 1);
      for (let x = FAEHRE_X - 24; x < FAEHRE_X + 30; x += 8) g.fillRect(x, oben, 1, 26);
      g.fillStyle(0xf8b425, 1).fillRect(FAEHRE_X - 30, s < 0 ? kante - 3 : kante, 60, 3);
      const m = oben + 13;
      g.fillStyle(0xfbf3de, 1).fillTriangle(FAEHRE_X, m - s * 8, FAEHRE_X - 6, m, FAEHRE_X + 6, m).fillRect(FAEHRE_X - 1.5, Math.min(m, m + s * 7), 3, 7);
      scene.add
        .text(FAEHRE_X + 38, oben + 13, 'FÄHRE', { fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: KONTUR, backgroundColor: CREME, padding: { x: 4, y: 3 } })
        .setOrigin(0, 0.5)
        .setResolution(3)
        .setDepth(2);
    }
  }

  update(steps: number, sicht: Rect): void {
    const zeit = this.ruhig ? 0 : steps;
    const w = this.wellen.clear();
    const f = this.fluss.faehre();
    this.faehre.setPosition(f.x, f.y);
    if (this.fluss.richtung !== 0) {
      const heck = f.y - (this.fluss.richtung * FAEHRE_LANG) / 2;
      for (let i = 1; i <= 3; i++) w.fillStyle(0xe8f6ff, 0.5 - i * 0.13).fillEllipse(f.x, heck - this.fluss.richtung * i * 9, FAEHRE_BREITE - 6 - i * 8, 3);
    }
    this.fluss.boote.forEach((b, bi) => {
      const x0 = b.x - b.laenge / 2;
      for (const { img, abschnitt: a } of this.boote[bi]!) {
        const [von, bis] = [Math.max(x0, a.x), Math.min(x0 + b.laenge, a.x + a.w)];
        const da = bis > von && schneidet({ x: von, y: b.y - 22, w: bis - von, h: 44 }, sicht);
        img.setVisible(da);
        if (da) img.setPosition(b.x, b.y).setCrop((von - x0) * S, 0, (bis - von) * S, 44 * S);
        // Kielwasser hinter dem Heck
        const heck = b.x - (b.richtung * b.laenge) / 2;
        if (da) {
          for (let i = 1; i <= 4; i++) {
            const kx = heck - b.richtung * i * 11;
            if (kx > a.x + 8 && kx < a.x + a.w - 8) w.fillStyle(0xe8f6ff, 0.5 - i * 0.1).fillEllipse(kx, b.y, 5, 10 + i * 5);
          }
        }
      }
    });
    this.seeZeichnen(zeit, sicht);
    const hafen = this.hafen;
    if (!hafen) return;
    this.moewen.forEach((m, i) => {
      const p = moewe(zeit, i, hafen);
      // Meist gleiten sie, dazwischen ein paar Flügelschläge
      const schlag = (zeit + i * 71) % 260 < 70 && Math.floor(zeit / 7) % 2 === 1;
      m.setPosition(p.x, p.y).setRotation(p.winkel).setTexture(schlag ? 'gma-moewe-1' : 'gma-moewe-0');
    });
  }

  private seeZeichnen(zeit: number, sicht: Rect): void {
    const g = this.riemen.clear();
    const see = this.see;
    const da = !!see && schneidet(see, sicht);
    this.ruder.forEach((r) => r.setVisible(da));
    if (!see || !da) return;
    this.ruder.forEach((r, i) => {
      const p = ruderboot(zeit, i, see);
      r.setPosition(p.x, p.y).setRotation(p.winkel);
      zeichneRiemen(g, p, zeit, i);
    });
    // Badezone am Südstrand
    zeichneBadezone(g, see.x + 180, see.x + see.w - 180, see.y + see.h - 118, 1, zeit);
  }
}
