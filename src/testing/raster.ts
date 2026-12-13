/**
 * GRAFIK-05.2: Rasterphasen-Analyse eines Bildausschnitts aus dem Zeichenpuffer (reine Funktion, auch im Unit-Test).
 *
 * Bei ganzzahliger Rasterung mit Zoom z liegt jede Farbgrenze auf einer Weltpixelgrenze. Im Puffer heißt das: Jede
 * waagrechte Farbgrenze liegt bei einer absoluten Pufferkoordinate x mit x mod z = px, jede senkrechte bei y mod z = py,
 * mit EINER gemeinsamen Phase (px, py) für den ganzen Ausschnitt. Reine Lauflängen reichen dafür nicht: Zwei gegeneinander
 * verschobene, je für sich korrekt gerasterte Bereiche haben ebenfalls nur Läufe mit Vielfachen von z.
 * Keine Toleranz: Jede Grenze außerhalb der erwarteten Phase ist eine Abweichung.
 */
export interface RasterAbweichung {
  achse: 'x' | 'y';
  /** Absolute Pufferkoordinate des ersten Pixels nach der Grenze. */
  x: number;
  y: number;
  phase: number;
}

export interface RasterPhasen {
  zoom: number;
  /** Erwartete Phase je Achse (aus der Kameramatrix) bzw. ohne Vorgabe die häufigste beobachtete. */
  phase: { x: number; y: number };
  /** Anzahl der Farbgrenzen je Phase und Achse. */
  verteilung: { x: number[]; y: number[] };
  grenzen: number;
  abweichungen: number;
  /** Die ersten Abweichungen mit Koordinaten (Fehlersuche). */
  beispiele: RasterAbweichung[];
}

const mod = (a: number, z: number): number => ((a % z) + z) % z;

/**
 * @param d RGBA-Daten des Ausschnitts (Breite w, Höhe h), Ursprung bei Pufferkoordinate (ox, oy).
 * @param z ganzzahliger Zoom (Pufferpixel je Weltpixel).
 * @param erwartet erwartete Phase je Achse; ohne Angabe wird die häufigste Phase verwendet (nur Gegenproben).
 */
export function rasterPhasen(
  d: ArrayLike<number>,
  w: number,
  h: number,
  z: number,
  ox: number,
  oy: number,
  erwartet?: { x: number; y: number },
  maxBeispiele = 20,
): RasterPhasen {
  if (!Number.isInteger(z) || z < 1) throw new Error(`Rasterphasen nur für ganzzahligen Zoom (erhalten: ${z})`);
  const vx = new Array<number>(z).fill(0);
  const vy = new Array<number>(z).fill(0);
  const gleich = (i: number, j: number): boolean => d[i] === d[j] && d[i + 1] === d[j + 1] && d[i + 2] === d[j + 2] && d[i + 3] === d[j + 3];
  const roh: RasterAbweichung[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (x > 0 && !gleich(i, i - 4)) {
        const p = mod(ox + x, z);
        vx[p]!++;
        roh.push({ achse: 'x', x: ox + x, y: oy + y, phase: p });
      }
      if (y > 0 && !gleich(i, i - w * 4)) {
        const p = mod(oy + y, z);
        vy[p]!++;
        roh.push({ achse: 'y', x: ox + x, y: oy + y, phase: p });
      }
    }
  }
  const haeufigste = (v: number[]): number => v.indexOf(Math.max(...v));
  const phase = erwartet ? { x: mod(erwartet.x, z), y: mod(erwartet.y, z) } : { x: haeufigste(vx), y: haeufigste(vy) };
  const abw = roh.filter((r) => r.phase !== phase[r.achse]);
  return {
    zoom: z,
    phase,
    verteilung: { x: vx, y: vy },
    grenzen: roh.length,
    abweichungen: abw.length,
    beispiele: abw.slice(0, maxBeispiele),
  };
}
