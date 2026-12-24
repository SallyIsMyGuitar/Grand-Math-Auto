/**
 * WL-1 – Pinsel für Kulissen und bewegte Bilder im glatten Stil: Palette v2, dunkle Kontur, weicher Schatten nach
 * Südosten, Blick schräg von oben (Oberseite und Vorderkante sichtbar). Koordinaten in Weltpixeln.
 */
import { PALETTE_V2, type PaletteName } from '../palette';

export type Ctx = CanvasRenderingContext2D;
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

export const F = Object.fromEntries(Object.entries(PALETTE_V2).map(([k, v]) => [k, `#${v.toString(16).padStart(6, '0')}`])) as Record<PaletteName, string>;
export const KONTUR = F.N1;
export const BUNT = [F.A2, F.A1, F.A4, F.G3, F.A5, F.R4, F.W3, F.A7] as const;
export const HAUT = [F.H4, F.H3, F.H2] as const;
/** Kontur weglassen. */
export const OHNE = '';

function strich(c: Ctx, rand: string, breite: number): void {
  if (!rand) return;
  c.strokeStyle = rand;
  c.lineWidth = breite;
  c.stroke();
}

export function kasten(c: Ctx, x: number, y: number, w: number, h: number, fuell: string, r = 3, rand: string = KONTUR, breite = 1.5): void {
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  c.fillStyle = fuell;
  c.fill();
  strich(c, rand, breite);
}

export function kreis(c: Ctx, x: number, y: number, r: number, fuell: string, rand: string = KONTUR, breite = 1.5): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fuell;
  c.fill();
  strich(c, rand, breite);
}

export function oval(c: Ctx, x: number, y: number, rx: number, ry: number, fuell: string, rand: string = KONTUR, breite = 1.5, dreh = 0): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, dreh, 0, Math.PI * 2);
  c.fillStyle = fuell;
  c.fill();
  strich(c, rand, breite);
}

export function linie(c: Ctx, x0: number, y0: number, x1: number, y1: number, farbe: string, breite = 1.5): void {
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.strokeStyle = farbe;
  c.lineWidth = breite;
  c.stroke();
}

/** Balken mit Kontur. */
export function balken(c: Ctx, x0: number, y0: number, x1: number, y1: number, farbe: string, breite: number): void {
  linie(c, x0, y0, x1, y1, KONTUR, breite + 2.4);
  linie(c, x0, y0, x1, y1, farbe, breite);
}

export function vieleck(c: Ctx, punkte: readonly (readonly [number, number])[], fuell: string, rand: string = KONTUR, breite = 1.5): void {
  c.beginPath();
  punkte.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fuell;
  c.fill();
  c.lineJoin = 'round';
  strich(c, rand, breite);
}

export function schatten(c: Ctx, x: number, y: number, w: number, h: number, r = 4): void {
  c.fillStyle = 'rgba(22,20,27,0.26)';
  c.beginPath();
  c.roundRect(x + 4, y + 5, w, h, Math.min(r, w / 2, h / 2));
  c.fill();
}

export function schattenOval(c: Ctx, x: number, y: number, rx: number, ry: number): void {
  oval(c, x + 3, y + 3, rx, ry, 'rgba(22,20,27,0.26)', OHNE);
}

/** Markise bzw. Zeltdach in Streifen mit Bogenkante. */
export function markise(c: Ctx, x: number, y: number, w: number, h: number, farbe: string, hell: string = F.N8, streifen = 9): void {
  const n = Math.max(3, Math.round(w / streifen) | 1);
  const s = w / n;
  for (let i = 0; i < n; i++) {
    c.beginPath();
    c.arc(x + (i + 0.5) * s, y + h, s / 2, 0, Math.PI);
    c.fillStyle = i % 2 ? hell : farbe;
    c.fill();
    strich(c, KONTUR, 1.1);
  }
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, [4, 4, 0, 0]);
  c.clip();
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? hell : farbe;
    c.fillRect(x + i * s, y, s + 0.5, h);
  }
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0.22)');
  g.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(22,20,27,0.18)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.restore();
  c.beginPath();
  c.roundRect(x, y, w, h, [4, 4, 0, 0]);
  strich(c, KONTUR, 1.5);
}

export function schrift(c: Ctx, text: string, x: number, y: number, groesse: number, farbe: string = F.N1, rand = OHNE): void {
  c.font = `800 ${groesse}px "Trebuchet MS", "Verdana", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (rand) {
    c.strokeStyle = rand;
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.strokeText(text, x, y);
  }
  c.fillStyle = farbe;
  c.fillText(text, x, y);
  c.textAlign = 'start';
  c.textBaseline = 'alphabetic';
}

export function tafel(c: Ctx, text: string, x: number, y: number, w: number, h: number, grund: string = F.E2, farbe: string = F.N8): void {
  kasten(c, x - w / 2, y - h / 2, w, h, grund, 4);
  schrift(c, text, x, y + 0.5, h * 0.62, farbe);
}

/** Kopf und Schultern einer Person hinter einem Tresen oder in einem Fahrgeschäft. */
export function person(c: Ctx, x: number, y: number, jacke: string, i = 0, f = 1): void {
  kasten(c, x - 5.5 * f, y, 11 * f, 9 * f, jacke, 3, KONTUR, 1.2);
  kreis(c, x, y - 4 * f, 5.4 * f, HAUT[i % HAUT.length]!, KONTUR, 1.2);
  c.beginPath();
  c.arc(x, y - 4.6 * f, 5.2 * f, Math.PI * 0.98, Math.PI * 2.02);
  c.fillStyle = [F.H1, F.E4, F.N2, F.R2][i % 4]!;
  c.fill();
}

/** Fester Pseudozufall 0 bis 1 (gleiche Stelle, gleiches Bild). */
export function wurf(a: number, b = 0): number {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
}
