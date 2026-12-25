// KS-1: Bühne der Figurenauswahl: Ankleidezimmer mit Kleiderschrank, Standspiegel (zeigt die Rückseite) und Teppich.
// Gleiche Zeichenhilfen, Kontur und Palette v2 wie Figuren und Fahrzeuge. Der Raum wird je Größe einmal gezeichnet.

import { FIGUR_W, zeichneFigur, type FigurAussehen, type Pose, type Richtung } from '../scenes/glatt/figurGlatt';
import { KONTUR, fuellen, rund, strich, vieleck, type Zeichenflaeche } from '../scenes/glatt/zeichenhilfe';

export const BUEHNE_W = 110;
export const BUEHNE_H = 104;
const BODEN = 68;
const FIGUR_MASS = 2;
/** Standpunkt der Figur (Füße) und ihres Spiegelbilds. */
const STAND = { x: 52, y: 95 };
const SPIEGEL = { x: 88, y: 44, rx: 14.5, ry: 31, mass: 1.35, fuss: 73 };

/** Der Spiegel steht hinter der Figur: vorn und hinten tauschen, die Seiten bleiben. */
const GEGENUEBER: Readonly<Record<Richtung, Richtung>> = { s: 'n', n: 's', o: 'o', w: 'w' };

function zimmer(c: Zeichenflaeche): void {
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 0.9;
  c.strokeStyle = KONTUR;
  // Tapete mit Streifen, Sockelleiste, Dielen
  c.fillStyle = '#ebc09b';
  c.fillRect(0, 0, BUEHNE_W, BODEN);
  c.fillStyle = '#f0e1c7';
  for (let x = 2; x < BUEHNE_W; x += 11) c.fillRect(x, 0, 5.5, BODEN);
  c.fillStyle = '#a87c4e';
  c.fillRect(0, BODEN, BUEHNE_W, BUEHNE_H - BODEN);
  for (let i = 0; i < 4; i++) {
    const y = BODEN + 3 + i * 9;
    strich(c, 0, y + 9, [[0, 0], [BUEHNE_W, 0]], '#7a5434', 0.6);
    for (let x = (i % 2) * 18 + 10; x < BUEHNE_W; x += 36) strich(c, x, y, [[0, 0], [0, 9]], '#7a5434', 0.6);
  }
  c.fillStyle = '#7a5434';
  c.fillRect(0, BODEN - 1.5, BUEHNE_W, 4.5);
  strich(c, 0, BODEN - 1.5, [[0, 0], [BUEHNE_W, 0]], KONTUR, 0.7);
  strich(c, 0, BODEN + 3, [[0, 0], [BUEHNE_W, 0]], KONTUR, 0.7);

  // Kleiderschrank: Korpus, Innenraum, Stange mit Kleidung, offene Türen
  rund(c, 6, 9, 31, 64, 1.6);
  fuellen(c, '#7a5434');
  rund(c, 4.5, 6, 34, 5, 1.6);
  fuellen(c, '#a87c4e');
  c.fillStyle = '#4e3524';
  c.fillRect(9, 13, 25, 55);
  strich(c, 9, 18, [[0, 0], [25, 0]], '#c9c1ba', 1);
  for (const [x, farbe, lang] of [[10, '#3a70c2', 17], [15.5, '#dc3132', 14], [21, '#f8b425', 19], [26.5, '#3fbf6f', 15]] as const) {
    strich(c, x + 3, 18, [[0, 0], [0, 2]], '#c9c1ba', 0.7);
    vieleck(c, x, 20, [[0, 2.4], [3, 0], [6, 2.4], [6, lang], [0, lang]], farbe);
  }
  c.fillStyle = '#7a5434';
  c.fillRect(9, 46, 25, 2);
  // Fach: Hutschachtel, Ball, Bücher
  rund(c, 11, 53, 9, 6.4, 0.8);
  fuellen(c, '#e77fa6');
  rund(c, 10.4, 51.4, 10.2, 2.6, 0.8);
  fuellen(c, '#fbf3de');
  c.beginPath();
  c.arc(27, 56, 3.4, 0, Math.PI * 2);
  fuellen(c, '#f2902a');
  c.fillStyle = '#7a5434';
  c.fillRect(9, 60, 25, 2);
  for (const [x, farbe] of [[11, '#8e5cc4'], [14, '#3bbfd6'], [17, '#dc3132']] as const) {
    c.fillStyle = farbe;
    c.fillRect(x, 63, 2.4, 5);
  }
  for (const seite of [-1, 1]) {
    const x = seite < 0 ? 6 : 37;
    vieleck(c, x, 0, [[0, 11], [seite * 6, 7.5], [seite * 6, 77], [0, 71]], '#a87c4e');
    vieleck(c, x, 0, [[seite * 1.3, 15.5], [seite * 4.7, 13.6], [seite * 4.7, 38], [seite * 1.3, 38]], '#d4ae6e');
    vieleck(c, x, 0, [[seite * 1.3, 43], [seite * 4.7, 43], [seite * 4.7, 70.5], [seite * 1.3, 67]], '#d4ae6e');
  }

  // Teppich
  c.beginPath();
  c.ellipse(STAND.x, STAND.y, 32, 7.6, 0, 0, Math.PI * 2);
  fuellen(c, '#1d4f78');
  c.lineWidth = 1.1;
  c.strokeStyle = '#f8b425';
  c.beginPath();
  c.ellipse(STAND.x, STAND.y, 28.4, 6, 0, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = KONTUR;
  c.lineWidth = 0.9;

  // Standspiegel: Füße, Rahmen, Glas
  strich(c, SPIEGEL.x, 0, [[-9, 70], [-13, 82]], KONTUR, 3.4);
  strich(c, SPIEGEL.x, 0, [[9, 70], [13, 82]], KONTUR, 3.4);
  strich(c, SPIEGEL.x, 0, [[-9, 70], [-13, 82]], '#d4ae6e', 1.8);
  strich(c, SPIEGEL.x, 0, [[9, 70], [13, 82]], '#d4ae6e', 1.8);
  c.beginPath();
  c.ellipse(SPIEGEL.x, SPIEGEL.y, SPIEGEL.rx + 3, SPIEGEL.ry + 3, 0, 0, Math.PI * 2);
  fuellen(c, '#f8b425');
  c.beginPath();
  c.ellipse(SPIEGEL.x, SPIEGEL.y, SPIEGEL.rx, SPIEGEL.ry, 0, 0, Math.PI * 2);
  fuellen(c, '#c9edf0');
}

export interface Funke {
  readonly winkel: number;
  readonly farbe: string;
}
const FUNKEN: readonly Funke[] = Array.from({ length: 10 }, (_x, i) => ({ winkel: (i / 10) * Math.PI * 2 + 0.2, farbe: ['#f8b425', '#fbf3de', '#3bbfd6', '#e77fa6'][i % 4]! }));

export interface Buehnenbild {
  readonly figur: FigurAussehen;
  readonly pose: Pose;
  /** Sprunghöhe 0 bis 1. */
  readonly sprung: number;
  /** Fortschritt der Funken 0 bis 1 oder null. */
  readonly funken: number | null;
}

export class Ankleidezimmer {
  private raum: HTMLCanvasElement | null = null;

  constructor(private readonly canvas: HTMLCanvasElement) {}

  zeichnen(b: Buehnenbild): void {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.max(1, Math.min(3, globalThis.devicePixelRatio || 1));
    const breite = this.canvas.clientWidth || 300;
    const w = Math.round(breite * dpr);
    const h = Math.round((w * BUEHNE_H) / BUEHNE_W);
    if (this.canvas.width !== w || this.canvas.height !== h || !this.raum) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.raum = document.createElement('canvas');
      this.raum.width = w;
      this.raum.height = h;
      const r = this.raum.getContext('2d');
      r?.scale(w / BUEHNE_W, w / BUEHNE_W);
      if (r) zimmer(r as unknown as Zeichenflaeche);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.raum, 0, 0);
    ctx.scale(w / BUEHNE_W, w / BUEHNE_W);
    const c = ctx as unknown as Zeichenflaeche;
    const figur = (x: number, y: number, mass: number, pose: Pose): void => {
      c.save();
      c.translate(x, y - b.sprung * 5 * mass);
      c.scale(mass, mass);
      c.translate(-FIGUR_W / 2, -28);
      zeichneFigur(c, b.figur, pose);
      c.restore();
    };
    // Spiegelbild
    c.save();
    c.beginPath();
    c.ellipse(SPIEGEL.x, SPIEGEL.y, SPIEGEL.rx - 0.4, SPIEGEL.ry - 0.4, 0, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = '#75828f';
    c.fillRect(SPIEGEL.x - SPIEGEL.rx, 62, SPIEGEL.rx * 2, 20);
    figur(SPIEGEL.x, SPIEGEL.fuss - 3, SPIEGEL.mass, { ...b.pose, richtung: GEGENUEBER[b.pose.richtung] });
    c.globalAlpha = 0.35;
    vieleckOhneKontur(c, [[SPIEGEL.x - 12, 40], [SPIEGEL.x + 4, 12], [SPIEGEL.x + 9, 14], [SPIEGEL.x - 12, 50]], '#fbf3de');
    c.restore();
    figur(STAND.x, STAND.y, FIGUR_MASS, b.pose);
    if (b.funken !== null) {
      c.save();
      c.globalAlpha = 1 - b.funken;
      for (const f of FUNKEN) {
        const r = 16 + b.funken * 22;
        const x = STAND.x + Math.cos(f.winkel) * r;
        const y = STAND.y - 32 + Math.sin(f.winkel) * r;
        vieleck(c, x, y, [[0, -3], [0.8, -0.8], [3, 0], [0.8, 0.8], [0, 3], [-0.8, 0.8], [-3, 0], [-0.8, -0.8]], f.farbe);
      }
      c.restore();
    }
  }
}

function vieleckOhneKontur(c: Zeichenflaeche, pts: readonly (readonly [number, number])[], farbe: string): void {
  c.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
  c.closePath();
  c.fillStyle = farbe;
  c.fill();
}
