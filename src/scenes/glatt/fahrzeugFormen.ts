/**
 * Gemeinsame Formen der Fahrzeuge im glatten Stil (FZ-1, FZ-2): Farben, gewölbte Flächen, Räder, Lichter, Scheiben und
 * Spiegel. Zeichenlage wie in `fahrzeugGlatt.ts`: Front nach Osten, Fahrzeugmitte im Ursprung.
 */
import { rund, type Zeichenflaeche } from './figurGlatt';

/** Lack: dunkel, mittel, hell (Kante, Fläche, Glanz). */
export type Lack = readonly [string, string, string];

export const KONTUR = '#2e2c36';
export const REIFEN = '#2e2c36';
export const FELGE = '#5e5e68';
export const GLAS: Lack = ['#3a4250', '#556070', '#8fb7c7'];
export const SCHEINWERFER = '#fff6c8';
export const RUECKLICHT = '#dc3132';

/** Verlauf quer zur Fahrtrichtung: Kanten dunkler, Mitte hell (wirkt gewölbt und bleibt beim Drehen stimmig). */
export function quer(c: Zeichenflaeche, y0: number, y1: number, lack: Lack): CanvasGradient {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, lack[0]);
  g.addColorStop(0.22, lack[1]);
  g.addColorStop(0.5, lack[2]);
  g.addColorStop(0.78, lack[1]);
  g.addColorStop(1, lack[0]);
  return g;
}

export function flaeche(c: Zeichenflaeche, farbe: string | CanvasGradient, kontur = true): void {
  c.fillStyle = farbe;
  c.fill();
  if (kontur) c.stroke();
}

/** Rad als dunkles, rundes Rechteck (seitlich unter der Karosserie hervorstehend). */
export function rad(c: Zeichenflaeche, x: number, y: number, l: number, b: number): void {
  rund(c, x, y, l, b, Math.min(b, l) / 2);
  flaeche(c, REIFEN);
}

export function lichter(c: Zeichenflaeche, x0: number, x1: number, y0: number, y1: number, inset: number): void {
  c.fillStyle = SCHEINWERFER;
  c.beginPath();
  c.ellipse(x1 - 1.1, y0 + inset, 1.1, 1.6, 0, 0, Math.PI * 2);
  c.ellipse(x1 - 1.1, y1 - inset, 1.1, 1.6, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = RUECKLICHT;
  rund(c, x0 + 0.5, y0 + inset - 1.6, 1.3, 3.2, 0.6);
  c.fill();
  rund(c, x0 + 0.5, y1 - inset - 1.6, 1.3, 3.2, 0.6);
  c.fill();
}

/** Scheibe als Trapez (breit zur Karosseriemitte hin), Glas mit Lichtreflex. */
export function scheibe(c: Zeichenflaeche, xa: number, xb: number, y0: number, y1: number, schraeg: number): void {
  const vorn = xb > xa;
  c.beginPath();
  c.moveTo(xa, y0);
  c.lineTo(xb, y0 + schraeg);
  c.lineTo(xb, y1 - schraeg);
  c.lineTo(xa, y1);
  c.closePath();
  const g = c.createLinearGradient(xa, 0, xb, 0);
  g.addColorStop(0, GLAS[vorn ? 1 : 2]);
  g.addColorStop(1, GLAS[vorn ? 2 : 1]);
  flaeche(c, g);
  c.globalAlpha = 0.55;
  c.strokeStyle = '#c9edf0';
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(xa + (xb - xa) * 0.3, y0 + 2);
  c.lineTo(xa + (xb - xa) * 0.7, y0 + 4);
  c.stroke();
  c.globalAlpha = 1;
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.8;
}

export function spiegel(c: Zeichenflaeche, x: number, y0: number, y1: number, farbe: string): void {
  rund(c, x, y0 - 1.6, 2, 2, 0.8);
  flaeche(c, farbe);
  rund(c, x, y1 - 0.4, 2, 2, 0.8);
  flaeche(c, farbe);
}

/** FA-1: Aussehen der Fahrerin bzw. des Fahrers (von oben: Jacke, Haare, Schirmmütze ja/nein). */
export interface FahrerAussehen {
  readonly jacke: Lack;
  readonly haare: Lack;
  readonly muetze: boolean;
  /** KS-1: Hut von oben (Farbe, Breite der Krempe) und Farbe eines Rückenteils. */
  readonly hut?: { readonly farbe: Lack; readonly krempe: number };
  readonly ruecken?: string;
}

/** Standardfigur: rote Jacke, braunes Haar, Schirmmütze. */
export const STANDARD_FAHRER: FahrerAussehen = { jacke: ['#9a3324', '#dc3132', '#ea6634'], haare: ['#4e3524', '#7a5434', '#a87c4e'], muetze: true };
