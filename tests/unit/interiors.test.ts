import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../src/config';
import { GameCore, NO_INPUT, type InputFrame } from '../../src/game/core';
import { ENTERABLE_BUILDINGS, HAEUSER, NORM, ROOM_DESIGNS, TUERGANG, deriveInteriors } from '../../src/interiors';
import { PROVIDER_REACH } from '../../src/config';
import { segmentClear } from '../../src/world/collision';
import { generateMissionTasks, getMissionDefinition, MissionController, missionRecipes, npcMissionRecipes, npcRecipeId } from '../../src/missions';
import { acceptMission, IDLE } from '../../src/missions/state';
import { evaluateMission } from '../../src/missions/evaluation';
import { circleOverlapsAny } from '../../src/world/collision';
import { loadWorld } from '../../src/world/loadWorld';
import { buildZahlenheimSpec, PLAYER_START } from '../../src/world/maps/zahlenheim/index';
import { TEACHERS } from '../../src/characters';

const spec = buildZahlenheimSpec();
const map = loadWorld(spec, { characters: TEACHERS });
const press: InputFrame = { ...NO_INPUT, action1Pressed: true };
/** SM-E1: besondere Räume (Alte Werkstatt, Eiskeller, Labor) ohne Aufträge, verschlossen bis zur Entdeckung. */
const BESONDERE = ENTERABLE_BUILDINGS.filter((b) => b.sperrOrt).map((b) => b.id);
/** HB-1: zusätzliche Häuser haben eigene Prüfungen (`haeuser.test.ts`): zwei oder drei Personen, geteilte Einrichtungen. */
const HAUS_IDS = new Set(HAEUSER.map((h) => h.id));
const AUFTRAGS_GEBAEUDE = ENTERABLE_BUILDINGS.filter((b) => !b.sperrOrt);

/** Steuerrichtung in das Gebäude hinein (entgegen der Blickrichtung beim Verlassen). */
function inward(door: { outsideFacing: number }): InputFrame {
  return { ...NO_INPUT, axisX: Math.round(-Math.cos(door.outsideFacing)), axisY: Math.round(-Math.sin(door.outsideFacing)) };
}

/** T-1: vom Türpunkt aus gegen die Tür laufen (höchstens 1 s), bis der Innenraum wechselt. */
function walkIn(core: GameCore, door: { outside: { x: number; y: number }; outsideFacing: number }): void {
  core.player.x = door.outside.x;
  core.player.y = door.outside.y;
  for (let i = 0; i < 60 && core.interiorId === null; i++) core.step(1 / 60, inward(door));
  // Steuerung loslassen (hebt die Türsperre auf).
  core.step(1 / 60, NO_INPUT);
}

/** T-1/IR-2: im Raum in die Türöffnung hinauslaufen (Richtung `exitDir`, höchstens 1 s). */
function walkOut(core: GameCore): void {
  const room = core.currentInterior!;
  core.player.x = room.exit.x - room.exitDir.x * 4;
  core.player.y = room.exit.y - room.exitDir.y * 4;
  core.step(1 / 60, NO_INPUT);
  for (let i = 0; i < 60 && core.interiorId !== null; i++) core.step(1 / 60, { ...NO_INPUT, axisX: room.exitDir.x, axisY: room.exitDir.y });
}

/** Rasterpunkte (4 px), die die Spielfigur im Raum vom Eingang aus erreicht. */
function reachableInRoom(room: { entry: { x: number; y: number }; bounds: { x: number; y: number; w: number; h: number }; colliders: readonly { x: number; y: number; w: number; h: number }[] }): { x: number; y: number }[] {
  const C = 4;
  const ox = room.bounds.x;
  const oy = room.bounds.y;
  const W = Math.ceil(room.bounds.w / C);
  const H = Math.ceil(room.bounds.h / C);
  const seen = new Uint8Array(W * H);
  const free = (i: number, j: number): boolean => !circleOverlapsAny(ox + i * C, oy + j * C, PLAYER.radius, room.colliders);
  const si = Math.round((room.entry.x - ox) / C);
  const sj = Math.round((room.entry.y - oy) / C);
  const out: { x: number; y: number }[] = [];
  const queue = [[si, sj] as const];
  seen[sj * W + si] = 1;
  while (queue.length > 0) {
    const [i, j] = queue.pop()!;
    out.push({ x: ox + i * C, y: oy + j * C });
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const ni = i + di;
      const nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= W || nj >= H || seen[nj * W + ni]) continue;
      seen[nj * W + ni] = 1;
      if (free(ni, nj)) queue.push([ni, nj]);
    }
  }
  return out;
}

/** Erreichbarkeit zu Fuß vom Startpunkt (Raster 8 px, Kollision der Spielfigur). */
function reachableFromStart(): (x: number, y: number) => boolean {
  const C = 8;
  const W = Math.ceil(map.data.width / C);
  const H = Math.ceil(map.data.height / C);
  const seen = new Uint8Array(W * H);
  const free = (x: number, y: number): boolean => !circleOverlapsAny(x, y, PLAYER.radius, map.playerColliders);
  const start = Math.round(PLAYER_START.y / C) * W + Math.round(PLAYER_START.x / C);
  seen[start] = 1;
  const queue = [start];
  while (queue.length > 0) {
    const i = queue.pop()!;
    const x = i % W;
    const y = (i - x) / W;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (seen[j] !== 0) continue;
      seen[j] = free(nx * C, ny * C) ? 1 : 2;
      if (seen[j] === 1) queue.push(j);
    }
  }
  return (x, y) => seen[Math.round(y / C) * W + Math.round(x / C)] === 1;
}

describe('Betretbare Gebäude (GB-1)', () => {
  const { interiors: gesamt, errors } = deriveInteriors(spec);
  const alle = gesamt.filter((i) => !HAUS_IDS.has(i.id));
  const interiors = alle.filter((i) => !BESONDERE.includes(i.id));
  const mitHaeusern = gesamt.filter((i) => !BESONDERE.includes(i.id));

  it('leitet 36 Innenräume mit 37 Türen fehlerfrei ab: 33 mit Aufträgen (17 + 16 aus GZ-E1), dazu Alte Werkstatt, Labor, Eiskeller (SM-E1)', () => {
    expect(errors).toEqual([]);
    expect(gesamt).toHaveLength(36 + HAEUSER.filter((h) => h.welt === 'zahlenheim').length);
    expect(alle).toHaveLength(36);
    expect(alle.flatMap((i) => i.doors)).toHaveLength(37);
    expect(interiors).toHaveLength(33);
    expect(alle.filter((i) => BESONDERE.includes(i.id)).map((i) => i.label).sort()).toEqual(['Alte Werkstatt', 'Eiskeller', 'Labor']);
  });

  it('besondere Räume: Tür frei und erreichbar, Gesprächsperson ohne Auftrag, dazu eine Person mit Auftrag (GZ-E3), Standorte frei', () => {
    const reach = reachableFromStart();
    const missions = new MissionController();
    for (const i of alle.filter((r) => BESONDERE.includes(r.id))) {
      for (const d of i.doors) {
        expect(circleOverlapsAny(d.outside.x, d.outside.y, PLAYER.radius, map.playerColliders), d.id).toBe(false);
        expect(reach(d.outside.x, d.outside.y), d.id).toBe(true);
      }
      expect(i.people).toHaveLength(2);
      for (const p of i.people) expect(circleOverlapsAny(p.provider.x, p.provider.y, 6, i.colliders), p.provider.id).toBe(false);
      expect(missions.getOffer(i.npc.id)).toBeNull();
      expect(missions.getOffer(i.people[1]!.provider.id)).not.toBeNull();
    }
  });

  it('deckt jedes beschriftete Gebäude ab', () => {
    const doorBuildings = new Set(gesamt.flatMap((i) => i.doors.map((d) => d.buildingId)));
    const labelled = (spec.buildings ?? []).filter((b) => b.style?.label);
    expect(labelled.map((b) => b.id).sort()).toEqual([...doorBuildings].sort());
    for (const i of gesamt) for (const d of i.doors) expect((spec.buildings ?? []).find((b) => b.id === d.buildingId)?.style?.label).toBe(i.label);
  });

  it('jede Außentür ist frei und vom Startpunkt zu Fuß erreichbar', () => {
    const reach = reachableFromStart();
    for (const d of mitHaeusern.flatMap((i) => i.doors)) {
      expect(circleOverlapsAny(d.outside.x, d.outside.y, PLAYER.radius, map.playerColliders), d.id).toBe(false);
      expect(reach(d.outside.x, d.outside.y), d.id).toBe(true);
    }
  });

  it('Innenräume liegen außerhalb der Karte und überschneiden sich nicht', () => {
    for (const i of gesamt) expect(i.bounds.x).toBeGreaterThan(spec.width);
    for (let a = 0; a < gesamt.length; a++) {
      for (let b = a + 1; b < gesamt.length; b++) {
        const r = gesamt[a]!.bounds;
        const s = gesamt[b]!.bounds;
        expect(r.x + r.w <= s.x || s.x + s.w <= r.x || r.y + r.h <= s.y || s.y + s.h <= r.y).toBe(true);
      }
    }
  });

  it('Eingang, Ausgang und NPC-Standort sind im Raum frei', () => {
    for (const i of interiors) {
      for (const p of [i.entry, i.exit]) expect(circleOverlapsAny(p.x, p.y, PLAYER.radius, i.colliders), i.id).toBe(false);
      expect(i.people).toHaveLength(3);
      for (const p of i.people) {
        expect(circleOverlapsAny(p.provider.x, p.provider.y, 6, i.colliders), p.provider.id).toBe(false);
        // Nicht auf dem Weg vom Eingang zum Ausgang und nicht auf anderen Personen
        expect(Math.hypot(p.provider.x - i.entry.x, p.provider.y - i.entry.y), p.provider.id).toBeGreaterThan(40);
        for (const q of i.people) if (q !== p) expect(Math.hypot(p.provider.x - q.provider.x, p.provider.y - q.provider.y)).toBeGreaterThan(40);
      }
    }
  });

  it('IR-1: jeder Raum hat ein eigenes Design; der Gang vor der Tür bleibt frei, alles liegt im Normrahmen', () => {
    for (const i of interiors) {
      const d = ROOM_DESIGNS[i.id];
      expect(d, i.id).toBeDefined();
      for (const [kind, u, v, w, h] of d!.furniture) {
        expect(u >= 0 && v >= 0 && u + w <= NORM.w && v + h <= NORM.d, `${i.id} ${kind}`).toBe(true);
        const inGang = u < TUERGANG.u1 && u + w > TUERGANG.u0 && v + h > TUERGANG.v0;
        expect(inGang, `${i.id} ${kind} im Türgang`).toBe(false);
      }
      for (const [kind, u, , w] of d!.decor) expect(u >= 0 && u + w <= NORM.w, `${i.id} ${kind}`).toBe(true);
    }
    // Räume unterscheiden sich in der Einrichtung
    const sig = new Set(interiors.map((i) => ROOM_DESIGNS[i.id]!.furniture.map((f) => f[0]).sort().join()));
    expect(sig.size).toBe(interiors.length);
  });

  it('IR-2: Innentür auf derselben Seite wie die Außentür; Raum hochkant bei Türen im Osten oder Westen', () => {
    for (const i of mitHaeusern) {
      for (const d of i.doors) expect(d.side, d.id).toBe(i.exitSide);
      const upright = i.exitSide === 'O' || i.exitSide === 'W';
      expect(i.floor.w).toBe(upright ? NORM.d : NORM.w);
      expect(i.floor.h).toBe(upright ? NORM.w : NORM.d);
      // Die Türöffnung liegt in der Wand auf der Türseite
      const m = i.exitMark;
      const f = i.floor;
      if (i.exitSide === 'S') expect(m.y).toBe(f.y + f.h);
      if (i.exitSide === 'N') expect(m.y + m.h).toBe(f.y);
      if (i.exitSide === 'O') expect(m.x).toBe(f.x + f.w);
      if (i.exitSide === 'W') expect(m.x + m.w).toBe(f.x);
      // Der Eingang liegt vom Ausgang aus im Raum (entgegen `exitDir`)
      expect((i.entry.x - i.exit.x) * i.exitDir.x + (i.entry.y - i.exit.y) * i.exitDir.y).toBeLessThan(0);
      for (const fu of i.furniture) expect(fu.rect.x >= f.x && fu.rect.y >= f.y && fu.rect.x + fu.rect.w <= f.x + f.w && fu.rect.y + fu.rect.h <= f.y + f.h, `${i.id} ${fu.kind}`).toBe(true);
    }
  });

  it('jede Person ist vom Eingang aus zu Fuß erreichbar und ansprechbar', () => {
    for (const i of mitHaeusern) {
      const reach = reachableInRoom(i);
      for (const p of i.people) {
        const ok = reach.some((q) => Math.hypot(q.x - p.provider.x, q.y - p.provider.y) <= PROVIDER_REACH - 4 && segmentClear(q, { x: p.provider.x, y: p.provider.y }, PLAYER.radius, i.colliders));
        expect(ok, p.provider.id).toBe(true);
      }
      // Auch der Ausgang ist erreichbar
      expect(reach.some((q) => Math.hypot(q.x - i.exit.x, q.y - i.exit.y) <= 4), i.id).toBe(true);
    }
  });

  it('Diedorf-Fixture und Karten ohne passende Gebäude erhalten keine Innenräume', () => {
    expect(deriveInteriors(undefined).interiors).toEqual([]);
    expect(deriveInteriors({ ...spec, buildings: [] }).interiors).toEqual([]);
  });
});

describe('Betreten und Verlassen (GB-1, T-1 Tür beim Draufgehen)', () => {
  it('jede Tür: Hineinlaufen, NPC ansprechen, Hinauslaufen an derselben Tür; keine Aktionstaste an Türen', () => {
    const core = new GameCore(map);
    for (const door of core.doors) {
      core.player.x = door.outside.x;
      core.player.y = door.outside.y;
      expect(core.getContextActions().map((a) => a.label), door.id).not.toContain('Betreten');
      // Stehen vor der Tür oder Aktionstaste öffnet nichts
      core.step(1 / 60, NO_INPUT);
      expect(core.interiorId).toBeNull();
      walkIn(core, door);
      expect(core.interiorId, door.id).toBe(door.interiorId);
      const room = core.currentInterior!;
      expect(core.overworldPosition()).toEqual(door.outside);
      // Keine Fahrzeuge und keine Lehrkräfte im Innenraum
      expect(core.nearbyVehicle()).toBeNull();
      // Zum NPC gehen und ansprechen
      const spot = [[0, 24], [0, -24], [-24, 0], [24, 0]]
        .map(([dx, dy]) => ({ x: room.npc.x + dx!, y: room.npc.y + dy! }))
        .find((q) => !circleOverlapsAny(q.x, q.y, PLAYER.radius, room.colliders) && segmentClear(q, room.npc, PLAYER.radius, room.colliders))!;
      core.player.x = spot.x;
      core.player.y = spot.y;
      expect(core.getContextActions()[0]?.label, room.id).toBe('Sprechen');
      core.step(1 / 60, press);
      const request = core.takeInteraction();
      expect(request?.provider.id).toBe(room.npc.id);
      expect(request?.firstDiscovery).toBe(false);
      // Verlassen
      core.player.x = room.exit.x;
      core.player.y = room.exit.y - 4;
      expect(core.getContextActions().map((a) => a.label)).not.toContain('Verlassen');
      walkOut(core);
      expect(core.interiorId).toBeNull();
      expect({ x: core.player.x, y: core.player.y }).toEqual(door.outside);
    }
  });

  it('Wände halten die Spielfigur im Raum; neben der Türöffnung führt nach unten laufen nicht hinaus', () => {
    const core = new GameCore(map);
    const door = core.doors[0]!;
    walkIn(core, door);
    const room = core.currentInterior!;
    expect(room.exitSide).toBe('S');
    core.player.x = room.floor.x + 100;
    core.player.y = room.exit.y;
    for (let i = 0; i < 120; i++) core.step(1 / 60, { ...NO_INPUT, axisY: 1 });
    expect(core.player.y).toBeLessThan(room.bounds.y + room.bounds.h);
    expect(core.interiorId).toBe(room.id);
    for (let i = 0; i < 240; i++) core.step(1 / 60, { ...NO_INPUT, axisX: -1, axisY: -1 });
    expect(core.player.x).toBeGreaterThanOrEqual(room.floor.x + PLAYER.radius - 0.001);
    expect(core.player.y).toBeGreaterThanOrEqual(room.floor.y + PLAYER.radius - 0.001);
  });

  it('seitlich an der Tür vorbeilaufen oder von ihr weg öffnet nichts', () => {
    const core = new GameCore(map);
    for (const door of core.doors) {
      const inn = inward(door);
      for (const input of [{ ...NO_INPUT, axisX: inn.axisY, axisY: inn.axisX }, { ...NO_INPUT, axisX: -inn.axisX, axisY: -inn.axisY }]) {
        core.player.x = door.outside.x;
        core.player.y = door.outside.y;
        for (let i = 0; i < 20 && core.interiorId === null; i++) core.step(1 / 60, input);
        // Seitlich kann man in eine Nachbartür laufen (z. B. Bäckerei → Eisdiele), nie durch diese Tür.
        expect(core.interiorId, door.id).not.toBe(door.interiorId);
        if (core.interiorId !== null) core.leaveInterior();
        core.step(1 / 60, NO_INPUT);
      }
    }
  });

  it('weiter gehaltene Richtung nach dem Durchgang führt nicht sofort zurück', () => {
    const core = new GameCore(map);
    for (const door of core.doors) {
      if (core.interiorId !== null) core.leaveInterior();
      core.step(1 / 60, NO_INPUT);
      core.player.x = door.outside.x;
      core.player.y = door.outside.y;
      for (let i = 0; i < 60 && core.interiorId === null; i++) core.step(1 / 60, inward(door));
      expect(core.interiorId).toBe(door.interiorId);
      // IR-2: Richtung festhalten führt weiter in den Raum hinein, nie zurück hinaus
      const room = core.currentInterior!;
      const start = { x: core.player.x, y: core.player.y };
      const inn = inward(door);
      expect(inn.axisX).toBeCloseTo(-room.exitDir.x);
      expect(inn.axisY).toBeCloseTo(-room.exitDir.y);
      for (let i = 0; i < 90; i++) core.step(1 / 60, inn);
      expect(core.interiorId, door.id).toBe(door.interiorId);
      const moved = (core.player.x - start.x) * -room.exitDir.x + (core.player.y - start.y) * -room.exitDir.y;
      expect(moved, door.id).toBeGreaterThan(8);
      // Loslassen und erneut in dieselbe Richtung: weiter in den Raum, ebenfalls nicht hinaus
      core.step(1 / 60, NO_INPUT);
      for (let i = 0; i < 30; i++) core.step(1 / 60, inn);
      expect(core.interiorId, door.id).toBe(door.interiorId);
    }
    // Nach dem Loslassen wirkt die Innentür wieder
    walkOut(core);
    expect(core.interiorId).toBeNull();
    // Hinaus mit gehaltener Richtung nach unten: bei einer Südtür steht man vor der Tür und geht weiter weg
    const south = core.doors.find((d) => Math.abs(d.outsideFacing - Math.PI / 2) < 1e-9)!;
    // Steuerung loslassen: die Türsperre der zuletzt verlassenen Tür gilt sonst weiter.
    core.step(1 / 60, NO_INPUT);
    walkIn(core, south);
    walkOut(core);
    for (let i = 0; i < 30; i++) core.step(1 / 60, { ...NO_INPUT, axisY: 1 });
    expect(core.interiorId).toBeNull();
  });

  it('im Fahrzeug gibt es kein Betreten; ohne Option `interiors` keine Türen', () => {
    const off = new GameCore(map, { interiors: false });
    expect(off.doors).toEqual([]);
    const core = new GameCore(map);
    core.mode = 'driving';
    const door = core.doors[0]!;
    core.player.x = door.outside.x;
    core.player.y = door.outside.y;
    expect(core.getInteractionTarget()).toBeNull();
  });

  it('Aufgaben-NPCs sind im Freien nicht ansprechbar, Lehrkräfte nicht im Innenraum', () => {
    const core = new GameCore(map);
    const npc = core.interiorProviders[0]!;
    core.player.x = npc.x;
    core.player.y = npc.y + 20;
    expect(core.canInteractWith(npc)).toBe(false);
    const teacher = core.providers[0]!;
    core.interiorId = core.interiors[0]!.id;
    core.player.x = teacher.x;
    core.player.y = teacher.y;
    expect(core.canInteractWith(teacher)).toBe(false);
  });
});

describe('Aufträge der Aufgaben-NPCs (GB-3, G-E1, G-E4)', () => {
  it('Haupt-NPC und Kollegin bzw. Kollege je einen Auftrag, Besuch keinen (G-E5); ohne Stern, Generatorniveau 1', () => {
    const main = AUFTRAGS_GEBAEUDE.map((b) => b.npc.id);
    // GZ-E3: in den besonderen Räumen hat die zusätzliche Person einen Auftrag, der Haupt-NPC keinen.
    const colleagues = ENTERABLE_BUILDINGS.map((b) => b.extras?.[0]?.id).filter((id): id is string => id !== undefined);
    const visitors = AUFTRAGS_GEBAEUDE.map((b) => b.extras![1]!.id);
    expect(npcMissionRecipes.map((r) => r.providerId).sort()).toEqual([...main, ...colleagues].sort());
    for (const v of visitors) expect(npcMissionRecipes.some((r) => r.providerId === v)).toBe(false);
    for (const r of npcMissionRecipes) {
      expect(r.id).toBe(npcRecipeId(r.providerId));
      // G-F1/G-F2: alle Aufträge angeboten.
      expect(r.offered).toBe(true);
      // Eigener Pool, nicht identisch mit dem des Haupt-NPCs im selben Raum
      const b = ENTERABLE_BUILDINGS.find((x) => x.extras?.[0]?.id === r.providerId);
      if (b && !b.sperrOrt) {
        const mainPool = npcMissionRecipes.find((m) => m.providerId === b.npc.id)!.pool.map((e) => e.generatorId).join();
        expect(r.pool.map((e) => e.generatorId).join()).not.toBe(mainPool);
      }
      expect(r.awardsStar).toBe(false);
      expect(r.stage).toBe(1);
      expect(r.pool.every((e) => e.generatorLevel === 1)).toBe(true);
    }
  });

  it('nutzt nur Generatorfamilien, die auch ein Lehrkraft-Auftrag der Stufe 1 nutzt', () => {
    const teacherPool = new Set(missionRecipes.filter((r) => r.offered).flatMap((r) => r.pool.map((e) => `${e.generatorId}@${e.generatorLevel}`)));
    for (const r of npcMissionRecipes) for (const e of r.pool) expect(teacherPool.has(`${e.generatorId}@${e.generatorLevel}`), `${r.id}: ${e.generatorId}`).toBe(true);
  });

  it('alle NPC-Aufträge erzeugen gültige Aufgabenfolgen in allen Größen', () => {
    for (const r of npcMissionRecipes) {
      for (const size of [3, 5, 10] as const) {
        const def = getMissionDefinition(r.id, size);
        const tasks = generateMissionTasks(def, `gb3-${r.id}-${size}`);
        expect(tasks).toHaveLength(size);
        const state = acceptMission(IDLE, def, tasks);
        expect(state.status === 'active' && state.mission.awardsStar).toBe(false);
      }
    }
  });

  it('der Dialog bietet den Auftrag an; Auswertung ohne Stern', () => {
    expect(new MissionController().getOffer('npc-baeckerei')?.title).toBe('Blechkuchen und Brüche');
    const enabled = new MissionController();
    const result = enabled.accept('npc-baeckerei', { size: 3 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const mission = result.event.mission;
    const solved = { ...mission, tasks: mission.tasks.map((t) => ({ ...t, progress: { ...t.progress, result: 'solved' as const } })) };
    expect(evaluateMission(solved)).toMatchObject({ firstAttemptCorrect: 3, xp: 30, star: false, starAvailable: false });
  });
});

describe('Weitere Personen im Innenraum (G-E5)', () => {
  it('alle drei Personen jedes Raums sind ansprechbar; Besuch ohne Angebot', () => {
    const core = new GameCore(map);
    const missions = new MissionController();
    for (const door of core.doors.filter((d) => !BESONDERE.includes(d.interiorId) && !HAUS_IDS.has(d.interiorId))) {
      if (core.interiorId !== null) core.leaveInterior();
      walkIn(core, door);
      const room = core.currentInterior!;
      for (const person of room.people) {
        // Von einer freien Seite herantreten (unten, oben, links, rechts)
        const spot = [[0, 20], [0, -20], [-20, 0], [20, 0]]
          .map(([dx, dy]) => ({ x: person.provider.x + dx!, y: person.provider.y + dy! }))
          .find((q) => !circleOverlapsAny(q.x, q.y, PLAYER.radius, room.colliders))!;
        core.player.x = spot.x;
        core.player.y = spot.y;
        core.step(1 / 60, press);
        expect(core.takeInteraction()?.provider.id, person.provider.id).toBe(person.provider.id);
      }
      expect(missions.getOffer(room.people[2]!.provider.id)).toBeNull();
    }
  });
});

describe('Besondere Räume (SM-E1)', () => {
  it('verschlossen, solange gesperrt; danach betretbar wie jede andere Tür', () => {
    const core = new GameCore(map);
    for (const id of BESONDERE) core.gesperrteRaeume.add(id);
    for (const door of core.doors.filter((d) => BESONDERE.includes(d.interiorId))) {
      walkIn(core, door);
      expect(core.interiorId, door.id).toBeNull();
      core.gesperrteRaeume.delete(door.interiorId);
      walkIn(core, door);
      expect(core.interiorId, door.id).toBe(door.interiorId);
      walkOut(core);
      expect(core.interiorId).toBeNull();
    }
  });
});
