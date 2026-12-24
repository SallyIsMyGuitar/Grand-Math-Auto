// TB: Kulissen und Personen mit festem Platz (Termstadt).
import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { TIER_WERTE } from '../../src/leben';
import { festeKulissen, KULISSEN, STATISTEN, STATIST_RADIUS } from '../../src/leben/kulissen';
import { baggerarm, tischtennisball, volleyball } from '../../src/leben/kulissenBewegung';
import { STIMMUNG } from '../../src/leben/stimmung';
import { circleOverlapsAny } from '../../src/world/collision';
import { loadWorld } from '../../src/world/loadWorld';
import { buildTermstadtSpec } from '../../src/world/maps/termstadt';
import { roadRect } from '../../src/world/spec/derive';
import type { Rect } from '../../src/world/types';

const ueberlappt = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

describe.each([['termstadt', buildTermstadtSpec]] as const)('Kulissen in %s', (welt, bauen) => {
  const spec = bauen();
  const map = loadWorld(spec);
  const core = new GameCore(map, { leben: true });
  const statisten = STATISTEN[welt]!;

  it('jede feste Kulisse steht als Hindernis auf der Karte', () => {
    const gesetzt = spec.decorations!.filter((d) => d.kind === 'kulisse').map((d) => d.rect);
    const fehlend = festeKulissen(welt).filter((r) => !gesetzt.some((g) => g.x === r.x && g.y === r.y));
    expect(fehlend).toEqual([]);
    expect(KULISSEN[welt]!.length).toBeGreaterThan(gesetzt.length);
  });

  it('Personen mit festem Platz stehen nicht in Wänden, nicht ineinander und nicht vor Türen, Lehrkräften oder Begebenheiten', () => {
    const fest = [...spec.buildings!.map((b) => b.rect), ...spec.terrain!.filter((t) => t.solid).map((t) => t.rect), ...spec.props!.map((p) => p.rect)];
    const tueren = (core as unknown as { doors: { outside: { x: number; y: number } }[] }).doors.map((d) => d.outside);
    const frei = [...tueren, ...core.providers, ...spec.places!, ...core.begebenheiten!.personen.map((b) => b.person), ...core.begebenheiten!.personen.map((b) => b.ziel)];
    const fehler: string[] = [];
    statisten.forEach((s, i) => {
      if (circleOverlapsAny(s.x, s.y, STATIST_RADIUS, fest)) fehler.push(`${i} ${s.x}/${s.y} in einer Wand`);
      for (const f of frei) if (Math.hypot(f.x - s.x, f.y - s.y) < 28) fehler.push(`${i} ${s.x}/${s.y} zu nah an ${f.x}/${f.y}`);
      for (const t of statisten.slice(i + 1)) if (Math.hypot(t.x - s.x, t.y - s.y) < 14) fehler.push(`${s.x}/${s.y} und ${t.x}/${t.y}`);
    });
    expect(fehler).toEqual([]);
  });

  it('Personen halten sich von Fahrbahnen fern und bewegen sich drei Minuten lang ohne Hindernis', () => {
    const fahrbahnen = spec.roads!.filter((r) => r.roadClass !== 'fussgaenger' && r.roadClass !== 'feldweg').map(roadRect);
    for (const h of STIMMUNG[welt]!.personen) expect(fahrbahnen.filter((f) => ueberlappt(f, h.gebiet)), h.id).toEqual([]);
    const alle = core.leben!.personen.tiere;
    for (let i = 0; i < 60 * 180; i++) {
      core.leben!.step(1 / 60, null, []);
      if (i % 20 === 0) for (const t of alle) if (circleOverlapsAny(t.x, t.y, TIER_WERTE.person.radius, map.playerColliders)) throw new Error(`${t.id} steckt bei ${t.x}/${t.y}`);
    }
    for (const t of alle) expect(t.walked, t.id).toBeGreaterThan(10);
  });
});

describe('Volleyball am Badesee', () => {
  it('fliegt ohne Sprung, wechselt die Seite und bleibt im Spielfeld', () => {
    let vor = volleyball(0);
    const seiten = new Set<number>();
    for (let s = 1; s < 640; s++) {
      const p = volleyball(s);
      expect(Math.hypot(p.x - vor.x, p.y - vor.y), `Schritt ${s}`).toBeLessThan(4);
      expect(Math.abs(p.x)).toBeLessThan(56);
      expect(Math.abs(p.y)).toBeLessThan(104);
      seiten.add(Math.sign(p.y));
      vor = p;
    }
    expect(seiten.has(1) && seiten.has(-1)).toBe(true);
  });
});

describe('Startplatz Termstadts', () => {
  it('der gerade Weg vom Start zu Frau Bruchmann bleibt frei (TB)', () => {
    const spec = buildTermstadtSpec();
    const core = new GameCore(loadWorld(spec), { leben: true });
    const ort = spec.places!.find((p) => p.id === 'ort-termstadt-frau-bruchmann')!;
    const achse = (d: number): number => (Math.abs(d) > 8 ? Math.sign(d) : 0);
    const abstand = (): number => Math.hypot(ort.x - core.player.x, ort.y - core.player.y);
    for (let i = 0; i < 60 * 20 && abstand() >= 36; i++) {
      core.step(1 / 60, { ...NO_INPUT, axisX: achse(ort.x - core.player.x), axisY: achse(ort.y - core.player.y) });
    }
    expect(abstand(), `steht bei ${core.player.x}/${core.player.y}, Ziel ${ort.x}/${ort.y}`).toBeLessThan(36);
  });
});

describe('Baustelle und Pausenhof', () => {
  it('Baggerarm und Tischtennisball bewegen sich ohne Sprung', () => {
    for (let s = 1; s < 1200; s++) {
      expect(Math.abs(baggerarm(s) - baggerarm(s - 1))).toBeLessThan(0.02);
      const [a, b] = [tischtennisball(s - 1), tischtennisball(s)];
      expect(Math.hypot(a.x - b.x, a.y - b.y), `Schritt ${s}`).toBeLessThan(3);
    }
  });
});
