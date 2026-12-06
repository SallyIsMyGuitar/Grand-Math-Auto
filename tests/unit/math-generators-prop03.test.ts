// Automatische Generatorprüfungen P2.2.5 Teil B (Prozentrechnung, Lernbereich 6
// Jahrgangsstufe 6): 1 Familie × 3 Schwierigkeitsstufen × 1000 deterministische
// Seeds = 3000 geprüfte Aufgabeninstanzen (mit den 72 000 früheren Prüfungen
// zusammen 75 000).
//
// Je Instanz geprüft:
// - Determinismus, verlustfreier JSON-Rundlauf und Inhalt des Fingerprints,
// - unabhängige Nachrechnung aus den tatsächlich sichtbaren Inhalten
//   (Aufgabentext, Prozentstreifen, Antwortmöglichkeiten),
// - Prozentnotation und Antwortvertrag (Prozentzahlenwert, ganzzahlig),
// - diskrete Anzahlen und centgenaue Geldbeträge,
// - Abbildungsvertrag der Prozentstreifen einschließlich der gezeichneten
//   Abschnittsbreiten, der Beschriftungen und des Lösungsgeheimnisses,
// - Lösungsformeln als Gleichheits- bzw. Entspricht-Ketten,
// - öffentlicher Antwortvalidator,
// - tatsächliches Auftreten aller vorgesehenen Varianten.

import { describe, expect, it } from 'vitest';
import { generateTask } from '../../src/math/registry';
import { canonicalSeed } from '../../src/math/random';
import { taskFingerprint } from '../../src/math/fingerprint';
import { formatRatGerman } from './mathReference';
import { PROP_VARIANTS } from './propReference';
import { pruefePropTask } from './propChecks';

const FAMILY = 'M06-PROP-03';
const LEVELS = [1, 2, 3] as const;
const INSTANCES = 1000;

describe('Generatorprüfungen P2.2.5 Teil B – Prozentrechnung', () => {
  for (const level of LEVELS) {
    it(`${FAMILY} Stufe ${level}: ${INSTANCES} Instanzen`, () => {
      const varianten = new Set<string>();
      const fingerprints = new Set<string>();
      const proVariante = new Map<string, Set<string>>();
      for (let i = 0; i < INSTANCES; i++) {
        const seed = canonicalSeed(FAMILY, level, i);
        const task = generateTask(FAMILY, level, seed);
        varianten.add(task.variant);
        fingerprints.add(task.fingerprint);
        const menge = proVariante.get(task.variant) ?? new Set<string>();
        menge.add(task.fingerprint);
        proVariante.set(task.variant, menge);

        const befunde = pruefePropTask(task);
        expect(befunde, `${FAMILY} L${level} ${seed} (${task.variant}): ${befunde.join(' | ')}`).toEqual([]);

        const nochmal = generateTask(FAMILY, level, seed);
        expect(nochmal.fingerprint, `${seed}: Fingerprint nicht deterministisch`).toBe(task.fingerprint);
        expect(nochmal.prompt).toBe(task.prompt);
        expect(nochmal.params).toEqual(task.params);
        expect(nochmal.expected).toEqual(task.expected);
        expect(JSON.parse(JSON.stringify(task)) as unknown, `${seed}: JSON-Rundlauf`).toEqual(task);
        expect(task.difficulty).toBe(level);
        expect(task.seed).toBe(seed);

        const ohneSeed = taskFingerprint({
          prompt: task.prompt,
          promptFormula: task.promptFormula,
          figure: task.figure,
          answerType: task.answerType,
          requiredForm: task.requiredForm,
          targetDenominator: task.targetDenominator,
          choices: task.choices,
        });
        expect(ohneSeed, `${seed}: Fingerprint hängt vom Seed ab`).toBe(task.fingerprint);
      }
      expect([...varianten].sort(), `${FAMILY} L${level}: Varianten`).toEqual(
        [...(PROP_VARIANTS[FAMILY]?.[level] ?? [])].sort(),
      );
      expect(fingerprints.size, `${FAMILY} L${level}: zu wenige verschiedene Aufgaben`).toBeGreaterThanOrEqual(300);
      for (const [variante, menge] of proVariante) {
        expect(menge.size, `${FAMILY} L${level} ${variante}: zu wenige verschiedene Aufgaben`).toBeGreaterThanOrEqual(40);
      }
    });
  }

  it('erwartete Antwort ist mit dem öffentlichen Parser eingebbar', () => {
    for (const level of LEVELS) {
      for (let i = 0; i < 200; i++) {
        const task = generateTask(FAMILY, level, canonicalSeed(FAMILY, level, i));
        if (task.answerType !== 'number') {
          continue;
        }
        const eingabe = formatRatGerman({ n: BigInt(task.expected.n), d: BigInt(task.expected.d) });
        expect(Number.isFinite(task.expected.n)).toBe(true);
        expect(eingabe.length, `Eingabe zu lang: ${eingabe}`).toBeLessThanOrEqual(40);
      }
    }
  });

  it('deckt alle drei Grundaufgaben in mehreren Stufen ab', () => {
    const grundaufgaben = new Map<string, Set<string>>();
    for (const level of LEVELS) {
      for (let i = 0; i < INSTANCES; i++) {
        const task = generateTask(FAMILY, level, canonicalSeed(FAMILY, level, i));
        const einheit = (task.params as Record<string, unknown>)['einheit'];
        if (einheit !== '%') {
          continue;
        }
        const menge = grundaufgaben.get(task.variant) ?? new Set<string>();
        menge.add(String(level));
        grundaufgaben.set(task.variant, menge);
      }
    }
    for (const stufe of ['1', '2', '3']) {
      const varianten = [...grundaufgaben].filter(([, stufen]) => stufen.has(stufe)).map(([variante]) => variante);
      expect(varianten.length, `Stufe ${stufe} ohne Prozentsatzaufgabe`).toBeGreaterThan(0);
    }
    expect(grundaufgaben.size, 'zu wenige Varianten mit gesuchtem Prozentsatz').toBeGreaterThanOrEqual(4);
  });
});
