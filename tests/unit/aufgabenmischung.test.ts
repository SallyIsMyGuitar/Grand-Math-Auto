// AM-1: Aufgabentypen wiederholen sich erst bei aufgebrauchtem Vorrat, das Gedächtnis der Sitzung verhindert gleiche Rechnungen.
import { describe, expect, it } from 'vitest';
import { generateTask, rechenkern } from '../../src/math';
import type { MathTask } from '../../src/math/types';
import {
  abandonMission,
  aufgabentyp,
  GEDAECHTNIS_AUFGABEN,
  generateMissionTasks,
  getMissionRecipe,
  MissionController,
  missionDefinition,
  missionRecipes,
  nextTask,
  requestHelp,
  returnToWorld,
  skipTask,
  type MissionRecipe,
  type MissionSize,
} from '../../src/missions';
import { zugangsAnbieter, zugangsRezepte } from '../../src/missions/zugang';

const typen = (tasks: readonly MathTask[]) => tasks.map(aufgabentyp);
const nacheinander = (tasks: readonly MathTask[]) => typen(tasks).some((t, i, a) => i > 0 && t === a[i - 1]);
const seeds = (n: number) => Array.from({ length: n }, (_, i) => `am-${i}`);
const rezept = (pool: MissionRecipe['pool']): MissionRecipe => ({ ...getMissionRecipe('wurzelburg-frau-wurzel-s1'), id: 'test-mischung', pool });

/** Bearbeitet die laufende Mission bis `anzahl` Aufgaben gestellt sind (Vorgabe: alle) und liefert die gestellten Aufgaben. */
function spielen(c: MissionController, providerId: string, recipeId: string, size: MissionSize = 5, anzahl = Infinity): MathTask[] {
  const erg = c.accept(providerId, { recipeId, size });
  if (!erg.ok) throw new Error(erg.detail);
  const gestellt: MathTask[] = [];
  while (c.state.status === 'active') {
    gestellt.push(c.state.mission.tasks[c.state.mission.currentIndex]!.task);
    if (gestellt.length === anzahl) {
      c.update(abandonMission(c.state));
      return gestellt;
    }
    for (let h = 0; h < 3; h++) c.update(requestHelp(c.state));
    c.update(nextTask(skipTask(c.state)));
  }
  c.update(returnToWorld(c.state));
  return gestellt;
}

describe('Aufgabentypen im Auftrag (AM-E1, AM-E3)', () => {
  it('Befund Frau Wurzel: fünf verschiedene Typen, √((−5)²) und √((−6)²) nicht im selben Auftrag', () => {
    const def = missionDefinition(getMissionRecipe('wurzelburg-frau-wurzel-s1'), 5);
    for (const s of seeds(100)) expect(new Set(typen(generateMissionTasks(def, s))).size).toBe(5);
  });

  it('Befund Herr Unbekannt und Frau Zufall: keine Begründung und keine Vierfeldertafel doppelt', () => {
    for (const id of ['wurzelburg-herr-unbekannt-s1', 'wurzelburg-frau-zufall-s1']) {
      const def = missionDefinition(getMissionRecipe(id), 5);
      for (const s of seeds(100)) expect(new Set(typen(generateMissionTasks(def, s))).size, id).toBe(5);
    }
  });

  it('kleiner Vorrat, Frau Kreisel (vier Typen): genau ein Typ doppelt, mit anderen Zahlen und nicht direkt nacheinander', () => {
    const def = missionDefinition(getMissionRecipe('wurzelburg-frau-kreisel-s1'), 5);
    for (const s of seeds(100)) {
      const tasks = generateMissionTasks(def, s);
      expect(new Set(typen(tasks)).size).toBe(4);
      expect(new Set(tasks.map(rechenkern)).size).toBe(5);
      expect(nacheinander(tasks)).toBe(false);
    }
  });

  it('findet auch Typen, die der Generator selten liefert (M06-FRAC-02 auf Niveau 2: fünf Typen, einer mit rund 2 %)', () => {
    const def = missionDefinition(rezept([{ generatorId: 'M06-FRAC-02', generatorLevel: 2 }]), 5);
    for (const s of seeds(100)) expect(new Set(typen(generateMissionTasks(def, s))).size).toBe(5);
  });

  it('nur ein Typ im Vorrat: andere Zahlen, der Auftrag startet trotzdem', () => {
    const def = missionDefinition(rezept([{ generatorId: 'M09-ERG-01', generatorLevel: 1, variants: ['wurzel-aus-quadrat'] }]), 10);
    const tasks = generateMissionTasks(def, 'ein-typ');
    expect(new Set(typen(tasks)).size).toBe(1);
    expect(new Set(tasks.map(rechenkern)).size).toBe(10);
  });

  it('derselbe Typ steht in keinem angebotenen Auftrag mit mindestens zwei Typen direkt nacheinander', { timeout: 60_000 }, () => {
    for (const r of missionRecipes.filter((x) => x.offered)) {
      const tasks = generateMissionTasks(missionDefinition(r, r.fixedSize ?? 5), 'folge');
      if (new Set(typen(tasks)).size > 1) expect(nacheinander(tasks), `${r.id}: ${typen(tasks).join(', ')}`).toBe(false);
    }
  });
});

describe('Gedächtnis der Sitzung (AM-E2)', () => {
  const wurzel = getMissionRecipe('wurzelburg-frau-wurzel-s1');

  it('meidet die übergebenen Rechnungen, auch wenn der Seed sie sonst liefern würde, und bleibt reproduzierbar', () => {
    const def = missionDefinition(wurzel, 5);
    const erste = generateMissionTasks(def, 'gleich');
    const zweite = generateMissionTasks(def, 'gleich', undefined, erste);
    const bekannt = new Set(erste.map(rechenkern));
    expect(zweite.some((t) => bekannt.has(rechenkern(t)))).toBe(false);
    expect(aufgabentyp(zweite[0]!)).not.toBe(aufgabentyp(erste.at(-1)!));
    expect(generateMissionTasks(def, 'gleich', undefined, erste)).toEqual(zweite);
  });

  it('Befund √900: Frau Wurzel und das Rätsel „Das Loch unter der Wurzel“ stellen keine Rechnung doppelt', () => {
    const raetsel = zugangsAnbieter('ort-wurzelburg-wurzelkammer');
    const id = zugangsRezepte.find((r) => r.providerId === raetsel)!.id;
    for (let s = 0; s < 60; s++) {
      let n = 0;
      const c = new MissionController({ recipes: [...missionRecipes, ...zugangsRezepte], createSeed: () => `loch-${s}-${n++}` });
      const alle = [...spielen(c, wurzel.providerId, wurzel.id), ...spielen(c, raetsel, id), ...spielen(c, wurzel.providerId, wurzel.id)];
      expect(new Set(alle.map(rechenkern)).size).toBe(alle.length);
    }
  });

  it('reicht 30 gestellte Aufgaben zurück; nicht gezeigte Aufgaben eines Abbruchs zählen nicht', () => {
    const gesehen: (readonly MathTask[])[] = [];
    let n = 0;
    const c = new MissionController({
      createSeed: () => `reichweite-${n++}`,
      generate: (d, s, zuletzt) => {
        gesehen.push(zuletzt);
        return generateMissionTasks(d, s, undefined, zuletzt);
      },
    });
    const gestellt = spielen(c, wurzel.providerId, wurzel.id, 5, 2);
    for (let i = 0; i < 4; i++) gestellt.push(...spielen(c, wurzel.providerId, wurzel.id, 10));
    spielen(c, wurzel.providerId, wurzel.id, 3);
    expect(gesehen[0]).toEqual([]);
    expect(gesehen[1]).toEqual(gestellt.slice(0, 2));
    expect(GEDAECHTNIS_AUFGABEN).toBe(30);
    expect(gesehen.at(-1)).toEqual(gestellt.slice(-30));
  });

  it('Vorrat ganz aufgebraucht: die am längsten zurückliegende Aufgabe kommt wieder', () => {
    // Generator mit genau vier Aufgaben eines Typs.
    const vier = [0, 1, 2, 3].map((i) => ({ ...generateTask('M09-WUR-01', 1, 'vier'), prompt: `Aufgabe ${i}`, fingerprint: `f${i}` }));
    const generate = (_id: string, _level: 1 | 2 | 3, seed: string): MathTask => vier[[...seed].reduce((h, z) => (h * 31 + z.charCodeAt(0)) >>> 0, 7) % 4]!;
    const def = missionDefinition(rezept([{ generatorId: 'M09-WUR-01', generatorLevel: 1 }]), 1);
    expect(generateMissionTasks(def, 'voll', generate, [vier[2]!, vier[0]!, vier[3]!, vier[1]!])).toEqual([vier[2]]);
    expect(generateMissionTasks(def, 'voll', generate, [vier[2]!, vier[0]!, vier[3]!])).toEqual([vier[1]]);
  });
});
