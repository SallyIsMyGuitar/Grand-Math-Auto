import type { WorldMap } from '../worldMap';
import { sortByLayer, type RenderItem } from '../renderModel';
import { placeItems } from '../spec/buildingPaint';
import type { Colliders } from '../collision';
import type { Rect } from '../types';

const hex = (n: number): string => `#${(n & 0xffffff).toString(16).padStart(6, '0')}`;
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export interface PlanOptions {
  /** Zeichenbereich in Weltpixeln (Standard: ganze Karte). */
  view?: { x: number; y: number; w: number; h: number };
  /** Pixel pro Weltpixel. */
  scale?: number;
  labels?: boolean;
  /** Raster- und Collider-Überlagerung. */
  colliders?: boolean;
  /** Orte der Lehrkräfte einzeichnen (Standard: ja). Im Spiel sind sie keine Chunk-Markierungen mehr (ZH-22), der Plan zeigt sie weiter. */
  teacherPlaces?: boolean;
}

function itemSvg(it: RenderItem): string {
  const b = it.bounds;
  const op = it.alpha !== undefined && it.alpha < 1 ? ` fill-opacity="${it.alpha}"` : '';
  const stroke = it.stroke ? ` stroke="${hex(it.stroke.color)}" stroke-width="${it.stroke.width}"` : '';
  if (it.kind === 'rect') {
    const fill = it.noFill ? 'none' : hex(it.fill);
    return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${fill}"${op}${stroke}/>`;
  }
  if (it.kind === 'circle') return `<circle cx="${b.x + b.w / 2}" cy="${b.y + b.h / 2}" r="${b.w / 2}" fill="${it.noFill ? 'none' : hex(it.fill)}"${op}${stroke}/>`;
  if (it.kind === 'poly' && it.points) {
    const pts = it.points.map((p) => `${p.x},${p.y}`).join(' ');
    return `<polygon points="${pts}" fill="${it.noFill ? 'none' : hex(it.fill)}"${stroke}/>`;
  }
  if (it.kind === 'label' && it.text) {
    const size = it.textSize ?? 11;
    const plate = it.plate ? `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${hex(it.plate.color)}" fill-opacity="${it.plate.alpha}"/>` : '';
    return `${plate}<text x="${b.x + b.w / 2}" y="${b.y + b.h / 2}" font-size="${size}" fill="${hex(it.fill)}" text-anchor="middle" dominant-baseline="middle">${esc(it.text)}</text>`;
  }
  const d = it.dashes!;
  if (d.horizontal) return `<line x1="${b.x}" y1="${b.y + b.h / 2}" x2="${b.x + b.w}" y2="${b.y + b.h / 2}" stroke="${hex(it.fill)}" stroke-width="${d.thickness}" stroke-dasharray="${d.dash} ${d.gap}"/>`;
  return `<line x1="${b.x + b.w / 2}" y1="${b.y}" x2="${b.x + b.w / 2}" y2="${b.y + b.h}" stroke="${hex(it.fill)}" stroke-width="${d.thickness}" stroke-dasharray="${d.dash} ${d.gap}"/>`;
}

/** Übersichtsplan als SVG, ausschließlich aus den kompilierten Kartendaten abgeleitet (Review-Hilfe, nicht Spielinhalt). */
function vehicleRects(c: Colliders): readonly Rect[] {
  return 'rects' in c ? c.rects : c;
}

export function planSvg(map: WorldMap, options: PlanOptions = {}): string {
  const model = map.renderModel;
  if (!model) throw new Error('Karte ohne Darstellungsmodell');
  const v = options.view ?? { x: 0, y: 0, w: model.width, h: model.height };
  const scale = options.scale ?? 0.25;
  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(v.w * scale)}" height="${Math.round(v.h * scale)}" viewBox="${v.x} ${v.y} ${v.w} ${v.h}" font-family="sans-serif">`);
  parts.push(`<rect x="${v.x}" y="${v.y}" width="${v.w}" height="${v.h}" fill="${hex(model.borderColor)}"/>`);
  const extra = map.spec && options.teacherPlaces !== false ? (map.spec.places ?? []).filter((p) => p.kind === 'lehrkraft').flatMap(placeItems) : [];
  for (const it of extra.length ? sortByLayer([...model.items, ...extra]) : model.items) {
    const b = it.bounds;
    if (b.x > v.x + v.w || b.x + b.w < v.x || b.y > v.y + v.h || b.y + b.h < v.y) continue;
    parts.push(itemSvg(it));
  }
  const spec = map.spec;
  if (spec && options.labels) {
    const t = (x: number, y: number, text: string, size = 22, color = '#111'): string =>
      `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" stroke="#fff" stroke-width="${size / 8}" paint-order="stroke">${esc(text)}</text>`;
    for (const l of spec.lots ?? []) if (l.name) parts.push(t(l.rect.x + l.rect.w / 2, l.rect.y + l.rect.h / 2, l.name, 18));
    for (const p of spec.plazas ?? []) if (p.name) parts.push(t(p.rect.x + p.rect.w / 2, p.rect.y + p.rect.h / 2, p.name, 20, '#003'));
    for (const r of spec.roads ?? []) if (r.name && r.roadClass !== 'fussgaenger') {
      const mid = (r.from + r.to) / 2;
      parts.push(r.axis === 'h' ? t(mid, r.at + 6, r.name, 14, '#fff') : t(r.at, mid, r.name, 14, '#fff'));
    }
  }
  if (map.spec && options.colliders) {
    for (const c of vehicleRects(map.vehicleColliders)) parts.push(`<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" fill="none" stroke="#f00" stroke-width="1"/>`);
  }
  parts.push('</svg>');
  return parts.join('');
}
