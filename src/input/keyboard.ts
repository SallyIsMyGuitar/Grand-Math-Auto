import type { ActionId, InputState, ResettableSource } from './InputState';

const UP = ['KeyW', 'ArrowUp'];
const DOWN = ['KeyS', 'ArrowDown'];
const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const ACTION_KEYS: Record<string, ActionId> = { KeyL: 'action1', KeyP: 'action2', KeyE: 'action3' };

const GAME_KEYS = new Set([...UP, ...DOWN, ...LEFT, ...RIGHT, ...Object.keys(ACTION_KEYS)]);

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
    if (this.input.isLocked) return true; // Pause: Taste gehört dem Spiel, wirkt aber nicht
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

    const action = ACTION_KEYS[code];
    if (action) this.input.setAction('keyboard', action, isDown);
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
      if (e.repeat) {
        if (GAME_KEYS.has(e.code)) e.preventDefault();
        return;
      }
      if (this.handleKey(e.code, true)) e.preventDefault();
    };
    const onUp = (rawEvent: Event): void => {
      const e = rawEvent as KeyboardEvent;
      if (this.handleKey(e.code, false)) e.preventDefault();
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
