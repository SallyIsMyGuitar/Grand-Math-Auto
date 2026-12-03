import { describe, expect, it } from 'vitest';
import { FIXED_STEP_SECONDS, MAX_FRAME_SECONDS } from '../../src/config';
import { GameCore } from '../../src/game/core';
import { FixedStepLoop, readInputFrame } from '../../src/game/loop';
import { InputState } from '../../src/input/InputState';
import diedorfTest from '../../src/world/maps/diedorf-test.json';
import { buildWorldMap } from '../../src/world/worldMap';

const setup = () => {
  const core = new GameCore(buildWorldMap(diedorfTest));
  const input = new InputState();
  const loop = new FixedStepLoop(core, input);
  return { core, input, loop };
};

describe('Fester Simulationsschritt', () => {
  it('Schrittgröße ist 1/60 s', () => {
    expect(FIXED_STEP_SECONDS).toBe(1 / 60);
  });

  it('das erste Bild liefert keine Zeit (kein Sprung beim Start)', () => {
    const { loop } = setup();
    expect(loop.update(5000, false)).toBe(0);
  });

  it('unabhängig von der Bildrate: gleiche Spielzeit bei 30, 60 und 144 Hz (±1 Schritt)', () => {
    const results = [30, 60, 144].map((hz) => {
      const { loop } = setup();
      let t = 1000;
      loop.update(t, false);
      for (let i = 0; i < hz * 2; i++) {
        t += 1000 / hz;
        loop.update(t, false);
      }
      return loop.stepCount;
    });
    for (const n of results) expect(Math.abs(n - 120)).toBeLessThanOrEqual(1);
  });

  it('bewegt die Spielfigur bei verschiedenen Bildraten gleich weit (deterministisch)', () => {
    const xs = [30, 144].map((hz) => {
      const { core, input, loop } = setup();
      input.setAxis('keyboard', 1, 0);
      const x0 = core.player.x;
      let t = 0;
      loop.update(t, false);
      for (let i = 0; i < hz; i++) {
        t += 1000 / hz;
        loop.update(t, false);
      }
      return core.player.x - x0;
    });
    expect(Math.abs(xs[0]! - xs[1]!)).toBeLessThan(2.5); // ≤ 1 Schritt Differenz (120 px/s · 1/60 s = 2 px)
  });

  it('Framezeit-Kappung: ein langes Bild holt höchstens MAX_FRAME_SECONDS nach', () => {
    const { loop } = setup();
    loop.update(0, false);
    const steps = loop.update(60_000, false); // 60 s „Hänger“ / Tab-Wechsel
    expect(steps).toBeLessThanOrEqual(Math.ceil(MAX_FRAME_SECONDS / FIXED_STEP_SECONDS));
    expect(steps).toBeGreaterThanOrEqual(Math.floor(MAX_FRAME_SECONDS / FIXED_STEP_SECONDS) - 1);
    // Folgebild mit normaler Zeit: kein Nachholen des Rests
    expect(loop.update(60_000 + 17, false)).toBeLessThanOrEqual(2);
  });

  it('negative Zeitsprünge erzeugen keine Schritte', () => {
    const { loop } = setup();
    loop.update(1000, false);
    expect(loop.update(500, false)).toBe(0);
  });

  it('Pause: keine Schritte, Akkumulator wird verworfen (kein Nachholen nach dem Fortsetzen)', () => {
    const { loop } = setup();
    loop.update(0, false);
    expect(loop.update(90, true)).toBe(0);
    expect(loop.update(180, true)).toBe(0);
    expect(loop.update(190, false)).toBe(0); // 10 ms < 1 Schritt, nur die Zeit seit dem letzten Bild zählt
    expect(loop.stepCount).toBe(0);
  });

  it('eine Aktionsflanke wird über mehrere Simulationsschritte genau einmal konsumiert', () => {
    const { core, input, loop } = setup();
    const v = core.vehicles[0]!;
    core.player.x = v.x;
    core.player.y = v.y - 30;
    loop.update(0, false);
    input.setAction('keyboard', 'action1', true); // Tipp: L hinunter und wieder hoch
    input.setAction('keyboard', 'action1', false);

    const steps = loop.update(100, false); // 6 Schritte in einem Bild
    expect(steps).toBeGreaterThanOrEqual(5);
    expect(core.mode).toBe('driving'); // Einstieg im ersten Schritt …
    expect(core.activeVehicleId).toBe(v.id); // … und nicht im zweiten wieder ausgestiegen
    expect(input.consumePressed('action1')).toBe(false);
    expect(loop.update(200, false)).toBeGreaterThan(0);
    expect(core.mode).toBe('driving'); // keine Wiederholung in Folgebildern
  });

  it('readInputFrame liefert Lenkung (nur horizontal), L gehalten und P gehalten', () => {
    const input = new InputState();
    input.setAxis('touch', 0.4, -1);
    input.setAction('touch#1', 'action2', true);
    expect(readInputFrame(input, true)).toMatchObject({ steer: 0.4, action1Held: false, action2Held: true });
    input.setAction('touch#2', 'action1', true);
    expect(readInputFrame(input, false)).toMatchObject({ action1Held: true, action1Pressed: false });
  });

  it('readInputFrame: Flanke nur mit consumeEdges, gehaltene Handbremse immer', () => {
    const input = new InputState();
    input.setAction('keyboard', 'action1', true);
    input.setAction('keyboard', 'action2', true);
    expect(readInputFrame(input, false).action1Pressed).toBe(false);
    expect(readInputFrame(input, true).action1Pressed).toBe(true);
    expect(readInputFrame(input, true).action1Pressed).toBe(false);
    expect(readInputFrame(input, false).action2Held).toBe(true);
  });

  it('Bild ohne Schritt liest keine Eingabe: Flanke bleibt für das nächste Bild erhalten', () => {
    const { core, input, loop } = setup();
    const v = core.vehicles[0]!;
    core.player.x = v.x;
    core.player.y = v.y - 30;
    loop.update(0, false);
    input.setAction('keyboard', 'action1', true);
    expect(loop.update(5, false)).toBe(0); // nur 5 ms → kein Schritt
    expect(core.mode).toBe('onFoot');
    loop.update(40, false);
    expect(core.mode).toBe('driving');
  });
});
