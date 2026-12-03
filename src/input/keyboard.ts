import type { ActionId, InputState } from './InputState';

const UP = ['KeyW', 'ArrowUp'];
const DOWN = ['KeyS', 'ArrowDown'];
const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const ACTION_KEYS: Record<string, ActionId> = { KeyE: 'action1', KeyF: 'action2' };

const GAME_KEYS = new Set([...UP, ...DOWN, ...LEFT, ...RIGHT, ...Object.keys(ACTION_KEYS)]);

/** Übersetzt Tastaturcodes (KeyboardEvent.code, layoutunabhängig) in die gemeinsame Eingabe. */
export class KeyboardSource {
  private readonly down = new Set<string>();

  constructor(private readonly input: InputState) {}

  /** Gibt true zurück, wenn die Taste vom Spiel belegt ist. */
  handleKey(code: string, isDown: boolean): boolean {
    if (!GAME_KEYS.has(code)) return false;
    if (isDown) this.down.add(code);
    else this.down.delete(code);

    const any = (codes: string[]): number => (codes.some((c) => this.down.has(c)) ? 1 : 0);
    const x = any(RIGHT) - any(LEFT);
    const y = any(DOWN) - any(UP);
    const len = Math.hypot(x, y) || 1;
    this.input.setAxis('keyboard', x / len, y / len);

    const action = ACTION_KEYS[code];
    if (action) this.input.setAction('keyboard', action, isDown);
    return true;
  }

  reset(): void {
    this.down.clear();
    this.input.setAxis('keyboard', 0, 0);
    this.input.setAction('keyboard', 'action1', false);
    this.input.setAction('keyboard', 'action2', false);
  }

  attach(target: Window): () => void {
    const onDown = (e: KeyboardEvent): void => {
      if (e.repeat) {
        if (GAME_KEYS.has(e.code)) e.preventDefault();
        return;
      }
      if (this.handleKey(e.code, true)) e.preventDefault();
    };
    const onUp = (e: KeyboardEvent): void => {
      if (this.handleKey(e.code, false)) e.preventDefault();
    };
    target.addEventListener('keydown', onDown);
    target.addEventListener('keyup', onUp);
    return () => {
      target.removeEventListener('keydown', onDown);
      target.removeEventListener('keyup', onUp);
    };
  }
}
