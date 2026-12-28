import { PLAYER } from '../config';
import { VEHICLE_PARAMS, vehicleOverlapsAny } from '../entities/vehicle';
import { borderRects, circleOverlapsAny, type Colliders } from './collision';
import { checkRect, isNum, isRec, isStr, type Rec } from './guards';
import type { RenderModel } from './renderModel';
import type { FigureBarrier } from './softBarrier';
import { createColliderSet } from './spatialIndex';
import type { WorldSpecV2 } from './spec/types';
import type { MapData, Rect } from './types';

/**
 * Laufzeitwelt. `data` ist die v1-kompatible Sicht (Minimap, HUD, Spielkern); Karten im Format WorldSpec v2 leiten sie
 * aus der semantischen Quelle ab. Kollisionen laufen über zwei Kanäle (ZH-03): Fußgänger und Fahrzeuge sehen
 * jeweils die gemeinsamen Collider plus ihre kanalspezifischen. Bei v1-Karten (Diedorf) sind beide Kanäle
 * identisch und verweisen auf dieselbe Liste `colliders`.
 */
/** Harte Fahrzeug-Collider für `stepVehicle` (ohne weiche Sperren). */
export const vehicleHardColliders = (m: Pick<WorldMap, 'vehicleColliders' | 'vehicleHard'>): Colliders => m.vehicleHard ?? m.vehicleColliders;
/** Weiche Fahrzeugsperren für `stepVehicle` (Parameter `soft`) oder `undefined`. */
export const vehicleSoftColliders = (m: Pick<WorldMap, 'vehicleSoft'>): Colliders | undefined => m.vehicleSoft;

export interface WorldMap {
  data: MapData;
  /** Gemeinsame Collider (Kanal „beide“): Gebäude, Hindernisse und Kartenbegrenzung. Bei v1-Karten sind das alle. */
  colliders: Rect[];
  /** Kollisionsquelle der Spielfigur (gemeinsame + nur für Fußgänger). */
  playerColliders: Colliders;
  /** Was ein Gespräch im Freien verhindert: wie `playerColliders`, aber ohne die niedrigen Poller. Fehlt es (v1-Karten), gilt `playerColliders`. */
  sichtColliders?: Colliders;
  /** Kollisionsquelle der Fahrzeuge (gemeinsame + nur für Fahrzeuge, z. B. unsichtbare Sperrlinien). */
  vehicleColliders: Colliders;
  /**
   * Nur Zahlenheim (ZH-23): Aufteilung von `vehicleColliders` in harte Collider (`vehicleHard`, unveränderte Kollisionsantwort)
   * und weiche Sperren an Figurenpositionen (`vehicleSoft`, ohne Rückprall). `vehicleColliders` enthält beide und dient
   * Analysen (Erreichbarkeit, Spawns, Wendeflächen). Fehlen die Felder, gilt alles als hart (v1-Karten, Diedorf).
   */
  vehicleHard?: Colliders;
  vehicleSoft?: Colliders;
  /** Figurensperren (Daten; aus Anbieterpositionen abgeleitet), Quelle auch für spätere Fußgängerkanäle. */
  figureBarriers?: readonly FigureBarrier[];
  /** Abgeleitetes, rendererunabhängiges Darstellungsmodell (nur v2-Karten; v1 nutzt den Legacy-Renderer). */
  renderModel?: RenderModel;
  /** Semantische Quelle (nur v2-Karten). */
  spec?: WorldSpecV2;
  /** Hinweise der Validierung (z. B. nicht dokumentierte Rasterabweichungen); keine Fehler. */
  notes: string[];
}

const OBSTACLE_KINDS = ['tree', 'water', 'fence'];
const PROVIDER_KINDS = ['teacher', 'terminal'];


function checkList(data: Rec, key: string, errors: string[], each: (item: unknown, label: string) => void): void {
  const list = data[key];
  if (!Array.isArray(list)) {
    errors.push(`Pflichtfeld "${key}" fehlt oder ist keine Liste`);
    return;
  }
  list.forEach((item, i) => each(item, `${key}[${i}]`));
}

/**
 * Strukturprüfung der Rohdaten (vor jeder Geometrieberechnung). Gibt verständliche Fehlermeldungen
 * zurück; bewusst ohne Validierungsbibliothek.
 */
export function validateMapShape(data: unknown): string[] {
  const errors: string[] = [];
  if (!isRec(data)) return ['Kartendaten müssen ein Objekt sein'];

  if (!isStr(data['id'])) errors.push('Pflichtfeld "id" fehlt oder ist leer');
  if (!isStr(data['displayName'])) errors.push('Pflichtfeld "displayName" fehlt oder ist leer');
  if (data['hudTitle'] !== undefined && !isStr(data['hudTitle'])) errors.push('"hudTitle" muss ein nicht leerer Text sein');
  if (typeof data['placeholder'] !== 'boolean') errors.push('Pflichtfeld "placeholder" muss true/false sein');
  for (const key of ['width', 'height', 'borderThickness']) {
    const v = data[key];
    if (!isNum(v)) errors.push(`Pflichtfeld "${key}" fehlt oder ist keine endliche Zahl`);
    else if (v <= 0) errors.push(`"${key}" muss größer als 0 sein (ist ${v})`);
  }

  const spawn = data['spawn'];
  if (!isRec(spawn) || !isNum(spawn['x']) || !isNum(spawn['y'])) {
    errors.push('Pflichtfeld "spawn" braucht endliche Zahlen x und y');
  }

  checkList(data, 'roads', errors, (r, label) => {
    if (checkRect(r, label, errors) && typeof (r as unknown as Rec)['horizontal'] !== 'boolean') {
      errors.push(`${label}: "horizontal" muss true/false sein`);
    }
  });
  checkList(data, 'sidewalks', errors, (r, label) => void checkRect(r, label, errors));
  checkList(data, 'buildings', errors, (r, label) => {
    if (checkRect(r, label, errors) && !isStr((r as unknown as Rec)['id'])) errors.push(`${label}: "id" fehlt`);
  });
  checkList(data, 'obstacles', errors, (r, label) => {
    if (checkRect(r, label, errors) && !OBSTACLE_KINDS.includes((r as unknown as Rec)['kind'] as string)) {
      errors.push(`${label}: "kind" muss ${OBSTACLE_KINDS.join('/')} sein`);
    }
  });
  checkList(data, 'vehicles', errors, (v, label) => {
    if (!isRec(v)) return void errors.push(`${label}: Objekt erwartet`);
    if (!isStr(v['id'])) errors.push(`${label}: "id" fehlt`);
    if (v['type'] !== 'car') errors.push(`${label}: "type" muss "car" sein`);
    if (!isNum(v['x']) || !isNum(v['y'])) errors.push(`${label}: x und y müssen endliche Zahlen sein`);
    if (!isNum(v['heading'])) errors.push(`${label}: "heading" muss eine endliche Zahl (Radiant) sein`);
  });
  checkList(data, 'providers', errors, (p, label) => {
    if (!isRec(p)) return void errors.push(`${label}: Objekt erwartet`);
    if (!isStr(p['id'])) errors.push(`${label}: "id" fehlt`);
    if (!PROVIDER_KINDS.includes(p['kind'] as string)) errors.push(`${label}: "kind" muss ${PROVIDER_KINDS.join('/')} sein`);
    if (!isStr(p['displayName'])) errors.push(`${label}: "displayName" fehlt`);
    if (!isStr(p['greeting'])) errors.push(`${label}: "greeting" fehlt`);
    if (!isNum(p['x']) || !isNum(p['y'])) errors.push(`${label}: x und y müssen endliche Zahlen sein`);
    // Das Angebot ist optional (reine Charakter-Anbieter, G9); ist es vorhanden, gelten die bisherigen Regeln unverändert.
    const offer = p['offer'];
    if (offer !== undefined) {
      if (!isRec(offer) || !isStr(offer['id']) || !isStr(offer['title']) || !isStr(offer['description'])) {
        errors.push(`${label}: "offer" braucht id, title und description`);
      } else if (offer['preview'] !== true) {
        errors.push(`${label}: "offer.preview" muss true sein (echte Missionsangebote gehören zu GAME-04)`);
      }
    }
    if (p['concealed'] !== undefined && typeof p['concealed'] !== 'boolean') errors.push(`${label}: "concealed" muss true/false sein`);
  });
  return errors;
}

/** Baut die Laufzeitwelt aus den Kartendaten und prüft sie. Wirft bei Fehlern. */
export function buildWorldMap(raw: unknown): WorldMap {
  const shapeErrors = validateMapShape(raw);
  if (shapeErrors.length > 0) {
    const id = isRec(raw) && isStr(raw['id']) ? raw['id'] : '?';
    throw new Error(`Ungültige Karte "${id}":\n- ${shapeErrors.join('\n- ')}`);
  }
  const data = raw as MapData;
  const errors: string[] = [];

  const ids = new Set<string>();
  for (const b of data.buildings) {
    if (ids.has(b.id)) errors.push(`doppelte Gebäude-ID ${b.id}`);
    ids.add(b.id);
  }
  const vehicleIds = new Set<string>();
  for (const v of data.vehicles) {
    if (vehicleIds.has(v.id)) errors.push(`doppelte Fahrzeug-ID ${v.id}`);
    vehicleIds.add(v.id);
  }
  const providerIds = new Set<string>();
  const offerIds = new Set<string>();
  for (const p of data.providers) {
    if (providerIds.has(p.id)) errors.push(`doppelte Anbieter-ID ${p.id}`);
    providerIds.add(p.id);
    if (!p.offer) continue;
    if (offerIds.has(p.offer.id)) errors.push(`doppelte Angebots-ID ${p.offer.id}`);
    offerIds.add(p.offer.id);
  }

  const colliders: Rect[] = [
    ...data.buildings,
    ...data.obstacles,
    ...borderRects(data.width, data.height, data.borderThickness),
  ];

  const inside = (x: number, y: number): boolean => x >= 0 && y >= 0 && x <= data.width && y <= data.height;
  if (!inside(data.spawn.x, data.spawn.y) || circleOverlapsAny(data.spawn.x, data.spawn.y, PLAYER.radius, colliders)) {
    errors.push('Spawnpunkt liegt außerhalb der Karte oder in einem Kollisionsobjekt');
  }
  for (const v of data.vehicles) {
    // Dieselbe Fahrzeuggeometrie (Kollisionskreise) wie in der Laufzeitphysik.
    if (!inside(v.x, v.y) || vehicleOverlapsAny(v.x, v.y, v.heading, colliders, VEHICLE_PARAMS[v.kind ?? 'kleinwagen'])) {
      errors.push(`Fahrzeug ${v.id} startet außerhalb der Karte oder in einem Kollisionsobjekt`);
    }
  }
  for (const p of data.providers) {
    if (!inside(p.x, p.y) || circleOverlapsAny(p.x, p.y, PLAYER.radius, colliders)) {
      errors.push(`Anbieter ${p.id} steht außerhalb der Karte oder in einem Kollisionsobjekt`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Ungültige Karte "${data.id}":\n- ${errors.join('\n- ')}`);
  }
  // v1: beide Kanäle sehen dieselbe Liste (ursprüngliche Semantik); Index nur zur Beschleunigung.
  const set = createColliderSet(colliders);
  return { data, colliders, playerColliders: set, vehicleColliders: set, notes: [] };
}
