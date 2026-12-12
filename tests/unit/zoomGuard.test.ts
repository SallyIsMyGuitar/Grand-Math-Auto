// Issue #35 / ZH-R20 / ZH-R21: Schutz vor ungewolltem Seitenzoom (Doppeltipp, Pinch, bleibende Vergrößerung). Reine Logiktests mit
// Attrappen; die Wirkung auf einem echten iPad ist damit nicht nachgewiesen (physischer Test erforderlich, TESTING.md).
import { describe, expect, it } from 'vitest';
import {
  DOUBLE_TAP_DISTANCE_PX,
  DOUBLE_TAP_MS,
  GAME_SURFACE_SELECTOR,
  MAX_RESET_ATTEMPTS,
  READING_SELECTOR,
  TAP_MAX_MS,
  TAP_SLOP_PX,
  fixedScaleViewport,
  installZoomGuard,
  type ZoomGuard,
} from '../../src/ui/zoomGuard';

type Listener = (e: FakeEvent) => void;
interface FakeTouch { identifier: number; target: unknown; clientX: number; clientY: number }
interface FakeEvent {
  type: string;
  target: unknown;
  cancelable: boolean;
  defaultPrevented: boolean;
  changedTouches: FakeTouch[];
  touches?: FakeTouch[];
  preventDefault(): void;
}

function ev(type: string, target: unknown, cancelable = true, changedTouches: FakeTouch[] = []): FakeEvent {
  return {
    type, target, cancelable, defaultPrevented: false, changedTouches,
    preventDefault() { if (this.cancelable) this.defaultPrevented = true; },
  };
}

const VIEWPORT = 'width=device-width, initial-scale=1.0, viewport-fit=cover'; // wie index.html (ZH-R23: ohne Zoom-Sperre in der Meta)

class FakeDoc {
  readonly listeners = new Map<string, { fn: Listener; opts: unknown }[]>();
  readonly meta = { content: VIEWPORT, history: [VIEWPORT], setAttribute(_n: string, v: string) { this.content = v; this.history.push(v); }, getAttribute() { return this.content; } };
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

/** Element-Attrappen: `closest` trifft je nach Art die Spielsteuerung bzw. den Lesekontext. */
const control = (): { closest: (s: string) => unknown } => {
  const self = {};
  return { closest: (sel: string) => (sel === GAME_SURFACE_SELECTOR ? self : null) };
};
const reading = { closest: (sel: string) => (sel === READING_SELECTOR ? {} : null) };
const other = { closest: () => null };

class FakeViewport {
  scale = 1;
  private readonly ls: (() => void)[] = [];
  addEventListener(_t: 'resize', l: () => void): void { this.ls.push(l); }
  removeEventListener(_t: 'resize', l: () => void): void { this.ls.splice(this.ls.indexOf(l), 1); }
  resize(): void { for (const l of [...this.ls]) l(); }
  get listenerCount(): number { return this.ls.length; }
}

interface Setup { doc: FakeDoc; vv: FakeViewport | null; guard: ZoomGuard; clock: { t: number }; frames: (() => void)[]; readingOpen: { value: boolean } }

function setup(vv: FakeViewport | null = new FakeViewport()): Setup {
  const doc = new FakeDoc();
  const clock = { t: 1000 };
  const frames: (() => void)[] = [];
  const readingOpen = { value: false };
  const guard = installZoomGuard({
    doc: doc as unknown as Document,
    visualViewport: vv,
    now: () => clock.t,
    schedule: (fn) => void frames.push(fn),
    isReadingOpen: () => readingOpen.value,
  });
  return { doc, vv, guard, clock, frames, readingOpen };
}

const touch = (id: number, target: unknown, x = 100, y = 100): FakeTouch => ({ identifier: id, target, clientX: x, clientY: y });

/** Ein Einfingertipp (touchstart, optional touchmove, touchend nach `dur` ms); gibt das touchend-Ereignis zurück. */
function tap(s: Setup, target: unknown, o: { id?: number; x?: number; y?: number; dur?: number; moveTo?: [number, number]; endAt?: [number, number] } = {}): FakeEvent {
  const id = o.id ?? 1;
  const x = o.x ?? 100;
  const y = o.y ?? 100;
  s.doc.fire(ev('touchstart', target, true, [touch(id, target, x, y)]));
  if (o.moveTo) s.doc.fire(ev('touchmove', target, true, [touch(id, target, o.moveTo[0], o.moveTo[1])]));
  s.clock.t += o.dur ?? 40;
  return s.doc.fire(ev('touchend', target, true, [touch(id, target, o.endAt?.[0] ?? o.moveTo?.[0] ?? x, o.endAt?.[1] ?? o.moveTo?.[1] ?? y)]));
}

describe('Issue #35 / ZH-R21: Pinch (Gestenereignisse)', () => {
  it('Pinch außerhalb von Lesekontexten (Spielfläche, Steuerung, HUD): gesturestart, -change und -end werden abgebrochen', () => {
    const { doc } = setup();
    for (const target of [other, control()]) {
      for (const type of ['gesturestart', 'gesturechange', 'gestureend']) expect(doc.fire(ev(type, target)).defaultPrevented, type).toBe(true);
    }
  });

  it('ZH-R21: in Lesekontexten (Menü, Dialog, Aufgabenoverlay) werden Gesten nicht unterdrückt', () => {
    const { doc } = setup();
    for (const type of ['gesturestart', 'gesturechange', 'gestureend']) expect(doc.fire(ev(type, reading)).defaultPrevented, type).toBe(false);
  });

  it('Berührungsereignisse (Mehrfingerbedienung) werden nie abgebrochen: touchstart und touchmove bleiben unberührt', () => {
    const { doc } = setup();
    expect(doc.fire(ev('touchstart', control(), true, [touch(1, control())])).defaultPrevented).toBe(false);
    expect(doc.fire(ev('touchmove', control(), true, [touch(1, control())])).defaultPrevented).toBe(false);
    for (const l of doc.listeners.get('touchstart') ?? []) expect((l.opts as { passive: boolean }).passive).toBe(true);
    for (const l of doc.listeners.get('touchmove') ?? []) expect((l.opts as { passive: boolean }).passive).toBe(true);
  });
});

describe('ZH-R20: Doppeltipp nur bei räumlich und zeitlich zusammengehörigen Einfingertipps', () => {
  it('Doppeltipp auf demselben Bedienelement: der zweite touchend innerhalb von DOUBLE_TAP_MS wird abgebrochen, der erste nicht', () => {
    const s = setup();
    const p = control();
    expect(tap(s, p).defaultPrevented).toBe(false);
    s.clock.t += 100;
    expect(tap(s, p, { x: 110, y: 104 }).defaultPrevented).toBe(true);
    expect(s.guard.blockedDoubleTaps).toBe(1);
    s.clock.t += 100;
    expect(tap(s, p).defaultPrevented).toBe(true); // schnelle Dreierfolge
    expect(s.guard.blockedDoubleTaps).toBe(2);
  });

  it('langsames Tippen (≥ DOUBLE_TAP_MS zwischen den Tipps) wird nie abgebrochen', () => {
    const s = setup();
    const p = control();
    for (let i = 0; i < 5; i++) {
      expect(tap(s, p).defaultPrevented).toBe(false);
      s.clock.t += DOUBLE_TAP_MS;
    }
    expect(s.guard.blockedDoubleTaps).toBe(0);
  });

  it('unabhängige Berührungen verschiedener Bedienelemente sind kein Doppeltipp (Joystick, dann Taste, dann andere Taste)', () => {
    const s = setup();
    const joystick = control();
    const p = control();
    const l = control();
    expect(tap(s, joystick, { id: 1 }).defaultPrevented).toBe(false);
    s.clock.t += 20;
    expect(tap(s, p, { id: 2 }).defaultPrevented).toBe(false);
    s.clock.t += 20;
    expect(tap(s, l, { id: 3 }).defaultPrevented).toBe(false);
    expect(s.guard.blockedDoubleTaps).toBe(0);
  });

  it('ein dazwischenliegender Tipp auf ein anderes Element verhindert den Doppeltipp der ersten Taste nicht, ändert aber nichts an der Zuordnung', () => {
    const s = setup();
    const p = control();
    const joystick = control();
    expect(tap(s, p, { id: 1 }).defaultPrevented).toBe(false);
    s.clock.t += 30;
    expect(tap(s, joystick, { id: 2 }).defaultPrevented).toBe(false);
    s.clock.t += 30;
    expect(tap(s, p, { id: 3 }).defaultPrevented).toBe(true); // P zweimal kurz hintereinander: zusammengehörig
  });

  it('räumlich weit auseinanderliegende Tipps desselben Elements (> DOUBLE_TAP_DISTANCE_PX) sind kein Doppeltipp', () => {
    const s = setup();
    const canvas = control();
    expect(tap(s, canvas, { x: 100, y: 100 }).defaultPrevented).toBe(false);
    s.clock.t += 50;
    expect(tap(s, canvas, { x: 100 + DOUBLE_TAP_DISTANCE_PX + 10, y: 100 }).defaultPrevented).toBe(false);
    expect(s.guard.blockedDoubleTaps).toBe(0);
  });

  it('Berührungen mit Bewegung (> TAP_SLOP_PX, Ziehen am Joystick) sind kein Tipp und lösen keinen Doppeltipp aus', () => {
    const s = setup();
    const joystick = control();
    expect(tap(s, joystick, { moveTo: [100 + TAP_SLOP_PX + 8, 100] }).defaultPrevented).toBe(false);
    s.clock.t += 50;
    expect(tap(s, joystick).defaultPrevented).toBe(false); // der erste war ein Zug, kein Tipp
    expect(s.guard.blockedDoubleTaps).toBe(0);
  });

  it('ZH-R24: Endposition weit vom Start entfernt, aber ohne touchmove (Reviewfall 150 px), ist kein Tipp und löst keinen Doppeltipp aus', () => {
    const s = setup();
    const joystick = control();
    expect(tap(s, joystick, { x: 100, y: 100, endAt: [250, 100] }).defaultPrevented).toBe(false); // 150 px Abstand, keine Bewegungsmeldung
    s.clock.t += 50;
    expect(tap(s, joystick, { x: 100, y: 100 }).defaultPrevented).toBe(false); // an der Startposition des ersten: der erste war kein Tipp
    expect(s.guard.blockedDoubleTaps).toBe(0);
    s.clock.t += 50;
    expect(tap(s, joystick, { x: 100, y: 100 }).defaultPrevented).toBe(true); // zwei echte Tipps bleiben ein Doppeltipp
  });

  it('ZH-R24: Abstand Start→Ende genau an der Toleranz zählt noch als Tipp, knapp darüber nicht', () => {
    const s = setup();
    const p = control();
    tap(s, p, { endAt: [100 + TAP_SLOP_PX, 100] });
    s.clock.t += 50;
    expect(tap(s, p).defaultPrevented).toBe(true);
    const s2 = setup();
    const q = control();
    tap(s2, q, { endAt: [100 + TAP_SLOP_PX + 1, 100] });
    s2.clock.t += 50;
    expect(tap(s2, q).defaultPrevented).toBe(false);
  });

  it('kleine Bewegung innerhalb von TAP_SLOP_PX zählt weiterhin als Tipp', () => {
    const s = setup();
    const p = control();
    tap(s, p, { moveTo: [100 + TAP_SLOP_PX - 2, 100] });
    s.clock.t += 50;
    expect(tap(s, p).defaultPrevented).toBe(true);
  });

  it('lange Berührungen (> TAP_MAX_MS, gehaltene Taste) sind kein Tipp', () => {
    const s = setup();
    const p = control();
    expect(tap(s, p, { dur: TAP_MAX_MS + 100 }).defaultPrevented).toBe(false);
    s.clock.t += 50;
    expect(tap(s, p).defaultPrevented).toBe(false);
    expect(s.guard.blockedDoubleTaps).toBe(0);
  });

  it('zwei Finger auf demselben Element (Pinch/Mehrfinger) sind kein Einfingertipp; danach beginnt die Zählung neu', () => {
    const s = setup();
    const canvas = control();
    s.doc.fire(ev('touchstart', canvas, true, [touch(1, canvas, 100, 100)]));
    s.doc.fire(ev('touchstart', canvas, true, [touch(2, canvas, 140, 100)]));
    s.clock.t += 40;
    expect(s.doc.fire(ev('touchend', canvas, true, [touch(1, canvas)])).defaultPrevented).toBe(false);
    expect(s.doc.fire(ev('touchend', canvas, true, [touch(2, canvas)])).defaultPrevented).toBe(false);
    s.clock.t += 40;
    expect(tap(s, canvas, { id: 3 }).defaultPrevented).toBe(false); // erster Einfingertipp nach der Zweifingergeste
    s.clock.t += 40;
    expect(tap(s, canvas, { id: 4 }).defaultPrevented).toBe(true);
  });

  it('ein gehaltener Finger auf einem anderen Element (Joystick) macht Tipps auf P nicht zu Mehrfingertipps', () => {
    const s = setup();
    const joystick = control();
    const p = control();
    s.doc.fire(ev('touchstart', joystick, true, [touch(9, joystick, 60, 250)]));
    expect(tap(s, p, { id: 1 }).defaultPrevented).toBe(false);
    s.clock.t += 40;
    expect(tap(s, p, { id: 2 }).defaultPrevented).toBe(true); // schnelles P bei gehaltenem Joystick bleibt geschützt
    s.doc.fire(ev('touchend', joystick, true, [touch(9, joystick)]));
  });

  it('verlorenes touchend (Ziel aus dem Dokument entfernt) hinterlässt keinen Eintrag, der spätere Tipps als Mehrfingertipp zählt', () => {
    const s = setup();
    const p = control();
    s.doc.fire(ev('touchstart', p, true, [touch(1, p)])); // dieses touchend erreicht den Schutz nie
    s.clock.t += 500;
    // Neuer Tipp: die Berührungsliste des Ereignisses enthält nur den neuen Finger → der alte Eintrag wird verworfen.
    const start = ev('touchstart', p, true, [touch(2, p)]);
    start.touches = [touch(2, p)];
    s.doc.fire(start);
    s.clock.t += 40;
    expect(s.doc.fire(ev('touchend', p, true, [touch(2, p)])).defaultPrevented).toBe(false); // erster Tipp der Folge
    s.clock.t += 40;
    expect(tap(s, p, { id: 3 }).defaultPrevented).toBe(true); // der zweite wird erkannt (nicht fälschlich als Mehrfinger übersehen)
  });

  it('abgebrochene Berührung (touchcancel) beendet die Zählung des Elements', () => {
    const s = setup();
    const p = control();
    tap(s, p);
    s.clock.t += 30;
    s.doc.fire(ev('touchstart', p, true, [touch(2, p)]));
    s.doc.fire(ev('touchcancel', p, true, [touch(2, p)]));
    s.clock.t += 30;
    expect(tap(s, p, { id: 3 }).defaultPrevented).toBe(false);
  });

  it('Elemente außerhalb der Spielsteuerung (Menü, Dialoge, Overlay: Bedienung per click) werden nie abgebrochen', () => {
    const s = setup();
    for (let i = 0; i < 4; i++) {
      expect(tap(s, other, { id: i }).defaultPrevented).toBe(false);
      s.clock.t += 10;
    }
    expect(s.guard.blockedDoubleTaps).toBe(0);
  });

  it('nicht abbrechbare Ereignisse, fehlende Touchlisten und Ziele ohne closest() lösen keinen Fehler aus', () => {
    const s = setup();
    const p = control();
    tap(s, p);
    s.clock.t += 10;
    s.doc.fire(ev('touchstart', p, true, [touch(2, p)]));
    expect(s.doc.fire(ev('touchend', p, false, [touch(2, p)])).defaultPrevented).toBe(false);
    expect(() => s.doc.fire(ev('touchend', null))).not.toThrow();
    expect(() => s.doc.fire(ev('touchend', {}, true, [touch(7, {})]))).not.toThrow();
    expect(() => s.doc.fire(ev('touchstart', null, true, [touch(8, null)]))).not.toThrow();
  });
});

describe('ZH-R21: bleibende Vergrößerung', () => {
  it('fixedScaleViewport behält alle übrigen Direktiven und ersetzt nur die Skalierungswerte', () => {
    const fixed = fixedScaleViewport('width=device-width, initial-scale=2.0, maximum-scale=5, viewport-fit=cover, interactive-widget=resizes-content');
    expect(fixed).toContain('width=device-width');
    expect(fixed).toContain('viewport-fit=cover');
    expect(fixed).toContain('interactive-widget=resizes-content');
    expect(fixed).not.toContain('initial-scale=2.0');
    expect(fixed).not.toContain('maximum-scale=5');
    for (const d of ['initial-scale=1.0', 'minimum-scale=1.0', 'maximum-scale=1.0', 'user-scalable=no']) expect(fixed).toContain(d);
  });

  it('scale > 1: der Viewport wird zurückgesetzt, viewport-fit=cover bleibt dabei in jedem Zwischenzustand erhalten, danach wird der Ursprungswert wiederhergestellt', () => {
    const { doc, vv, guard, frames } = setup();
    vv!.scale = 2.4;
    vv!.resize();
    expect(guard.resets).toBe(1);
    for (const content of doc.meta.history) expect(content, content).toContain('viewport-fit=cover');
    expect(doc.meta.content).toContain('maximum-scale=1.0');
    expect(doc.meta.content).toContain('minimum-scale=1.0');
    vv!.resize(); // solange die Rückstellung läuft, keine zweite
    expect(guard.resets).toBe(1);
    for (const f of frames.splice(0)) f();
    expect(doc.meta.content).toBe(VIEWPORT);
    vv!.scale = 1;
    vv!.resize();
    expect(guard.resets).toBe(1); // unvergrößert: nichts zu tun
    vv!.scale = 1.5;
    vv!.resize();
    expect(guard.resets).toBe(2);
  });

  it('bereits beim Start erhöhte Skalierung wird sofort zurückgesetzt', () => {
    const vv = new FakeViewport();
    vv.scale = 1.8;
    const { guard, doc } = setup(vv);
    expect(guard.resets).toBe(1);
    expect(doc.meta.content).toContain('maximum-scale=1.0');
  });

  it('erfolglose Rückstellungen sind begrenzt: nach MAX_RESET_ATTEMPTS Versuchen ruht der Schutz, bis die Seite wieder unvergrößert ist', () => {
    const { vv, guard, frames } = setup();
    vv!.scale = 2;
    for (let i = 0; i < MAX_RESET_ATTEMPTS + 5; i++) {
      vv!.resize();
      for (const f of frames.splice(0)) f(); // Rückstellung wirkt nicht: scale bleibt 2
    }
    expect(guard.resets).toBe(MAX_RESET_ATTEMPTS);
    expect(guard.gaveUp).toBe(true);
    vv!.scale = 1; // Seite wieder unvergrößert: neue Versuche sind wieder möglich
    vv!.resize();
    expect(guard.gaveUp).toBe(false);
    vv!.scale = 2;
    vv!.resize();
    expect(guard.resets).toBe(MAX_RESET_ATTEMPTS + 1);
  });

  it('eine erfolgreiche Rückstellung zählt nicht als Fehlversuch: beliebig viele spätere Zooms werden zurückgesetzt', () => {
    const { vv, guard, frames } = setup();
    for (let i = 0; i < MAX_RESET_ATTEMPTS * 3; i++) {
      vv!.scale = 2;
      vv!.resize();
      for (const f of frames.splice(0)) f();
      vv!.scale = 1;
      vv!.resize();
    }
    expect(guard.resets).toBe(MAX_RESET_ATTEMPTS * 3);
    expect(guard.gaveUp).toBe(false);
  });

  it('Lesekontext offen (Menü, Dialog, Aufgabenoverlay): kein Zurücksetzen; nach dem Schließen setzt das nächste Tippen auf die Spielfläche zurück', () => {
    const s = setup();
    s.readingOpen.value = true;
    s.vv!.scale = 2.2;
    s.vv!.resize();
    expect(s.guard.resets).toBe(0);
    s.readingOpen.value = false;
    tap(s, other); // Tippen außerhalb der Spielfläche: keine Prüfung
    expect(s.guard.resets).toBe(0);
    tap(s, control());
    expect(s.guard.resets).toBe(1);
  });

  it('ohne visualViewport (ältere Browser) funktioniert der Rest; destroy entfernt alle Listener', () => {
    const { doc, guard } = setup(null);
    expect(doc.count('gesturestart')).toBe(1);
    guard.destroy();
    for (const type of ['gesturestart', 'gesturechange', 'gestureend', 'touchstart', 'touchmove', 'touchend', 'touchcancel']) expect(doc.count(type), type).toBe(0);
    const s = setup();
    s.guard.destroy();
    expect(s.vv!.listenerCount).toBe(0);
  });

  it('Negativkontrolle: ohne Guard bleiben Pinch und Doppeltipp unberührt (die Prüfungen oben messen also die Wirkung)', () => {
    const doc = new FakeDoc();
    expect(doc.fire(ev('gesturestart', other)).defaultPrevented).toBe(false);
    const p = control();
    expect(doc.fire(ev('touchend', p, true, [touch(1, p)])).defaultPrevented).toBe(false);
    expect(doc.fire(ev('touchend', p, true, [touch(2, p)])).defaultPrevented).toBe(false);
  });
});
