import type {
  DrivableKind,
  AreaKind,
  DecorationSpec,
  PlaceSpec,
  BarrierSpec,
  BuildingSpec,
  LotSpec,
  ParkingSpec,
  PlazaSpec,
  PlazaSurface,
  PropSpec,
  RectSpec,
  RoadClass,
  RoadSpec,
  SpecException,
  TerrainKind,
  TerrainSpec,
  TurnAreaSpec,
  VehicleSpec,
  AreaSpec,
  WorldSpecV2,
} from '../../spec/types';

/** Kante, an der eine Öffnung in einer umzäunten Fläche liegt. */
export type Edge = 'n' | 'e' | 's' | 'w';

/** Öffnung einer umzäunten, autofreien Fläche: Poller-Linie über die volle lichte Öffnungsbreite (48 px = 2 Poller + 32 px Lücke). */
export interface Opening {
  edge: Edge;
  /** Mitte der Öffnung entlang der Kante (x bei n/s, y bei e/w). */
  at: number;
}

export const OPENING_WIDTH = 48;
/** Dicke eines Zauns (Kollision beider Kanäle; ≥ 8 px gegen Durchdringung bei 4,33 px Fahrzeugschritt). */
export const FENCE_THICKNESS = 8;

/**
 * Baukasten für die Zahlenheim-Karte. Er sammelt ausschließlich Elemente der einen semantischen Quelle (WorldSpec v2);
 * es gibt keine zweite Kartenrepräsentation. Alle Details sind Entscheidungen im Rahmen der Delegation (Bauauftrag
 * Paket 2/3), keine wiederhergestellten Originaldaten der verlorenen Leveldesign-Runden.
 */
export class MapKit {
  readonly areas: AreaSpec[] = [];
  readonly terrain: TerrainSpec[] = [];
  readonly roads: RoadSpec[] = [];
  readonly plazas: PlazaSpec[] = [];
  readonly barriers: BarrierSpec[] = [];
  readonly lots: LotSpec[] = [];
  readonly buildings: BuildingSpec[] = [];
  readonly decorations: DecorationSpec[] = [];
  readonly places: PlaceSpec[] = [];
  readonly props: PropSpec[] = [];
  readonly parking: ParkingSpec[] = [];
  readonly vehicles: VehicleSpec[] = [];
  readonly turnAreas: TurnAreaSpec[] = [];
  readonly exceptions: SpecException[] = [];
  /** Spielerstart (wird von `index.ts` vor der Ausstattung gesetzt; die Ausstattung hält ihn frei). */
  playerStart: { x: number; y: number } | null = null;

  area(id: string, kind: AreaKind, ...rects: RectSpec[]): void {
    this.areas.push({ id, kind, rects });
  }

  terr(id: string, kind: TerrainKind, rect: RectSpec, solid = false): void {
    this.terrain.push({ id, kind, rect, solid });
  }

  /** Straße; `sidewalks` Standard `both`, bei Altstadtgassen, Fußgängergassen und Feldwegen `none`. */
  road(id: string, name: string, roadClass: RoadClass, axis: 'h' | 'v', at: number, from: number, to: number): void {
    const bare = roadClass === 'altstadt' || roadClass === 'fussgaenger' || roadClass === 'feldweg';
    this.roads.push({ id, name, roadClass, axis, at, from, to, sidewalks: bare ? 'none' : 'both' });
  }

  lot(id: string, area: AreaKind, purpose: string, x: number, y: number, w: number, h: number, name?: string): void {
    this.lots.push({ id, area, purpose, rect: { x, y, w, h }, ...(name ? { name } : {}) });
  }

  fence(id: string, x: number, y: number, w: number, h: number): void {
    this.props.push({ id, kind: 'fence', rect: { x, y, w, h }, channel: 'beide' });
  }

  tree(id: string, cx: number, cy: number, size = 24): void {
    this.props.push({ id, kind: 'tree', rect: { x: cx - size / 2, y: cy - size / 2, w: size, h: size }, channel: 'beide' });
  }

  barrier(id: string, ax: number, ay: number, bx: number, by: number): void {
    this.barriers.push({ id, a: { x: ax, y: ay }, b: { x: bx, y: by } });
  }

  /** Poller-Linie quer zu einer 48-px-Öffnung; `edge` bestimmt die Ausrichtung (n/s: waagerecht, e/w: senkrecht). */
  gate(id: string, edge: Edge, line: number, at: number): void {
    const half = OPENING_WIDTH / 2;
    if (edge === 'n' || edge === 's') this.barrier(id, at - half, line, at + half, line);
    else this.barrier(id, line, at - half, line, at + half);
  }

  /**
   * Autofreie, umzäunte Fläche: Zäune (innen an den Kanten) mit Öffnungen, in jeder Öffnung eine Poller-Linie mit
   * Fahrzeug-Sperrlinie. `skip`: Kanten, die bereits durch Gebäude geschlossen sind.
   */
  enclosed(id: string, name: string, rect: RectSpec, surface: PlazaSurface, openings: Opening[], skip: Edge[] = []): void {
    const { x, y, w, h } = rect;
    const t = FENCE_THICKNESS;
    const half = OPENING_WIDTH / 2;
    const gates: string[] = [];
    openings.forEach((o, k) => {
      const gid = `${id}-tor-${k + 1}`;
      const line = o.edge === 'n' ? y : o.edge === 's' ? y + h : o.edge === 'w' ? x : x + w;
      this.gate(gid, o.edge, line, o.at);
      gates.push(gid);
    });
    const edges: { edge: Edge; from: number; to: number }[] = [
      { edge: 'n', from: x, to: x + w },
      { edge: 's', from: x, to: x + w },
      { edge: 'w', from: y, to: y + h },
      { edge: 'e', from: y, to: y + h },
    ];
    let n = 0;
    for (const e of edges) {
      if (skip.includes(e.edge)) continue;
      const cuts = openings.filter((o) => o.edge === e.edge).map((o) => [o.at - half, o.at + half] as const).sort((a, b) => a[0] - b[0]);
      const segs: [number, number][] = [];
      let cursor = e.from;
      for (const [a, b] of cuts) {
        if (a > cursor) segs.push([cursor, a]);
        cursor = b;
      }
      if (cursor < e.to) segs.push([cursor, e.to]);
      for (const [a, b] of segs) {
        n++;
        const fid = `${id}-zaun-${n}`;
        if (e.edge === 'n') this.fence(fid, a, y, b - a, t);
        else if (e.edge === 's') this.fence(fid, a, y + h - t, b - a, t);
        else if (e.edge === 'w') this.fence(fid, x, a, t, b - a);
        else this.fence(fid, x + w - t, a, t, b - a);
      }
    }
    this.plazas.push({ id, name, rect: { ...rect }, carFree: true, enclosure: gates, surface });
  }

  /** Parkplatz (Mitte, Fahrtrichtung in Radiant: 0 Osten, π/2 Süden) mit optionalem Fahrzeug. */
  park(id: string, x: number, y: number, heading: number, vehicleId?: string, kind?: DrivableKind): void {
    this.parking.push({ id, x, y, heading });
    if (vehicleId) this.vehicles.push({ id: vehicleId, type: 'car', ...(kind ? { kind } : {}), parkingId: id });
  }

  /** Wendefläche; `h` verlängert sie bei Bedarf in Fahrtrichtung quer zur Straße (Standard quadratisch). */
  turn(id: string, x: number, y: number, size: 'regular' | 'minimal' = 'regular', h?: number): void {
    const s = size === 'regular' ? 128 : 96;
    this.turnAreas.push({ id, rect: { x, y, w: s, h: h ?? s }, size });
  }

  /** Reihe nebeneinanderliegender Grundstücke mit gleichem Abstand. */
  lotRow(prefix: string, area: AreaKind, purpose: string, x: number, y: number, w: number, h: number, count: number, gap = 16): void {
    for (let i = 0; i < count; i++) this.lot(`${prefix}-${String(i + 1).padStart(2, '0')}`, area, purpose, x + i * (w + gap), y, w, h);
  }

  toSpec(base: Pick<WorldSpecV2, 'id' | 'displayName' | 'placeholder' | 'width' | 'height' | 'grid' | 'borderThickness' | 'playerStart' | 'sidewalkWidth'> & Pick<Partial<WorldSpecV2>, 'hudTitle' | 'stadtstil'>): WorldSpecV2 {
    return {
      schemaVersion: 2,
      ...base,
      exceptions: this.exceptions,
      areas: this.areas,
      terrain: this.terrain,
      roads: this.roads,
      plazas: this.plazas,
      barriers: this.barriers,
      lots: this.lots,
      buildings: this.buildings,
      decorations: this.decorations,
      places: this.places,
      props: this.props,
      parking: this.parking,
      vehicles: this.vehicles,
      turnAreas: this.turnAreas,
    };
  }
}
