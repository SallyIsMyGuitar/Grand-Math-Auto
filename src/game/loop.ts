import { FIXED_STEP_SECONDS, MAX_FRAME_SECONDS } from '../config';
import type { InputState } from '../input/InputState';
import type { GameCore, InputFrame } from './core';

/** Liest die gemeinsame Eingabe für einen Simulationsschritt. Flanken nur im ersten Schritt eines Bildes. */
export function readInputFrame(input: InputState, consumeEdges: boolean): InputFrame {
  const axis = input.getAxis();
  return {
    axisX: axis.x,
    axisY: axis.y,
    steer: input.getSteer(),
    action1Held: input.isHeld('action1'),
    action1Pressed: consumeEdges && input.consumePressed('action1'),
    action2Held: input.isHeld('action2'),
    action3Pressed: consumeEdges && input.consumePressed('action3'),
    throttleReleaseCount: input.throttleReleaseCount,
    brakeReleaseCount: input.brakeReleaseCount,
  };
}

/**
 * Fester Simulationsschritt mit Akkumulator (phaserfrei und damit deterministisch testbar).
 * Lange Frames werden auf maxFrame gekappt: dann wird bewusst weniger Spielzeit nachgeholt.
 */
export class FixedStepLoop {
  private accumulator = 0;
  private lastTime: number | null = null;
  /** Anzahl bisher ausgeführter Simulationsschritte (für zustandsbasierte Tests). */
  stepCount = 0;

  constructor(
    private readonly core: GameCore,
    private readonly input: InputState,
    private readonly step = FIXED_STEP_SECONDS,
    private readonly maxFrame = MAX_FRAME_SECONDS,
  ) {}

  /** Verarbeitet ein Bild (timeMs: Zeitstempel in ms). Gibt die Zahl der ausgeführten Schritte zurück. */
  update(timeMs: number, paused: boolean): number {
    const frame = this.lastTime === null ? 0 : Math.min(Math.max((timeMs - this.lastTime) / 1000, 0), this.maxFrame);
    this.lastTime = timeMs;
    if (paused) {
      this.accumulator = 0;
      return 0;
    }
    this.accumulator += frame;
    // Eingabe nur lesen, wenn ein Schritt läuft: sonst ginge ein Tastendruck verloren.
    let steps = 0;
    while (this.accumulator >= this.step) {
      this.core.step(this.step, readInputFrame(this.input, steps === 0));
      this.accumulator -= this.step;
      steps++;
      // Löste dieser Schritt eine Interaktion aus, steht die Welt: keine weiteren Schritte, keine angesammelte Zeit.
      if (this.core.hasPendingInteraction) {
        this.accumulator = 0;
        break;
      }
    }
    this.stepCount += steps;
    return steps;
  }
}
