// Automatische Prüfungen P2.2.4 Teil B (Gleichungen und Sachaufgaben, M06-ALG-03):
// 3 Stufen × 1000 Instanzen, unabh\u00e4ngige BigInt-Referenz (tests/unit/algReference.ts).
//
// Geprüft: exakte Lösung aus den Aufgabenparametern, korrekte Probe, Grundmengen-
// mitgliedschaft (ℕ ohne null, ℤ, ℚ) anhand der kanonischen Rational-Darstellung,
// zulässige Lösungsstrategie (Umformungsstrich nur bei x + b = c und a · x = c,
// a ≠ 0; Rückwärtsrechnen bei mehrschrittigen Aufgaben), korrekte Umkehroperationen,
// mathematisch gültige Äquivalenzumformungen (dieselbe Operation auf beiden Seiten,
// keine Division durch null), Eindeutigkeit der Antwortoptionen, öffentlicher
// Antwortvalidator, Determinismus, JSON-Rundlauf und Fingerprints.
//
// Gegenproben: Division durch null, Lösung außerhalb der Grundmenge, fälschlich
// leere Lösungsmenge, falsche Umkehroperation, fehlerhafte Äquivalenzumformung.

import { describe, expect, it } from 'vitest';
import type { MathTask } from '../../src/math/types';
import { generators, generateTask, getGenerator } from '../../src/math/registry';
import { validateAnswer, validateChoiceAnswer } from '../../src/math/validation';
import { taskFingerprint } from '../../src/math/fingerprint';
import { makeRational } from '../../src/math/rational';
import { maszzahlText } from '../../src/math/units';
import { bnorm, bdiv, bsub, parseKonst, pruefeKette } from './algReference';

const ALG3_ID = 'M06-ALG-03';
const LEVELS = [1, 2, 3] as const;
const INSTANCES = 1000;

const ERWARTETE_VARIANTEN: Record<number, string[]> = {
  1: ['loesen-addition', 'loesen-multiplikation'],
  2: ['loesen-bruch', 'loesen-dezimal', 'grundmengenpruefung'],
  3: ['zahlraetsel', 'sachaufgabe-fass', 'sachaufgabe-kiste', 'sachaufgabe-ticket'],
};

/** Basis-Fingerprints von Teil A (gegenüber Teil A unverändert lassen) und Teil B selbst. */
const FINGERPRINT_BASIS_B: readonly (readonly [string, 1 | 2 | 3, string, string])[] = [
  ['M06-ALG-01', 1, 'a', '18638A4138E1BD84'],
  ['M06-ALG-01', 2, 'b', '811D9D42F0A75192'],
  ['M06-ALG-01', 3, 'c', 'EF6EE862F580AD3F'],
  ['M06-ALG-02', 1, 'd', 'C5BAA606A554011E'],
  ['M06-ALG-02', 2, 'e', '82E0E23D6046AB91'],
  ['M06-ALG-02', 3, 'f', '2997E11A2B65009B'],
  ['M06-ALG-03', 1, 'a', 'C71ACE3FE9D39449'],
  ['M06-ALG-03', 2, 'b', 'F197857EA6A8B627'],
  ['M06-ALG-03', 3, 'c', '7C092024546B83EA'],
];

const rat = (v: unknown): { n: number; d: number } => v as { n: number; d: number };
const zahl = (r: { n: number; d: number }) => bnorm(BigInt(r.n), BigInt(r.d));

// ---------------------------------------------------------------------------
// Unabhängige Gleichungsreferenz (eigene BigInt-Logik, ohne Generatorcode)
// ---------------------------------------------------------------------------

/** Exakte Lösung von a·x + b = c als BigInt-Bruch; Division durch null wird abgelehnt. */
export function refLoesung(a: { n: number; d: number }, b: { n: number; d: number }, c: { n: number; d: number }) {
  if (a.n === 0) {
    throw new Error('Division durch null (Koeffizient a = 0).');
  }
  return bdiv(bsub(zahl(c), zahl(b)), zahl(a));
}

/** Grundmengenmitgliedschaft: ℕ ohne null, ℤ, ℚ – exakt an der kanonischen Darstellung. */
export function refMitglied(g: 'N' | 'Z' | 'Q', r: { n: bigint; d: bigint }): boolean {
  if (g === 'Q') {
    return true;
  }
  if (r.d !== 1n) {
    return false;
  }
  return g === 'Z' ? true : r.n >= 1n;
}

/** KaTeX-Zahl (unabhängig formatiert): Ganze, endliche Dezimalzahl mit {,}, echter Bruch mit \tfrac. */
function refWert(r: { n: bigint; d: bigint }): string {
  if (r.d === 1n) {
    return r.n < 0n ? `(${r.n})` : String(r.n);
  }
  const dezimal = refDezimalText(r);
  if (dezimal !== null) {
    return dezimal;
  }
  const sign = r.n < 0n ? '-' : '';
  return `${sign}\\tfrac{${r.n < 0n ? -r.n : r.n}}{${r.d}}`;
}

/** Endliche Dezimaldarstellung mit KaTeX-Komma oder null. */
function refDezimalText(r: { n: bigint; d: bigint }): string | null {
  for (let k = 0n; k <= 6n; k++) {
    const scale = 10n ** k;
    if ((r.n * scale) % r.d === 0n) {
      const total = (r.n * scale) / r.d;
      const neg = total < 0n;
      const abs = neg ? -total : total;
      const roh = String(abs).padStart(Number(k) + 1, '0');
      const intPart = roh.slice(0, roh.length - Number(k));
      const decPart = roh.slice(roh.length - Number(k));
      const sign = neg ? '-' : '';
      return `${sign}${intPart}${k > 0n ? `{,}${decPart}` : ''}`;
    }
  }
  return null;
}

/** Erwartete KaTeX-Angabe der Gleichung a·x + b = c. */
function refAngabe(a: { n: number; d: number }, b: { n: number; d: number }, c: { n: number; d: number }): string {
  const aB = zahl(a);
  const bB = zahl(b);
  const cB = zahl(c);
  const aText = aB.n === 1n && aB.d === 1n ? 'x' : `${refWert(aB)}x`;
  if (bB.n === 0n) {
    return `${aText} = ${refWert(cB)}`;
  }
  const op = bB.n < 0n ? '-' : '+';
  return `${aText} ${op} ${refWert({ n: bB.n < 0n ? -bB.n : bB.n, d: bB.d })} = ${refWert(cB)}`;
}

/** Erwartete Umformungszeile (Strichnotation) mit der schulüblichen Umkehroperation. */
function refUmformung(a: { n: number; d: number }, b: { n: number; d: number }, c: { n: number; d: number }): string {
  const angabe = refAngabe(a, b, c);
  if (b.n === 0) {
    return `${angabe} \\;|\\; : ${refWert(zahl(a))}`;
  }
  const op = b.n < 0 ? '+' : '-';
  return `${angabe} \\;|\\; ${op} ${Math.abs(b.n)}`;
}

/** Erwartete Probenzeile: linke Seite mit eingesetzter Lösung gleich c. */
function refProbe(a: { n: number; d: number }, b: { n: number; d: number }, c: { n: number; d: number }, x: { n: bigint; d: bigint }): string {
  const aB = zahl(a);
  const bB = zahl(b);
  const cB = zahl(c);
  const aText = aB.n === 1n && aB.d === 1n ? '' : `${refWert(aB)} \\cdot `;
  const xText = x.d === 1n ? (x.n < 0n ? `(${x.n})` : String(x.n)) : `(${refWert(x)})`;
  if (bB.n === 0n) {
    return `${aText}${xText} = ${refWert(cB)}`;
  }
  const op = bB.n < 0n ? '-' : '+';
  return `${aText}${xText} ${op} ${refWert({ n: bB.n < 0n ? -bB.n : bB.n, d: bB.d })} = ${refWert(cB)}`;
}

/** Erwartete Lösungsmengenformel. */
function refLoesungsmenge(x: { n: bigint; d: bigint }): string {
  return `L = \\{${refWert(x)}\\}`;
}

/**
 * Prüft eine Umformungszeile „Angabe | Operation“ gegen die erwartete Umkehroperation:
 * x + b = c → | − b (bzw. | + |b|), a · x = c → | : a (a ≠ 0; Division durch null abgelehnt).
 */
export function refUmformungOk(erwartet: string, gefunden: string): boolean {
  return erwartet === gefunden;
}

type LoesungsmengeDarstellung = { leer: true } | { leer: false; wert: { n: bigint; d: bigint } };

/** Lösungsmenge aus dem Klartext („L = \u2205“ oder „L = {…}“); null bei unbekanntem Format. */
function lmAusText(text: string): LoesungsmengeDarstellung | null {
  if (text === 'L = \u2205') {
    return { leer: true };
  }
  const m = /^L = \{(.+)\}$/.exec(text);
  if (m === null) {
    return null;
  }
  try {
    return { leer: false, wert: parseKonst((m[1] as string).replace(/\{,\}/g, '.')) };
  } catch {
    return null;
  }
}

/** Lösungsmenge aus der KaTeX-Formel („L = \emptyset“ oder „L = \{…\}“); null bei unbekanntem Format. */
function lmAusFormel(formula: string | null | undefined): LoesungsmengeDarstellung | null {
  if (formula === null || formula === undefined) {
    return null;
  }
  if (formula === 'L = \\emptyset') {
    return { leer: true };
  }
  const m = /^L = \\{(.+)\\}$/.exec(formula.replace(/\{,\}/g, '.'));
  if (m === null) {
    return null;
  }
  try {
    return { leer: false, wert: parseKonst(m[1] as string) };
  } catch {
    return null;
  }
}

/** Zwei Darstellungen derselben Lösungsmenge vergleichen. */
function lmGleich(a: LoesungsmengeDarstellung, b: LoesungsmengeDarstellung): boolean {
  if (a.leer !== b.leer) {
    return false;
  }
  if (a.leer) {
    return true;
  }
  const wa = (a as { leer: false; wert: { n: bigint; d: bigint } }).wert;
  const wb = (b as { leer: false; wert: { n: bigint; d: bigint } }).wert;
  return wa.n === wb.n && wa.d === wb.d;
}

/** Prüft eine komplette M06-ALG-03-Instanz gegen die unabhängige Referenz. */
function pruefeInstanz(task: MathTask): string[] {
  const probleme: string[] = [];
  const p = task.params;
  const a = rat(p['a']);
  const b = rat(p['b']);
  const c = rat(p['c']);
  const g = p['grundmenge'] as 'N' | 'Z' | 'Q';
  const loesungsmenge = p['loesungsmenge'] as 'wert' | 'leer';

  if (task.topicId !== 'RS-M6-LB5' || task.grade !== 6 || task.profile !== 'alle' || task.calculatorAllowed !== false) {
    probleme.push('Kopfdaten.');
  }
  if (p['art'] === 'multiplikation' || p['art'] === 'sachaufgabe' || p['art'] === 'zahlraetsel') {
    if (a.n === 0) {
      probleme.push('Koeffizient a = 0 (Division durch null möglich).');
    }
  }

  const loesung = refLoesung(a, b, c);
  const mitglied = refMitglied(g, loesung);

  // Konsistenz: Wert-Aufgaben brauchen Mitglied, leere Aufgaben kein Mitglied.
  const istGrundmengenpruefung = task.variant === 'grundmengenpruefung';
  if (loesungsmenge === 'wert') {
    if (!mitglied) {
      probleme.push('Fälschlich leere Lösungsmenge behauptet: Wert-Aufgabe, aber Lösung ∉ G.');
    }
    if (task.answerType === 'single_choice' && !istGrundmengenpruefung) {
      probleme.push('Wert-Aufgabe als Single Choice ausgegeben.');
    }
    if (task.answerType !== 'single_choice') {
      const expected = task.expected;
      if (!(bnorm(BigInt(expected.n), BigInt(expected.d)).n === loesung.n && bnorm(BigInt(expected.n), BigInt(expected.d)).d === loesung.d)) {
        probleme.push(`Erwarteter Wert ${expected.n}/${expected.d} ≠ Referenz ${loesung.n}/${loesung.d}.`);
      }
    }
  } else {
    if (mitglied) {
      probleme.push('Leere Lösungsmenge behauptet, aber die Lösung liegt in G.');
    }
    if (task.answerType !== 'single_choice') {
      probleme.push('Leere Lösungsmenge nicht als Single Choice gestellt.');
    }
  }

  // Angabe im Aufgabentext (KaTeX) stimmt mit den Parametern überein.
  const art = String(p['art']);
  const angabeErwartet =
    art === 'zahlraetsel' || art === 'sachaufgabe'
      ? null
      : refAngabe(a, b, c);
  if (angabeErwartet !== null && task.promptFormula !== angabeErwartet) {
    probleme.push(`Angabe „${task.promptFormula}“ ≠ erwartet „${angabeErwartet}“.`);
  }

  // Erwartete Formeln der Musterlösung (unabhängig konstruiert).
  const erwarteteFormeln = new Set<string>();
  if (art === 'addition' || art === 'multiplikation') {
    erwarteteFormeln.add(refUmformung(a, b, c));
    erwarteteFormeln.add(`x = ${refWert(loesung)}`);
    erwarteteFormeln.add(refProbe(a, b, c, loesung));
    erwarteteFormeln.add(loesungsmenge === 'wert' ? refLoesungsmenge(loesung) : 'L = \\emptyset');
  } else if (art === 'zahlraetsel') {
    const op = b.n < 0 ? '-' : '+';
    const rueckOp = b.n > 0 ? '-' : '+';
    const erst = c.n - b.n;
    erwarteteFormeln.add(`${a.n} \\cdot x ${op} ${Math.abs(b.n)} = ${c.n}`);
    erwarteteFormeln.add(`${c.n} ${rueckOp} ${Math.abs(b.n)} = ${erst}`);
    erwarteteFormeln.add(`${erst} : ${a.n} = ${loesung.n}`);
    erwarteteFormeln.add(`${a.n} \\cdot ${loesung.n} ${op} ${Math.abs(b.n)} = ${c.n}`);
    erwarteteFormeln.add(refLoesungsmenge(loesung));
  } else if (art === 'sachaufgabe') {
    const erst = c.n - b.n;
    erwarteteFormeln.add(`${a.n} \\cdot x + ${b.n} = ${c.n}`);
    erwarteteFormeln.add(`${c.n} - ${b.n} = ${erst}`);
    erwarteteFormeln.add(`${erst} : ${a.n} = ${loesung.n}`);
    erwarteteFormeln.add(`${a.n} \\cdot ${loesung.n} + ${b.n} = ${c.n}`);
    erwarteteFormeln.add(refLoesungsmenge(loesung));
  }

  let hatL = false;
  for (const schritt of task.solution) {
    if (schritt.text.length === 0) {
      probleme.push('Leerer Lösungsschritt.');
    }
    if (schritt.formula === null) {
      continue;
    }
    if (/^L = /.test(schritt.formula)) {
      hatL = true;
    }
    if (schritt.formula.includes('|')) {
      // Umformungszeile: Strichnotation, nur bei einstufigen Formen.
      if (art !== 'addition' && art !== 'multiplikation') {
        probleme.push(`Umformungsstrich bei unzulässiger Form (${art}).`);
      }
      if (!erwarteteFormeln.has(schritt.formula)) {
        probleme.push(`Umformungszeile „${schritt.formula}“ entspricht nicht der Umkehroperation.`);
      }
      continue;
    }
    if (erwarteteFormeln.has(schritt.formula)) {
      if (!/^L = /.test(schritt.formula) && !/^x = /.test(schritt.formula) && !schritt.formula.includes('x')) {
        // Rechenketten zusätzlich mathematisch prüfen (Probe, Rückwärtsrechnen);
        // Formeln mit x sind Gleichungsangaben und per Zeichenvergleich gesichert.
        probleme.push(...pruefeKette(schritt.formula).map((x) => `Kette: ${x}`));
      }
      continue;
    }
    if (/^x = /.test(schritt.formula)) {
      probleme.push(`Lösungszeile „${schritt.formula}“ nicht erwartungsgemäß.`);
      continue;
    }
    probleme.push(`Unerwartete Formel „${schritt.formula}“ in der Musterlösung.`);
  }
  if (!hatL) {
    probleme.push('Keine Lösungsmengenformel (L = …) in der Musterlösung.');
  }
  if (task.hint1.text.length === 0 || task.hint2.text.length === 0 || task.hint1.formula !== null || task.hint2.formula !== null) {
    probleme.push('Hinweise unvollständig.');
  }

  // Hinweise verraten nicht das Ergebnis (ganzzahlige Lösungen mit Betrag ≥ 10).
  // Zahlen, die bereits im Aufgabentext oder in der Angabe stehen, sind keine
  // verräterischen Angaben; geprüft wird nur, was darüber hinausgeht.
  if (task.answerType === 'number' && task.expected.d === 1 && Math.abs(task.expected.n) >= 10) {
    const loesungstext = String(Math.abs(task.expected.n));
    const sichtbar = `${task.prompt} ${task.promptFormula ?? ''}`;
    const muster = new RegExp(`(?<![0-9])${loesungstext}(?![0-9])`);
    if ((muster.test(task.hint1.text) || muster.test(task.hint2.text)) && !muster.test(sichtbar)) {
      probleme.push('Hinweis nennt die Lösung.');
    }
  }

  // Sichtbarer Text: kein HTML, kein ASCII-Minus zwischen Zahlen, keine Schrägstrich-Brüche.
  for (const text of [task.prompt, ...(task.choices ?? []).map((w) => w.text)]) {
    if (text.includes('<') || text.includes('>') || /\d\s*-\s*\d/.test(text) || /\d\s*\/\s*\d/.test(text)) {
      probleme.push(`Klartext-Hygiene: „${text}“.`);
    }
  }

  // Öffentlicher Validator.
  if (task.answerType === 'number') {
    const ok = validateAnswer(maszzahlText(task.expected), 'number', task.expected, task.requiredForm, null);
    if (ok.state !== 'correct') {
      probleme.push(`Validator lehnt richtige Lösung ab: ${ok.state}`);
    }
    const falsch = makeRational(task.expected.n + task.expected.d, task.expected.d);
    if (validateAnswer(maszzahlText(falsch), 'number', task.expected, task.requiredForm, null).state === 'correct') {
      probleme.push('Validator akzeptiert falsche Lösung.');
    }
    if (task.requiredForm === 'integer' && maszzahlText(task.expected).indexOf(',') === -1) {
      const dezimal = validateAnswer(`${task.expected.n},0`, 'number', task.expected, 'integer', null);
      if (dezimal.state !== 'needs_form') {
        probleme.push(`Ganzzahlform nicht erzwungen: ${dezimal.state}`);
      }
    }
  } else if (task.answerType === 'fraction') {
    const e = task.expected;
    const richtig = validateAnswer(`${e.n}/${e.d}`, 'fraction', e, 'fraction_reduced', null);
    if (richtig.state !== 'correct') {
      probleme.push(`Validator lehnt richtigen Bruch ab: ${richtig.state}`);
    }
    const ungekuerzt = validateAnswer(`${e.n * 2}/${e.d * 2}`, 'fraction', e, 'fraction_reduced', null);
    if (ungekuerzt.state !== 'needs_form') {
      probleme.push(`Ungekürzter Bruch nicht als Formfehler erkannt: ${ungekuerzt.state}`);
    }
    const falsch = validateAnswer(`${e.n + 1}/${e.d}`, 'fraction', e, 'fraction_reduced', null);
    if (falsch.state !== 'incorrect') {
      probleme.push('Validator akzeptiert falschen Bruch.');
    }
  } else {
    // Single Choice (leere Lösungsmenge): genau eine Option ist mathematisch richtig.
    const choices = task.choices;
    if (choices === null || task.expectedChoiceId === null) {
      probleme.push('Single Choice ohne Optionen.');
    } else {
      const wahrheiten = choices.map((wahl) => {
        const ausText = lmAusText(wahl.text);
        const ausFormel = lmAusFormel(wahl.formula);
        if (ausText === null || ausFormel === null || !lmGleich(ausText, ausFormel)) {
          probleme.push(`Option ${wahl.id}: Klartext und KaTeX-Formel zeigen nicht dieselbe Lösungsmenge („${wahl.text}“ / „${wahl.formula ?? ''}“).`);
          return false;
        }
        if (ausText.leer) {
          return !mitglied;
        }
        const wert = (ausText as { leer: false; wert: { n: bigint; d: bigint } }).wert;
        return mitglied && wert.n === loesung.n && wert.d === loesung.d;
      });
      if (wahrheiten.filter(Boolean).length !== 1) {
        probleme.push(`Erwartet genau eine richtige Option, gefunden: ${wahrheiten.filter(Boolean).length}`);
      }
      const index = wahrheiten.findIndex(Boolean);
      if (choices[index]?.id !== task.expectedChoiceId) {
        probleme.push('Richtige Option nicht als erwartete Antwort markiert.');
      }
      if (choices.length !== 4 || new Set(choices.map((w) => w.id)).size !== 4 || new Set(choices.map((w) => w.text)).size !== 4) {
        probleme.push('Antwortoptionen nicht eindeutig.');
      }
      const falsche = validateChoiceAnswer('X9', choices, task.expectedChoiceId);
      if (falsche.state !== 'invalid_input') {
        probleme.push('Unbekannte Antwort-ID nicht abgelehnt.');
      }
      const richtige = validateChoiceAnswer(task.expectedChoiceId, choices, task.expectedChoiceId);
      if (richtige.state !== 'correct') {
        probleme.push('Validator lehnt richtige Antwort-ID ab.');
      }
      const andere = choices.find((w) => w.id !== task.expectedChoiceId);
      if (andere && validateChoiceAnswer(andere.id, choices, task.expectedChoiceId).state !== 'incorrect') {
        probleme.push('Validator akzeptiert falsche Antwort-ID.');
      }
    }
  }
  return probleme;
}

describe('Registry', () => {
  it('enthält 22 Familien; M06-ALG-03 ist registriert (RS-M6-LB5, Jg. 6)', () => {
    expect(generators).toHaveLength(22);
    const ids = generators.map((g) => g.generatorId);
    expect(ids.slice(21)).toEqual([ALG3_ID]);
    const g = getGenerator(ALG3_ID);
    expect(g.topicId).toBe('RS-M6-LB5');
    expect(g.grade).toBe(6);
  });

  it('Fingerprints von Teil A bleiben gegenüber Teil B unverändert', () => {
    for (const [id, level, seed, fingerprint] of FINGERPRINT_BASIS_B) {
      expect(generateTask(id, level, seed).fingerprint).toBe(fingerprint);
    }
  });
});

describe(`Generatorprüfungen Gleichungen (${ALG3_ID}, 3 × ${INSTANCES} = ${3 * INSTANCES})`, () => {
  for (const level of LEVELS) {
    it(`${ALG3_ID} Stufe ${level}: ${INSTANCES} Instanzen, Referenzlösung, Probe, Grundmenge, Validator, Determinismus`, () => {
      const gesehen = new Map<string, number>();
      const fingerprints = new Set<string>();
      const probleme: string[] = [];
      for (let i = 0; i < INSTANCES; i++) {
        const seed = `algb-${ALG3_ID}-L${level}-${i}`;
        const task = generateTask(ALG3_ID, level, seed);
        gesehen.set(task.variant, (gesehen.get(task.variant) ?? 0) + 1);
        fingerprints.add(task.fingerprint);
        const wieder = generateTask(ALG3_ID, level, seed);
        if (JSON.stringify(wieder) !== JSON.stringify(task)) {
          probleme.push(`${seed}: nicht deterministisch`);
        }
        if (JSON.stringify(JSON.parse(JSON.stringify(task))) !== JSON.stringify(task)) {
          probleme.push(`${seed}: nicht JSON-stabil`);
        }
        const fp = taskFingerprint({
          prompt: task.prompt,
          promptFormula: task.promptFormula,
          figure: task.figure,
          answerType: task.answerType,
          requiredForm: task.requiredForm,
          targetDenominator: task.targetDenominator,
          choices: task.choices,
        });
        if (fp !== task.fingerprint) {
          probleme.push(`${seed}: Fingerprint`);
        }
        probleme.push(...pruefeInstanz(task));
        if (probleme.length > 8) {
          break;
        }
      }
      expect(probleme.slice(0, 8)).toEqual([]);
      expect([...gesehen.keys()].sort()).toEqual([...ERWARTETE_VARIANTEN[level] as string[]].sort());
      for (const v of ERWARTETE_VARIANTEN[level] as string[]) {
        expect(gesehen.get(v) ?? 0).toBeGreaterThanOrEqual(10);
      }
      expect(fingerprints.size).toBeGreaterThanOrEqual(100);
    }, 180_000);
  }
});

// ---------------------------------------------------------------------------
// Gegenproben: die Prüfungen erkennen die tatsächlichen Fehler
// ---------------------------------------------------------------------------

describe('Gegenproben Gleichungen', () => {
  it('Division durch null wird abgelehnt; alle Multiplikationsaufgaben haben a ≠ 0', () => {
    expect(() => refLoesung({ n: 0, d: 1 }, { n: 0, d: 1 }, { n: 5, d: 1 })).toThrow();
    const task = finde('loesen-multiplikation');
    const a = rat(task.params['a']);
    expect(a.n).not.toBe(0);
  });

  it('Lösung außerhalb der Grundmenge wird erkannt (2x = 5 über ℤ → x = 2,5 ∉ ℤ)', () => {
    const loesung = refLoesung({ n: 2, d: 1 }, { n: 0, d: 1 }, { n: 5, d: 1 });
    expect(refMitglied('Q', loesung)).toBe(true);
    expect(refMitglied('Z', loesung)).toBe(false);
    expect(refMitglied('N', { n: 0n, d: 1n })).toBe(false);
    expect(refMitglied('N', { n: 1n, d: 1n })).toBe(true);
    expect(refMitglied('Z', { n: 0n, d: 1n })).toBe(true);
  });

  it('Fälschlich leere Lösungsmenge (Grundmenge geändert) wird von der Konsistenzprüfung erkannt', () => {
    const task = finde('grundmengenpruefung');
    const kaputt = { ...task, params: { ...task.params, grundmenge: 'Q' } } as MathTask;
    const probleme = pruefeInstanz(kaputt);
    expect(probleme.some((x) => x.includes('Lösungsmenge'))).toBe(true);
    const zulaessig = finde('loesen-multiplikation');
    const verleert = { ...zulaessig, params: { ...zulaessig.params, loesungsmenge: 'leer' } } as MathTask;
    expect(pruefeInstanz(verleert).some((x) => x.includes('Lösungsmenge'))).toBe(true);
    expect(pruefeInstanz(zulaessig)).toEqual([]);
  });

  it('Falsche Umkehroperationen werden erkannt (nur die schulübliche Umkehrung ist erwartungsgemäß)', () => {
    const a = { n: 1, d: 1 };
    const b = { n: 7, d: 1 };
    const c = { n: 12, d: 1 };
    const erwartet = refUmformung(a, b, c);
    expect(refUmformungOk(erwartet, 'x + 7 = 12 \\;|\\; - 7')).toBe(true);
    expect(refUmformungOk(erwartet, 'x + 7 = 12 \\;|\\; - 5')).toBe(false);
    expect(refUmformungOk(erwartet, 'x + 7 = 12 \\;|\\; + 7')).toBe(false);
    const erwartetM = refUmformung({ n: 2, d: 1 }, { n: 0, d: 1 }, { n: 16, d: 1 });
    expect(refUmformungOk(erwartetM, '2x = 16 \\;|\\; : 2')).toBe(true);
    expect(refUmformungOk(erwartetM, '2x = 16 \\;|\\; : 4')).toBe(false);
    expect(refUmformungOk(erwartetM, '2x = 16 \\;|\\; - 2')).toBe(false);
  });

  it('Fehlerhafte Äquivalenzumformung und falsche Probe werden mathematisch erkannt', () => {
    expect(pruefeKette('3 \\cdot 7 + 5 = 26')).toEqual([]);
    expect(pruefeKette('3 \\cdot 7 + 5 = 27').length).toBeGreaterThan(0);
    expect(pruefeKette('26 - 5 = 21')).toEqual([]);
    expect(pruefeKette('26 - 5 = 22').length).toBeGreaterThan(0);
    expect(pruefeKette('21 : 3 = 7')).toEqual([]);
    expect(pruefeKette('21 : 3 = 6').length).toBeGreaterThan(0);
    expect(pruefeKette('2 \\cdot 2{,}5 = 5')).toEqual([]);
  });
});

  it('Grundmengenpr\u00fcfung: gleiches Single-Choice-Format f\u00fcr leere und nicht leere L\u00f6sungsmenge (Regression K05)', () => {
    let leer = 0;
    let wert = 0;
    for (let i = 0; i < 400; i++) {
      const task = generateTask(ALG3_ID, 2, `regression-k05-${i}`);
      if (task.variant !== 'grundmengenpruefung') {
        continue;
      }
      expect(task.answerType).toBe('single_choice');
      const choices = task.choices as NonNullable<MathTask['choices']>;
      expect(choices.length).toBe(4);
      expect(choices.some((c) => c.text === 'L = \u2205')).toBe(true);
      expect(choices.filter((c) => /^L = \{/.test(c.text)).length).toBe(3);
      if (task.params['loesungsmenge'] === 'leer') {
        leer++;
      } else {
        wert++;
      }
      expect(pruefeInstanz(task)).toEqual([]);
    }
    expect(leer).toBeGreaterThan(10);
    expect(wert).toBeGreaterThan(10);
  });

  it('Verr\u00e4terische KaTeX-Option wird erkannt: L = \u2205 mit Formel L = {0} schl\u00e4gt fehl (Regression K06)', () => {
    let task: MathTask | null = null;
    for (let i = 0; i < 2000 && task === null; i++) {
      const t = generateTask(ALG3_ID, 2, `gegenprobe-k06-${i}`);
      if (t.variant === 'grundmengenpruefung' && t.params['loesungsmenge'] === 'leer') {
        task = t;
      }
    }
    if (task === null) {
      throw new Error('Keine grundmengenpruefung mit leerer L\u00f6sungsmenge gefunden.');
    }
    const t = task;
    expect(pruefeInstanz(t)).toEqual([]);
    const kaputt = {
      ...t,
      choices: (t.choices as NonNullable<MathTask['choices']>).map((c) =>
        c.id === t.expectedChoiceId ? { ...c, formula: 'L = \\{0\\}' } : c,
      ),
    } as MathTask;
    expect(pruefeInstanz(kaputt).length).toBeGreaterThan(0);
  });


/** Sucht die erste Instanz einer Variante (deterministisch, begrenzte Suche). */
function finde(variante: string): MathTask {
  for (let i = 0; i < 5000; i++) {
    const task = generateTask(ALG3_ID, variante.startsWith('sachaufgabe') || variante === 'zahlraetsel' ? 3 : variante === 'grundmengenpruefung' || variante === 'loesen-bruch' || variante === 'loesen-dezimal' ? 2 : 1, `gegenprobe-algb-${i}`);
    if (task.variant === variante) {
      return task;
    }
  }
  throw new Error(`Keine Instanz von ${variante} gefunden.`);
}
