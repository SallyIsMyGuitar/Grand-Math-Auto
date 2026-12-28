// QM-E3/QM-E4: Mathematisch identische Aufgaben werden erkannt und innerhalb eines Auftrags vermieden.
import { describe, expect, it } from 'vitest';
import { generateTask, rechenkern } from '../../src/math';
import { generateMissionTasks } from '../../src/missions/generation';
import { missionDefinition, missionRecipes } from '../../src/missions';
import type { MathTask } from '../../src/math/types';

const auftrag = (id: string, anzahl: number) => {
  const r = missionRecipes.find((x) => x.id === id);
  if (!r) throw new Error(id);
  return missionDefinition(r, anzahl);
};
const kerne = (tasks: readonly MathTask[]) => tasks.map(rechenkern);

describe('Rechenkern', () => {
  const zins = generateTask('M07-ZIN-01', 1, 'kern-0');

  it('bleibt gleich, wenn sich nur der Vorname ändert', () => {
    const anders: MathTask = { ...zins, prompt: zins.prompt.replace(/^\p{L}+/u, 'Zoe'), fingerprint: 'anders', params: { ...zins.params, wer: 'Zoe', name: 'Zoe' } };
    const eins: MathTask = { ...zins, params: { ...zins.params, wer: 'Ben', name: 'Ben' } };
    expect(rechenkern(anders)).toBe(rechenkern(eins));
  });

  it('unterscheidet andere Zahlen, andere Varianten und gleiche Ergebnisse aus anderen Rechnungen', () => {
    expect(rechenkern({ ...zins, prompt: `${zins.prompt} 17` })).not.toBe(rechenkern(zins));
    expect(rechenkern({ ...zins, variant: 'andere-richtung' })).not.toBe(rechenkern(zins));
  });

  it('behandelt 4,50 und 4,5 gleich', () => {
    expect(rechenkern({ ...zins, prompt: 'Preis 4,50 €' })).toBe(rechenkern({ ...zins, prompt: 'Preis 4,5 €' }));
  });
});

describe('Aufträge ohne identische Rechnungen', () => {
  it('Befund B1: Zinsauftrag mit dem gemeldeten Seed', () => {
    const def = auftrag('termstadt-herr-zins-s1', 3);
    expect(new Set(kerne(generateMissionTasks(def, '7622f73ba7adfe0224ab678c908727d4'))).size).toBe(3);
  });

  it.each([3, 5, 10])('Zinsauftrag Stufe 1 mit %i Aufgaben, 200 Seeds', (n) => {
    const def = auftrag('termstadt-herr-zins-s1', n);
    let mit = 0;
    for (let i = 0; i < 200; i++) if (new Set(kerne(generateMissionTasks(def, `zins-${i}`))).size < n) mit++;
    expect(mit).toBe(0);
  });

  it('bleibt deterministisch', () => {
    const def = auftrag('termstadt-herr-zins-s1', 10);
    expect(generateMissionTasks(def, 'fest')).toEqual(generateMissionTasks(def, 'fest'));
  });
});
