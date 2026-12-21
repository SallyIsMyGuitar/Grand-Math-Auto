import { COLORS } from '../../config';
import { sortByLayer, type RenderItem, type RenderModel, type RenderPattern } from '../renderModel';
import { buildingDetailItems, buildingItems, decorationItems, placeItems, poolLaneItems, poolRimItems, platzMotivItems, sportMarkings } from './buildingPaint';
import { DEFAULT_SIDEWALK_WIDTH, type DerivedGeometry } from './derive';
import { ROAD_CLASS_DRIVABLE, type AreaKind, type PlazaSurface, type RoadClass, type Stadtstil, type TerrainKind, type WorldSpecV2 } from './types';

/** Flächenfüllung mit optionalem Muster. */
interface Fill {
  base: number;
  pattern?: RenderPattern;
}

/** Selbst erstellte Platzhalter-Palette (keine endgültige Gestaltung; Runde F). Formen bleiben auch ohne Farbe erkennbar. */
const AREA_TINT: Record<AreaKind, number> = {
  altstadt: 0xd9a35b,
  schul_wohnviertel: 0x6fa8d6,
  gewerbegebiet: 0x9a9a9a,
  freizeit_sport: 0x58b36b,
  gruener_ortsrand: 0x3f7f3f,
};
const TERRAIN: Record<TerrainKind, Fill> = {
  gras: { base: COLORS.grass, pattern: { kind: 'gras', color: 0x86a96d } },
  wald: { base: 0x335a2b, pattern: { kind: 'wald', color: 0x497b3b } },
  wasser: { base: 0x4f8fbe, pattern: { kind: 'wasser', color: 0x9ccbe6 } },
  bahn: { base: 0x7a766f, pattern: { kind: 'kies', color: 0x908b82 } },
  acker: { base: 0x9c8353, pattern: { kind: 'acker', color: 0x86703f } },
  huegel: { base: 0x8aa862, pattern: { kind: 'gras', color: 0x7a9855 } },
  asphalt: { base: 0x6f757b, pattern: { kind: 'asphalt', color: 0x62686e } },
  pflaster: { base: 0xbfb08c, pattern: { kind: 'pflaster', color: 0xa5966f } },
  kies: { base: 0xc9b98c, pattern: { kind: 'kies', color: 0xb3a276 } },
  schotter: { base: 0x8a8780, pattern: { kind: 'kies', color: 0x76736c } },
  sportrasen: { base: 0x5da04a, pattern: { kind: 'sport', color: 0x6cae56, dir: 'v' } },
  park: { base: 0x6aa857, pattern: { kind: 'gras', color: 0x7cb866 } },
  hof: { base: 0xbfae85, pattern: { kind: 'kies', color: 0xa9986f } },
  garten: { base: 0x7fae5f, pattern: { kind: 'gras', color: 0x6c9b4f } },
  liegewiese: { base: 0x8bbd62, pattern: { kind: 'gras', color: 0x9ccd72 } },
  baustelle: { base: 0xa99a7d, pattern: { kind: 'kies', color: 0x93856a } },
};
const ROAD_FILL: Record<RoadClass, Fill> = {
  haupt: { base: 0x6f757b, pattern: { kind: 'asphalt', color: 0x62686e } },
  quartier: { base: 0x757b81, pattern: { kind: 'asphalt', color: 0x686e74 } },
  gewerbe: { base: 0x6a7076, pattern: { kind: 'asphalt', color: 0x5d6368 } },
  altstadt: { base: 0xb2a283, pattern: { kind: 'pflaster', color: 0x978768 } },
  fussgaenger: { base: 0xcbbd9b, pattern: { kind: 'pflaster', color: 0xb1a37f } },
  feldweg: { base: 0xb69f74, pattern: { kind: 'kies', color: 0xa28b61 } },
};
const SIDEWALK: Fill = { base: 0xc4bfb2, pattern: { kind: 'pflaster', color: 0xaaa699 } };
const PLAZA: Record<PlazaSurface, Fill> = {
  pflaster: { base: 0xd2c29f, pattern: { kind: 'pflaster', color: 0xb8a883 } },
  hof: { base: 0xbfae85, pattern: { kind: 'kies', color: 0xa9986f } },
  park: TERRAIN.park,
  sport: TERRAIN.sportrasen,
  bad: { base: 0xcfd8d4, pattern: { kind: 'pflaster', color: 0xb4c0bb } },
  wiese: TERRAIN.liegewiese,
};
/** Eigene Boden-, Straßen- und Platzfarben je Stadtstil (Palette v2); fehlende Einträge wie in Zahlenheim. */
interface StilFarben {
  terrain?: Partial<Record<TerrainKind, Fill>>;
  road?: Partial<Record<RoadClass, Fill>>;
  plaza?: Partial<Record<PlazaSurface, Fill>>;
  sidewalk?: Fill;
  zaun?: number;
}
const STIL: Record<Stadtstil, StilFarben> = {
  // Helle Planstadt: Kalksteinplatten, fast weiße Plätze, trockene Hänge
  achsenburg: {
    terrain: { huegel: { base: 0xbccb3a, pattern: { kind: 'gras', color: 0x78a030 } } },
    road: {
      altstadt: { base: 0xc9c1ba, pattern: { kind: 'pflaster', color: 0xa69e99 } },
      fussgaenger: { base: 0xf0e1c7, pattern: { kind: 'pflaster', color: 0xc9c1ba } },
    },
    plaza: { pflaster: { base: 0xfbf3de, pattern: { kind: 'pflaster', color: 0xc9c1ba } } },
    sidewalk: { base: 0xf0e1c7, pattern: { kind: 'pflaster', color: 0xc9c1ba } },
    zaun: 0x3a4250,
  },
  // Waldstadt: sattes Grün, Holzpflaster und dunkler Naturstein
  wurzelburg: {
    terrain: {
      gras: { base: 0x4f8a2a, pattern: { kind: 'gras', color: 0x2a5a28 } },
      park: { base: 0x4f8a2a, pattern: { kind: 'gras', color: 0x2a5a28 } },
      pflaster: { base: 0xae9888, pattern: { kind: 'pflaster', color: 0x8f7d75 } },
    },
    road: {
      altstadt: { base: 0x8f7d75, pattern: { kind: 'pflaster', color: 0x6e6461 } },
      fussgaenger: { base: 0xa87c4e, pattern: { kind: 'pflaster', color: 0x7a5434 } },
      feldweg: { base: 0xa87c4e, pattern: { kind: 'kies', color: 0x7a5434 } },
    },
    plaza: { pflaster: { base: 0xae9888, pattern: { kind: 'pflaster', color: 0x8f7d75 } } },
    sidewalk: { base: 0xc8af9c, pattern: { kind: 'pflaster', color: 0xae9888 } },
    zaun: 0x4e3524,
  },
};
const POST_FILL = 0x4a4f55;
const FENCE = 0x7a5a3a;

const inside = (r: { x: number; y: number; w: number; h: number }, o: { x: number; y: number; w: number; h: number }): boolean =>
  r.x >= o.x && r.y >= o.y && r.x + r.w <= o.x + o.w && r.y + r.h <= o.y + o.h;

/** Wasserflächen (Becken), die vollständig in `plaza` liegen. */
const poolsOf = (spec: WorldSpecV2, plaza: { x: number; y: number; w: number; h: number }): { x: number; y: number; w: number; h: number }[] =>
  (spec.props ?? []).filter((p) => p.kind === 'water' && inside(p.rect, plaza)).map((p) => p.rect);

type R = { x: number; y: number; w: number; h: number };
const ueberlappt = (a: R, b: R): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/**
 * OV-1: Abschnitte der Mittellinie einer Straße ohne die Kreuzungsflächen mit anderen befahrbaren Straßen. Je Kreuzung
 * bleibt beidseitig der Abstand `frei` markierungsfrei; Reststücke unter einer Strichlänge entfallen.
 */
export function mittellinienAbschnitte(rect: R, horizontal: boolean, andere: readonly R[], frei: number): R[] {
  const a0 = horizontal ? rect.x : rect.y;
  const a1 = horizontal ? rect.x + rect.w : rect.y + rect.h;
  const sperren = andere
    .filter((o) => ueberlappt(rect, o))
    .map((o) => (horizontal ? [o.x - frei, o.x + o.w + frei] : [o.y - frei, o.y + o.h + frei]) as [number, number])
    .sort((p, q) => p[0] - q[0]);
  const out: R[] = [];
  let start = a0;
  const push = (s: number, e: number): void => {
    if (e - s < 24) return;
    out.push(horizontal ? { x: s, y: rect.y, w: e - s, h: rect.h } : { x: rect.x, y: s, w: rect.w, h: e - s });
  };
  for (const [s, e] of sperren) {
    if (s > start) push(start, Math.min(s, a1));
    start = Math.max(start, e);
  }
  if (start < a1) push(start, a1);
  return out;
}

/**
 * OV-1: Ergänzende Gehwegflächen (reine Darstellung). Endet eine Straße mit Gehwegen in einer quer verlaufenden
 * befahrbaren Straße, laufen ihre Gehwege bis zur gegenüberliegenden Gehwegkante weiter; das schließt die Lücken an
 * Außenecken von Knicken und Einmündungen (die Fahrbahnen liegen darüber). Endet sie frei (Sackgasse), umschließt ein
 * Gehwegstreifen das Ende.
 */
export function gehwegErgaenzungen(roads: DerivedGeometry['roads'], sw: number): R[] {
  const out: R[] = [];
  for (const r of roads) {
    if (r.spec.sidewalks === 'none' || ROAD_CLASS_DRIVABLE[r.spec.roadClass] === false) continue;
    const h = r.spec.axis === 'h';
    const q = r.rect;
    for (const ende of [0, 1] as const) {
      const pos = h ? (ende ? q.x + q.w : q.x) : ende ? q.y + q.h : q.y;
      const mitte = h ? q.y + q.h / 2 : q.x + q.w / 2;
      const quer = roads.find(
        (o) =>
          o !== r &&
          o.spec.axis !== r.spec.axis &&
          ROAD_CLASS_DRIVABLE[o.spec.roadClass] &&
          (h ? o.rect.x <= pos && pos <= o.rect.x + o.rect.w && o.rect.y <= mitte && mitte <= o.rect.y + o.rect.h
             : o.rect.y <= pos && pos <= o.rect.y + o.rect.h && o.rect.x <= mitte && mitte <= o.rect.x + o.rect.w),
      );
      if (quer) {
        const qs = quer.spec.sidewalks === 'none' ? 0 : sw;
        const a0 = h ? (ende ? pos : quer.rect.x - qs) : ende ? pos : quer.rect.y - qs;
        const a1 = h ? (ende ? quer.rect.x + quer.rect.w + qs : pos) : ende ? quer.rect.y + quer.rect.h + qs : pos;
        if (a1 <= a0) continue;
        if (h) out.push({ x: a0, y: q.y - sw, w: a1 - a0, h: sw }, { x: a0, y: q.y + q.h, w: a1 - a0, h: sw });
        else out.push({ x: q.x - sw, y: a0, w: sw, h: a1 - a0 }, { x: q.x + q.w, y: a0, w: sw, h: a1 - a0 });
      } else if (!roads.some((o) => o !== r && ueberlappt(h ? { x: pos - 1, y: q.y, w: 2, h: q.h } : { x: q.x, y: pos - 1, w: q.w, h: 2 }, o.rect))) {
        if (h) out.push({ x: ende ? pos : pos - sw, y: q.y - sw, w: sw, h: q.h + 2 * sw });
        else out.push({ x: q.x - sw, y: ende ? pos : pos - sw, w: q.w + 2 * sw, h: sw });
      }
    }
  }
  return out;
}

/** Leitet das Darstellungsmodell deterministisch aus Spec und abgeleiteter Geometrie ab. */
export function deriveRenderModel(spec: WorldSpecV2, g: DerivedGeometry): RenderModel {
  const stil: StilFarben = spec.stadtstil ? STIL[spec.stadtstil] : {};
  const boden = { ...TERRAIN, ...stil.terrain };
  const fahrbahn = { ...ROAD_FILL, ...stil.road };
  const platz = { ...PLAZA, ...stil.plaza };
  const gehweg = stil.sidewalk ?? SIDEWALK;
  const items: RenderItem[] = [];
  const rectItem = (layer: RenderItem['layer'], r: { x: number; y: number; w: number; h: number }, fill: number | Fill, extra: Partial<RenderItem> = {}): void => {
    const f: Fill = typeof fill === 'number' ? { base: fill } : fill;
    items.push({ layer, bounds: { x: r.x, y: r.y, w: r.w, h: r.h }, kind: 'rect', fill: f.base, ...(f.pattern ? { pattern: f.pattern } : {}), ...extra });
  };

  rectItem('ground', { x: 0, y: 0, w: spec.width, h: spec.height }, boden.gras);
  for (const a of spec.areas ?? []) for (const r of a.rects) rectItem('ground', r, AREA_TINT[a.kind], { alpha: 0.1 });
  for (const t of spec.terrain ?? []) {
    if (t.kind === 'gras') continue; // Grundfläche
    rectItem('terrain', t.rect, boden[t.kind], t.kind === 'wasser' ? { stroke: { color: 0xcfe6f2, width: 3 } } : {});
    if (t.kind === 'bahn') {
      // Gleise in Längsrichtung: Schwellen und zwei Schienen.
      const vertical = t.rect.h >= t.rect.w;
      for (const frac of [1 / 3, 2 / 3]) {
        const c = (vertical ? t.rect.x : t.rect.y) + Math.round((vertical ? t.rect.w : t.rect.h) * frac);
        const sleeper = vertical ? { x: c - 12, y: t.rect.y, w: 24, h: t.rect.h } : { x: t.rect.x, y: c - 12, w: t.rect.w, h: 24 };
        rectItem('terrain', sleeper, { base: 0x5b4a38, pattern: { kind: 'schwellen', color: 0x4a3b2c, dir: vertical ? 'v' : 'h' } });
        for (const off of [-8, 6]) {
          const rail = vertical ? { x: c + off, y: t.rect.y, w: 2, h: t.rect.h } : { x: t.rect.x, y: c + off, w: t.rect.w, h: 2 };
          rectItem('terrain', rail, 0x2d3136);
        }
      }
    }
  }
  for (const s of g.sidewalks) rectItem('sidewalk', s, gehweg);
  // OV-1: Kreuzungsflächen vollständig asphaltieren (an Knicken endeten beide Fahrbahnen in der Straßenmitte; die
  // Außenecke blieb als Loch stehen).
  for (const r of g.roads) {
    if (r.spec.axis !== 'h' || !ROAD_CLASS_DRIVABLE[r.spec.roadClass]) continue;
    for (const v of g.roads) {
      if (v.spec.axis !== 'v' || !ROAD_CLASS_DRIVABLE[v.spec.roadClass] || !ueberlappt(r.rect, v.rect)) continue;
      rectItem('road', { x: v.rect.x, y: r.rect.y, w: v.rect.w, h: r.rect.h }, fahrbahn[r.spec.roadClass]);
    }
  }
  for (const r of g.roads) {
    rectItem('road', r.rect, fahrbahn[r.spec.roadClass]);
    const cls = r.spec.roadClass;
    if (ROAD_CLASS_DRIVABLE[cls] && (cls === 'haupt' || cls === 'quartier' || cls === 'gewerbe')) {
      const horizontal = r.spec.axis === 'h';
      // OV-1: Mittellinie endet vor Einmündungen und Kreuzungen (Abstand = Gehwegbreite), statt durch sie hindurchzulaufen.
      for (const seg of mittellinienAbschnitte(r.rect, horizontal, g.roads.filter((o) => o !== r && ROAD_CLASS_DRIVABLE[o.spec.roadClass]).map((o) => o.rect), spec.sidewalkWidth ?? DEFAULT_SIDEWALK_WIDTH)) {
        items.push({
          layer: 'marking',
          bounds: seg,
          kind: 'dashes',
          fill: COLORS.roadMarking,
          dashes: { horizontal, dash: 24, gap: 24, thickness: cls === 'haupt' ? 4 : 3 },
        });
      }
    }
  }
  // OV-1: Gehweglücken an Knicken, Einmündungen und Sackgassen schließen (reine Darstellung, Kollision unverändert).
  for (const f of gehwegErgaenzungen(g.roads, spec.sidewalkWidth ?? DEFAULT_SIDEWALK_WIDTH)) rectItem('sidewalk', f, gehweg);
  for (const p of spec.plazas ?? []) rectItem('plaza', p.rect, platz[p.surface ?? 'pflaster']);
  for (const p of spec.parking ?? []) {
    const horizontal = Math.abs(Math.cos(p.heading)) >= Math.abs(Math.sin(p.heading));
    const w = horizontal ? 52 : 30;
    const h = horizontal ? 30 : 52;
    rectItem('marking', { x: p.x - w / 2, y: p.y - h / 2, w, h }, COLORS.roadMarking, { noFill: true, alpha: 0.85, stroke: { color: COLORS.roadMarking, width: 2 } });
  }
  for (const b of spec.buildings ?? []) items.push(...buildingItems(b));
  for (const b of spec.buildings ?? []) items.push(...buildingDetailItems(b));
  for (const p of spec.plazas ?? []) {
    if (p.motiv) items.push(...platzMotivItems(p.motiv, p.rect));
    if (p.surface === 'sport') items.push(...sportMarkings(p));
    // Becken: Rand unter dem Wasser (Schicht `detail`); das Wasser selbst ist das physische Objekt (Prop `water`).
    if (p.surface === 'bad') for (const pool of poolsOf(spec, p.rect)) items.push(...poolRimItems(pool));
  }
  for (const d of spec.decorations ?? []) items.push(...decorationItems(d));
  // Lehrkräfte sind dynamische Szenenobjekte (ZH-22, F3) und kein Teil des Chunk-Modells; ihre Orte bleiben in `spec.places`
  // und erscheinen im Entwickler-Planexport (`planSvg`). SP-3: Besondere Orte und Entdeckungsorte haben keine sichtbare
  // Markierung in der Welt (sie werden durch Erkunden gefunden und erscheinen dann im Abenteuerbuch); Missionsorte bleiben markiert.
  for (const p of spec.places ?? []) if (p.kind === 'missionsort') items.push(...placeItems(p));
  for (const p of spec.props ?? []) {
    if (p.kind === 'tree') {
      const cx = p.rect.x + p.rect.w / 2;
      const cy = p.rect.y + p.rect.h / 2;
      // O-2: Darstellungshinweis wie bei Ausstattungsbäumen (Pixel-Art-Renderer), Elemente unverändert.
      const deko = (teil: number) => ({ deko: { art: 'baum', variante: Math.round(p.rect.x + p.rect.y) % 6, box: { ...p.rect }, teil } });
      items.push({ layer: 'prop', bounds: { ...p.rect }, kind: 'circle', fill: COLORS.tree, stroke: { color: COLORS.hedge, width: 2 }, ...deko(0) });
      rectItem('prop', { x: cx - 3, y: cy - 3, w: 6, h: 6 }, COLORS.trunk, deko(1));
    } else if (p.kind === 'water') {
      rectItem('prop', p.rect, TERRAIN.wasser, { stroke: { color: 0xcfe6f2, width: 2 } });
      // Schwimmbahnen nur in Becken eines Bads (nach dem Wasser eingefügt, damit sie darüber liegen).
      if ((spec.plazas ?? []).some((pl) => pl.surface === 'bad' && inside(p.rect, pl.rect))) items.push(...poolLaneItems(p.rect));
    } else rectItem('prop', p.rect, stil.zaun ?? FENCE);
  }
  for (const b of g.barriers) for (const post of b.posts) rectItem('post', post, POST_FILL, { stroke: { color: 0xffffff, width: 1 } });

  return { width: spec.width, height: spec.height, borderThickness: spec.borderThickness, borderColor: COLORS.hedge, items: sortByLayer(items) };
}
