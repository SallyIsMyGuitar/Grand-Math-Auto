/**
 * Vorläufige Vektorfigur der Lehrkräfte (ZH-22, G8) – rein rechnerisch, ohne Phaser und DOM.
 *
 * Die Figur wird aus dem Aussehen des Katalogs (`TeacherLook`: Hauptfarbe und Kennzeichen) als Liste einfacher
 * Formen beschrieben. Dieselbe Beschreibung zeichnet die Szene (`src/scenes/teacherFigure.ts`) und die
 * Abnahme-Übersicht (`figureSvg.ts`); es gibt keine Assets und keine Fremddaten. **Z50 (2D-Retro-Pixel-Art) bleibt das
 * verbindliche Ziel**; Pixelmaße, Palette und Animationsraster sind offen (K-K) und werden hier nicht festgelegt.
 *
 * Ursprung der Koordinaten ist der Standort der Lehrkraft (Ortsmitte, zugleich Anbieterposition). Die Figur steht
 * aufrecht in Vorderansicht, die Füße liegen bei y = +14. Farbe ist nie das einzige Unterscheidungsmerkmal: Das Kennzeichen
 * in der Hand hat je Lehrkraft eine eigene Silhouette.
 *
 * Idle-Animation: rein aus der Zahl der Simulationsschritte abgeleitet (`steps`), also deterministisch, ohne Zufall und
 * ohne Wanduhr; sie steht, solange die Simulation steht (Pause, Dialog, Aufgabenoverlay).
 */
import type { TeacherAccessory, TeacherLook } from './types';

export interface FigurePoint { x: number; y: number }
export interface FigureStroke { color: number; width: number }

export type FigureShape =
  | { t: 'ellipse'; cx: number; cy: number; rx: number; ry: number; fill: number; alpha?: number }
  | { t: 'rect'; x: number; y: number; w: number; h: number; fill: number; alpha?: number; stroke?: FigureStroke }
  | { t: 'circle'; cx: number; cy: number; r: number; fill: number; alpha?: number; stroke?: FigureStroke }
  | { t: 'poly'; pts: FigurePoint[]; fill: number; alpha?: number; stroke?: FigureStroke }
  | { t: 'line'; pts: FigurePoint[]; color: number; width: number };

/** Anzahl der Simulationsschritte je Pose (60 Schritte = 1 s: etwa 15 Posenwechsel pro Sekunde). */
export const POSE_STEPS = 4;
/** Länge des Ruhezyklus in Posen (Bereich je Lehrkraft; aus der Kennung abgeleitet). */
export const POSE_COUNT_MIN = 30;
export const POSE_COUNT_MAX = 48;
/** Grenzen der Figur um den Ursprung (Prüfwert für Tests und Darstellung). */
export const FIGURE_BOUNDS = { minX: -14, maxX: 24, minY: -24, maxY: 18 } as const;

export interface IdlePose {
  /** Posenindex im Zyklus (0 … count − 1). */
  index: number;
  count: number;
  /** Vertikale Atembewegung des Oberkörpers in Pixeln (negativ = nach oben). */
  bob: number;
  /** Pendeln des Kennzeichens in Pixeln (waagrecht). */
  sway: number;
  /** Augen geschlossen (Lidschlag in den letzten beiden Posen des Zyklus). */
  blink: boolean;
}

/** Stabile Zeichenkettenprüfsumme (FNV-1a, 32 Bit): gleiche Kennung → gleicher Rhythmus, unabhängig von Katalogreihenfolge. */
export function idHash(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Rhythmus einer Lehrkraft: Zykluslänge in Posen und Phasenversatz (je Kennung fest). */
export function idleRhythm(id: string): { count: number; offset: number } {
  const h = idHash(id);
  const count = POSE_COUNT_MIN + (h % (POSE_COUNT_MAX - POSE_COUNT_MIN + 1));
  return { count, offset: (h >>> 8) % count };
}

/** Pose zum Simulationsschritt `steps` (ganzzahlig, ≥ 0). Reine Funktion von Kennung und Schrittzahl. */
export function idlePose(id: string, steps: number): IdlePose {
  const { count, offset } = idleRhythm(id);
  const index = (Math.floor(Math.max(0, steps) / POSE_STEPS) + offset) % count;
  const angle = (2 * Math.PI * index) / count;
  return { index, count, bob: Math.round(Math.sin(angle) * 1.2 * 100) / 100, sway: Math.round(Math.sin(angle * 2 + 1) * 1.6 * 100) / 100, blink: index >= count - 2 };
}

const OUTLINE = 0x2b2f34;
const SKIN = 0xf0d2b4;
const PANTS = 0x3a3f46;

type Shape = FigureShape;
const move = (shapes: Shape[], dx: number, dy: number, s = 1): Shape[] =>
  shapes.map((sh): Shape => {
    const p = (x: number, y: number): FigurePoint => ({ x: x * s + dx, y: y * s + dy });
    const st = (k?: FigureStroke): FigureStroke | undefined => (k ? { color: k.color, width: k.width * Math.max(s, 0.8) } : undefined);
    switch (sh.t) {
      case 'ellipse': return { ...sh, cx: sh.cx * s + dx, cy: sh.cy * s + dy, rx: sh.rx * s, ry: sh.ry * s };
      case 'rect': return { ...sh, x: sh.x * s + dx, y: sh.y * s + dy, w: sh.w * s, h: sh.h * s, stroke: st(sh.stroke) };
      case 'circle': return { ...sh, cx: sh.cx * s + dx, cy: sh.cy * s + dy, r: sh.r * s, stroke: st(sh.stroke) };
      case 'poly': return { ...sh, pts: sh.pts.map((q) => p(q.x, q.y)), stroke: st(sh.stroke) };
      case 'line': return { ...sh, pts: sh.pts.map((q) => p(q.x, q.y)), width: sh.width * Math.max(s, 0.8) };
    }
  });

const pt = (x: number, y: number): FigurePoint => ({ x, y });
const line = (color: number, width: number, ...pts: [number, number][]): Shape => ({ t: 'line', pts: pts.map(([x, y]) => pt(x, y)), color, width });

/** Kennzeichen in der Hand; Ursprung = Handposition, Ausdehnung etwa 14 × 16 Einheiten nach rechts oben. */
function accessoryShapes(a: TeacherAccessory): Shape[] {
  const k = { color: OUTLINE, width: 1 };
  switch (a) {
    case 'zaehlstriche': // Tafel mit vier Strichen und Durchstreichung (Herr Ziffer)
      return [
        { t: 'rect', x: -1, y: -14, w: 13, h: 14, fill: 0x2f4a3a, stroke: { color: 0xd9c9a0, width: 1 } },
        line(0xffffff, 1.4, [2, -12], [2, -3]), line(0xffffff, 1.4, [4.5, -12], [4.5, -3]), line(0xffffff, 1.4, [7, -12], [7, -3]), line(0xffffff, 1.4, [9.5, -12], [9.5, -3]),
        line(0xffffff, 1.4, [0.5, -4], [11, -11]),
      ];
    case 'pizzastueck': // Pizzastück mit Rand und Belag (Frau Bruchmann)
      return [
        { t: 'poly', pts: [pt(0, 0), pt(14, -6), pt(11, -15)], fill: 0xf2c14e, stroke: { color: 0xb5651d, width: 1 } },
        line(0xc07a2c, 3, [14, -6], [11, -15]),
        { t: 'circle', cx: 8, cy: -7, r: 1.8, fill: 0xc0392b }, { t: 'circle', cx: 10.5, cy: -11, r: 1.6, fill: 0xc0392b }, { t: 'circle', cx: 5, cy: -3.5, r: 1.3, fill: 0xc0392b },
      ];
    case 'preisschild': // Preisschild mit roter Kante und Loch (Herr Komma)
      return [
        { t: 'poly', pts: [pt(-2, -8), pt(1, -14), pt(12, -14), pt(12, -2), pt(1, -2)], fill: 0xffffff, stroke: k },
        { t: 'rect', x: 3, y: -14, w: 9, h: 4, fill: 0xc0392b },
        { t: 'circle', cx: 1, cy: -8, r: 1, fill: OUTLINE },
        line(OUTLINE, 1.2, [4, -6.5], [10, -6.5]), line(OUTLINE, 1.2, [4, -4], [8, -4]),
      ];
    case 'massband': // aufgerolltes Maßband, abgewickelter Streifen mit Strichen (Frau Maß)
      return [
        { t: 'rect', x: 9, y: -9, w: 3.2, h: 14, fill: 0xf2c14e, stroke: { color: 0x8a6414, width: 1 } },
        line(OUTLINE, 1, [9, -5], [10.8, -5]), line(OUTLINE, 1, [9, -1.5], [10.8, -1.5]), line(OUTLINE, 1, [9, 2], [10.8, 2]),
        { t: 'circle', cx: 5, cy: -9, r: 6, fill: 0xf2c14e, stroke: { color: 0x8a6414, width: 1.5 } },
        { t: 'circle', cx: 5, cy: -9, r: 2.2, fill: OUTLINE },
      ];
    case 'geodreieck': // durchsichtiges Geodreieck mit Skalenstrichen (Herr Winkel)
      return [
        { t: 'poly', pts: [pt(0, 0), pt(15, 0), pt(0, -15)], fill: 0xbfe3f2, alpha: 0.85, stroke: { color: 0x2b6f93, width: 1.5 } },
        line(0x2b6f93, 1, [4, 0], [4, -2]), line(0x2b6f93, 1, [8, 0], [8, -2]), line(0x2b6f93, 1, [12, 0], [12, -2]),
        { t: 'circle', cx: 3.5, cy: -3.5, r: 1.2, fill: 0x2b6f93 },
      ];
    case 'kiste': // Holzkiste mit Latten (Frau Kubik)
      return [
        { t: 'rect', x: -1, y: -13, w: 14, h: 13, fill: 0xa8743a, stroke: { color: 0x5a3a1a, width: 1.5 } },
        line(0x5a3a1a, 1.4, [-1, -6.5], [13, -6.5]), line(0x5a3a1a, 1.4, [-1, -13], [13, 0]),
      ];
    case 'fragezeichen': // Sprechblase mit Fragezeichen (Herr Unbekannt)
      return [
        { t: 'circle', cx: 6, cy: -10, r: 8, fill: 0xffffff, stroke: k },
        line(OUTLINE, 1.8, [3, -13.5], [4, -15.5], [6, -16], [8, -15.5], [9, -13.5], [8.5, -12], [6, -10.5], [6, -8.5]),
        { t: 'circle', cx: 6, cy: -6, r: 1.1, fill: OUTLINE },
      ];
    case 'wuerfel': // Würfel mit fünf Augen (Frau Zufall)
      return [
        { t: 'rect', x: 0, y: -13, w: 13, h: 13, fill: 0xffffff, stroke: { color: OUTLINE, width: 1.5 } },
        { t: 'circle', cx: 3, cy: -10, r: 1.2, fill: OUTLINE }, { t: 'circle', cx: 10, cy: -10, r: 1.2, fill: OUTLINE },
        { t: 'circle', cx: 6.5, cy: -6.5, r: 1.2, fill: OUTLINE },
        { t: 'circle', cx: 3, cy: -3, r: 1.2, fill: OUTLINE }, { t: 'circle', cx: 10, cy: -3, r: 1.2, fill: OUTLINE },
      ];
    case 'zirkel': // aufgeklappter Zirkel (Frau Zirkel)
      return [
        line(0x5f6b76, 2.2, [6, -14], [1, 0]), line(0x5f6b76, 2.2, [6, -14], [12, 0]),
        { t: 'circle', cx: 6, cy: -14, r: 2.4, fill: 0xd9c9a0, stroke: k },
        line(0xc0392b, 2.4, [10.5, -3.5], [12, 0]),
      ];
    case 'pfeil': // Wegweiserpfeil nach rechts oben (Herr Pfeil)
      return [
        line(0xc0392b, 3, [0, 0], [10, -10]),
        { t: 'poly', pts: [pt(14, -14), pt(5.5, -11.5), pt(11.5, -5.5)], fill: 0xc0392b, stroke: k },
      ];
    case 'muenze': // Münzstapel (Herr Zins)
      return [-2, -5, -8, -11].map((y): Shape => ({ t: 'ellipse', cx: 6, cy: y, rx: 6, ry: 2.6, fill: y === -11 ? 0xf7d774 : 0xd9a62e }));
    case 'kehrpfeil': // zwei gegenläufige Pfeile (Frau Kehrwert)
      return [
        { t: 'rect', x: -1, y: -14, w: 14, h: 14, fill: 0xffffff, stroke: k },
        line(0x2b6f93, 1.8, [3.5, -3], [3.5, -9]), { t: 'poly', pts: [pt(3.5, -12.5), pt(1, -8.5), pt(6, -8.5)], fill: 0x2b6f93 },
        line(0xc0392b, 1.8, [8.5, -11], [8.5, -5]), { t: 'poly', pts: [pt(8.5, -1.5), pt(6, -5.5), pt(11, -5.5)], fill: 0xc0392b },
      ];
    case 'lineal': // langes Lineal mit Skalenstrichen (Herr Gerade)
      return [
        { t: 'poly', pts: [pt(2, 1), pt(6, 2), pt(11, -15), pt(7, -16)], fill: 0xf7d774, stroke: k },
        line(0x5f6b76, 1, [6.8, -1], [5, -1.5]), line(0x5f6b76, 1, [8, -5], [6.2, -5.5]), line(0x5f6b76, 1, [9.2, -9], [7.4, -9.5]),
      ];
    case 'klammern': // Schild mit zwei Klammern und Pluszeichen (Herr Binom)
      return [
        { t: 'rect', x: -1, y: -13, w: 15, h: 12, fill: 0xffffff, stroke: k },
        line(0x2b6f93, 1.8, [4, -11], [1.8, -7], [4, -3]), line(0x2b6f93, 1.8, [9, -11], [11.2, -7], [9, -3]),
        line(0xc0392b, 1.5, [4.8, -7], [8.2, -7]), line(0xc0392b, 1.5, [6.5, -8.7], [6.5, -5.3]),
      ];
    case 'gipfel': // Fahne auf dem höchsten Punkt eines Bogens (Frau Scheitel)
      return [
        line(0x3f7a4a, 2.4, [-1, 0], [2, -6], [6, -8], [10, -6], [13, 0]),
        line(0x5f6b76, 1.4, [6, -8], [6, -17]),
        { t: 'poly', pts: [pt(6, -17), pt(12, -14.5), pt(6, -12)], fill: 0xc0392b, stroke: k },
      ];
    case 'raute': // zweifarbige Rautenfliese (Frau Raute)
      return [
        { t: 'poly', pts: [pt(6, -15), pt(13, -7), pt(6, 1), pt(-1, -7)], fill: 0xd98cc0, stroke: k },
        { t: 'poly', pts: [pt(6, -15), pt(13, -7), pt(6, -7)], fill: 0xffffff }, { t: 'poly', pts: [pt(6, 1), pt(-1, -7), pt(6, -7)], fill: 0xffffff },
      ];
    case 'leiter': // Leiter mit vier Sprossen (Herr Kathete)
      return [
        line(0x9a6b3a, 2, [2, 2], [5, -17]), line(0x9a6b3a, 2, [9, 2], [12, -17]),
        ...[-1, -5, -9, -13].map((y): Shape => line(0xc8965a, 1.6, [2.4 - y * 0.16, y], [9.4 - y * 0.16, y])),
      ];
    case 'spaten': // Spaten mit Griff (Frau Wurzel)
      return [
        line(0x9a6b3a, 2.2, [6, -16], [6, -4]), line(0x9a6b3a, 2.2, [3, -16], [9, -16]),
        { t: 'poly', pts: [pt(2, -5), pt(10, -5), pt(10, 0), pt(6, 4), pt(2, 0)], fill: 0xa9b4bd, stroke: k },
      ];
    case 'kreisel': // Brummkreisel (Frau Kreisel)
      return [
        line(0x5f6b76, 1.8, [6, -15], [6, -10]),
        { t: 'poly', pts: [pt(-1, -8), pt(13, -8), pt(6, 2)], fill: 0x4fb3d9, stroke: k },
        { t: 'ellipse', cx: 6, cy: -8, rx: 7, ry: 2.6, fill: 0xf7d774 },
      ];
    case 'lupe': // Lupe (Frau Strahl)
      return [
        line(0x9a6b3a, 3, [2, 1], [5, -4]),
        { t: 'circle', cx: 8, cy: -10, r: 6, fill: 0xcfeaf5, stroke: k },
        line(0xffffff, 1.4, [5.5, -11], [7.5, -13.5]),
      ];
  }
}

/** Nur das Kennzeichen (Ursprung = Hand), für Tests und die Übersicht. */
export const accessoryOnly = (a: TeacherAccessory): FigureShape[] => accessoryShapes(a);

/** Die komplette Figur in einer Pose; Zeichenreihenfolge von hinten nach vorn. */
export function teacherFigureShapes(look: TeacherLook, pose: Pick<IdlePose, 'bob' | 'sway' | 'blink'>): FigureShape[] {
  const o = { color: OUTLINE, width: 2 };
  const b = pose.bob;
  const shapes: Shape[] = [
    { t: 'ellipse', cx: 0, cy: 14.5, rx: 11, ry: 3.2, fill: 0x1d232a, alpha: 0.28 },
    // Beine (fest)
    { t: 'rect', x: -5.5, y: 8, w: 4.5, h: 6.5, fill: PANTS, stroke: o },
    { t: 'rect', x: 1, y: 8, w: 4.5, h: 6.5, fill: PANTS, stroke: o },
    // Oberkörper (atmet)
    { t: 'rect', x: -6.5, y: -5 + b, w: 13, h: 14, fill: look.color, stroke: o },
    // linker Arm
    { t: 'rect', x: -10, y: -4 + b, w: 3.5, h: 10, fill: look.color, stroke: o },
    // Kopf
    { t: 'circle', cx: 0, cy: -11.5 + b, r: 6.5, fill: SKIN, stroke: o },
    pose.blink
      ? line(OUTLINE, 1.2, [-3.6, -11.5 + b], [-1.6, -11.5 + b])
      : { t: 'circle', cx: -2.6, cy: -11.5 + b, r: 1, fill: OUTLINE },
    pose.blink
      ? line(OUTLINE, 1.2, [1.6, -11.5 + b], [3.6, -11.5 + b])
      : { t: 'circle', cx: 2.6, cy: -11.5 + b, r: 1, fill: OUTLINE },
    line(OUTLINE, 1.2, [-1.8, -8.4 + b], [0, -7.6 + b], [1.8, -8.4 + b]),
  ];
  // rechter Arm führt zur Hand; das Kennzeichen pendelt leicht (sway) und folgt der Atmung
  const hand = pt(9.5 + pose.sway * 0.5, 1 + b);
  shapes.push(line(OUTLINE, 5, [6.5, -3 + b], [hand.x, hand.y]), line(look.color, 3, [6.5, -3 + b], [hand.x, hand.y]));
  shapes.push(...move(accessoryShapes(look.accessory), hand.x - 1 + pose.sway * 0.5, hand.y, 0.85));
  return shapes;
}
