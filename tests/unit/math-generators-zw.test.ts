// ZW-1 bis ZW-3: Generatorfamilien von Frau Zufall und Herrn Winkel – Vertrag, Darstellung, Varianten.
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { generateTask } from '../../src/math/registry';
import { validateAnswer, validateChoiceAnswer } from '../../src/math/validation';
import { renderFigure } from '../../src/geometry/svgRenderer';
import type { MathTask } from '../../src/math/types';

/** Familien mit erwarteten Varianten je Generatorniveau. */
export const ZW_FAMILIEN: Record<string, readonly [string[], string[], string[]]> = {
  'M05-DAT-01': [['ablesen', 'unterschied'], ['summe', 'zusammen-vergleich'], ['spannweite', 'zwischenwert']],
  'M05-DAT-02': [['anteil-ablesen', 'anzahl'], ['anteil-zusammen', 'anzahl-feiner'], ['gesamt-aus-teil', 'unterschied-anzahl']],
  'M05-DAT-03': [['ablesen', 'hoechster-wert'], ['groesster-anstieg', 'zunahme'], ['abnahme', 'zwischenwert']],
  'M05-DAT-04': [['ein-feld'], ['zwei-schritte'], ['aus-text']],
  'M05-KOM-01': [['baum-zaehlen', 'zaehlprinzip-zwei'], ['baum-ergaenzen', 'zaehlprinzip-drei'], ['baum-ohne-wiederholung', 'plaetze', 'ziffern-drei', 'ziffern-zwei']],
  'M05-FIG-01': [['art-erkennen', 'zugehoerigkeit'], ['gerade-und-strecke'], ['anzahl-wahr']],
  'M05-FIG-02': [['abstand', 'lage-wort'], ['abstand-parallelen', 'schreibweise'], ['punkt-mit-abstand', 'schreibweise-verneinung']],
  'M05-FIG-03': [['durchmesser', 'radius'], ['begriff', 'sachaufgabe'], ['mittelpunktabstand', 'reihe']],
  'M05-FIG-04': [['dreieck-winkel', 'viereck-erkennen'], ['dreieck-seiten', 'viereck-eigenschaft'], ['dreieck-seiten-und-winkel']],
  'M05-WIN-01': [['scheitel', 'winkelart-bild'], ['bezeichnung', 'winkelart-groesse'], ['bezeichnung-ueberstumpf', 'passende-groesse']],
  'M05-WIN-02': [['nebenwinkel', 'scheitelwinkel'], ['drei-geraden', 'drei-geraden-scheitel'], ['bedingung-summe', 'bedingung-unterschied', 'bedingung-vielfaches']],
  'M05-KOS-01': [['koordinate-ablesen', 'punkt-waehlen'], ['koordinaten-waehlen', 'quadrant'], ['rechteck-ergaenzen', 'verschieben']],
  'M06-SYM-01': [['bildpunkt-koordinate', 'eigenschaft'], ['abstand-bildpunkt', 'bildpunkt-waehlen'], ['achse-diagonal', 'laengentreue', 'winkeltreue']],
  'M06-SYM-02': [['anzahl-dreieck', 'anzahl-viereck'], ['basis-halbiert', 'basiswinkel', 'basiswinkel-45', 'genau-k-achsen', 'spitze-halbiert'], ['achsen-lage', 'keine-achse']],
  'M06-KON-01': [['eigenschaft', 'erkennen'], ['anwenden-abstand', 'anwenden-lot', 'anwenden-mittelsenkrechte', 'anwenden-winkelhalbierende', 'naechster-schritt'], ['reihenfolge']],
};

const N = 400;

function sichtbareTexte(t: MathTask): string[] {
  return [t.prompt, t.hint1.text, t.hint2.text, ...t.solution.map((s) => s.text), ...(t.choices ?? []).map((c) => c.text)];
}

function formeln(t: MathTask): string[] {
  return [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula ?? null)].filter(
    (f): f is string => typeof f === 'string',
  );
}

describe.each(Object.entries(ZW_FAMILIEN))('%s', (id, stufen) => {
  it.each([1, 2, 3] as const)('Niveau %i: Vertrag, Antwort, Darstellung, Varianten', (level) => {
    const varianten = new Set<string>();
    const fps = new Set<string>();
    for (let s = 0; s < N; s++) {
      const t = generateTask(id, level, `zw-${s}`);
      varianten.add(t.variant);
      fps.add(t.fingerprint);
      expect(t.generatorId).toBe(id);
      expect(t.difficulty).toBe(level);
      for (const text of sichtbareTexte(t)) {
        expect(text, `${id} ${t.seed}`).not.toMatch(/undefined|NaN|null|\[object|Infinity/);
        expect(text.trim().length).toBeGreaterThan(0);
      }
      for (const f of formeln(t)) expect(() => katex.renderToString(f, { throwOnError: true, strict: 'ignore' }), f).not.toThrow();
      if (t.answerType === 'single_choice') {
        expect(t.choices!.length).toBeGreaterThanOrEqual(3);
        expect(validateChoiceAnswer(t.expectedChoiceId!, t.choices!, t.expectedChoiceId!).state).toBe('correct');
      } else {
        const { n, d } = t.expected;
        const raw = d === 1 ? String(n) : t.answerType === 'number' ? String(n / d).replace('.', ',') : `${n}/${d}`;
        expect(validateAnswer(raw.replace('-', '−'), t.answerType, t.expected, t.requiredForm, t.targetDenominator).state, `${t.seed} ${raw}`).toBe('correct');
        // Kommazahlen nur, wenn die Antwortform sie zulässt (M05-FIG-03: halbe Zentimeter, Zehntelmeter).
        if (t.answerType === 'number') expect(d === 1 || t.requiredForm === 'any').toBe(true);
      }
      if (t.figure && t.figure.kind !== 'tabelle' && t.figure.kind !== 'teilflaechen-raster') {
        const r = renderFigure(t.figure, { id: 't' });
        expect(r, `${id} ${t.seed}`).not.toBeNull();
        expect(r!.svg).not.toMatch(/NaN|undefined|Infinity/);
      }
      // Die Abbildung verrät den gesuchten Zahlenwert nicht als Beschriftung (Diagramme: keine Wertbeschriftung).
      if (t.figure?.kind === 'kreisdiagramm') {
        for (const sek of t.figure.sektoren) expect(sek.beschriftung).not.toMatch(/\d/);
      }
    }
    expect([...varianten].sort()).toEqual([...stufen[level - 1]!].sort());
    expect(fps.size).toBeGreaterThan(N * 0.3);
  });
});
