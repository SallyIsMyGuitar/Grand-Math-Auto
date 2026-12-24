/**
 * IM-1 – Darstellung der bewegten Wahrzeichen (Karussell, Riesenrad, Windrad, Mühlrad, Kran, Leuchtfeuer, Förderband).
 * Programmgesteuerte Canvas-Bilder in doppelter Auflösung, nur Farben der Palette v2, keine Asset-Dateien. Je Bild werden nur
 * die sichtbaren Wahrzeichen bewegt. Wer im System „Bewegung reduzieren“ eingestellt hat, sieht sie stehen.
 */
import type Phaser from 'phaser';
import { drehwinkel, kranStand, wahrzeichenRahmen, wahrzeichenVon, type Wahrzeichen } from '../../leben/wahrzeichen';
import type { WorldSpecV2 } from '../../world/spec/types';
import type { Rect } from '../../world/types';
import { canvasTextur } from '../canvasTextur';

const S = 2;
type Ctx = CanvasRenderingContext2D;

/** Über dem Boden, unter Figuren (4) und Fahrzeugen (5). */
const DACH_TIEFE = 2;
const SCHATTEN_TIEFE = 1.3;
/** Rotorblätter und Ausleger ragen über Figuren hinweg. */
const HOCH_TIEFE = 8;
const LICHT_TIEFE = 11;

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;
const KONTUR = '#2e2c36';
const CREME = '#fbf3de';
const BUNT = ['#dc3132', '#f8b425', '#4f8a2a', '#3a70c2', '#8e5cc4', '#ea6634'] as const;
const schneidet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function kreis(c: Ctx, x: number, y: number, r: number, fuell: string | null, rand?: string, breite = 1): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (fuell) {
    c.fillStyle = fuell;
    c.fill();
  }
  if (rand) {
    c.strokeStyle = rand;
    c.lineWidth = breite;
    c.stroke();
  }
}

function linie(c: Ctx, x0: number, y0: number, x1: number, y1: number, farbe: string, breite: number): void {
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.strokeStyle = farbe;
  c.lineWidth = breite;
  c.stroke();
}

/** Karussell von oben: Holzplattform mit acht Pferden, darüber das gestreifte Zeltdach mit Zierrand. */
function maleKarussell(c: Ctx, r: number, farbe: string): void {
  kreis(c, 0, 0, r - 1, '#a87c4e', KONTUR, 2);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 2 * Math.PI;
    linie(c, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, Math.cos(a) * (r - 3), Math.sin(a) * (r - 3), '#7a5434', 1);
  }
  for (let i = 0; i < 8; i++) {
    c.save();
    c.rotate((i / 8) * 2 * Math.PI);
    c.translate(r * 0.84, 0);
    // Pferd von oben: Körper, Sattel, Kopf und Schweif in Fahrtrichtung
    c.fillStyle = KONTUR;
    c.beginPath();
    c.ellipse(0, 0, 4.6, 9, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = i % 2 ? CREME : '#7a5434';
    c.beginPath();
    c.ellipse(0, 0, 3.4, 7.8, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(0, 9.5, 2.2, 4, 0, 0, Math.PI * 2);
    c.fill();
    linie(c, 0, -8, 0, -12, i % 2 ? '#d4ae6e' : KONTUR, 2);
    c.fillStyle = BUNT[i % BUNT.length]!;
    c.fillRect(-3.4, -3, 6.8, 5);
    c.restore();
  }
  const dach = r * 0.62;
  kreis(c, 1.5, 3, dach + 1, 'rgba(22,20,27,0.3)');
  // Zierrand: kleine Bögen unter dem Dachrand
  for (let i = 0; i < 32; i++) {
    const m = ((i + 0.5) / 32) * 2 * Math.PI;
    kreis(c, Math.cos(m) * dach, Math.sin(m) * dach, (dach * Math.PI) / 32, i % 4 < 2 ? farbe : CREME, KONTUR, 1);
  }
  for (let i = 0; i < 16; i++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, dach, (i / 8) * Math.PI, ((i + 1) / 8) * Math.PI);
    c.closePath();
    c.fillStyle = i % 2 ? CREME : farbe;
    c.fill();
  }
  for (let i = 0; i < 16; i++) linie(c, 0, 0, Math.cos((i / 8) * Math.PI) * dach, Math.sin((i / 8) * Math.PI) * dach, 'rgba(46,44,54,0.35)', 1);
  kreis(c, 0, 0, dach * 0.2, farbe, KONTUR, 2);
  kreis(c, 0, 0, dach * 0.09, '#f8b425', KONTUR, 1);
}

/** Radkranz mit Speichen (dreht sich); Gondeln und Stützen sind eigene Bilder. */
function maleRadkranz(c: Ctx, r: number): void {
  for (const [b, f] of [[7, KONTUR], [4, CREME]] as const) {
    kreis(c, 0, 0, r - 4, null, f, b);
    kreis(c, 0, 0, r * 0.72, null, f, b - 2);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * Math.PI;
      linie(c, 0, 0, Math.cos(a) * (r - 4), Math.sin(a) * (r - 4), f, b - 2.5);
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * 2 * Math.PI;
    kreis(c, Math.cos(a) * (r - 4), Math.sin(a) * (r - 4), 2, i % 2 ? '#f8b425' : '#dc3132');
  }
  kreis(c, 0, 0, 15, '#dc3132', KONTUR, 2);
  kreis(c, 0, 0, 6, '#f8b425', KONTUR, 1);
}

/** Zwei schräge Stützen von der Nabe zum Podest. */
function maleStuetzen(c: Ctx, r: number): void {
  for (const [b, f] of [[13, KONTUR], [9, '#75828f']] as const) for (const s of [-1, 1]) linie(c, 0, 0, s * r * 0.5, r + 16, f, b);
  for (const [b, f] of [[8, KONTUR], [5, '#75828f']] as const) linie(c, -r * 0.27, r * 0.62, r * 0.27, r * 0.62, f, b);
}

function maleGondel(c: Ctx, farbe: string): void {
  linie(c, 0, -13, 0, -4, KONTUR, 2);
  c.beginPath();
  c.roundRect(-11, -5, 22, 17, 5);
  c.fillStyle = KONTUR;
  c.fill();
  c.beginPath();
  c.roundRect(-9.5, 3, 19, 7.5, 3);
  c.fillStyle = farbe;
  c.fill();
  // Fahrgäste hinter der Brüstung, darüber das Dach
  c.fillStyle = '#c9edf0';
  c.fillRect(-9.5, -2, 19, 5);
  kreis(c, -4, 1, 2.6, '#ebc09b');
  kreis(c, 4, 1, 2.6, '#8d5a3b');
  c.beginPath();
  c.moveTo(-12.5, -3);
  c.lineTo(0, -11);
  c.lineTo(12.5, -3);
  c.closePath();
  c.fillStyle = farbe;
  c.fill();
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.2;
  c.stroke();
}

function maleRotor(c: Ctx, r: number, schatten: boolean): void {
  for (let i = 0; i < 3; i++) {
    c.save();
    c.rotate((i / 3) * 2 * Math.PI);
    c.beginPath();
    c.moveTo(0, -3);
    c.lineTo(r * 0.22, -8);
    c.lineTo(r - 2, -1.5);
    c.lineTo(r - 2, 1.5);
    c.lineTo(r * 0.22, 4);
    c.lineTo(0, 3);
    c.closePath();
    c.fillStyle = schatten ? '#16141b' : CREME;
    c.fill();
    if (!schatten) {
      c.fillStyle = '#c9c1ba';
      c.beginPath();
      c.moveTo(2, 1);
      c.lineTo(r - 4, 0.5);
      c.lineTo(r * 0.22, 4);
      c.closePath();
      c.fill();
      c.fillStyle = '#dc3132';
      c.fillRect(r - 16, -2.6, 9, 4.6);
      c.beginPath();
      c.moveTo(0, -3);
      c.lineTo(r * 0.22, -8);
      c.lineTo(r - 2, -1.5);
      c.lineTo(r - 2, 1.5);
      c.lineTo(r * 0.22, 4);
      c.lineTo(0, 3);
      c.closePath();
      c.strokeStyle = KONTUR;
      c.lineWidth = 1.2;
      c.stroke();
    }
    c.restore();
  }
  if (!schatten) kreis(c, 0, 0, 7, '#dc3132', KONTUR, 2);
}

function maleMuehlrad(c: Ctx, r: number): void {
  kreis(c, 0, 0, r - 4, '#5f8fae', KONTUR, 9);
  kreis(c, 0, 0, r - 4, null, '#7a5434', 6);
  for (let i = 0; i < 8; i++) {
    c.save();
    c.rotate((i / 8) * 2 * Math.PI);
    linie(c, 0, 0, r - 5, 0, '#a87c4e', 4);
    c.fillStyle = KONTUR;
    c.fillRect(r - 12, -5, 13, 10);
    c.fillStyle = '#a87c4e';
    c.fillRect(r - 11, -4, 11, 8);
    c.restore();
  }
  kreis(c, 0, 0, 8, '#4e3524', KONTUR, 1.5);
}

/** Ausleger nach rechts, Gegengewicht links, Führerhaus über der Drehachse. */
function maleAusleger(c: Ctx, r: number, farbe: string, schatten: boolean): void {
  if (schatten) {
    c.fillStyle = '#16141b';
    c.fillRect(-34, -6, r + 34, 12);
    return;
  }
  c.fillStyle = KONTUR;
  c.fillRect(-36, -7, r + 37, 14);
  c.fillStyle = farbe;
  c.fillRect(-34, -5, r + 33, 3);
  c.fillRect(-34, 2, r + 33, 3);
  for (let x = 14; x < r - 4; x += 12) {
    linie(c, x, -4, x + 6, 4, farbe, 1.8);
    linie(c, x + 6, 4, x + 12, -4, farbe, 1.8);
  }
  c.fillStyle = '#5e5e68';
  c.fillRect(-35, -10, 16, 20);
  c.strokeStyle = KONTUR;
  c.lineWidth = 1.5;
  c.strokeRect(-35, -10, 16, 20);
  c.beginPath();
  c.roundRect(-12, -12, 26, 24, 4);
  c.fillStyle = farbe;
  c.fill();
  c.stroke();
  c.fillStyle = '#3bbfd6';
  c.fillRect(7, -8, 5, 16);
}

/** Lichtkegel nach rechts, nach außen verblassend. */
function maleKegel(c: Ctx, r: number): void {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, 'rgba(255,243,176,0.62)');
  g.addColorStop(0.35, 'rgba(255,243,176,0.3)');
  g.addColorStop(1, 'rgba(255,243,176,0)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, r, -0.17, 0.17);
  c.closePath();
  c.fill();
}

function maleBand(c: Ctx, r: number, breite: number): void {
  c.fillStyle = KONTUR;
  c.fillRect(0, -breite / 2 - 2, r, breite + 4);
  c.fillStyle = '#5e5e68';
  c.fillRect(1, -breite / 2, r - 2, breite);
  c.fillStyle = '#f8b425';
  for (const y of [-breite / 2 - 1, breite / 2 - 1]) c.fillRect(0, y, r, 2);
}

/** Bild mit dem Drehpunkt in der Mitte (`links`: Drehpunkt am linken Rand). */
function bild(scene: Phaser.Scene, key: string, w: number, h: number, links: boolean, male: (c: Ctx) => void): Phaser.GameObjects.Image {
  if (!scene.textures.exists(key)) {
    canvasTextur(scene, key, Math.ceil(w * S), Math.ceil(h * S), (c) => {
      c.scale(S, S);
      c.translate(links ? 0 : w / 2, h / 2);
      male(c);
    });
  }
  return scene.add.image(0, 0, key).setScale(1 / S).setOrigin(links ? 0 : 0.5, 0.5);
}

interface Ansicht {
  readonly w: Wahrzeichen;
  readonly rahmen: Rect;
  readonly teile: (Phaser.GameObjects.Image | Phaser.GameObjects.Graphics)[];
  readonly bewege: (steps: number) => void;
}

export class WahrzeichenView {
  private readonly ansichten: Ansicht[];
  private readonly ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(scene: Phaser.Scene, spec: WorldSpecV2) {
    this.ansichten = wahrzeichenVon(spec).map((w) => ({ w, rahmen: wahrzeichenRahmen(w), ...bauen(scene, w) }));
  }

  update(steps: number, sicht: Rect): void {
    for (const a of this.ansichten) {
      const da = schneidet(a.rahmen, sicht);
      for (const t of a.teile) t.setVisible(da);
      if (da) a.bewege((this.ruhig ? 0 : steps) + a.w.versatz);
    }
  }
}

function bauen(scene: Phaser.Scene, w: Wahrzeichen): Pick<Ansicht, 'teile' | 'bewege'> {
  const { x, y, r } = w;
  const key = `gma-wz-${w.art}-${Math.round(r)}-${w.farbe.toString(16)}`;
  const d = 2 * r + 8;
  switch (w.art) {
    case 'karussell': {
      const rad = bild(scene, key, d, d, false, (c) => maleKarussell(c, r, css(w.farbe))).setPosition(x, y).setDepth(DACH_TIEFE);
      // Zwei gemalte Lampenkränze im Wechsel statt Vektorkreisen, die in jedem Bild neu zerlegt würden
      const lampen = [0, 1].map((neu) =>
        bild(scene, `${key}-lampen-${neu}`, r * 1.1 + 8, r * 1.1 + 8, false, (c) => {
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * 2 * Math.PI;
            kreis(c, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 2, i % 2 === neu ? '#f8b425' : CREME);
          }
        }).setPosition(x, y).setDepth(DACH_TIEFE + 0.1),
      );
      return {
        teile: [rad, ...lampen],
        bewege: (steps) => {
          rad.setRotation(drehwinkel('karussell', steps));
          lampen.forEach((l, i) => l.setVisible(Math.floor(steps / 45) % 2 === i));
        },
      };
    }
    case 'riesenrad': {
      const stuetzen = bild(scene, `${key}-stuetzen`, r + 20, r + 32, false, (c) => {
        // Nur der bemalte Teil unterhalb der Nabe
        c.translate(0, -(r + 32) / 2 + 8);
        maleStuetzen(c, r);
      }).setPosition(x, y + (r + 32) / 2 - 8).setDepth(DACH_TIEFE);
      const kranz = bild(scene, key, d, d, false, (c) => maleRadkranz(c, r)).setPosition(x, y).setDepth(DACH_TIEFE + 0.1);
      const gondeln = Array.from({ length: 12 }, (_, i) =>
        bild(scene, `gma-wz-gondel-${i % BUNT.length}`, 28, 30, false, (c) => maleGondel(c, BUNT[i % BUNT.length]!)).setDepth(DACH_TIEFE + 0.2),
      );
      return {
        teile: [stuetzen, kranz, ...gondeln],
        bewege: (steps) => {
          const a = drehwinkel('riesenrad', steps);
          kranz.setRotation(a);
          // Die Gondeln hängen immer senkrecht unter ihrem Aufhängepunkt und pendeln leicht.
          gondeln.forEach((g, i) => {
            const q = a + (i / 12) * 2 * Math.PI;
            g.setPosition(x + Math.cos(q) * (r - 4), y + Math.sin(q) * (r - 4) + 11).setRotation(Math.sin(steps / 50 + i) * 0.06);
          });
        },
      };
    }
    case 'windrad': {
      const schatten = bild(scene, `${key}-schatten`, d, d, false, (c) => maleRotor(c, r, true)).setPosition(x + 16, y + 26).setDepth(SCHATTEN_TIEFE).setAlpha(0.18);
      const rotor = bild(scene, key, d, d, false, (c) => maleRotor(c, r, false)).setPosition(x, y).setDepth(HOCH_TIEFE);
      return {
        teile: [schatten, rotor],
        bewege: (steps) => {
          const a = drehwinkel('windrad', steps);
          schatten.setRotation(a);
          rotor.setRotation(a);
        },
      };
    }
    case 'muehlrad': {
      const rad = bild(scene, key, d, d, false, (c) => maleMuehlrad(c, r)).setPosition(x, y).setDepth(DACH_TIEFE);
      const gischt = scene.add.graphics().setDepth(DACH_TIEFE + 0.1);
      return {
        teile: [rad, gischt],
        bewege: (steps) => {
          rad.setRotation(drehwinkel('muehlrad', steps));
          gischt.clear();
          for (let i = 0; i < 9; i++) {
            const f = ((steps + i * 13) % 60) / 60;
            gischt.fillStyle(0xfbf3de, 0.85 * (1 - f)).fillCircle(x + r + f * 26, y - 16 + i * 4 + Math.sin(i * 2.4) * 5, 1.4 + f * 2.2);
          }
        },
      };
    }
    case 'kran': {
      const b = r + 40;
      const h = 30;
      const schatten = bild(scene, `${key}-schatten`, 2 * b, h, false, (c) => maleAusleger(c, r, css(w.farbe), true)).setPosition(x + 10, y + 20).setDepth(SCHATTEN_TIEFE).setAlpha(0.2);
      const seil = scene.add.graphics().setDepth(HOCH_TIEFE - 0.1);
      const arm = bild(scene, key, 2 * b, h, false, (c) => maleAusleger(c, r, css(w.farbe), false)).setPosition(x, y).setDepth(HOCH_TIEFE);
      return {
        teile: [schatten, seil, arm],
        bewege: (steps) => {
          const s = kranStand(steps, w.von, w.nach);
          schatten.setRotation(s.winkel);
          arm.setRotation(s.winkel);
          // Von oben gesehen: Je tiefer die Last, desto weiter rückt sie nach unten rechts zu ihrem Schatten.
          const [hx, hy] = [x + Math.cos(s.winkel) * (r - 8), y + Math.sin(s.winkel) * (r - 8)];
          const [lx, ly] = [hx + 3 + s.seil * 5, hy + 8 + s.seil * 12];
          seil.clear();
          seil.fillStyle(0x16141b, 0.22).fillRect(hx - 4, hy + 14, 28, 16);
          seil.lineStyle(1.4, 0x2e2c36, 1).lineBetween(hx, hy, lx, ly);
          if (s.last) {
            seil.fillStyle(0x2e2c36, 1).fillRect(lx - 15, ly - 1, 30, 16);
            seil.fillStyle(0xea6634, 1).fillRect(lx - 14, ly, 28, 14);
            for (let i = -10; i < 14; i += 6) seil.fillStyle(0x9a3324, 1).fillRect(lx + i, ly + 1, 1.5, 12);
          } else seil.fillStyle(0x2e2c36, 1).fillRect(lx - 3, ly, 6, 4);
        },
      };
    }
    case 'leuchtfeuer': {
      const kegel = bild(scene, key, r, r * 0.4, true, (c) => maleKegel(c, r)).setPosition(x, y).setDepth(LICHT_TIEFE);
      const lampe = scene.add.graphics().setDepth(LICHT_TIEFE);
      lampe.fillStyle(0xfff3b0, 0.35).fillCircle(x, y, 26).fillStyle(0x2e2c36, 1).fillCircle(x, y, 13).fillStyle(0xf8b425, 1).fillCircle(x, y, 11).fillStyle(0xfbf3de, 1).fillCircle(x - 2, y - 2, 6);
      return { teile: [kegel, lampe], bewege: (steps) => kegel.setRotation(drehwinkel('leuchtfeuer', steps)) };
    }
    case 'foerderband': {
      const breite = 16;
      const schatten = scene.add.graphics().setDepth(SCHATTEN_TIEFE);
      const [ex, ey] = [x + Math.cos(w.von) * r, y + Math.sin(w.von) * r];
      schatten.lineStyle(breite, 0x16141b, 0.2).lineBetween(x + 8, y + 16, ex + 4, ey + 10);
      const band = bild(scene, key, r, breite + 6, true, (c) => maleBand(c, r, breite)).setPosition(x, y).setRotation(w.von).setDepth(HOCH_TIEFE - 0.2);
      const kies = scene.add.graphics().setDepth(HOCH_TIEFE - 0.1);
      return {
        teile: [schatten, band, kies],
        bewege: (steps) => {
          kies.clear();
          const abstand = 13;
          const versatz = (steps * 0.35) % abstand;
          for (let i = 0; i * abstand + versatz < r - 4; i++) {
            const t = i * abstand + versatz;
            const q = ((i * 7 + Math.floor((steps * 0.35) / abstand) * -7) % 5) - 2;
            kies.fillStyle(0x7a5434, 1).fillCircle(x + Math.cos(w.von) * t - Math.sin(w.von) * q, y + Math.sin(w.von) * t + Math.cos(w.von) * q, 4.4);
            kies.fillStyle(0xd4ae6e, 1).fillCircle(x + Math.cos(w.von) * t - Math.sin(w.von) * q - 0.8, y + Math.sin(w.von) * t + Math.cos(w.von) * q - 0.8, 3);
          }
          // Kies rieselt am Bandende auf die Halde.
          for (let i = 0; i < 5; i++) {
            const f = ((steps + i * 9) % 45) / 45;
            kies.fillStyle(0xd4ae6e, 1 - f * 0.6).fillCircle(ex + Math.sin(i * 2.1) * 5, ey + f * 18, 2);
          }
        },
      };
    }
  }
}
