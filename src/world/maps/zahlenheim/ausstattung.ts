import { roadRect } from '../../spec/derive';
import { ROAD_CLASS_WIDTH, type DecorationKind, type DecorationSpec, type PlazaSurface, type RectSpec } from '../../spec/types';
import type { MapKit } from './kit';

/**
 * Ausstattung Zahlenheims (Paket 3): Straßenlaternen, Bäume, Bänke, Marktstände, Brunnen, Fahrradständer, Hecken,
 * Liegen und Tore. Alle Objekte sind reine Darstellung (`channel: 'keiner'`) und werden deterministisch aus der Karte
 * abgeleitet; sie ändern weder Kollision noch Erreichbarkeit. Objekte, die auf einer Fahrbahn, einer Wendefläche oder
 * einem Gebäude lägen, werden nicht gesetzt.
 */

const overlaps = (a: RectSpec, b: RectSpec): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const TREE_SIZES: Record<string, number> = { baum: 26, strauch: 18 };

export function addAusstattung(k: MapKit, width: number, height: number): void {
  const busy: RectSpec[] = [
    ...k.roads.map(roadRect),
    ...k.turnAreas.map((t) => t.rect),
    ...k.buildings.map((b) => b.rect),
  ];
  let n = 0;
  const put = (kind: DecorationKind, rect: RectSpec, variant = 0, area = 'allg'): void => {
    if (rect.x < 0 || rect.y < 0 || rect.x + rect.w > width || rect.y + rect.h > height) return;
    if (busy.some((b) => overlaps(rect, b))) return;
    n += 1;
    k.decorations.push({ id: `ausst-${area}-${kind}-${String(n).padStart(3, '0')}`, kind, rect, channel: 'keiner', variant });
  };

  // ── Straßenlaternen auf den Gehwegen (beide Seiten der Haupt- und Quartierstraßen, sonst einseitig) ──────────
  const sidewalk = 16;
  for (const r of k.roads) {
    if (r.sidewalks === 'none') continue;
    const w = r.width ?? ROAD_CLASS_WIDTH[r.roadClass];
    const both = r.roadClass === 'haupt' || r.roadClass === 'quartier' || r.roadClass === 'gewerbe';
    const sides = both ? [-1, 1] : [1];
    const step = r.roadClass === 'haupt' ? 280 : 320;
    let i = 0;
    for (let t = r.from + 140; t < r.to - 80; t += step, i++) {
      for (const side of sides) {
        const off = w / 2 + sidewalk / 2;
        const rect = r.axis === 'h'
          ? { x: t - 5, y: r.at + side * off - 5, w: 10, h: 10 }
          : { x: r.at + side * off - 5, y: t - 5, w: 10, h: 10 };
        put('laterne', rect, 0, `strasse-${r.id}`);
      }
    }
  }

  // ── Marktplatz: Marktstände, Brunnen, Laternen ───────────────────────────────────────────────────────────────
  const markt = k.plazas.find((p) => p.id === 'markt')?.rect;
  if (markt) {
    const stalls: [number, number, number][] = [
      [markt.x + 60, markt.y + 26, 0], [markt.x + 138, markt.y + 26, 1], [markt.x + 216, markt.y + 26, 0],
      [markt.x + 60, markt.y + 262, 1], [markt.x + 138, markt.y + 262, 0], [markt.x + 216, markt.y + 262, 1],
    ];
    for (const [x, y, v] of stalls) put('marktstand', { x, y, w: 44, h: 30 }, v, 'markt');
    put('brunnen', { x: markt.x + markt.w / 2 - 26, y: markt.y + markt.h / 2 - 26, w: 52, h: 52 }, 0, 'markt');
    for (const [dx, dy] of [[16, 16], [markt.w - 28, 16], [16, markt.h - 28], [markt.w - 28, markt.h - 28]] as const) {
      put('laterne', { x: markt.x + dx, y: markt.y + dy, w: 10, h: 10 }, 0, 'markt');
    }
  }

  // ── Plätze: Bänke, Bäume, Hecken, Fahrradständer ─────────────────────────────────────────────────────────────
  const green: PlazaSurface[] = ['park', 'wiese'];
  for (const p of k.plazas) {
    if (p.id === 'markt') continue;
    const r = p.rect;
    const surface = p.surface ?? 'pflaster';
    if (green.includes(surface)) {
      for (let y = r.y + 26; y < r.y + r.h - 26; y += 84) {
        for (let x = r.x + 26; x < r.x + r.w - 26; x += 96) {
          const seed = (x * 31 + y * 17 + r.w) % 11;
          if (seed % 3 === 0) continue;
          put('baum', { x, y, w: TREE_SIZES.baum ?? 26, h: TREE_SIZES.baum ?? 26 }, seed % 6, `platz-${p.id}`);
        }
      }
      for (const [dx, dy] of [[28, 30], [r.w - 62, 30], [28, r.h - 38]] as const) {
        put('bank', { x: r.x + dx, y: r.y + dy, w: 34, h: 16 }, 0, `platz-${p.id}`);
      }
    } else if (surface === 'pflaster' || surface === 'hof') {
      for (const [dx, dy] of [[24, 26], [r.w - 58, 26], [24, r.h - 36]] as const) {
        put('bank', { x: r.x + dx, y: r.y + dy, w: 34, h: 16 }, 0, `platz-${p.id}`);
      }
      if (r.w >= 300) put('blumenkuebel', { x: r.x + r.w / 2 - 14, y: r.y + 18, w: 28, h: 20 }, 0, `platz-${p.id}`);
    } else if (surface === 'sport') {
      // Tore und Ersatzbänke; die Spielfeldlinien entstehen aus dem Platz selbst.
      const verticalGoals = r.w >= 480 && r.h >= 200;
      if (verticalGoals) {
        put('sporttor', { x: r.x + 12, y: r.y + (r.h - 64) / 2, w: 10, h: 64 }, 0, `platz-${p.id}`);
        put('sporttor', { x: r.x + r.w - 22, y: r.y + (r.h - 64) / 2, w: 10, h: 64 }, 0, `platz-${p.id}`);
      } else {
        put('sporttor', { x: r.x + 12, y: r.y + (r.h - 48) / 2, w: 10, h: 48 }, 0, `platz-${p.id}`);
        put('sporttor', { x: r.x + r.w - 22, y: r.y + (r.h - 48) / 2, w: 10, h: 48 }, 0, `platz-${p.id}`);
      }
      put('bank', { x: r.x + r.w / 2 - 17, y: r.y + 8, w: 34, h: 14 }, 0, `platz-${p.id}`);
    } else if (surface === 'bad') {
      for (let i = 0; i < 6; i++) {
        put('liege', { x: r.x + 52 + (i % 3) * 62, y: r.y + r.h - 44 + Math.floor(i / 3) * 18, w: 28, h: 12 }, 0, `platz-${p.id}`);
      }
      put('baum', { x: r.x + r.w - 46, y: r.y + 16, w: 26, h: 26 }, 3, `platz-${p.id}`);
    }
  }

  // ── Fahrradständer und Hecken an Schule, Bibliothek und Stadtpark ────────────────────────────────────────────
  const schulhof = k.plazas.find((p) => p.id === 'schulhof')?.rect;
  if (schulhof) {
    for (let i = 0; i < 3; i++) put('fahrradstaender', { x: schulhof.x + 40 + i * 60, y: schulhof.y + 12, w: 40, h: 16 }, 0, 'schulhof');
    put('bank', { x: schulhof.x + schulhof.w - 70, y: schulhof.y + 14, w: 34, h: 16 }, 0, 'schulhof');
  }
  const garten = k.plazas.find((p) => p.id === 'bibliotheksgarten')?.rect;
  if (garten) {
    put('fahrradstaender', { x: garten.x + 26, y: garten.y + 20, w: 60, h: 16 }, 0, 'bibliothek');
    put('hecke', { x: garten.x + 26, y: garten.y + garten.h - 22, w: garten.w - 52, h: 12 }, 0, 'bibliothek');
  }
  const park = k.plazas.find((p) => p.id === 'stadtpark')?.rect;
  if (park) {
    put('hecke', { x: park.x + 20, y: park.y + park.h - 46, w: 180, h: 12 }, 0, 'stadtpark');
    put('hecke', { x: park.x + park.w - 200, y: park.y + park.h - 46, w: 180, h: 12 }, 0, 'stadtpark');
  }

  // ── Gewerbegebiet: Container und Paletten als Ladehöfe (außerhalb der Fahrbahnen) ────────────────────────────
  const containerSpots: [number, number, number][] = [
    [2500, 688, 0], [3100, 688, 2], [3700, 688, 1], [4300, 688, 3],
    [3560, 1412, 1], [3880, 1412, 0],
  ];
  for (const [x, y, v] of containerSpots) put('container', { x, y, w: 42, h: 16 }, v, 'gewerbe');
  for (const [x, y] of [[2600, 688], [3200, 688], [3800, 688]] as const) put('palette', { x, y, w: 26, h: 16 }, 0, 'gewerbe');

  // ── Ortsrand: Baumreihe am Stadtwaldrand, Baumgruppen am Hang und am Aussichtshügel ─────────────────────────
  for (let x = 380; x < 4760; x += 128) {
    put('baum', { x, y: 324, w: 26, h: 26 }, (Math.round(x / 128) % 6), 'waldrand');
  }
  for (let i = 0; i < 12; i++) {
    const x = 3830 + (i % 4) * 138;
    const y = 2760 + Math.floor(i / 4) * 210;
    put('baum', { x, y, w: 26, h: 26 }, (i + 2) % 6, 'aussicht');
  }
  for (let i = 0; i < 6; i++) {
    put('strauch', { x: 3420 + i * 58, y: 2960, w: 18, h: 18 }, i % 6, 'weiher');
  }
}

/** Anzahl der Ausstattungsobjekte je Art (Dokumentation und Tests). */
export function decorationCounts(items: readonly DecorationSpec[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const d of items) out[d.kind] = (out[d.kind] ?? 0) + 1;
  return out;
}
