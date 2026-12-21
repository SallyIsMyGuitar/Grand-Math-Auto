// NS-1: Szenen-Einkleidung der NPC- und Marktaufträge (src/missions/szenen).
import { describe, expect, it } from 'vitest';
import { taskFingerprint } from '../../src/math/fingerprint';
import { generateTask } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import { generateMissionTasks } from '../../src/missions/generation';
import { marktMissionRecipes } from '../../src/missions/marktRecipes';
import { npcMissionRecipes } from '../../src/missions/npcRecipes';
import { missionRecipes } from '../../src/missions/definitions';
import { einkleiden, SZENEN } from '../../src/missions/szenen';
import { numerus } from '../../src/missions/szenen/einkleidung';
import type { MissionDefinition, MissionRecipe } from '../../src/missions/types';

const ALLE_ORTSAUFTRAEGE: readonly MissionRecipe[] = [...npcMissionRecipes, ...marktMissionRecipes];
/** Aufträge mit Szene. Die 35 vorläufigen Aufträge der neuen Gebäude (GZ) folgen in einem eigenen Schritt (TASKS.md). */
const ORTSAUFTRAEGE: readonly MissionRecipe[] = ALLE_ORTSAUFTRAEGE.filter((r) => r.pool.some((e) => e.szene !== undefined));
const SEEDS = 400;

/** Wörter aus den neutralen Generatorkontexten, die in einer Szene nicht mehr vorkommen dürfen. */
const FREMDE_KONTEXTE = ['Läuferin', 'Dose', 'Hefte', 'Heft ', 'Eimer fassen', 'Stangen', 'Klassenfest', 'Badewanne', 'Fahrrad kostet 60'];

function eingekleidete(recipeId: string, entryIndex: number): { roh: MathTask; neu: MathTask }[] {
  const recipe = ORTSAUFTRAEGE.find((r) => r.id === recipeId)!;
  const entry = recipe.pool[entryIndex]!;
  const out: { roh: MathTask; neu: MathTask }[] = [];
  for (let i = 0; i < SEEDS; i++) {
    const roh = generateTask(entry.generatorId, entry.generatorLevel, `szene#${recipeId}#${i}`, recipe.stage);
    const neu = einkleiden(roh, entry.szene!);
    if (neu !== null) out.push({ roh, neu });
  }
  return out;
}

describe('NS-1 Szenenkatalog', () => {
  it('die 40 Orts-Aufträge von NS-1 haben eine Szene, ohne Szene sind nur die neuen GZ-Aufträge', () => {
    expect(ORTSAUFTRAEGE).toHaveLength(40);
    for (const r of ALLE_ORTSAUFTRAEGE) {
      const mitSzene = r.pool.filter((e) => e.szene !== undefined).length;
      expect([0, r.pool.length], r.id).toContain(mitSzene);
    }
  });
  it('jeder Orts-Auftrag nennt eine bekannte Szene, die alle seine Familien einkleidet', () => {
    for (const r of ORTSAUFTRAEGE) {
      for (const e of r.pool) {
        expect(e.szene, r.id).toBeDefined();
        const szene = SZENEN[e.szene!];
        expect(szene, `${r.id}: ${e.szene}`).toBeDefined();
        expect(szene!.einkleider[e.generatorId], `${r.id}: ${e.generatorId} in ${e.szene}`).toBeDefined();
      }
    }
  });

  it('Lehrkraft-Aufträge bleiben ohne Szene (unveränderte Aufgaben)', () => {
    const ort = new Set(ORTSAUFTRAEGE.map((r) => r.id));
    for (const r of missionRecipes.filter((x) => !ort.has(x.id))) {
      expect(r.pool.every((e) => e.szene === undefined), r.id).toBe(true);
    }
  });

  it('unbekannte Szene ist ein Fehler', () => {
    const t = generateTask('M06-FRAC-01', 1, 'x', 1);
    expect(() => einkleiden(t, 'gibt-es-nicht')).toThrow(/Unbekannte Szene/);
  });
});

describe('NS-1 Einkleidung je Auftrag und Familie', () => {
  for (const r of ORTSAUFTRAEGE) {
    r.pool.forEach((e, idx) => {
      it(`${r.id} · ${e.generatorId}: genug passende Aufgaben, Mathematik unverändert, Text zum Ort`, () => {
        const paare = eingekleidete(r.id, idx);
        // Mindestens 5 % der Rohaufgaben passen, und es gibt genug verschiedene für einen Großauftrag.
        expect(paare.length, 'Annahmequote').toBeGreaterThanOrEqual(SEEDS * 0.05);
        expect(new Set(paare.map((p) => p.neu.fingerprint)).size).toBeGreaterThanOrEqual(10);
        for (const { roh, neu } of paare) {
          expect(neu.prompt).not.toBe(roh.prompt);
          expect(neu.expected).toEqual(roh.expected);
          expect(neu.answerType).toBe(roh.answerType);
          expect(neu.requiredForm).toBe(roh.requiredForm);
          expect(neu.targetDenominator).toBe(roh.targetDenominator);
          expect(neu.expectedChoiceId).toBe(roh.expectedChoiceId);
          expect(neu.variant).toBe(roh.variant);
          expect(neu.fingerprint).toBe(
            taskFingerprint({
              prompt: neu.prompt,
              promptFormula: neu.promptFormula,
              figure: neu.figure,
              answerType: neu.answerType,
              requiredForm: neu.requiredForm,
              targetDenominator: neu.targetDenominator,
              choices: neu.choices,
            }),
          );
          expect(neu.prompt).not.toMatch(/undefined|NaN| \? |\$\{/);
          expect(neu.prompt).toMatch(/[.?!]$/);
          for (const w of FREMDE_KONTEXTE) expect(neu.prompt, w).not.toContain(w);
          const loesung = JSON.stringify(neu.solution);
          for (const w of ['Läuferin', 'Dosen', 'Hefte', 'Runden']) expect(loesung, w).not.toContain(w);
        }
      });
    });
  }
});

describe('NS-1 Einheiten, Dreisatz, Grammatik', () => {
  it('Geometrie in Metern: Abbildung, Hinweise und Lösung ohne cm', () => {
    const paare = eingekleidete('npc-schule-s1', 0);
    expect(paare.length).toBeGreaterThan(0);
    for (const { neu } of paare) {
      const alles = JSON.stringify([neu.prompt, neu.figure, neu.hint1, neu.hint2, neu.solution, neu.params]);
      expect(alles).not.toMatch(/cm|Zentimeter/);
      expect(alles).toContain('\\text{m}');
      expect(neu.prompt).toContain('Metern (m)');
    }
  });

  it('Dreisatz: Zählwort der Szene in der Musterlösung', () => {
    const paare = eingekleidete('npc-tankstelle-s1', 0);
    const formeln = paare.flatMap((p) => p.neu.solution.map((s) => s.formula ?? '')).join(' ');
    expect(formeln).toMatch(/\\text\{(Kanister|Liter Super|Autowäschen?|Flaschen? Scheibenreiniger|Säcke Streusalz|Sack Streusalz)\}/);
  });

  it('Dreisatz: keine Aufgabe fragt nach derselben Anzahl wie gegeben', () => {
    for (const { neu } of eingekleidete('npc-eisdiele-s1', 1)) {
      if (neu.generatorId === 'M05-GRO-05') expect(neu.params.menge1).not.toBe(neu.params.menge2);
    }
  });

  it('Brüche: keine negativen Ergebnisse am Kuchenblech', () => {
    for (const { neu } of eingekleidete('npc-baeckerei-s1', 1)) {
      expect(neu.expected.n).toBeGreaterThanOrEqual(0);
    }
  });

  it('Verb im Singular nach der Anzahl 1', () => {
    expect(numerus('Es sind 4 h. 1 h sind schon geschafft.')).toBe('Es sind 4 h. 1 h ist schon geschafft.');
    expect(numerus('1 Stück werden verkauft. 21 Stück werden gegessen.')).toBe('1 Stück wird verkauft. 21 Stück werden gegessen.');
    expect(numerus('1 kg davon liegen schon im Regal.')).toBe('1 kg davon liegt schon im Regal.');
  });
});

describe('NS-1 Missionserzeugung mit Szenen', () => {
  it('alle Orts-Aufträge erzeugen 3, 5 und 10 Aufgaben für mehrere Seeds', () => {
    for (const r of ORTSAUFTRAEGE) {
      for (const taskCount of [3, 5, 10] as const) {
        for (const seed of ['a', 'b', 'c']) {
          const def: MissionDefinition = { ...r, taskCount } as MissionDefinition;
          const tasks = generateMissionTasks(def, seed);
          expect(tasks).toHaveLength(taskCount);
          expect(new Set(tasks.map((t) => t.fingerprint)).size).toBe(taskCount);
        }
      }
    }
  });

  it('gleicher Seed, gleiche Aufgaben (deterministisch)', () => {
    const r = ORTSAUFTRAEGE[0]!;
    const def = { ...r, taskCount: 5 } as MissionDefinition;
    expect(generateMissionTasks(def, 'gleich').map((t) => t.prompt)).toEqual(generateMissionTasks(def, 'gleich').map((t) => t.prompt));
  });
});
