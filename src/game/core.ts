import { ENTER_DISTANCE, EXIT_MAX_SPEED, PLAYER } from '../config';
import { createPlayer, stepPlayer, type PlayerState } from '../entities/player';
import { CAR, createVehicle, stepVehicle, type VehicleInput, type VehicleState } from '../entities/vehicle';
import { circleOverlapsAny } from '../world/collision';
import type { Vec2 } from '../world/types';
import type { WorldMap } from '../world/worldMap';

export type PlayMode = 'onFoot' | 'driving';

/** Eingabe pro Simulationsschritt (aus InputState abgeleitet). */
export interface InputFrame {
  axisX: number;
  axisY: number;
  /** Aktionstaste 1 wurde seit dem letzten Schritt gedrückt (Flanke). */
  action1Pressed: boolean;
  /** Aktionstaste 2 wird gehalten. */
  action2Held: boolean;
}

export const NO_INPUT: InputFrame = { axisX: 0, axisY: 0, action1Pressed: false, action2Held: false };

export interface ContextAction {
  slot: 'action1' | 'action2';
  /** Tastaturkürzel, für die Anzeige. */
  key: 'E' | 'F';
  label: string;
  enabled: boolean;
}

/** Spiellogik ohne Phaser-Abhängigkeit (testbar). */
export class GameCore {
  readonly player: PlayerState;
  readonly vehicles: VehicleState[];
  mode: PlayMode = 'onFoot';
  activeVehicleId: string | null = null;
  /** Wird true, solange die Spielfigur oder das Fahrzeug ein Hindernis berührt. */
  touchingObstacle = false;

  constructor(readonly map: WorldMap) {
    this.player = createPlayer(map.data.spawn.x, map.data.spawn.y);
    this.vehicles = map.data.vehicles.map((v) => createVehicle(v.id, v.x, v.y, v.heading));
  }

  get activeVehicle(): VehicleState | null {
    if (this.activeVehicleId === null) return null;
    return this.vehicles.find((v) => v.id === this.activeVehicleId) ?? null;
  }

  step(dt: number, input: InputFrame): void {
    if (input.action1Pressed) {
      if (this.mode === 'onFoot') this.tryEnter();
      else this.tryExit();
    }

    const vehicle = this.activeVehicle;
    if (this.mode === 'driving' && vehicle) {
      const driveInput: VehicleInput = {
        throttle: -input.axisY,
        steer: input.axisX,
        handbrake: input.action2Held,
      };
      this.touchingObstacle = stepVehicle(vehicle, driveInput, dt, this.map.colliders, CAR);
      this.player.x = vehicle.x;
      this.player.y = vehicle.y;
      this.player.facing = vehicle.heading;
    } else {
      this.touchingObstacle = stepPlayer(this.player, input.axisX, input.axisY, dt, this.map.colliders);
    }
  }

  /** Nächstgelegenes Fahrzeug in Einstiegsreichweite (nur zu Fuß). */
  nearbyVehicle(): VehicleState | null {
    if (this.mode !== 'onFoot') return null;
    let best: VehicleState | null = null;
    let bestDist = ENTER_DISTANCE;
    for (const v of this.vehicles) {
      const d = Math.hypot(v.x - this.player.x, v.y - this.player.y);
      if (d <= bestDist) {
        best = v;
        bestDist = d;
      }
    }
    return best;
  }

  tryEnter(): boolean {
    if (this.mode !== 'onFoot') return false;
    const v = this.nearbyVehicle();
    if (!v) return false;
    this.mode = 'driving';
    this.activeVehicleId = v.id;
    this.player.x = v.x;
    this.player.y = v.y;
    return true;
  }

  /** Freie Position neben dem Fahrzeug (links, rechts, hinten, vorn) oder null. */
  findExitPosition(v: VehicleState): Vec2 | null {
    const side = CAR.width / 2 + PLAYER.radius + 4;
    const end = CAR.length / 2 + PLAYER.radius + 4;
    const cos = Math.cos(v.heading);
    const sin = Math.sin(v.heading);
    const candidates: Vec2[] = [
      { x: v.x - sin * side, y: v.y + cos * side }, // links (aus Fahrersicht, in Bildschirmrichtung)
      { x: v.x + sin * side, y: v.y - cos * side },
      { x: v.x - cos * end, y: v.y - sin * end },
      { x: v.x + cos * end, y: v.y + sin * end },
    ];
    const { width, height } = this.map.data;
    for (const c of candidates) {
      const inside = c.x >= 0 && c.y >= 0 && c.x <= width && c.y <= height;
      if (inside && !circleOverlapsAny(c.x, c.y, PLAYER.radius, this.map.colliders)) return c;
    }
    return null;
  }

  canExit(): boolean {
    const v = this.activeVehicle;
    if (this.mode !== 'driving' || !v) return false;
    return Math.abs(v.speed) <= EXIT_MAX_SPEED && this.findExitPosition(v) !== null;
  }

  tryExit(): boolean {
    const v = this.activeVehicle;
    if (this.mode !== 'driving' || !v || !this.canExit()) return false;
    const pos = this.findExitPosition(v);
    if (!pos) return false;
    v.speed = 0;
    this.player.x = pos.x;
    this.player.y = pos.y;
    this.mode = 'onFoot';
    this.activeVehicleId = null;
    return true;
  }

  /** Kontextabhängige Aktionstasten für das HUD (höchstens zwei). */
  getContextActions(): ContextAction[] {
    if (this.mode === 'driving') {
      return [
        { slot: 'action1', key: 'E', label: 'Aussteigen', enabled: this.canExit() },
        { slot: 'action2', key: 'F', label: 'Handbremse', enabled: true },
      ];
    }
    if (this.nearbyVehicle()) {
      return [{ slot: 'action1', key: 'E', label: 'Einsteigen', enabled: true }];
    }
    return [];
  }

  /** Punkt, dem die Kamera folgt. */
  getCameraTarget(): Vec2 {
    return { x: this.player.x, y: this.player.y };
  }
}
