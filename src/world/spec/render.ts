import { COLORS } from '../../config';
import { sortByLayer, type RenderItem, type RenderModel } from '../renderModel';
import type { DerivedGeometry } from './derive';
import { ROAD_CLASS_DRIVABLE, type AreaKind, type TerrainKind, type WorldSpecV2 } from './types';

/** Platzhalterfarben (keine endgültige Gestaltung; Runde F). Farbe unterscheidet nie allein: Formen bleiben erkennbar. */
const AREA_TINT: Record<AreaKind, number> = {
  altstadt: 0xd9a35b,
  schul_wohnviertel: 0x6fa8d6,
  gewerbegebiet: 0x9a9a9a,
  freizeit_sport: 0x58b36b,
  gruener_ortsrand: 0x3f7f3f,
};
const TERRAIN_FILL: Record<TerrainKind, number> = {
  gras: COLORS.grass,
  wald: 0x3d6b33,
  wasser: COLORS.water,
  bahn: 0x5b5e63,
  acker: 0xa88f5a,
  huegel: 0x8fae6f,
};
const PLAZA_FILL = 0xc9bfa5;
const POST_FILL = 0x4a4f55;
const PROVISIONAL_ROOF = 0x9aa3ab;

/** Leitet das Darstellungsmodell deterministisch aus Spec und abgeleiteter Geometrie ab. */
export function deriveRenderModel(spec: WorldSpecV2, g: DerivedGeometry): RenderModel {
  const items: RenderItem[] = [];
  const rectItem = (layer: RenderItem['layer'], r: { x: number; y: number; w: number; h: number }, fill: number, extra: Partial<RenderItem> = {}): void => {
    items.push({ layer, bounds: { x: r.x, y: r.y, w: r.w, h: r.h }, kind: 'rect', fill, ...extra });
  };

  rectItem('ground', { x: 0, y: 0, w: spec.width, h: spec.height }, COLORS.grass);
  for (const a of spec.areas ?? []) for (const r of a.rects) rectItem('ground', r, AREA_TINT[a.kind], { alpha: 0.18 });
  for (const t of spec.terrain ?? []) {
    if (t.kind === 'gras') continue; // Grundfläche
    rectItem('terrain', t.rect, TERRAIN_FILL[t.kind], t.kind === 'wasser' ? { stroke: { color: 0xffffff, width: 2 } } : {});
  }
  for (const s of g.sidewalks) rectItem('sidewalk', s, COLORS.sidewalk);
  for (const r of g.roads) {
    rectItem('road', r.rect, ROAD_CLASS_DRIVABLE[r.spec.roadClass] ? COLORS.road : COLORS.sidewalk);
    if (ROAD_CLASS_DRIVABLE[r.spec.roadClass] && r.spec.roadClass !== 'feldweg') {
      items.push({
        layer: 'marking',
        bounds: { ...r.rect },
        kind: 'dashes',
        fill: COLORS.roadMarking,
        dashes: { horizontal: r.spec.axis === 'h', dash: 24, gap: 24, thickness: 4 },
      });
    }
  }
  for (const p of spec.plazas ?? []) rectItem('plaza', p.rect, PLAZA_FILL);
  for (const b of spec.buildings ?? []) {
    rectItem('building', { x: b.rect.x - 3, y: b.rect.y - 3, w: b.rect.w + 6, h: b.rect.h + 6 }, COLORS.wall);
    rectItem('building', b.rect, b.provisional ? PROVISIONAL_ROOF : COLORS.roof);
    const dark = b.provisional ? 0x6b747c : COLORS.roofDark;
    if (b.rect.w >= b.rect.h) rectItem('building', { x: b.rect.x + 4, y: b.rect.y + b.rect.h / 2 - 2, w: b.rect.w - 8, h: 4 }, dark);
    else rectItem('building', { x: b.rect.x + b.rect.w / 2 - 2, y: b.rect.y + 4, w: 4, h: b.rect.h - 8 }, dark);
  }
  for (const p of spec.props ?? []) {
    if (p.kind === 'tree') {
      const cx = p.rect.x + p.rect.w / 2;
      const cy = p.rect.y + p.rect.h / 2;
      items.push({ layer: 'prop', bounds: { ...p.rect }, kind: 'circle', fill: COLORS.tree, stroke: { color: COLORS.hedge, width: 2 } });
      rectItem('prop', { x: cx - 3, y: cy - 3, w: 6, h: 6 }, COLORS.trunk);
    } else if (p.kind === 'water') rectItem('prop', p.rect, COLORS.water, { stroke: { color: 0xffffff, width: 2 } });
    else rectItem('prop', p.rect, COLORS.trunk);
  }
  for (const b of g.barriers) for (const post of b.posts) rectItem('post', post, POST_FILL, { stroke: { color: 0xffffff, width: 1 } });

  return { width: spec.width, height: spec.height, borderThickness: spec.borderThickness, borderColor: COLORS.hedge, items: sortByLayer(items) };
}
