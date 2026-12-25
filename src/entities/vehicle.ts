import { circleOverlapsAny, resolveCircle, type Colliders } from '../world/collision';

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

/**
 * F-1 (F-E1): Fahrzeugarten. `kleinwagen` ist das bisherige Auto (`CAR`). Grundmaße = Grafik (`scripts/assets/serie/fahrzeuge2.mjs`).
 * Fahrbar sind die `FAHRBARE_ARTEN`; die übrigen fahren nur im Verkehr.
 */
export type VehicleKind =
  | 'kleinwagen' | 'lieferwagen' | 'bus' | 'traktor' | 'fahrrad'
  // FZ-2: neu ab Termstadt, ab Achsenburg und in Wurzelburg
  | 'motorroller' | 'taxi' | 'muellwagen'
  | 'cabrio' | 'quad' | 'kipplaster'
  | 'gelaendewagen' | 'wohnmobil' | 'holztransporter' | 'postauto';

/** Fahrbare Arten (Kartendaten); alle übrigen fahren nur im Verkehr und sind nicht einsteigbar (L-E3). */
export const FAHRBARE_ARTEN = ['kleinwagen', 'traktor', 'fahrrad', 'motorroller', 'cabrio', 'quad', 'gelaendewagen', 'wohnmobil'] as const satisfies readonly VehicleKind[];
export type FahrbareArt = (typeof FAHRBARE_ARTEN)[number];

/** Offene Fahrzeuge: Die Spielfigur ist beim Fahren zu sehen, abgestellt sind sie leer. */
export const OFFENE_ARTEN = ['fahrrad', 'motorroller', 'cabrio', 'quad'] as const satisfies readonly FahrbareArt[];
export type OffeneArt = (typeof OFFENE_ARTEN)[number];
export type FahrzeugAnsicht = VehicleKind | `${OffeneArt}-leer`;

export const istOffen = (art: FahrzeugAnsicht): art is OffeneArt => (OFFENE_ARTEN as readonly string[]).includes(art);
/** Darstellung einer Fahrzeugart, mit oder ohne Spielfigur am Steuer. */
export const fahrzeugAnsicht = (kind: VehicleKind, gesteuert: boolean): FahrzeugAnsicht => (istOffen(kind) && !gesteuert ? `${kind}-leer` : kind);

/** Traktor: langsam, träge, wendig bei niedriger Geschwindigkeit (vorläufig). */
export const TRAKTOR: VehicleParams = { length: 34, width: 20, maxSpeed: 110, maxReverse: 60, accel: 90, brakeDecel: 380, drag: 120, steerRate: 2.4, steerFullSpeed: 40 };
/** Fahrrad: schneller als zu Fuß (120), langsamer als das Auto, sehr wendig (vorläufig). */
export const FAHRRAD: VehicleParams = { length: 22, width: 12, maxSpeed: 190, maxReverse: 50, accel: 220, brakeDecel: 480, drag: 140, steerRate: 4.2, steerFullSpeed: 40 };
/** Nur Verkehr: Maße für Kollision und Abstände; Fahrwerte kommen aus der Verkehrssimulation. */
export const LIEFERWAGEN: VehicleParams = { ...CAR, length: 48, width: 22 };
export const BUS: VehicleParams = { ...CAR, length: 72, width: 24 };

/* FZ-2: Fahrwerte und Maße vorläufig. */
/** Motorroller: wendig, etwas schneller als das Fahrrad. */
export const MOTORROLLER: VehicleParams = { length: 24, width: 12, maxSpeed: 215, maxReverse: 50, accel: 210, brakeDecel: 440, drag: 120, steerRate: 3.8, steerFullSpeed: 45 };
/** Cabrio: das schnellste Fahrzeug. */
export const CABRIO: VehicleParams = { ...CAR, maxSpeed: 290, accel: 230, steerRate: 2.9 };
/** Quad: kurz und sehr wendig, zieht kräftig an, mäßig schnell. */
export const QUAD: VehicleParams = { length: 28, width: 18, maxSpeed: 180, maxReverse: 70, accel: 240, brakeDecel: 440, drag: 140, steerRate: 3.5, steerFullSpeed: 40 };
/** Geländewagen: etwas langsamer als das Auto, rollt weniger aus. */
export const GELAENDEWAGEN: VehicleParams = { ...CAR, length: 46, width: 24, maxSpeed: 235, accel: 185, drag: 130, steerRate: 2.6 };
/** Wohnmobil: lang und gemütlich. */
export const WOHNMOBIL: VehicleParams = { ...CAR, length: 58, width: 24, maxSpeed: 165, maxReverse: 60, accel: 100, brakeDecel: 360, steerRate: 2.1, steerFullSpeed: 60 };
/** Nur Verkehr. */
export const TAXI: VehicleParams = { ...CAR };
export const MUELLWAGEN: VehicleParams = { ...CAR, length: 58, width: 24 };
export const KIPPLASTER: VehicleParams = { ...CAR, length: 56, width: 24 };
export const HOLZTRANSPORTER: VehicleParams = { ...CAR, length: 70, width: 24 };
export const POSTAUTO: VehicleParams = { ...CAR, length: 42, width: 22 };

export const VEHICLE_PARAMS: Readonly<Record<VehicleKind, VehicleParams>> = {
  kleinwagen: CAR,
  lieferwagen: LIEFERWAGEN,
  bus: BUS,
  traktor: TRAKTOR,
  fahrrad: FAHRRAD,
  motorroller: MOTORROLLER,
  taxi: TAXI,
  muellwagen: MUELLWAGEN,
  cabrio: CABRIO,
  quad: QUAD,
  kipplaster: KIPPLASTER,
  gelaendewagen: GELAENDEWAGEN,
  wohnmobil: WOHNMOBIL,
  holztransporter: HOLZTRANSPORTER,
  postauto: POSTAUTO,
};

export interface VehicleState {
  id: string;
  /** Fahrzeugart (F-1); bestimmt Fahrwerte, Kollision und Grafik. */
  kind: VehicleKind;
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

export function createVehicle(id: string, x: number, y: number, heading: number, kind: VehicleKind = 'kleinwagen'): VehicleState {
  return { id, kind, x, y, heading, speed: 0 };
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
  colliders: Colliders,
  params: VehicleParams = CAR,
): boolean {
  const { offsets, radius } = collisionCircleOffsets(params);
  return offsets.some((off) =>
    circleOverlapsAny(x + Math.cos(heading) * off, y + Math.sin(heading) * off, radius, colliders),
  );
}

/** Rundungstoleranz (px) für die Gültigkeit einer Pose: Nach dem Herausschieben liegt ein Kreis mathematisch exakt auf der Kante, numerisch bis ~1e-13 darin. */
export const POSE_EPSILON = 1e-6;

/**
 * Durchdringt das Fahrzeug an dieser Pose ein Hindernis um mehr als die Rundungstoleranz? (ZH-R13: Gültigkeitsprüfung der Endpose;
 * `vehicleOverlapsAny` mit um `POSE_EPSILON` verkleinerten Kollisionskreisen.)
 */
export function vehiclePenetrates(x: number, y: number, heading: number, colliders: Colliders, params: VehicleParams = CAR): boolean {
  return vehicleOverlapsAny(x, y, heading, colliders, { ...params, width: params.width - 2 * POSE_EPSILON });
}

/**
 * Ein Simulationsschritt der Arcade-Fahrphysik. Kollisionen sind harmlos:
 * Das Fahrzeug wird aus Hindernissen geschoben und verliert Tempo, nimmt aber keinen Schaden.
 *
 * `soft` (ZH-23, H-1): weiche Sperren an Figurenpositionen. Sie werden **nach** den harten Collidern aufgelöst: Das Fahrzeug
 * wird ohne Durchdringung herausgeschoben und verliert nur die Geschwindigkeit gegen die Sperre (Stopp); es gibt keinen
 * Rückprall, keine Drehung und keinen Schaden (`resolveSoftBarriers`). Ohne `soft` ist das Verhalten unverändert. Berührt eine Sperre das
 * Fahrzeug, wird die Endpose gegen die harten Collider **und** die Sperren geprüft und notfalls auf eine gültige Pose zurückgeführt (`settleAfterSoft`, ZH-R13).
 * Rückgabe: true, wenn ein Hindernis oder eine Sperre berührt wurde.
 */
export function stepVehicle(
  v: VehicleState,
  input: VehicleInput,
  dt: number,
  colliders: Colliders,
  params: VehicleParams = CAR,
  soft?: Colliders,
): boolean {
  const throttle = Math.max(-1, Math.min(1, input.throttle));
  const steer = Math.max(-1, Math.min(1, input.steer));
  const x0 = v.x;
  const y0 = v.y;
  const heading0 = v.heading;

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

  const hard = resolveVehicleCollisions(v, colliders, dt, params);
  if (soft === undefined) return hard;
  const touched = resolveSoftBarriers(v, soft, params);
  if (touched) settleAfterSoft(v, colliders, soft, params, { x: x0, y: y0, heading: heading0 });
  return touched || hard;
}

/**
 * ZH-R13: Gültigkeit der Endpose nach der weichen Auflösung. Die weiche Auflösung schiebt nur aus den Sperren heraus und kennt die
 * harten Collider nicht; in Engstellen (Sperre nahe einer Wand) kann sie das Fahrzeug in einen harten Collider drücken.
 * Ablauf (nur wenn eine Sperre berührt wurde; reiner Hartkontakt bleibt unberührt und damit bitgleich):
 * 1. Endpose gegen hart **und** weich prüfen; gültig → fertig.
 * 2. Bis zu 4 Runden abwechselnd hart und weich herausschieben (ohne Geschwindigkeitsänderung durch die harte Antwort); gültig → Stopp (Geschwindigkeit 0, weil das Fahrzeug eingeklemmt war).
 * 3. Sonst Rückfall auf die gültige Pose vor dem Schritt (Ort und Kurs), Geschwindigkeit 0. Bleibt auch diese ungültig (nur bei ungültigem Ausgangszustand), bleibt das Ergebnis aus 2.
 */
function settleAfterSoft(
  v: VehicleState,
  colliders: Colliders,
  soft: Colliders,
  params: VehicleParams,
  before: { x: number; y: number; heading: number },
): void {
  if (!vehiclePenetrates(v.x, v.y, v.heading, colliders, params) && !vehiclePenetrates(v.x, v.y, v.heading, soft, params)) return;
  for (let round = 0; round < 4; round++) {
    pushOut(v, colliders, params);
    pushOut(v, soft, params);
    if (!vehiclePenetrates(v.x, v.y, v.heading, colliders, params) && !vehiclePenetrates(v.x, v.y, v.heading, soft, params)) {
      v.speed = 0;
      return;
    }
  }
  if (!vehiclePenetrates(before.x, before.y, before.heading, colliders, params) && !vehiclePenetrates(before.x, before.y, before.heading, soft, params)) {
    v.x = before.x;
    v.y = before.y;
    v.heading = before.heading;
  }
  v.speed = 0;
}

/** Schiebt das Fahrzeug (bis zu 3 Durchläufe) aus einer Kollisionsmenge heraus; ändert weder Geschwindigkeit noch Kurs. */
function pushOut(v: VehicleState, set: Colliders, params: VehicleParams): void {
  const { offsets, radius } = collisionCircleOffsets(params);
  for (let pass = 0; pass < 3; pass++) {
    let hit = false;
    for (const off of offsets) {
      const cx = v.x + Math.cos(v.heading) * off;
      const cy = v.y + Math.sin(v.heading) * off;
      const res = resolveCircle(cx, cy, radius, set);
      if (res.collided) {
        v.x += res.x - cx;
        v.y += res.y - cy;
        hit = true;
      }
    }
    if (!hit) break;
  }
}

/** Anteil der Fahrtrichtung entlang der Kontaktnormalen, ab dem die Fahrt als „gegen die Sperre“ gilt (wie bei der harten Antwort 0,7, also innerhalb von etwa 45° zur Kontaktnormalen: Stopp; flacher: Vorbeigleiten). */
const SOFT_BARRIER_INTO = 0.7;

/**
 * Weiche Sperren (H-1): schiebt das Fahrzeug aus den Sperren heraus (keine Durchdringung) und setzt die Geschwindigkeit auf 0,
 * wenn es gegen die Sperre fährt. Die Geschwindigkeit wird **nie umgekehrt** (kein Rückprall); flaches, streifendes Berühren ändert sie nicht (das Fahrzeug gleitet vorbei).
 * Von der Sperre weg führt die Rückwärtsfahrt (`throttle < 0`): `GameCore` übergibt sie, wenn L nach dem Stillstand weiter gehalten wird (EXT-01, ZH-R15).
 */
function resolveSoftBarriers(v: VehicleState, soft: Colliders, params: VehicleParams): boolean {
  const { offsets, radius } = collisionCircleOffsets(params);
  let collided = false;
  let nx = 0;
  let ny = 0;
  for (let pass = 0; pass < 3; pass++) {
    let hit = false;
    for (const off of offsets) {
      const cx = v.x + Math.cos(v.heading) * off;
      const cy = v.y + Math.sin(v.heading) * off;
      const res = resolveCircle(cx, cy, radius, soft);
      if (res.collided) {
        v.x += res.x - cx;
        v.y += res.y - cy;
        nx += res.nx;
        ny += res.ny;
        hit = true;
        collided = true;
      }
    }
    if (!hit) break;
  }
  if (collided && v.speed !== 0) {
    const nLen = Math.hypot(nx, ny);
    if (nLen > 0.0001) {
      const dir = v.speed > 0 ? 1 : -1;
      const toward = -(dir * (Math.cos(v.heading) * nx + Math.sin(v.heading) * ny)) / nLen;
      if (toward > SOFT_BARRIER_INTO) v.speed = 0;
    }
  }
  return collided;
}

function resolveVehicleCollisions(
  v: VehicleState,
  colliders: Colliders,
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
