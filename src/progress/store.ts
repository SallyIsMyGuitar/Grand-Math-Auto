// Fortschrittsspeicher der laufenden Sitzung (SP-1): hält den maßgeblichen ProgressState und meldet Änderungen.
// Lebt außerhalb einer Spielinstanz (main.ts), damit der Fortschritt einen Neustart der Instanz übersteht.
// Dauerhaft gesichert wird ausschließlich über den Spielstandscode (SP-2, N21).

import {
  completeSpecialMission,
  discoverPlace,
  discoverTeacher,
  emptyProgress,
  completeBegebenheit,
  completeGeschichte,
  recordMedal,
  setFigur,
  recordMission,
  sameProgress,
  scoreGoal,
  type MissionResult,
  type ProgressChange,
  type ProgressEvent,
  type ProgressState,
} from './model';
import type { BelohnungsId, Medaille } from './belohnung';
import type { FigurWahl } from './figur';

export type ProgressListener = (state: ProgressState, events: readonly ProgressEvent[]) => void;

export class ProgressStore {
  private current: ProgressState;
  /** Zuletzt gesicherter Stand (Code kopiert, als notiert bestätigt oder geladen, SV-E1); Vergleichsbasis für „ungesichert“. */
  private saved: ProgressState;
  private readonly listeners = new Set<ProgressListener>();
  private readonly savedListeners = new Set<() => void>();

  constructor(initial: ProgressState = emptyProgress()) {
    this.current = initial;
    this.saved = initial;
  }

  get state(): ProgressState {
    return this.current;
  }

  /** Fortschritt seit der letzten Sicherung verändert. */
  get unsaved(): boolean {
    return !sameProgress(this.current, this.saved);
  }

  /** Zuletzt gesicherter Stand. */
  get gesicherterStand(): ProgressState {
    return this.saved;
  }

  /**
   * SV-E1: Vermerkt einen Stand als gesichert (Code kopiert oder als notiert bestätigt). `stand` ist der Stand, zu dem der
   * Code gehört; hat sich der Fortschritt seitdem geändert, bleibt er ungesichert.
   */
  markSaved(stand: ProgressState = this.current): void {
    this.saved = stand;
    for (const l of [...this.savedListeners]) l();
  }

  /** SP-2: Meldung nach `markSaved` (Tab-Sicherung, Menüanzeige). */
  onSaved(listener: () => void): () => void {
    this.savedListeners.add(listener);
    return () => this.savedListeners.delete(listener);
  }

  onChange(listener: ProgressListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Ersetzt den gesamten Fortschritt (Laden eines Codes). Der neue Stand gilt als gesichert. */
  replace(state: ProgressState): void {
    this.current = state;
    this.saved = state;
    this.emit([]);
  }

  /** Wiederherstellung aus der Tab-Sicherung (SP-2): Stand und zuletzt gesicherter Stand getrennt. */
  restore(state: ProgressState, saved: ProgressState): void {
    this.current = state;
    this.saved = saved;
    this.emit([]);
  }

  recordMission(result: MissionResult): readonly ProgressEvent[] {
    return this.apply(recordMission(this.current, result));
  }

  discoverTeacher(teacherId: string): readonly ProgressEvent[] {
    return this.apply(discoverTeacher(this.current, teacherId));
  }

  discoverPlace(placeId: string): readonly ProgressEvent[] {
    return this.apply(discoverPlace(this.current, placeId));
  }

  completeSpecialMission(teacherId: string): readonly ProgressEvent[] {
    return this.apply(completeSpecialMission(this.current, teacherId));
  }

  /** GE-1: weitere Geschichte abgeschlossen (einmalig 50 XP). */
  completeGeschichte(id: string): readonly ProgressEvent[] {
    return this.apply(completeGeschichte(this.current, id));
  }

  /** FB-E1: Tor der Spielfigur beim Fußballspiel. */
  scoreGoal(): readonly ProgressEvent[] {
    return this.apply(scoreGoal(this.current));
  }

  /** BE-4: Begebenheit erledigt (einmalig 20 XP). */
  completeBegebenheit(id: string): readonly ProgressEvent[] {
    return this.apply(completeBegebenheit(this.current, id));
  }

  /** BS-E1: Ergebnis eines Belohnungsspiels (beste Medaille, keine XP). */
  recordMedal(id: BelohnungsId, medaille: Medaille | null): readonly ProgressEvent[] {
    return this.apply(recordMedal(this.current, id, medaille));
  }

  /** FA-1: Aussehen der Spielfigur ändern (Figurenauswahl, Menü „Figur ändern“). */
  setFigur(figur: FigurWahl): void {
    this.apply(setFigur(this.current, figur));
  }

  private apply(change: ProgressChange): readonly ProgressEvent[] {
    if (change.state === this.current) {
      // Ereignisse ohne Zustandsänderung (z. B. weiteres Tor) nur für Einblendungen melden.
      if (change.events.length > 0) this.emit(change.events);
      return change.events;
    }
    this.current = change.state;
    this.emit(change.events);
    return change.events;
  }

  private emit(events: readonly ProgressEvent[]): void {
    for (const l of [...this.listeners]) l(this.current, events);
  }
}
