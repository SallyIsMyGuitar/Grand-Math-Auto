// HB-1: zusätzliche begehbare Häuser (src/interiors/haeuser.ts): Räume, Türen, Personen und Aufträge.
import { describe, expect, it } from 'vitest';
import { PLAYER, PROVIDER_REACH } from '../../src/config';
import { deriveInteriors, ENTERABLE_HAEUSER, HAEUSER, NORM, TUERGANG, type Interior } from '../../src/interiors';
import { RAEUME_HAEUSER } from '../../src/interiors/roomsHaeuser';
import { generateMissionTasks, getMissionDefinition, MissionController, npcRecipeId } from '../../src/missions';
import { FASSADE_HALB, FASSADE_TIEFE, MATTE, tuerRechteck } from '../../src/scenes/tuerOptik';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../src/world/analysis/pedestrian';
import { circleOverlapsAny, segmentClear } from '../../src/world/collision';
import { MAP_REGISTRY } from '../../src/world/maps';
import type { Rect } from '../../src/world/types';

const schneidet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const innen = (a: Rect, b: Rect): boolean => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;

/** Vom Eingang aus erreichbare Rasterpunkte (4 px) eines Raums. */
function erreichbar(room: Interior): { x: number; y: number }[] {
  const offen = [{ x: room.entry.x, y: room.entry.y }];
  const gesehen = new Set([`${room.entry.x},${room.entry.y}`]);
  for (let i = 0; i < offen.length; i++) {
    const p = offen[i]!;
    for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]] as const) {
      const q = { x: p.x + dx, y: p.y + dy };
      const k = `${q.x},${q.y}`;
      if (gesehen.has(k) || circleOverlapsAny(q.x, q.y, PLAYER.radius, room.colliders)) continue;
      gesehen.add(k);
      offen.push(q);
    }
  }
  return offen;
}

describe('Räume der Häuser (HB-1)', () => {
  it('Einrichtung liegt im Normrahmen, überschneidet sich nicht und lässt den Gang vor der Tür frei', () => {
    const fehler: string[] = [];
    for (const [id, d] of Object.entries(RAEUME_HAEUSER)) {
      const r = d.furniture.map(([kind, x, y, w, h]) => ({ kind, x, y, w, h }));
      for (const f of r) {
        if (f.x < 0 || f.y < 0 || f.x + f.w > NORM.w || f.y + f.h > NORM.d) fehler.push(`${id} ${f.kind}: außerhalb`);
        if (f.x < TUERGANG.u1 && f.x + f.w > TUERGANG.u0 && f.y + f.h > TUERGANG.v0) fehler.push(`${id} ${f.kind}: im Türgang`);
      }
      r.forEach((a, i) => r.slice(i + 1).forEach((b) => { if (schneidet(a, b)) fehler.push(`${id}: ${a.kind} auf ${b.kind}`); }));
      for (const [kind, u, , w] of d.decor) if (u < 0 || u + w > NORM.w) fehler.push(`${id} ${kind}: außerhalb`);
    }
    expect(fehler).toEqual([]);
  });

  it('jedes Haus hat eine eigene ID, eine Einrichtung sowie zwei oder drei Personen mit Namen und Text', () => {
    expect(new Set(HAEUSER.map((h) => h.id)).size).toBe(HAEUSER.length);
    expect(new Set(HAEUSER.map((h) => h.bau)).size).toBe(HAEUSER.length);
    const personen = HAEUSER.flatMap((h) => h.personen);
    expect(new Set(personen.map((p) => p.id)).size).toBe(personen.length);
    for (const h of ENTERABLE_HAEUSER) {
      expect(h.design, `${h.id}: Raum unbekannt`).toBeDefined();
      expect([1, 2], h.id).toContain(h.extras!.length);
      for (const p of [h.npc, ...h.extras!]) {
        expect(p.displayName.length, p.id).toBeGreaterThan(2);
        expect(p.greeting, p.id).toMatch(/[.!?)“]$/);
        expect(p.greeting.length, p.id).toBeLessThanOrEqual(170);
      }
    }
  });
});

describe.each([...new Set(HAEUSER.map((h) => h.welt))])('Häuser in %s (HB-1)', (welt) => {
  const map = MAP_REGISTRY.find((m) => m.key === welt)!.load();
  const spec = map.spec!;
  const { interiors, errors } = deriveInteriors(spec);
  const haeuser = HAEUSER.filter((h) => h.welt === welt);
  const raeume = haeuser.map((h) => interiors.find((i) => i.id === h.id));
  const gebaeude = new Map(spec.buildings!.map((b) => [b.id, b]));

  it('jedes Haus steht auf der Karte und trägt seine Beschriftung', () => {
    expect(errors).toEqual([]);
    for (const h of haeuser) expect(gebaeude.get(h.bau)?.style?.label, h.bau).toBe(h.label);
    expect(raeume.every((r) => r !== undefined)).toBe(true);
  });

  it('Türen sind zu Fuß erreichbar, liegen ganz am Gebäude und halten Abstand zu Lehrkräften und anderen Türen', () => {
    const reach = pedestrianReach(map, map.data.spawn, buildPedestrianGrid(map));
    const alle = interiors.flatMap((i) => i.doors);
    const fehler: string[] = [];
    for (const d of raeume.flatMap((r) => r!.doors)) {
      if (!pedestrianCanStandAt(reach, d.outside)) fehler.push(`${d.id}: nicht erreichbar`);
      if (circleOverlapsAny(d.outside.x, d.outside.y, PLAYER.radius, map.playerColliders)) fehler.push(`${d.id}: Platz vor der Tür verstellt`);
      if (!innen(tuerRechteck(d, -FASSADE_HALB, -FASSADE_TIEFE, FASSADE_HALB, 0), gebaeude.get(d.buildingId)!.rect)) fehler.push(`${d.id}: Fassade ragt über`);
      const matte = tuerRechteck(d, MATTE.u0, MATTE.v0, MATTE.u1, MATTE.v1);
      for (const b of spec.buildings!) if (schneidet(matte, b.rect)) fehler.push(`${d.id}: Matte unter ${b.id}`);
      for (const p of map.data.providers) if (Math.hypot(p.x - d.outside.x, p.y - d.outside.y) < 40) fehler.push(`${d.id}: ${p.id} steht davor`);
      for (const e of alle) if (e.id !== d.id && Math.hypot(e.outside.x - d.outside.x, e.outside.y - d.outside.y) < 40) fehler.push(`${d.id}: zu nah an ${e.id}`);
    }
    expect(fehler).toEqual([]);
  });

  it('alle Personen stehen frei, mit Abstand und sind vom Eingang aus ansprechbar', () => {
    const fehler: string[] = [];
    for (const [i, r] of raeume.entries()) {
      const punkte = erreichbar(r!);
      expect(r!.people, r!.id).toHaveLength(haeuser[i]!.personen.length);
      for (const { provider: p } of r!.people) {
        if (circleOverlapsAny(p.x, p.y, 6, r!.colliders)) fehler.push(`${r!.id} ${p.id}: im Möbel`);
        if (Math.hypot(p.x - r!.entry.x, p.y - r!.entry.y) <= 40) fehler.push(`${r!.id} ${p.id}: im Eingang`);
        for (const { provider: q } of r!.people) if (q !== p && Math.hypot(p.x - q.x, p.y - q.y) <= 40) fehler.push(`${p.id}: zu nah an ${q.id}`);
        if (!punkte.some((q) => Math.hypot(q.x - p.x, q.y - p.y) <= PROVIDER_REACH - 4 && segmentClear(q, p, PLAYER.radius, r!.colliders))) fehler.push(`${r!.id} ${p.id}: nicht ansprechbar`);
      }
    }
    expect(fehler).toEqual([]);
  });

  it('Betriebe bieten einen lösbaren Auftrag ohne Stern an, Wohnhäuser nur Gespräche', () => {
    const missionen = new MissionController();
    for (const h of haeuser) {
      const [haupt, ...weitere] = h.personen;
      for (const p of weitere) expect(missionen.getOffer(p.id), p.id).toBeNull();
      if (!h.auftrag) {
        expect(missionen.getOffer(haupt!.id), h.id).toBeNull();
        continue;
      }
      expect(missionen.getOffer(haupt!.id)?.title, h.id).toBe(h.auftrag.title);
      const def = getMissionDefinition(npcRecipeId(haupt!.id), 10);
      expect(def.awardsStar).toBe(false);
      expect(def.description, h.id).not.toMatch(/M0\d-/);
      expect(generateMissionTasks(def, `haus-${h.id}`), h.id).toHaveLength(10);
    }
  });
});
