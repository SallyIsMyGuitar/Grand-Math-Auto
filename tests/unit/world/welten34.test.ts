// Welten 2 bis 4 (W2-7, W3-2, W4-2): Karten, Räume, Lehrkräfte und Orte.
import { mkdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACHSENBURG_TEACHER_CHARACTERS, TERMSTADT_TEACHER_CHARACTERS, WURZELBURG_TEACHER_CHARACTERS } from '../../../src/characters';
import { PLAYER, PROVIDER_REACH } from '../../../src/config';
import { ENTERABLE_WELTEN, ORTE_WELTEN, deriveInteriors, type Interior } from '../../../src/interiors';
import { generateMissionTasks, getMissionDefinition, MissionController, npcRecipeId } from '../../../src/missions';
import { circleOverlapsAny, segmentClear } from '../../../src/world/collision';
import { GameCore, NO_INPUT } from '../../../src/game/core';
import { buildPedestrianGrid, pedestrianCanInteractWith, pedestrianCanStandAt, pedestrianReach } from '../../../src/world/analysis/pedestrian';
import { planSvg } from '../../../src/world/analysis/planSvg';
import { buildTermstadtSpec } from '../../../src/world/maps/termstadt';
import { buildAchsenburgSpec, koordinate } from '../../../src/world/maps/achsenburg';
import { ORTE_FOLGEWELTEN } from '../../../src/progress/orteWelten';
import { buildWurzelburgSpec } from '../../../src/world/maps/wurzelburg';
import { WELT_LISTEN } from '../../../src/progress';
import { loadWorld } from '../../../src/world/loadWorld';
import { analyzeWorldSpec } from '../../../src/world/spec/compile';

/** Rasterpunkte (4 px), die die Spielfigur im Raum vom Eingang aus erreicht. */
function raumPunkte(i: Interior): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const gesehen = new Set<string>();
  const offen = [{ ...i.entry }];
  while (offen.length > 0) {
    const p = offen.pop()!;
    const k = `${p.x}/${p.y}`;
    if (gesehen.has(k) || circleOverlapsAny(p.x, p.y, PLAYER.radius, i.colliders)) continue;
    gesehen.add(k);
    out.push(p);
    for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]] as const) offen.push({ x: p.x + dx, y: p.y + dy });
  }
  return out;
}

const WELTEN = [
  { id: 'termstadt', build: buildTermstadtSpec, gebaeude: 110, bereiche: 6, orte: 8, figuren: TERMSTADT_TEACHER_CHARACTERS },
  { id: 'achsenburg', build: buildAchsenburgSpec, gebaeude: 110, bereiche: 9, orte: 12, figuren: ACHSENBURG_TEACHER_CHARACTERS },
  { id: 'wurzelburg', build: buildWurzelburgSpec, gebaeude: 130, bereiche: 9, orte: 15, figuren: WURZELBURG_TEACHER_CHARACTERS },
] as const;

describe.each(WELTEN)('Karte $id', ({ id, build, gebaeude, bereiche, orte, figuren }) => {
  const spec = build();
  const analyse = analyzeWorldSpec(spec);

  it('kompiliert ohne Fehler und ist deterministisch', () => {
    expect(analyse.errors).toEqual([]);
    expect(build()).toEqual(spec);
  });

  it('hat die geplante Größenordnung und Zahl der Stadtbereiche', () => {
    expect(spec.buildings!.length).toBeGreaterThanOrEqual(gebaeude);
    expect(spec.areas).toHaveLength(bereiche);
  });

  it('jedes Gebäude, jeder Platz, jede Straße und jedes Fahrzeug ist zu Fuß erreichbar', () => {
    const map = analyse.map!;
    const reach = pedestrianReach(map, map.data.spawn, buildPedestrianGrid(map));
    const fehlt: string[] = [];
    const nahe = (name: string, r: { x: number; y: number; w: number; h: number }): void => {
      const m = PLAYER.radius + 8;
      const pts: { x: number; y: number }[] = [];
      for (let t = 0; t <= 1; t += 0.125) {
        pts.push({ x: r.x + r.w * t, y: r.y - m }, { x: r.x + r.w * t, y: r.y + r.h + m }, { x: r.x - m, y: r.y + r.h * t }, { x: r.x + r.w + m, y: r.y + r.h * t });
      }
      if (!pts.some((p) => pedestrianCanStandAt(reach, p))) fehlt.push(name);
    };
    for (const b of spec.buildings!) nahe(b.id, b.rect);
    for (const p of spec.plazas!) if (![[0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8], [0.5, 0.75]].some(([a, b]) => pedestrianCanStandAt(reach, { x: p.rect.x + p.rect.w * a!, y: p.rect.y + p.rect.h * b! }))) fehlt.push(p.id);
    for (const r of spec.roads!) {
      const m = (r.from + r.to) / 2;
      if (!pedestrianCanStandAt(reach, r.axis === 'h' ? { x: m, y: r.at } : { x: r.at, y: m })) fehlt.push(r.id);
    }
    for (const v of map.data.vehicles) nahe(v.id, { x: v.x - 30, y: v.y - 30, w: 60, h: 60 });
    expect(fehlt).toEqual([]);
  });

  it('keine eingeschlossenen Freiflächen größer als ein Hinterhof', () => {
    const map = analyse.map!;
    const grid = buildPedestrianGrid(map);
    const reach = pedestrianReach(map, map.data.spawn, grid);
    const frei = grid.free.reduce((s, v) => s + v, 0);
    expect(reach.count / frei).toBeGreaterThan(0.985);
  });

  it('Verkehr und Fußgänger laufen eine Minute lang', () => {
    const core = new GameCore(analyse.map!, { traffic: true });
    for (let i = 0; i < 60 * 60; i++) core.step(1 / 60, NO_INPUT);
    expect(core.traffic!.cars.length).toBeGreaterThan(10);
    expect(core.pedestrians!.people.length).toBeGreaterThan(10);
  });

  it('jedes beschriftete Gebäude ist betretbar: Türen erreichbar, Räume eingerichtet, Personen frei und erreichbar', () => {
    const map = analyse.map!;
    const reach = pedestrianReach(map, map.data.spawn, buildPedestrianGrid(map));
    const { interiors, errors } = deriveInteriors(spec);
    expect(errors).toEqual([]);
    const beschriftet = spec.buildings!.filter((b) => b.style?.label && !b.style.label.startsWith('(')).map((b) => b.id);
    // Türme der Stadtmauer tragen kein Schild; ihre Räume liegen hinter Zugangsrätseln.
    const betretbar = new Set(interiors.flatMap((i) => i.doors.map((d) => d.buildingId)));
    expect([...betretbar].filter((b) => !b.startsWith('bau-termstadt-torturm-')).sort()).toEqual(beschriftet.sort());
    const tueren = interiors.flatMap((i) => i.doors);
    expect(new Set(tueren.map((d) => d.id)).size).toBe(tueren.length);
    for (const d of tueren) expect(pedestrianCanStandAt(reach, d.outside), d.id).toBe(true);
    const besetzt: string[] = [];
    for (const i of interiors) {
      expect(i.furniture.length, i.id).toBeGreaterThan(4);
      // HB-1: zusätzliche Häuser haben zwei oder drei Personen.
      expect(i.people.length === 2 || (i.id.includes('-haus-') && i.people.length === 3), i.id).toBe(true);
      for (const p of [i.entry, i.exit]) if (circleOverlapsAny(p.x, p.y, PLAYER.radius, i.colliders)) besetzt.push(`${i.id}: Eingang`);
      const nah = raumPunkte(i);
      for (const { provider: q } of i.people) {
        if (circleOverlapsAny(q.x, q.y, 6, i.colliders)) besetzt.push(q.id);
        if (Math.hypot(q.x - i.entry.x, q.y - i.entry.y) <= 40) besetzt.push(`${q.id}: im Eingang`);
        if (!nah.some((p) => Math.hypot(p.x - q.x, p.y - q.y) <= PROVIDER_REACH && segmentClear(p, q, 2, i.colliders))) besetzt.push(`${q.id}: nicht ansprechbar`);
      }
    }
    expect(besetzt).toEqual([]);
  });

  it('jede Hauptperson bietet einen lösbaren Auftrag an, Gäste nur ein Gespräch', () => {
    const missionen = new MissionController();
    for (const o of ORTE_WELTEN.filter((x) => x.welt === id)) {
      expect(missionen.getOffer(o.person.id), o.person.id).not.toBeNull();
      expect(missionen.getOffer(o.gast.id)).toBeNull();
      const def = getMissionDefinition(npcRecipeId(o.person.id), 5);
      expect(generateMissionTasks(def!, `welt34-${o.id}`), o.id).toHaveLength(5);
    }
  });

  it('alle Lehrkräfte stehen im Freien, sind ansprechbar und halten Abstand zu Türen, Rätseln und voneinander', () => {
    const map = loadWorld(spec, { characters: figuren });
    const reach = pedestrianReach(map, map.data.spawn, buildPedestrianGrid(map));
    const lehrkraefte = map.data.providers;
    expect(lehrkraefte.map((p) => p.id).sort()).toEqual([...WELT_LISTEN[id].teachers].sort());
    const tueren = deriveInteriors(spec).interiors.flatMap((i) => i.doors);
    const fehler: string[] = [];
    for (const p of lehrkraefte) {
      if (!pedestrianCanStandAt(reach, p)) fehler.push(`${p.id}: steht nicht frei`);
      if (!pedestrianCanInteractWith(map, reach, p)) fehler.push(`${p.id}: nicht ansprechbar`);
      for (const d of tueren) if (Math.hypot(d.outside.x - p.x, d.outside.y - p.y) < 40) fehler.push(`${p.id}: vor Tür ${d.id}`);
      for (const q of lehrkraefte) if (q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 160) fehler.push(`${p.id}: zu nah an ${q.id}`);
      const quer = spec.roads!.filter((r) => r.roadClass !== 'feldweg' && r.roadClass !== 'fussgaenger').find((r) => Math.abs((r.axis === 'h' ? p.y : p.x) - r.at) < 26 && (r.axis === 'h' ? p.x : p.y) > r.from && (r.axis === 'h' ? p.x : p.y) < r.to);
      if (quer) fehler.push(`${p.id}: auf der Fahrbahn ${quer.id}`);
    }
    expect(fehler).toEqual([]);
  });

  it('besondere Orte und Entdeckungen sind erreichbar; Rätsel liegen vor der Tür ihres verschlossenen Raums', () => {
    const map = analyse.map!;
    const reach = pedestrianReach(map, map.data.spawn, buildPedestrianGrid(map));
    const { interiors } = deriveInteriors(spec);
    const fehler: string[] = [];
    for (const o of ORTE_FOLGEWELTEN.filter((x) => x.welt === id)) {
      if (o.raetsel) {
        const raum = interiors.find((i) => i.id === o.raetsel!.raum);
        const d = raum?.doors[0];
        if (!d || Math.hypot(d.outside.x - o.x, d.outside.y - o.y) > 24) fehler.push(`${o.id}: Tür liegt bei ${JSON.stringify(d?.outside)}`);
        else if (!pedestrianCanInteractWith(map, reach, o)) fehler.push(`${o.id}: nicht ansprechbar`);
        if (ENTERABLE_WELTEN.find((b) => b.id === o.raetsel!.raum)?.sperrOrt !== o.id) fehler.push(`${o.id}: Raum nicht gesperrt`);
      } else {
        let nah = false;
        for (let dx = -40; dx <= 40 && !nah; dx += 8) for (let dy = -40; dy <= 40 && !nah; dy += 8) nah = pedestrianCanStandAt(reach, { x: o.x + dx, y: o.y + dy });
        if (!nah) fehler.push(`${o.id}: nicht erreichbar`);
      }
    }
    expect(fehler).toEqual([]);
    expect(WELT_LISTEN[id].specialPlaces).toHaveLength(orte);
  });

  it('hat einen Zug am Stadtrand', () => {
    const core = new GameCore(analyse.map!, { traffic: true });
    expect(core.marketVendors).toEqual([]);
    expect(core.leben!.zug).not.toBeNull();
    if (id === 'termstadt') return; // Dort kreuzt keine Straße die Gleise.
    // Warnlichter am Bahnübergang hängen an diesen beiden Kennungen (scenes/leben/lebenView.ts).
    expect(spec.roads!.some((r) => r.id === 'bahnuebergang')).toBe(true);
    expect(spec.props!.some((p) => p.id === 'sperre-bahn')).toBe(true);
  });

  const dir = process.env['GMA_PLAN_DIR'];
  it.skipIf(!dir)('schreibt den Gesamtplan nach GMA_PLAN_DIR', () => {
    mkdirSync(dir!, { recursive: true });
    if (analyse.map) writeFileSync(`${dir}/${id}-plan.svg`, planSvg(analyse.map, { scale: 0.25, labels: true }));
  });
});

describe('Achsenburg: Stadtkoordinaten', () => {
  it('der Ursprung ist (0 | 0), y wächst nach Norden', () => {
    expect(koordinate(3648, 2752)).toBe('(0 | 0)');
    expect(koordinate(3648 + 320, 2752 - 480)).toBe('(2 | 3)');
    expect(koordinate(3648 - 160, 2752 + 160)).toBe('(−1 | −1)');
  });

  it('Hausnummern sind eindeutig', () => {
    const nr = buildAchsenburgSpec().buildings!.map((b) => b.style?.label).filter((l): l is string => !!l && l.startsWith('('));
    expect(nr.length).toBeGreaterThan(20);
    expect(new Set(nr).size).toBe(nr.length);
  });
});
