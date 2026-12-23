// AF19c und LA-1: Begründungen mit Lücken (Eingabe, Auswertung, Familien) und Ergänzungen aus dem Sichtabgleich 7 bis 9.
// Die Schreibweisen prüft schreibweisen.test.ts für jede registrierte Familie.
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { renderFigure } from '../../src/geometry/svgRenderer';
import { generateTask } from '../../src/math/registry';
import type { MathTask } from '../../src/math/types';
import { validateTaskAnswer } from '../../src/math/validation';
import { missionRecipes, spezialmissionen, spezialmissionenWelten, zugangsRezepte } from '../../src/missions';
import { applyKey, emptyInput, keyToAction, serialize, type AnswerInput } from '../../src/ui/taskOverlay/answer';
import { typedRaw } from './overlayTyping';

const FAMILIEN: Record<string, readonly [string[], string[], string[]]> = {
  'M06-BEG-01': [['aequivalenz-widerlegen'], ['aequivalenz-umformen', 'ein-wert-genuegt-nicht'], ['faktor-ausklammern', 'gegenbeispiel-und-werte']],
  'M06-BEG-02': [['nicht-quotientengleich', 'quotientengleich'], ['gegenbeispiel-angeben', 'grundgebuehr'], ['fehler-in-der-tabelle']],
  'M07-BEG-01': [['stufen-und-nebenwinkel', 'vorzeichen-einer-potenz'], ['produktgleich', 'ungleichung-umkehren'], ['aussenwinkel', 'umkreismittelpunkt']],
  'M08-BEG-01': [['dreieck-existenz', 'funktion-oder-nicht'], ['besondere-loesungsmenge', 'kongruenz-begruenden'], ['geraden-senkrecht', 'kleinster-wert']],
  'M09-BEG-01': [['parallele-geraden', 'rechtwinklig-pruefen'], ['nicht-fifty-fifty', 'wurzel-aus-quadrat'], ['kreis-vergroessern', 'punkt-auf-gerade']],
  'M07-ERG-01': [['hyperbelast-erkennen', 'ortsbereich-zum-bild'], ['umkreis-inkreis-abstand'], ['punkt-im-ortsbereich']],
  'M08-ERG-01': [['gleichung-zur-beschreibung', 'nullstellen-am-graphen'], ['beschreibung-zur-tabelle', 'fehlender-anteil-am-baum'], ['anzahl-am-baum', 'nullstellen-pruefen']],
  'M09-ERG-01': [['gegenereignis-als-menge', 'wurzel-aus-quadrat'], ['fixgerade', 'potenz-einer-wurzel'], ['faktor-am-kreis', 'gleichungssystem-am-graphen']],
};
const N = 200;

const formeln = (t: MathTask): string[] => {
  const e = t.eingabe;
  const eingabe = e?.art === 'luecken' ? [...e.zeilen.flat().map((x) => ('formel' in x ? x.formel : undefined)), ...e.bausteine.map((b) => b.formel)] : [];
  return [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula), ...eingabe].filter((f): f is string => typeof f === 'string');
};

/** Alle Belegungen der Lücken mit verschiedenen Bausteinen. */
function belegungen(ids: readonly string[], n: number): string[][] {
  if (n === 0) return [[]];
  return ids.flatMap((id) => belegungen(ids.filter((x) => x !== id), n - 1).map((rest) => [id, ...rest]));
}

describe.each(Object.entries(FAMILIEN))('%s', (id, stufen) => {
  it.each([1, 2, 3] as const)('Niveau %i: Vertrag, Antwort, Darstellung, Varianten', { timeout: 30_000 }, (level) => {
    const varianten = new Set<string>();
    for (let s = 0; s < N; s++) {
      const t = generateTask(id, level, `beg-${s}`);
      varianten.add(t.variant);
      expect(generateTask(id, level, `beg-${s}`)).toEqual(t);
      for (const f of formeln(t)) katex.renderToString(f, { throwOnError: true, strict: 'ignore' });
      expect(validateTaskAnswer(typedRaw(t), t).state, `${t.variant} ${t.seed}`).toBe('correct');
      const e = t.eingabe;
      if (e?.art === 'luecken') {
        expect(new Set(e.bausteine.map((b) => b.formel ?? b.text)).size).toBe(e.bausteine.length);
        expect(e.bausteine.length).toBeGreaterThan(e.zulaessig[0]!.split(',').length);
        for (const b of e.bausteine) expect(b.text, t.variant).not.toMatch(/\\|NaN|undefined/);
        for (const z of e.zulaessig) expect(validateTaskAnswer(z, t).state).toBe('correct');
      }
      if (t.choices) expect(new Set(t.choices.map((c) => JSON.stringify(c.figure ?? c.formula ?? c.text))).size).toBe(t.choices.length);
      for (const f of [t.figure, ...(t.choices ?? []).map((c) => c.figure)]) {
        if (!f || f.kind === 'tabelle') continue;
        expect(renderFigure(f, { id: 't' })!.svg).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    expect([...varianten].sort()).toEqual(stufen[level - 1]);
  });
});

describe('Zuordnung zu den Aufträgen (LA-F1)', () => {
  it('jede Variante gehört auf ihrem Niveau zu mindestens einem angebotenen Lehrkraft-Auftrag derselben Stufe', () => {
    for (const [id, stufen] of Object.entries(FAMILIEN)) {
      stufen.forEach((varianten, i) => {
        const eintraege = missionRecipes.filter((r) => r.offered && r.stage === i + 1).flatMap((r) => r.pool).filter((e) => e.generatorId === id);
        expect(eintraege.every((e) => e.generatorLevel === i + 1)).toBe(true);
        for (const v of varianten) expect(eintraege.some((e) => e.variants === undefined || e.variants.includes(v)), `${id} ${v}`).toBe(true);
        for (const v of eintraege.flatMap((e) => e.variants ?? [])) expect(varianten, id).toContain(v);
      });
    }
  });
});

describe('Begründung mit Lücken (AF19c)', () => {
  const aufgabe = (id: string, level: 1 | 2 | 3, variant: string): MathTask => Array.from({ length: 60 }, (_, i) => generateTask(id, level, `l-${i}`)).find((t) => t.variant === variant)!;

  it('Gegenbeispiel: genau die rechnerisch schlüssigen Belegungen zählen, alle anderen nicht', () => {
    for (let s = 0; s < 40; s++) {
      const t = generateTask('M06-BEG-01', 3, `g-${s}`);
      if (t.variant !== 'gegenbeispiel-und-werte' || t.eingabe?.art !== 'luecken') continue;
      const { a, c } = t.params as { a: number; c: number };
      const wert = new Map(t.eingabe.bausteine.map((b) => [b.id, Number(b.text)]));
      for (const bel of belegungen([...wert.keys()], 3)) {
        const [x, u, v] = bel.map((id) => wert.get(id)!) as [number, number, number];
        const schluessig = u === a * x + c && v === (a + c) * x && u !== v;
        expect(validateTaskAnswer(bel.join(','), t).state, `${t.seed} ${x} ${u} ${v}`).toBe(schluessig ? 'correct' : 'incorrect');
      }
      expect(t.eingabe.zulaessig).toHaveLength(2);
    }
  });

  it('Kongruenz: Die Reihenfolge der Voraussetzungen ist gleichgültig', () => {
    const t = aufgabe('M08-BEG-01', 2, 'kongruenz-begruenden');
    const [x, y, name] = typedRaw(t).split(',');
    expect(validateTaskAnswer(`${y},${x},${name}`, t).state).toBe('correct');
    expect(validateTaskAnswer(`${name},${x},${y}`, t).state).toBe('incorrect');
  });

  it('unvollständige oder doppelte Belegung ist kein Fehlversuch', () => {
    const t = aufgabe('M06-BEG-01', 1, 'aequivalenz-widerlegen');
    for (const raw of ['', 'A', 'A,A,B,C', 'A,B,C,Z']) expect(validateTaskAnswer(raw, t).state, raw).toBe('invalid_input');
  });

  it('Die Musterlösung enthält jeden richtigen Baustein', () => {
    const t = aufgabe('M09-BEG-01', 1, 'parallele-geraden');
    if (t.eingabe?.art !== 'luecken') throw new Error('Lücken erwartet');
    const text = t.solution.map((s) => s.text).join(' ');
    for (const id of typedRaw(t).split(',')) expect(text).toContain(t.eingabe.bausteine.find((b) => b.id === id)!.text);
  });

  it('Eingabe: Baustein füllt die aktive Lücke, danach folgt die nächste leere; erneutes Antippen nimmt ihn zurück', () => {
    const t = aufgabe('M06-BEG-01', 1, 'aequivalenz-widerlegen');
    const druecke = (i: AnswerInput, ...tasten: string[]): AnswerInput => tasten.reduce((cur, k) => applyKey(cur, 'gaps', keyToAction(k, 'gaps')!), i);
    const start = emptyInput(t);
    expect(start.cells).toEqual(['', '', '', '']);
    const drei = druecke(start, 'b', 'A', 'd');
    expect(drei.cells).toEqual(['B', 'A', 'D', '']);
    expect(serialize(drei, 'gaps')).toBe('');
    expect(serialize(druecke(drei, 'c'), 'gaps')).toBe('B,A,D,C');
    expect(druecke(drei, 'a')).toMatchObject({ cells: ['B', '', 'D', ''], cell: 1 });
    // Ein anderer Baustein ersetzt den Inhalt der gewählten Lücke.
    expect(applyKey(applyKey(drei, 'gaps', { type: 'cell', index: 0 }), 'gaps', { type: 'pick', id: 'E' }).cells).toEqual(['E', 'A', 'D', '']);
    expect(druecke(drei, 'Delete')).toEqual(start);
    expect(keyToAction('5', 'gaps')).toBeNull();
  });
});

describe('Gegenbeispiel zur Proportionalität (AF19b, GW6-46)', () => {
  it('jeder höhere Preis außer dem proportionalen widerlegt die Behauptung', () => {
    const t = Array.from({ length: 40 }, (_, i) => generateTask('M06-BEG-02', 2, `p-${i}`)).find((x) => x.variant === 'gegenbeispiel-angeben')!;
    const { q, x, k } = t.params as { q: number; x: number; k: number };
    for (const wert of [q * x + 1, q * x * k + 1, 500]) if (wert !== q * x * k) expect(validateTaskAnswer(String(wert), t).state, String(wert)).toBe('correct');
    for (const wert of [q * x * k, q * x, 1]) expect(validateTaskAnswer(String(wert), t).state, String(wert)).toBe('incorrect');
  });
});

describe('Angebot', () => {
  it('in keiner Spezialmission und keinem Zugangsrätsel', () => {
    expect(JSON.stringify([spezialmissionen, spezialmissionenWelten, zugangsRezepte])).not.toMatch(/M0\d-(BEG|ERG)-/);
  });
});
