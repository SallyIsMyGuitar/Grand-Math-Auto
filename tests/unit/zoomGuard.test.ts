// Issue #35: Schutz vor ungewolltem Seitenzoom (Doppeltipp, Pinch, bleibende Vergrößerung). Reine Logiktests mit Attrappen;
// die Wirkung auf einem echten iPad ist damit nicht nachgewiesen (physischer Test erforderlich, TESTING.md).
import { describe, expect, it } from 'vitest';
import { DOUBLE_TAP_MS, GAME_SURFACE_SELECTOR, installZoomGuard, type ZoomGuard } from '../../src/ui/zoomGuard';

type Listener = (e: FakeEvent) => void;
interface FakeEvent { type: string; target: unknown; cancelable: boolean; defaultPrevented: boolean; preventDefault(): void }

function ev(type: string, target: unknown, cancelable = true): FakeEvent {
  return {
    type, target, cancelable, defaultPrevented: false,
    preventDefault() { if (this.cancelable) this.defaultPrevented = true; },
  };
}

class FakeDoc {
  readonly listeners = new Map<string, { fn: Listener; opts: unknown }[]>();
  readonly meta = { content: 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover', setAttribute(_n: string, v: string) { this.content = v; }, getAttribute() { return this.content; } };
  addEventListener(type: string, fn: Listener, opts?: unknown): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), { fn, opts }]);
  }
  removeEventListener(type: string, fn: Listener): void {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter((l) => l.fn !== fn));
  }
  querySelector(sel: string): unknown { return sel === 'meta[name="viewport"]' ? this.meta : null; }
  fire(e: FakeEvent): FakeEvent {
    for (const l of this.listeners.get(e.type) ?? []) l.fn(e);
    return e;
  }
  count(type: string): number { return (this.listeners.get(type) ?? []).length; }
}

/** Element-Attrappe: `closest` trifft nur für die Spielsteuerung. */
const surface = { closest: (sel: string) => (sel === GAME_SURFACE_SELECTOR ? {} : null) };
const other = { closest: () => null };

class FakeViewport {
  scale = 1;
  private readonly ls: (() => void)[] = [];
  addEventListener(_t: 'resize', l: () => void): void { this.ls.push(l); }
  removeEventListener(_t: 'resize', l: () => void): void { this.ls.splice(this.ls.indexOf(l), 1); }
  resize(): void { for (const l of [...this.ls]) l(); }
  get listenerCount(): number { return this.ls.length; }
}

function setup(vv: FakeViewport | null = new FakeViewport()): { doc: FakeDoc; vv: FakeViewport | null; guard: ZoomGuard; clock: { t: number }; frames: (() => void)[] } {
  const doc = new FakeDoc();
  const clock = { t: 1000 };
  const frames: (() => void)[] = [];
  const guard = installZoomGuard({ doc: doc as unknown as Document, visualViewport: vv, now: () => clock.t, schedule: (fn) => void frames.push(fn) });
  return { doc, vv, guard, clock, frames };
}

describe('Issue #35: Zoom-Schutz', () => {
  it('Pinch (Safari-Gestenereignisse): gesturestart, gesturechange und gestureend werden abgebrochen', () => {
    const { doc } = setup();
    for (const type of ['gesturestart', 'gesturechange', 'gestureend']) expect(doc.fire(ev(type, other)).defaultPrevented, type).toBe(true);
  });

  it('Berührungsereignisse (Mehrfingerbedienung) werden nicht abgebrochen: touchstart/touchmove bleiben unberührt', () => {
    const { doc } = setup();
    expect(doc.count('touchstart')).toBe(0);
    expect(doc.count('touchmove')).toBe(0);
    expect(doc.fire(ev('touchstart', surface)).defaultPrevented).toBe(false);
  });

  it('Doppeltipp auf der Spielsteuerung: der zweite touchend innerhalb von DOUBLE_TAP_MS wird abgebrochen, der erste nicht', () => {
    const { doc, guard, clock } = setup();
    expect(doc.fire(ev('touchend', surface)).defaultPrevented).toBe(false);
    clock.t += DOUBLE_TAP_MS - 1;
    expect(doc.fire(ev('touchend', surface)).defaultPrevented).toBe(true);
    expect(guard.blockedDoubleTaps).toBe(1);
    clock.t += 10;
    expect(doc.fire(ev('touchend', surface)).defaultPrevented).toBe(true); // schnelle Dreierfolge
    expect(guard.blockedDoubleTaps).toBe(2);
  });

  it('langsames Tippen (≥ DOUBLE_TAP_MS) wird nie abgebrochen', () => {
    const { doc, guard, clock } = setup();
    for (let i = 0; i < 5; i++) {
      expect(doc.fire(ev('touchend', surface)).defaultPrevented).toBe(false);
      clock.t += DOUBLE_TAP_MS;
    }
    expect(guard.blockedDoubleTaps).toBe(0);
  });

  it('Elemente außerhalb der Spielsteuerung (Menü, Dialoge, Overlay: Bedienung per click) werden nie abgebrochen', () => {
    const { doc, guard, clock } = setup();
    for (let i = 0; i < 4; i++) {
      expect(doc.fire(ev('touchend', other)).defaultPrevented).toBe(false);
      clock.t += 10;
    }
    expect(guard.blockedDoubleTaps).toBe(0);
  });

  it('nicht abbrechbare Ereignisse und Ziele ohne closest() lösen keinen Fehler aus', () => {
    const { doc, clock } = setup();
    doc.fire(ev('touchend', surface));
    clock.t += 10;
    expect(doc.fire(ev('touchend', surface, false)).defaultPrevented).toBe(false);
    expect(() => doc.fire(ev('touchend', null))).not.toThrow();
    expect(() => doc.fire(ev('touchend', {}))).not.toThrow();
  });

  it('bleibende Vergrößerung: scale > 1 setzt den Viewport einmal zurück und stellt ihn im nächsten Bild wieder her', () => {
    const { doc, vv, guard, frames } = setup();
    const original = doc.meta.content;
    vv!.scale = 2.4;
    vv!.resize();
    expect(guard.resets).toBe(1);
    expect(doc.meta.content).toContain('maximum-scale=1.0');
    expect(doc.meta.content).toContain('minimum-scale=1.0');
    vv!.resize(); // solange die Rückstellung läuft, keine zweite
    expect(guard.resets).toBe(1);
    for (const f of frames.splice(0)) f();
    expect(doc.meta.content).toBe(original);
    vv!.scale = 1;
    vv!.resize();
    expect(guard.resets).toBe(1); // unvergrößert: nichts zu tun
    vv!.scale = 1.5;
    vv!.resize();
    expect(guard.resets).toBe(2);
  });

  it('ohne visualViewport (ältere Browser) funktioniert der Rest; destroy entfernt alle Listener', () => {
    const { doc, guard } = setup(null);
    expect(doc.count('gesturestart')).toBe(1);
    guard.destroy();
    for (const type of ['gesturestart', 'gesturechange', 'gestureend', 'touchend']) expect(doc.count(type), type).toBe(0);
    const s = setup();
    s.guard.destroy();
    expect(s.vv!.listenerCount).toBe(0);
  });

  it('Negativkontrolle: ohne Guard bleiben Pinch und Doppeltipp unberührt (die Prüfungen oben messen also die Wirkung)', () => {
    const doc = new FakeDoc();
    expect(doc.fire(ev('gesturestart', other)).defaultPrevented).toBe(false);
    expect(doc.fire(ev('touchend', surface)).defaultPrevented).toBe(false);
    expect(doc.fire(ev('touchend', surface)).defaultPrevented).toBe(false);
  });
});
