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
  private readonly menuButton: HTMLButtonElement;
  private lastActionsKey = '';
  private paused = false;

  constructor(
    root: HTMLElement,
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
        <button type="button" class="action-button" data-testid="action1" data-slot="action1" tabindex="-1" hidden></button>
        <button type="button" class="action-button" data-testid="action2" data-slot="action2" tabindex="-1" hidden></button>
      </div>
      <div class="menu-overlay" data-testid="menu" hidden>
        <div class="menu-panel" role="dialog" aria-modal="true" aria-labelledby="menu-title">
          <h2 id="menu-title">Menü</h2>
          <p>Technischer Prototyp. Spielstand, Einstellungen, Weltwechsel und Missionen sind noch nicht verfügbar.</p>
          <p class="menu-controls">Steuerung: WASD oder Pfeiltasten · E: Einsteigen/Aussteigen · F: Handbremse · Esc: Menü</p>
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
    this.menuButton.addEventListener('click', () => this.setPaused(true));
    q('.menu-resume').addEventListener('click', () => this.setPaused(false));

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && !e.repeat) this.setPaused(!this.paused);
    });
    window.addEventListener('resize', () => this.minimap.resize());
  }

  get isPaused(): boolean {
    return this.paused;
  }

  setPaused(paused: boolean): void {
    if (this.paused === paused) return;
    this.paused = paused;
    this.menu.hidden = !paused;
    this.releaseInputs();
    this.onPauseChange(paused);
  }

  /** Alle Touch-Eingaben lösen (Fokusverlust, Menü). */
  releaseInputs(): void {
    this.joystick.release();
    this.buttons.action1.ctl.release();
    this.buttons.action2.ctl.release();
    this.input.reset();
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
