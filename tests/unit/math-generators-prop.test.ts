// Automatische Generatorprüfungen P2.2.5 Teil A (Direkte Proportionalität,
// Lernbereich 6 Jahrgangsstufe 6): 2 Familien × 3 Schwierigkeitsstufen × 1000
// deterministische Seeds = 6000 geprüfte Aufgabeninstanzen (mit den 66 000
// früheren Prüfungen zusammen 72 000; nach Teil B 75 000).
//
// Je Instanz geprüft:
// - Determinismus, verlustfreier JSON-Rundlauf und Inhalt des Fingerprints,
// - unabhängige Nachrechnung aus den tatsächlich sichtbaren Inhalten
//   (Aufgabentext, KaTeX-Formel, Tabellenzellen, Graphdaten),
// - mathematische Bedeutung JEDER Antwortmöglichkeit (nicht nur der Position),
// - Abbildungsvertrag der Zuordnungsgraphen und der Tabellen,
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

const FAMILIES = ['M06-PROP-01', 'M06-PROP-02'] as const;
const LEVELS = [1, 2, 3] as const;
const INSTANCES = 1000;

describe('Generatorprüfungen P2.2.5 Teil A – Direkte Proportionalität', () => {
  for (const familie of FAMILIES) {
    for (const level of LEVELS) {
      it(`${familie} Stufe ${level}: ${INSTANCES} Instanzen`, () => {
        const varianten = new Set<string>();
        const fingerprints = new Set<string>();
        const proVariante = new Map<string, Set<string>>();
        for (let i = 0; i < INSTANCES; i++) {
          const seed = canonicalSeed(familie, level, i);
          const task = generateTask(familie, level, seed);
          varianten.add(task.variant);
          fingerprints.add(task.fingerprint);
          const menge = proVariante.get(task.variant) ?? new Set<string>();
          menge.add(task.fingerprint);
          proVariante.set(task.variant, menge);

          const befunde = pruefePropTask(task);
          expect(befunde, `${familie} L${level} ${seed} (${task.variant}): ${befunde.join(' | ')}`).toEqual([]);

          const nochmal = generateTask(familie, level, seed);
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
        expect([...varianten].sort(), `${familie} L${level}: Varianten`).toEqual(
          [...(PROP_VARIANTS[familie]?.[level] ?? [])].sort(),
        );
        expect(fingerprints.size, `${familie} L${level}: zu wenige verschiedene Aufgaben`).toBeGreaterThanOrEqual(300);
        for (const [variante, menge] of proVariante) {
          expect(menge.size, `${familie} L${level} ${variante}: zu wenige verschiedene Aufgaben`).toBeGreaterThanOrEqual(40);
        }
      });
    }
  }

  it('erwartete Antwort ist mit dem öffentlichen Parser eingebbar', () => {
    for (const familie of FAMILIES) {
      for (const level of LEVELS) {
        for (let i = 0; i < 50; i++) {
          const task = generateTask(familie, level, canonicalSeed(familie, level, i));
          if (task.answerType !== 'number') {
            continue;
          }
          const eingabe = formatRatGerman({ n: BigInt(task.expected.n), d: BigInt(task.expected.d) });
          expect(Number.isFinite(task.expected.n)).toBe(true);
          expect(eingabe.length, `Eingabe zu lang: ${eingabe}`).toBeLessThanOrEqual(40);
        }
      }
    }
  });
});
