import { createRandom, type RandomSource } from '../math/random';
import { circleOverlapsAny, segmentClear, type Colliders } from '../world/collision';
import type { AreaKind, AreaSpec, PlazaSpec } from '../world/spec/types';
import type { Rect, Vec2 } from '../world/types';
import { pointAt } from './laneGraph';
import type { WalkEdge, WalkGraph } from './walkGraph';

/**
 * Fußgänger (LW-3, Z23–Z25, Z28, Z29). Zwei einfache Verhaltensweisen ohne Tagesabläufe:
 * - **Gehweg:** zufälliger Weg über den Gehweggraphen (an Ecken abbiegen, geradeaus weiter, Überwege). Vor einem Überweg
 *   wartet der Fußgänger, bis kein Fahrzeug in der Nähe ist; auf dem Überweg halten Fahrzeuge (Z18).
 * - **Platz:** Bummeln auf autofreien Plätzen (Marktplatz u. a.): Ziel wählen, hingehen, kurz stehen bleiben.
 * Fußgänger halten vor der Spielfigur und kehren nach kurzer Wartezeit um. Keine Verletzungen, keine Dialoge (Z26 später).
 * Reine Logik ohne Phaser, deterministisch bei gleichem Seed.
 */

/**
 * W-E1 (Game Director 16.12.2026, „deutlich ruhiger“, löst L-E9 ab): etwa 35 Personen, gleichmäßiger verteilt nach dem
 * Vorbild klassischer Pokémon-Städte. 23 auf Gehwegen, 6 auf Plätzen, 6 Marktbesucher.
 */
export const PEDESTRIAN_COUNT = { sidewalk: 23, plaza: 6 } as const;
export const PEDESTRIAN_RADIUS = 6;

/** LW-7: zusätzliche Marktbesucher auf dem Marktplatz (W-E1: 6 statt 20). */
export const MARKET_VISITORS = 6;

/**
 * W-E1: Anteil der Gehwegfußgänger je Stadtbereich (feste Verteilung statt Zufallsgewicht, damit kein Viertel leer bleibt
 * und keines überfüllt ist). Bei 23 Fußgängern: Altstadt 7, Schule/Wohnen 6, Freizeit 4, Gewerbe 3, Ortsrand 3.
 */
export const PEDESTRIAN_AREA_SHARE: Readonly<Record<AreaKind, number>> = {
  altstadt: 7,
  schul_wohnviertel: 6,
  freizeit_sport: 4,
  gewerbegebiet: 3,
  gruener_ortsrand: 3,
};
/**
 * W-E1: Gehwegfußgänger bummeln um ihren Startpunkt wie Stadtbewohner in klassischen Pokémon-Städten. Weiter als
 * `HOME_RADIUS` px entfernt wählen sie an jeder Ecke den Weg, der sie dem Startpunkt am nächsten bringt, bis sie wieder
 * näher als die Hälfte davon sind.
 */
export const HOME_RADIUS = 560;

/** LW-7: Markt auf einem Platz: zusätzliche Besucher und feste Hindernisse (Verkäuferinnen und Verkäufer). */
export interface MarketSetup {
  readonly plazaId: string;
  readonly visitors: number;
  readonly blockers: readonly Rect[];
}
/** Gehgeschwindigkeit in px/s (Spielfigur 120). */
const SPEED_MIN = 32;
const SPEED_MAX = 48;
/** Abstand, in dem vor einem Überweg kein Fahrzeug sein darf (px; Bremsweg eines Verkehrsfahrzeugs mit Reserve). */
const CROSSING_CLEAR = 110;
/** Nach so langer Blockade durch die Spielfigur kehrt der Fußgänger um (s). */
const TURN_AFTER = 2;
/** Gewicht je Stadtbereich für Startverteilung und Wegwahl: unterschiedliche Dichte je Viertel (Z29). */
export const PEDESTRIAN_AREA_WEIGHT: Readonly<Record<AreaKind, number>> = {
  altstadt: 4,
  schul_wohnviertel: 2,
  freizeit_sport: 2,
  gewerbegebiet: 1,
  gruener_ortsrand: 0.5,
};
/** Weg über die Fahrbahn wird seltener gewählt als der Gehweg. */
const CROSSING_WEIGHT = 0.4;

export interface Pedestrian {
  readonly id: string;
  /** Erscheinungsbild (Index in den Baukasten der Darstellung, Z24). */
  readonly look: number;
  readonly speed: number;
  x: number;
  y: number;
  facing: number;
  /** Bewegt sich gerade (für die Laufanimation). */
  moving: boolean;
  /** Zurückgelegter Weg (Laufanimation). */
  walked: number;
  mode: 'sidewalk' | 'plaza';
  /** Gehweg: aktuelle Kante, Startknoten und Position auf der Kante. */
  edge: number;
  from: number;
  s: number;
  /** Platz: Index des Platzes, Ziel und Pause. */
  plaza: number;
  target: Vec2 | null;
  pause: number;
  blocked: number;
  /** LW-6: Restzeit, die die Person nach dem Ansprechen stehen bleibt und zur Spielfigur schaut. */
  talk: number;
  /** W-E1: Heimatviertel eines Gehwegfußgängers (null: keines). */
  home: AreaKind | null;
  /** W-E1: Startpunkt, um den ein Gehwegfußgänger bummelt (null: frei). */
  homePt: Vec2 | null;
  /** W-E1: auf dem Rückweg zum Startpunkt. */
  returning: boolean;
}

/** Bewegtes Hindernis für Fußgänger (Fahrzeugkreise). */
export interface MovingCircle {
  x: number;
  y: number;
  r: number;
}

export class PedestrianSim {
  readonly people: Pedestrian[] = [];
  private readonly rng: RandomSource;
  private readonly plazaRects: Rect[];
  private readonly edgeWeight: number[];
  /** W-E1: Stadtbereich je Gehwegkante (Kantenmitte), null außerhalb aller Bereiche. */
  private readonly edgeArea: (AreaKind | null)[];
  /** Feste Hindernisse nur für Platzfußgänger (LW-7: Verkäuferinnen und Verkäufer). */
  private readonly blockers: readonly Rect[];

  constructor(
    readonly walk: WalkGraph,
    plazas: readonly PlazaSpec[],
    private readonly areas: readonly AreaSpec[],
    private readonly colliders: Colliders,
    seed = 'zahlenheim-fussgaenger',
    count: { sidewalk: number; plaza: number } = PEDESTRIAN_COUNT,
    market: MarketSetup | null = null,
  ) {
    this.rng = createRandom(seed);
    // Sportfelder bleiben frei: dort wird Fußball gespielt (LW-5, Game Director 16.12.2026).
    const open = plazas.filter((p) => p.carFree && p.surface !== 'sport');
    this.plazaRects = open.map((p) => ({ ...p.rect }));
    this.blockers = market?.blockers ?? [];
    this.edgeArea = walk.edges.map((e) => this.areaOf(pointAt(e, e.length / 2)));
    this.edgeWeight = walk.edges.map((e, i) => {
      const a = this.edgeArea[i];
      return (a ? PEDESTRIAN_AREA_WEIGHT[a] : 1) * (e.crossing ? CROSSING_WEIGHT : 1);
    });
    const marketIdx = market ? open.findIndex((p) => p.id === market.plazaId) : -1;
    this.spawnSidewalk(count.sidewalk);
    this.spawnPlaza(count.plaza, undefined, marketIdx);
    // Marktbesucher zuletzt: die übrigen Fußgänger entstehen unverändert.
    if (market && marketIdx >= 0) this.spawnPlaza(market.visitors, marketIdx);
  }

  private areaOf(p: Vec2): AreaKind | null {
    for (const a of this.areas) {
      if (a.rects.some((r) => p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h)) return a.kind;
    }
    return null;
  }

  private areaWeight(p: Vec2): number {
    const a = this.areaOf(p);
    return a ? PEDESTRIAN_AREA_WEIGHT[a] : 1;
  }

  private rand(): number {
    return this.rng.int(0, 999_999) / 1_000_000;
  }

  private make(mode: 'sidewalk' | 'plaza', x: number, y: number): Pedestrian {
    const i = this.people.length;
    return {
      id: `fussgaenger-${String(i + 1).padStart(2, '0')}`, look: this.rng.int(0, 1023), speed: SPEED_MIN + this.rand() * (SPEED_MAX - SPEED_MIN),
      x, y, facing: 0, moving: false, walked: 0, mode, edge: -1, from: -1, s: 0, plaza: -1, target: null, pause: 0, blocked: 0, talk: 0, home: null, homePt: null, returning: false,
    };
  }

  /**
   * W-E1: Gehwegfußgänger nach festen Anteilen je Stadtbereich (`PEDESTRIAN_AREA_SHARE`, auf `n` skaliert); innerhalb
   * eines Bereichs nach Kantenlänge verteilt. Bereiche ohne Gehweg geben ihren Anteil an die übrigen ab.
   */
  private spawnSidewalk(n: number): void {
    const candidates = this.walk.edges.filter((e) => !e.crossing && e.length > 24);
    if (candidates.length === 0 || n <= 0) return;
    const kinds = (Object.keys(PEDESTRIAN_AREA_SHARE) as AreaKind[]).filter((k) => candidates.some((e) => this.edgeArea[e.index] === k));
    const homes: (AreaKind | null)[] = [];
    if (kinds.length > 0) {
      const total = kinds.reduce((a, k) => a + PEDESTRIAN_AREA_SHARE[k], 0);
      // Größte-Reste-Verfahren: Summe genau n, deterministisch.
      const raw = kinds.map((k) => (PEDESTRIAN_AREA_SHARE[k] / total) * n);
      const base = raw.map(Math.floor);
      const order = raw.map((r, i) => ({ i, rest: r - base[i]! })).sort((a, b) => b.rest - a.rest || a.i - b.i);
      for (let r = n - base.reduce((a, b) => a + b, 0), j = 0; r > 0; r--, j++) base[order[j % order.length]!.i]!++;
      kinds.forEach((k, i) => { for (let c = 0; c < base[i]!; c++) homes.push(k); });
    } else {
      for (let c = 0; c < n; c++) homes.push(null);
    }
    for (const home of homes) {
      const pool = home ? candidates.filter((e) => this.edgeArea[e.index] === home) : candidates;
      const e = pick(this.rng, pool, (c) => c.length)!;
      const p = this.make('sidewalk', 0, 0);
      p.home = home;
      p.edge = e.index;
      p.from = this.rng.bool() ? e.a : e.b;
      p.s = this.rand() * e.length;
      this.place(p);
      p.homePt = { x: p.x, y: p.y };
      this.people.push(p);
    }
  }

  /**
   * Platzfußgänger; mit `only` alle auf diesem Platz (Marktbesucher). Sonst W-E1: reihum je ein Platz, beginnend mit dem
   * größten gewichteten Platz, damit sich niemand auf einem Platz ballt; der Markt erhält nur seine Marktbesucher.
   */
  private spawnPlaza(n: number, only?: number, skip = -1): void {
    if (this.plazaRects.length === 0) return;
    const order = this.plazaRects
      .map((r, i) => ({ i, w: r.w * r.h * this.areaWeight({ x: r.x + r.w / 2, y: r.y + r.h / 2 }) }))
      .filter((o) => o.i !== skip)
      .sort((a, b) => b.w - a.w || a.i - b.i)
      .map((o) => o.i);
    if (only === undefined && order.length === 0) return;
    for (let k = 0; k < n; k++) {
      const idx = only ?? order[k % order.length]!;
      const spot = this.freeSpot(idx, null);
      if (!spot) continue;
      const p = this.make('plaza', spot.x, spot.y);
      p.plaza = idx;
      p.pause = this.rand() * 3;
      this.people.push(p);
    }
  }

  /** Freier, auf gerader Linie erreichbarer Punkt auf einem Platz (höchstens 20 Versuche). */
  private freeSpot(plaza: number, from: Vec2 | null): Vec2 | null {
    const r = this.plazaRects[plaza]!;
    const inset = 14;
    for (let t = 0; t < 20; t++) {
      const q = { x: r.x + inset + this.rand() * (r.w - 2 * inset), y: r.y + inset + this.rand() * (r.h - 2 * inset) };
      if (circleOverlapsAny(q.x, q.y, PEDESTRIAN_RADIUS, this.colliders)) continue;
      if (from && !segmentClear(from, q, PEDESTRIAN_RADIUS, this.colliders)) continue;
      if (this.blockers.length > 0) {
        if (circleOverlapsAny(q.x, q.y, PEDESTRIAN_RADIUS, this.blockers)) continue;
        if (from && !segmentClear(from, q, PEDESTRIAN_RADIUS, this.blockers)) continue;
      }
      return q;
    }
    return null;
  }

  private dir(p: Pedestrian): { e: WalkEdge; forward: boolean } {
    const e = this.walk.edges[p.edge]!;
    return { e, forward: p.from === e.a };
  }

  private place(p: Pedestrian): void {
    const { e, forward } = this.dir(p);
    const q = pointAt(e, forward ? p.s : e.length - p.s);
    p.x = q.x;
    p.y = q.y;
    p.facing = forward ? q.heading : q.heading + Math.PI;
  }

  /** Kreise der Fußgänger (Hindernisse für Fahrzeuge, Z18). */
  circles(): { x: number; y: number; r: number }[] {
    return this.people.map((p) => ({ x: p.x, y: p.y, r: PEDESTRIAN_RADIUS }));
  }

  /** Weiche Sperren für das gesteuerte Fahrzeug (L-E4-Vorschlag: anhalten wie vor Lehrkräften, H-1). */
  /**
   * Fußgänger, für die Verkehrsfahrzeuge halten (Z18): nur wer gerade auf einem Überweg unterwegs ist. Wer an der
   * Bordsteinkante auf freie Fahrbahn wartet, hält keinen Verkehr auf (sonst warten Auto und Fußgänger gegenseitig).
   */
  trafficBlockers(): Vec2[] {
    return this.people.filter((p) => {
      if (p.mode !== 'sidewalk') return false;
      const e = this.walk.edges[p.edge]!;
      return e.crossing && p.s > 0.5 && p.s < e.length - 0.5;
    });
  }

  barrierRects(): Rect[] {
    const h = PEDESTRIAN_RADIUS;
    return this.people.map((p) => ({ x: p.x - h, y: p.y - h, w: 2 * h, h: 2 * h }));
  }

  step(dt: number, player: MovingCircle | null, vehicles: readonly MovingCircle[]): void {
    for (const p of this.people) {
      if (p.talk > 0) {
        p.talk = Math.max(0, p.talk - dt);
        p.moving = false;
        continue;
      }
      const x0 = p.x;
      const y0 = p.y;
      if (p.mode === 'sidewalk') this.stepSidewalk(p, dt, player, vehicles);
      else this.stepPlaza(p, dt, player);
      const d = Math.hypot(p.x - x0, p.y - y0);
      p.moving = d > 1e-6;
      p.walked += d;
    }
  }

  /** LW-6: Die Person bleibt stehen und wendet sich dem Punkt zu (Ansprechen durch die Spielfigur). */
  talkTo(id: string, x: number, y: number, seconds: number): void {
    const p = this.people.find((q) => q.id === id);
    if (!p) return;
    p.talk = seconds;
    p.moving = false;
    p.facing = Math.atan2(y - p.y, x - p.x);
  }

  private blockedBy(ahead: Vec2, player: MovingCircle | null): boolean {
    if (!player) return false;
    return Math.hypot(ahead.x - player.x, ahead.y - player.y) < player.r + PEDESTRIAN_RADIUS + 2;
  }

  private stepSidewalk(p: Pedestrian, dt: number, player: MovingCircle | null, vehicles: readonly MovingCircle[]): void {
    let { e, forward } = this.dir(p);
    // Vorausschau: Punkt eine halbe Körperlänge voraus.
    const look = Math.min(e.length, p.s + PEDESTRIAN_RADIUS + 4);
    const aheadPt = pointAt(e, forward ? look : e.length - look);
    // Fahrzeuge halten vor Fußgängern auf der Fahrbahn (Z18). Steht trotzdem ein Fahrzeug direkt im Weg (z. B. ein
    // haltendes Auto), wartet der Fußgänger und kehrt nach kurzer Zeit um – nie geht er durch ein Fahrzeug.
    const vehicleAhead = vehicles.some((v) => Math.hypot(aheadPt.x - v.x, aheadPt.y - v.y) < v.r + PEDESTRIAN_RADIUS + 2);
    if (this.blockedBy(aheadPt, player) || vehicleAhead) {
      p.blocked += dt;
      if (p.blocked >= TURN_AFTER) {
        // Umkehren auf derselben Kante.
        p.from = forward ? e.b : e.a;
        p.s = e.length - p.s;
        p.blocked = 0;
        this.place(p);
      }
      return;
    }
    p.blocked = 0;
    p.s += p.speed * dt;
    while (p.s >= e.length) {
      const node = forward ? e.b : e.a;
      const next = this.chooseNext(node, e.index, vehicles, p);
      if (next === null) {
        // Warten vor einem Überweg: am Kantenende stehen bleiben.
        p.s = e.length;
        break;
      }
      p.s -= e.length;
      p.edge = next;
      p.from = node;
      ({ e, forward } = this.dir(p));
    }
    this.place(p);
  }

  /** Nächste Kante am Knoten; null = am Überweg warten (Fahrzeug in der Nähe). */
  private chooseNext(node: number, came: number, vehicles: readonly MovingCircle[], p: Pedestrian): number | null {
    const home = p.homePt;
    const options = this.walk.adj[node]!.filter((k) => k !== came);
    const list = options.length > 0 ? options : [came];
    const weight = (c: WalkEdge): number => this.edgeWeight[c.index]!;
    const here = this.walk.nodes[node]!;
    let chosen: WalkEdge;
    if (home) {
      const d = Math.hypot(here.x - home.x, here.y - home.y);
      if (d > HOME_RADIUS) p.returning = true;
      else if (d < HOME_RADIUS / 2) p.returning = false;
    }
    if (home && p.returning) {
      // Zu weit weg: der Weg, dessen anderes Ende dem Startpunkt am nächsten liegt.
      const far = (c: WalkEdge): number => {
        const o = this.walk.nodes[c.a === node ? c.b : c.a]!;
        return Math.hypot(o.x - home.x, o.y - home.y);
      };
      chosen = list.map((k) => this.walk.edges[k]!).reduce((best, c) => (far(c) < far(best) ? c : best));
    } else {
      chosen = pick(this.rng, list.map((k) => this.walk.edges[k]!), weight)!;
    }
    if (chosen.crossing && !this.crossingClear(chosen, vehicles)) {
      // Statt zu warten gelegentlich einen anderen Weg nehmen; sonst warten.
      const alt = list.map((k) => this.walk.edges[k]!).filter((c) => !c.crossing);
      if (alt.length > 0 && this.rng.int(0, 2) === 0) return pick(this.rng, alt, weight)!.index;
      return null;
    }
    return chosen.index;
  }

  private crossingClear(e: WalkEdge, vehicles: readonly MovingCircle[]): boolean {
    const a = e.pts[0]!;
    const b = e.pts[e.pts.length - 1]!;
    return vehicles.every((v) => distToSegment(v, a, b) > CROSSING_CLEAR);
  }

  private stepPlaza(p: Pedestrian, dt: number, player: MovingCircle | null): void {
    if (p.pause > 0) {
      p.pause = Math.max(0, p.pause - dt);
      return;
    }
    if (!p.target) {
      p.target = this.freeSpot(p.plaza, p);
      if (!p.target) {
        p.pause = 1;
        return;
      }
    }
    const dx = p.target.x - p.x;
    const dy = p.target.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.5) {
      p.target = null;
      p.pause = 1 + this.rand() * 3;
      return;
    }
    const ux = dx / dist;
    const uy = dy / dist;
    p.facing = Math.atan2(uy, ux);
    if (this.blockedBy({ x: p.x + ux * (PEDESTRIAN_RADIUS + 4), y: p.y + uy * (PEDESTRIAN_RADIUS + 4) }, player)) {
      p.blocked += dt;
      if (p.blocked >= TURN_AFTER) {
        p.target = null;
        p.blocked = 0;
      }
      return;
    }
    p.blocked = 0;
    const step = Math.min(dist, p.speed * 0.8 * dt);
    p.x += ux * step;
    p.y += uy * step;
  }
}

function distToSegment(p: Vec2, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)) : 0;
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

function pick<T>(rng: RandomSource, items: readonly T[], weight: (t: T) => number): T | undefined {
  const ws = items.map(weight);
  const total = ws.reduce((a, b) => a + b, 0);
  if (!(total > 0)) return items[0];
  let r = (rng.int(0, 999_999) / 1_000_000) * total;
  for (let i = 0; i < items.length; i++) {
    r -= ws[i]!;
    if (r < 0) return items[i];
  }
  return items[items.length - 1];
}
