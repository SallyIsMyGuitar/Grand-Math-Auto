import { describe, expect, it } from 'vitest';
import { InputState } from '../../src/input/InputState';
import { clampToRadius, joystickVector } from '../../src/input/joystick';
import { KeyboardSource } from '../../src/input/keyboard';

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
