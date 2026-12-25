// BS-2: Belohnungsspiele in Achsenburg – Lage, Regeln und Testfahrten mit echter Physik auf der echten Karte.
import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT, type InputFrame } from '../../src/game/core';
import { MAP_REGISTRY } from '../../src/world/maps';
import { vehicleHardColliders } from '../../src/world/worldMap';
import { circleOverlapsAny } from '../../src/world/collision';
import { PLAYER } from '../../src/config';
import { type VehicleState } from '../../src/entities/vehicle';
import { BALLON_ANZAHL, BALLON_DAUER, BALLON_MEDAILLEN, BALLONJAGD, BallonLauf, FLUGFELDER } from '../../src/belohnung/achsenburg/ballonjagd';
import { KISTEN, PRESSE, TRAUBEN_ZEITEN, TraubenLauf, TRAUBENLESE } from '../../src/belohnung/achsenburg/traubenlese';
import { durchfahren, HUETCHEN, HUETCHEN_R, HUETCHEN_ZEITEN, HUETCHENKURS, HuetchenLauf, STRAFE_S, TORE } from '../../src/belohnung/achsenburg/huetchenkurs';
import type { EigeneMeldung, EigenerLauf, LaufSchritt, Punkt } from '../../src/belohnung/spielart';
import { DT, fahreAuf } from './belohnung-fahrer';

const map = MAP_REGISTRY.find((e) => e.key === 'achsenburg')!.load();
const hart = vehicleHardColliders(map);
const lage = (core: GameCore): LaufSchritt => {
  const v = core.activeVehicle ?? null;
  return { dt: DT, core, fahrzeug: v, x: v?.x ?? core.player.x, y: v?.y ?? core.player.y, beruehrt: core.touchingObstacle };
};
const attrappe = (kind: VehicleState['kind'], x: number, y: number, speed = 0, heading = 0): LaufSchritt => ({ dt: DT, core: null as unknown as GameCore, fahrzeug: { id: 'x', kind, x, y, heading, speed }, x, y, beruehrt: false });
type Ende = Extract<EigeneMeldung, { art: 'ende' }>;

/** Spielt bis zum Ende; liefert Ergebnis und Zahl der Schritte mit Hindernisberührung. */
function spiele(core: GameCore, lauf: EigenerLauf, eingabe: () => InputFrame): { ende: Ende | null; beruehrt: number } {
  let beruehrt = 0;
  for (let t = 0; t < 180 * 60; t++) {
    core.step(DT, eingabe());
    if (core.touchingObstacle) beruehrt++;
    for (const m of lauf.schritt(lage(core))) if (m.art === 'ende') return { ende: m, beruehrt };
  }
  return { ende: null, beruehrt };
}

describe('Ballonjagd', () => {
  it('Ballons treiben nur über freien Flächen und sind überall erreichbar', () => {
    for (const f of FLUGFELDER) {
      for (let x = f.x; x <= f.x + f.w; x += 5) for (let y = f.y; y <= f.y + f.h; y += 5) {
        expect(circleOverlapsAny(x, y, PLAYER.radius, map.playerColliders), `${x},${y}`).toBe(false);
      }
    }
  });

  it('ohne Bewegung endet der Lauf nach einer Minute ohne Medaille', () => {
    const lauf = new BallonLauf('still', BALLON_MEDAILLEN);
    const weg = { ...attrappe('quad', 0, 0), fahrzeug: null };
    let ende: Ende | undefined;
    for (let i = 0; i < 61 * 60 && !ende; i++) {
      ende = lauf.schritt(weg).find((m): m is Ende => m.art === 'ende');
      const gewoehnlich = lauf.ballons.filter((b) => !b.gold);
      expect(gewoehnlich).toHaveLength(BALLON_ANZAHL);
      for (const b of lauf.ballons) expect(FLUGFELDER.some((f) => b.x >= f.x && b.x <= f.x + f.w && b.y >= f.y && b.y <= f.y + f.h)).toBe(true);
    }
    expect(lauf.zeit).toBeCloseTo(BALLON_DAUER, 1);
    expect(ende).toMatchObject({ medaille: null, wert: 0 });
  });

  it('Fangen zählt einen Punkt, goldene drei; sofort steigt ein neuer auf', () => {
    const lauf = new BallonLauf('fang', BALLON_MEDAILLEN);
    const auf = (p: Punkt) => lauf.schritt({ ...attrappe('quad', p.x, p.y), fahrzeug: null });
    const vorher = lauf.ballons.map((b) => b.nr);
    expect(auf(lauf.ballons[0]!)).toContainEqual({ art: 'zwischen', klang: 'ballon', tempo: 1 });
    expect(lauf.punkte).toBe(1);
    expect(lauf.ballons.some((b) => !vorher.includes(b.nr))).toBe(true);
    for (let i = 0; i < 12 * 60 && !lauf.ballons.some((b) => b.gold); i++) auf({ x: 0, y: 0 });
    const punkte = lauf.punkte;
    expect(auf(lauf.ballons.find((b) => b.gold)!)[0]).toMatchObject({ text: 'Goldener Ballon!' });
    expect(lauf.punkte).toBe(punkte + 3);
  });

  it('Testläufer erreicht Gold, aber nicht mühelos', () => {
    const punkte = Array.from({ length: 6 }, (_, i) => {
      const core = new GameCore(map);
      expect(core.zuFussStellen(BALLONJAGD.start)).toBe(true);
      const lauf = new BallonLauf(`test-${i}`, BALLON_MEDAILLEN);
      const laeufer = new Laeufer();
      return spiele(core, lauf, () => laeufer.eingabe(core, lauf)).ende!.wert!;
    });
    const mittel = punkte.reduce((a, b) => a + b, 0) / punkte.length;
    expect(mittel).toBeGreaterThan(BALLON_MEDAILLEN[0] * 1.1);
    expect(mittel).toBeLessThan(BALLON_MEDAILLEN[0] * 1.6);
  });
});

/** Läuft auf kürzestem Weg (Rastersuche) zum nächsten Ballon. */
class Laeufer {
  private uhr = 0;
  private richtung = { x: 0, y: 0 };
  eingabe(core: GameCore, lauf: BallonLauf): InputFrame {
    if (this.uhr-- <= 0) {
      this.uhr = 6;
      this.richtung = this.suche(core.player, lauf.ballons);
    }
    return { ...NO_INPUT, axisX: this.richtung.x, axisY: this.richtung.y };
  }
  private suche(von: Punkt, ziele: readonly Punkt[]): Punkt {
    const direkt = [...ziele].sort((a, b) => Math.hypot(a.x - von.x, a.y - von.y) - Math.hypot(b.x - von.x, b.y - von.y))[0]!;
    const d = Math.hypot(direkt.x - von.x, direkt.y - von.y);
    if (d < 40) return { x: (direkt.x - von.x) / d, y: (direkt.y - von.y) / d };
    const R = 16;
    const zelle = (p: Punkt) => `${Math.round(p.x / R)},${Math.round(p.y / R)}`;
    const ende = new Set(ziele.map(zelle));
    const start: [number, number] = [Math.round(von.x / R), Math.round(von.y / R)];
    const erste = new Map<string, [number, number]>([[start.join(), [0, 0]]]);
    const q: [number, number][] = [start];
    for (const [cx, cy] of q) {
      const weg = erste.get(`${cx},${cy}`)!;
      if (ende.has(`${cx},${cy}`)) {
        const l = Math.hypot(...weg) || 1;
        return { x: weg[0] / l, y: weg[1] / l };
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const n: [number, number] = [cx + dx, cy + dy];
        if (erste.has(n.join()) || circleOverlapsAny(n[0] * R, n[1] * R, PLAYER.radius, map.playerColliders)) continue;
        // Richtung zur Mitte der ersten Rasterzelle
        erste.set(n.join(), cx === start[0] && cy === start[1] ? [n[0] * R - von.x, n[1] * R - von.y] : weg);
        q.push(n);
      }
    }
    return { x: 0, y: 0 };
  }
}

describe('Traubenlese', () => {
  it('alle Kisten und die Presse sind mit dem Traktor erreichbar', () => {
    for (const k of [...KISTEN, PRESSE]) expect(circleOverlapsAny(k.x, k.y, 12, hart), `${k.x},${k.y}`).toBe(false);
  });

  it('Reihenfolge frei, Presse zählt erst mit allen Kisten', () => {
    const lauf = new TraubenLauf(TRAUBEN_ZEITEN);
    const auf = (p: Punkt) => lauf.schritt(attrappe('traktor', p.x, p.y, 10));
    lauf.schritt(attrappe('traktor', 0, 0));
    expect(lauf.zeit).toBe(0);
    auf(PRESSE);
    expect(lauf.offen.size).toBe(KISTEN.length);
    for (const k of [...KISTEN].reverse()) auf(k);
    expect(lauf.offen.size).toBe(0);
    expect(lauf.ziele).toEqual([{ x: PRESSE.x, y: PRESSE.y, titel: 'Alte Weinpresse' }]);
    expect(auf(PRESSE)).toMatchObject([{ art: 'ende', medaille: 3 }]);
  });

  it('Testfahrer mit guter Route schafft Gold', () => {
    const core = new GameCore(map);
    expect(core.inFahrzeugSetzen('traktor', TRAUBENLESE.start)).not.toBeNull();
    const lauf = new TraubenLauf(TRAUBEN_ZEITEN);
    const K = KISTEN;
    const weg: Punkt[] = [{ x: 5260, y: 1550 }, K[8]!, { x: 5236, y: 1010 }, K[4]!, { x: 5224, y: 940 }, { x: 5224, y: 735 }, K[0]!, K[1]!, K[2]!, { x: 6260, y: 740 }, K[3]!, { x: 6270, y: 980 }, K[5]!, { x: 5600, y: 1005 }, K[6]!, { x: 5575, y: 1262 }, K[10]!, { x: 5385, y: 1250 }, { x: 5600, y: 1290 }, K[9]!, { x: 6240, y: 1280 }, K[7]!, { x: 6290, y: 1260 }, K[11]!, { x: 6200, y: 1540 }, { x: 5870, y: 1540 }, PRESSE];
    const { ende, beruehrt } = spiele(core, lauf, () => {
      const v = core.activeVehicle!;
      while (weg.length > 1 && Math.hypot(v.x - weg[0]!.x, v.y - weg[0]!.y) < 22) weg.shift();
      return fahreAuf(core, weg[0]!);
    });
    expect(ende?.medaille).toBe(3);
    expect(beruehrt).toBe(0);
    expect(lauf.zeit * 1.1).toBeLessThan(TRAUBEN_ZEITEN[0]);
    expect(lauf.zeit * 1.4).toBeGreaterThan(TRAUBEN_ZEITEN[0]);
  });
});

describe('Hütchenkurs', () => {
  it('Hütchen und Torlinien stehen frei', () => {
    for (const h of HUETCHEN) expect(circleOverlapsAny(h.x, h.y, HUETCHEN_R, hart), `${h.x},${h.y}`).toBe(false);
    for (const t of TORE) expect(circleOverlapsAny(t.x, t.y, 14, hart), `${t.x},${t.y}`).toBe(false);
  });

  it('Tor zählt nur in Fahrtrichtung zwischen den Hütchen', () => {
    const t = { x: 100, y: 100, heading: 0, breite: 50 };
    expect(durchfahren(t, { x: 99, y: 110 }, { x: 101, y: 110 })).toBe(true);
    expect(durchfahren(t, { x: 101, y: 110 }, { x: 99, y: 110 })).toBe(false);
    expect(durchfahren(t, { x: 99, y: 130 }, { x: 101, y: 130 })).toBe(false);
  });

  it('jedes Hütchen kostet einmal Strafsekunden', () => {
    const lauf = new HuetchenLauf(HUETCHEN_ZEITEN);
    const h = HUETCHEN[0]!;
    expect(lauf.schritt(attrappe('quad', h.x, h.y, 10))).toMatchObject([{ klang: 'startschuss' }, { klang: 'huetchen' }]);
    lauf.schritt(attrappe('quad', h.x, h.y, 10));
    expect(lauf.umgefallen.size).toBe(1);
    expect(lauf.zeit).toBeCloseTo(STRAFE_S + 2 * DT);
  });

  it('Testfahrer fährt den Kurs ohne Fehler in Goldzeit', () => {
    const core = new GameCore(map);
    expect(core.inFahrzeugSetzen('quad', HUETCHENKURS.start)).not.toBeNull();
    const lauf = new HuetchenLauf(HUETCHEN_ZEITEN);
    // Insel: um den Baum herum, sonst direkt von Tor zu Tor
    const vor: Record<number, Punkt[]> = { 7: [{ x: 1400, y: 4180 }, { x: 1310, y: 4160 }], 8: [{ x: 1300, y: 4232 }, { x: 1370, y: 4230 }], 10: [{ x: 1740, y: 4180 }], 12: [{ x: 1830, y: 3965 }], 13: [{ x: 2005, y: 3968 }], 14: [{ x: 2024, y: 4100 }, { x: 1965, y: 4142 }, { x: 1950, y: 4190 }] };
    let tor = -1;
    let rest: Punkt[] = [];
    const { ende, beruehrt } = spiele(core, lauf, () => {
      const v = core.activeVehicle!;
      const t = TORE[lauf.naechstes]!;
      if (tor !== lauf.naechstes) {
        tor = lauf.naechstes;
        rest = [...(vor[tor] ?? [{ x: t.x - Math.cos(t.heading) * 24, y: t.y - Math.sin(t.heading) * 24 }])];
      }
      while (rest[0] && Math.hypot(v.x - rest[0].x, v.y - rest[0].y) < 20) rest.shift();
      return fahreAuf(core, rest[0] ?? { x: t.x + Math.cos(t.heading) * 2, y: t.y + Math.sin(t.heading) * 2 }, (tor >= 6 && tor <= 9) || tor >= 13 ? 0.5 : 0.7);
    });
    expect(ende?.medaille).toBe(3);
    expect(beruehrt).toBe(0);
    expect(lauf.umgefallen.size).toBe(0);
    expect(lauf.zeit * 1.1).toBeLessThan(HUETCHEN_ZEITEN[0]);
    expect(lauf.zeit * 1.4).toBeGreaterThan(HUETCHEN_ZEITEN[0]);
  });
});
