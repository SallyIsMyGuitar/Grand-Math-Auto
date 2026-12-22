// Gegenproben und gezielte Regressionstests P2.2.5 Teil A.
//
// Jede Gegenprobe verändert genau einen sichtbaren Aufgabeninhalt (Aufgabentext,
// Tabellenzelle, Graphdaten, Antwortmöglichkeiten) oder den Antwortvertrag und
// weist nach, dass die unabhängige Prüfung (tests/unit/propChecks.ts) den Fehler
// tatsächlich erkennt. Zusätzlich prüfen gezielte Fälle die Mathematik der
// Zuordnungsgraphen am Rand (Ursprung, Definitionslücke, Skalierung).

import { describe, expect, it } from 'vitest';
import type {
  MathTask,
  ProzentstreifenFigure,
  TabelleFigure,
  ZuordnungsgraphFigure,
} from '../../src/math/types';
import { taskFingerprint } from '../../src/math/fingerprint';
import { pruefeProzentstreifenFigur } from '../../src/math/prozent';
import { bmake, refRational } from './mathReference';
import { refAmount } from './propReference';
import { generateTask, generators } from '../../src/math/registry';
import { canonicalSeed } from '../../src/math/random';
import { pruefeZuordnungsFigur, ursprungsHalbgeradeFaktor, zuordnungTeilstriche } from '../../src/math/zuordnung';
import { renderFigure } from '../../src/geometry/svgRenderer';
import { pruefePropTask } from './propChecks';

/** Erste Aufgabe einer Variante in einer Stufe, die eine Zusatzbedingung erfüllt. */
function aufgabe(
  familie: string,
  level: 1 | 2 | 3,
  variante: string,
  bedingung: (task: MathTask) => boolean = () => true,
): MathTask {
  for (let i = 0; i < 1000; i++) {
    const task = generateTask(familie, level, canonicalSeed(familie, level, i));
    if (task.variant === variante && bedingung(task)) {
      return task;
    }
  }
  throw new Error(`Variante ${variante} nicht gefunden`);
}

function kopie(task: MathTask): MathTask {
  return JSON.parse(JSON.stringify(task)) as MathTask;
}

function tabelle(task: MathTask): TabelleFigure {
  const figure = task.figure;
  if (!figure || figure.kind !== 'tabelle') {
    throw new Error('Aufgabe ohne Tabelle');
  }
  return figure;
}

function graph(task: MathTask): ZuordnungsgraphFigure {
  const figure = task.figure;
  if (!figure || figure.kind !== 'zuordnungsgraph') {
    throw new Error('Aufgabe ohne Graphen');
  }
  return figure;
}

/** Erwartet mindestens einen Befund mit dem angegebenen Stichwort. */
function erwarteBefund(task: MathTask, stichwort: string): void {
  const befunde = pruefePropTask(task);
  expect(befunde.length, `kein Befund erwartet-frei, aber ${befunde.join(' | ')}`).toBeGreaterThan(0);
  expect(
    befunde.some((befund) => befund.toLowerCase().includes(stichwort.toLowerCase())),
    `Befund „${stichwort}“ fehlt; gefunden: ${befunde.join(' | ')}`,
  ).toBe(true);
}

describe('Gegenproben P2.2.5 Teil A', () => {
  it('erkennt einen falschen Quotienten in der Tabelle', () => {
    const original = aufgabe('M06-PROP-01', 2, 'faktor-bestimmen');
    const task = kopie(original);
    const figure = tabelle(task) as TabelleFigure;
    const zellen = figure.zeilen.map((zeile) => [...zeile]);
    const ersteZeile = zellen[0] as string[];
    zellen[0] = [ersteZeile[0] as string, '99'];
    const mutiert: MathTask = { ...task, figure: { ...figure, zeilen: zellen } };
    erwarteBefund(mutiert, 'quotientengleich');
  });

  it('erkennt eine Division durch null in der Tabelle', () => {
    const original = aufgabe('M06-PROP-01', 2, 'faktor-bestimmen');
    const task = kopie(original);
    const figure = tabelle(task) as TabelleFigure;
    const zellen = figure.zeilen.map((zeile) => [...zeile]);
    const zweite = zellen[1] as string[];
    zellen[1] = ['0', zweite[1] as string];
    const mutiert: MathTask = { ...task, figure: { ...figure, zeilen: zellen } };
    erwarteBefund(mutiert, 'Referenz nicht berechenbar');
  });

  it('erkennt eine Gerade mit falschem Ursprung', () => {
    const original = aufgabe('M06-PROP-01', 2, 'graph-ablesen');
    const task = kopie(original);
    const figur = graph(task);
    const graphen = figur.graphen.map((eintrag) => ({ ...eintrag, achsenabschnitt: 1 }));
    const mutiert: MathTask = { ...task, figure: { ...figur, graphen } };
    erwarteBefund(mutiert, 'Ursprungshalbgerade');
  });

  it('erkennt fehlerhafte Graphkoordinaten', () => {
    const original = aufgabe('M06-PROP-01', 2, 'graph-ablesen');
    const task = kopie(original);
    const figur = graph(task);
    const alterGraph = figur.graphen[0];
    if (!alterGraph) {
      throw new Error('Graph fehlt');
    }
    const punkte = alterGraph.punkte.map((punkt, index) =>
      index === 1 ? { ...punkt, y: punkt.y + 1 } : punkt,
    );
    const mutiert: MathTask = {
      ...task,
      figure: { ...figur, graphen: [{ ...alterGraph, punkte }] },
    };
    const befunde = pruefePropTask(mutiert);
    expect(befunde.length, 'Graph mit falscher Punktkoordinate nicht erkannt').toBeGreaterThan(0);
  });

  it('erkennt vertauschte Verhältnisse in der Antwortauswahl', () => {
    const original = aufgabe('M06-PROP-02', 2, 'verhaeltnisgleichung-auswahl');
    const choices = original.choices;
    if (!choices) {
      throw new Error('Keine Antwortmöglichkeiten');
    }
    const falsche = choices.find((choice) => choice.id !== original.expectedChoiceId);
    const mutiert: MathTask = { ...original, expectedChoiceId: falsche?.id ?? 'A' };
    erwarteBefund(mutiert, 'mathematisch falsch');
  });

  it('erkennt eine doppelt richtige Antwortmöglichkeit', () => {
    const original = aufgabe(
      'M06-PROP-01',
      1,
      'tabelle-pruefen',
      (task) => (task.choices ?? []).some((choice) => choice.id === task.expectedChoiceId && /k = /.test(choice.text)),
    );
    const choices = original.choices;
    if (!choices) {
      throw new Error('Keine Antwortmöglichkeiten');
    }
    const richtige = choices.find((choice) => choice.id === original.expectedChoiceId);
    const k = /k = (\d+(?:,\d+)?)/.exec(richtige?.text ?? '');
    expect(k, 'Aufgabe ohne k-Antwort').not.toBeNull();
    const mutiert: MathTask = {
      ...original,
      choices: choices.map((choice) =>
        choice.id === original.expectedChoiceId
          ? choice
          : { ...choice, text: `Direkt proportional mit k = ${k?.[1] ?? '0'}.` },
      ),
    };
    const befunde = pruefePropTask(mutiert);
    expect(befunde.join(' | '), 'doppelte richtige Option nicht erkannt').toContain(
      'Genau eine richtige Antwortmöglichkeit',
    );
  });

  it('erkennt eine falsche Einheitenumrechnung', () => {
    const original = aufgabe('M06-PROP-02', 3, 'dreisatz-einheiten');
    const mutiert: MathTask = { ...original, expected: { n: original.expected.n * 1000, d: 1 } };
    erwarteBefund(mutiert, 'Erwarteter Wert');
  });

  it('erkennt einen um Faktor 100 verfälschten Antwortwert', () => {
    const original = aufgabe('M06-PROP-02', 1, 'dreisatz-hochrechnen');
    const mutiert: MathTask = { ...original, expected: { n: original.expected.n * 100, d: original.expected.d } };
    erwarteBefund(mutiert, 'Erwarteter Wert');
  });

  it('erkennt eine im Aufgabentext verratene gesuchte Lösung', () => {
    const original = aufgabe('M06-PROP-01', 2, 'graph-ablesen');
    const einheit = (original.params as Record<string, unknown>)['einheit'];
    const mutiert: MathTask = {
      ...original,
      prompt: `${original.prompt} Der gesuchte Wert ist ${original.expected.n} ${String(einheit)}.`,
    };
    erwarteBefund(mutiert, 'gesuchte Lösung');
  });

  it('erkennt eine falsche Zuordnungstabelle in der Abbildung (Nicht-Proportionalität)', () => {
    const original = aufgabe('M06-PROP-01', 1, 'tabelle-pruefen');
    const figure = tabelle(original) as TabelleFigure;
    const zellen = figure.zeilen.map((zeile) => [...zeile]);
    const letzte = zellen[2] as string[];
    zellen[2] = [letzte[0] as string, '99'];
    const mutiert: MathTask = { ...original, figure: { ...figure, zeilen: zellen } };
    const befunde = pruefePropTask(mutiert);
    expect(befunde.length, 'verfälschte Tabelle nicht erkannt').toBeGreaterThan(0);
  });

  it('erkennt eine verfälschte Zuordnungsvorschrift in den Antwortmöglichkeiten', () => {
    const original = aufgabe('M06-PROP-01', 1, 'regel-zuordnen');
    const choices = original.choices;
    if (!choices) {
      throw new Error('Keine Antwortmöglichkeiten');
    }
    const richtige = choices.find((choice) => choice.id === original.expectedChoiceId);
    const mutiert: MathTask = {
      ...original,
      choices: choices.map((choice) =>
        choice.id === original.expectedChoiceId ? choice : { ...choice, formula: richtige?.formula ?? null },
      ),
    };
    const befunde = pruefePropTask(mutiert);
    expect(befunde.length, 'verfälschte Vorschrift nicht erkannt').toBeGreaterThan(0);
  });
});

describe('Zuordnungsgraph: Datenvertrag und Darstellung', () => {
  it('Teilstriche tragen ihre echten Werte', () => {
    expect(zuordnungTeilstriche({ bezeichnung: 'x', einheit: null, max: 10, teilung: 5 })).toEqual([
      0, 2, 4, 6, 8, 10,
    ]);
    expect(zuordnungTeilstriche({ bezeichnung: 'y', einheit: '€', max: 15, teilung: 5 })).toEqual([
      0, 3, 6, 9, 12, 15,
    ]);
  });

  it('Ursprungshalbgerade wird nur bei k > 0 und durch den Ursprung erkannt', () => {
    const basis = { kennung: null, verbindung: 'ursprungshalbgerade' as const, achsenabschnitt: 0 };
    expect(
      ursprungsHalbgeradeFaktor({
        ...basis,
        punkte: [
          { x: 0, y: 0, kennzeichen: null, gesucht: false },
          { x: 2, y: 6, kennzeichen: null, gesucht: false },
          { x: 4, y: 12, kennzeichen: null, gesucht: false },
        ],
      }),
    ).toBe(3);
    expect(
      ursprungsHalbgeradeFaktor({
        ...basis,
        achsenabschnitt: 1,
        punkte: [
          { x: 0, y: 0, kennzeichen: null, gesucht: false },
          { x: 2, y: 6, kennzeichen: null, gesucht: false },
        ],
      }),
    ).toBeNull();
    expect(
      ursprungsHalbgeradeFaktor({
        ...basis,
        punkte: [
          { x: 2, y: 6, kennzeichen: null, gesucht: false },
          { x: 4, y: 11, kennzeichen: null, gesucht: false },
        ],
      }),
    ).toBeNull();
  });

  it('Abbildungsvertrag lehnt falsche Achsen, Geraden und Punkte ab', () => {
    const gueltig: ZuordnungsgraphFigure = {
      kind: 'zuordnungsgraph',
      xAchse: { bezeichnung: 'Menge', einheit: 'kg', max: 10, teilung: 5 },
      yAchse: { bezeichnung: 'Preis', einheit: '€', max: 30, teilung: 5 },
      graphen: [
        {
          kennung: null,
          punkte: [
            { x: 0, y: 0, kennzeichen: null, gesucht: false },
            { x: 4, y: 12, kennzeichen: null, gesucht: false },
          ],
          verbindung: 'ursprungshalbgerade',
          achsenabschnitt: 0,
        },
      ],
      gitter: true,
    };
    expect(pruefeZuordnungsFigur(gueltig)).toEqual([]);
    expect(
      pruefeZuordnungsFigur({ ...gueltig, xAchse: { ...gueltig.xAchse, max: 0 } }).length,
    ).toBeGreaterThan(0);
    expect(
      pruefeZuordnungsFigur({
        ...gueltig,
        graphen: [{ ...gueltig.graphen[0]!, verbindung: 'gerade', achsenabschnitt: 0 }],
      }).length,
    ).toBeGreaterThan(0);
    expect(
      pruefeZuordnungsFigur({
        ...gueltig,
        graphen: [
          {
            ...gueltig.graphen[0]!,
            punkte: [
              { x: 0, y: 0, kennzeichen: null, gesucht: false },
              { x: 12, y: 36, kennzeichen: null, gesucht: false },
            ],
          },
        ],
      }).length,
    ).toBeGreaterThan(0);
    const doppelt: ZuordnungsgraphFigure = {
      ...gueltig,
      graphen: [
        { ...gueltig.graphen[0]!, kennung: 'A' },
        { ...gueltig.graphen[0]!, kennung: 'A' },
      ],
    };
    expect(pruefeZuordnungsFigur(doppelt).length, 'doppelte Kennung nicht erkannt').toBeGreaterThan(0);
  });

  it('Renderer zeichnet alle Teilstriche, den Ursprung und die Kennungen ohne Überlappung', () => {
    const task = aufgabe('M06-PROP-01', 3, 'graph-auswahl');
    const figur = graph(task);
    const ergebnis = renderFigure(figur);
    expect(ergebnis).not.toBeNull();
    const svg = ergebnis?.svg ?? '';
    for (const kennung of ['A', 'B', 'C', 'D']) {
      expect(ergebnis?.beschriftungen.some((beschriftung) => beschriftung.text === kennung)).toBe(true);
    }
    expect(ergebnis?.beschriftungen.some((beschriftung) => beschriftung.text === 'O')).toBe(true);
    expect(svg).toContain('data-art="graphlinie"');
    expect(svg).not.toContain('data-art="ursprungshalbgerade"');
    expect(svg).not.toContain('<script');
    const [x0, y0, breite, hoehe] = ergebnis?.viewBox as [number, number, number, number];
    const labels = ergebnis?.beschriftungen ?? [];
    for (const label of labels) {
      expect(label.x0, `„${label.text}“ ragt links heraus`).toBeGreaterThanOrEqual(x0);
      expect(label.x1, `„${label.text}“ ragt rechts heraus`).toBeLessThanOrEqual(x0 + breite);
      expect(label.y0, `„${label.text}“ ragt oben heraus`).toBeGreaterThanOrEqual(y0);
      expect(label.y1, `„${label.text}“ ragt unten heraus`).toBeLessThanOrEqual(y0 + hoehe);
    }
    for (let i = 0; i < labels.length; i++) {
      for (let j = i + 1; j < labels.length; j++) {
        const a = labels[i]!;
        const b = labels[j]!;
        const ueberlappt = a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
        expect(ueberlappt, `„${a.text}“ überlappt „${b.text}“`).toBe(false);
      }
    }
  });

  it('gesuchte Stelle wird mit Fragezeichen markiert, der y-Wert steht nicht im Bild', () => {
    const task = aufgabe('M06-PROP-01', 2, 'graph-ablesen');
    const figur = graph(task);
    const ergebnis = renderFigure(figur);
    expect(ergebnis?.beschriftungen.some((beschriftung) => beschriftung.text === '?')).toBe(true);
    const gesuchterWert = `${task.expected.n} ${String((task.params as Record<string, unknown>)['einheit'])}`;
    expect(ergebnis?.beschriftungen.some((beschriftung) => beschriftung.text.includes(gesuchterWert))).toBe(
      false,
    );
  });
});

describe('Bestehende Fingerprints bleiben unverändert (Stichprobe)', () => {
  // Werte vor der Änderung im Zustand von main (Commit fa943f8) erzeugt und
  // gegen die Implementierung von P2.2.5 Teil A verglichen: 330 Fingerprints
  // (22 Familien × 3 Stufen × 5 Seeds) sind identisch.
  const FEST: ReadonlyArray<readonly [string, 1 | 2 | 3, string]> = [
    ['M05-INT-01', 1, 'D21AA9213E7D5122'],
    ['M05-INT-01', 2, '913C477B26CCFB29'], // AN-E2
    ['M05-INT-01', 3, 'E4CE69922FC2FF24'],
    ['M06-FRAC-02', 1, '5154AA54768D11AC'], // AN-E3
    ['M06-FRAC-02', 2, 'D4837380C76C9294'], // AN-E3
    ['M06-FRAC-02', 3, '0569ABDFAE2736D6'], // AN-E3
    ['M05-GRO-05', 1, 'E05A7F6A7E1B4023'],
    ['M05-GRO-05', 2, 'C335AAB25D291823'],
    ['M05-GRO-05', 3, '9145D0477FFCAD5C'],
    ['M06-GEO-03', 1, '8E62CD8C22F69937'],
    ['M06-GEO-03', 2, '76703F825A392969'],
    ['M06-GEO-03', 3, '836469AE8F9E48B2'],
    ['M06-ALG-03', 1, '165020B3C481E385'],
    ['M06-ALG-03', 2, 'F096DF8DCD91A355'],
    ['M06-ALG-03', 3, '677F1F7CBBE6F18C'],
  ];

  it('Fingerprints der Familien aus P2.2.1 bis P2.2.4 sind unverändert', () => {
    for (const [familie, level, fingerprint] of FEST) {
      const task = generateTask(familie, level, canonicalSeed(familie, level, 0));
      expect(task.fingerprint, `${familie} Stufe ${level}`).toBe(fingerprint);
    }
  });

  it('geometrische Abbildungen werden durch den Zuordnungsgraphen nicht verändert', () => {
    const geometrie = generateTask('M06-GEO-03', 1, canonicalSeed('M06-GEO-03', 1, 0));
    expect(geometrie.figure?.kind).toBe('ebene-figur');
    const ergebnis = renderFigure(geometrie.figure as never);
    expect(ergebnis?.svg).toContain('data-art');
    expect(ergebnis?.svg).not.toContain('zuordnungspunkt');
  });
});

describe('Registry und Abgrenzung', () => {
  it('registriert beide Familien mit Jahrgangsstufe 6 und Themen-ID RS-M6-LB6', () => {
    const ids = generators.map((generator) => generator.generatorId);
    expect(ids).toContain('M06-PROP-01');
    expect(ids).toContain('M06-PROP-02');
    for (const id of ['M06-PROP-01', 'M06-PROP-02']) {
      const generator = generators.find((eintrag) => eintrag.generatorId === id);
      expect(generator?.topicId).toBe('RS-M6-LB6');
      expect(generator?.grade).toBe(6);
    }
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('erzeugt für keine Stufe eine indirekt proportionale oder Prozent-Aufgabe', () => {
    for (const familie of ['M06-PROP-01', 'M06-PROP-02']) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 100; i++) {
          const task = generateTask(familie, level, canonicalSeed(familie, level, i));
          const text = [task.prompt, ...task.solution.map((step) => step.text)].join(' ');
          expect(text, 'Prozentrechnung gehört zu Teil B').not.toMatch(/%/);
          expect(text).not.toMatch(/Prozentsatz|Grundwert|Prozentwert/i);
          expect(text.toLowerCase()).not.toContain('rabatt');
          expect(text.toLowerCase()).not.toContain('zinsen');
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Teil B: Prozentrechnung (M06-PROP-03)
// ---------------------------------------------------------------------------

function streifen(task: MathTask): ProzentstreifenFigure {
  const figure = task.figure;
  if (!figure || figure.kind !== 'prozentstreifen') {
    throw new Error('Aufgabe ohne Prozentstreifen');
  }
  return figure;
}

/** Kopie mit veränderter Abbildung und passendem Fingerprint (die Abbildung geht in den Fingerprint ein). */
function mitStreifen(task: MathTask, figur: ProzentstreifenFigure): MathTask {
  const basis: MathTask = { ...task, figure: figur };
  return {
    ...basis,
    fingerprint: taskFingerprint({
      prompt: basis.prompt,
      promptFormula: basis.promptFormula,
      figure: basis.figure,
      answerType: basis.answerType,
      requiredForm: basis.requiredForm,
      targetDenominator: basis.targetDenominator,
      choices: basis.choices,
    }),
  };
}

function angezeigt(task: MathTask, schluessel: 'gw' | 'pw', einheit: string): string {
  const wert = (task.params as Record<string, unknown>)[schluessel];
  return refAmount(refRational(wert), einheit);
}

describe('Gegenproben P2.2.5 Teil B – Prozentrechnung', () => {
  it('erkennt vertauschten Grundwert und Prozentwert im Aufgabentext', () => {
    const original = aufgabe('M06-PROP-03', 2, 'grundwert-berechnen');
    const einheit = String((original.params as Record<string, unknown>)['einheit']);
    const gw = refAmount(refRational((original.params as Record<string, unknown>)['gw']), einheit);
    const pw = refAmount(refRational((original.params as Record<string, unknown>)['pw']), einheit);
    const mutiert: MathTask = { ...original, prompt: original.prompt.split(pw).join(gw) };
    erwarteBefund(mutiert, 'Erwarteter Wert');
  });

  it('erkennt einen um Faktor 100 verfälschten Prozentwert', () => {
    const original = aufgabe('M06-PROP-03', 1, 'prozentwert-einfach');
    const mutiert: MathTask = { ...original, expected: { n: original.expected.n * 100, d: original.expected.d } };
    erwarteBefund(mutiert, 'Erwarteter Wert');
  });

  it('erkennt einen als Prozentzahl statt als Prozentwert ausgegebenen Wert', () => {
    const original = aufgabe('M06-PROP-03', 2, 'prozentsatz-berechnen');
    const prozent = (original.params as Record<string, unknown>)['p'] as number;
    const mutiert: MathTask = { ...original, expected: { n: prozent, d: 100 } };
    erwarteBefund(mutiert, 'Erwarteter Wert');
  });

  it('erkennt eine falsche Bezugsgröße beim Preisnachlass', () => {
    const original = aufgabe('M06-PROP-03', 3, 'rabatt', (task) => (task.params as Record<string, unknown>)['modus'] === 'prozent');
    const gw = angezeigt(original, 'gw', '€');
    const pw = angezeigt(original, 'pw', '€');
    const alt = refRational((original.params as Record<string, unknown>)['gw']);
    const neu = refRational((original.params as Record<string, unknown>)['pw']);
    const rest = refAmount(bmake(alt.n * neu.d - neu.n * alt.d, alt.d * neu.d), '€');
    const mutiert: MathTask = { ...original, prompt: original.prompt.split(gw).join(rest) };
    const befunde = pruefePropTask(mutiert);
    expect(befunde.length, `falsche Bezugsgröße nicht erkannt (${befunde.join(' | ')})`).toBeGreaterThan(0);
    expect(original.prompt.includes(pw)).toBe(true);
  });

  it('erkennt eine Division durch null bei Prozentaufgaben', () => {
    const original = aufgabe(
      'M06-PROP-03',
      2,
      'prozentsatz-berechnen',
      (task) => task.prompt.includes('Kinder'),
    );
    const gw = angezeigt(original, 'gw', 'Kinder');
    const mutiert: MathTask = { ...original, prompt: original.prompt.split(gw).join('0 Kinder') };
    erwarteBefund(mutiert, 'Referenz nicht berechenbar');
  });

  it('erkennt eine nicht ganzzahlige Personenzahl', () => {
    const original = aufgabe('M06-PROP-03', 3, 'personengruppe', (task) => (task.params as Record<string, unknown>)['modus'] === 'prozentwert');
    const mutiert: MathTask = { ...original, expected: { n: original.expected.n * 2 + 1, d: 2 } };
    erwarteBefund(mutiert, 'nicht ganzzahlig');
  });

  it('erkennt eine widersprüchliche Prozentstreifenbeschriftung', () => {
    const original = aufgabe('M06-PROP-03', 1, 'grundwert-einfach');
    const figur = streifen(original);
    const erster = figur.abschnitte[0];
    if (!erster) {
      throw new Error('Abschnitt fehlt');
    }
    const falsch = erster.beschriftung.replace(/\d+(?:,\d+)? %/, '99 %');
    const mutiert = mitStreifen(original, {
      ...figur,
      abschnitte: [{ ...erster, beschriftung: falsch }, ...figur.abschnitte.slice(1)],
    });
    erwarteBefund(mutiert, 'passt nicht zum Anteil');
  });

  it('erkennt eine durch die Abbildung verratene gesuchte Lösung', () => {
    const original = aufgabe('M06-PROP-03', 2, 'prozentstreifen-ablesen');
    const figur = streifen(original);
    const index = figur.abschnitte.findIndex((abschnitt) => abschnitt.gesucht);
    const gesucht = figur.abschnitte[index];
    if (!gesucht) {
      throw new Error('Kein gesuchter Abschnitt');
    }
    const loesung = angezeigt(
      original,
      'pw',
      String((original.params as Record<string, unknown>)['einheit']),
    );
    const mutiert = mitStreifen(original, {
      ...figur,
      abschnitte: figur.abschnitte.map((abschnitt, position) =>
        position === index ? { ...abschnitt, beschriftung: `${abschnitt.beschriftung} ${loesung}` } : abschnitt,
      ),
    });
    erwarteBefund(mutiert, 'in der Abbildung sichtbar');
  });

  it('erkennt einen maßstäblichen Streifen, der den gesuchten Prozentsatz verrät', () => {
    const original = aufgabe('M06-PROP-03', 2, 'prozentsatz-berechnen');
    const figur = streifen(original);
    const mutiert = mitStreifen(original, { ...figur, darstellung: 'massstaeblich' });
    erwarteBefund(mutiert, 'würde die Lösung verraten');
  });

  it('erkennt einen schematisch gezeichneten Streifen mit ungleichen Breiten', () => {
    const figur: ProzentstreifenFigure = {
      kind: 'prozentstreifen',
      abschnitte: [
        { anteil: { n: 1, d: 4 }, beschriftung: '25 % ≙ ?', gesucht: true },
        { anteil: { n: 3, d: 4 }, beschriftung: '75 % ≙ 30,00 €', gesucht: false },
      ],
      gesamtBeschriftung: '100 % ≙ 40,00 €',
      darstellung: 'massstaeblich',
    };
    expect(pruefeProzentstreifenFigur(figur)).toEqual([]);
    const ohneProzent = pruefeProzentstreifenFigur({
      ...figur,
      abschnitte: [{ anteil: { n: 1, d: 4 }, beschriftung: '?', gesucht: true }],
    });
    expect(ohneProzent.join(' | '), 'maßstäbliche Fläche ohne Prozentangabe nicht erkannt').toContain(
      'würde die Lösung verraten',
    );
    const unvollstaendig = pruefeProzentstreifenFigur({
      ...figur,
      abschnitte: [figur.abschnitte[0]!, { ...figur.abschnitte[1]!, anteil: { n: 1, d: 2 } }],
    });
    expect(unvollstaendig.join(' | ')).toContain('nicht genau aus');
  });

  it('Prozentstreifen zeichnet bekannte und gesuchte Größen ohne Überlappung', () => {
    const task = aufgabe('M06-PROP-03', 2, 'prozentstreifen-ablesen');
    const figur = streifen(task);
    const ergebnis = renderFigure(figur, { id: 'pruefung' });
    expect(ergebnis).not.toBeNull();
    const svg = ergebnis?.svg ?? '';
    expect(svg).toContain('data-art="abschnitt"');
    expect(svg).toContain('data-art="prozentstreifen-rahmen"');
    expect(svg).not.toContain('<script');
    expect(ergebnis?.beschriftungen.some((beschriftung) => beschriftung.text.includes('?'))).toBe(true);
    const [x0, y0, breite, hoehe] = ergebnis?.viewBox as [number, number, number, number];
    for (const label of ergebnis?.beschriftungen ?? []) {
      expect(label.x0, `„${label.text}“ ragt links heraus`).toBeGreaterThanOrEqual(x0);
      expect(label.x1, `„${label.text}“ ragt rechts heraus`).toBeLessThanOrEqual(x0 + breite);
      expect(label.y0, `„${label.text}“ ragt oben heraus`).toBeGreaterThanOrEqual(y0);
      expect(label.y1, `„${label.text}“ ragt unten heraus`).toBeLessThanOrEqual(y0 + hoehe);
    }
  });

  it('schematische Darstellung ist als nicht maßstäblich gekennzeichnet', () => {
    const task = aufgabe('M06-PROP-03', 2, 'prozentsatz-berechnen');
    const ergebnis = renderFigure(streifen(task), { id: 'pruefung' });
    expect(ergebnis?.beschriftungen.some((beschriftung) => beschriftung.text.includes('nicht maßstäblich'))).toBe(true);
    expect(ergebnis?.beschreibung).toContain('nicht maßstäblich');
    const breiten = [...(ergebnis?.svg ?? '').matchAll(/<rect [^>]*data-art="abschnitt"[^>]*\/>/g)].map((treffer) =>
      Number(/width="([^"]+)"/.exec(treffer[0])?.[1] ?? 'NaN'),
    );
    expect(new Set(breiten).size, 'schematische Abschnitte sind nicht gleich breit').toBe(1);
  });
});
