// FA-1: Dauerhafte Prüfung der Schreibweisen über alle Aufgabenfamilien, Niveaus und Auftragsstufen sowie alle
// Einkleidungen (Szenen). Ersetzt keine fachliche Freigabe: geprüft wird die Darstellung, nicht die Didaktik.
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { generateTask, generators } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import { malpunktKatex } from '../../src/math/generators/malpunkt';
import { minusText, negativesErgebnisKatex } from '../../src/math/generators/schreibweise';
import { unitIntoText } from '../../src/math/units';
import { missionRecipes } from '../../src/missions/definitions';
import { entryMatches } from '../../src/missions/pool';
import { einkleiden } from '../../src/missions/szenen';
import { pruefeKette } from './algReference';

const formeln = (t: MathTask): string[] =>
  [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula ?? null)].filter(
    (f): f is string => f !== null,
  );
const texte = (t: MathTask): string[] => [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text), ...(t.choices ?? []).map((c) => c.text), ...(t.figure?.kind === 'tabelle' ? t.figure.zeilen.flat() : [])];

/** Regeln für Formeln (KaTeX, Text in \text{…} entfernt). */
const FORMELREGELN: readonly (readonly [string, RegExp])[] = [
  ['Zahlfaktor 1 vor einer Variablen („1x“)', /(?<![\d}.,^_{])1(?:\{\})?[a-z](?![a-z])/],
  ['zwei Rechenzeichen ohne Klammer („+ −3“)', /(?:[+\-:]|\\cdot)\s*-/],
  ['Doppelklammer um eine negative Zahl', /\(\(-[\d{},]+\)\)/],
  ['Ergebnis oder Lösungsmenge mit geklammerter negativer Zahl', /(?:=|\\\{)\s*\(-\d+(?:\{,\}\d+)?\)\s*(?:$|\\\}|=)/],
  ['doppelter oder leerer Malpunkt', /\\cdot\s*(?:\\cdot|=|\)|$)/],
  ['nicht ersetzter Wert', /NaN|undefined|Infinity|null/],
];
/** Regeln für Klartext. */
const TEXTREGELN: readonly (readonly [string, RegExp])[] = [
  ['Bindestrich statt Minuszeichen', /(?:^|[\s(=:;·„{|])-\d/],
  ['Zahlfaktor 1 vor einer Variablen („1x“)', /(?<![\d.,])1[xyab](?![A-Za-zäöüß])/],
  ['Geldbetrag mit nur einer Nachkommastelle', /,\d[\s\u00a0\u202f]€/],
  ['Ganzer Geldbetrag mit „,00“', /,00[\s\u00a0\u202f]?€/],
  ['Mehrzahl nach 1', /(?<![\d.,])1 (?:Personen|Kinder|Gewinne|Dosen|Hefte|Flaschen|Runden|Karten)(?![a-zäöüß])/],
  ['LaTeX im Klartext', /\\[a-z]+/],
  ['doppeltes Leerzeichen oder Leerzeichen vor dem Satzzeichen', / {2}| [.,;!](?:\s|$)/],
  ['nicht ersetzter Wert', /NaN|undefined|Infinity/],
];

/** Reine Zahlengleichungen ohne Variablen und Einheiten. */
const NUR_ZAHLEN = /^(?:[\d\s+\-:()=]|\{,\}|\\cdot)+$/;

function befunde(t: MathTask): string[] {
  const ort = `${t.generatorId} ${t.variant} (${t.seed})`;
  const liste: string[] = [];
  for (const f of formeln(t)) {
    const ohneText = f.replace(/\\text\{[^{}]*\}/g, '');
    for (const [name, regel] of FORMELREGELN) if (regel.test(ohneText)) liste.push(`${ort}: ${name}: ${f}`);
    // Beim Gegenbeispiel sind falsche Gleichungen Teil der Auswahl.
    if (t.variant !== 'gegenbeispiel' && t.variant !== 'sonderfall' && f.includes('=') && NUR_ZAHLEN.test(f)) {
      for (const p of pruefeKette(f)) liste.push(`${ort}: Rechnung: ${p}`);
    }
  }
  for (const s of texte(t)) for (const [name, regel] of TEXTREGELN) if (regel.test(s)) liste.push(`${ort}: ${name}: ${s}`);
  if (t.choices) {
    const sichtbar = t.choices.map((c) => c.formula ?? c.text);
    if (new Set(sichtbar).size !== sichtbar.length) liste.push(`${ort}: doppelte Antwortmöglichkeit`);
  }
  return liste;
}

/** Jede Formel muss sich setzen lassen; gleiche Formeln werden nur einmal gesetzt. */
function katexBefunde(tasks: readonly MathTask[]): string[] {
  const liste: string[] = [];
  for (const f of new Set(tasks.flatMap(formeln))) {
    try {
      katex.renderToString(f, { throwOnError: true, strict: 'ignore' });
    } catch (e) {
      liste.push(`${f}: ${String(e)}`);
    }
  }
  return liste;
}

describe('FA-1: Schreibweisen in allen Aufgabenfamilien', () => {
  it.each(generators.map((g) => g.generatorId))('%s: Formeln, Texte und Zahlengleichungen (3 Niveaus × 3 Stufen × 25 Seeds)', { timeout: 30_000 }, (id) => {
    const tasks: MathTask[] = [];
    for (const level of [1, 2, 3] as const) {
      for (const stage of [1, 2, 3] as const) for (let i = 0; i < 25; i++) tasks.push(generateTask(id, level, `fa1/${i}`, stage));
    }
    expect(tasks.flatMap(befunde).slice(0, 10).join('\n')).toBe('');
    expect(katexBefunde(tasks.filter((_, i) => i % 3 === 0)).join('\n')).toBe('');
  });

  it('alle eingekleideten Aufgaben (Szenen) halten dieselben Regeln ein (je Eintrag 6 Aufgaben)', { timeout: 60_000 }, () => {
    const liste: string[] = [];
    let geprueft = 0;
    for (const rezept of missionRecipes) {
      for (const eintrag of rezept.pool) {
        if (eintrag.szene === undefined) continue;
        let n = 0;
        for (let i = 0; i < 60 && n < 6; i++) {
          const roh = generateTask(eintrag.generatorId, eintrag.generatorLevel, `fa1#${rezept.id}#${i}`, rezept.stage);
          const t = entryMatches(eintrag, roh) ? einkleiden(roh, eintrag.szene) : null;
          if (t === null) continue;
          n++;
          liste.push(...befunde(t));
        }
        geprueft += n;
      }
    }
    expect(geprueft).toBeGreaterThan(500);
    expect(liste.slice(0, 10).join('\n')).toBe('');
  });
});

describe('FA-1: gemeinsame Schreibregeln', () => {
  it('negatives Ergebnis ohne Klammer, negative Zahl in der Rechnung mit Klammer', () => {
    expect(negativesErgebnisKatex('42 + (-52) = (-10)')).toBe('42 + (-52) = -10');
    expect(negativesErgebnisKatex('x = (-2) \\cdot 3 = (-6)')).toBe('x = (-2) \\cdot 3 = -6');
    expect(negativesErgebnisKatex('L = \\{(-4)\\}')).toBe('L = \\{-4\\}');
    expect(negativesErgebnisKatex('(-4) \\in G')).toBe('-4 \\in G');
    expect(negativesErgebnisKatex('y = (-3)^2')).toBe('y = (-3)^2');
  });

  it('Klartext: Minuszeichen und Geldbeträge, Wörter und Gedankenstriche bleiben', () => {
    expect(minusText('Setze x = -4 ein: 7 - 3')).toBe('Setze x = −4 ein: 7 − 3');
    expect(minusText('Ein Heft kostet 2,4 €.')).toBe('Ein Heft kostet 2,40 €.');
    expect(minusText('Die y-Achse – hier 1-€-Münze')).toBe('Die y-Achse – hier 1-€-Münze');
  });

  it('Einzahl: „1 Kind … besucht“, nie „1 Kind … besuchen“', () => {
    const mitEins = Array.from({ length: 3000 }, (_, i) => generateTask('M06-PROP-03', 2, String(i)).prompt).filter((t) =>
      /(^|\D)1 (Kind|Person) /.test(t),
    );
    expect(mitEins.length).toBeGreaterThan(0);
    for (const text of mitEins) {
      expect(text).not.toMatch(/1 (Kind|Person) [^.;]*(besuchen|nehmen|spielen)/);
    }
  });

  it('„in … umrechnen“: Einheit in der Mehrzahl', () => {
    expect(['km', 's', 'h', 'd', 't', 'ℓ', '€'].map(unitIntoText)).toEqual(['Kilometer (km)', 'Sekunden (s)', 'Stunden (h)', 'Tage (d)', 'Tonnen (t)', 'Liter (ℓ)', 'Euro (€)']);
  });

  it('Malpunkt vor einer Potenz mit leerer Gruppe bleibt erhalten', () => {
    expect(malpunktKatex('63 \\cdot {}x^{4}')).toBe('63 \\cdot {}x^{4}');
  });
});
