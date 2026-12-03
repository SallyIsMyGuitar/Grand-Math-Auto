export type ActionId = 'action1' | 'action2';
export const ACTION_IDS: readonly ActionId[] = ['action1', 'action2'];

export interface Axis {
  x: number;
  y: number;
}

/**
 * Gemeinsame Eingabeabstraktion für Tastatur und Touch (und künftige Quellen).
 * Quellen schreiben nur hierher; das Spiel liest nur von hier.
 *
 * Achse: x > 0 rechts, y > 0 unten (Bildschirmkoordinaten), Länge ≤ 1.
 * Zu Fuß: Bewegungsrichtung. Im Fahrzeug: y < 0 Gas, y > 0 Bremse/Rückwärts, x Lenkung.
 */
export class InputState {
  private readonly axes = new Map<string, Axis>();
  private readonly held = new Map<ActionId, Set<string>>();
  private readonly pressed = new Set<ActionId>();

  constructor() {
    for (const id of ACTION_IDS) this.held.set(id, new Set());
  }

  setAxis(source: string, x: number, y: number): void {
    if (x === 0 && y === 0) this.axes.delete(source);
    else this.axes.set(source, { x, y });
  }

  setAction(source: string, action: ActionId, down: boolean): void {
    const sources = this.held.get(action);
    if (!sources) return;
    if (down) {
      if (!sources.has(source)) this.pressed.add(action);
      sources.add(source);
    } else {
      sources.delete(source);
    }
  }

  /** Summe aller Quellen, auf Länge 1 begrenzt. */
  getAxis(): Axis {
    let x = 0;
    let y = 0;
    for (const a of this.axes.values()) {
      x += a.x;
      y += a.y;
    }
    const len = Math.hypot(x, y);
    if (len > 1) return { x: x / len, y: y / len };
    return { x, y };
  }

  isHeld(action: ActionId): boolean {
    return (this.held.get(action)?.size ?? 0) > 0;
  }

  /** Liefert true genau einmal pro Tastendruck (auch bei Tipp zwischen zwei Frames). */
  consumePressed(action: ActionId): boolean {
    return this.pressed.delete(action);
  }

  /** Setzt alle Eingaben zurück (Fokusverlust, Menü, Pause). */
  reset(): void {
    this.axes.clear();
    for (const s of this.held.values()) s.clear();
    this.pressed.clear();
  }
}
