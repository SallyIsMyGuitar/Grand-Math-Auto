import type { InputState, ResettableSource } from './InputState';

// TB-E1 (Tastenbelegung am PC, Game Director 21.12.2026): moderne Belegung.
// Zu Fuß: WASD/Pfeile laufen, E interagiert (Sprechen, Einsteigen, Öffnen, Untersuchen).
// Im Fahrzeug: W/↑ Gas, S/↓ bremsen und nach Stillstand gehalten rückwärts, Leertaste bremsen ohne Rückwärtsgang,
// A/D bzw. ←/→ lenken, E aussteigen. Menü (Esc), Buch (B) und Karte (M) liegen im HUD.
const UP = ['KeyW', 'ArrowUp'];
const DOWN = ['KeyS', 'ArrowDown'];
const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const INTERACT = 'KeyE';
const HANDBRAKE = 'Space';
const MOVE_KEYS = [...UP, ...DOWN, ...LEFT, ...RIGHT];

const GAME_KEYS = new Set([...MOVE_KEYS, INTERACT, HANDBRAKE]);

/** Eingabefelder behalten alle Tasten (Spielstandscode, künftige Textfelder): dort löst keine Taste eine Spielaktion aus. */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (typeof Element === 'undefined' || !(target instanceof Element)) return false;
  if (target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return true;
  return false;
}

/** Übersetzt Tastaturcodes (KeyboardEvent.code, layoutunabhängig) in die gemeinsame Eingabe. */
export class KeyboardSource implements ResettableSource {
  private readonly down = new Set<string>();
  private readonly unregister: () => void;

  constructor(private readonly input: InputState) {
    this.unregister = input.registerSource(this);
  }

  /** Gibt true zurück, wenn die Taste vom Spiel belegt ist. */
  handleKey(code: string, isDown: boolean): boolean {
    if (!GAME_KEYS.has(code)) return false;
    if (this.input.isLocked) {
      // Pause: Taste gehört dem Spiel, wirkt aber nicht. Die Leertaste bleibt den Schaltflächen in Menü und Dialogen.
      return code !== HANDBRAKE;
    }
    if (code === INTERACT) {
      // Eine Flanke für beide Zustände: zu Fuß wirkt action1 (Interaktion), im Fahrzeug action3 (Aussteigen).
      if (isDown) {
        this.input.pulse('keyboard', 'action1');
        this.input.pulse('keyboard', 'action3');
      }
      return true;
    }
    if (isDown) this.down.add(code);
    else this.down.delete(code);

    const any = (codes: string[]): number => (codes.some((c) => this.down.has(c)) ? 1 : 0);
    const x = any(RIGHT) - any(LEFT);
    const y = any(DOWN) - any(UP);
    // Fußachse wie im Ausgangszustand normalisiert; die Fahrzeuglenkung erhält den rohen horizontalen Wert,
    // damit A/D unabhängig von W/S vollen Einschlag behalten.
    const len = Math.hypot(x, y) || 1;
    this.input.setAxis('keyboard', x / len, y / len);
    this.input.setSteer('keyboard', x);
    // Gas und Bremse werden ohne Flanke gehalten: zu Fuß ohne Wirkung, im Fahrzeug Pedale.
    this.input.setAction('keyboard', 'action2', any(UP) === 1, false);
    this.input.setAction('keyboard', 'action1', any(DOWN) === 1 || this.down.has(HANDBRAKE), false);
    return true;
  }

  reset(): void {
    this.down.clear();
    this.input.setAxis('keyboard', 0, 0);
    this.input.setSteer('keyboard', 0);
    this.input.setAction('keyboard', 'action1', false);
    this.input.setAction('keyboard', 'action2', false);
    this.input.setAction('keyboard', 'action3', false);
  }

  /** Registriert die Tastaturlistener; die Rückgabe entfernt sie und meldet die Quelle ab. */
  attach(target: Pick<EventTarget, 'addEventListener' | 'removeEventListener'>): () => void {
    const onDown = (rawEvent: Event): void => {
      const e = rawEvent as KeyboardEvent;
      if (isEditableTarget(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.repeat) {
        if (GAME_KEYS.has(e.code) && !(e.code === HANDBRAKE && this.input.isLocked)) e.preventDefault();
        return;
      }
      if (this.handleKey(e.code, true)) e.preventDefault();
    };
    const onUp = (rawEvent: Event): void => {
      const e = rawEvent as KeyboardEvent;
      // Loslassen immer verarbeiten (auch in Eingabefeldern), damit keine Taste hängen bleibt.
      if (this.handleKey(e.code, false) && !isEditableTarget(e.target)) e.preventDefault();
    };
    target.addEventListener('keydown', onDown);
    target.addEventListener('keyup', onUp);
    return () => {
      target.removeEventListener('keydown', onDown);
      target.removeEventListener('keyup', onUp);
      this.unregister();
      this.reset();
    };
  }
}
