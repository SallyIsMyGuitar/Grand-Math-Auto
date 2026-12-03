import { ACCESS_REACH, ENTER_DISTANCE, PLAYER } from '../config';
import { createPlayer, stepPlayer, type PlayerState } from '../entities/player';
import { CAR, createVehicle, stepVehicle, type VehicleInput, type VehicleState } from '../entities/vehicle';
import { circleOverlapsAny, segmentClear } from '../world/collision';
import type { Vec2 } from '../world/types';
import type { WorldMap } from '../world/worldMap';

export type PlayMode = 'onFoot' | 'driving';

/** Eingabe pro Simulationsschritt (aus InputState abgeleitet). */
export interface InputFrame {
  axisX: number;
  axisY: number;
  /** Lenkung im Fahrzeug (-1 links … +1 rechts), nur horizontale Anteile. */
  steer: number;
  /** Untere Aktionstaste (L): wurde seit dem letzten Schritt gedrückt (Flanke): Einsteigen/Aussteigen. */
  action1Pressed: boolean;
  /** Untere Aktionstaste (L) wird gehalten: Bremsen im Fahrzeug. */
  action1Held: boolean;
  /** Obere Aktionstaste (P) wird gehalten: Beschleunigen im Fahrzeug. */
  action2Held: boolean;
  /** Zahl der vollständigen P-Freigaben über alle Eingabequellen. */
  throttleReleaseCount: number;
}

export const NO_INPUT: InputFrame = {
  axisX: 0, axisY: 0, steer: 0, action1Pressed: false, action1Held: false, action2Held: false, throttleReleaseCount: 0,
};

export interface ContextAction {
  slot: 'action1' | 'action2';
  /** Tastaturkürzel, für die Anzeige. */
  key: 'L' | 'P';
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
  /**
   * Gas gesperrt: P war beim Einsteigen bereits aktiv. Die Sperre endet erst, wenn P (alle Quellen) einmal
   * vollständig losgelassen wurde; Autorepeat erzeugt kein Loslassen und hebt sie daher nicht auf (R04).
   */
  private throttleLockedAt: number | null = null;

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
      if (this.mode === 'onFoot') {
        // Ein beim Einsteigen bereits gehaltenes P ist kein bewusstes Gas (R04).
        if (this.tryEnter()) this.throttleLockedAt = input.action2Held ? input.throttleReleaseCount : null;
      } else this.tryExit();
    }

    const vehicle = this.activeVehicle;
    if (this.mode === 'driving' && vehicle) {
      if (!input.action2Held || this.throttleLockedAt !== input.throttleReleaseCount) this.throttleLockedAt = null;
      const driveInput: VehicleInput = {
        throttle: input.action2Held && this.throttleLockedAt === null ? 1 : 0,
        steer: input.steer,
        handbrake: input.action1Held, // Bremse hat Vorrang vor Gas (stepVehicle)
      };
      this.touchingObstacle = stepVehicle(vehicle, driveInput, dt, this.map.colliders, CAR);
      this.player.x = vehicle.x;
      this.player.y = vehicle.y;
      this.player.facing = vehicle.heading;
    } else {
      this.touchingObstacle = stepPlayer(this.player, input.axisX, input.axisY, dt, this.map.colliders);
    }
  }

  /**
   * Zugangspunkte rund um das Fahrzeug in Vorzugsreihenfolge (links, rechts, hinten, vorn).
   * Dieselben Punkte dienen als Einstiegsziel und als Ausstiegsposition.
   */
  accessPoints(v: VehicleState): Vec2[] {
    const side = CAR.width / 2 + PLAYER.radius + 4;
    const end = CAR.length / 2 + PLAYER.radius + 4;
    const cos = Math.cos(v.heading);
    const sin = Math.sin(v.heading);
    return [
      { x: v.x - sin * side, y: v.y + cos * side }, // links (aus Fahrersicht, in Bildschirmrichtung)
      { x: v.x + sin * side, y: v.y - cos * side },
      { x: v.x - cos * end, y: v.y - sin * end },
      { x: v.x + cos * end, y: v.y + sin * end },
    ];
  }

  /**
   * Nutzbare Zugangspunkte in Vorzugsreihenfolge: innerhalb der Karte, für die Spielfigur frei und
   * vom Fahrzeugmittelpunkt auf geradem Weg erreichbar (keine Wand/kein Zaun dazwischen).
   */
  usableAccessPoints(v: VehicleState): Vec2[] {
    const { width, height } = this.map.data;
    const center: Vec2 = { x: v.x, y: v.y };
    return this.accessPoints(v).filter(
      (p) =>
        p.x >= 0 &&
        p.y >= 0 &&
        p.x <= width &&
        p.y <= height &&
        !circleOverlapsAny(p.x, p.y, PLAYER.radius, this.map.colliders) &&
        segmentClear(center, p, PLAYER.radius, this.map.colliders),
    );
  }

  /** Kann die Spielfigur das Fahrzeug erreichen? Abstand genügt nicht: der Weg muss frei sein. */
  canEnterVehicle(v: VehicleState): boolean {
    if (Math.hypot(v.x - this.player.x, v.y - this.player.y) > ENTER_DISTANCE) return false;
    const from: Vec2 = { x: this.player.x, y: this.player.y };
    return this.usableAccessPoints(v).some(
      (p) =>
        Math.hypot(p.x - from.x, p.y - from.y) <= ACCESS_REACH && segmentClear(from, p, PLAYER.radius, this.map.colliders),
    );
  }

  /** Nächstgelegenes erreichbares Fahrzeug (nur zu Fuß). */
  nearbyVehicle(): VehicleState | null {
    if (this.mode !== 'onFoot') return null;
    let best: VehicleState | null = null;
    let bestDist = Infinity;
    for (const v of this.vehicles) {
      const d = Math.hypot(v.x - this.player.x, v.y - this.player.y);
      if (d < bestDist && this.canEnterVehicle(v)) {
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

  /**
   * Erste nutzbare Ausstiegsposition: Zielposition frei und Weg vom Fahrzeugmittelpunkt dorthin
   * frei von Kollisionsobjekten (kein Aussteigen durch Zäune). Ist die bevorzugte Seite blockiert,
   * wird die nächste Seite genommen. Null, wenn keine Seite nutzbar ist.
   */
  findExitPosition(v: VehicleState): Vec2 | null {
    return this.usableAccessPoints(v)[0] ?? null;
  }

  /**
   * Stillstand im Sinne des Aussteigens: Geschwindigkeit exakt 0 (die Fahrphysik erreicht 0 exakt, siehe
   * `approach` in vehicle.ts). Beschriftung und Ausstiegsberechtigung verwenden diese eine Bedingung.
   */
  isStopped(): boolean {
    const v = this.activeVehicle;
    return this.mode === 'driving' && !!v && v.speed === 0;
  }

  canExit(): boolean {
    const v = this.activeVehicle;
    if (!v || !this.isStopped()) return false;
    return this.findExitPosition(v) !== null;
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
        { slot: 'action2', key: 'P', label: 'Beschleunigen', enabled: true },
        this.isStopped()
          ? { slot: 'action1', key: 'L', label: 'Aussteigen', enabled: this.canExit() }
          : { slot: 'action1', key: 'L', label: 'Bremsen', enabled: true },
      ];
    }
    if (this.nearbyVehicle()) {
      return [{ slot: 'action1', key: 'L', label: 'Einsteigen', enabled: true }];
    }
    return [];
  }

  /** Punkt, dem die Kamera folgt. */
  getCameraTarget(): Vec2 {
    return { x: this.player.x, y: this.player.y };
  }
}
