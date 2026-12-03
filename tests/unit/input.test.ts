import { describe, expect, it } from 'vitest';
import { InputState } from '../../src/input/InputState';
import { clampToRadius, joystickVector } from '../../src/input/joystick';
import { KeyboardSource } from '../../src/input/keyboard';
import { ActionButton } from '../../src/input/touch';

describe('KeyboardSource → InputState', () => {
  it('bildet WASD und Pfeiltasten auf dieselbe Achse ab', () => {
    for (const [up, left] of [['KeyW', 'KeyA'], ['ArrowUp', 'ArrowLeft']] as const) {
      const input = new InputState();
      const kb = new KeyboardSource(input);
      kb.handleKey(up, true);
      expect(input.getAxis()).toEqual({ x: 0, y: -1 });
      kb.handleKey(left, true);
      const a = input.getAxis();
      expect(a.x).toBeCloseTo(-Math.SQRT1_2);
      expect(a.y).toBeCloseTo(-Math.SQRT1_2);
      kb.handleKey(up, false);
      kb.handleKey(left, false);
      expect(input.getAxis()).toEqual({ x: 0, y: 0 });
    }
  });

  it('hebt entgegengesetzte Tasten auf', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyA', true);
    kb.handleKey('KeyD', true);
    expect(input.getAxis()).toEqual({ x: 0, y: 0 });
  });

  it('E und F lösen Aktion 1 und 2 aus; ein Druck wird genau einmal gemeldet', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyE', true);
    kb.handleKey('KeyE', false); // Tipp zwischen zwei Frames
    expect(input.consumePressed('action1')).toBe(true);
    expect(input.consumePressed('action1')).toBe(false);
    kb.handleKey('KeyF', true);
    expect(input.isHeld('action2')).toBe(true);
    kb.handleKey('KeyF', false);
    expect(input.isHeld('action2')).toBe(false);
  });

  it('ignoriert nicht belegte Tasten', () => {
    const kb = new KeyboardSource(new InputState());
    expect(kb.handleKey('KeyQ', true)).toBe(false);
  });

  it('reset löscht gehaltene Tasten (Fokusverlust)', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyW', true);
    kb.handleKey('KeyF', true);
    input.reset();
    kb.reset();
    expect(input.getAxis()).toEqual({ x: 0, y: 0 });
    expect(input.isHeld('action2')).toBe(false);
  });
});

describe('InputState (Quellen mischen)', () => {
  it('addiert Tastatur und Touch und begrenzt auf Länge 1', () => {
    const input = new InputState();
    input.setAxis('keyboard', 1, 0);
    input.setAxis('touch', 1, 0);
    expect(input.getAxis()).toEqual({ x: 1, y: 0 });
  });

  it('Aktion bleibt gehalten, solange eine Quelle sie hält', () => {
    const input = new InputState();
    input.setAction('keyboard', 'action1', true);
    input.setAction('touch', 'action1', true);
    input.setAction('keyboard', 'action1', false);
    expect(input.isHeld('action1')).toBe(true);
    input.setAction('touch', 'action1', false);
    expect(input.isHeld('action1')).toBe(false);
  });
});

describe('Virtueller Joystick (Mathematik)', () => {
  it('liefert innerhalb der Totzone 0', () => {
    expect(joystickVector(3, 3, 56)).toEqual({ x: 0, y: 0 });
  });
  it('liefert am Rand und darüber Länge 1 in der richtigen Richtung', () => {
    const v = joystickVector(0, -200, 56);
    expect(v.x).toBeCloseTo(0);
    expect(v.y).toBeCloseTo(-1);
    const d = joystickVector(100, 100, 56);
    expect(Math.hypot(d.x, d.y)).toBeCloseTo(1);
  });
  it('skaliert zwischen Totzone und Rand stetig', () => {
    const v = joystickVector(28, 0, 56);
    expect(v.x).toBeGreaterThan(0.3);
    expect(v.x).toBeLessThan(0.5);
  });
  it('begrenzt die Knopfanzeige auf den Radius', () => {
    const k = clampToRadius(300, 400, 50);
    expect(Math.hypot(k.x, k.y)).toBeCloseTo(50);
  });
  it('behandelt Radius 0 ohne Fehler', () => {
    expect(joystickVector(10, 10, 0)).toEqual({ x: 0, y: 0 });
  });
});

/** Minimale Tastaturereignisse für Node (kein DOM): reicht für KeyboardSource.attach. */
function keyEvent(type: 'keydown' | 'keyup', code: string, repeat = false): Event {
  return Object.assign(new Event(type, { cancelable: true }), { code, repeat });
}
const press = (t: EventTarget, code: string): boolean => t.dispatchEvent(keyEvent('keydown', code));
const release = (t: EventTarget, code: string): boolean => t.dispatchEvent(keyEvent('keyup', code));
const NEUTRAL = { x: 0, y: 0 };

describe('Einheitlicher Eingabe-Reset (GMA-P1-01)', () => {
  const setup = () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    const target = new EventTarget();
    const detach = kb.attach(target);
    return { input, kb, target, detach };
  };

  it('Regression: D halten, Blur, D-keyup entfällt, S kurz drücken – die alte Richtung bleibt aus', () => {
    const { input, target } = setup();
    press(target, 'KeyD');
    expect(input.getAxis()).toEqual({ x: 1, y: 0 });

    input.reset(); // blur: gemeinsamer Reset – KEIN keyup für D

    expect(input.getAxis()).toEqual(NEUTRAL);
    press(target, 'KeyS');
    expect(input.getAxis()).toEqual({ x: 0, y: 1 }); // nur S, nicht D+S diagonal
    release(target, 'KeyS');
    expect(input.getAxis()).toEqual(NEUTRAL); // vorher: hängendes D → {x: 1, y: 0}
  });

  it('das Loslassen der verlorenen Taste ist nicht nötig; ein spätes keyup schadet nicht', () => {
    const { input, target } = setup();
    press(target, 'KeyD');
    input.reset();
    release(target, 'KeyD');
    expect(input.getAxis()).toEqual(NEUTRAL);
    press(target, 'KeyA');
    release(target, 'KeyA');
    expect(input.getAxis()).toEqual(NEUTRAL);
  });

  it('Auto-Repeat einer weiter gehaltenen Taste reaktiviert sie nach dem Reset nicht', () => {
    const { input, target } = setup();
    press(target, 'KeyD');
    input.reset();
    target.dispatchEvent(keyEvent('keydown', 'KeyD', true));
    target.dispatchEvent(keyEvent('keydown', 'KeyD', true));
    expect(input.getAxis()).toEqual(NEUTRAL);
  });

  it('Fahrzeugsteuerung: Gas + Lenken + Handbremse werden vollständig zurückgesetzt', () => {
    const { input, target } = setup();
    press(target, 'KeyW');
    press(target, 'KeyD');
    press(target, 'KeyF');
    expect(input.getAxis().y).toBeLessThan(0);
    expect(input.isHeld('action2')).toBe(true);
    input.reset();
    expect(input.getAxis()).toEqual(NEUTRAL);
    expect(input.isHeld('action2')).toBe(false);
    // Neue Eingabe nach dem Reset: nur Lenken links, kein altes Gas/Rechts.
    press(target, 'KeyA');
    expect(input.getAxis()).toEqual({ x: -1, y: 0 });
    release(target, 'KeyA');
    expect(input.getAxis()).toEqual(NEUTRAL);
    expect(input.isHeld('action2')).toBe(false);
  });

  it('vorgemerkte Aktionsflanken werden verworfen (E getippt, dann Reset vor dem nächsten Schritt)', () => {
    const { input, target } = setup();
    press(target, 'KeyE');
    release(target, 'KeyE');
    input.reset();
    expect(input.consumePressed('action1')).toBe(false);
  });

  it('Touch-Zustand: angemeldete Quellen (Joystick, Aktionstaste) werden mit zurückgesetzt', () => {
    const { input } = setup();
    let touchActive = true;
    input.registerSource({
      reset: () => {
        touchActive = false;
        input.setAxis('touch', 0, 0);
        input.setAction('touch', 'action1', false);
      },
    });
    input.setAxis('touch', 0.5, 0.5);
    input.setAction('touch', 'action1', true);
    input.reset();
    expect(touchActive).toBe(false);
    expect(input.getAxis()).toEqual(NEUTRAL);
    expect(input.isHeld('action1')).toBe(false);
    expect(input.consumePressed('action1')).toBe(false);
  });

  it('Menü-Pause (setLocked): gehaltene Eingaben werden gelöscht, neue ignoriert, nach dem Fortsetzen neutral', () => {
    const { input, target } = setup();
    press(target, 'KeyD');
    input.setLocked(true); // Menü öffnet
    expect(input.getAxis()).toEqual(NEUTRAL);
    press(target, 'KeyW');
    press(target, 'KeyE');
    input.setAxis('touch', 1, 0);
    input.setAction('touch', 'action2', true);
    expect(input.getAxis()).toEqual(NEUTRAL);
    expect(input.isHeld('action2')).toBe(false);
    expect(input.consumePressed('action1')).toBe(false);

    input.setLocked(false); // Weiterspielen, W/D/E sind physisch evtl. noch gedrückt
    expect(input.getAxis()).toEqual(NEUTRAL);
    release(target, 'KeyW');
    release(target, 'KeyD');
    expect(input.getAxis()).toEqual(NEUTRAL);
    press(target, 'KeyS');
    expect(input.getAxis()).toEqual({ x: 0, y: 1 });
  });

  it('Tab-Wechsel/visibilitychange nutzt denselben Reset-Pfad wie Blur (gleiche Methode)', () => {
    const { input, target } = setup();
    press(target, 'KeyA');
    press(target, 'KeyE');
    input.reset(); // Szene ruft bei blur UND visibilitychange hud.releaseInputs() → input.reset()
    expect(input.getAxis()).toEqual(NEUTRAL);
    expect(input.consumePressed('action1')).toBe(false);
  });

  it('Abmelden: nach detach() sind Listener entfernt und die Quelle wird nicht mehr zurückgesetzt', () => {
    const { input, target, detach } = setup();
    press(target, 'KeyD');
    detach();
    expect(input.getAxis()).toEqual(NEUTRAL); // detach setzt zurück
    press(target, 'KeyD');
    expect(input.getAxis()).toEqual(NEUTRAL); // Listener weg
  });

  it('doppeltes attach() nach Neustart: jeder Tastendruck wird nur einmal gezählt', () => {
    const input = new InputState();
    const target = new EventTarget();
    const first = new KeyboardSource(input).attach(target);
    first(); // Instanz 1 beendet
    new KeyboardSource(input).attach(target); // Instanz 2
    press(target, 'KeyE');
    release(target, 'KeyE');
    expect(input.consumePressed('action1')).toBe(true);
    expect(input.consumePressed('action1')).toBe(false);
  });
});

/** Minimales Element für Node (kein DOM): reicht für ActionButton. */
function fakeButton() {
  const el = new EventTarget() as EventTarget & {
    setPointerCapture: (id: number) => void;
    getAttribute: () => null;
    classList: { add: (c: string) => void; remove: (c: string) => void };
  };
  el.setPointerCapture = () => undefined;
  el.getAttribute = () => null;
  el.classList = { add: () => undefined, remove: () => undefined };
  return el;
}
const ptr = (t: EventTarget, type: string, pointerId = 1): void => {
  t.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { pointerId }));
};

describe('Abgebrochener Touch (GMA-P1-01 / R01)', () => {
  const setup = () => {
    const input = new InputState();
    const el = fakeButton();
    const btn = new ActionButton(el as unknown as HTMLElement, 'action1', input);
    return { input, el, btn };
  };

  it('Regression: pointerdown, dann pointercancel vor dem nächsten Schritt → keine Aktionsflanke', () => {
    const { input, el } = setup();
    ptr(el, 'pointerdown');
    expect(input.isHeld('action1')).toBe(true);
    ptr(el, 'pointercancel');
    expect(input.isHeld('action1')).toBe(false);
    expect(input.consumePressed('action1')).toBe(false);
  });

  it('unerwarteter Verlust von Pointer Capture vor dem Konsumieren → keine Aktionsflanke', () => {
    const { input, el } = setup();
    ptr(el, 'pointerdown');
    ptr(el, 'lostpointercapture');
    expect(input.isHeld('action1')).toBe(false);
    expect(input.consumePressed('action1')).toBe(false);
  });

  it('regulärer kurzer Tipp zwischen zwei Schritten: genau eine Flanke (auch mit folgendem lostpointercapture)', () => {
    const { input, el } = setup();
    ptr(el, 'pointerdown');
    ptr(el, 'pointerup');
    ptr(el, 'lostpointercapture'); // folgt im Browser regulär auf pointerup
    expect(input.isHeld('action1')).toBe(false);
    expect(input.consumePressed('action1')).toBe(true);
    expect(input.consumePressed('action1')).toBe(false);
  });

  it('Abbruch eines anderen Pointers wirkt nicht auf den aktiven Tipp', () => {
    const { input, el } = setup();
    ptr(el, 'pointerdown', 1);
    ptr(el, 'pointercancel', 2);
    expect(input.isHeld('action1')).toBe(true);
    ptr(el, 'pointerup', 1);
    expect(input.consumePressed('action1')).toBe(true);
  });

  it('Tastatur- und Touch-Flanken löschen sich nicht gegenseitig', () => {
    const { input, el } = setup();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyE', true);
    kb.handleKey('KeyE', false); // Flanke der Tastatur vorgemerkt
    ptr(el, 'pointerdown');
    ptr(el, 'pointercancel'); // Touch-Abbruch darf die Tastaturflanke nicht löschen
    expect(input.consumePressed('action1')).toBe(true);

    // Umgekehrt: Touch-Tipp bleibt, auch wenn die Tastatur danach zurückgesetzt wird.
    ptr(el, 'pointerdown');
    ptr(el, 'pointerup');
    kb.handleKey('KeyE', true);
    kb.handleKey('KeyE', false);
    expect(input.consumePressed('action1')).toBe(true);
    expect(input.consumePressed('action1')).toBe(false);
  });

  it('Abbruch bei gleichzeitig gehaltener Tastatur-Taste: Taste bleibt gehalten', () => {
    const { input, el } = setup();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyE', true);
    ptr(el, 'pointerdown');
    ptr(el, 'pointercancel');
    expect(input.isHeld('action1')).toBe(true);
    expect(input.consumePressed('action1')).toBe(true); // Flanke der Tastatur
  });
  describe('R01 (Phase 1.3): Berührungssequenzen sind getrennt', () => {
    it('Tipp, dann abgebrochener Tipp vor demselben Schritt: die gültige Aktion bleibt (pointercancel)', () => {
      const { input, el } = setup();
      ptr(el, 'pointerdown');
      ptr(el, 'pointerup');
      ptr(el, 'pointerdown');
      ptr(el, 'pointercancel');
      expect(input.isHeld('action1')).toBe(false);
      expect(input.consumePressed('action1')).toBe(true);
      expect(input.consumePressed('action1')).toBe(false);
    });

    it('dasselbe mit unerwartetem lostpointercapture', () => {
      const { input, el } = setup();
      ptr(el, 'pointerdown');
      ptr(el, 'pointerup');
      ptr(el, 'lostpointercapture'); // regulär nach pointerup, ohne Wirkung
      ptr(el, 'pointerdown');
      ptr(el, 'lostpointercapture');
      expect(input.isHeld('action1')).toBe(false);
      expect(input.consumePressed('action1')).toBe(true);
      expect(input.consumePressed('action1')).toBe(false);
    });

    it('mehrere gültige Tipps vor einem Schritt ergeben weiterhin genau eine Flanke', () => {
      const { input, el } = setup();
      for (let i = 0; i < 3; i++) {
        ptr(el, 'pointerdown');
        ptr(el, 'pointerup');
      }
      expect(input.consumePressed('action1')).toBe(true);
      expect(input.consumePressed('action1')).toBe(false);
    });

    it('Abbruch nach bereits erfolgter Konsumierung löst nichts erneut aus', () => {
      const { input, el } = setup();
      ptr(el, 'pointerdown');
      expect(input.consumePressed('action1')).toBe(true);
      ptr(el, 'pointercancel');
      expect(input.consumePressed('action1')).toBe(false);
      ptr(el, 'pointerdown');
      ptr(el, 'pointerup');
      expect(input.consumePressed('action1')).toBe(true); // neuer Tipp funktioniert
    });

    it('Tastatur und Touch gleichzeitig: abgebrochener Touch verwirft weder Tastatur- noch früheren Touch-Tipp', () => {
      const { input, el } = setup();
      const kb = new KeyboardSource(input);
      ptr(el, 'pointerdown');
      ptr(el, 'pointerup');
      kb.handleKey('KeyE', true);
      kb.handleKey('KeyE', false);
      ptr(el, 'pointerdown');
      ptr(el, 'pointercancel');
      expect(input.consumePressed('action1')).toBe(true);
      expect(input.consumePressed('action1')).toBe(false);
    });

    it('Reset verwirft alle vorgemerkten Eingaben (auch mehrere Touch-Sequenzen und Tastatur)', () => {
      const { input, el } = setup();
      const kb = new KeyboardSource(input);
      ptr(el, 'pointerdown');
      ptr(el, 'pointerup');
      ptr(el, 'pointerdown'); // zweite Berührung liegt noch
      kb.handleKey('KeyE', true);
      input.reset();
      expect(input.isHeld('action1')).toBe(false);
      expect(input.consumePressed('action1')).toBe(false);
      ptr(el, 'pointerup', 1); // spätes Loslassen schadet nicht
      expect(input.consumePressed('action1')).toBe(false);
    });
  });
});

describe('R01 (Phase 1.4): kontinuierliche Aktion action2 speichert keine Flanken', () => {
  /** Interne Bestände: nur zur Prüfung auf Wachstum (kein öffentlicher Zugriff vorgesehen). */
  const stores = (input: InputState) => {
    const i = input as unknown as { pressed: Map<string, Set<string>>; held: Map<string, Set<string>> };
    const size = (m: Map<string, Set<string>>) => [...m.values()].reduce((n, s) => n + s.size, 0);
    return { pressed: size(i.pressed), held: size(i.held), pressedHasAction2: i.pressed.has('action2') };
  };
  const setup = (action: 'action1' | 'action2' = 'action2') => {
    const input = new InputState();
    const el = fakeButton();
    new ActionButton(el as unknown as HTMLElement, action, input);
    return { input, el };
  };

  it('1000 Handbremsentipps erzeugen keine anwachsende Sammlung vorgemerkter Flanken', () => {
    const { input, el } = setup();
    for (let i = 0; i < 1000; i++) {
      ptr(el, 'pointerdown');
      ptr(el, 'pointerup');
    }
    expect(stores(input)).toEqual({ pressed: 0, held: 0, pressedHasAction2: false });
    expect(input.consumePressed('action2')).toBe(false);
  });

  it('Handbremse ist während des Haltens aktiv und danach neutral (Loslassen und Abbruch)', () => {
    const { input, el } = setup();
    ptr(el, 'pointerdown');
    expect(input.isHeld('action2')).toBe(true);
    ptr(el, 'pointerup');
    expect(input.isHeld('action2')).toBe(false);
    ptr(el, 'pointerdown');
    expect(input.isHeld('action2')).toBe(true);
    ptr(el, 'pointercancel');
    expect(input.isHeld('action2')).toBe(false);
    ptr(el, 'pointerdown');
    ptr(el, 'lostpointercapture');
    expect(input.isHeld('action2')).toBe(false);
  });

  it('Tastatur und Touch gleichzeitig: gehalten, solange eine Quelle hält', () => {
    const { input, el } = setup();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyF', true);
    ptr(el, 'pointerdown');
    ptr(el, 'pointerup');
    expect(input.isHeld('action2')).toBe(true); // Tastatur hält weiter
    ptr(el, 'pointerdown');
    kb.handleKey('KeyF', false);
    expect(input.isHeld('action2')).toBe(true); // Touch hält weiter
    ptr(el, 'pointercancel');
    expect(input.isHeld('action2')).toBe(false);
    expect(stores(input)).toMatchObject({ pressed: 0, held: 0 });
  });

  it('Reset löst die Handbremse (Touch und Tastatur)', () => {
    const { input, el } = setup();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyF', true);
    ptr(el, 'pointerdown');
    input.reset();
    kb.reset();
    expect(input.isHeld('action2')).toBe(false);
    expect(stores(input)).toMatchObject({ pressed: 0, held: 0 });
  });

  it('keine wachsenden Quellenbestände nach wiederholten abgeschlossenen, abgebrochenen und konsumierten Sequenzen', () => {
    for (const action of ['action1', 'action2'] as const) {
      const { input, el } = setup(action);
      for (let i = 0; i < 200; i++) {
        ptr(el, 'pointerdown');
        ptr(el, 'pointerup'); // abgeschlossen
        ptr(el, 'pointerdown');
        ptr(el, 'pointercancel'); // abgebrochen
        ptr(el, 'pointerdown');
        input.consumePressed(action); // konsumiert (während gehalten)
        ptr(el, 'pointerup');
        input.consumePressed(action);
      }
      expect(stores(input), action).toMatchObject({ pressed: 0, held: 0 });
    }
  });

  it('action1 behält die Flanke: gültiger Tipp, dann abgebrochener Tipp (Regression)', () => {
    const { input, el } = setup('action1');
    ptr(el, 'pointerdown');
    ptr(el, 'pointerup');
    ptr(el, 'pointerdown');
    ptr(el, 'pointercancel');
    expect(input.consumePressed('action1')).toBe(true);
    expect(input.consumePressed('action1')).toBe(false);
  });
});
