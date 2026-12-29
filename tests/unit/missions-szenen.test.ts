// NS-1: Szenen-Einkleidung der NPC- und Marktaufträge (src/missions/szenen).
import { describe, expect, it } from 'vitest';
import { taskFingerprint } from '../../src/math/fingerprint';
import { generateTask } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import { generateMissionTasks } from '../../src/missions/generation';
import { marktMissionRecipes } from '../../src/missions/marktRecipes';
import { haeuserMissionRecipes, npcMissionRecipes, weltMissionRecipes } from '../../src/missions/npcRecipes';
import { kernaufgabe } from '../../src/missions/kernaufgaben';
import { spezialmissionen } from '../../src/missions/spezialKatalog';
import { missionRecipes } from '../../src/missions/definitions';
import { einkleiden, SZENEN } from '../../src/missions/szenen';
import { numerus } from '../../src/missions/szenen/einkleidung';
import type { MissionDefinition, MissionRecipe } from '../../src/missions/types';

const ORTSAUFTRAEGE: readonly MissionRecipe[] = [...npcMissionRecipes, ...weltMissionRecipes.filter((r) => r.pool.some((e) => e.szene)), ...marktMissionRecipes, ...haeuserMissionRecipes];
const SEEDS = 400;

/** NS-2: Aufgabenschritte der Spezialmissionen als Rezepte (Stufe 1), ohne Kernaufgaben (QM-D1, eigener Test `kernaufgaben.test.ts`). */
const SPEZIALSCHRITTE: readonly MissionRecipe[] = spezialmissionen.flatMap((m) =>
  m.schritte
    .filter((s) => s.aufgaben !== undefined)
    .map((s) => ({ ...ORTSAUFTRAEGE[0]!, id: `${m.id}:${s.id}`, stage: 1 as const, pool: s.aufgaben!.pool.filter((e) => e.kern === undefined) }))
    .filter((r) => r.pool.length > 0),
);

/**
 * Schritte und Familien, die bewusst ohne Einkleidung bleiben: Der Dialog kündigt eine neutrale Übungsaufgabe an, weil die Zahlen
 * der Szene denen der Geschichte widersprächen (QM-D1: anderer Maßstab im Hofplan, anderer Kreidebestand, andere Lagerfläche).
 */
const SPEZIAL_OHNE_EINKLEIDUNG = new Set([
  'spezial-herr-ziffer:nachrechnen·M05-INT-01',
  'spezial-herr-ziffer:nachrechnen·M05-INT-03',
  'spezial-herr-komma:vergleich·M06-PROP-01',
  'spezial-frau-mass:baumarkt·M05-GRO-02',
  'spezial-frau-mass:nachmessen·M05-GRO-03',
  'spezial-frau-kubik:paletten·M05-GEO-01',
  'spezial-frau-zufall:pruefen·M05-DAT-02',
]);

/** Alle Paare (Rezept, Eintrag), die eine Szene einkleidet. */
const EINGEKLEIDET: readonly { recipe: MissionRecipe; idx: number }[] = [...ORTSAUFTRAEGE, ...SPEZIALSCHRITTE].flatMap((recipe) =>
  recipe.pool.flatMap((e, idx) => (e.szene !== undefined && SZENEN[e.szene]?.einkleider[e.generatorId] !== undefined ? [{ recipe, idx }] : [])),
);

/** Wörter aus den neutralen Generatorkontexten, die in einer Szene nicht mehr vorkommen dürfen. */
const FREMDE_KONTEXTE = ['Läuferin', 'Dose', 'Hefte', 'Heft ', 'Eimer fassen', 'Stangen', 'Klassenfest', 'Badewanne', 'Fahrrad kostet 60'];
/** Zusätzlich je Szene: Wörter des Generatorkontexts, die umbenannt oder ersetzt sein müssen (Text, Abbildung, Lösung). */
const FREMD_JE_SZENE: Readonly<Record<string, readonly string[]>> = {
  foersterhuette: ['Brezen', 'Breze', 'verkauft'],
  busdepot: ['Besucher', 'Freibad'],
  gaertnerei: ['Lena', 'Jonas', 'Tom', 'Aylin', 'Hose', 'Fahrrad', 'Klingel'],
  spielzeugfabrik: ['Lena', 'Jonas', 'Tom', 'Aylin', 'Hose', 'Fahrrad', 'Klingel'],
  'vereinsheim-training': ['Lena', 'Jonas', 'Tom', 'Aylin', 'T-Shirt', 'Fahrrad', 'Klingel'],
};

function eingekleidete(rezept: MissionRecipe | string, entryIndex: number): { roh: MathTask; neu: MathTask }[] {
  const recipe = typeof rezept === 'string' ? ORTSAUFTRAEGE.find((r) => r.id === rezept)! : rezept;
  const entry = recipe.pool[entryIndex]!;
  const out: { roh: MathTask; neu: MathTask }[] = [];
  for (let i = 0; i < SEEDS; i++) {
    const roh = generateTask(entry.generatorId, entry.generatorLevel, `szene#${recipe.id}#${i}`, recipe.stage);
    const neu = einkleiden(roh, entry.szene!);
    if (neu !== null) out.push({ roh, neu });
  }
  return out;
}

describe('NS-1 Szenenkatalog', () => {
  it('OA-1: alle Personen der Welten 2 bis 4 stellen Aufgaben zu ihrem Ort', () => {
    expect(weltMissionRecipes.filter((r) => r.pool.some((e) => e.szene === undefined)).map((r) => r.id)).toEqual([]);
  });
  it('Spezialmissionen: jeder Aufgabenschritt hat eine Szene, die seine Familien einkleidet (bis auf begründete Ausnahmen)', () => {
    expect(SPEZIALSCHRITTE.length).toBeGreaterThanOrEqual(18);
    for (const r of SPEZIALSCHRITTE) {
      for (const e of r.pool) {
        const schluessel = `${r.id}·${e.generatorId}`;
        if (SPEZIAL_OHNE_EINKLEIDUNG.has(schluessel)) continue;
        expect(e.szene, schluessel).toBeDefined();
        expect(SZENEN[e.szene!]?.einkleider[e.generatorId], schluessel).toBeDefined();
      }
    }
  });
  it('Die falsche Lieferung: im Hofplan gilt nur der Maßstab 1 : 1000, keine erzeugte Maßstabsaufgabe daneben', () => {
    const pool = spezialmissionen.find((m) => m.id === 'spezial-frau-mass')!.schritte.flatMap((s) => s.aufgaben?.pool ?? []);
    expect(pool.filter((e) => e.kern === undefined).map((e) => e.generatorId)).not.toContain('M05-GRO-04');
    const plan = pool.flatMap((e) => (e.kern === undefined ? [] : [kernaufgabe(e.kern, 'x')])).filter((t) => t.generatorId === 'M05-GRO-04');
    expect(plan.map((t) => t.expected.n)).toEqual([80, 2]);
    for (const t of plan) expect(t.prompt.match(/1 : \d+/g)).toEqual(['1 : 1000']);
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
  for (const { recipe: r, idx } of EINGEKLEIDET) {
    const e = r.pool[idx]!;
    {
      it(`${r.id} · ${e.generatorId}: genug passende Aufgaben, Mathematik unverändert, Text zum Ort`, () => {
        const paare = eingekleidete(r, idx);
        const fremd = FREMD_JE_SZENE[e.szene!] ?? [];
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
          // Am Stand „Dosenwerfen“ gehört das Wort zum Ort.
          for (const w of FREMDE_KONTEXTE.filter((x) => !(x === 'Dose' && e.szene!.endsWith('dosenwerfen')))) expect(neu.prompt, w).not.toContain(w);
          const alles = JSON.stringify([neu.prompt, neu.figure, neu.hint1, neu.hint2, neu.solution, neu.choices]);
          for (const w of fremd) expect(alles, w).not.toContain(w);
          const loesung = JSON.stringify(neu.solution);
          for (const w of ['Läuferin', 'Dosen', 'Hefte', 'Runden']) expect(loesung, w).not.toContain(w);
        }
      });
    }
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
  it('alle Orts-Aufträge erzeugen 3, 5 und 10 Aufgaben für mehrere Seeds', { timeout: 60_000 }, () => {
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

  it('Aufgabenschritte der Spezialmissionen erzeugen ihre Aufgaben für mehrere Seeds', () => {
    for (const m of spezialmissionen) {
      for (const sch of m.schritte) {
        if (sch.aufgaben === undefined) continue;
        for (const seed of ['a', 'b', 'c', 'd']) {
          const def = { ...ORTSAUFTRAEGE[0]!, id: `${m.id}:${sch.id}`, stage: 1, pool: sch.aufgaben.pool, taskCount: sch.aufgaben.anzahl } as MissionDefinition;
          const tasks = generateMissionTasks(def, seed);
          expect(tasks).toHaveLength(sch.aufgaben.anzahl);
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
