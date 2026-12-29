import { PLAYER } from '../../config';
import { FAHRBARE_ARTEN, VEHICLE_PARAMS, vehicleOverlapsAny } from '../../entities/vehicle';
import { circleOverlapsAny, type Colliders } from '../collision';
import { checkRect, isNum, isRec, isStr, type Rec } from '../guards';
import { PATTERN_KINDS } from '../renderModel';
import { createColliderSet } from '../spatialIndex';
import type { Rect } from '../types';
import { validateMapShape, type WorldMap } from '../worldMap';
import { validateDerivationBudget } from './budget';
import { MIN_POST_GAP, deriveGeometry, deriveV1View, effectiveRoadWidth, type DerivedGeometry } from './derive';
import { deriveRenderModel } from './render';
import { figureBarrierRects } from '../softBarrier';
import { deriveTeacherBarriers, deriveTeacherProviders } from './teachers';
import type { TeacherCharacter } from '../../characters/types';
import type { Provider } from '../types';
import {
  AREA_KINDS,
  COLLISION_CHANNELS,
  PLATZ_MOTIVE,
  PLAZA_SURFACES,
  STADTSTILE,
  EXCEPTION_RULES,
  ROAD_CLASSES,
  ROAD_CLASS_WIDTH,
  TERRAIN_KINDS,
  WORLD_SPEC_SCHEMA_VERSION,
  PLAYER_START_CLEARANCE,
  BUILDING_FEATURES,
  DECORATION_KINDS,
  WASSER_AUSSTATTUNG,
  PLACE_KINDS,
  ROOF_KINDS,
  type WorldSpecV2,
} from './types';

/** Mindestgrößen der Wendeflächen (Runde B): regulär 128 × 128 px, mindestens 96 × 96 px. */
export const TURN_AREA_MIN = 96;
export const TURN_AREA_REGULAR = 128;
/** Zielbereich der Fußgängerlücke zwischen Pollern (≈ 32 px); außerhalb nur ein Hinweis. */
const GAP_NOTE_RANGE = [28, 36] as const;
/** Obergrenzen gegen unsinnige Kartengrößen (Schutz vor Speicher- und Laufzeitexplosion bei fehlerhaften Rohdaten). */
export const MAX_WORLD_SIZE = 20_000;
/** Erlaubte Felder auf oberster Ebene; unbekannte Felder (meist Tippfehler wie "decoration") sind ein Fehler (ZH-R06). */
export const SPEC_TOP_LEVEL_KEYS: readonly string[] = [
  'schemaVersion', 'id', 'displayName', 'hudTitle', 'placeholder', 'width', 'height', 'grid', 'borderThickness', 'playerStart', 'sidewalkWidth',
  'stadtstil', 'exceptions', 'areas', 'terrain', 'roads', 'plazas', 'barriers', 'lots', 'buildings', 'decorations', 'places', 'props', 'parking',
  'vehicles', 'turnAreas', 'providers',
];

export interface SpecAnalysis {
  errors: string[];
  /** Hinweise ohne Fehlerwirkung (z. B. Rasterabweichungen ohne dokumentierte Ausnahme). */
  notes: string[];
  /** Nur bei fehlerfreier Spec. */
  map?: WorldMap;
}

/**
 * Optionen der Kompilierung. `characters`: weltunabhängiger Charakterkatalog; daraus werden die Anbieter der Orte der Art
 * `lehrkraft` abgeleitet (ZH-20, `src/world/spec/teachers.ts`). Ohne Katalog entstehen keine Anbieter aus Orten.
 */
export interface CompileOptions {
  characters?: readonly TeacherCharacter[];
}

const OBSTACLE_KINDS = ['tree', 'water', 'fence'];

function list(spec: Rec, key: string, errors: string[], each: (item: Rec, label: string) => void): void {
  const v = spec[key];
  if (v === undefined) return;
  if (!Array.isArray(v)) {
    errors.push(`"${key}" muss eine Liste sein`);
    return;
  }
  v.forEach((item, i) => {
    if (!isRec(item)) errors.push(`${key}[${i}]: Objekt erwartet`);
    else each(item, `${key}[${i}]`);
  });
}

const rectOf = (v: unknown, label: string, errors: string[]): void => void checkRect(v, label, errors);
const needId = (o: Rec, label: string, errors: string[]): void => {
  if (!isStr(o['id'])) errors.push(`${label}: "id" fehlt`);
};

/** Strukturprüfung der Rohdaten (vor jeder Ableitung). Meldet alle Fehler verständlich, wirft nie. */
export function validateSpecShape(raw: unknown): string[] {
  const errors: string[] = [];
  if (!isRec(raw)) return ['Kartenspezifikation muss ein Objekt sein'];
  for (const key of Object.keys(raw)) {
    if (!SPEC_TOP_LEVEL_KEYS.includes(key)) errors.push(`unbekanntes Feld "${key}" (erlaubt: ${SPEC_TOP_LEVEL_KEYS.join(', ')})`);
  }
  if (raw['schemaVersion'] !== WORLD_SPEC_SCHEMA_VERSION) {
    errors.push(`"schemaVersion" muss ${WORLD_SPEC_SCHEMA_VERSION} sein (ist ${JSON.stringify(raw['schemaVersion'])})`);
  }
  if (!isStr(raw['id'])) errors.push('Pflichtfeld "id" fehlt oder ist leer');
  if (!isStr(raw['displayName'])) errors.push('Pflichtfeld "displayName" fehlt oder ist leer');
  if (raw['hudTitle'] !== undefined && !isStr(raw['hudTitle'])) errors.push('"hudTitle" muss ein nicht leerer Text sein');
  if (typeof raw['placeholder'] !== 'boolean') errors.push('Pflichtfeld "placeholder" muss true/false sein');
  for (const key of ['width', 'height', 'grid', 'borderThickness']) {
    const v = raw[key];
    if (!isNum(v)) errors.push(`Pflichtfeld "${key}" fehlt oder ist keine endliche Zahl`);
    else if (v <= 0) errors.push(`"${key}" muss größer als 0 sein (ist ${v})`);
    else if ((key === 'width' || key === 'height') && v > MAX_WORLD_SIZE) errors.push(`"${key}" darf höchstens ${MAX_WORLD_SIZE} px betragen (ist ${v})`);
  }
  if (isNum(raw['grid']) && raw['grid'] > 0 && !Number.isInteger(raw['grid'])) errors.push(`"grid" muss eine ganze Zahl sein (ist ${raw['grid']})`);
  if (isNum(raw['borderThickness']) && isNum(raw['width']) && isNum(raw['height']) && raw['borderThickness'] > 0 && raw['borderThickness'] * 2 >= Math.min(raw['width'], raw['height'])) {
    errors.push('"borderThickness" ist zu groß: der Kartenrand würde die ganze Karte füllen');
  }
  if (raw['sidewalkWidth'] !== undefined && (!isNum(raw['sidewalkWidth']) || raw['sidewalkWidth'] <= 0)) {
    errors.push('"sidewalkWidth" muss eine Zahl größer als 0 sein');
  }
  const start = raw['playerStart'];
  if (!isRec(start) || !isNum(start['x']) || !isNum(start['y'])) errors.push('Pflichtfeld "playerStart" braucht endliche Zahlen x und y');

  list(raw, 'exceptions', errors, (e, label) => {
    if (!isStr(e['ref'])) errors.push(`${label}: "ref" fehlt`);
    if (!EXCEPTION_RULES.includes(e['rule'] as never)) errors.push(`${label}: "rule" muss ${EXCEPTION_RULES.join('/')} sein`);
    if (!isStr(e['reason'])) errors.push(`${label}: "reason" (Begründung) fehlt`);
  });
  list(raw, 'areas', errors, (a, label) => {
    needId(a, label, errors);
    if (!AREA_KINDS.includes(a['kind'] as never)) errors.push(`${label}: "kind" muss ${AREA_KINDS.join('/')} sein`);
    if (a['name'] !== undefined && !isStr(a['name'])) errors.push(`${label}: "name" muss ein nicht leerer Text sein`);
    if (!Array.isArray(a['rects']) || a['rects'].length === 0) errors.push(`${label}: "rects" braucht mindestens ein Rechteck`);
    else a['rects'].forEach((r, i) => rectOf(r, `${label}.rects[${i}]`, errors));
  });
  list(raw, 'terrain', errors, (t, label) => {
    needId(t, label, errors);
    if (!TERRAIN_KINDS.includes(t['kind'] as never)) errors.push(`${label}: "kind" muss ${TERRAIN_KINDS.join('/')} sein`);
    if (typeof t['solid'] !== 'boolean') errors.push(`${label}: "solid" muss true/false sein`);
    rectOf(t['rect'], `${label}.rect`, errors);
  });
  list(raw, 'roads', errors, (r, label) => {
    needId(r, label, errors);
    if (!ROAD_CLASSES.includes(r['roadClass'] as never)) errors.push(`${label}: "roadClass" muss ${ROAD_CLASSES.join('/')} sein`);
    if (r['axis'] !== 'h' && r['axis'] !== 'v') errors.push(`${label}: "axis" muss "h" oder "v" sein`);
    for (const k of ['at', 'from', 'to']) if (!isNum(r[k])) errors.push(`${label}: "${k}" muss eine endliche Zahl sein`);
    if (isNum(r['from']) && isNum(r['to']) && r['from'] >= r['to']) errors.push(`${label}: "from" muss kleiner als "to" sein`);
    if (r['width'] !== undefined && (!isNum(r['width']) || r['width'] <= 0)) errors.push(`${label}: "width" muss eine Zahl größer als 0 sein`);
    if (r['sidewalks'] !== undefined && r['sidewalks'] !== 'both' && r['sidewalks'] !== 'none') errors.push(`${label}: "sidewalks" muss both/none sein`);
  });
  if (raw['stadtstil'] !== undefined && !STADTSTILE.includes(raw['stadtstil'] as never)) errors.push(`"stadtstil" muss ${STADTSTILE.join('/')} sein`);
  list(raw, 'plazas', errors, (p, label) => {
    needId(p, label, errors);
    rectOf(p['rect'], `${label}.rect`, errors);
    if (typeof p['carFree'] !== 'boolean') errors.push(`${label}: "carFree" muss true/false sein`);
    if (p['motiv'] !== undefined && !PLATZ_MOTIVE.includes(p['motiv'] as never)) errors.push(`${label}: "motiv" muss ${PLATZ_MOTIVE.join('/')} sein`);
    if (p['surface'] !== undefined && !PLAZA_SURFACES.includes(p['surface'] as never)) errors.push(`${label}: "surface" muss ${PLAZA_SURFACES.join('/')} sein`);
    if (p['enclosure'] !== undefined && (!Array.isArray(p['enclosure']) || !p['enclosure'].every(isStr))) errors.push(`${label}: "enclosure" muss eine Liste von IDs sein`);
  });
  list(raw, 'barriers', errors, (b, label) => {
    needId(b, label, errors);
    for (const k of ['a', 'b']) {
      const pt = b[k];
      if (!isRec(pt) || !isNum(pt['x']) || !isNum(pt['y'])) errors.push(`${label}: "${k}" braucht endliche Zahlen x und y`);
    }
    for (const k of ['postSize', 'gap']) if (b[k] !== undefined && (!isNum(b[k]) || (b[k] as number) <= 0)) errors.push(`${label}: "${k}" muss größer als 0 sein`);
  });
  list(raw, 'lots', errors, (l, label) => {
    needId(l, label, errors);
    if (!AREA_KINDS.includes(l['area'] as never)) errors.push(`${label}: "area" muss ${AREA_KINDS.join('/')} sein`);
    if (!isStr(l['purpose'])) errors.push(`${label}: "purpose" fehlt`);
    rectOf(l['rect'], `${label}.rect`, errors);
  });
  list(raw, 'buildings', errors, (b, label) => {
    needId(b, label, errors);
    if (b['lotId'] !== undefined && !isStr(b['lotId'])) errors.push(`${label}: "lotId" muss Text sein`);
    rectOf(b['rect'], `${label}.rect`, errors);
    if (b['typeId'] !== undefined && !isStr(b['typeId'])) errors.push(`${label}: "typeId" muss Text sein`);
    if (b['provisional'] !== undefined && typeof b['provisional'] !== 'boolean') errors.push(`${label}: "provisional" muss true/false sein`);
    if (b['style'] !== undefined) {
      const st = b['style'];
      if (!isRec(st)) errors.push(`${label}: "style" muss ein Objekt sein`);
      else {
        if (!isStr(st['module'])) errors.push(`${label}.style: "module" fehlt`);
        if (!ROOF_KINDS.includes(st['roof'] as never)) errors.push(`${label}.style: "roof" muss ${ROOF_KINDS.join('/')} sein`);
        for (const k of ['wall', 'roofColor']) {
          const v = st[k];
          if (!isNum(v)) errors.push(`${label}.style: "${k}" muss eine Zahl sein`);
          else if (!Number.isInteger(v) || v < 0 || v > 0xffffff) errors.push(`${label}.style: "${k}" muss eine Farbe 0x000000–0xFFFFFF sein`);
        }
        if (st['pattern'] !== undefined && !PATTERN_KINDS.includes(st['pattern'] as never)) errors.push(`${label}.style: "pattern" muss ${PATTERN_KINDS.join('/')} sein`);
        if (st['ridge'] !== undefined && st['ridge'] !== 'h' && st['ridge'] !== 'v') errors.push(`${label}.style: "ridge" muss "h" oder "v" sein`);
        if (st['storeys'] !== undefined && (!isNum(st['storeys']) || st['storeys'] < 1 || st['storeys'] > 6)) errors.push(`${label}.style: "storeys" muss eine Zahl von 1 bis 6 sein`);
        if (st['bays'] !== undefined && (!isNum(st['bays']) || !Number.isInteger(st['bays']) || st['bays'] < 1 || st['bays'] > 4)) errors.push(`${label}.style: "bays" muss eine ganze Zahl von 1 bis 4 sein`);
        if (st['features'] !== undefined) {
          if (!Array.isArray(st['features']) || !st['features'].every((f) => BUILDING_FEATURES.includes(f as never))) errors.push(`${label}.style: "features" muss eine Liste aus ${BUILDING_FEATURES.join('/')} sein`);
        }
        if (st['label'] !== undefined && !isStr(st['label'])) errors.push(`${label}.style: "label" muss Text sein`);
      }
    }
    if (b['typeId'] !== undefined && isRec(b['style']) && isStr(b['style']['module']) && b['typeId'] !== b['style']['module']) {
      errors.push(`${label}: "typeId" (${String(b['typeId'])}) und "style.module" (${String(b['style']['module'])}) widersprechen sich`);
    }
  });
  list(raw, 'decorations', errors, (d, label) => {
    needId(d, label, errors);
    if (!DECORATION_KINDS.includes(d['kind'] as never)) errors.push(`${label}: "kind" muss ${DECORATION_KINDS.join('/')} sein`);
    rectOf(d['rect'], `${label}.rect`, errors);
    if (d['channel'] !== undefined && !COLLISION_CHANNELS.includes(d['channel'] as never)) errors.push(`${label}: "channel" muss ${COLLISION_CHANNELS.join('/')} sein`);
    if (d['collider'] !== undefined) {
      if (checkRect(d['collider'], `${label}.collider`, errors) && checkRect(d['rect'], `${label}.rect`, [])) {
        const c = d['collider'] as Rect;
        const r = d['rect'] as Rect;
        if (c.x < r.x || c.y < r.y || c.x + c.w > r.x + r.w || c.y + c.h > r.y + r.h) errors.push(`${label}: "collider" muss vollständig in "rect" liegen`);
      }
      if (d['channel'] === undefined || d['channel'] === 'keiner') errors.push(`${label}: "collider" ohne Kollisionskanal ist wirkungslos ("channel" setzen)`);
    }
    if (d['motiv'] !== undefined && (d['kind'] !== 'kulisse' || !isStr(d['motiv']))) errors.push(`${label}: "motiv" ist nur als Text bei der Art kulisse erlaubt`);
    if (d['variant'] !== undefined && (!isNum(d['variant']) || !Number.isInteger(d['variant']) || d['variant'] < 0 || d['variant'] > 9)) errors.push(`${label}: "variant" muss eine ganze Zahl von 0 bis 9 sein`);
  });
  list(raw, 'places', errors, (pl, label) => {
    needId(pl, label, errors);
    if (!PLACE_KINDS.includes(pl['kind'] as never)) errors.push(`${label}: "kind" muss ${PLACE_KINDS.join('/')} sein`);
    if (!isStr(pl['name'])) errors.push(`${label}: "name" fehlt`);
    for (const k of ['x', 'y']) if (!isNum(pl[k])) errors.push(`${label}: "${k}" muss eine endliche Zahl sein`);
    for (const k of ['ref', 'note']) if (pl[k] !== undefined && !isStr(pl[k])) errors.push(`${label}: "${k}" muss Text sein`);
  });
  list(raw, 'props', errors, (p, label) => {
    needId(p, label, errors);
    if (!OBSTACLE_KINDS.includes(p['kind'] as string)) errors.push(`${label}: "kind" muss ${OBSTACLE_KINDS.join('/')} sein`);
    rectOf(p['rect'], `${label}.rect`, errors);
    if (p['channel'] !== undefined && !COLLISION_CHANNELS.includes(p['channel'] as never)) errors.push(`${label}: "channel" muss ${COLLISION_CHANNELS.join('/')} sein`);
  });
  list(raw, 'parking', errors, (p, label) => {
    needId(p, label, errors);
    for (const k of ['x', 'y', 'heading']) if (!isNum(p[k])) errors.push(`${label}: "${k}" muss eine endliche Zahl sein`);
  });
  list(raw, 'vehicles', errors, (v, label) => {
    needId(v, label, errors);
    if (v['type'] !== 'car') errors.push(`${label}: "type" muss "car" sein`);
    if (v['kind'] !== undefined && !(FAHRBARE_ARTEN as readonly unknown[]).includes(v['kind'])) errors.push(`${label}: "kind" muss ${FAHRBARE_ARTEN.join('/')} sein`);
    if (v['parkingId'] !== undefined) {
      if (!isStr(v['parkingId'])) errors.push(`${label}: "parkingId" muss Text sein`);
    } else for (const k of ['x', 'y', 'heading']) if (!isNum(v[k])) errors.push(`${label}: "${k}" muss eine endliche Zahl sein (oder "parkingId" angeben)`);
  });
  list(raw, 'turnAreas', errors, (t, label) => {
    needId(t, label, errors);
    rectOf(t['rect'], `${label}.rect`, errors);
    if (t['size'] !== undefined && t['size'] !== 'regular' && t['size'] !== 'minimal') errors.push(`${label}: "size" muss regular/minimal sein`);
  });
  // Anbieter: jedes Element muss ein Objekt mit den Pflichtfeldern sein (sonst scheitert erst die spätere Ableitung, ZH-R06).
  list(raw, 'providers', errors, (p, label) => {
    needId(p, label, errors);
    if (!isStr(p['displayName'])) errors.push(`${label}: "displayName" fehlt`);
    if (!isNum(p['x']) || !isNum(p['y'])) errors.push(`${label}: x und y müssen endliche Zahlen sein`);
  });
  return errors;
}

const overlaps = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const within = (r: Rect, w: number, h: number): boolean => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;
const onGrid = (v: number, grid: number): boolean => Math.abs(v / grid - Math.round(v / grid)) < 1e-9;

/** Alle IDs der Spec mit ihrer Objektart (für Eindeutigkeit und Ausnahme-Referenzen). */
function collectIds(spec: WorldSpecV2, providers: readonly Provider[]): { id: string; kind: string }[] {
  const out: { id: string; kind: string }[] = [];
  const push = (kind: string, items: readonly { id: string }[] | undefined): void => void items?.forEach((i) => out.push({ id: i.id, kind }));
  push('area', spec.areas);
  push('terrain', spec.terrain);
  push('road', spec.roads);
  push('plaza', spec.plazas);
  push('barrier', spec.barriers);
  push('lot', spec.lots);
  push('building', spec.buildings);
  push('decoration', spec.decorations);
  push('place', spec.places);
  push('prop', spec.props);
  push('parking', spec.parking);
  push('vehicle', spec.vehicles);
  push('turnArea', spec.turnAreas);
  push('provider', providers);
  return out;
}

function semanticChecks(spec: WorldSpecV2, providers: readonly Provider[], g: DerivedGeometry, player: Colliders, vehicle: Colliders, vehicleRects: readonly Rect[], errors: string[], notes: string[]): void {
  const { width: W, height: H, grid } = spec;
  const ids = collectIds(spec, providers);
  const seen = new Set<string>();
  for (const { id, kind } of ids) {
    if (seen.has(id)) errors.push(`doppelte ID "${id}" (${kind}); IDs sind kartenweit eindeutig`);
    seen.add(id);
  }
  const kindOf = new Map(ids.map((e) => [e.id, e.kind]));
  const exceptions = spec.exceptions ?? [];
  const excepted = (ref: string, rule: string): boolean => exceptions.some((e) => e.ref === ref && e.rule === rule);
  for (const e of exceptions) {
    if (!kindOf.has(e.ref)) errors.push(`Ausnahme verweist auf unbekanntes Objekt "${e.ref}"`);
    else if (e.rule === 'width' && kindOf.get(e.ref) !== 'road') errors.push(`Ausnahme "width" gilt nur für Straßen (${e.ref} ist ${kindOf.get(e.ref)})`);
  }

  // Weltgrenzen
  const checkInside = (id: string, r: Rect): void => {
    if (!within(r, W, H)) errors.push(`${id} liegt nicht vollständig innerhalb der Karte (${r.x},${r.y},${r.w}×${r.h})`);
  };
  for (const a of spec.areas ?? []) a.rects.forEach((r, i) => checkInside(`${a.id}.rects[${i}]`, r));
  for (const t of spec.terrain ?? []) checkInside(t.id, t.rect);
  for (const r of g.roads) checkInside(r.spec.id, r.rect);
  for (const p of spec.plazas ?? []) checkInside(p.id, p.rect);
  for (const l of spec.lots ?? []) checkInside(l.id, l.rect);
  for (const b of spec.buildings ?? []) checkInside(b.id, b.rect);
  for (const p of spec.props ?? []) checkInside(p.id, p.rect);
  for (const t of spec.turnAreas ?? []) checkInside(t.id, t.rect);
  errors.push(...g.barrierErrors);
  for (const b of g.barriers) {
    for (const [i, r] of [b.line, ...b.posts].entries()) checkInside(i === 0 ? `${b.id} (Sperrlinie)` : `${b.id} (Poller ${i - 1})`, r);
    if (b.gap < MIN_POST_GAP) errors.push(`${b.id}: Fußgängerlücke ${b.gap.toFixed(1)} px ist zu schmal (mindestens ${MIN_POST_GAP} px)`);
    else if (b.gap < GAP_NOTE_RANGE[0] || b.gap > GAP_NOTE_RANGE[1]) notes.push(`Hinweis: ${b.id}: Fußgängerlücke ${b.gap.toFixed(1)} px liegt außerhalb von ${GAP_NOTE_RANGE[0]}–${GAP_NOTE_RANGE[1]} px (Ziel ≈ 32 px)`);
  }

  // Straßenbreiten (konsistent zur Klasse, Abweichung nur dokumentiert)
  for (const r of spec.roads ?? []) {
    const w = effectiveRoadWidth(r);
    if (w !== ROAD_CLASS_WIDTH[r.roadClass] && !excepted(r.id, 'width')) {
      errors.push(`${r.id}: Breite ${w} px weicht von der Klasse "${r.roadClass}" (${ROAD_CLASS_WIDTH[r.roadClass]} px) ab; Ausnahme "width" mit Begründung nötig`);
    }
  }

  // Plätze und Absperrungen
  const barrierIds = new Set((spec.barriers ?? []).map((b) => b.id));
  for (const p of spec.plazas ?? []) {
    for (const ref of p.enclosure ?? []) if (!barrierIds.has(ref)) errors.push(`${p.id}: Absperrung "${ref}" existiert nicht`);
    if (p.carFree && (p.enclosure ?? []).length === 0) errors.push(`${p.id}: autofreier Platz braucht eine Absperrung ("enclosure")`);
  }

  // Gebäude nicht auf Verkehrsflächen
  const surfaces: { id: string; rect: Rect }[] = [
    ...g.roads.map((r) => ({ id: r.spec.id, rect: r.rect })),
    ...(spec.plazas ?? []).map((p) => ({ id: p.id, rect: p.rect })),
    ...(spec.turnAreas ?? []).map((t) => ({ id: t.id, rect: t.rect })),
    ...g.sidewalks.map((s, i) => ({ id: `Gehweg ${i}`, rect: s })),
  ];
  for (const b of spec.buildings ?? []) {
    for (const s of surfaces) if (overlaps(b.rect, s.rect)) errors.push(`Gebäude ${b.id} überlappt ${s.id}`);
  }

  // Gebäude überlappen einander nicht (auch nicht bei verschiedenen IDs und identischem Grundriss); Angrenzen ist zulässig.
  const houses = spec.buildings ?? [];
  for (let i = 0; i < houses.length; i++) {
    for (let j = i + 1; j < houses.length; j++) {
      if (overlaps(houses[i]!.rect, houses[j]!.rect)) errors.push(`Gebäude ${houses[i]!.id} und ${houses[j]!.id} überlappen`);
    }
  }

  // Plätze liegen weder auf Fahrbahnen/Gehwegen noch aufeinander noch auf Wendeflächen
  const plazaList = spec.plazas ?? [];
  for (const [i, p] of plazaList.entries()) {
    for (const s of surfaces) if (s.id !== p.id && overlaps(p.rect, s.rect)) errors.push(`Platz ${p.id} überlappt ${s.id}`);
    for (const q of plazaList.slice(i + 1)) if (overlaps(p.rect, q.rect)) errors.push(`Plätze ${p.id} und ${q.id} überlappen`);
  }

  // Grundstücke: keine Überlappung untereinander oder mit Verkehrsflächen; Gebäude liegen in ihrem Grundstück
  const lots = spec.lots ?? [];
  for (const [i, l] of lots.entries()) {
    for (const s of surfaces) if (overlaps(l.rect, s.rect)) errors.push(`Grundstück ${l.id} überlappt ${s.id}`);
    for (const m of lots.slice(i + 1)) if (overlaps(l.rect, m.rect)) errors.push(`Grundstücke ${l.id} und ${m.id} überlappen`);
  }
  const lotById = new Map(lots.map((l) => [l.id, l]));
  for (const b of spec.buildings ?? []) {
    if (b.lotId === undefined) continue;
    const l = lotById.get(b.lotId);
    if (!l) errors.push(`Gebäude ${b.id}: Grundstück "${b.lotId}" existiert nicht`);
    else if (b.rect.x < l.rect.x || b.rect.y < l.rect.y || b.rect.x + b.rect.w > l.rect.x + l.rect.w || b.rect.y + b.rect.h > l.rect.y + l.rect.h) {
      errors.push(`Gebäude ${b.id} liegt nicht vollständig in Grundstück ${b.lotId}`);
    }
  }

  // Wendeflächen
  for (const t of spec.turnAreas ?? []) {
    const need = (t.size ?? 'regular') === 'regular' ? TURN_AREA_REGULAR : TURN_AREA_MIN;
    if (t.rect.w < need || t.rect.h < need) errors.push(`${t.id}: Wendefläche ${t.rect.w}×${t.rect.h} px unterschreitet ${need}×${need} px (${t.size ?? 'regular'})`);
    const blocker = vehicleRects.find((c) => overlaps(c, t.rect));
    if (blocker) errors.push(`${t.id}: Wendefläche enthält ein Fahrzeug-Hindernis (${blocker.x},${blocker.y},${blocker.w}×${blocker.h})`);
  }

  // Spawns und Anbieter
  const parkingIds = new Set((spec.parking ?? []).map((p) => p.id));
  for (const v of spec.vehicles ?? []) if ('parkingId' in v && !parkingIds.has(v.parkingId)) errors.push(`Fahrzeug ${v.id}: Parkplatz "${v.parkingId}" existiert nicht`);
  const insidePoint = (x: number, y: number): boolean => x >= 0 && y >= 0 && x <= W && y <= H;
  if (!insidePoint(spec.playerStart.x, spec.playerStart.y) || circleOverlapsAny(spec.playerStart.x, spec.playerStart.y, PLAYER.radius, player)) {
    errors.push('Spielerstart liegt außerhalb der Karte oder in einem Kollisionsobjekt (Fußgängerkanal)');
  }
  for (const v of g.vehicles) {
    if (!insidePoint(v.x, v.y) || vehicleOverlapsAny(v.x, v.y, v.heading, vehicle, VEHICLE_PARAMS[v.kind ?? 'kleinwagen'])) {
      errors.push(`Fahrzeug ${v.id} startet außerhalb der Karte oder in einem Kollisionsobjekt (Fahrzeugkanal)`);
    }
  }
  for (const p of providers) {
    if (!insidePoint(p.x, p.y) || circleOverlapsAny(p.x, p.y, PLAYER.radius, player)) {
      errors.push(`Anbieter ${p.id} steht außerhalb der Karte oder in einem Kollisionsobjekt (Fußgängerkanal)`);
    }
  }

  // Ausstattung (Paket 3): innerhalb der Karte, nicht auf Fahrbahnen, Wendeflächen, Gebäuden, festen Flächen, Hindernissen
  // oder Pollern und außerhalb des Freihaltebereichs um den Spielerstart.
  const buildings = spec.buildings ?? [];
  const solidTerrain = (spec.terrain ?? []).filter((t) => t.solid);
  // Gehwege sind ausdrücklich zulässig (Laternen, Bänke, Fahrradständer stehen dort); verboten sind nur Fahrbahnen,
  // Wendeflächen und Gebäude.
  const trafficSurfaces: { id: string; rect: Rect }[] = [
    ...g.roads.map((r) => ({ id: r.spec.id, rect: r.rect })),
    ...(spec.turnAreas ?? []).map((t) => ({ id: t.id, rect: t.rect })),
  ];
  const barrierParts: { id: string; rect: Rect }[] = g.barriers.flatMap((b) => [{ id: b.id, rect: b.line }, ...b.posts.map((rect) => ({ id: b.id, rect }))]);
  const sx = spec.playerStart.x;
  const sy = spec.playerStart.y;
  for (const d of spec.decorations ?? []) {
    checkInside(d.id, d.rect);
    for (const t of trafficSurfaces) if (overlaps(d.rect, t.rect)) errors.push(`Ausstattung ${d.id} überlappt ${t.id}`);
    for (const b of buildings) if (overlaps(d.rect, b.rect)) errors.push(`Ausstattung ${d.id} überlappt Gebäude ${b.id}`);
    for (const t of solidTerrain) if (overlaps(d.rect, t.rect) && !(t.kind === 'wasser' && WASSER_AUSSTATTUNG.includes(d.kind)) && !(d.kind === 'kulisse' && (d.channel ?? 'keiner') === 'keiner')) errors.push(`Ausstattung ${d.id} liegt auf der festen Fläche ${t.id}`);
    for (const p of spec.props ?? []) if (overlaps(d.rect, p.rect)) errors.push(`Ausstattung ${d.id} überlappt das Objekt ${p.id}`);
    for (const b of barrierParts) if (overlaps(d.rect, b.rect)) errors.push(`Ausstattung ${d.id} überlappt die Poller-Linie ${b.id}`);
    const dx = Math.max(d.rect.x - sx, 0, sx - (d.rect.x + d.rect.w));
    const dy = Math.max(d.rect.y - sy, 0, sy - (d.rect.y + d.rect.h));
    if (Math.hypot(dx, dy) < PLAYER_START_CLEARANCE) errors.push(`Ausstattung ${d.id} liegt im Freihaltebereich (${PLAYER_START_CLEARANCE} px) um den Spielerstart`);
  }

  // Feste Flächen (Wasser, Wald, Gleiskörper …) tragen keine Verkehrs-, Bau- oder Platzflächen.
  for (const t of solidTerrain) {
    for (const r of g.roads) if (overlaps(r.rect, t.rect)) errors.push(`Straße ${r.spec.id} überlappt die feste Fläche ${t.id}`);
    for (const p of spec.plazas ?? []) if (overlaps(p.rect, t.rect)) errors.push(`Platz ${p.id} überlappt die feste Fläche ${t.id}`);
    for (const l of spec.lots ?? []) if (overlaps(l.rect, t.rect)) errors.push(`Grundstück ${l.id} überlappt die feste Fläche ${t.id}`);
    for (const b of buildings) if (overlaps(b.rect, t.rect)) errors.push(`Gebäude ${b.id} überlappt die feste Fläche ${t.id}`);
    for (const w of spec.turnAreas ?? []) if (overlaps(w.rect, t.rect)) errors.push(`Wendefläche ${w.id} überlappt die feste Fläche ${t.id}`);
  }

  // Parkplätze: Pose innerhalb der Karte und im Fahrzeugkanal frei (nicht nur dort, wo ein Fahrzeug steht).
  for (const p of spec.parking ?? []) {
    if (!insidePoint(p.x, p.y) || vehicleOverlapsAny(p.x, p.y, p.heading, vehicle)) errors.push(`Parkplatz ${p.id} liegt außerhalb der Karte oder in einem Kollisionsobjekt (Fahrzeugkanal)`);
  }

  // Wasserflächen sind physisch begrenzt (Kanal „beide“); ein Freibad-Platz braucht ein Becken, das ganz in ihm liegt.
  for (const w of (spec.props ?? []).filter((q) => q.kind === 'water')) {
    if ((w.channel ?? 'beide') !== 'beide') errors.push(`Wasserfläche ${w.id} muss den Kanal "beide" tragen (sonst begehbar und befahrbar)`);
  }
  for (const p of plazaList.filter((q) => q.surface === 'bad')) {
    const pools = (spec.props ?? []).filter((q) => q.kind === 'water' && q.rect.x >= p.rect.x && q.rect.y >= p.rect.y && q.rect.x + q.rect.w <= p.rect.x + p.rect.w && q.rect.y + q.rect.h <= p.rect.y + p.rect.h);
    if (pools.length === 0) errors.push(`Platz ${p.id} (Bad): kein Becken (Objekt "water") vollständig im Platz; die sichtbare Wasserfläche muss physisch begrenzt sein`);
  }

  // Orte (Paket 3): innerhalb der Karte, nicht in Gebäuden, festen Flächen oder anderen Kollisionsobjekten
  const containsPoint = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const seenRefs = new Set<string>();
  for (const p of spec.places ?? []) {
    if (p.ref !== undefined) {
      if (seenRefs.has(p.ref)) errors.push(`Ort ${p.id}: Referenz "${p.ref}" ist doppelt vergeben`);
      seenRefs.add(p.ref);
    }
    if (!insidePoint(p.x, p.y)) {
      errors.push(`Ort ${p.id} liegt außerhalb der Karte (${p.x},${p.y})`);
      continue;
    }
    const house = buildings.find((b) => containsPoint(b.rect, p.x, p.y));
    if (house) errors.push(`Ort ${p.id} liegt im Gebäude ${house.id}`);
    const blocked = solidTerrain.find((t) => containsPoint(t.rect, p.x, p.y));
    if (blocked) errors.push(`Ort ${p.id} liegt in der festen Fläche ${blocked.id}`);
    if (!house && !blocked && circleOverlapsAny(p.x, p.y, PLAYER.radius, player)) errors.push(`Ort ${p.id} steht in einem Kollisionsobjekt (Fußgängerkanal)`);
  }

  // Rasterhinweise (keine Fehler; dokumentierte Ausnahmen bleiben still)
  const gridCheck = (id: string, r: Rect): void => {
    if (excepted(id, 'grid')) return;
    const ok = [r.x, r.y, r.x + r.w, r.y + r.h].every((v) => onGrid(v, grid));
    if (!ok) notes.push(`Raster: ${id} liegt nicht auf dem ${grid}-px-Raster (${r.x},${r.y},${r.w}×${r.h}); bei Absicht als Ausnahme "grid" dokumentieren`);
  };
  for (const r of g.roads) gridCheck(r.spec.id, r.rect);
  for (const l of spec.lots ?? []) gridCheck(l.id, l.rect);
  for (const b of spec.buildings ?? []) gridCheck(b.id, b.rect);
  for (const p of spec.plazas ?? []) gridCheck(p.id, p.rect);
  for (const t of spec.turnAreas ?? []) gridCheck(t.id, t.rect);
}

/** Prüft und kompiliert eine WorldSpec v2. Wirft nicht; Fehler stehen im Ergebnis. */
export function analyzeWorldSpec(raw: unknown, options: CompileOptions = {}): SpecAnalysis {
  let shape: string[];
  try {
    shape = validateSpecShape(raw);
  } catch (e) {
    return { errors: [`Strukturprüfung abgebrochen: ${e instanceof Error ? e.message : String(e)}`], notes: [] };
  }
  if (shape.length > 0) return { errors: shape, notes: [] };
  try {
    return analyzeValidShape(raw as WorldSpecV2, options);
  } catch (e) {
    // Der Vertrag lautet „wirft nie“: unerwartete Fehler (z. B. aus abgeleiteter Geometrie) werden als Prüfergebnis gemeldet.
    return { errors: [`Prüfung abgebrochen: ${e instanceof Error ? e.message : String(e)}`], notes: [] };
  }
}

function analyzeValidShape(spec: WorldSpecV2, options: CompileOptions): SpecAnalysis {
  const errors: string[] = [];
  const notes: string[] = [];

  // Sichere Reihenfolge (ZH-R06): Strukturprüfung (bereits erfolgt) → Werte, Weltgrenzen, Mengen und Indexaufwand rein
  // arithmetisch prüfen → erst danach Poller und weitere Geometrien ableiten → danach Indizes bauen → Semantikprüfung.
  const budget = validateDerivationBudget(spec);
  if (budget.length > 0) return { errors: budget, notes };

  // Lehrkraft-Anbieter aus Orten und Katalog (ZH-20): einzige Positionsquelle bleibt `places`.
  const teachers = deriveTeacherProviders(spec, options.characters);
  errors.push(...teachers.errors);
  const providers: Provider[] = [...(spec.providers ?? []), ...teachers.providers];

  const g = deriveGeometry(spec);
  const data = deriveV1View(spec, g, teachers.providers);
  // Defensive Gegenprüfung der abgeleiteten v1-Sicht (u. a. Anbieterformat).
  errors.push(...validateMapShape(data));

  const playerRects: Rect[] = [...g.shared, ...g.pedestrianOnly];
  const vehicleRects: Rect[] = [...g.shared, ...g.vehicleOnly];
  // Weiche Sperren an Figurenpositionen (ZH-23, H-1): aus den Anbieterpositionen abgeleitet, nur im Fahrzeugkanal. Der
  // Fußgängerkanal bleibt unverändert. `vehicleColliders` enthält harte Collider und Sperren (Analysen); die Physik nutzt die Teilmengen.
  const figureBarriers = deriveTeacherBarriers(teachers.providers);
  const softVehicleRects = figureBarrierRects(figureBarriers, 'fahrzeug');
  const playerColliders = createColliderSet(playerRects);
  // Poller sind hüfthoch: Sie versperren den Weg, aber kein Gespräch.
  const poller = new Set(g.barriers.flatMap((b) => b.posts));
  const sichtColliders = createColliderSet(playerRects.filter((r) => !poller.has(r)));
  const vehicleHard = createColliderSet(vehicleRects);
  const vehicleSoft = createColliderSet(softVehicleRects);
  const vehicleColliders = softVehicleRects.length > 0 ? createColliderSet([...vehicleRects, ...softVehicleRects]) : vehicleHard;

  semanticChecks(spec, providers, g, playerColliders, vehicleColliders, [...vehicleRects, ...softVehicleRects], errors, notes);
  if (errors.length > 0) return { errors, notes };

  // Eindeutige Anbieter-/Angebots-IDs wie in v1
  const offerIds = new Set<string>();
  for (const p of data.providers) {
    if (!p.offer) continue;
    if (offerIds.has(p.offer.id)) errors.push(`doppelte Angebots-ID ${p.offer.id}`);
    offerIds.add(p.offer.id);
  }
  if (errors.length > 0) return { errors, notes };

  const map: WorldMap = {
    data,
    colliders: g.shared,
    playerColliders,
    sichtColliders,
    vehicleColliders,
    ...(softVehicleRects.length > 0 ? { vehicleHard, vehicleSoft, figureBarriers } : {}),
    renderModel: deriveRenderModel(spec, g),
    spec,
    notes,
  };
  return { errors, notes, map };
}

/** Validiert eine WorldSpec v2 ohne Kompilierergebnis (Fehler und Hinweise). */
export function validateWorldSpec(raw: unknown, options: CompileOptions = {}): { errors: string[]; notes: string[] } {
  const { errors, notes } = analyzeWorldSpec(raw, options);
  return { errors, notes };
}

/** Kompiliert eine WorldSpec v2 zur Laufzeitwelt. Wirft bei Fehlern mit allen gesammelten Meldungen. */
export function compileWorldSpec(raw: unknown, options: CompileOptions = {}): WorldMap {
  const { errors, map } = analyzeWorldSpec(raw, options);
  if (!map || errors.length > 0) {
    const id = isRec(raw) && isStr(raw['id']) ? raw['id'] : '?';
    throw new Error(`Ungültige Karte "${id}":\n- ${errors.join('\n- ')}`);
  }
  return map;
}


