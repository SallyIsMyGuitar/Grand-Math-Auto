import { clampToRadius, joystickSteer, joystickVector } from './joystick';
import type { ActionId, InputState, ResettableSource } from './InputState';

const SOURCE = 'touch';

/** Ermittelt, ob die Touch-Bedienelemente (Joystick) sichtbar sein sollen. */
export function detectTouchDevice(win: Window = window): boolean {
  const forced = new URLSearchParams(win.location.search).get('touch');
  if (forced === '1') return true;
  if (forced === '0') return false;
  return win.matchMedia('(pointer: coarse)').matches || win.navigator.maxTouchPoints > 0;
}

/**
 * Virtueller Joystick: Pointer Events, Mehrfingerbedienung (jeder Finger nur sein Element). HUD-4: Mit `zone` ist er
 * schwebend – setzt der Daumen irgendwo in der Zone auf, springt der Joystick dorthin; beim Loslassen kehrt er an seine
 * Ruhestelle zurück. Ein Aufsetzen auf dem Joystick selbst bewegt ihn nicht. Pointer Capture liegt immer auf dem Joystick.
 */
export class VirtualJoystick implements ResettableSource {
  private pointerId: number | null = null;
  private readonly radius: number;
  private readonly unregister: () => void;
  /** Verschiebung des Joysticks gegenüber seiner Ruhestelle während einer Berührung (schwebend). */
  private shift = { x: 0, y: 0 };

  constructor(
    private readonly base: HTMLElement,
    private readonly knob: HTMLElement,
    private readonly input: InputState,
    private readonly zone: HTMLElement | null = null,
  ) {
    this.radius = 56;
    this.unregister = input.registerSource(this);
    zone?.addEventListener('pointerdown', this.onZoneDown);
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
    this.base.classList.add('joystick-aktiv');
    this.update(e);
  };

  /** HUD-4: Aufsetzen in der Zone neben dem Joystick – Joystick unter den Daumen holen (innerhalb des Bildschirms). */
  private readonly onZoneDown = (e: PointerEvent): void => {
    if (this.pointerId !== null || e.target !== this.zone) return;
    const rect = this.base.getBoundingClientRect();
    const half = rect.width / 2;
    const cx = Math.max(half, Math.min(window.innerWidth - half, e.clientX));
    const cy = Math.max(half, Math.min(window.innerHeight - half, e.clientY));
    this.shift = { x: this.shift.x + cx - (rect.left + half), y: this.shift.y + cy - (rect.top + half) };
    this.base.style.translate = `${this.shift.x}px ${this.shift.y}px`;
    this.base.classList.add('joystick-aktiv');
    this.onDown(e);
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
    this.input.setSteer(SOURCE, joystickSteer(dx, this.radius));
    const k = clampToRadius(dx, dy, this.radius);
    this.knob.style.transform = `translate(${k.x}px, ${k.y}px)`;
  }

  /** Lässt den Joystick los (auch bei Fokusverlust oder Menü). */
  release(): void {
    freeCapture(this.base, this.pointerId);
    this.pointerId = null;
    this.input.setAxis(SOURCE, 0, 0);
    this.input.setSteer(SOURCE, 0);
    this.knob.style.transform = 'translate(0px, 0px)';
    this.shift = { x: 0, y: 0 };
    this.base.style.translate = '';
    this.base.classList.remove('joystick-aktiv');
  }

  reset(): void {
    this.release();
  }

  destroy(): void {
    this.zone?.removeEventListener('pointerdown', this.onZoneDown);
    this.base.removeEventListener('pointerdown', this.onDown);
    this.base.removeEventListener('pointermove', this.onMove);
    this.base.removeEventListener('pointerup', this.onEnd);
    this.base.removeEventListener('pointercancel', this.onEnd);
    this.base.removeEventListener('lostpointercapture', this.onEnd);
    this.unregister();
    this.release();
  }
}

/**
 * Gibt ein noch bestehendes natives Pointer-Capture frei (Reset durch Dialog, Menü, Fokusverlust). Aufruf vor dem
 * Vergessen der ID; das folgende `lostpointercapture` trifft eine Quelle ohne ID und ist wirkungslos (keine Rekursion).
 */
function freeCapture(el: HTMLElement, pointerId: number | null): void {
  if (pointerId !== null && el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
}

/** Verknüpft ein Button-Element mit einer Aktion der gemeinsamen Eingabe. */
export class ActionButton implements ResettableSource {
  private pointerId: number | null = null;
  /** Eigener Quellschlüssel je Berührungssequenz: ein späterer Abbruch trifft nur seine eigene Flanke (R01). */
  private touchKey: string | null = null;
  private touchSeq = 0;
  private readonly unregister: () => void;

  constructor(
    private readonly el: HTMLElement,
    private readonly action: ActionId,
    private readonly input: InputState,
  ) {
    this.unregister = input.registerSource(this);
    el.addEventListener('pointerdown', this.onDown);
    el.addEventListener('pointerup', this.onUp);
    el.addEventListener('pointercancel', this.onCancel);
    el.addEventListener('lostpointercapture', this.onCancel);
  }

  private readonly onDown = (e: PointerEvent): void => {
    e.preventDefault(); // kein Fokus, kein Doppeltipp-Zoom
    if (this.pointerId !== null || this.el.getAttribute('aria-disabled') === 'true') return;
    this.pointerId = e.pointerId;
    this.touchKey = `${SOURCE}#${++this.touchSeq}`;
    this.el.setPointerCapture(e.pointerId);
    this.input.setAction(this.touchKey, this.action, true);
    this.el.classList.add('pressed');
  };

  /** Regulär beendeter Tipp: die vorgemerkte Flanke bleibt bis zum nächsten Simulationsschritt erhalten. */
  private readonly onUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointerId) return;
    this.release();
  };

  /**
   * Abbruch (pointercancel) oder unerwarteter Verlust von Pointer Capture: die Berührung gilt nicht als
   * Tipp. Nach einem regulären pointerup ist pointerId bereits null, ein folgendes lostpointercapture
   * wird dadurch ignoriert.
   */
  private readonly onCancel = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointerId) return;
    this.release(true);
  };

  release(cancelled = false): void {
    const key = this.touchKey;
    freeCapture(this.el, this.pointerId);
    this.pointerId = null;
    this.touchKey = null;
    if (key !== null) {
      if (cancelled) this.input.cancelAction(key, this.action);
      else this.input.setAction(key, this.action, false);
    }
    this.el.classList.remove('pressed');
  }

  reset(): void {
    this.release();
  }

  destroy(): void {
    this.el.removeEventListener('pointerdown', this.onDown);
    this.el.removeEventListener('pointerup', this.onUp);
    this.el.removeEventListener('pointercancel', this.onCancel);
    this.el.removeEventListener('lostpointercapture', this.onCancel);
    this.unregister();
    this.release(true);
  }
}
