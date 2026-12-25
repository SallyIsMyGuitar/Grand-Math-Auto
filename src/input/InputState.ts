export type ActionId = 'action1' | 'action2' | 'action3';
export const ACTION_IDS: readonly ActionId[] = ['action1', 'action2', 'action3'];
/**
 * Einmalige Aktionen: nur hier werden Flanken vorgemerkt und per consumePressed() konsumiert.
 * action1: zu Fuß Einsteigen/Interaktion (Flanke), im Fahrzeug Bremse/Rückwärts (gehalten);
 * action3: Aussteigen (Flanke, nur im Fahrzeug). Tastatur (TB-E7): L/E erzeugen beide Flanken, S/↓/K/Leertaste halten action1 ohne Flanke.
 * Kontinuierliche Aktionen (action2 = Gas; Tastatur W/↑) werden über isHeld() gelesen;
 * für sie wird keine Flanke gespeichert (sonst wüchse der Bestand je Berührungssequenz ungenutzt an).
 */
export const EDGE_ACTIONS: readonly ActionId[] = ['action1', 'action3'];

export interface Axis {
  x: number;
  y: number;
}

/** Eine Eingabequelle mit eigenem Zustand (Tastatur, Joystick, Aktionstaste, …). */
export interface ResettableSource {
  /** Verwirft allen internen Zustand (gehaltene Tasten, aktive Finger) und meldet Neutralzustand. */
  reset(): void;
}

/**
 * Gemeinsame Eingabeabstraktion für Tastatur und Touch (und künftige Quellen).
 * Quellen schreiben nur hierher; das Spiel liest nur von hier.
 *
 * Achse: x > 0 rechts, y > 0 unten (Bildschirmkoordinaten), Länge ≤ 1.
 * Zu Fuß: Bewegungsrichtung. Im Fahrzeug lenkt der separate Lenkwert (getSteer); Gas (action2), Bremse/Rückwärts (action1) und Aussteigen (action3) sind Aktionen.
 */
export class InputState {
  private readonly axes = new Map<string, Axis>();
  /** Horizontale Lenkachse je Quelle (-1…1), unabhängig von der radialen Fußachse. */
  private readonly steers = new Map<string, number>();
  private readonly held = new Map<ActionId, Set<string>>();
  /** Vorgemerkte, noch nicht konsumierte Aktionsflanken je Aktion und Quelle (für gezieltes Verwerfen). */
  private readonly pressed = new Map<ActionId, Set<string>>();
  private readonly sources = new Set<ResettableSource>();
  private locked = false;
  private throttleReleases = 0;
  private brakeReleases = 0;

  constructor() {
    for (const id of ACTION_IDS) {
      this.held.set(id, new Set());
      if (EDGE_ACTIONS.includes(id)) this.pressed.set(id, new Set());
    }
  }

  /** Meldet eine Quelle an, damit reset() auch ihren internen Zustand verwirft. Gibt die Abmeldung zurück. */
  registerSource(source: ResettableSource): () => void {
    this.sources.add(source);
    return () => void this.sources.delete(source);
  }

  /** Gesperrt (Pause/Menü): neue Eingaben werden ignoriert. Jeder Wechsel setzt alles zurück. */
  setLocked(locked: boolean): void {
    this.locked = locked;
    this.reset();
  }

  get isLocked(): boolean {
    return this.locked;
  }

  setAxis(source: string, x: number, y: number): void {
    if (this.locked && (x !== 0 || y !== 0)) return;
    if (x === 0 && y === 0) this.axes.delete(source);
    else this.axes.set(source, { x, y });
  }

  /** Lenkwert der Quelle für die Fahrzeuglenkung (nur horizontal, -1…1). 0 entfernt den Eintrag. */
  setSteer(source: string, value: number): void {
    if (this.locked && value !== 0) return;
    if (value === 0) this.steers.delete(source);
    else this.steers.set(source, Math.max(-1, Math.min(1, value)));
  }

  /**
   * Hält bzw. löst eine Aktion. `edge: false` hält die Aktion ohne Flanke (Tastatur: S/↓/K/Leertaste bremsen im Fahrzeug,
   * lösen zu Fuß aber keine Interaktion aus).
   */
  setAction(source: string, action: ActionId, down: boolean, edge = true): void {
    const sources = this.held.get(action);
    if (!sources || (this.locked && down)) return;
    if (down) {
      if (edge && !sources.has(source)) this.pressed.get(action)?.add(source);
      sources.add(source);
    } else {
      this.releaseAction(source, action);
    }
  }

  /**
   * Merkt nur eine Flanke vor, ohne die Aktion zu halten (Tastatur L/E: zu Fuß Interaktion über action1, im Fahrzeug
   * Aussteigen über action3; die jeweils andere Flanke ist in diesem Zustand wirkungslos). Nur für EDGE_ACTIONS.
   */
  pulse(source: string, action: ActionId): void {
    if (this.locked) return;
    this.pressed.get(action)?.add(source);
  }

  /**
   * Abgebrochene Eingabe (z. B. pointercancel): lässt die Aktion los UND verwirft die noch nicht
   * konsumierte Flanke genau dieser Quelle. Flanken anderer Quellen bleiben erhalten.
   */
  cancelAction(source: string, action: ActionId): void {
    this.releaseAction(source, action);
    this.pressed.get(action)?.delete(source);
  }

  private releaseAction(source: string, action: ActionId): void {
    const sources = this.held.get(action)!;
    if (sources.delete(source) && sources.size === 0) {
      if (action === 'action2') this.throttleReleases++;
      else if (action === 'action1') this.brakeReleases++;
    }
  }

  /** Zählt vollständiges Loslassen von Gas (action2) auch zwischen zwei Simulationsschritten. */
  get throttleReleaseCount(): number {
    return this.throttleReleases;
  }

  /** Zählt vollständiges Loslassen der Bremse (action1) auch zwischen zwei Simulationsschritten. */
  get brakeReleaseCount(): number {
    return this.brakeReleases;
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

  /**
   * Lenkung im Fahrzeug: Summe der horizontalen Lenkwerte aller Quellen, auf -1…1 begrenzt.
   * Vertikale Bewegungen (Joystick oben/unten, W/S) haben hier keine Wirkung.
   */
  getSteer(): number {
    let x = 0;
    for (const v of this.steers.values()) x += v;
    return Math.max(-1, Math.min(1, x));
  }

  isHeld(action: ActionId): boolean {
    return (this.held.get(action)?.size ?? 0) > 0;
  }

  /** Liefert true genau einmal pro Tastendruck (auch bei Tipp zwischen zwei Frames). Nur für EDGE_ACTIONS; sonst immer false. */
  consumePressed(action: ActionId): boolean {
    const sources = this.pressed.get(action);
    if (!sources || sources.size === 0) return false;
    sources.clear();
    return true;
  }

  /**
   * Einziger Reset-Pfad (Fokusverlust, Tab-Wechsel, Menü, Pause): leert den gemeinsamen Zustand
   * inklusive vorgemerkter Aktionsflanken und lässt alle angemeldeten Quellen ihren eigenen
   * Zustand verwerfen. Ein späteres keyup/pointerup ist dafür nicht nötig.
   */
  reset(): void {
    for (const source of this.sources) source.reset();
    if (this.isHeld('action2')) this.throttleReleases++;
    if (this.isHeld('action1')) this.brakeReleases++;
    this.axes.clear();
    this.steers.clear();
    for (const s of this.held.values()) s.clear();
    for (const s of this.pressed.values()) s.clear();
  }
}
