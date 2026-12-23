import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { ALLE_BEGEBENHEITEN, BEGEBENHEITEN_JE_WELT } from '../../src/leben/begebenheiten';
import { completeBegebenheit, decodeProgress, emptyProgress, encodeProgress, type ProgressState } from '../../src/progress';
import { BLOCK_WELTEN, sameProgress, WELT_BEGEBENHEITEN, weltBegonnen } from '../../src/progress/model';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../src/world/analysis/pedestrian';
import { resolveMapSelection } from '../../src/world/maps';

const mit = (ids: readonly string[], s: ProgressState = emptyProgress()): ProgressState => ids.reduce((z, id) => completeBegebenheit(z, id).state, s);
const zurueck = (s: ProgressState): ProgressState => {
  const r = decodeProgress(encodeProgress(s));
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};

describe('IM-4 Begebenheiten der Welten: Katalog', () => {
  it('IDs sind über alle Welten eindeutig, Titel ebenso', () => {
    expect(new Set(ALLE_BEGEBENHEITEN.map((b) => b.id)).size).toBe(24);
    expect(new Set(ALLE_BEGEBENHEITEN.map((b) => b.titel)).size).toBe(24);
  });

  for (const w of BLOCK_WELTEN) {
    describe(w, () => {
      const karte = resolveMapSelection(`?welt=${w}`).load();
      const katalog = BEGEBENHEITEN_JE_WELT[w];
      const core = new GameCore(karte, { begebenheiten: true });

      it('sechs in Codereihenfolge, höchstens ein Hund', () => {
        expect(karte.spec!.id).toBe(w);
        expect(katalog.map((b) => b.id)).toEqual([...WELT_BEGEBENHEITEN[w]]);
        expect(katalog.filter((b) => b.ding === 'hund').length).toBeLessThanOrEqual(1);
      });

      it('Personen und Ziele stehen frei, sind zu Fuß erreichbar und nicht an Türen oder Lehrkräften', () => {
        const reach = pedestrianReach(karte, karte.spec!.playerStart, buildPedestrianGrid(karte, 8));
        const tueren = (core as unknown as { doors: { outside: { x: number; y: number } }[] }).doors.map((d) => d.outside);
        const lehrkraefte = new GameCore(karte, {}).providers;
        const fehler: string[] = [];
        for (const b of katalog) {
          for (const [was, p] of [['Person', b.person], ['Ziel', b.ziel]] as const) {
            const ort = `${b.id} ${was} (${p.x},${p.y})`;
            if (!pedestrianCanStandAt(reach, p)) fehler.push(`${ort} nicht erreichbar`);
            for (const t of tueren) if (Math.hypot(t.x - p.x, t.y - p.y) <= 48) fehler.push(`${ort} an Tür ${t.x},${t.y}`);
            for (const l of lehrkraefte) if (Math.hypot(l.x - p.x, l.y - p.y) <= 60) fehler.push(`${ort} bei ${l.id}`);
          }
          if (Math.hypot(b.ziel.x - b.person.x, b.ziel.y - b.person.y) <= 300) fehler.push(`${b.id} Weg zu kurz`);
        }
        expect(fehler).toEqual([]);
      });

      it('jede lässt sich im Spielkern ansprechen und abschließen', () => {
        for (const b of katalog) {
          const c = new GameCore(karte, { begebenheiten: true });
          const ansprechen = (): void => {
            c.player.x = b.person.x;
            c.player.y = b.person.y + 24;
            const ziel = c.getInteractionTarget();
            expect(ziel?.kind === 'provider' && ziel.provider.greeting, b.id).toBe(c.begebenheiten!.satz(b.id));
            c.step(1 / 60, { ...NO_INPUT, action1Pressed: true });
            c.takeInteraction();
          };
          ansprechen();
          expect(c.begebenheiten!.zustand(b.id), b.id).toBe('laeuft');
          c.player.x = b.ziel.x;
          c.player.y = b.ziel.y;
          c.step(1 / 60, NO_INPUT);
          if (b.dank) {
            expect(c.begebenheiten!.zustand(b.id), b.id).toBe('gefunden');
            ansprechen();
          }
          expect(c.begebenheiten!.zustand(b.id), b.id).toBe('erledigt');
        }
      });
    });
  }
});

describe('IM-4 Begebenheiten der Welten: Spielstandscode', () => {
  it('jede einzeln und alle zusammen verlustfrei, je 20 XP', () => {
    for (const b of ALLE_BEGEBENHEITEN) {
      const s = mit([b.id]);
      expect(s.xp).toBe(20);
      expect(sameProgress(zurueck(s), s), b.id).toBe(true);
    }
    const alle = mit(ALLE_BEGEBENHEITEN.map((b) => b.id));
    expect(zurueck(alle).begebenheiten).toHaveLength(24);
    expect(sameProgress(zurueck(alle), alle)).toBe(true);
  });

  it('eine Begebenheit gilt als begonnene Welt, nur in ihrer Welt', () => {
    const s = mit(['ab-krone']);
    expect(BLOCK_WELTEN.filter((w) => weltBegonnen(s, w))).toEqual(['achsenburg']);
  });

  it('ohne solche Begebenheiten bleibt der Code der Version 5 bitgleich zum bisherigen Aufbau', () => {
    const basis = { ...emptyProgress(), xp: 120 };
    const s: ProgressState = { ...basis, teachers: { ...basis.teachers, 'termstadt-frau-bruchmann': { found: true, stars: [true, false, false], special: false } } };
    expect(encodeProgress(s)).toBe('GMA-0M00-F000-0000-0000-0806-0000-0000-0000-0002-0000');
    expect(sameProgress(zurueck(s), s)).toBe(true);
    expect(encodeProgress(mit(['ts-hut'], s)).length).toBeGreaterThan(encodeProgress(s).length);
  });
});
