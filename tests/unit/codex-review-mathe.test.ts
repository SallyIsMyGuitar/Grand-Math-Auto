// Regressionen zu den Mathematikbefunden M01 bis M05 des unabhängigen Abschlussreviews (22.12.2026).
import { describe, expect, it } from 'vitest';
import { generateTask, generators } from '../../src/math/registry';
import type { GeoSkizzeFigure, MathTask, Rational, TaskFigure } from '../../src/math/types';
import { validateTaskAnswer } from '../../src/math/validation';

/** Aufgaben einer Variante aus den ersten 200 Seeds. */
const aufgaben = (id: string, niveau: 1 | 2 | 3, variante: string): MathTask[] =>
  Array.from({ length: 200 }, (_, s) => generateTask(id, niveau, `R${s}`)).filter((t) => t.variant === variante);
const zahl = (t: MathTask, k: string): number => Number(t.params[k]);
const loesungstext = (t: MathTask): string => t.solution.map((s) => `${s.text} ${s.formula ?? ''}`).join(' ');
const komma = (zehntel: number): string => `${Math.floor(zehntel / 10)}{,}${zehntel % 10}`;

describe('M01: kleinste Zahl beim Runden auf Zehntel', () => {
  const alle = aufgaben('M06-GW-08', 3, 'kleinste-zahl').filter((t) => t.params['kleinste'] === true);

  it('geht ein Zehntel zurück, auch über den Einer hinweg', () => {
    expect(alle.some((t) => zahl(t, 'n') % 10 === 0)).toBe(true);
    for (const t of alle) {
      const n = zahl(t, 'n');
      expect(loesungstext(t)).toContain(`${komma(n)} - 0{,}1 = ${komma(n - 1)}`);
      expect(loesungstext(t)).not.toContain('um 1 kleiner');
      expect(t.expected.n / t.expected.d).toBeCloseTo((n - 1) / 10 + 0.05, 5);
    }
  });

  it('R47: 3,0 führt über 2,9 zu 2,95', () => {
    const t = generateTask('M06-GW-08', 3, 'R47');
    expect(t.params).toMatchObject({ n: 30, kleinste: true });
    expect(loesungstext(t)).toContain('3{,}0 - 0{,}1 = 2{,}9');
    expect(validateTaskAnswer('2,95', t).state).toBe('correct');
  });
});

/** Maße eines Schrägbilds, nur aus den Punkten der Abbildung bestimmt. */
const masse = (f: TaskFigure | null | undefined) => {
  const p = new Map((f as GeoSkizzeFigure).punkte.map((q) => [q.name, q]));
  const [A, B, D] = [p.get('A')!, p.get('B')!, p.get('D')!];
  const kanten = ['A', 'B', 'C', 'D'].map((n) => [p.get(`${n}2`)!.x - p.get(n)!.x, p.get(`${n}2`)!.y - p.get(n)!.y] as const);
  for (const k of kanten) {
    expect(k[0]).toBeCloseTo(kanten[0]![0], 5);
    expect(k[1]).toBeCloseTo(kanten[0]![1], 5);
  }
  const [tx, ty] = kanten[0]!;
  return { breite: B.x - A.x, hoehe: D.y - A.y, laenge: Math.hypot(tx, ty), diagonal: Math.abs(tx - ty) < 1e-5 };
};
/** Abweichungen vom richtigen Schrägbild: Tiefe auf der Kästchendiagonalen, Länge halbiert (GI 5 S. 12). */
const fehler = (f: TaskFigure | null | undefined, a: number, c: number, t: number): string[] => {
  const m = masse(f);
  return [
    ...(m.breite === a ? [] : ['breite']),
    ...(m.hoehe === c ? [] : ['hoehe']),
    ...(Math.abs(m.laenge - t / 2) < 1e-5 ? [] : ['laenge']),
    ...(m.diagonal ? [] : ['richtung']),
  ];
};

describe('M02 und M05: Schrägbild auf Karopapier', () => {
  it('Auswahl: genau ein richtiges Bild, jedes falsche mit genau einem Fehler', () => {
    const alle = aufgaben('M05-GW-08', 3, 'schraegbild-auswaehlen');
    expect(alle.length).toBeGreaterThan(50);
    for (const t of alle) {
      const [a, c, tiefe] = [zahl(t, 'a'), zahl(t, 'c'), zahl(t, 't')];
      const richtig = t.choices!.find((x) => x.id === t.expectedChoiceId)!;
      expect(fehler(richtig.figure, a, c, tiefe), t.seed).toEqual([]);
      const falsch = t.choices!.filter((x) => x !== richtig).map((x) => fehler(x.figure, a, c, tiefe));
      expect(falsch.map((x) => x.join()).sort(), t.seed).toEqual(['hoehe', 'laenge', 'richtung']);
    }
  });

  it('Fehlersuche: Das Bild weicht genau in dem Merkmal ab, das die richtige Aussage nennt', () => {
    const merkmal = [['laenge'], ['richtung'], ['hoehe'], []];
    const aussage = [/nicht auf die Hälfte/, /nicht auf Kästchendiagonalen/, /Höhe der Vorderfläche/, /richtig gezeichnet/];
    const alle = aufgaben('M05-GW-08', 3, 'fehler-im-schraegbild');
    expect(new Set(alle.map((t) => zahl(t, 'fall'))).size).toBe(4);
    for (const t of alle) {
      const fall = zahl(t, 'fall');
      expect(fehler(t.figure, zahl(t, 'a'), zahl(t, 'c'), zahl(t, 't')), t.seed).toEqual(merkmal[fall]);
      expect(t.choices!.find((x) => x.id === t.expectedChoiceId)!.text).toMatch(aussage[fall]!);
    }
  });

  it('Tiefe: gefragt ist die gezeichnete Länge, keine Abbildung wird angekündigt', () => {
    for (const t of aufgaben('M05-GW-08', 2, 'tiefe-im-schraegbild')) {
      expect(t.expected).toEqual({ n: zahl(t, 't') / 2, d: 1 });
      expect(t.prompt).toContain('Kästchenlängen');
      expect(t.prompt).not.toContain('schon gezeichnet');
      expect(loesungstext(t)).not.toContain('diagonale');
    }
  });
});

describe('M03: Grundmenge zu einer Anzahl', () => {
  it('ℕ ist nur richtig, wenn der Text die Null ausschließt', () => {
    const alle = aufgaben('M06-GW-17', 2, 'grundmenge-waehlen');
    const natuerlich = alle.filter((t) => t.choices!.find((x) => x.id === t.expectedChoiceId)!.formula!.includes('{N}'));
    expect(new Set(natuerlich.map((t) => t.params['fall'])).size).toBe(2);
    for (const t of natuerlich) expect(t.prompt).toMatch(/mindestens ein/);
  });
});

describe('M04: Schreibweise bei Zahlfeldern', () => {
  it('ein Bruch führt zu einer Meldung, die die verlangte Schreibweise nennt; die Dezimalzahl zählt', () => {
    const felder = generateTask('M06-GW-17', 3, 'R0');
    const bruch = validateTaskAnswer('0;-3/2;-3', felder);
    expect(bruch.state).toBe('invalid_input');
    expect(bruch.message).toContain('ganze Zahl oder eine Dezimalzahl');
    expect(validateTaskAnswer('0;-1,5;-3', felder).state).toBe('correct');
    const intervall = generateTask('M07-ALG-03', 2, 'R0');
    expect(validateTaskAnswer('[14/2;∞[', intervall).message).toContain('ganze Zahl oder eine Dezimalzahl');
    expect(validateTaskAnswer('[7;∞[', intervall).state).toBe('correct');
  });

  it('jede Lösung in einem Zahlfeld ist als Dezimalzahl mit höchstens sechs Nachkommastellen schreibbar', { timeout: 60_000 }, () => {
    const werte = (t: MathTask): (Rational | null)[] => {
      if (t.answerType === 'number') return t.eingabe === undefined ? [t.expected] : [];
      if (t.answerType === 'pair') return [t.expectedPair!.x, t.expectedPair!.y];
      if (t.answerType === 'interval') return [t.expectedInterval!.links, t.expectedInterval!.rechts];
      if (t.eingabe?.art === 'felder') return [...t.eingabe.werte];
      return t.eingabe?.art === 'loesungsmenge' ? [t.eingabe.wert] : [];
    };
    for (const { generatorId: id } of generators) {
      for (const niveau of [1, 2, 3] as const) {
        for (let s = 0; s < 40; s++) {
          const t = generateTask(id, niveau, `R${s}`);
          for (const w of werte(t)) if (w !== null) expect(Math.abs((w.n * 1_000_000) % w.d), `${id} N${niveau} ${t.seed}`).toBe(0);
        }
      }
    }
  });
});
