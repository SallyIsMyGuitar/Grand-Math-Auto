import type { ContextAction, GameCore } from '../game/core';
import { ActionButton, VirtualJoystick, detectTouchDevice } from '../input/touch';
import type { ActionId, InputState } from '../input/InputState';
import { Minimap } from './minimap';

/** DOM-Overlay: Weltanzeige, Minimap, Menü, Joystick und kontextabhängige Aktionstasten. */
export class Hud {
  readonly minimap: Minimap;
  private readonly joystick: VirtualJoystick;
  private readonly buttons: Record<ActionId, { el: HTMLButtonElement; ctl: ActionButton }>;
  private readonly menu: HTMLElement;
  private readonly menuPanel: HTMLElement;
  private readonly resumeButton: HTMLButtonElement;
  private readonly menuButton: HTMLButtonElement;
  private lastActionsKey = '';
  private paused = false;
  private previousFocus: HTMLElement | null = null;
  private destroyed = false;
  private readonly cleanups: (() => void)[] = [];

  constructor(
    private readonly root: HTMLElement,
    private readonly core: GameCore,
    private readonly input: InputState,
    private readonly onPauseChange: (paused: boolean) => void,
  ) {
    const touch = detectTouchDevice();
    root.classList.toggle('touch-mode', touch);
    root.innerHTML = `
      <div class="hud-top-left" data-testid="world-label">
        <div class="world-name">${core.map.data.displayName}</div>
        ${core.map.data.placeholder ? '<div class="world-hint">Technischer Prototyp – provisorische Karte</div>' : ''}
      </div>
      <div class="hud-top-right">
        <canvas class="minimap" data-testid="minimap" aria-label="Minimap"></canvas>
        <button type="button" class="menu-button" data-testid="menu-button">Menü</button>
      </div>
      <div class="hud-bottom-left">
        <div class="joystick-base" data-testid="joystick" aria-label="Joystick">
          <div class="joystick-knob"></div>
        </div>
      </div>
      <div class="hud-bottom-right">
        <button type="button" class="action-button" data-testid="action2" data-slot="action2" tabindex="-1" hidden></button>
        <button type="button" class="action-button" data-testid="action1" data-slot="action1" tabindex="-1" hidden></button>
      </div>
      <div class="menu-overlay" data-testid="menu" hidden>
        <div class="menu-panel" role="dialog" aria-modal="true" aria-labelledby="menu-title" aria-describedby="menu-desc">
          <h2 id="menu-title">Menü</h2>
          <p id="menu-desc">Technischer Prototyp. Spielstand, Einstellungen, Weltwechsel und Missionen sind noch nicht verfügbar.</p>
          <p class="menu-controls">Steuerung: WASD oder Pfeiltasten (im Fahrzeug nur A/D bzw. links/rechts lenken) · P: Beschleunigen · L: Einsteigen, Bremsen, Aussteigen · Esc: Menü</p>
          <button type="button" class="menu-resume" data-testid="menu-resume">Weiterspielen</button>
        </div>
      </div>`;

    const q = <T extends HTMLElement>(sel: string): T => {
      const el = root.querySelector<T>(sel);
      if (!el) throw new Error(`HUD-Element fehlt: ${sel}`);
      return el;
    };

    this.minimap = new Minimap(q<HTMLCanvasElement>('.minimap'), core);
    this.joystick = new VirtualJoystick(q('.joystick-base'), q('.joystick-knob'), input);
    const b1 = q<HTMLButtonElement>('[data-slot="action1"]');
    const b2 = q<HTMLButtonElement>('[data-slot="action2"]');
    this.buttons = {
      action1: { el: b1, ctl: new ActionButton(b1, 'action1', input) },
      action2: { el: b2, ctl: new ActionButton(b2, 'action2', input) },
    };
    this.menu = q('.menu-overlay');
    this.menuButton = q<HTMLButtonElement>('.menu-button');
    this.menuPanel = q('.menu-panel');
    this.resumeButton = q<HTMLButtonElement>('.menu-resume');

    this.listen(this.menuButton, 'click', () => this.setPaused(true));
    this.listen(this.resumeButton, 'click', () => this.setPaused(false));
    this.listen(window, 'keydown', (e) => {
      const ke = e as KeyboardEvent;
      if (ke.code === 'Escape' && !ke.repeat) this.setPaused(!this.paused);
      else if (ke.code === 'Tab' && this.paused) this.trapTab(ke);
    });
    this.listen(window, 'resize', () => this.minimap.resize());
  }

  private listen(target: EventTarget, type: string, handler: (e: Event) => void): void {
    target.addEventListener(type, handler);
    this.cleanups.push(() => target.removeEventListener(type, handler));
  }

  /** Tab/Shift+Tab bleiben im geöffneten Dialog (Fokusfalle). */
  private trapTab(e: KeyboardEvent): void {
    const focusables = [...this.menuPanel.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')];
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!first || !last) return void e.preventDefault();
    const active = document.activeElement;
    if (!this.menuPanel.contains(active) || (e.shiftKey && active === first) || (!e.shiftKey && active === last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }

  /** Hintergrund (HUD-Elemente außer dem Menü) für Tastatur, Zeiger und Screenreader sperren. */
  private setBackgroundInert(inert: boolean): void {
    for (const child of Array.from(this.root.children)) {
      if (child !== this.menu) (child as HTMLElement).inert = inert;
    }
  }

  get isPaused(): boolean {
    return this.paused;
  }

  setPaused(paused: boolean): void {
    if (this.paused === paused) return;
    this.paused = paused;
    // Gesperrt + zurückgesetzt: Pause nimmt Tastatur, Touch und vorgemerkte Aktionen weg (in beide Richtungen).
    this.input.setLocked(paused);
    // Fokus merken, bevor der Hintergrund gesperrt wird (inert entzieht dem Element den Fokus).
    const active = document.activeElement;
    if (paused) this.previousFocus = active instanceof HTMLElement && active !== document.body ? active : null;
    this.menu.hidden = !paused;
    this.setBackgroundInert(paused);
    if (paused) {
      this.resumeButton.focus({ preventScroll: true });
    } else {
      const back = this.previousFocus;
      this.previousFocus = null;
      if (back?.isConnected && !back.hidden) back.focus({ preventScroll: true });
      else if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    }
    this.onPauseChange(paused);
  }

  /** Alle Eingabequellen (Tastatur, Joystick, Tasten, Flanken) zurücksetzen: Fokusverlust, Tab-Wechsel. */
  releaseInputs(): void {
    this.input.reset();
  }

  /** Entfernt alle Listener und den DOM-Inhalt; danach darf ein neues HUD dieselbe Wurzel nutzen. */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const c of this.cleanups.splice(0)) c();
    this.joystick.destroy();
    this.buttons.action1.ctl.destroy();
    this.buttons.action2.ctl.destroy();
    this.input.setLocked(false);
    this.root.classList.remove('touch-mode');
    this.root.replaceChildren();
  }

  update(): void {
    this.updateActions(this.core.getContextActions());
    this.minimap.draw();
  }

  private updateActions(actions: ContextAction[]): void {
    const key = actions.map((a) => `${a.slot}:${a.label}:${a.enabled}`).join('|');
    if (key === this.lastActionsKey) return;
    this.lastActionsKey = key;
    for (const slot of ['action1', 'action2'] as const) {
      const { el } = this.buttons[slot];
      const action = actions.find((a) => a.slot === slot);
      if (!action) {
        el.hidden = true;
        continue;
      }
      el.hidden = false;
      el.textContent = '';
      const keyEl = document.createElement('span');
      keyEl.className = 'action-key';
      keyEl.textContent = action.key;
      const labelEl = document.createElement('span');
      labelEl.className = 'action-label';
      labelEl.textContent = action.label;
      el.append(keyEl, labelEl);
      el.setAttribute('aria-disabled', String(!action.enabled));
      el.classList.toggle('disabled', !action.enabled);
    }
  }
}
