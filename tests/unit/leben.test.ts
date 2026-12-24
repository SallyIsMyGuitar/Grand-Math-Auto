import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT, type InputFrame } from '../../src/game/core';
import { FeldTraktor, TIER_WERTE, VogelSim } from '../../src/leben';
import { PFLUG_BAHN, TRAKTOR_SPEED } from '../../src/leben/traktor';
import { ZUG_TAKT, ZugSim } from '../../src/leben/zug';
import { circleOverlapsAny } from '../../src/world/collision';
import { MAP_REGISTRY } from '../../src/world/maps';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim';
import { roadRect } from '../../src/world/spec/derive';

const DT = 1 / 60;
const zahlenheim = () => MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();
const frame = (p: Partial<InputFrame>): InputFrame => ({ ...NO_INPUT, ...p });

describe('BE-1 Traktor auf dem Acker', () => {
  it('pflügt Bahn für Bahn, bleibt im Acker, bewegt sich stetig und beginnt nach dem Acker neu', () => {
    const acker = { x: 0, y: 0, w: 200, h: 120 };
    const t = new FeldTraktor('t', acker);
    let px = t.x;
    let py = t.y;
    let durchgaenge = 0;
    let warVoll = false;
    for (let i = 0; i < 60 * 600; i++) {
      t.step(DT, []);
      expect(Math.hypot(t.x - px, t.y - py)).toBeLessThanOrEqual(TRAKTOR_SPEED * DT + 1e-6);
      for (const k of t.kreise()) {
        expect(k.x).toBeGreaterThanOrEqual(acker.x);
        expect(k.x).toBeLessThanOrEqual(acker.x + acker.w);
        expect(k.y - k.r).toBeGreaterThanOrEqual(acker.y - 1);
        expect(k.y + k.r).toBeLessThanOrEqual(acker.y + acker.h + 1);
      }
      const n = Math.floor((acker.w - 64) / PFLUG_BAHN) + 1;
      if (t.furchen.length === n) warVoll = true;
      if (warVoll && t.furchen.length === 0) {
        durchgaenge++;
        warVoll = false;
        expect(t.alteFurchen.length).toBe(n);
      }
      px = t.x;
      py = t.y;
    }
    expect(durchgaenge).toBeGreaterThanOrEqual(2);
  });

  it('hält vor einem Hindernis auf seiner Bahn und fährt danach weiter', () => {
    const t = new FeldTraktor('t', { x: 0, y: 0, w: 200, h: 400 });
    for (let i = 0; i < 60; i++) t.step(DT, []);
    const vor = { x: t.x, y: t.y + 30, r: 8 };
    const y0 = t.y;
    for (let i = 0; i < 120; i++) t.step(DT, [vor]);
    expect(t.y).toBeCloseTo(y0, 6);
    expect(t.wartet).toBe(true);
    for (let i = 0; i < 60; i++) t.step(DT, []);
    expect(t.y).toBeGreaterThan(y0 + 20);
  });
});

describe('BE-1 Leben am Ortsrand in Zahlenheim', () => {
  it('Traktor, 4 Kühe, 6 Schafe, 8 Enten (5 im Weiher, 3 im Stadtparkteich) und 1 Hund; im Spiel an, ohne Option wie der Verkehr aus', () => {
    const core = new GameCore(zahlenheim(), { traffic: true });
    expect(core.leben!.traktoren).toHaveLength(1);
    const anzahl = (a: string) => core.leben!.tiere.tiere.filter((t) => t.art === a).length;
    expect([anzahl('kuh'), anzahl('schaf'), anzahl('ente'), anzahl('hund')]).toEqual([4, 6, 8, 1]);
    expect(new GameCore(zahlenheim()).leben).toBeNull();
  });

  it('Gebiete der Landtiere und Acker des Traktors liegen auf keiner Straße und keinem Weg', () => {
    const core = new GameCore(zahlenheim(), { traffic: true });
    const spec = buildZahlenheimSpec();
    const strassen = spec.roads!.map((r) => roadRect(r));
    const ov = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const gebiete = [...core.leben!.tiere.tiere.filter((t) => t.art !== 'hund' && t.art !== 'ente').map((t) => t.gebiet), core.leben!.traktoren[0]!.acker];
    for (const g of gebiete) for (const s of strassen) expect(ov(g, s)).toBe(false);
  });

  it('20 Minuten: Tiere bleiben in ihrem Gebiet, Landtiere nie in festen Hindernissen, Traktor nie in festen Hindernissen', () => {
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'be1' });
    const leben = core.leben!;
    const start = leben.tiere.tiere.map((t) => ({ x: t.x, y: t.y }));
    for (let i = 0; i < 20 * 60 * 60; i++) {
      core.step(DT, NO_INPUT);
      if (i % 30 !== 0) continue;
      for (const t of leben.tiere.tiere) {
        const r = TIER_WERTE[t.art].radius;
        const g = t.gebiet;
        expect(t.x).toBeGreaterThanOrEqual(g.x + r - 1e-6);
        expect(t.x).toBeLessThanOrEqual(g.x + g.w - r + 1e-6);
        expect(t.y).toBeGreaterThanOrEqual(g.y + r - 1e-6);
        expect(t.y).toBeLessThanOrEqual(g.y + g.h - r + 1e-6);
        if (t.art !== 'ente') expect(circleOverlapsAny(t.x, t.y, r, core.map.playerColliders)).toBe(false);
      }
      for (const k of leben.traktoren[0]!.kreise()) expect(circleOverlapsAny(k.x, k.y, k.r - 1, core.map.playerColliders)).toBe(false);
    }
    // Alle Tiere haben sich bewegt.
    leben.tiere.tiere.forEach((t, i) => expect(Math.hypot(t.x - start[i]!.x, t.y - start[i]!.y) + t.walked).toBeGreaterThan(10));
    expect(leben.traktoren[0]!.furchen.length + leben.traktoren[0]!.alteFurchen.length).toBeGreaterThan(5);
  }, 120_000);

  it('deterministisch bei gleichem Seed', () => {
    const lauf = () => {
      const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'det' });
      for (let i = 0; i < 3 * 60 * 60; i++) core.step(DT, NO_INPUT);
      return [...core.leben!.tiere.tiere.map((t) => [t.x, t.y]), [core.leben!.traktoren[0]!.x, core.leben!.traktoren[0]!.y]];
    };
    expect(lauf()).toEqual(lauf());
  }, 60_000);

  it('Kühe sind ansprechbar, bleiben stehen und schauen zur Spielfigur', () => {
    const core = new GameCore(zahlenheim(), { traffic: true });
    const kuh = core.leben!.tiere.tiere.find((t) => t.art === 'kuh')!;
    core.player.x = kuh.x - 22;
    core.player.y = kuh.y;
    const ziel = core.getInteractionTarget();
    expect(ziel?.kind).toBe('provider');
    if (ziel?.kind !== 'provider') return;
    expect(ziel.provider.displayName).toMatch(/^Kuh /);
    expect(ziel.provider.greeting).toMatch(/Mu/);
    core.step(DT, frame({ action1Pressed: true }));
    expect(core.takeInteraction()?.provider.id).toBe(ziel.provider.id);
    expect(kuh.talk).toBeGreaterThan(0);
  });

  it('Traktor hält vor der Spielfigur', () => {
    const core = new GameCore(zahlenheim(), { traffic: true });
    const t = core.leben!.traktoren[0]!;
    for (let i = 0; i < 60; i++) core.step(DT, NO_INPUT);
    core.player.x = t.x + Math.cos(t.heading) * 34;
    core.player.y = t.y + Math.sin(t.heading) * 34;
    const vorher = { x: t.x, y: t.y };
    for (let i = 0; i < 120; i++) core.step(DT, NO_INPUT);
    expect(Math.hypot(t.x - vorher.x, t.y - vorher.y)).toBeLessThan(1);
  });
});

describe('BE-2 Zug an der Ostseite', () => {
  it('fährt im Takt abwechselnd nach Süden und Norden auf dem stadtseitigen Gleis; Warnlichter nur vor und während der Durchfahrt', () => {
    const z = new ZugSim({ x: 4832, y: 320, w: 288, h: 3232 }, 2064);
    expect(z.gleise).toEqual([4927, 5023]);
    const fahrten: { x: number; richtung: number }[] = [];
    let warnDauer = 0;
    let warnMitZugImUebergang = false;
    for (let i = 0; i < 60 * (ZUG_TAKT * 2 + 30); i++) {
      const vorher = z.zug;
      z.step(DT);
      if (z.zug && !vorher) fahrten.push({ x: z.zug.x, richtung: z.zug.richtung });
      if (z.warnung()) {
        warnDauer += DT;
        const t = z.teile();
        if (t.some((p) => Math.abs(p.y - 2064) < p.laenge / 2)) warnMitZugImUebergang = true;
      }
      if (!z.zug) expect(z.warnung()).toBe(false);
    }
    expect(fahrten).toEqual([{ x: 4927, richtung: 1 }, { x: 4927, richtung: -1 }, { x: 4927, richtung: 1 }]);
    expect(warnMitZugImUebergang).toBe(true);
    // Je Durchfahrt: Annäherung (700 px) plus Zuglänge, bei 210 px/s also gut 4,5 s.
    expect(warnDauer).toBeGreaterThan(3 * 4);
    expect(warnDauer).toBeLessThan(3 * 6);
  });

  it('Zahlenheim: Zug auf dem Bahndamm, Übergang auf Höhe der Bahnhofstraße', () => {
    const core = new GameCore(zahlenheim(), { traffic: true });
    expect(core.leben!.zug!.uebergangY).toBe(2064);
  });
});

describe('BE-3 Vögel und Fische', () => {
  it('ein Schwarm fliegt auf, wenn die Spielfigur nahe kommt, und landet später auf einem anderen freien Platz', () => {
    const plaetze = [{ x: 0, y: 0, w: 200, h: 200 }, { x: 1000, y: 0, w: 200, h: 200 }, { x: 0, y: 1000, w: 200, h: 200 }];
    const sim = new VogelSim(plaetze, 2, 'v');
    const s = sim.schwaerme[0]!;
    expect(s.zustand).toBe('sitzt');
    const v = s.voegel[0]!;
    sim.step(DT, [{ x: v.x + 30, y: v.y }]);
    expect(s.zustand).toBe('fliegt');
    const alt = s.platz;
    let gelandet = false;
    for (let i = 0; i < 60 * 60 && !gelandet; i++) {
      sim.step(DT, [{ x: 100, y: 100 }]);
      if (s.zustand === 'sitzt') gelandet = true;
    }
    expect(gelandet).toBe(true);
    expect(s.platz).not.toBe(alt);
    expect(s.platz).not.toBe(sim.schwaerme[1]!.platz);
    for (const q of s.voegel) {
      const r = plaetze[s.platz]!;
      expect(q.h).toBe(0);
      expect(q.x >= r.x && q.x <= r.x + r.w && q.y >= r.y && q.y <= r.y + r.h).toBe(true);
    }
  });

  it('Zahlenheim: 4 Schwärme zu je 5 Vögeln; im Weiher springen regelmäßig Fische', () => {
    const core = new GameCore(zahlenheim(), { traffic: true });
    expect(core.leben!.voegel.schwaerme.map((s) => s.voegel.length)).toEqual([5, 5, 5, 5]);
    const fische = core.leben!.fische!;
    let spruenge = 0;
    for (let i = 0; i < 60 * 60; i++) {
      const vor = fische.spruenge.length;
      core.step(DT, NO_INPUT);
      if (fische.spruenge.length > vor) spruenge++;
      for (const s of fische.spruenge) {
        const w = fische.wasser;
        expect(s.x > w.x && s.x < w.x + w.w && s.y > w.y && s.y < w.y + w.h).toBe(true);
      }
    }
    expect(spruenge).toBeGreaterThanOrEqual(6);
    expect(spruenge).toBeLessThanOrEqual(20);
  });
});
