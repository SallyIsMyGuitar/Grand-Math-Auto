// FZ-2: mehr Fahrzeuge und Fahrzeugarten in den Welten 2 bis 4.
import { describe, expect, it } from 'vitest';
import { FAHRBARE_ARTEN, OFFENE_ARTEN, VEHICLE_PARAMS, fahrzeugAnsicht, vehicleOverlapsAny, type VehicleKind } from '../../src/entities/vehicle';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { BEGEBENHEITEN_JE_WELT } from '../../src/leben/begebenheiten';
import { fahrzeugArtBild } from '../../src/scenes/pixelArt/frames';
import { VERKEHR_ANZAHL, VERKEHRSMISCHUNG } from '../../src/traffic/config';
import { TRAFFIC_KIND_MAX_SPEED } from '../../src/traffic/simulation';
import { circleOverlapsAny } from '../../src/world/collision';
import { MAP_REGISTRY } from '../../src/world/maps';
import { ZUSATZFAHRZEUGE } from '../../src/world/maps/fahrzeuge';
import { roadRect } from '../../src/world/spec/derive';
import type { Rect } from '../../src/world/types';
import { WELT_IDS, type WeltId } from '../../src/world/welten';

const DT = 1 / 60;
const karte = (w: WeltId) => MAP_REGISTRY.find((e) => e.key === w)!.load();
const NEUE_WELTEN = ['termstadt', 'achsenburg', 'wurzelburg'] as const;
const arten = (w: WeltId): Set<VehicleKind> => new Set([...karte(w).data.vehicles.map((v) => v.kind ?? 'kleinwagen'), ...VERKEHRSMISCHUNG[w]]);

describe('FZ-2 Arten und Mengen', () => {
  it('jede Welt behält die Arten der vorigen und bringt neue dazu: 5, 8, 11, 15', () => {
    const je = WELT_IDS.map(arten);
    expect(je.map((a) => a.size)).toEqual([5, 8, 11, 15]);
    for (let i = 1; i < je.length; i++) for (const a of je[i - 1]!) expect(je[i]!.has(a), `${WELT_IDS[i]}: ${a}`).toBe(true);
  });

  it('Verkehr 20, 32, 40, 48 und fahrbar 16, 26, 30, 34; die Mischung ist im Verkehr vollständig vertreten', () => {
    expect(WELT_IDS.map((w) => karte(w).data.vehicles.length)).toEqual([16, 26, 30, 34]);
    for (const w of WELT_IDS) {
      const cars = new GameCore(karte(w), { traffic: true }).traffic!.cars;
      expect(cars, w).toHaveLength(VERKEHR_ANZAHL[w]);
      expect(new Set(cars.map((c) => c.kind)), w).toEqual(new Set(VERKEHRSMISCHUNG[w]));
    }
    expect(WELT_IDS.map((w) => VERKEHR_ANZAHL[w])).toEqual([20, 32, 40, 48]);
  });

  it('offene Fahrzeuge zeigen die Spielfigur nur beim Fahren und fahren nicht im Verkehr', () => {
    expect(fahrzeugAnsicht('motorroller', false)).toBe('motorroller-leer');
    expect(fahrzeugAnsicht('motorroller', true)).toBe('motorroller');
    expect(fahrzeugAnsicht('wohnmobil', false)).toBe('wohnmobil');
    for (const w of WELT_IDS) for (const a of OFFENE_ARTEN) expect(VERKEHRSMISCHUNG[w] as readonly string[]).not.toContain(a);
  });

  it('Pixel-Stil zeigt für neue Arten ein vorhandenes Bild', () => {
    for (const a of Object.keys(VEHICLE_PARAMS) as VehicleKind[]) expect(fahrzeugArtBild(a, 0, 'blau')).toMatch(/^shared_veh_(kleinwagen-blau|lieferwagen|bus|traktor|fahrrad)_r00$/);
  });
});

describe.each(NEUE_WELTEN)('FZ-2 Standorte in %s', (w) => {
  const map = karte(w);
  const spec = map.spec!;
  const core = new GameCore(map, { traffic: true });
  const neu = ZUSATZFAHRZEUGE[w].map((s) => core.vehicles.find((v) => v.id === s.id)!);

  it('Kennungen eindeutig, alle frei von Hindernissen und voneinander', () => {
    expect(new Set(core.vehicles.map((v) => v.id)).size).toBe(core.vehicles.length);
    for (const v of neu) {
      const p = VEHICLE_PARAMS[v.kind];
      expect(vehicleOverlapsAny(v.x, v.y, v.heading, map.vehicleColliders, p), v.id).toBe(false);
      for (const o of core.vehicles) if (o !== v) expect(Math.hypot(o.x - v.x, o.y - v.y), `${v.id}/${o.id}`).toBeGreaterThanOrEqual(56);
    }
  });

  it('Abstand zu Lehrkräften, Orten, Türen und Begebenheiten; nicht auf Straße, Gehweg, Platz oder Ausstattung', () => {
    const tueren = core.interiors.flatMap((i) => i.doors.map((d) => ({ id: d.id, ...d.outside })));
    expect(tueren.length).toBeGreaterThan(5);
    const punkte = [...map.data.providers, ...spec.places!, ...tueren, ...BEGEBENHEITEN_JE_WELT[w].flatMap((b) => [{ id: b.id, x: b.person.x, y: b.person.y }, { id: b.id, x: b.ziel.x, y: b.ziel.y }])];
    const flaechen: { id: string; rect: Rect }[] = [
      ...spec.roads!.map((r) => {
        const q = roadRect(r), m = r.sidewalks === 'both' ? 16 : 0;
        return { id: r.id, rect: { x: q.x - m, y: q.y - m, w: q.w + 2 * m, h: q.h + 2 * m } };
      }),
      ...spec.turnAreas!, ...spec.plazas!, ...spec.decorations!,
    ];
    for (const s of ZUSATZFAHRZEUGE[w]) {
      const v = core.vehicles.find((q) => q.id === s.id)!;
      for (const p of punkte) expect(Math.hypot(p.x - v.x, p.y - v.y), `${v.id}/${p.id}`).toBeGreaterThan(40);
      if ('parkingId' in s) continue; // Stellplätze gehören schon zur Karte
      const { length, width } = VEHICLE_PARAMS[v.kind];
      const [bw, bh] = v.heading === 0 ? [length, width] : [width, length];
      for (const { id, rect: q } of flaechen) expect(q.x < v.x + bw / 2 && q.x + q.w > v.x - bw / 2 && q.y < v.y + bh / 2 && q.y + q.h > v.y - bh / 2, `${v.id}/${id}`).toBe(false);
    }
  });

  it('man kann einsteigen, losfahren und bis zu einer Straße kommen', () => {
    const G = 16;
    const strassen = spec.roads!.filter((r) => r.roadClass !== 'fussgaenger' && r.roadClass !== 'feldweg').map(roadRect);
    for (const v of neu) {
      expect(core.usableAccessPoints(v).length, v.id).toBeGreaterThan(0);
      const r = VEHICLE_PARAMS[v.kind].width / 2 + 2;
      const gesehen = new Set<string>();
      const offen: [number, number][] = [[Math.round(v.x / G), Math.round(v.y / G)]];
      let da = false;
      while (offen.length && !da) {
        const [i, j] = offen.pop()!;
        const k = `${i},${j}`;
        if (gesehen.has(k)) continue;
        gesehen.add(k);
        if (circleOverlapsAny(i * G, j * G, r, map.vehicleColliders)) continue;
        da = strassen.some((q) => i * G > q.x && i * G < q.x + q.w && j * G > q.y && j * G < q.y + q.h);
        offen.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
      }
      expect(da, v.id).toBe(true);
    }
  });

  it('zehn Minuten Verkehr: alle kommen voran, Tempogrenzen gelten, keine Durchdringung ohne Sicherheitsventil', () => {
    const sim = new GameCore(karte(w), { traffic: true, trafficSeed: 'fz2', pedestrians: false, football: false, leben: false, begebenheiten: false });
    const cars = sim.traffic!.cars;
    const weg = cars.map(() => 0);
    const vorher = cars.map((c) => ({ x: c.x, y: c.y }));
    let zuNah = 0;
    for (let i = 0; i < 600 * 60; i++) {
      sim.step(DT, NO_INPUT);
      if (i % 30) continue;
      cars.forEach((c, k) => {
        weg[k]! += Math.hypot(c.x - vorher[k]!.x, c.y - vorher[k]!.y);
        vorher[k] = { x: c.x, y: c.y };
        if (c.speed > TRAFFIC_KIND_MAX_SPEED[c.kind] + 1e-6) throw new Error(`${c.id} zu schnell`);
        for (let m = k + 1; m < cars.length; m++) if (Math.hypot(c.x - cars[m]!.x, c.y - cars[m]!.y) < c.halfW + cars[m]!.halfW - 4) zuNah++;
      });
    }
    // Termstadt: An zwei engen Einmündungen (Tunnelstraße, Ostbrücke) löst wie schon mit 25 Fahrzeugen gelegentlich das
    // Sicherheitsventil eine Blockade; dabei fahren zwei Fahrzeuge kurz ineinander (je Zählung 0,5 s).
    expect(zuNah).toBeLessThanOrEqual(w === 'termstadt' ? 40 : 0);
    // Im Mittel mindestens 12 px/s, auch der langsamste (Traktor) und an Ampeln
    weg.forEach((s, k) => expect(s, `${cars[k]!.id} ${cars[k]!.kind}`).toBeGreaterThan(7200));
  }, 120_000);
});

describe('FZ-2 Fahrwerte', () => {
  it('jede fahrbare Art fährt an, bleibt unter ihrer Höchstgeschwindigkeit und unter der Grenze gegen Durchdringung', () => {
    const gesehen = new Set<VehicleKind>();
    const core = new GameCore(karte('wurzelburg'));
    for (const v of core.vehicles) {
      if (gesehen.has(v.kind)) continue;
      gesehen.add(v.kind);
      const c = new GameCore(karte('wurzelburg'));
      const auto = c.vehicles.find((q) => q.id === v.id)!;
      const p = c.usableAccessPoints(auto)[0]!;
      c.player.x = p.x;
      c.player.y = p.y;
      c.step(DT, { ...NO_INPUT, action1Pressed: true });
      expect(c.activeVehicleId, v.id).toBe(v.id);
      c.step(DT, NO_INPUT);
      let top = 0;
      for (let i = 0; i < 120; i++) {
        c.step(DT, { ...NO_INPUT, action2Held: true });
        top = Math.max(top, Math.abs(auto.speed));
      }
      expect(top, v.id).toBeGreaterThan(30);
      expect(top, v.id).toBeLessThanOrEqual(VEHICLE_PARAMS[v.kind].maxSpeed + 1e-6);
    }
    expect([...gesehen].sort()).toEqual([...FAHRBARE_ARTEN].sort());
    // Dünnste Hindernisse sind 8 px stark: ein Schritt bleibt darunter
    for (const a of FAHRBARE_ARTEN) expect(VEHICLE_PARAMS[a].maxSpeed / 60).toBeLessThan(5);
  });
});
