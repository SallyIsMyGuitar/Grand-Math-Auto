/**
 * GRAFIK-05 – Bildauswahl der Pixel-Art-Sprites (rein, ohne Phaser; Unit-Tests). Ausschließlich Darstellung: Position,
 * Richtung und Kollision kommen unverändert aus der Simulation. Animationen hängen nur von den Simulationsschritten ab.
 */
import type { FahrzeugAnsicht } from '../../entities/vehicle';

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

/** FZ-2: Die neuen Arten sind nur im glatten Stil gezeichnet; der Pixel-Stil zeigt das ähnlichste vorhandene Bild. */
const PIXEL_ERSATZ: Readonly<Partial<Record<FahrzeugAnsicht, FahrzeugAnsicht>>> = {
  motorroller: 'fahrrad', 'motorroller-leer': 'fahrrad-leer', quad: 'fahrrad', 'quad-leer': 'fahrrad-leer',
  taxi: 'kleinwagen', cabrio: 'kleinwagen', 'cabrio-leer': 'kleinwagen', gelaendewagen: 'kleinwagen',
  muellwagen: 'lieferwagen', kipplaster: 'lieferwagen', wohnmobil: 'lieferwagen', postauto: 'lieferwagen', holztransporter: 'bus',
};

/** F-1: Bild einer Fahrzeugart; Kleinwagen in der Lackvariante `lack`. `fahrrad-leer` = abgestelltes Fahrrad ohne Fahrerin bzw. Fahrer. */
export function fahrzeugArtBild(art: FahrzeugAnsicht, heading: number, lack: 'blau' | 'creme'): string {
  const kind = PIXEL_ERSATZ[art] ?? art;
  if (kind === 'kleinwagen') return fahrzeugBild(heading, lack);
  return `shared_veh_${kind}_r${String(fahrzeugRichtung(heading)).padStart(2, '0')}`;
}

/** Lackvariante je Fahrzeug (deterministisch aus der Reihenfolge). */
export const fahrzeugLack = (index: number): 'blau' | 'creme' => (index % 2 === 0 ? 'blau' : 'creme');

/** Schwelle der Bewegungsachse wie in der Simulation (`stepPlayer`: Länge > 0,0001 bewegt die Figur). */
export const ACHSE_SCHWELLE = 0.0001;

/**
 * Bewegungszustand der Spielfigur als reine Funktion der Simulationsschrittfolge (GRAFIK-05.2).
 *
 * Maßgeblich ist die Bewegungsachse, mit der die Simulationsschritte liefen: Alle Schritte eines Renderbilds lesen
 * dieselbe Eingabe (sie ändert sich nur zwischen zwei Bildern), der Zustand jedes Schritts ist also bekannt, auch wenn
 * mehrere Schritte vor demselben Renderbild liegen. Renderbilder ohne neuen Schritt übernehmen den letzten Zustand.
 * Damit ergeben identische Schrittfolgen identische Animationszustände, unabhängig von Zahl und Takt der Renderbilder.
 * Bisher (GRAFIK-05.1) wurde die Position zwischen zwei Renderbildern verglichen; bei mehreren Schritten je Bild hing
 * das Ergebnis vom Renderintervall ab (zweiter Review-Befund). Folge der neuen Regel: Läuft die Figur gegen ein
 * Hindernis, zeigt sie die Laufanimation auf der Stelle (Eingabe aktiv), wie in Spielen dieses Genres üblich.
 */
export class Laufzustand {
  private schritt: number | null = null;
  private bewegtWert = false;

  /**
   * @param steps Simulationsschrittzähler nach dem Bild.
   * @param achse Bewegungsachse, mit der die Schritte dieses Bilds liefen (vor der Simulation gelesen).
   * @param zuFuss Spielfigur nach dem Bild zu Fuß (Ein- und Ausstieg wirken nur im ersten Schritt eines Bilds und vor
   *   dessen Bewegung; der Modus nach dem Bild gilt damit für den letzten Schritt).
   */
  aktualisieren(steps: number, achse: { x: number; y: number }, zuFuss = true): boolean {
    if (this.schritt !== null && steps !== this.schritt) this.bewegtWert = zuFuss && Math.hypot(achse.x, achse.y) > ACHSE_SCHWELLE;
    this.schritt = steps;
    return this.bewegtWert;
  }
}

export function brunnenBild(steps: number): string {
  return `zh_deko_brunnen_b${Math.floor(Math.max(0, steps) / BRUNNEN_SCHRITTE) % 3}`;
}
