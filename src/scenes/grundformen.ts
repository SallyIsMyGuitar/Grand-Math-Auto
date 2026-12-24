/**
 * EF-3 – Grundformen für gemalte Texturen (Canvas 2D). Gemeinsame Basis der Pinsel `leben/malen.ts` (Achsenburg),
 * `leben/kulissenPinsel.ts` (Termstadt) und `chunks/kulissen/pinsel.ts` (Wurzelburg); jeder Pinsel legt seine eigenen
 * Standardwerte für Farbe, Kontur und Rundung fest. Leere Farbe (`null` oder `''`): Fläche bzw. Kontur entfällt.
 */
export type Ctx = CanvasRenderingContext2D;
type Farbe = string | null;
export type Punkte = readonly (readonly [number, number])[];

/** Zahl 0xrrggbb als CSS-Farbe. */
export const hex = (farbe: number): string => `#${(farbe & 0xffffff).toString(16).padStart(6, '0')}`;

/** Füllt und umrandet den aktuellen Pfad. */
function fertig(c: Ctx, fuell: Farbe, rand: Farbe, breite: number): void {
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

export function kreisForm(c: Ctx, x: number, y: number, r: number, fuell: Farbe, rand: Farbe, breite: number): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  fertig(c, fuell, rand, breite);
}

export function ovalForm(c: Ctx, x: number, y: number, rx: number, ry: number, dreh: number, fuell: Farbe, rand: Farbe, breite: number): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, dreh, 0, Math.PI * 2);
  fertig(c, fuell, rand, breite);
}

export function kastenForm(c: Ctx, x: number, y: number, w: number, h: number, r: number, fuell: Farbe, rand: Farbe, breite: number): void {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fertig(c, fuell, rand, breite);
}

export function vieleckForm(c: Ctx, punkte: Punkte, fuell: Farbe, rand: Farbe, breite: number): void {
  c.beginPath();
  punkte.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  fertig(c, fuell, rand, breite);
}

export function linie(c: Ctx, x0: number, y0: number, x1: number, y1: number, farbe: string, breite: number): void {
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.strokeStyle = farbe;
  c.lineWidth = breite;
  c.stroke();
}

/** Gefülltes Oval ohne Kontur. */
export const ellipse = (c: Ctx, x: number, y: number, rx: number, ry: number, fuell: string, dreh = 0): void => ovalForm(c, x, y, rx, ry, dreh, fuell, null, 0);
