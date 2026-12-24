import type { PatternKind, RenderItem } from '../renderModel';
import type {
  BuildingSpec,
  BuildingStyle,
  DecorationSpec,
  PlaceKind,
  PlaceSpec,
  PlatzMotiv,
  PlazaSpec,
  RectSpec,
} from './types';
import { fassadeItems, fassadenHoehe } from './fassaden';

/**
 * Darstellung der Bebauung (Paket 3): Gebäude, Ausstattung, Ortsmarkierungen und Platzdetails werden allein aus den
 * semantischen Daten abgeleitet (Determinismus, keine externen Assets). Die Kollision bleibt unberührt – sie folgt
 * weiterhin ausschließlich dem Gebäudegrundriss und den Kollisionskanälen (ZH-03).
 */

interface Pt {
  x: number;
  y: number;
}

/** Farbton skalieren (Darstellungshilfe; 1 = unverändert, < 1 dunkler, > 1 heller). */
function shade(color: number, f: number): number {
  const ch = (v: number): number => Math.max(0, Math.min(255, Math.round(v * f)));
  return (ch((color >> 16) & 0xff) << 16) | (ch((color >> 8) & 0xff) << 8) | ch(color & 0xff);
}

const rectItem = (layer: RenderItem['layer'], r: RectSpec, fill: number, extra: Partial<RenderItem> = {}): RenderItem => ({
  layer,
  bounds: { x: r.x, y: r.y, w: r.w, h: r.h },
  kind: 'rect',
  fill,
  ...extra,
});

const expand = (r: RectSpec, d: number): RectSpec => ({ x: r.x - d, y: r.y - d, w: r.w + 2 * d, h: r.h + 2 * d });
const inset = (r: RectSpec, d: number): RectSpec => ({ x: r.x + d, y: r.y + d, w: Math.max(1, r.w - 2 * d), h: Math.max(1, r.h - 2 * d) });

const circleItem = (layer: RenderItem['layer'], cx: number, cy: number, radius: number, fill: number, extra: Partial<RenderItem> = {}): RenderItem => ({
  layer,
  bounds: { x: cx - radius, y: cy - radius, w: radius * 2, h: radius * 2 },
  kind: 'circle',
  fill,
  ...extra,
});

/** Geschlossener Streckenzug (Weltpixel) mit umgebender Box. */
function polyItem(layer: RenderItem['layer'], points: Pt[], fill: number, extra: Partial<RenderItem> = {}): RenderItem {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return {
    layer,
    bounds: { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y },
    kind: 'poly',
    fill,
    points,
    ...extra,
  };
}

/** Dicke Linie als Viereck (für Grat, Kehle und Ortgang in der Draufsicht). */
function lineQuad(a: Pt, b: Pt, width: number): Pt[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * (width / 2);
  const ny = (dx / len) * (width / 2);
  return [
    { x: a.x + nx, y: a.y + ny },
    { x: b.x + nx, y: b.y + ny },
    { x: b.x - nx, y: b.y - ny },
    { x: a.x - nx, y: a.y - ny },
  ];
}

const labelItem = (r: RectSpec, text: string, size: number): RenderItem => {
  const w = Math.min(r.w - 8, Math.max(28, text.length * (size * 0.62) + 10));
  const plate: RectSpec = { x: r.x + (r.w - w) / 2, y: r.y + (r.h - size - 6) / 2, w, h: size + 6 };
  return {
    layer: 'detail',
    bounds: { x: plate.x, y: plate.y, w: plate.w, h: plate.h },
    kind: 'label',
    fill: 0x1d232a,
    text,
    textSize: size,
    plate: { color: 0xf7f3e8, alpha: 0.9 },
  };
};

const PROVISIONAL: RenderItem[] = [];

/** Fallback für Grundrisse ohne semantische Daten (Fixtures, Prüfkarten): grauer provisorischer Block. */
function provisionalItems(b: BuildingSpec): RenderItem[] {
  const r = b.rect;
  const out: RenderItem[] = [
    rectItem('building', expand(r, 3), 0xe4d9c3),
    rectItem('building', r, 0x9aa3ab, { pattern: { kind: 'dach', color: 0x8a939b } }),
  ];
  if (r.w >= r.h) out.push(rectItem('building', { x: r.x + 4, y: r.y + r.h / 2 - 2, w: r.w - 8, h: 4 }, 0x6b747c));
  else out.push(rectItem('building', { x: r.x + r.w / 2 - 2, y: r.y + 4, w: 4, h: r.h - 8 }, 0x6b747c));
  return out;
}

/** Dachform mit First, Graten und Kehlen (in der Draufsicht erkennbares Unterscheidungsmerkmal). */
function roofItems(r: RectSpec, s: BuildingStyle, ridge: 'h' | 'v'): RenderItem[] {
  const out: RenderItem[] = [];
  const dark = shade(s.roofColor, 0.78);
  const light = shade(s.roofColor, 1.16);
  const out_layer: RenderItem['layer'] = 'building';
  if (s.roof === 'flach') {
    out.push(rectItem(out_layer, inset(r, 2), s.roofColor, { pattern: { kind: s.pattern ?? 'dach', color: dark } }));
    out.push(rectItem(out_layer, inset(r, 2), s.roofColor, { noFill: true, stroke: { color: shade(s.wall, 0.8), width: 3 } }));
    return out;
  }
  if (s.roof === 'zelt') {
    let cur = inset(r, 4);
    const steps = 3;
    for (let i = 0; i < steps; i++) {
      const step = Math.min(cur.w, cur.h) * 0.16;
      cur = inset(cur, step);
      out.push(rectItem(out_layer, cur, i % 2 === 0 ? light : s.roofColor, { pattern: { kind: s.pattern ?? 'ziegel', color: dark } }));
    }
    return out;
  }
  const along = ridge === 'h' ? r.w : r.h;
  const insetEnd = s.roof === 'walm' ? Math.round(along * 0.22) + 8 : 10;
  if (ridge === 'h') {
    const cy = r.y + r.h / 2;
    out.push(rectItem(out_layer, { x: r.x + insetEnd, y: cy - 2, w: Math.max(4, r.w - 2 * insetEnd), h: 4 }, dark));
    if (s.roof === 'pult') out.push(rectItem(out_layer, { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: Math.max(4, r.h / 2 - 6) }, shade(s.roofColor, 0.9), { alpha: 0.55 }));
    if (s.roof === 'walm') {
      const y0 = r.y + r.h / 2;
      for (const [x0, y1] of [[r.x + insetEnd, r.y], [r.x + r.w - insetEnd, r.y], [r.x + insetEnd, r.y + r.h], [r.x + r.w - insetEnd, r.y + r.h]] as const) {
        out.push(polyItem(out_layer, lineQuad({ x: x0, y: y0 }, { x: x0 === r.x + insetEnd ? r.x + 4 : r.x + r.w - 4, y: y1 }, 3), dark));
      }
    }
    // Ortgang (Giebelkanten) an den Schmalseiten
    out.push(rectItem(out_layer, { x: r.x + 1, y: r.y + 2, w: 4, h: r.h - 4 }, shade(s.roofColor, 0.9)));
    out.push(rectItem(out_layer, { x: r.x + r.w - 5, y: r.y + 2, w: 4, h: r.h - 4 }, shade(s.roofColor, 0.9)));
  } else {
    const cx = r.x + r.w / 2;
    out.push(rectItem(out_layer, { x: cx - 2, y: r.y + insetEnd, w: 4, h: Math.max(4, r.h - 2 * insetEnd) }, dark));
    if (s.roof === 'pult') out.push(rectItem(out_layer, { x: r.x + 4, y: r.y + 6, w: Math.max(4, r.w / 2 - 6), h: r.h - 12 }, shade(s.roofColor, 0.9), { alpha: 0.55 }));
    if (s.roof === 'walm') {
      const x0 = r.x + r.w / 2;
      for (const [y0, x1] of [[r.y + insetEnd, r.x], [r.y + r.h - insetEnd, r.x], [r.y + insetEnd, r.x + r.w], [r.y + r.h - insetEnd, r.x + r.w]] as const) {
        out.push(polyItem(out_layer, lineQuad({ x: x0, y: y0 }, { x: x1, y: y0 === r.y + insetEnd ? r.y + 4 : r.y + r.h - 4 }, 3), dark));
      }
    }
    out.push(rectItem(out_layer, { x: r.x + 2, y: r.y + 1, w: r.w - 4, h: 4 }, shade(s.roofColor, 0.9)));
    out.push(rectItem(out_layer, { x: r.x + 2, y: r.y + r.h - 5, w: r.w - 4, h: 4 }, shade(s.roofColor, 0.9)));
  }
  return out;
}

/** IM-1: Das Riesenrad sitzt etwas über der Dachmitte, damit das Schild darunter frei bleibt. */
export const RIESENRAD_HOEHER = 12;

/** TG-2: Dachfläche über der Vorderfassade (Grundriss ohne Fassadenstreifen im Süden). */
export function dachRect(g: RectSpec): RectSpec {
  return { x: g.x, y: g.y, w: g.w, h: g.h - fassadenHoehe(g) };
}

/** Alle Darstellungselemente eines Gebäudes in Schichtreihenfolge. */
/** Lage des Turms auf dem Dach (Merkmal `turm`); BE-3 setzt die wehende Fahne daran. */
export function turmRechteck(r: RectSpec): RectSpec {
  const size = Math.min(34, Math.max(24, Math.round(Math.min(r.w, r.h) * 0.28)));
  return { x: r.x + r.w - size - 8, y: r.y + 8, w: size, h: size };
}

export function buildingItems(b: BuildingSpec): RenderItem[] {
  const s = b.style;
  if (!s) return [...PROVISIONAL, ...provisionalItems(b)];
  const g = b.rect;
  const ridge: 'h' | 'v' = s.ridge ?? (g.w >= g.h ? 'h' : 'v');
  const dark = shade(s.roofColor, 0.78);
  const out: RenderItem[] = [];

  // TG-2: Schrägansicht wie bei Handheld-Rollenspielen – vorn (Süden) eine sichtbare Fassade im Grundriss, darüber das Dach.
  const r = dachRect(g);
  const fh = g.h - r.h;
  out.push(rectItem('building', expand(g, 3), s.wall, { stroke: { color: shade(s.wall, 0.72), width: 1 } }));
  out.push(...fassadeItems(g, fh, s));
  out.push(rectItem('building', r, s.roofColor, { pattern: { kind: s.pattern ?? 'ziegel', color: dark } }));
  out.push(...roofItems(r, s, ridge));
  // kräftige dunkle Dachkontur und Traufe über der Fassade
  out.push(rectItem('building', r, s.roofColor, { noFill: true, stroke: { color: 0x2e2c36, width: 2 } }));
  out.push(rectItem('building', { x: g.x - 2, y: r.y + r.h - 2, w: g.w + 4, h: 4 }, shade(s.roofColor, 0.6)));

  const features = new Set(s.features ?? []);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const chimneys = (s.storeys ?? 1) >= 2 && r.w >= 96 ? 2 : 1;

  if (features.has('schornstein')) {
    for (let i = 0; i < chimneys; i++) {
      const t = chimneys === 1 ? 0.5 : 0.3 + i * 0.4;
      const px = ridge === 'h' ? r.x + r.w * t : cx;
      const py = ridge === 'h' ? cy : r.y + r.h * t;
      out.push(rectItem('building', { x: px - 5, y: py - 5, w: 10, h: 10 }, shade(s.wall, 0.92), { stroke: { color: 0x3a3a3a, width: 1 } }));
      out.push(rectItem('building', { x: px - 2, y: py - 2, w: 4, h: 4 }, 0x2f3236));
    }
  }
  if (features.has('gaube')) {
    const n = Math.min(3, Math.max(2, Math.round((ridge === 'h' ? r.w : r.h) / 120)));
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / (n + 1);
      if (ridge === 'h') {
        out.push(rectItem('building', { x: r.x + r.w * t - 8, y: r.y + 6, w: 16, h: 9 }, shade(s.wall, 1.02), { stroke: { color: dark, width: 1 } }));
        out.push(rectItem('building', { x: r.x + r.w * t - 8, y: r.y + r.h - 15, w: 16, h: 9 }, shade(s.wall, 1.02), { stroke: { color: dark, width: 1 } }));
      } else {
        out.push(rectItem('building', { x: r.x + 6, y: r.y + r.h * t - 8, w: 9, h: 16 }, shade(s.wall, 1.02), { stroke: { color: dark, width: 1 } }));
        out.push(rectItem('building', { x: r.x + r.w - 15, y: r.y + r.h * t - 8, w: 9, h: 16 }, shade(s.wall, 1.02), { stroke: { color: dark, width: 1 } }));
      }
    }
  }
  if (features.has('lichtkuppel')) {
    const cols = Math.max(2, Math.floor(r.w / 64));
    const rows = Math.max(1, Math.floor(r.h / 56));
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = r.x + (r.w * (i + 0.5)) / cols - 7;
        const y = r.y + (r.h * (j + 0.5)) / rows - 5;
        out.push(rectItem('building', { x, y, w: 14, h: 10 }, 0xbfe2f2, { stroke: { color: 0x5b7c8d, width: 1 } }));
      }
    }
  }
  if (features.has('turm')) {
    const { x: tx, y: ty, w: size } = turmRechteck(r);
    out.push(rectItem('building', { x: tx, y: ty, w: size, h: size }, shade(s.wall, 1.05), { stroke: { color: shade(s.wall, 0.7), width: 2 } }));
    if (s.module === 'kirche') {
      // TG-2: bayerische Zwiebelhaube aus Kupfer (Grünspan) mit goldener Kugel
      out.push(circleItem('building', tx + size / 2, ty + size / 2, size * 0.46, 0x2e2c36));
      out.push(circleItem('building', tx + size / 2, ty + size / 2, size * 0.42, 0x4f8a2a));
      out.push(circleItem('building', tx + size / 2 - size * 0.1, ty + size / 2 - size * 0.1, size * 0.24, 0x78a030));
      out.push(circleItem('building', tx + size / 2, ty + size / 2, 3, 0xf8b425));
    } else {
      out.push(rectItem('building', inset({ x: tx, y: ty, w: size, h: size }, 5), s.roofColor, { pattern: { kind: 'ziegel', color: dark } }));
      out.push(rectItem('building', { x: tx + size / 2 - 1, y: ty + 6, w: 2, h: size - 12 }, dark));
    }
    if (features.has('uhr') && s.module !== 'kirche') {
      out.push(circleItem('building', tx + size / 2, ty + size / 2, size * 0.28, 0xf7f3e8, { stroke: { color: 0x2b2f34, width: 2 } }));
      out.push(rectItem('building', { x: tx + size / 2 - 1, y: ty + size / 2 - size * 0.2, w: 2, h: size * 0.2 }, 0x2b2f34));
      out.push(rectItem('building', { x: tx + size / 2 - 1, y: ty + size / 2 - 1, w: size * 0.18, h: 2 }, 0x2b2f34));
    }
    if (features.has('kreuz')) {
      out.push(rectItem('building', { x: tx + size / 2 - 1.5, y: ty - 10, w: 3, h: 22 }, 0x3a3f45));
      out.push(rectItem('building', { x: tx + size / 2 - 7, y: ty - 4, w: 14, h: 3 }, 0x3a3f45));
    }
    if (features.has('fahne')) {
      out.push(rectItem('building', { x: tx + 2, y: ty - 12, w: 2, h: 14 }, 0x6b6f74));
      out.push(rectItem('building', { x: tx + 4, y: ty - 12, w: 12, h: 8 }, 0xc8453a));
    }
  }
  if (features.has('moos')) {
    // Moospolster in ruhiger Streuung, abhängig nur vom Grundriss
    const n = Math.max(3, Math.round((r.w * r.h) / 2600));
    for (let i = 0; i < n; i++) {
      const px = r.x + 10 + ((i * 67 + g.x * 3) % Math.max(1, r.w - 20));
      const py = r.y + 9 + ((i * 41 + g.y * 5) % Math.max(1, r.h - 18));
      out.push(circleItem('building', px, py, 6, 0x4f8a2a, { alpha: 0.85 }), circleItem('building', px - 1.5, py - 1.5, 3.2, 0x78a030));
    }
  }
  if (features.has('kuppel')) {
    const rad = Math.min(r.w, r.h) * 0.3;
    out.push(circleItem('building', cx + 3, cy + 4, rad + 2, 0x16141b, { alpha: 0.3 }));
    out.push(circleItem('building', cx, cy, rad + 2, 0xfbf3de, { stroke: { color: 0x2e2c36, width: 2 } }));
    out.push(circleItem('building', cx, cy, rad - 2, 0x1f7aa8));
    out.push(circleItem('building', cx - rad * 0.18, cy - rad * 0.2, rad * 0.62, 0x3bbfd6));
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      const q = { x: Math.cos(a) * (rad - 2), y: Math.sin(a) * (rad - 2) };
      out.push(polyItem('building', lineQuad({ x: cx - q.x, y: cy - q.y }, { x: cx + q.x, y: cy + q.y }, 1.6), 0x1d4f78));
    }
    out.push(circleItem('building', cx, cy, Math.max(4, rad * 0.2), 0xf8b425, { stroke: { color: 0x2e2c36, width: 1 } }));
  }
  if (features.has('rondell')) {
    const rad = Math.min(r.w, r.h) / 2 - 6;
    const felder = 16;
    const punkt = (i: number): Pt => ({ x: cx + Math.cos((i / felder) * 2 * Math.PI) * rad, y: cy + Math.sin((i / felder) * 2 * Math.PI) * rad });
    out.push(rectItem('building', r, shade(s.roofColor, 0.45)));
    out.push(circleItem('building', cx, cy, rad + 4, 0x2e2c36));
    for (let i = 0; i < felder; i++) out.push(polyItem('building', [{ x: cx, y: cy }, punkt(i), punkt(i + 1)], i % 2 ? 0xfbf3de : s.roofColor));
    out.push(circleItem('building', cx, cy, rad * 0.22, shade(s.roofColor, 0.7), { stroke: { color: 0x2e2c36, width: 2 } }));
  }
  if (features.has('riesenrad')) {
    // Podest aus Holzbohlen mit dunkler Grube unter dem Rad; Rad, Stützen und Gondeln zeichnet die Szene (IM-1)
    out.push(rectItem('building', r, 0x7a5434, { stroke: { color: 0x2e2c36, width: 2 } }));
    for (let y = r.y + 14; y < r.y + r.h - 4; y += 14) out.push(rectItem('building', { x: r.x + 2, y, w: r.w - 4, h: 2 }, 0x4e3524));
    out.push(circleItem('building', cx, cy - RIESENRAD_HOEHER, Math.min(r.w, r.h) / 2 - 32, shade(s.roofColor, 0.38), { alpha: 0.55 }));
  }
  if (features.has('windrad')) {
    // Nur die Nabe: Der Rotor dreht sich in der Szene (IM-1)
    out.push(circleItem('building', cx, cy, 7, 0xdc3132, { stroke: { color: 0x2e2c36, width: 2 } }));
  }
  if (features.has('silo')) {
    const rad = Math.min(20, Math.min(r.w, r.h) * 0.22);
    out.push(circleItem('building', r.x + rad + 6, r.y + rad + 6, rad, 0xc9cdd2, { stroke: { color: 0x8b9095, width: 2 } }));
    out.push(circleItem('building', r.x + rad + 6, r.y + rad + 6, rad * 0.45, 0xa7adb3));
  }
  return out;
}

/** Fassadennahe Details (Schilder, Markisen, Vordächer, Tore) getrennt, damit sie über dem Dach liegen. */
export function buildingDetailItems(b: BuildingSpec): RenderItem[] {
  const s = b.style;
  if (!s) return [];
  const r = b.rect;
  const dach = dachRect(r);
  const features = new Set(s.features ?? []);
  const out: RenderItem[] = [];
  const cx = r.x + r.w / 2;
  if (features.has('markise')) {
    // TG-2: Markise hängt an der Vorderfassade über den Schaufenstern (Tür in der Mitte frei)
    const w = Math.min(r.w - 16, 120);
    const stripes = 8;
    for (let i = 0; i < stripes; i++) {
      const x = cx - w / 2 + (w / stripes) * i;
      if (s.label && Math.abs(x + w / stripes / 2 - cx) < 20) continue;
      out.push(rectItem('detail', { x, y: dach.y + dach.h + 1, w: w / stripes, h: 6 }, i % 2 === 0 ? 0xe8e2d2 : 0xb8452f));
    }
  }
  if (features.has('vordach')) {
    out.push(rectItem('detail', { x: cx - Math.min(40, r.w / 3), y: r.y + r.h, w: Math.min(80, (r.w * 2) / 3), h: 7 }, 0x8a6b4a, { stroke: { color: 0x5d472f, width: 1 } }));
  }
  // TG-2: Tore zeigt die Hallenfassade selbst.
  if (features.has('tor') && !['gewerbehalle', 'lager', 'baumarkt', 'werkstatt', 'tankstelle', 'sporthalle', 'scheune', 'stall', 'huette', 'eiskeller', 'labor'].includes(s.module)) {
    out.push(rectItem('detail', { x: cx - Math.min(28, r.w / 4), y: r.y + r.h - 10, w: Math.min(56, r.w / 2), h: 8 }, 0x8d9296, { stroke: { color: 0x5b6064, width: 1 } }));
    for (let i = 1; i < 5; i++) out.push(rectItem('detail', { x: cx - Math.min(28, r.w / 4) + (i * Math.min(56, r.w / 2)) / 5, y: r.y + r.h - 9, w: 1, h: 6 }, 0x6f7478));
  }
  if (features.has('schild') && !s.label && r.w >= 72) {
    const w = Math.min(48, r.w - 12);
    out.push(rectItem('detail', { x: cx - w / 2, y: dach.y + dach.h - 4, w, h: 7 }, 0xf7f3e8, { stroke: { color: 0x3a3f45, width: 1 } }));
  }
  if (s.label && r.w >= 96 && r.h >= 56) {
    // IM-1: Unter bewegten Teilen (Radnabe, Ausleger, Lampe) steht das Schild am unteren Dachrand statt in der Mitte.
    const verdeckt = (['riesenrad', 'kran', 'leuchtfeuer'] as const).some((f) => features.has(f));
    out.push(labelItem(verdeckt ? { ...dach, y: dach.y + dach.h - 26, h: 24 } : dach, s.label, r.w >= 200 ? 12 : 10));
  }
  return out;
}

/** Bodenmosaik eines Platzes; der Brunnen in der Platzmitte liegt darüber. */
export function platzMotivItems(motiv: PlatzMotiv, r: RectSpec): RenderItem[] {
  const out: RenderItem[] = [];
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  if (motiv === 'achsenkreuz') {
    const blau = 0x3a70c2;
    const lx = r.w / 2 - 24;
    const ly = r.h / 2 - 24;
    const schritt = 40;
    for (let d = schritt; d < Math.max(lx, ly); d += schritt) {
      for (const v of [-d, d]) {
        if (d < lx) out.push(rectItem('plaza', { x: cx + v - 0.5, y: cy - ly, w: 1, h: 2 * ly }, 0x75828f, { alpha: 0.35 }));
        if (d < ly) out.push(rectItem('plaza', { x: cx - lx, y: cy + v - 0.5, w: 2 * lx, h: 1 }, 0x75828f, { alpha: 0.35 }));
      }
    }
    out.push(rectItem('plaza', { x: cx - lx, y: cy - 3, w: 2 * lx - 8, h: 6 }, blau), rectItem('plaza', { x: cx - 3, y: cy - ly + 8, w: 6, h: 2 * ly - 8 }, blau));
    for (let d = schritt; d < Math.max(lx, ly) - 16; d += schritt) {
      for (const v of [-d, d]) {
        if (d < lx - 16) out.push(rectItem('plaza', { x: cx + v - 1.5, y: cy - 8, w: 3, h: 16 }, blau));
        if (d < ly - 16) out.push(rectItem('plaza', { x: cx - 8, y: cy + v - 1.5, w: 16, h: 3 }, blau));
      }
    }
    // Pfeilspitzen: x nach Osten, y nach Norden
    out.push(polyItem('plaza', [{ x: cx + lx + 4, y: cy }, { x: cx + lx - 14, y: cy - 10 }, { x: cx + lx - 14, y: cy + 10 }], blau));
    out.push(polyItem('plaza', [{ x: cx, y: cy - ly - 4 }, { x: cx - 10, y: cy - ly + 14 }, { x: cx + 10, y: cy - ly + 14 }], blau));
    out.push(circleItem('plaza', cx, cy, 44, 0xf0e1c7, { stroke: { color: blau, width: 4 } }));
    return out;
  }
  // Jahresringe: Holzpflaster in Ringen, davon laufen Wurzelstränge zu den Platzkanten
  const rad = Math.min(r.w, r.h) / 2 - 20;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI + 0.2;
    const ende = { x: cx + Math.cos(a) * (r.w / 2 - 14), y: cy + Math.sin(a) * (r.h / 2 - 14) };
    const knie = { x: cx + Math.cos(a + 0.14) * rad * 0.8, y: cy + Math.sin(a + 0.14) * rad * 0.8 };
    out.push(polyItem('plaza', lineQuad({ x: cx, y: cy }, knie, 12), 0x7a5434), polyItem('plaza', lineQuad(knie, ende, 7), 0x7a5434));
    out.push(circleItem('plaza', knie.x, knie.y, 6, 0x7a5434));
  }
  const toene = [0x7a5434, 0xa87c4e, 0x8d5a3b, 0xd4ae6e, 0xa87c4e, 0xd4ae6e];
  toene.forEach((ton, i) => out.push(circleItem('plaza', cx, cy, rad * 0.66 * (1 - i * 0.14), ton, { stroke: { color: 0x4e3524, width: 1.5 } })));
  return out;
}

/**
 * Spielfeldmarkierungen (Außenlinie, Mittellinie, Mittelkreis, Strafräume, Tore) für Sportplätze. Die Linien liegen in
 * der Schicht `plaza` und werden **nach** der Rasenfläche des Platzes eingefügt; in der Schicht `marking` (unter den
 * Plätzen) wären sie vom Rasen überdeckt und unsichtbar (ZH-R04). Kleine Felder (Trainingsfeld) erhalten eine
 * vereinfachte Markierung ohne Strafräume.
 */
export function sportMarkings(plaza: PlazaSpec): RenderItem[] {
  const r = plaza.rect;
  const out: RenderItem[] = [];
  const line = 0xeef3ee;
  const w = 3;
  if (r.w < 240 || r.h < 96) return out;
  out.push(rectItem('plaza', inset(r, 14), line, { noFill: true, stroke: { color: line, width: w } }));
  const long = r.w >= r.h;
  if (long) {
    const cx = r.x + r.w / 2;
    out.push(rectItem('plaza', { x: cx - w / 2, y: r.y + 14, w, h: r.h - 28 }, line));
    out.push(circleItem('plaza', cx, r.y + r.h / 2, Math.min(44, r.h * 0.18), line, { noFill: true, stroke: { color: line, width: w } }));
    out.push(circleItem('plaza', cx, r.y + r.h / 2, 3, line));
    if (r.h >= 200) {
      for (const side of [-1, 1] as const) {
        const x0 = side < 0 ? r.x + 14 : r.x + r.w - 14 - 92;
        out.push(rectItem('plaza', { x: x0, y: r.y + r.h / 2 - 96, w: 92, h: 192 }, line, { noFill: true, stroke: { color: line, width: w } }));
        out.push(rectItem('plaza', { x: side < 0 ? x0 : x0 + 92, y: r.y + r.h / 2 - 56, w: w, h: 112 }, line));
      }
    }
  } else {
    const cy = r.y + r.h / 2;
    out.push(rectItem('plaza', { x: r.x + 14, y: cy - w / 2, w: r.w - 28, h: w }, line));
    out.push(circleItem('plaza', r.x + r.w / 2, cy, Math.min(36, r.w * 0.12), line, { noFill: true, stroke: { color: line, width: w } }));
  }
  return out;
}

/** Beckenrand (Umrandung) einer Wasserfläche im Bad; liegt unter dem Wasser (Schicht `detail`). */
export function poolRimItems(pool: RectSpec): RenderItem[] {
  return [rectItem('detail', expand(pool, 8), 0xe8e4d8, { stroke: { color: 0xb8b2a2, width: 2 } })];
}

/** Schwimmbahnen über dem Wasser (Schicht `prop`, nach dem Becken eingefügt). */
export function poolLaneItems(pool: RectSpec): RenderItem[] {
  const out: RenderItem[] = [];
  const lanes = Math.max(2, Math.floor(pool.h / 40));
  for (let i = 1; i < lanes; i++) out.push(rectItem('prop', { x: pool.x, y: pool.y + (pool.h * i) / lanes, w: pool.w, h: 1 }, 0xcfe6f2));
  return out;
}

/** Ein Ausstattungsobjekt in der Darstellung. */
export function decorationItems(d: DecorationSpec): RenderItem[] {
  const r = d.rect;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const v = d.variant ?? 0;
  const out: RenderItem[] = [];
  switch (d.kind) {
    case 'baum': {
      const crown = [0x4a7a3a, 0x3f6f36, 0x568a42, 0x477536, 0x3b6b30, 0x5a8f4a][v % 6] ?? 0x4a7a3a;
      const rad = Math.min(r.w, r.h) / 2;
      out.push(circleItem('prop', cx + 3, cy + 3, rad, 0x1f3a1c, { alpha: 0.22 }));
      out.push(circleItem('prop', cx, cy, rad, crown, { stroke: { color: shade(crown, 0.7), width: 2 } }));
      out.push(circleItem('prop', cx - rad * 0.3, cy - rad * 0.3, rad * 0.42, shade(crown, 1.25), { alpha: 0.55 }));
      out.push(rectItem('prop', { x: cx - 3, y: cy - 3, w: 6, h: 6 }, 0x6b4a2f));
      break;
    }
    case 'strauch': {
      const rad = Math.min(r.w, r.h) / 2;
      out.push(circleItem('prop', cx, cy, rad, 0x6c9b4f, { stroke: { color: 0x4f7040, width: 2 } }));
      out.push(circleItem('prop', cx - rad * 0.25, cy - rad * 0.25, rad * 0.45, 0x86b566, { alpha: 0.6 }));
      break;
    }
    case 'laterne': {
      out.push(circleItem('prop', cx, cy, Math.max(r.w, r.h) * 1.5, 0xffe9a8, { alpha: 0.12 }));
      out.push(rectItem('prop', { x: cx - 2, y: cy - 2, w: 4, h: 4 }, 0x3c4247));
      out.push(circleItem('prop', cx, cy, 6, 0xf2e2a8, { stroke: { color: 0x3c4247, width: 2 } }));
      break;
    }
    case 'bank': {
      const horizontal = r.w >= r.h;
      const seat = horizontal ? { x: cx - 22, y: cy - 6, w: 44, h: 12 } : { x: cx - 6, y: cy - 22, w: 12, h: 44 };
      out.push(rectItem('prop', seat, 0x8a6134, { stroke: { color: 0x5d472f, width: 1 } }));
      if (horizontal) {
        out.push(rectItem('prop', { x: seat.x + 2, y: seat.y - 4, w: seat.w - 4, h: 4 }, 0x6f4d29));
        out.push(rectItem('prop', { x: seat.x + 3, y: seat.y + seat.h, w: 6, h: 2 }, 0x4b4f53));
        out.push(rectItem('prop', { x: seat.x + seat.w - 9, y: seat.y + seat.h, w: 6, h: 2 }, 0x4b4f53));
      }
      break;
    }
    case 'marktstand': {
      out.push(rectItem('prop', { x: r.x + 3, y: r.y + 3, w: r.w - 6, h: r.h - 6 }, 0x9c7a4f, { stroke: { color: 0x6b4f2f, width: 2 } }));
      const stripes = 5;
      for (let i = 0; i < stripes; i++) {
        out.push(rectItem('prop', { x: r.x + 1 + ((r.w - 2) / stripes) * i, y: r.y + 1, w: (r.w - 2) / stripes, h: 10 }, i % 2 === 0 ? 0xe8e2d2 : (v % 2 === 0 ? 0xb8452f : 0x2f6b45)));
        out.push(rectItem('prop', { x: r.x + 1 + ((r.w - 2) / stripes) * i, y: r.y + r.h - 11, w: (r.w - 2) / stripes, h: 10 }, i % 2 === 0 ? 0xe8e2d2 : (v % 2 === 0 ? 0xb8452f : 0x2f6b45)));
      }
      for (const px of [r.x + 3, r.x + r.w - 6]) for (const py of [r.y + 3, r.y + r.h - 6]) out.push(rectItem('prop', { x: px, y: py, w: 3, h: 3 }, 0x4b3a24));
      break;
    }
    case 'brunnen': {
      const rad = Math.min(r.w, r.h) / 2;
      out.push(circleItem('prop', cx, cy, rad, 0x9aa0a6, { stroke: { color: 0x767c82, width: 3 } }));
      out.push(circleItem('prop', cx, cy, rad * 0.74, 0x5999c5, { stroke: { color: 0xcfe6f2, width: 2 } }));
      out.push(circleItem('prop', cx, cy, rad * 0.24, 0xc9cdd2));
      break;
    }
    case 'blumenkuebel': {
      out.push(rectItem('prop', r, 0x9a6a45, { stroke: { color: 0x6f4a2f, width: 1 } }));
      out.push(circleItem('prop', cx, cy, Math.min(r.w, r.h) * 0.36, [0xd94f5c, 0xe6a13a, 0xc9739c, 0xe8d24a, 0x9b6bd6, 0xd9553f][v % 6] ?? 0xd94f5c));
      break;
    }
    case 'fahrradstaender': {
      for (let i = 0; i < Math.max(2, Math.floor(r.w / 14)); i++) {
        out.push(rectItem('prop', { x: r.x + 4 + i * 14, y: cy - 6, w: 3, h: 12 }, 0x5b6064, { stroke: { color: 0x3c4247, width: 1 } }));
      }
      break;
    }
    case 'sporttor': {
      const vertical = r.h >= r.w;
      const bar = vertical ? { x: cx - 2, y: r.y, w: 4, h: r.h } : { x: r.x, y: cy - 2, w: r.w, h: 4 };
      out.push(rectItem('prop', bar, 0xf2f2f2, { stroke: { color: 0xb9b5aa, width: 1 } }));
      if (vertical) {
        out.push(rectItem('prop', { x: cx - 8, y: r.y, w: 16, h: 4 }, 0xe8e6dc));
        out.push(rectItem('prop', { x: cx - 8, y: r.y + r.h - 4, w: 16, h: 4 }, 0xe8e6dc));
      } else {
        out.push(rectItem('prop', { x: r.x, y: cy - 8, w: 4, h: 16 }, 0xe8e6dc));
        out.push(rectItem('prop', { x: r.x + r.w - 4, y: cy - 8, w: 4, h: 16 }, 0xe8e6dc));
      }
      break;
    }
    case 'container': {
      out.push(rectItem('prop', r, [0x2f6b45, 0x8a4b2f, 0x2f4f6b, 0x6b6b2f, 0x6b2f4f, 0x4a4a4a][v % 6] ?? 0x2f6b45, { stroke: { color: 0x2b2f34, width: 1 } }));
      for (let i = 1; i < Math.floor(r.w / 10); i++) out.push(rectItem('prop', { x: r.x + i * 10, y: r.y + 2, w: 1, h: r.h - 4 }, 0x2b2f34, { alpha: 0.35 }));
      break;
    }
    case 'palette': {
      out.push(rectItem('prop', r, 0xc3a878, { stroke: { color: 0x8a7448, width: 1 } }));
      out.push(rectItem('prop', { x: r.x + 3, y: r.y + r.h * 0.3, w: r.w - 6, h: 2 }, 0x8a7448));
      out.push(rectItem('prop', { x: r.x + 3, y: r.y + r.h * 0.66, w: r.w - 6, h: 2 }, 0x8a7448));
      break;
    }
    case 'hecke': {
      out.push(rectItem('prop', r, 0x4f7040, { pattern: { kind: 'gras', color: 0x3f5c33 }, stroke: { color: 0x2f4a29, width: 1 } }));
      break;
    }
    case 'liege': {
      out.push(rectItem('prop', r, 0xe8e2d2, { stroke: { color: 0xb9b5aa, width: 1 } }));
      out.push(rectItem('prop', { x: r.x + 2, y: r.y + 2, w: r.w / 2, h: r.h - 4 }, 0x5999c5, { alpha: 0.7 }));
      break;
    }
    case 'lastkahn': {
      // Von oben: spitzer Bug im Norden, offener Laderaum mit Kies und Steuerhaus am Heck; halb voll Wasser gelaufen
      const bug = r.h * 0.2;
      out.push(polyItem('prop', [{ x: cx, y: r.y }, { x: r.x + r.w, y: r.y + bug }, { x: r.x + r.w, y: r.y + r.h }, { x: r.x, y: r.y + r.h }, { x: r.x, y: r.y + bug }], 0x6b4a34));
      out.push(polyItem('prop', [{ x: cx, y: r.y + 10 }, { x: r.x + r.w - 6, y: r.y + bug + 4 }, { x: r.x + r.w - 6, y: r.y + r.h - 6 }, { x: r.x + 6, y: r.y + r.h - 6 }, { x: r.x + 6, y: r.y + bug + 4 }], 0x9c7a4f));
      const raum = { x: r.x + 14, y: r.y + bug + 12, w: r.w - 28, h: r.h * 0.48 };
      out.push(rectItem('prop', raum, 0xc8b48a, { pattern: { kind: 'kies', color: 0xa99368 }, stroke: { color: 0x4b3524, width: 2 } }));
      out.push(rectItem('prop', { x: raum.x, y: raum.y + raum.h * 0.6, w: raum.w, h: raum.h * 0.4 }, 0x4a86b4, { alpha: 0.75 }));
      out.push(rectItem('prop', { x: cx - 20, y: r.y + r.h - 50, w: 40, h: 34 }, 0xe8e2d2, { stroke: { color: 0x3a3f45, width: 1 } }));
      out.push(rectItem('prop', { x: cx - 14, y: r.y + r.h - 46, w: 28, h: 8 }, 0x2f6b9a));
      break;
    }
    case 'hafenkran': {
      // Betonsockel im Hafenbecken mit Fendern; Turm und Ausleger bewegt die Szene (IM-1)
      out.push(rectItem('prop', r, 0xa69e99, { stroke: { color: 0x2e2c36, width: 2 } }));
      out.push(rectItem('prop', { x: r.x + 5, y: r.y + 5, w: r.w - 10, h: r.h - 10 }, 0xc9c1ba));
      for (const y of [r.y + 6, r.y + r.h - 14]) out.push(rectItem('prop', { x: r.x - 3, y, w: 4, h: 8 }, 0x2e2c36));
      break;
    }
    case 'muehlrad': {
      // Mauerreste im Fluss, dazwischen das schräg liegende Mühlrad
      const rad = Math.min(r.w, r.h) * 0.36;
      for (const x of [r.x, r.x + r.w - 14]) out.push(rectItem('prop', { x, y: r.y, w: 14, h: r.h * (x === r.x ? 0.9 : 0.6) }, 0x968b77, { stroke: { color: 0x6f6656, width: 1 } }));
      out.push(circleItem('prop', cx, cy, rad, 0x5f8fae, { stroke: { color: 0x6b4a34, width: 6 } }));
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        const [dx, dy] = [Math.cos(a) * rad, Math.sin(a) * rad];
        const [nx, ny] = [-Math.sin(a) * 2, Math.cos(a) * 2];
        out.push(polyItem('prop', [{ x: cx - dx + nx, y: cy - dy + ny }, { x: cx + dx + nx, y: cy + dy + ny }, { x: cx + dx - nx, y: cy + dy - ny }, { x: cx - dx - nx, y: cy - dy - ny }], 0x7a5230));
      }
      out.push(circleItem('prop', cx, cy, 7, 0x4b3524));
      break;
    }
    case 'sandkasten': {
      out.push(rectItem('prop', r, 0x9c7a4f, { stroke: { color: 0x6b4f2f, width: 1 } }));
      out.push(rectItem('prop', { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 8 }, 0xe3cf98, { pattern: { kind: 'kies', color: 0xd2bb7c } }));
      out.push(circleItem('prop', cx - r.w * 0.18, cy, Math.min(r.w, r.h) * 0.14, 0xd94f5c));
      out.push(rectItem('prop', { x: cx + r.w * 0.1, y: cy - 4, w: 9, h: 7 }, 0x2f6b9a));
      break;
    }
    case 'schaukel': {
      // Gestell von oben: zwei Pfosten-Paare, Querholm und zwei Sitzbretter mit Ketten.
      const horizontal = r.w >= r.h;
      const bar = horizontal ? { x: r.x, y: cy - 2, w: r.w, h: 4 } : { x: cx - 2, y: r.y, w: 4, h: r.h };
      out.push(rectItem('prop', bar, 0x5b6064, { stroke: { color: 0x3c4247, width: 1 } }));
      for (const f of [0.28, 0.72]) {
        const seat = horizontal ? { x: r.x + r.w * f - 6, y: cy + 2, w: 12, h: 6 } : { x: cx + 2, y: r.y + r.h * f - 6, w: 6, h: 12 };
        out.push(rectItem('prop', seat, 0xd94f5c, { stroke: { color: 0x7a2a33, width: 1 } }));
      }
      for (const f of [0, 1]) {
        const foot = horizontal ? { x: r.x + (r.w - 6) * f, y: cy - 8, w: 6, h: 16 } : { x: cx - 8, y: r.y + (r.h - 6) * f, w: 16, h: 6 };
        out.push(rectItem('prop', foot, 0x4b4f53));
      }
      break;
    }
    case 'rutsche': {
      const horizontal = r.w >= r.h;
      const chute = horizontal ? { x: r.x + r.w * 0.3, y: r.y + 3, w: r.w * 0.7 - 3, h: r.h - 6 } : { x: r.x + 3, y: r.y + r.h * 0.3, w: r.w - 6, h: r.h * 0.7 - 3 };
      const deck = horizontal ? { x: r.x, y: r.y, w: r.w * 0.3, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h * 0.3 };
      out.push(rectItem('prop', chute, 0xc9cdd2, { stroke: { color: 0x7a8086, width: 1 } }));
      out.push(rectItem('prop', deck, 0x2f6b9a, { stroke: { color: 0x1d3f5a, width: 1 } }));
      out.push(rectItem('prop', inset(deck, 3), 0x5a93c4));
      break;
    }
    case 'wippe': {
      const horizontal = r.w >= r.h;
      const plank = horizontal ? { x: r.x, y: cy - 4, w: r.w, h: 8 } : { x: cx - 4, y: r.y, w: 8, h: r.h };
      out.push(rectItem('prop', plank, 0xe6a13a, { stroke: { color: 0x8a5a1f, width: 1 } }));
      out.push(circleItem('prop', cx, cy, 6, 0x4b4f53));
      break;
    }
    case 'klettergeruest': {
      out.push(rectItem('prop', r, 0xd9c79c, { stroke: { color: 0x7a5a3a, width: 2 } }));
      const n = Math.max(2, Math.floor(Math.min(r.w, r.h) / 12));
      for (let i = 1; i < n; i++) {
        out.push(rectItem('prop', { x: r.x + (r.w * i) / n - 1, y: r.y + 2, w: 2, h: r.h - 4 }, 0x7a5a3a));
        out.push(rectItem('prop', { x: r.x + 2, y: r.y + (r.h * i) / n - 1, w: r.w - 4, h: 2 }, 0x7a5a3a));
      }
      out.push(circleItem('prop', cx, cy, Math.min(r.w, r.h) * 0.16, 0xd94f5c, { stroke: { color: 0x7a2a33, width: 1 } }));
      break;
    }
    case 'zapfsaeule': {
      // Tankinsel von oben: Betonsockel mit Anfahrschutz, zwei Zapfsäulen (Pult mit Display und Schlauch).
      const horizontal = r.w >= r.h;
      out.push(rectItem('prop', r, 0xb9b8b0, { stroke: { color: 0x7e7d75, width: 1 } }));
      out.push(rectItem('prop', inset(r, 2), 0xcfcdc4));
      for (const f of [0.3, 0.7]) {
        const pump = horizontal ? { x: r.x + r.w * f - 6, y: cy - 7, w: 12, h: 14 } : { x: cx - 7, y: r.y + r.h * f - 6, w: 14, h: 12 };
        out.push(rectItem('prop', pump, 0xc7352f, { stroke: { color: 0x7a1f1c, width: 1 } }));
        out.push(rectItem('prop', inset(pump, 3), 0x2b3138));
        out.push(rectItem('prop', { x: pump.x + 1, y: pump.y + 1, w: 3, h: 3 }, 0xf2e2a8));
      }
      for (const corner of [[r.x, r.y], [r.x + r.w - 3, r.y], [r.x, r.y + r.h - 3], [r.x + r.w - 3, r.y + r.h - 3]] as const) {
        out.push(rectItem('prop', { x: corner[0], y: corner[1], w: 3, h: 3 }, 0xe6c93a));
      }
      break;
    }
    case 'tankdach': {
      // Überdachung (Draufsicht): dunkle Dachhaut mit Rand und Streifen in Markenfarben, vier Stützen; halbdurchsichtig,
      // damit Fahrzeuge und Zapfsäulen darunter erkennbar bleiben.
      out.push(rectItem('prop', r, 0xdcdcd4, { alpha: 0.58, stroke: { color: 0x8a8f93, width: 2 } }));
      out.push(rectItem('prop', { x: r.x, y: r.y, w: r.w, h: 6 }, 0xc7352f, { alpha: 0.8 }));
      out.push(rectItem('prop', { x: r.x, y: r.y + r.h - 6, w: r.w, h: 6 }, 0xc7352f, { alpha: 0.8 }));
      const bays = Math.max(2, Math.floor(r.w / 64));
      for (let i = 1; i < bays; i++) out.push(rectItem('prop', { x: r.x + (r.w * i) / bays - 1, y: r.y + 6, w: 2, h: r.h - 12 }, 0x8a8f93, { alpha: 0.7 }));
      for (const corner of [[r.x + 6, r.y + 10], [r.x + r.w - 14, r.y + 10], [r.x + 6, r.y + r.h - 18], [r.x + r.w - 14, r.y + r.h - 18]] as const) {
        out.push(rectItem('prop', { x: corner[0], y: corner[1], w: 8, h: 8 }, 0x4b4f53, { stroke: { color: 0x2b2f34, width: 1 } }));
      }
      break;
    }
    case 'kulisse':
      // Mit `motiv`: Ersatzdarstellung für Pläne, im Spiel malt `src/scenes/chunks/kulissen` das Bild. Ohne `motiv` zeichnet die Szene.
      if (d.motiv) out.push(rectItem('prop', r, 0xa87c4e, { stroke: { color: 0x2e2c36, width: 1 } }));
      break;
    default: {
      const never: never = d.kind;
      void never;
      break;
    }
  }
  // O-2: Darstellungshinweis für Renderer mit eigener Grafik (Pixel-Art); die Elemente selbst bleiben unverändert.
  const box = { x: r.x, y: r.y, w: r.w, h: r.h };
  return out.map((item, teil) => ({ ...item, deko: { art: d.kind, variante: v, box, teil, ...(d.motiv ? { motiv: d.motiv } : {}) } }));
}

/** Markierungsfarben der Ortsarten (Farbe ist nie das einzige Merkmal: Form und Größe unterscheiden ebenfalls). */
export const PLACE_COLORS: Readonly<Record<PlaceKind, number>> = {
  lehrkraft: 0xddbb65,
  besonderer_ort: 0x8e5bc9,
  entdeckung: 0x5999c5,
  missionsort: 0xe0792b,
};

export const PLACE_RADIUS: Readonly<Record<PlaceKind, number>> = {
  lehrkraft: 15,
  besonderer_ort: 14,
  entdeckung: 10,
  missionsort: 13,
};

/** Ortsmarkierung: Lehrkräfte als Kreis mit Punkt, besondere Orte als Raute, Entdeckungen als kleinere Raute. */
export function placeItems(p: PlaceSpec): RenderItem[] {
  const color = PLACE_COLORS[p.kind];
  const rad = PLACE_RADIUS[p.kind];
  const out: RenderItem[] = [];
  if (p.kind === 'lehrkraft') {
    out.push(circleItem('marker', p.x, p.y, rad + 3, 0x1d232a, { alpha: 0.18 }));
    out.push(circleItem('marker', p.x, p.y, rad, color, { stroke: { color: 0x2b2f34, width: 3 } }));
    out.push(circleItem('marker', p.x, p.y, rad * 0.34, 0x2b2f34));
  } else if (p.kind === 'missionsort') {
    // Zugangsmarke: aufrechte Tür (Rechteck mit hellem Türblatt) statt Raute – Form unterscheidet vom besonderen Ort.
    out.push(rectItem('marker', { x: p.x - rad - 3, y: p.y - rad - 5, w: 2 * rad + 6, h: 2 * rad + 10 }, 0x1d232a, { alpha: 0.18 }));
    out.push(rectItem('marker', { x: p.x - rad, y: p.y - rad - 2, w: 2 * rad, h: 2 * rad + 4 }, color, { stroke: { color: 0xffffff, width: 2 } }));
    out.push(rectItem('marker', { x: p.x - rad * 0.45, y: p.y - rad * 0.7, w: rad * 0.9, h: rad * 1.5 }, 0xffffff));
  } else {
    out.push(polyItem('marker', diamond(p.x, p.y, rad + 3), 0x1d232a, { alpha: 0.18 }));
    out.push(polyItem('marker', diamond(p.x, p.y, rad), color, { stroke: { color: 0xffffff, width: 2 } }));
    out.push(polyItem('marker', diamond(p.x, p.y, rad * 0.42), 0xffffff));
  }
  return out;
}

const diamond = (cx: number, cy: number, rad: number): Pt[] => [
  { x: cx, y: cy - rad },
  { x: cx + rad, y: cy },
  { x: cx, y: cy + rad },
  { x: cx - rad, y: cy },
];

/** Dachmuster je Gebäudemodul (Darstellung; semantisch ohne Wirkung). */
export const ROOF_PATTERN: Partial<Record<string, PatternKind>> = {
  kirche: 'ziegel',
  gewerbehalle: 'dach',
};
