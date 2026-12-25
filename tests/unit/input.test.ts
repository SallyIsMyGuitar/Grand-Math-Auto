import { describe, expect, it } from 'vitest';
import { InputState } from '../../src/input/InputState';
import { clampToRadius, joystickSteer, joystickVector } from '../../src/input/joystick';
import { KeyboardSource } from '../../src/input/keyboard';
import { ActionButton, VirtualJoystick } from '../../src/input/touch';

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

  it.each(['KeyL', 'KeyE'])('TB-E7: %s erzeugt einmalig die Flanken für Interaktion und Aussteigen, ohne eine Aktion zu halten', (taste) => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey(taste, true);
    kb.handleKey(taste, false); // Tipp zwischen zwei Frames
    expect(input.isHeld('action1')).toBe(false);
    expect(input.consumePressed('action1')).toBe(true);
    expect(input.consumePressed('action1')).toBe(false);
    expect(input.consumePressed('action3')).toBe(true);
  });

  it('TB-E7: W/↑ halten Gas, S/↓, K und Leertaste halten die Bremse ohne Interaktionsflanke', () => {
    for (const [gas, bremse] of [['KeyW', 'KeyS'], ['ArrowUp', 'ArrowDown'], ['KeyW', 'Space'], ['KeyW', 'KeyK']] as const) {
      const input = new InputState();
      const kb = new KeyboardSource(input);
      kb.handleKey(gas, true);
      expect(input.isHeld('action2')).toBe(true);
      kb.handleKey(gas, false);
      expect(input.isHeld('action2')).toBe(false);
      kb.handleKey(bremse, true);
      expect(input.isHeld('action1')).toBe(true);
      expect(input.consumePressed('action1')).toBe(false); // zu Fuß löst S keine Interaktion aus
      kb.handleKey(bremse, false);
      expect(input.isHeld('action1')).toBe(false);
    }
  });

  it('TB-E1: Leertaste bewegt die Figur nicht; S und Leertaste zusammen bremsen, bis beide los sind', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey('Space', true);
    expect(input.getAxis()).toEqual({ x: 0, y: 0 });
    kb.handleKey('KeyS', true);
    kb.handleKey('Space', false);
    expect(input.isHeld('action1')).toBe(true);
    kb.handleKey('KeyS', false);
    expect(input.isHeld('action1')).toBe(false);
  });

  it('TB-E7: O, P und I gehören dem HUD (Karte, Buch, Menü), nicht der Spielsteuerung', () => {
    const kb = new KeyboardSource(new InputState());
    for (const taste of ['KeyO', 'KeyP', 'KeyI']) expect(kb.handleKey(taste, true)).toBe(false);
  });

  it('TB-E1: in der Pause gehört die Leertaste den Schaltflächen, E wird verschluckt', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    input.setLocked(true);
    expect(kb.handleKey('Space', true)).toBe(false);
    expect(kb.handleKey('KeyE', true)).toBe(true);
    input.setLocked(false);
    expect(input.consumePressed('action1')).toBe(false);
  });

  it('ignoriert nicht belegte Tasten', () => {
    const kb = new KeyboardSource(new InputState());
    expect(kb.handleKey('KeyQ', true)).toBe(false);
  });

  it('reset löscht gehaltene Tasten (Fokusverlust)', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyW', true);
    kb.handleKey('Space', true);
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

  it('Fahrzeugsteuerung: Gas + Lenken + Bremse werden vollständig zurückgesetzt', () => {
    const { input, target } = setup();
    press(target, 'KeyW');
    press(target, 'KeyD');
    press(target, 'KeyW');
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
    hasPointerCapture: (id: number) => boolean;
    releasePointerCapture: (id: number) => void;
    getAttribute: () => null;
    classList: { add: (c: string) => void; remove: (c: string) => void };
  };
  const captured = new Set<number>();
  el.setPointerCapture = (id) => void captured.add(id);
  el.hasPointerCapture = (id) => captured.has(id);
  el.releasePointerCapture = (id) => void captured.delete(id);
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

  it('K03: Reset (input.reset) gibt ein bestehendes Pointer-Capture frei; das folgende lostpointercapture bleibt wirkungslos', () => {
    const { input, el } = setup();
    ptr(el, 'pointerdown', 7);
    expect(el.hasPointerCapture(7)).toBe(true);
    input.reset();
    expect(el.hasPointerCapture(7)).toBe(false);
    ptr(el, 'lostpointercapture', 7);
    expect(input.isHeld('action1')).toBe(false);
    ptr(el, 'pointerdown', 8); // neue Berührung funktioniert
    expect(input.isHeld('action1')).toBe(true);
  });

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
    kb.handleKey('KeyS', true); // Bremse über die Tastatur gehalten (ohne Flanke)
    kb.handleKey('KeyE', true); // Interaktionsflanke der Tastatur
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
    kb.handleKey('KeyW', true);
    ptr(el, 'pointerdown');
    ptr(el, 'pointerup');
    expect(input.isHeld('action2')).toBe(true); // Tastatur hält weiter
    ptr(el, 'pointerdown');
    kb.handleKey('KeyW', false);
    expect(input.isHeld('action2')).toBe(true); // Touch hält weiter
    ptr(el, 'pointercancel');
    expect(input.isHeld('action2')).toBe(false);
    expect(stores(input)).toMatchObject({ pressed: 0, held: 0 });
  });

  it('Reset löst die Handbremse (Touch und Tastatur)', () => {
    const { input, el } = setup();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyW', true);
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

describe('GAME-02/TB-E1: Tastenbelegung und Fahrzeuglenkung', () => {
  const setup = () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    const target = new EventTarget();
    kb.attach(target);
    return { input, kb, target };
  };

  it('TB-E1: E ist Interaktion/Aussteigen (nur Flanken), S untere Aktion (nur gehalten), W obere Aktion (nur gehalten); F ist nicht belegt', () => {
    const { input, kb, target } = setup();
    expect(kb.handleKey('KeyF', true)).toBe(false);
    press(target, 'KeyE');
    expect(input.isHeld('action3')).toBe(false);
    expect(input.consumePressed('action3')).toBe(true);
    expect(input.consumePressed('action3')).toBe(false);
    expect(input.consumePressed('action1')).toBe(true);
    release(target, 'KeyE');
    press(target, 'KeyS');
    expect(input.isHeld('action1')).toBe(true);
    expect(input.consumePressed('action1')).toBe(false);
    release(target, 'KeyS');
    press(target, 'KeyW');
    expect(input.isHeld('action2')).toBe(true);
    expect(input.consumePressed('action2')).toBe(false);
    release(target, 'KeyW');
    expect(input.isHeld('action2')).toBe(false);
  });

  it('Tastatur-Autorepeat erzeugt keine zweite Flanke (kein Ausstieg bei gehaltenem E)', () => {
    const { input, target } = setup();
    press(target, 'KeyE');
    expect(input.consumePressed('action3')).toBe(true);
    for (let i = 0; i < 20; i++) target.dispatchEvent(Object.assign(keyEvent('keydown', 'KeyE'), { repeat: true }));
    expect(input.consumePressed('action3')).toBe(false);
    expect(input.consumePressed('action1')).toBe(true); // Flanke des ersten Drucks, nicht der Wiederholung
    expect(input.consumePressed('action1')).toBe(false);
    release(target, 'KeyE');
    press(target, 'KeyE'); // bewusste erneute Betätigung
    expect(input.consumePressed('action3')).toBe(true);
  });

  it('getSteer: A/D und Pfeile lenken voll, unabhängig von W/S und Pfeil hoch/runter', () => {
    const { input, target } = setup();
    press(target, 'KeyD');
    press(target, 'KeyW');
    expect(input.getSteer()).toBe(1);
    release(target, 'KeyD');
    press(target, 'ArrowLeft');
    press(target, 'ArrowDown');
    expect(input.getSteer()).toBe(-1);
    release(target, 'ArrowLeft');
    expect(input.getSteer()).toBe(0); // nur vertikal: keine Lenkung
  });

  it('getSteer: proportional, begrenzt, unabhängig von der Fußachse; Loslassen neutral', () => {
    const input = new InputState();
    input.setAxis('touch', 0.9, -0.8);
    expect(input.getSteer()).toBe(0); // Fußachse allein lenkt nicht
    input.setSteer('touch', 0.5);
    expect(input.getSteer()).toBe(0.5);
    input.setSteer('touch', -0.25);
    expect(input.getSteer()).toBe(-0.25);
    input.setSteer('touch', 7);
    expect(input.getSteer()).toBe(1);
    input.setSteer('touch', 0);
    expect(input.getSteer()).toBe(0);
  });

  it('getSteer summiert Quellen und begrenzt auf -1…1; zu Fuß bleibt getAxis normalisiert', () => {
    const { input, target } = setup();
    input.setAxis('touch', 0.8, 0);
    input.setSteer('touch', 0.8);
    press(target, 'KeyD');
    expect(input.getSteer()).toBe(1);
    release(target, 'KeyD');
    press(target, 'KeyD');
    press(target, 'KeyS');
    const a = input.getAxis();
    expect(Math.hypot(a.x, a.y)).toBeCloseTo(1);
  });

  it('Gleichzeitig: Lenken (Joystick), Beschleunigen (P-Taste) und Bremsen (L-Taste) mit getrennten Quellen', () => {
    const input = new InputState();
    const el1 = fakeButton();
    const el2 = fakeButton();
    new ActionButton(el1 as unknown as HTMLElement, 'action1', input);
    new ActionButton(el2 as unknown as HTMLElement, 'action2', input);
    input.setSteer('touch', 0.6);
    ptr(el2, 'pointerdown', 2);
    ptr(el1, 'pointerdown', 3);
    expect(input.getSteer()).toBe(0.6);
    expect(input.isHeld('action1')).toBe(true);
    expect(input.isHeld('action2')).toBe(true);
    ptr(el1, 'pointercancel', 3);
    expect(input.isHeld('action1')).toBe(false);
    expect(input.isHeld('action2')).toBe(true);
    input.reset();
    expect(input.isHeld('action2')).toBe(false);
    expect(input.getSteer()).toBe(0);
  });

  it('Reset und Pause (setLocked) lösen L, P und Lenkung', () => {
    const { input, target } = setup();
    press(target, 'KeyE');
    press(target, 'KeyW');
    press(target, 'KeyD');
    input.setLocked(true);
    expect(input.isHeld('action1')).toBe(false);
    expect(input.isHeld('action2')).toBe(false);
    expect(input.getSteer()).toBe(0);
    expect(input.consumePressed('action1')).toBe(false);
  });
});

/** Minimales Joystick-Element für Node: Mittelpunkt (0, 0), Zeiger-Events mit clientX/clientY. */
function fakeJoystick() {
  const base = new EventTarget() as EventTarget & {
    setPointerCapture: (id: number) => void;
    hasPointerCapture: (id: number) => boolean;
    releasePointerCapture: (id: number) => void;
    getBoundingClientRect: () => { left: number; top: number; width: number; height: number };
    classList: { add: (c: string) => void; remove: (c: string) => void; contains: (c: string) => boolean };
    style: { translate: string };
  };
  const captured = new Set<number>();
  const klassen = new Set<string>();
  base.classList = { add: (c) => void klassen.add(c), remove: (c) => void klassen.delete(c), contains: (c) => klassen.has(c) };
  base.style = { translate: '' };
  base.setPointerCapture = (id) => void captured.add(id);
  base.hasPointerCapture = (id) => captured.has(id);
  base.releasePointerCapture = (id) => void captured.delete(id);
  // HUD-4: Der schwebende Joystick verschiebt sich per style.translate; die Messung folgt der Verschiebung.
  base.getBoundingClientRect = () => {
    const [x = 0, y = 0] = base.style.translate.split(' ').map((v) => parseFloat(v) || 0);
    return { left: -50 + x, top: -50 + y, width: 100, height: 100 };
  };
  const knob = { style: { transform: '' } };
  return { base, knob };
}
const pointerAt = (t: EventTarget, type: string, clientX: number, clientY: number, pointerId = 1): void => {
  t.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { pointerId, clientX, clientY }));
};

describe('R02 (P1.5.1): unabhängige horizontale Touch-Lenkachse', () => {
  const R = 56; // Joystick-Radius (VirtualJoystick)

  it('joystickSteer: Totzone, proportional, Begrenzung, Vorzeichen', () => {
    expect(joystickSteer(0, R)).toBe(0);
    expect(joystickSteer(0.15 * R, R)).toBe(0); // Rand der Totzone
    expect(joystickSteer(-0.1 * R, R)).toBe(0);
    expect(joystickSteer(R, R)).toBe(1);
    expect(joystickSteer(-3 * R, R)).toBe(-1);
    expect(joystickSteer(3 * R, R)).toBe(1);
    expect(joystickSteer(28, R)).toBeCloseTo((0.5 - 0.15) / 0.85);
    expect(joystickSteer(-28, R)).toBeCloseTo(-(0.5 - 0.15) / 0.85);
    expect(joystickSteer(10, 0)).toBe(0);
  });

  it('der vertikale Versatz geht nicht ein: dx = 50 px bei dy = 0 und dy = 80 px ergibt denselben Lenkwert', () => {
    const steer = (dx: number, dy: number): number => {
      const input = new InputState();
      const { base, knob } = fakeJoystick();
      new VirtualJoystick(base as unknown as HTMLElement, knob as unknown as HTMLElement, input);
      pointerAt(base, 'pointerdown', dx, dy);
      return input.getSteer();
    };
    const a = steer(50, 0);
    expect(a).toBeGreaterThan(0.8);
    expect(steer(50, 80)).toBe(a);
    expect(steer(50, -80)).toBe(a);
    expect(steer(-50, 80)).toBe(-a);
    expect(steer(0, 80)).toBe(0); // rein vertikal
    expect(steer(0, -80)).toBe(0);
    expect(steer(5, 80)).toBe(0); // horizontale Totzone trotz großem dy
  });

  it('Fußachse bleibt radial (bisherige Berechnung), Lenkwert separat; Loslassen und Reset setzen beide zurück', () => {
    const input = new InputState();
    const { base, knob } = fakeJoystick();
    new VirtualJoystick(base as unknown as HTMLElement, knob as unknown as HTMLElement, input);
    pointerAt(base, 'pointerdown', 50, 80);
    const v = joystickVector(50, 80, R);
    expect(input.getAxis().x).toBeCloseTo(v.x);
    expect(input.getAxis().y).toBeCloseTo(v.y);
    expect(input.getSteer()).toBeCloseTo(joystickSteer(50, R));
    pointerAt(base, 'pointerup', 50, 80);
    expect(input.getAxis()).toEqual({ x: 0, y: 0 });
    expect(input.getSteer()).toBe(0);

    pointerAt(base, 'pointerdown', -50, 10);
    expect(input.getSteer()).toBeLessThan(0);
    input.reset();
    expect(input.getAxis()).toEqual({ x: 0, y: 0 });
    expect(input.getSteer()).toBe(0);
  });

  it('HUD-4: schwebender Joystick – Aufsetzen in der Zone holt ihn unter den Daumen, Loslassen bringt ihn zurück', () => {
    const g = globalThis as unknown as { window?: { innerWidth: number; innerHeight: number } };
    const vorher = g.window;
    g.window = { innerWidth: 2000, innerHeight: 2000 };
    try {
      const input = new InputState();
      const { base, knob } = fakeJoystick();
      const zone = new EventTarget();
      new VirtualJoystick(base as unknown as HTMLElement, knob as unknown as HTMLElement, input, zone as unknown as HTMLElement);
      // Aufsetzen bei (300, 400): Mittelpunkt wandert dorthin, daher noch keine Auslenkung.
      pointerAt(zone, 'pointerdown', 300, 400);
      expect(base.style.translate).toBe('300px 400px');
      expect(base.classList.contains('joystick-aktiv')).toBe(true);
      expect(input.getAxis()).toEqual({ x: 0, y: 0 });
      // Bewegung relativ zum neuen Mittelpunkt.
      pointerAt(base, 'pointermove', 350, 400);
      expect(input.getAxis().x).toBeGreaterThan(0.8);
      pointerAt(base, 'pointerup', 350, 400);
      expect(base.style.translate).toBe('');
      expect(base.classList.contains('joystick-aktiv')).toBe(false);
      expect(input.getAxis()).toEqual({ x: 0, y: 0 });
      // Aufsetzen auf dem Joystick selbst (Ziel ist nicht die Zone) verschiebt ihn nicht.
      pointerAt(base, 'pointerdown', 10, 0);
      expect(base.style.translate).toBe('');
    } finally {
      g.window = vorher;
    }
  });

  it('Pause (setLocked) löst den Lenkwert und ignoriert neue Werte', () => {
    const input = new InputState();
    input.setSteer('touch', 0.7);
    input.setLocked(true);
    expect(input.getSteer()).toBe(0);
    input.setSteer('touch', 0.7);
    expect(input.getSteer()).toBe(0);
    input.setLocked(false);
    expect(input.getSteer()).toBe(0);
  });
});

describe('R03 (P1.5.1): Fußsteuerung wie im Ausgangscommit d5e89fc', () => {
  /** Referenz: Tastaturachse und Summenbildung exakt wie in d5e89fc (vornormiert, dann Länge ≤ 1). */
  const referenceKeyboard = (keys: Set<string>): { x: number; y: number } => {
    const any = (codes: string[]): number => (codes.some((c) => keys.has(c)) ? 1 : 0);
    const x = any(['KeyD', 'ArrowRight']) - any(['KeyA', 'ArrowLeft']);
    const y = any(['KeyS', 'ArrowDown']) - any(['KeyW', 'ArrowUp']);
    const len = Math.hypot(x, y) || 1;
    return { x: x / len, y: y / len };
  };
  const referenceSum = (axes: { x: number; y: number }[]): { x: number; y: number } => {
    let x = 0;
    let y = 0;
    for (const a of axes) {
      x += a.x;
      y += a.y;
    }
    const len = Math.hypot(x, y);
    return len > 1 ? { x: x / len, y: y / len } : { x, y };
  };

  it('alle Tastenkombinationen ergeben dieselbe Achse wie im Ausgangscommit', () => {
    const codes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
    for (let mask = 0; mask < 1 << codes.length; mask++) {
      const keys = new Set(codes.filter((_, i) => mask & (1 << i)));
      const input = new InputState();
      const kb = new KeyboardSource(input);
      for (const c of keys) kb.handleKey(c, true);
      const got = input.getAxis();
      const want = referenceSum([referenceKeyboard(keys)]);
      expect(got.x).toBeCloseTo(want.x, 12);
      expect(got.y).toBeCloseTo(want.y, 12);
    }
  });

  it('diagonale Tastatur hat Länge 1 (nicht √2)', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyD', true);
    kb.handleKey('KeyS', true);
    expect(Math.hypot(input.getAxis().x, input.getAxis().y)).toBeCloseTo(1, 12);
  });

  it('gemischte Eingabe D+S und Joystick x = −0,8 reproduziert das Ausgangsverhalten (keine Richtungsumkehr)', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyD', true);
    kb.handleKey('KeyS', true);
    input.setAxis('touch', -0.8, 0);
    const want = referenceSum([referenceKeyboard(new Set(['KeyD', 'KeyS'])), { x: -0.8, y: 0 }]);
    const got = input.getAxis();
    expect(got.x).toBeCloseTo(want.x, 12);
    expect(got.y).toBeCloseTo(want.y, 12);
    expect(got.x).toBeLessThan(0); // Ausgangsverhalten: leicht nach links-unten, nicht nach rechts
    expect(got.y).toBeGreaterThan(0.7);
  });

  it('Fahrzeuglenkung per Tastatur: A/D voll und unabhängig von W/S, auch bei diagonaler Fußachse', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyD', true);
    expect(input.getSteer()).toBe(1);
    kb.handleKey('KeyS', true); // diagonal: Fußachse x = 0,707, Lenkung bleibt 1
    expect(input.getAxis().x).toBeCloseTo(Math.SQRT1_2);
    expect(input.getSteer()).toBe(1);
    kb.handleKey('KeyW', true); // W+S heben sich auf
    expect(input.getSteer()).toBe(1);
    kb.handleKey('KeyD', false);
    kb.handleKey('ArrowLeft', true);
    expect(input.getSteer()).toBe(-1);
    kb.handleKey('KeyA', true);
    kb.handleKey('ArrowLeft', false);
    kb.handleKey('KeyA', false);
    expect(input.getSteer()).toBe(0);
  });

  it('Reset der Tastatur setzt auch den Lenkwert zurück', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyD', true);
    input.reset();
    expect(input.getSteer()).toBe(0);
    expect(input.getAxis()).toEqual({ x: 0, y: 0 });
  });
});



describe('EXT-01: Eingabe für E (Aussteigen) und Freigabezähler von L', () => {
  it('Autorepeat von E erzeugt keine zweite Flanke', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    const target = new EventTarget();
    kb.attach(target);
    press(target, 'KeyE');
    expect(input.consumePressed('action3')).toBe(true);
    for (let i = 0; i < 20; i++) target.dispatchEvent(Object.assign(keyEvent('keydown', 'KeyE'), { repeat: true }));
    expect(input.consumePressed('action3')).toBe(false);
  });

  it('brakeReleaseCount zählt das vollständige Loslassen von L über alle Quellen, auch ein Reset', () => {
    const input = new InputState();
    input.setAction('a', 'action1', true);
    input.setAction('b', 'action1', true);
    input.setAction('a', 'action1', false);
    expect(input.brakeReleaseCount).toBe(0); // b hält noch
    input.setAction('b', 'action1', false);
    expect(input.brakeReleaseCount).toBe(1);
    input.setAction('a', 'action1', true);
    input.reset();
    expect(input.brakeReleaseCount).toBe(2);
    expect(input.isHeld('action1')).toBe(false);
  });

  it('Reset und Sperre (Pause) verwerfen E-Flanke und gehaltenes E', () => {
    const input = new InputState();
    input.setAction('x', 'action3', true);
    input.reset();
    expect(input.isHeld('action3')).toBe(false);
    expect(input.consumePressed('action3')).toBe(false);
    input.setLocked(true);
    input.setAction('x', 'action3', true);
    expect(input.isHeld('action3')).toBe(false);
    expect(input.consumePressed('action3')).toBe(false);
  });

  it('Tastatur-Reset lässt E und L los', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    kb.handleKey('KeyE', true);
    kb.handleKey('KeyE', true);
    kb.reset();
    expect(input.isHeld('action3')).toBe(false);
    expect(input.isHeld('action1')).toBe(false);
  });
});
