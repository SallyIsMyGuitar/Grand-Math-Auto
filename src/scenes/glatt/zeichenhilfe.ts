// Gemeinsame Zeichenhilfen des glatten Stils (Figuren, Zubehör, Fahrzeuge). Ohne Phaser.

/** Kontur (N1). */
export const KONTUR = '#2e2c36';

/** Der benötigte Ausschnitt der Canvas-2D-API. */
export type Zeichenflaeche = Pick<
  CanvasRenderingContext2D,
  | 'save' | 'restore' | 'translate' | 'scale' | 'beginPath' | 'closePath' | 'moveTo' | 'lineTo' | 'arc' | 'ellipse' | 'quadraticCurveTo'
  | 'fill' | 'stroke' | 'clip' | 'fillRect' | 'createLinearGradient'
> & { fillStyle: string | CanvasGradient | CanvasPattern; strokeStyle: string | CanvasGradient | CanvasPattern; lineWidth: number; lineJoin: CanvasLineJoin; lineCap: CanvasLineCap; globalAlpha: number };

/** Pfad eines Rechtecks mit runden Ecken (auch für die Fahrzeuge). */
export function rund(c: Zeichenflaeche, x: number, y: number, w: number, h: number, r: number): void {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath();
  c.moveTo(x + q, y);
  c.lineTo(x + w - q, y);
  c.quadraticCurveTo(x + w, y, x + w, y + q);
  c.lineTo(x + w, y + h - q);
  c.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
  c.lineTo(x + q, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - q);
  c.lineTo(x, y + q);
  c.quadraticCurveTo(x, y, x + q, y);
  c.closePath();
}

export const fuellen = (c: Zeichenflaeche, farbe: string | CanvasGradient): void => {
  c.fillStyle = farbe;
  c.fill();
  c.stroke();
};

export type Punkte = readonly (readonly [number, number])[];
export const pfad = (c: Zeichenflaeche, x: number, y: number, pts: Punkte): void => {
  c.beginPath();
  pts.forEach(([a, b], i) => (i === 0 ? c.moveTo(x + a, y + b) : c.lineTo(x + a, y + b)));
};
export const vieleck = (c: Zeichenflaeche, x: number, y: number, pts: Punkte, farbe: string): void => {
  pfad(c, x, y, pts);
  c.closePath();
  fuellen(c, farbe);
};
export const strich = (c: Zeichenflaeche, x: number, y: number, pts: Punkte, farbe: string, breite: number): void => {
  const [w, s] = [c.lineWidth, c.strokeStyle];
  c.lineWidth = breite;
  c.strokeStyle = farbe;
  pfad(c, x, y, pts);
  c.stroke();
  c.lineWidth = w;
  c.strokeStyle = s;
};
