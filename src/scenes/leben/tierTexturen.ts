/**
 * BE-1 – Tierbilder als Canvas-Texturen (vierfache Auflösung, wie die Figuren des glatten Stils), programmgesteuert ohne
 * Asset-Datei. Seitenansicht nach rechts; nach links wird gespiegelt. Bilder je Art: `steh`, `lauf0`, `lauf1`, `grasen`.
 */
import Phaser from 'phaser';
import type { TierArt } from '../../leben';

const S = 4;
export const TIER_BILDER = ['steh', 'lauf0', 'lauf1', 'grasen'] as const;
export type TierBild = (typeof TIER_BILDER)[number];

/** Bildgröße in Weltpixeln je Art (Mittelpunkt = Tiermitte). */
export const TIER_GROESSE: Readonly<Record<TierArt, { w: number; h: number }>> = {
  kuh: { w: 30, h: 24 },
  schaf: { w: 20, h: 16 },
  ente: { w: 12, h: 10 },
  hund: { w: 16, h: 13 },
  reh: { w: 26, h: 24 },
};

export const tierTextur = (art: TierArt, variante: number): string => `gma-tier-${art}-${variante}`;
/** Farbvarianten je Art. */
export const TIER_VARIANTEN: Readonly<Record<TierArt, number>> = { kuh: 2, schaf: 1, ente: 2, hund: 1, reh: 2 };

type Ctx = CanvasRenderingContext2D;

function ellipse(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rot = 0): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function bein(c: Ctx, x: number, y: number, len: number, w: number, color: string, schwung: number): void {
  c.save();
  c.translate(x, y);
  c.rotate(schwung);
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(-w / 2, 0, w, len, w / 2);
  c.fill();
  c.restore();
}

/** Schwung der Beine je Bild (vorn/hinten gegenläufig). */
const SCHWUNG: Record<TierBild, number> = { steh: 0, lauf0: 0.35, lauf1: -0.35, grasen: 0 };

function schatten(c: Ctx, w: number, h: number): void {
  ellipse(c, w / 2, h - 2, w * 0.38, 2.2, 'rgba(30,40,20,0.25)');
}

function kuh(c: Ctx, b: TierBild, v: number): void {
  const { w, h } = TIER_GROESSE.kuh;
  schatten(c, w, h);
  const s = SCHWUNG[b];
  const fell = '#f4efe6';
  const fleck = v === 0 ? '#3b2e28' : '#8a5530';
  for (const [x, sw] of [[8, s], [11, -s], [19, -s], [22, s]] as const) bein(c, x, 14, 7.5, 2.6, '#d9d0c2', sw);
  ellipse(c, 15, 12, 10, 5.6, fell);
  ellipse(c, 11, 10.5, 3.6, 2.6, fleck, 0.3);
  ellipse(c, 18.5, 13.5, 3, 2.1, fleck, -0.4);
  ellipse(c, 15.5, 9, 1.8, 1.4, fleck);
  // Euter und Schwanz
  ellipse(c, 13, 17, 2.2, 1.4, '#f0a8a8');
  c.strokeStyle = '#d9d0c2';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(5.3, 10.5);
  c.quadraticCurveTo(3.2, 13, 4, 16.5);
  c.stroke();
  ellipse(c, 4, 16.8, 0.9, 1.3, fleck);
  // Kopf (beim Grasen tief)
  const ky = b === 'grasen' ? 16.5 : 9;
  const kx = b === 'grasen' ? 25.5 : 26;
  c.strokeStyle = fell;
  c.lineWidth = 3.6;
  c.beginPath();
  c.moveTo(22, 10.5);
  c.lineTo(kx - 1.5, ky);
  c.stroke();
  ellipse(c, kx, ky, 3.4, 2.7, fell);
  ellipse(c, kx + 2.2, ky + 1, 1.8, 1.6, '#e8b4a6');
  ellipse(c, kx - 1.8, ky - 2.6, 1.3, 0.7, '#e9e1cf', -0.5);
  ellipse(c, kx + 0.4, ky - 0.6, 0.6, 0.6, '#1b1714');
}

function schaf(c: Ctx, b: TierBild): void {
  const { w, h } = TIER_GROESSE.schaf;
  schatten(c, w, h);
  const s = SCHWUNG[b];
  for (const [x, sw] of [[6, s], [8, -s], [13, -s], [15, s]] as const) bein(c, x, 10, 4.5, 1.6, '#3a3230', sw);
  // Wolle aus mehreren Kreisen
  for (const [x, y, r] of [[6, 8, 3.6], [9.5, 6.6, 3.8], [13, 7, 3.6], [15, 9, 3.2], [10, 10, 3.6], [6.5, 10.4, 2.8]] as const) ellipse(c, x, y, r, r, '#f6f2ea');
  for (const [x, y] of [[8, 6], [12, 8], [14.5, 6.5]] as const) ellipse(c, x, y, 1.1, 1.1, '#e4ddd0');
  const ky = b === 'grasen' ? 11.5 : 7;
  ellipse(c, 17, ky, 2.4, 2, '#3a3230');
  ellipse(c, 15.6, ky - 1.8, 1.1, 0.6, '#3a3230', -0.4);
  ellipse(c, 17.4, ky - 0.4, 0.45, 0.45, '#f6f2ea');
}

function ente(c: Ctx, b: TierBild, v: number): void {
  // Schwimmend: nur der Körper über dem Wasser, kleine Wellen hinter ihr.
  c.strokeStyle = 'rgba(255,255,255,0.55)';
  c.lineWidth = 0.6;
  const welle = b === 'lauf0' ? 0.6 : b === 'lauf1' ? -0.6 : 0;
  c.beginPath();
  c.moveTo(1, 8.2 + welle * 0.3);
  c.quadraticCurveTo(3, 7.2 + welle, 5, 8.2);
  c.stroke();
  const koerper = v === 0 ? '#8a6a48' : '#f3efe3';
  ellipse(c, 6, 7, 4.2, 2.3, koerper);
  ellipse(c, 5.4, 6.4, 2.4, 1.3, v === 0 ? '#6f5236' : '#e2dccb');
  const ky = b === 'grasen' ? 7.2 : 3.6;
  ellipse(c, 9.2, ky, 1.9, 1.7, v === 0 ? '#2f6b45' : '#f3efe3');
  c.fillStyle = '#f0a020';
  c.beginPath();
  c.moveTo(10.8, ky - 0.2);
  c.lineTo(12, ky + 0.4);
  c.lineTo(10.8, ky + 0.8);
  c.fill();
  ellipse(c, 9.6, ky - 0.4, 0.4, 0.4, '#111');
}

function hund(c: Ctx, b: TierBild): void {
  const { w, h } = TIER_GROESSE.hund;
  schatten(c, w, h);
  const s = SCHWUNG[b] * 1.4;
  const fell = '#b57a3e';
  for (const [x, sw] of [[4.5, s], [6, -s], [10.5, -s], [12, s]] as const) bein(c, x, 7.5, 4, 1.4, '#9a6431', sw);
  ellipse(c, 8, 7, 5, 2.6, fell);
  // Schwanz wedelt
  c.strokeStyle = fell;
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(3.2, 6.4);
  c.lineTo(1.2, b === 'lauf1' ? 2.6 : 3.8);
  c.stroke();
  const ky = b === 'grasen' ? 8.6 : 4.4;
  ellipse(c, 13, ky, 2.5, 2.1, fell);
  ellipse(c, 15, ky + 0.8, 1.2, 0.9, '#9a6431');
  ellipse(c, 15.8, ky + 0.5, 0.5, 0.5, '#1b1714');
  ellipse(c, 12, ky - 0.5, 1, 1.8, '#7a4a22', 0.4);
  ellipse(c, 13.5, ky - 0.4, 0.45, 0.45, '#1b1714');
  // Halsband
  c.fillStyle = '#c0392b';
  c.fillRect(10.8, 5.2, 0.9, 2.4);
}

/** Reh (Variante 0) bzw. Rehbock mit kleinem Gehörn (Variante 1). */
function reh(c: Ctx, b: TierBild, v: number): void {
  const { w, h } = TIER_GROESSE.reh;
  schatten(c, w, h);
  const s = SCHWUNG[b] * 1.5;
  const fell = '#a87c4e';
  for (const [x, sw] of [[7, s], [9, -s], [15, -s], [17, s]] as const) bein(c, x, 13.5, 8.5, 1.6, '#7a5434', sw);
  ellipse(c, 12, 12.4, 7.2, 3.7, fell);
  ellipse(c, 11.5, 14.4, 5, 1.6, '#d4ae6e');
  for (const [x, y] of [[8, 11], [11, 10.2], [14, 11]] as const) ellipse(c, x, y, 0.7, 0.6, '#d4ae6e');
  ellipse(c, 4.8, 11.6, 1.7, 1.9, '#fbf3de');
  const tief = b === 'grasen';
  const [kx, ky] = tief ? [22, 17.5] : [21, 5.4];
  c.strokeStyle = fell;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(17, 11.4);
  c.lineTo(kx - 1.4, ky + 0.8);
  c.stroke();
  ellipse(c, kx, ky, 2.6, 1.8, fell);
  ellipse(c, kx + 2.1, ky + 0.5, 1.2, 0.9, '#4e3524');
  ellipse(c, kx - 1.7, ky - 2, 0.9, 2, '#7a5434', -0.5);
  if (v === 1) {
    c.strokeStyle = '#4e3524';
    c.lineWidth = 0.9;
    for (const d of [-0.4, 0.9]) {
      c.beginPath();
      c.moveTo(kx + d - 0.4, ky - 1.4);
      c.lineTo(kx + d, ky - 4.6);
      c.lineTo(kx + d + 1.2, ky - 5.2);
      c.stroke();
    }
  }
  ellipse(c, kx + 0.4, ky - 0.4, 0.45, 0.45, '#16141b');
}

const ZEICHNE: Readonly<Record<TierArt, (c: Ctx, b: TierBild, v: number) => void>> = { kuh, schaf: (c, b) => schaf(c, b), ente, hund: (c, b) => hund(c, b), reh };

/** Legt alle Tiertexturen einmal je Szene an. */
export function ensureTierTexturen(scene: Phaser.Scene): void {
  for (const art of Object.keys(TIER_GROESSE) as TierArt[]) {
    const { w, h } = TIER_GROESSE[art];
    for (let v = 0; v < TIER_VARIANTEN[art]; v++) {
      const key = tierTextur(art, v);
      if (scene.textures.exists(key)) continue;
      const tex = scene.textures.createCanvas(key, w * S * TIER_BILDER.length, h * S);
      if (!tex) continue;
      const ctx = tex.getContext();
      TIER_BILDER.forEach((b, i) => {
        ctx.save();
        ctx.translate(i * w * S, 0);
        ctx.scale(S, S);
        ZEICHNE[art](ctx, b, v);
        ctx.restore();
        tex.add(b, 0, i * w * S, 0, w * S, h * S);
      });
      tex.refresh();
      tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
  }
}

/** Bild je Zustand: laufend wechseln zwei Bilder nach Laufweg, stehend grasen Kühe und Schafe zeitweise. */
export function tierBild(art: TierArt, moving: boolean, walked: number, steps: number, seed: number): TierBild {
  if (moving) return Math.floor(walked / (art === 'kuh' ? 7 : 4)) % 2 === 0 ? 'lauf0' : 'lauf1';
  if (art === 'ente') return Math.floor((steps + seed * 37) / 50) % 2 === 0 ? 'lauf0' : 'lauf1';
  if (art === 'kuh' || art === 'schaf' || art === 'reh') return Math.floor((steps + seed * 211) / 240) % 3 === 0 ? 'steh' : 'grasen';
  return 'steh';
}

export const TIER_SKALA = 1 / S;
