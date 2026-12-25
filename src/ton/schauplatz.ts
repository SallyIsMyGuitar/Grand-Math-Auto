// TO-4: Was eine Karte zum Klingen beiträgt: Untergrund für Schritte und Reifen, Gewässer, Wald, Kirchen und Baustellen.
// Alles wird aus der semantischen Kartenquelle abgeleitet; neue Orte klingen ohne weitere Pflege.

import type { Interior } from '../interiors';
import { roadRect } from '../world/spec/derive';
import type { PlazaSurface, TerrainKind, WorldSpecV2 } from '../world/spec/types';
import type { Rect, Vec2 } from '../world/types';
import type { WorldMap } from '../world/worldMap';
import type { Einzelklang } from './klaenge';

export type Untergrund = 'stein' | 'gras' | 'kies' | 'holz' | 'laub';
export const SCHRITT: Readonly<Record<Untergrund, Einzelklang>> = {
  stein: 'schrittStein', gras: 'schrittGras', kies: 'schrittKies', holz: 'schrittHolz', laub: 'schrittLaub',
};

const GELAENDE: Readonly<Partial<Record<TerrainKind, Untergrund>>> = {
  kies: 'kies', schotter: 'kies', baustelle: 'kies', acker: 'laub', asphalt: 'stein', pflaster: 'stein', hof: 'stein', wald: 'laub',
};
const PLATZ: Readonly<Record<PlazaSurface, Untergrund>> = { pflaster: 'stein', hof: 'stein', bad: 'stein', park: 'gras', sport: 'gras', wiese: 'gras' };

const drin = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
export function abstand(r: Rect, x: number, y: number): number {
  return Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));
}

export interface Quelle {
  readonly art: 'fluss' | 'wellen' | 'brunnen' | 'blaetter';
  readonly rect: Rect;
  /** Hörweite in px. */
  readonly weite: number;
  readonly laut: number;
}

export interface Schauplatz {
  untergrund(x: number, y: number): Untergrund;
  readonly quellen: readonly Quelle[];
  readonly kirchen: readonly Vec2[];
  readonly baustellen: readonly Rect[];
  /** Offene Wasserflächen, über denen Möwen rufen. */
  readonly moewen: readonly Rect[];
  /** Hau den Lukas auf dem Festplatz. */
  readonly lukas: Vec2 | null;
}

const mitte = (r: Rect): Vec2 => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

export function schauplatz(map: WorldMap, raeume: readonly Interior[]): Schauplatz {
  const spec: WorldSpecV2 | undefined = map.spec;
  const flaechen: { readonly rect: Rect; readonly u: Untergrund }[] = [];
  // Reihenfolge wie im Bild: Was oben liegt, wird zuerst geprüft.
  for (const d of spec?.decorations ?? []) if (d.motiv === 'steg') flaechen.push({ rect: d.rect, u: 'holz' });
  for (const t of spec?.terrain ?? []) if (/steg|anleger|mole/.test(t.id)) flaechen.push({ rect: t.rect, u: 'holz' });
  for (const p of spec?.plazas ?? []) flaechen.push({ rect: p.rect, u: PLATZ[p.surface ?? 'pflaster'] });
  for (const r of spec?.roads ?? []) if (r.roadClass === 'feldweg') flaechen.push({ rect: roadRect(r), u: 'kies' });
  for (const rect of [...map.data.roads, ...map.data.sidewalks]) flaechen.push({ rect, u: 'stein' });
  for (const t of [...(spec?.terrain ?? [])].reverse()) flaechen.push({ rect: t.rect, u: /wald/.test(t.id) ? 'laub' : (GELAENDE[t.kind] ?? 'gras') });

  const quellen: Quelle[] = [];
  const moewen: Rect[] = [];
  for (const t of spec?.terrain ?? []) {
    if (t.kind === 'wald' || t.id === 'gelaende-wurzelwald') quellen.push({ art: 'blaetter', rect: t.rect, weite: 260, laut: 1 });
    if (t.kind !== 'wasser') continue;
    const see = /see|weiher|hafen/.test(t.id);
    const gross = t.rect.w * t.rect.h > 100_000;
    quellen.push({ art: see ? 'wellen' : 'fluss', rect: t.rect, weite: gross ? 340 : 200, laut: gross ? 1 : 0.5 });
    if (/hafen|-see-\d/.test(t.id)) moewen.push(t.rect);
  }
  for (const p of spec?.props ?? []) if (/becken|teich/.test(p.id)) quellen.push({ art: 'wellen', rect: p.rect, weite: 160, laut: 0.4 });
  for (const d of spec?.decorations ?? []) {
    if (d.kind === 'brunnen') quellen.push({ art: 'brunnen', rect: d.rect, weite: 230, laut: 1 });
    if (d.kind === 'muehlrad') quellen.push({ art: 'brunnen', rect: d.rect, weite: 280, laut: 1 });
  }
  const lukas = spec?.decorations?.find((d) => d.motiv === 'lukas');
  return {
    untergrund: (x, y) => flaechen.find((f) => drin(f.rect, x, y))?.u ?? 'gras',
    quellen,
    kirchen: raeume.filter((i) => /kirche/.test(i.id)).flatMap((i) => i.doors.slice(0, 1).map((d) => d.outside)),
    baustellen: [
      ...(spec?.terrain ?? []).filter((t) => t.kind === 'baustelle' && /bau|halde/.test(t.id)).map((t) => t.rect),
      ...(spec?.decorations ?? []).filter((d) => d.motiv === 'schmiede').map((d) => d.rect),
    ],
    moewen,
    lukas: lukas ? mitte(lukas.rect) : null,
  };
}

/** Innenraum: Nachhall, Tür und Trittschall. */
export interface Raumklang {
  readonly hall: number;
  readonly tuer: Einzelklang;
  readonly schritt: Untergrund;
  /** Stimmengewirr der Gäste, 0 bis 1. */
  readonly gaeste: number;
}

export function raumklang(i: Interior): Raumklang {
  const stein = /kirche|burg|keller|hoehle|verlies|gang|torwache|loch|kuppel/.test(i.id);
  const gross = stein || i.template === 'halle' || i.template === 'saal';
  const boden = i.design.floor.art;
  return {
    hall: /kirche|hoehle/.test(i.id) ? 0.85 : stein ? 0.6 : { halle: 0.5, saal: 0.32, werkstatt: 0.25, stall: 0.15, laden: 0.12 }[i.template],
    tuer: i.template === 'laden' ? 'tuerLaden' : gross || i.template === 'stall' ? 'tuerSchwer' : 'tuer',
    schritt: boden === 'stroh' ? 'laub' : boden === 'dielen' || boden === 'teppichboden' ? 'holz' : 'stein',
    gaeste: /cafe|gasthaus|gasthof|kaufhaus|supermarkt|messe|fischhalle|bahnhof|stadion/.test(i.id) ? 0.4 : 0,
  };
}
