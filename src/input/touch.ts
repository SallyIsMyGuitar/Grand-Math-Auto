import { clampToRadius, joystickVector } from './joystick';
import type { ActionId, InputState, ResettableSource } from './InputState';

const SOURCE = 'touch';

/** Ermittelt, ob die Touch-Bedienelemente (Joystick) sichtbar sein sollen. */
export function detectTouchDevice(win: Window = window): boolean {
  const forced = new URLSearchParams(win.location.search).get('touch');
  if (forced === '1') return true;
  if (forced === '0') return false;
  return win.matchMedia('(pointer: coarse)').matches || win.navigator.maxTouchPoints > 0;
}

/** Virtueller Joystick: Pointer Events, Mehrfingerbedienung (jeder Finger nur sein Element). */
export class VirtualJoystick implements ResettableSource {
  private pointerId: number | null = null;
  private readonly radius: number;
  private readonly unregister: () => void;

  constructor(
    private readonly base: HTMLElement,
    private readonly knob: HTMLElement,
    private readonly input: InputState,
  ) {
    this.radius = 56;
    this.unregister = input.registerSource(this);
    base.addEventListener('pointerdown', this.onDown);
    base.addEventListener('pointermove', this.onMove);
    base.addEventListener('pointerup', this.onEnd);
    base.addEventListener('pointercancel', this.onEnd);
    base.addEventListener('lostpointercapture', this.onEnd);
  }

  private readonly onDown = (e: PointerEvent): void => {
    if (this.pointerId !== null) return;
    e.preventDefault();
    this.pointerId = e.pointerId;
    this.base.setPointerCapture(e.pointerId);
    this.update(e);
  };

  private readonly onMove = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointerId) return;
    e.preventDefault();
    this.update(e);
  };

  private readonly onEnd = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointerId) return;
    this.release();
  };

  private update(e: PointerEvent): void {
    const rect = this.base.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const v = joystickVector(dx, dy, this.radius);
    this.input.setAxis(SOURCE, v.x, v.y);
    const k = clampToRadius(dx, dy, this.radius);
    this.knob.style.transform = `translate(${k.x}px, ${k.y}px)`;
  }

  /** Lässt den Joystick los (auch bei Fokusverlust oder Menü). */
  release(): void {
    this.pointerId = null;
    this.input.setAxis(SOURCE, 0, 0);
    this.knob.style.transform = 'translate(0px, 0px)';
  }

  reset(): void {
    this.release();
  }

  destroy(): void {
    this.base.removeEventListener('pointerdown', this.onDown);
    this.base.removeEventListener('pointermove', this.onMove);
    this.base.removeEventListener('pointerup', this.onEnd);
    this.base.removeEventListener('pointercancel', this.onEnd);
    this.base.removeEventListener('lostpointercapture', this.onEnd);
    this.unregister();
    this.release();
  }
}

/** Verknüpft ein Button-Element mit einer Aktion der gemeinsamen Eingabe. */
export class ActionButton implements ResettableSource {
  private pointerId: number | null = null;
  private readonly unregister: () => void;

  constructor(
    private readonly el: HTMLElement,
    private readonly action: ActionId,
    private readonly input: InputState,
  ) {
    this.unregister = input.registerSource(this);
    el.addEventListener('pointerdown', this.onDown);
    el.addEventListener('pointerup', this.onEnd);
    el.addEventListener('pointercancel', this.onEnd);
    el.addEventListener('lostpointercapture', this.onEnd);
  }

  private readonly onDown = (e: PointerEvent): void => {
    e.preventDefault(); // kein Fokus, kein Doppeltipp-Zoom
    if (this.pointerId !== null || this.el.getAttribute('aria-disabled') === 'true') return;
    this.pointerId = e.pointerId;
    this.el.setPointerCapture(e.pointerId);
    this.input.setAction(SOURCE, this.action, true);
    this.el.classList.add('pressed');
  };

  private readonly onEnd = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointerId) return;
    this.release();
  };

  release(): void {
    this.pointerId = null;
    this.input.setAction(SOURCE, this.action, false);
    this.el.classList.remove('pressed');
  }

  reset(): void {
    this.release();
  }

  destroy(): void {
    this.el.removeEventListener('pointerdown', this.onDown);
    this.el.removeEventListener('pointerup', this.onEnd);
    this.el.removeEventListener('pointercancel', this.onEnd);
    this.el.removeEventListener('lostpointercapture', this.onEnd);
    this.unregister();
    this.release();
  }
}
