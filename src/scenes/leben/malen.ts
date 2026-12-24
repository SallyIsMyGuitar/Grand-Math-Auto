/** AL-1 – Gemeinsame Pinselstriche der Kulissen: Kontur, Schlagschatten nach Südosten, nur Farben der Palette v2. */
export type Ctx = CanvasRenderingContext2D;

/** Über dem Boden, unter Figuren (4) und Fahrzeugen (5). */
export const BODEN = 2;
/** Über Personen und Fahrzeugen, hinter der Spielfigur (10). */
export const FIGURHOCH = 7;
/** Über allen Köpfen. */
export const HOCH = 10.5;

type Maler = (c: Ctx, variante: number, bild: number) => void;
/** Lage eines Teils relativ zur Standfläche; fehlende Werte bleiben beim Grundwert. */
export interface Lage {
  readonly dx?: number;
  readonly dy?: number;
  readonly winkel?: number;
  readonly bild?: number;
  readonly alpha?: number;
}

export interface Teil {
  /** Breite und Höhe des Bilds (Weltpixel); gezeichnet wird um die Mitte. */
  readonly bild: readonly [number, number];
  readonly tiefe: number;
  readonly dx?: number;
  readonly dy?: number;
  readonly alpha?: number;
  /** Zahl der Einzelbilder. */
  readonly bilder?: number;
  readonly male: Maler;
  /** Lage nach `t` Simulationsschritten; ohne sie steht das Teil. */
  readonly bewege?: (t: number) => Lage;
}

export interface Malerei extends Teil {
  readonly teile?: readonly Teil[];
}

export const F = {
  kontur: '#2e2c36', creme: '#fbf3de', beige: '#f0e1c7', grau: '#a69e99', hellgrau: '#c9c1ba', dunkel: '#46454c', schiefer: '#556070', stahl: '#75828f',
  rot: '#dc3132', gelb: '#f8b425', gruen: '#3fbf6f', blau: '#3a70c2', lila: '#8e5cc4', orange: '#ea6634', rosa: '#e77fa6',
  laub: '#4f8a2a', laubHell: '#78a030', laubDunkel: '#2a5a28', holz: '#a87c4e', holzHell: '#d4ae6e', holzDunkel: '#7a5434', erde: '#4e3524',
  wasser: '#1f7aa8', wasserHell: '#3bbfd6', eis: '#c9edf0', nacht: '#1d4f78', haut: '#ebc09b', hautMittel: '#c68b62', hautDunkel: '#8d5a3b', ziegel: '#9a3324',
} as const;
export const BUNT = [F.rot, F.gelb, F.blau, F.gruen, F.lila, F.orange, F.rosa] as const;
const SCHATTEN = 'rgba(22,20,27,0.26)';

function fertig(c: Ctx, fuell: string | null, rand: string | null, breite: number): void {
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

export function kreis(c: Ctx, x: number, y: number, r: number, fuell: string | null, rand: string | null = null, breite = 1.2): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  fertig(c, fuell, rand, breite);
}

export function oval(c: Ctx, x: number, y: number, rx: number, ry: number, fuell: string | null, rand: string | null = null, breite = 1.2): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  fertig(c, fuell, rand, breite);
}

export function kasten(c: Ctx, x: number, y: number, w: number, h: number, fuell: string | null, rand: string | null = F.kontur, rund = 2, breite = 1.2): void {
  c.beginPath();
  c.roundRect(x, y, w, h, rund);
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

export function vieleck(c: Ctx, p: readonly (readonly [number, number])[], fuell: string | null, rand: string | null = F.kontur, breite = 1.2): void {
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  fertig(c, fuell, rand, breite);
}

/** Linie mit dunkler Kontur (Masten, Gestänge). */
export function stab(c: Ctx, x0: number, y0: number, x1: number, y1: number, farbe: string, breite: number): void {
  linie(c, x0, y0, x1, y1, F.kontur, breite + 2);
  linie(c, x0, y0, x1, y1, farbe, breite);
}

export const schattenKasten = (c: Ctx, x: number, y: number, w: number, h: number, rund = 3, d = 4): void => kasten(c, x + d, y + d, w, h, SCHATTEN, null, rund);
export const schattenOval = (c: Ctx, x: number, y: number, rx: number, ry: number): void => oval(c, x, y, rx, ry, SCHATTEN);

/** Gestreifte Markise mit Volant an der Unterkante. */
export function markise(c: Ctx, x: number, y: number, w: number, h: number, farbe: string): void {
  const n = Math.max(4, Math.round(w / 9));
  const b = w / n;
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? F.creme : farbe;
    c.fillRect(x + i * b, y, b + 0.3, h);
    c.beginPath();
    c.arc(x + (i + 0.5) * b, y + h, b / 2, 0, Math.PI);
    c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,0.2)';
  c.fillRect(x, y, w, h * 0.35);
  linie(c, x, y + h, x + w, y + h, 'rgba(46,44,54,0.3)', 1);
  kasten(c, x, y, w, h, null, F.kontur, 1);
}

export function schrift(c: Ctx, text: string, x: number, y: number, groesse: number, farbe: string = F.kontur): void {
  c.font = `700 ${groesse}px "Trebuchet MS", "Verdana", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = farbe;
  c.fillText(text, x, y);
}

/** Kopf und Schultern eines Fahrgasts von schräg oben. */
export function fahrgast(c: Ctx, x: number, y: number, i: number): void {
  oval(c, x, y + 3, 4, 2.6, [F.schiefer, F.laub, F.wasser, F.holz][i % 4]!, F.kontur, 0.8);
  kreis(c, x, y, 2.8, [F.haut, F.hautMittel, F.hautDunkel][i % 3]!, F.kontur, 0.8);
  c.beginPath();
  c.arc(x, y - 0.4, 2.9, Math.PI, 0);
  c.fillStyle = [F.erde, F.kontur, F.holzHell][(i * 2) % 3]!;
  c.fill();
}
