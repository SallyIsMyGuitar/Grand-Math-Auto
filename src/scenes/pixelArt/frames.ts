/**
 * GRAFIK-05 – Bildauswahl der Pixel-Art-Sprites (rein, ohne Phaser; Unit-Tests). Ausschließlich Darstellung: Position,
 * Richtung und Kollision kommen unverändert aus der Simulation. Animationen hängen nur von den Simulationsschritten ab.
 */
const TAU = Math.PI * 2;
const norm = (a: number): number => ((a % TAU) + TAU) % TAU;

/** Simulationsschritte je Laufbild (60 Schritte/s → 7,5 Bilder/s) und je Ruhebild. */
export const LAUF_SCHRITTE = 8;
export const RUHE_SCHRITTE = 40;
export const BRUNNEN_SCHRITTE = 12;

const R4 = ['o', 's', 'w', 'n'] as const;
const R8 = ['o', 'so', 's', 'sw', 'w', 'nw', 'n', 'no'] as const;

/** Laufrichtung aus dem Blickwinkel (Bogenmaß, 0 = Osten, im Uhrzeigersinn bei y nach unten). */
export function richtung(facing: number, richtungen: 4 | 8 = 4): string {
  const n = richtungen;
  const i = Math.round(norm(facing) / (TAU / n)) % n;
  return (n === 4 ? R4 : R8)[i]!;
}

/** Atlasname des Spielerbilds. Diagonalen (nur Erprobung T-L4/8) aus dem Vergleichssatz `spieler-v8`. */
export function spielerBild(facing: number, bewegt: boolean, steps: number, richtungen: 4 | 8 = 4): string {
  const r = richtung(facing, richtungen);
  const s = Math.max(0, Math.floor(steps));
  const satz = r.length === 2 ? 'shared_fig_spieler-v8' : 'shared_fig_spieler';
  return bewegt ? `${satz}_lauf-${r}-${Math.floor(s / LAUF_SCHRITTE) % 4}` : `${satz}_idle-${r}-${Math.floor(s / RUHE_SCHRITTE) % 2}`;
}

/** Index der 32 vorgerenderten Fahrzeugrichtungen (r00 = Osten, 11,25° je Schritt im Uhrzeigersinn). */
export function fahrzeugRichtung(heading: number): number {
  return Math.round(norm(heading) / (TAU / 32)) % 32;
}

export function fahrzeugBild(heading: number, lack: 'blau' | 'creme'): string {
  return `shared_veh_kleinwagen-${lack}_r${String(fahrzeugRichtung(heading)).padStart(2, '0')}`;
}

/** Lackvariante je Fahrzeug (deterministisch aus der Reihenfolge). */
export const fahrzeugLack = (index: number): 'blau' | 'creme' => (index % 2 === 0 ? 'blau' : 'creme');

export function brunnenBild(steps: number): string {
  return `zh_deko_brunnen_b${Math.floor(Math.max(0, steps) / BRUNNEN_SCHRITTE) % 3}`;
}
