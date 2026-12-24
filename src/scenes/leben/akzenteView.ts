/**
 * ZB – Darstellung der kleinen Akzente Zahlenheims (leben/akzente.ts). Stehendes sind Canvas-Bilder in doppelter Auflösung,
 * die nur im Bildausschnitt gezeichnet werden; Bewegtes sind wenige Vektorformen, ebenfalls nur im Ausschnitt.
 * Palette v2, keine Asset-Dateien. „Bewegung reduzieren“ hält alles an.
 */
import type Phaser from 'phaser';
import { akzente, type AkzentArt, type Akzente } from '../../leben/akzente';
import type { WorldSpecV2 } from '../../world/spec/types';
import type { Rect } from '../../world/types';
import { PALETTE_V2 as P } from '../chunks/palette';
import { canvasTextur } from '../canvasTextur';
import { nurImAusschnitt, umkreis } from '../sichtpruefung';
import { textur } from './flussView';

const S = 2;
type Ctx = CanvasRenderingContext2D;
/** Auf dem Boden, unter Figuren (4). */
const BODEN = 1.3;
/** Über der Spielfigur (10), unter Vögeln (12). */
const HOCH = 10.5;
const WIMPEL = [P.R3, P.A1, P.W2, P.G3] as const;
const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

function oval(c: Ctx, x: number, y: number, rx: number, ry: number, farbe: number): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = hex(farbe);
  c.fill();
}

function kasten(c: Ctx, x: number, y: number, w: number, h: number, r: number, farbe: number, rand = true): void {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = hex(farbe);
  c.fill();
  if (!rand) return;
  c.strokeStyle = hex(P.N1);
  c.lineWidth = 0.9;
  c.stroke();
}

function schatten(c: Ctx, x: number, y: number, rx: number, ry: number): void {
  c.globalAlpha = 0.25;
  oval(c, x, y, rx, ry, P.N0);
  c.globalAlpha = 1;
}

/** Zwei Holzkisten übereinander, gefüllt mit runden Früchten. */
function obst(c: Ctx): void {
  schatten(c, 1, 3, 9, 13);
  for (const [y, a, b] of [[-12, P.A2, P.R4], [1, P.G5, P.A1]] as const) {
    kasten(c, -8, y, 16, 11, 1.5, P.E2);
    for (let i = 0; i < 6; i++) oval(c, -4.8 + (i % 3) * 4.8, y + 3.6 + Math.floor(i / 3) * 4, 2.2, 2.1, i % 2 ? a : b);
  }
}

/** Tischchen mit Käselaiben, einer angeschnitten. */
function kaese(c: Ctx): void {
  schatten(c, 1, 3, 9, 12);
  kasten(c, -8, -11, 16, 23, 2, P.E3);
  oval(c, 0, -5, 5.6, 4.8, P.E2);
  oval(c, 0, -5.8, 5.6, 4.6, P.A1);
  oval(c, 0, 5.6, 5.6, 4.8, P.E2);
  oval(c, 0, 4.8, 5.6, 4.6, P.N7);
  c.beginPath();
  c.moveTo(0, 4.8);
  c.arc(0, 4.8, 6, -0.5, 0.6);
  c.closePath();
  c.fillStyle = hex(P.E3);
  c.fill();
}

/** Drei Eimer mit Schnittblumen. */
function blumen(c: Ctx): void {
  for (const [x, y, f] of [[-4, -8, P.A7], [4, -1, P.A1], [-4, 7, P.A2]] as const) {
    schatten(c, x + 1, y + 2, 5.5, 4.5);
    oval(c, x, y, 5, 4.6, P.B2);
    oval(c, x, y - 0.6, 4.2, 3.8, P.G3);
    for (let i = 0; i < 5; i++) oval(c, x + Math.cos(i * 1.26) * 2.6, y - 0.8 + Math.sin(i * 1.26) * 2.3, 1.5, 1.5, f);
    oval(c, x, y - 0.8, 1.3, 1.3, P.N8);
  }
}

/** Honiggläser auf einem schmalen Brett. */
function honig(c: Ctx): void {
  schatten(c, 1, 2, 6, 12);
  kasten(c, -5, -11, 10, 22, 1.5, P.E3);
  for (let i = 0; i < 3; i++) {
    kasten(c, -3, -9 + i * 7, 6, 5, 1.4, P.A6);
    kasten(c, -3, -9.6 + i * 7, 6, 1.8, 0.8, P.N8, false);
  }
}

/** Offene Gewürzsäcke. */
function gewuerze(c: Ctx): void {
  for (const [x, y, f] of [[-3, -8, P.R4], [4, -1, P.A1], [-3, 6, P.G3]] as const) {
    schatten(c, x + 1, y + 2, 6, 5);
    oval(c, x, y, 5.6, 5, P.E4);
    oval(c, x, y - 0.6, 3.9, 3.3, f);
  }
}

/** Stoffballen, aufrecht nebeneinander gelegt. */
function stoffe(c: Ctx): void {
  schatten(c, 1, 3, 9, 12);
  for (const [i, f] of [P.A4, P.N8, P.A5, P.R3].entries()) {
    kasten(c, -8, -12 + i * 6, 16, 5.4, 2.4, f);
    oval(c, 7, -9.3 + i * 6, 1.4, 1.9, P.E4);
  }
}

/** Sonnenschirm von oben mit zwei Stühlen, die darunter hervorschauen. */
function schirm(c: Ctx): void {
  schatten(c, 3, 4, 15, 14);
  for (const x of [-14, 9]) kasten(c, x, -3, 5, 6, 1.5, P.E3);
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 13, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
    c.closePath();
    c.fillStyle = hex(i % 2 ? P.N8 : P.A7);
    c.fill();
  }
  c.beginPath();
  c.arc(0, 0, 13, 0, Math.PI * 2);
  c.strokeStyle = hex(P.N1);
  c.lineWidth = 0.9;
  c.stroke();
  oval(c, 0, 0, 1.8, 1.8, P.E2);
}

/** Beet am Fuß des Maibaums mit langem Schatten nach rechts unten. */
function maibaumFuss(c: Ctx): void {
  c.globalAlpha = 0.18;
  c.strokeStyle = hex(P.N0);
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(42, 20);
  c.stroke();
  c.globalAlpha = 1;
  oval(c, 0, 1, 13, 8.5, P.S2);
  oval(c, 0, 0, 11.5, 7.2, P.G3);
  for (let i = 0; i < 9; i++) oval(c, Math.cos(i * 0.7) * 8.6, Math.sin(i * 0.7) * 5, 1.5, 1.4, [P.A2, P.N8, P.A1][i % 3]!);
}

/** Maibaum, weiß-blau gewunden, mit Kranz, Zunfttafeln und Tannenspitze. Ursprung in der Bildmitte, Fuß 62 px darunter. */
function maibaum(c: Ctx): void {
  const fuss = 62;
  const kopf = -48;
  c.save();
  c.beginPath();
  c.rect(-2.6, kopf, 5.2, fuss - kopf);
  c.fillStyle = hex(P.N8);
  c.fill();
  c.clip();
  c.strokeStyle = hex(P.A4);
  c.lineWidth = 4;
  for (let y = kopf - 6; y < fuss + 8; y += 11) {
    c.beginPath();
    c.moveTo(-5, y + 5);
    c.lineTo(5, y - 1);
    c.stroke();
  }
  c.restore();
  c.strokeStyle = hex(P.N1);
  c.lineWidth = 0.9;
  c.strokeRect(-2.6, kopf, 5.2, fuss - kopf);
  // Tafeln an Querhölzern
  for (const [y, l, f1, f2] of [[2, 17, P.R3, P.G3], [20, 13, P.A1, P.W2]] as const) {
    c.strokeStyle = hex(P.E1);
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-l, y);
    c.lineTo(l, y);
    c.stroke();
    for (const [x, f] of [[-l, f1], [l, f2]] as const) {
      kasten(c, x - 4.5, y + 1, 9, 8.5, 1.5, f);
      oval(c, x, y + 5.2, 2, 2, P.N8);
    }
  }
  // Kranz mit Bändern
  c.beginPath();
  c.ellipse(0, -18, 13, 5, 0, 0, Math.PI * 2);
  c.strokeStyle = hex(P.G2);
  c.lineWidth = 4.4;
  c.stroke();
  c.strokeStyle = hex(P.G4);
  c.lineWidth = 1.4;
  c.stroke();
  for (const [x, f] of [[-12, P.A2], [-6, P.N8], [6, P.A4], [12, P.A1]] as const) kasten(c, x - 1, -15, 2, 8, 0.8, f, false);
  // Spitze
  for (const [y, r] of [[kopf + 8, 8], [kopf + 1, 6], [kopf - 5, 4]] as const) {
    c.beginPath();
    c.moveTo(-r, y);
    c.lineTo(0, y - 11);
    c.lineTo(r, y);
    c.closePath();
    c.fillStyle = hex(P.G3);
    c.fill();
    c.strokeStyle = hex(P.G1);
    c.lineWidth = 0.8;
    c.stroke();
  }
}

interface Bild {
  readonly key: string;
  readonly w: number;
  readonly h: number;
  readonly tiefe: number;
  readonly male: (c: Ctx) => void;
  /** Versatz der Bildmitte gegenüber dem Punkt des Akzents. */
  readonly dy?: number;
}

const BILDER: Readonly<Record<AkzentArt, readonly Bild[]>> = {
  'waren-obst': [{ key: 'obst', w: 24, h: 34, tiefe: BODEN, male: obst }],
  'waren-kaese': [{ key: 'kaese', w: 24, h: 34, tiefe: BODEN, male: kaese }],
  'waren-blumen': [{ key: 'blumen', w: 24, h: 34, tiefe: BODEN, male: blumen }],
  'waren-honig': [{ key: 'honig', w: 18, h: 30, tiefe: BODEN, male: honig }],
  'waren-gewuerze': [{ key: 'gewuerze', w: 24, h: 34, tiefe: BODEN, male: gewuerze }],
  'waren-stoffe': [{ key: 'stoffe', w: 24, h: 34, tiefe: BODEN, male: stoffe }],
  schirm: [{ key: 'schirm', w: 38, h: 38, tiefe: HOCH, male: schirm }],
  maibaum: [
    { key: 'maibaum-fuss', w: 100, h: 56, tiefe: BODEN, male: maibaumFuss },
    { key: 'maibaum', w: 48, h: 130, tiefe: HOCH, male: maibaum, dy: -62 },
  ],
};

export class AkzenteView {
  private readonly brunnen: Phaser.GameObjects.Image | null;
  private readonly ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(scene: Phaser.Scene, spec: WorldSpecV2, glatt: boolean) {
    const a: Akzente = akzente(spec);
    for (const d of a.dinge) {
      for (const b of BILDER[d.art]) {
        const img = scene.add.image(d.x, d.y + (b.dy ?? 0), textur(scene, `gma-akzent-${b.key}`, b.w, b.h, b.male)).setScale(1 / S).setDepth(b.tiefe);
        nurImAusschnitt(img, { x: -b.w / 2, y: -b.h / 2, w: b.w, h: b.h });
      }
    }
    for (const [[x0, y0], [x1, y1]] of a.wimpel) this.kette(scene, x0, y0, x1, y1);
    // Im Pixel-Stil sprudelt der Brunnen bereits als Sprite.
    this.brunnen = a.brunnen && glatt ? this.brunnenBild(scene, a.brunnen) : null;
  }

  /** Wimpelkette als ein Bild: hängt durch und wirft keinen Schatten. */
  private kette(scene: Phaser.Scene, x0: number, y0: number, x1: number, y1: number): void {
    const [w, h] = [Math.abs(x1 - x0) + 8, Math.abs(y1 - y0) + 36];
    const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14));
    const lage = (u: number): [number, number] => [(u - 0.5) * (x1 - x0), (u - 0.5) * (y1 - y0) - 8 + Math.sin(u * Math.PI) * 12];
    const key = textur(scene, `gma-akzent-wimpel-${Math.round(w)}-${Math.round(h)}`, w, h, (c) => {
      c.strokeStyle = hex(P.N1);
      c.lineWidth = 1.2;
      c.beginPath();
      for (let i = 0; i <= n; i++) c.lineTo(...lage(i / n));
      c.stroke();
      for (let i = 0; i < n; i++) {
        const [xa, ya] = lage((i + 0.15) / n);
        const [xb, yb] = lage((i + 0.85) / n);
        c.beginPath();
        c.moveTo(xa, ya);
        c.lineTo(xb, yb);
        c.lineTo((xa + xb) / 2, (ya + yb) / 2 + 11);
        c.closePath();
        c.fillStyle = hex(WIMPEL[i % WIMPEL.length]!);
        c.fill();
        c.strokeStyle = 'rgba(46,44,54,0.45)';
        c.lineWidth = 0.7;
        c.stroke();
      }
    });
    const img = scene.add.image((x0 + x1) / 2, (y0 + y1) / 2 + 8, key).setScale(1 / S).setDepth(HOCH);
    nurImAusschnitt(img, { x: -w / 2, y: -h / 2, w, h });
  }

  private brunnenBild(scene: Phaser.Scene, r: Rect): Phaser.GameObjects.Image {
    const m = BRUNNEN_MASS;
    const key = 'gma-akzent-brunnen';
    if (!scene.textures.exists(key)) {
      const tex = canvasTextur(scene, key, m * S * BRUNNEN_BILDER, m * S, (c) => {
        for (let i = 0; i < BRUNNEN_BILDER; i++) {
          c.setTransform(S, 0, 0, S, (i + 0.5) * m * S, (m * S) / 2);
          wasserspiel(c, i);
        }
      });
      for (let i = 0; i < BRUNNEN_BILDER; i++) tex?.add(String(i), 0, i * m * S, 0, m * S, m * S);
    }
    return nurImAusschnitt(scene.add.image(r.x + r.w / 2, r.y + r.h / 2, key, '0').setScale(1 / S).setDepth(BODEN), umkreis(m / 2));
  }

  update(steps: number): void {
    const zeit = this.ruhig ? 0 : steps;
    this.brunnen?.setFrame(String(Math.floor(zeit / BRUNNEN_SCHRITTE) % BRUNNEN_BILDER));
  }
}

/** Das Wasserspiel wiederholt sich nach 48 Schritten und liegt als zwölf fertige Bilder in einer Textur. */
const BRUNNEN_BILDER = 12;
const BRUNNEN_SCHRITTE = 4;
const BRUNNEN_MASS = 48;

/** Acht Strahlen fallen von der Mitte ins Becken, ein Ring läuft aus. */
function wasserspiel(c: Ctx, bild: number): void {
  const zeit = bild / BRUNNEN_BILDER;
  c.globalAlpha = 0.55 * (1 - zeit);
  c.beginPath();
  c.arc(0, 0, 8 + zeit * 9, 0, Math.PI * 2);
  c.strokeStyle = hex(P.N8);
  c.lineWidth = 1;
  c.stroke();
  for (let i = 0; i < 8; i++) {
    const w = (i * Math.PI) / 4 + Math.PI / 8;
    for (let k = 0; k < 3; k++) {
      const p = (zeit + (i * 7) / 48 + k / 3) % 1;
      c.globalAlpha = 0.95 - p * 0.45;
      oval(c, Math.cos(w) * (3 + p * 11), Math.sin(w) * (3 + p * 11) - Math.sin(p * Math.PI) * 7, 1.5, 1.5, P.N8);
    }
  }
  c.globalAlpha = 1;
  oval(c, 0, -4 - Math.abs(Math.sin(zeit * Math.PI * 2)) * 1.5, 2.6, 2.6, P.W4);
}
