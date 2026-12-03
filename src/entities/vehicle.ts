import { circleOverlapsAny, resolveCircle } from '../world/collision';
import type { Rect } from '../world/types';

export interface VehicleParams {
  length: number;
  width: number;
  maxSpeed: number;
  maxReverse: number;
  accel: number;
  brakeDecel: number;
  drag: number;
  /** Lenkgeschwindigkeit in rad/s bei voller Lenkung. */
  steerRate: number;
  /** Ab dieser Geschwindigkeit wirkt die Lenkung voll (verhindert Drehen auf der Stelle). */
  steerFullSpeed: number;
}

/** Arcade-Testauto. Werte sind prototypisch und nicht final abgestimmt (O06). */
export const CAR: VehicleParams = {
  length: 44,
  width: 22,
  maxSpeed: 260,
  maxReverse: 90,
  accel: 200,
  brakeDecel: 420,
  drag: 110,
  steerRate: 2.8,
  steerFullSpeed: 70,
};

export interface VehicleState {
  id: string;
  x: number;
  y: number;
  heading: number;
  /** Vorzeichenbehaftete Längsgeschwindigkeit (negativ = rückwärts). */
  speed: number;
}

export interface VehicleInput {
  /** > 0 Gas, < 0 Bremse bzw. Rückwärtsgang; Betrag = Stärke (0..1). */
  throttle: number;
  /** -1 links … +1 rechts. */
  steer: number;
  handbrake: boolean;
}

export const IDLE_VEHICLE_INPUT: VehicleInput = { throttle: 0, steer: 0, handbrake: false };

export function createVehicle(id: string, x: number, y: number, heading: number): VehicleState {
  return { id, x, y, heading, speed: 0 };
}

function approach(value: number, target: number, maxDelta: number): number {
  if (value < target) return Math.min(target, value + maxDelta);
  return Math.max(target, value - maxDelta);
}

/** Mittelpunkte der Kollisionskreise entlang der Fahrzeugachse. */
export function collisionCircleOffsets(p: VehicleParams): { offsets: number[]; radius: number } {
  const radius = p.width / 2;
  const half = p.length / 2 - radius;
  return { offsets: [-half, 0, half], radius };
}

/**
 * Überlappt das Fahrzeug an dieser Pose ein Hindernis? Verwendet exakt dieselben Kollisionskreise
 * wie die Laufzeitphysik (Spawnprüfung, Aussteigen und Physik teilen sich damit eine Geometrie).
 */
export function vehicleOverlapsAny(
  x: number,
  y: number,
  heading: number,
  colliders: readonly Rect[],
  params: VehicleParams = CAR,
): boolean {
  const { offsets, radius } = collisionCircleOffsets(params);
  return offsets.some((off) =>
    circleOverlapsAny(x + Math.cos(heading) * off, y + Math.sin(heading) * off, radius, colliders),
  );
}

/**
 * Ein Simulationsschritt der Arcade-Fahrphysik. Kollisionen sind harmlos:
 * Das Fahrzeug wird aus Hindernissen geschoben und verliert Tempo, nimmt aber keinen Schaden.
 * Rückgabe: true, wenn ein Hindernis berührt wurde.
 */
export function stepVehicle(
  v: VehicleState,
  input: VehicleInput,
  dt: number,
  colliders: readonly Rect[],
  params: VehicleParams = CAR,
): boolean {
  const throttle = Math.max(-1, Math.min(1, input.throttle));
  const steer = Math.max(-1, Math.min(1, input.steer));

  if (input.handbrake) {
    v.speed = approach(v.speed, 0, params.brakeDecel * 1.5 * dt);
  } else if (throttle > 0.05) {
    const target = params.maxSpeed * throttle;
    if (v.speed < 0) v.speed = approach(v.speed, 0, params.brakeDecel * dt);
    else if (v.speed < target) v.speed = approach(v.speed, target, params.accel * dt);
    else v.speed = approach(v.speed, target, params.drag * dt);
  } else if (throttle < -0.05) {
    const strength = Math.abs(throttle);
    if (v.speed > 0) v.speed = approach(v.speed, 0, params.brakeDecel * strength * dt);
    else v.speed = approach(v.speed, -params.maxReverse * strength, params.accel * dt);
  } else {
    v.speed = approach(v.speed, 0, params.drag * dt);
  }

  const speedFactor = Math.min(1, Math.abs(v.speed) / params.steerFullSpeed);
  const highSpeedDamping = 1 - 0.35 * Math.min(1, Math.abs(v.speed) / params.maxSpeed);
  const direction = v.speed >= 0 ? 1 : -1;
  v.heading += steer * params.steerRate * speedFactor * highSpeedDamping * direction * dt;

  v.x += Math.cos(v.heading) * v.speed * dt;
  v.y += Math.sin(v.heading) * v.speed * dt;

  return resolveVehicleCollisions(v, colliders, dt, params);
}

function resolveVehicleCollisions(
  v: VehicleState,
  colliders: readonly Rect[],
  dt: number,
  params: VehicleParams,
): boolean {
  const { offsets, radius } = collisionCircleOffsets(params);
  let collided = false;
  let totalNx = 0;
  let totalNy = 0;

  for (let pass = 0; pass < 3; pass++) {
    let hit = false;
    for (const off of offsets) {
      const cx = v.x + Math.cos(v.heading) * off;
      const cy = v.y + Math.sin(v.heading) * off;
      const res = resolveCircle(cx, cy, radius, colliders);
      if (res.collided) {
        v.x += res.x - cx;
        v.y += res.y - cy;
        totalNx += res.nx;
        totalNy += res.ny;
        hit = true;
        collided = true;
      }
    }
    if (!hit) break;
  }

  if (collided) {
    const nLen = Math.hypot(totalNx, totalNy);
    if (nLen > 0.0001) {
      // Anteil der Fahrtrichtung gegen die Wand: frontal → sanfter Rückprall, streifend → Tempoverlust.
      const alignment = (Math.cos(v.heading) * totalNx + Math.sin(v.heading) * totalNy) / nLen;
      const intoWall = v.speed > 0 ? -alignment : alignment;
      if (intoWall > 0.7 && Math.abs(v.speed) > 20) v.speed = -v.speed * 0.25;
      else v.speed *= Math.max(0, 1 - 3 * dt);
    }
  }
  return collided;
}
