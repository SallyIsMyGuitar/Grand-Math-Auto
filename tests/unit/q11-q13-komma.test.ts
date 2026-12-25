// MB-4: Qualitätsbefunde im Niveau-1-Pool von Herrn Komma (docs/spiel/REQUIREMENTS.md Q11, Q12, Q13).
import { describe, expect, it } from 'vitest';
import { generateTask } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';

const sichtbar = (t: MathTask): string =>
  [t.prompt, t.promptFormula, t.hint1.text, t.hint1.formula, t.hint2.text, t.hint2.formula, ...t.solution.flatMap((s) => [s.text, s.formula]), ...(t.choices ?? []).flatMap((c) => [c.text, c.formula])]
    .filter(Boolean)
    .join(' ¦ ');

describe('Q11: kein „umgekehrt proportional“', () => {
  it('M06-PROP-01 über alle Niveaus (je 1000 Seeds)', () => {
    let regel = 0;
    for (const level of [1, 2, 3] as const) {
      for (let i = 0; i < 1000; i++) {
        const t = generateTask('M06-PROP-01', level, `q11/${i}`);
        expect(sichtbar(t)).not.toMatch(/umgekehrt\s+proportional/i);
        if (t.variant === 'regel-zuordnen' && sichtbar(t).includes('y = 30 : x')) {
          regel++;
          expect(sichtbar(t)).toContain('Verdoppelt man x, halbiert sich y; der Quotient y : x ist nicht konstant.');
        }
      }
    }
    expect(regel).toBeGreaterThan(100);
  });
});

describe('Q12: Dreisatz auf ein Stück mit konkreter Bezeichnung', () => {
  it('M06-PROP-02 Niveau 1, dreisatz-einheit: Frage nennt das Stück, keine Platzhalter', () => {
    let n = 0;
    for (let i = 0; i < 1000; i++) {
      const t = generateTask('M06-PROP-02', 1, `q12/${i}`);
      if (t.variant !== 'dreisatz-einheit') continue;
      n++;
      const s = sichtbar(t);
      expect(s).not.toMatch(/einzelne(n)? Einheit|alle \d+ Einheiten|Gesamtwert/);
      expect(t.prompt).toMatch(/Wie (viel (kostet|wiegt|fasst)|lange dauert) (ein|eine) (Heft|Dose|Runde|Flasche|Paket)\?/);
    }
    expect(n).toBeGreaterThan(200);
  });
});

describe('Q13: realistische Personenzahlen auf Niveau 1', () => {
  const BEREICHE: [RegExp, number, number][] = [
    [/In einer Klasse sind (\d+) Kinder/, 20, 32],
    [/(\d+) Kinder einer Klasse/, 4, 32],
    [/Wie viele Kinder sind in der Klasse\?/, 0, 0],
    [/In einer Schule lernen (\d+) Kinder/, 300, 800],
    [/Ein Sportverein hat (\d+) Mitglieder/, 40, 300],
  ];
  it('M06-PROP-03 Niveau 1 (2000 Seeds): Klasse 20–32, Schule 300–800, Verein 40–300; Ergebnisse ganzzahlig', () => {
    let klassen = 0;
    for (let i = 0; i < 2000; i++) {
      const t = generateTask('M06-PROP-03', 1, `q13/${i}`);
      for (const [muster, min, max] of BEREICHE) {
        const m = muster.exec(t.prompt);
        if (!m || m[1] === undefined) continue;
        const wert = Number(m[1]);
        expect(wert, t.prompt).toBeGreaterThanOrEqual(min);
        expect(wert, t.prompt).toBeLessThanOrEqual(max);
      }
      if (t.prompt.includes('Wie viele Kinder sind in der Klasse?')) {
        klassen++;
        expect(t.expected.d).toBe(1);
        expect(t.expected.n).toBeGreaterThanOrEqual(20);
        expect(t.expected.n).toBeLessThanOrEqual(32);
      }
      if (t.params['einheit'] === 'Kinder' || t.params['einheit'] === 'Mitglieder' || t.params['einheit'] === 'Personen') {
        const pw = t.params['pw'] as { n: number; d: number };
        expect(pw.d, t.prompt).toBe(1);
      }
      expect(t.prompt).not.toContain('sind es');
    }
    expect(klassen).toBeGreaterThan(50);
  });
});
