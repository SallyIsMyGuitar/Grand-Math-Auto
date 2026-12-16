import type { LaneGraph } from './laneGraph';

/**
 * Ampeln (LW-2, Z16). „Wichtige Kreuzungen“ sind die Knoten, an denen zwei Hauptstraßen zusammentreffen (in Zahlenheim die
 * vier Einmündungen der Ausfallstraßen in den Ring); sie werden aus dem Fahrspurgraphen abgeleitet, ohne zusätzliche
 * Koordinaten. Phasen sind fest und für alle Ampeln gleich lang, je Ampel zeitversetzt (vorläufige Werte, L-E8).
 */

export type SignalColor = 'green' | 'yellow' | 'red';
export type Axis = 'h' | 'v';

/** Phasenfolge in Sekunden: Hauptrichtung grün, gelb, alle rot, Nebenrichtung grün, gelb, alle rot. */
export const SIGNAL_PHASES = { mainGreen: 10, sideGreen: 6, yellow: 2, allRed: 1 } as const;
export const SIGNAL_CYCLE = SIGNAL_PHASES.mainGreen + SIGNAL_PHASES.sideGreen + 2 * (SIGNAL_PHASES.yellow + SIGNAL_PHASES.allRed);

export interface Signal {
  /** Knoten der Kreuzung. */
  node: number;
  /** Straßen, deren Zufahrten die Ampel regelt. */
  roads: readonly string[];
  /** Achse der durchgehenden Straße (Hauptrichtung). */
  mainAxis: Axis;
  /** Zeitversatz im Umlauf (s), damit nicht alle Ampeln gleichzeitig umschalten. */
  offset: number;
}

/** Ampelkreuzungen: Knoten mit mindestens drei Armen, an denen mindestens zwei Hauptstraßen beteiligt sind. */
export function findSignals(graph: LaneGraph): Signal[] {
  const out: Signal[] = [];
  for (const n of graph.nodes) {
    if (n.deadEnd || n.arms < 3) continue;
    const lanes = graph.lanes.filter((l) => l.fromNode === n.index);
    const haupt = [...new Set(lanes.filter((l) => l.roadClass === 'haupt').map((l) => l.roadId))];
    if (haupt.length < 2) continue;
    // Hauptrichtung: die Straße mit zwei Armen an diesem Knoten (durchgehend), sonst die erste.
    const arms = (road: string) => lanes.filter((l) => l.roadId === road).length;
    const main = haupt.reduce((a, b) => (arms(b) > arms(a) ? b : a));
    const mainLane = lanes.find((l) => l.roadId === main)!;
    out.push({ node: n.index, roads: haupt, mainAxis: mainLane.dir.x !== 0 ? 'h' : 'v', offset: (out.length * 7) % SIGNAL_CYCLE });
  }
  return out;
}

/** Farben beider Achsen zur Zeit `t` (s). */
export function signalColors(sig: Signal, t: number): Record<Axis, SignalColor> {
  const p = SIGNAL_PHASES;
  const x = (((t + sig.offset) % SIGNAL_CYCLE) + SIGNAL_CYCLE) % SIGNAL_CYCLE;
  const side: Axis = sig.mainAxis === 'h' ? 'v' : 'h';
  let main: SignalColor = 'red';
  let other: SignalColor = 'red';
  const a = p.mainGreen, b = a + p.yellow, c = b + p.allRed, d = c + p.sideGreen, e = d + p.yellow;
  if (x < a) main = 'green';
  else if (x < b) main = 'yellow';
  else if (x < c) { /* alle rot */ }
  else if (x < d) other = 'green';
  else if (x < e) other = 'yellow';
  return { [sig.mainAxis]: main, [side]: other } as Record<Axis, SignalColor>;
}
