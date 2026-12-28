// Gezielte Regressionstests P2.2.5.1 (Korrekturen K01–K07 nach Review zu P2.2.5).
//
// Geprüft werden nicht nur Einzelaufgaben, sondern die tatsächlichen Verteilungen der
// vorhandenen Generatorstichprobe (je 1000 Seeds): Rang der Mengenoption, Strichmuster der
// richtigen und falschen Graphen, Position der Unbekannten in den Gleichungsoptionen.
// Gegenproben zum Fingerprint (K07) verändern gezielt sichtbare und nicht sichtbare Daten.

import { describe, expect, it } from 'vitest';
import type { MathTask, ProzentstreifenFigure, ZuordnungsgraphFigure } from '../../src/math/types';
import { createHash } from 'node:crypto';
import { generateTask, generators } from '../../src/math/registry';
import { canonicalSeed } from '../../src/math/random';
import { taskFingerprint } from '../../src/math/fingerprint';
import { makeRational } from '../../src/math/rational';
import { renderFigure } from '../../src/geometry/svgRenderer';
import { gleichungsSymmetrieBefunde, katexMaskierungsbefunde, pruefeGraphSvg, pruefePropTask, refMengenaussage } from './propChecks';
import { refGleich, refGleichungLoesen, refVerhaeltnisgleichung } from './propReference';

const N = 1000;

function stichprobe(familie: string, level: 1 | 2 | 3, variante: string, anzahl = N): MathTask[] {
  const liste: MathTask[] = [];
  for (let i = 0; i < anzahl; i++) {
    const task = generateTask(familie, level, canonicalSeed(familie, level, i));
    if (task.variant === variante) {
      liste.push(task);
    }
  }
  return liste;
}

function kopie<T>(wert: T): T {
  return JSON.parse(JSON.stringify(wert)) as T;
}

function graph(task: MathTask): ZuordnungsgraphFigure {
  const figure = task.figure;
  if (!figure || figure.kind !== 'zuordnungsgraph') {
    throw new Error('Aufgabe ohne Graphen');
  }
  return figure;
}

function streifen(task: MathTask): ProzentstreifenFigure {
  const figure = task.figure;
  if (!figure || figure.kind !== 'prozentstreifen') {
    throw new Error('Aufgabe ohne Prozentstreifen');
  }
  return figure;
}

describe('K01 – diskrete Zuordnungen (Flaschenanzahlen)', () => {
  const aufgaben = stichprobe('M06-PROP-01', 2, 'graph-ablesen');

  it('Flaschenkontext: nur ganzzahlige Stützpunkte, keine durchgehende Linie; Masse/Preis: Ursprungshalbgerade', () => {
    let diskret = 0;
    let stetig = 0;
    for (const task of aufgaben) {
      const figur = graph(task);
      const istFlaschen = figur.xAchse.bezeichnung === 'Anzahl Flaschen';
      const svg = renderFigure(figur)?.svg ?? '';
      if (istFlaschen) {
        diskret += 1;
        expect(task.prompt, task.seed).toContain('Flaschen');
        expect(figur.graphen[0]?.verbindung, task.seed).toBe('keine');
        for (const punkt of figur.graphen[0]?.punkte ?? []) {
          expect(Number.isInteger(punkt.x), `${task.seed}: x = ${punkt.x}`).toBe(true);
        }
        expect(svg, task.seed).not.toContain('data-art="graphlinie"');
        expect(svg.match(/data-art="zuordnungspunkt"/g)?.length, task.seed).toBeGreaterThanOrEqual(3);
      } else {
        stetig += 1;
        expect(figur.graphen[0]?.verbindung, task.seed).toBe('ursprungshalbgerade');
        expect(svg.match(/data-art="graphlinie"/g)?.length, task.seed).toBe(1);
      }
      expect(pruefePropTask(task), task.seed).toEqual([]);
    }
    expect(diskret, 'diskrete Aufgaben fehlen').toBeGreaterThan(100);
    expect(stetig, 'stetige Aufgaben fehlen').toBeGreaterThan(100);
  });

  it('Seed M06-PROP-01#2#0 ist eine zulässige Ablesestelle (kein Halbgeradenbild für Flaschen)', () => {
    const task = generateTask('M06-PROP-01', 2, 'M06-PROP-01#2#0');
    expect(task.variant).toBe('graph-ablesen');
    expect(pruefePropTask(task)).toEqual([]);
  });

  it('Gegenprobe: durchgehende Linie bei Flaschenanzahlen wird erkannt', () => {
    const task = kopie(aufgaben.find((eintrag) => graph(eintrag).xAchse.bezeichnung === 'Anzahl Flaschen') as MathTask);
    (graph(task).graphen as unknown as { verbindung: string }[])[0]!.verbindung = 'ursprungshalbgerade';
    expect(pruefePropTask(task).some((befund) => befund.includes('durchgehende Linie'))).toBe(true);
  });

  it('Gegenprobe: nicht ganzzahlige gesuchte Ablesestelle wird erkannt', () => {
    const task = kopie(aufgaben.find((eintrag) => graph(eintrag).xAchse.bezeichnung === 'Anzahl Flaschen') as MathTask);
    const punkte = graph(task).graphen[0]!.punkte as unknown as { x: number; gesucht: boolean }[];
    const gesucht = punkte.find((punkt) => punkt.gesucht)!;
    gesucht.x = gesucht.x + 0.5;
    expect(pruefePropTask(task).some((befund) => befund.includes('ganze Zahl') || befund.includes('ganzzahlig'))).toBe(true);
  });
});

describe('K02 – gesuchte Menge ist nie die angegebene', () => {
  it('Seed M06-PROP-02#1#78 und die ganze Stichprobe (Dreisatzvarianten Stufe 1 und 3)', () => {
    const seed = generateTask('M06-PROP-02', 1, 'M06-PROP-02#1#78');
    expect(pruefePropTask(seed)).toEqual([]);
    for (const [level, varianten] of [
      [1, ['dreisatz-hochrechnen', 'dreisatz-leistung', 'dreisatz-einheit']],
      [3, ['dreisatz-einheiten', 'dreisatz-tabelle']],
    ] as const) {
      for (const variante of varianten) {
        const liste = stichprobe('M06-PROP-02', level, variante);
        expect(liste.length, variante).toBeGreaterThan(100);
        for (const task of liste) {
          const params = task.params as Record<string, number>;
          if (variante === 'dreisatz-hochrechnen' || variante === 'dreisatz-leistung') {
            expect(params['n1'], task.seed).not.toBe(params['n2']);
          }
          expect(pruefePropTask(task), task.seed).toEqual([]);
        }
      }
    }
  });

  it('Gegenprobe: gleiche gegebene und gesuchte Anzahl wird erkannt', () => {
    const original = stichprobe('M06-PROP-02', 1, 'dreisatz-hochrechnen')[0] as MathTask;
    const task = kopie(original);
    const n1 = (task.params as Record<string, number>)['n1'] as number;
    const n2 = (task.params as Record<string, number>)['n2'] as number;
    const mutiert: MathTask = { ...task, prompt: task.prompt.replace(new RegExp(`(Wie \\S+ \\S+) ${n2} `), `$1 ${n1} `) };
    expect(pruefePropTask(mutiert).some((befund) => befund.includes('gegebenen überein') || befund.includes('Rechenmodell'))).toBe(true);
  });
});

describe('K03 – Hinweise zu Verhältnisgleichungen', () => {
  it('Hinweise erklären Kürzen/Erweitern anhand der bekannten entsprechenden Größen (alle Positionen von x)', () => {
    let nenner = 0;
    let zaehler = 0;
    for (const variante of ['verhaeltnisgleichung-loesen', 'verhaeltnisgleichung-kuerzen'] as const) {
      for (const task of stichprobe('M06-PROP-02', 2, variante)) {
        const hinweise = `${task.hint1.text} ${task.hint2.text}`;
        if (variante === 'verhaeltnisgleichung-loesen') {
          nenner += 1;
          expect(hinweise, task.seed).toContain('Zähler');
        } else {
          zaehler += 1;
          expect(hinweise, task.seed).toContain('Nenner');
        }
        expect(hinweise, task.seed).not.toMatch(/zugehörige[rn]? (Nenner|Zähler)|gesuchte[rn]? (Nenner|Zähler)/);
        expect(pruefePropTask(task), task.seed).toEqual([]);
      }
    }
    for (const task of stichprobe('M06-PROP-02', 3, 'verhaeltnisgleichung-sachkontext')) {
      const hinweise = `${task.hint1.text} ${task.hint2.text}`;
      expect(hinweise, task.seed).toContain('Nenner');
      expect(pruefePropTask(task), task.seed).toEqual([]);
    }
    expect(nenner).toBeGreaterThan(100);
    expect(zaehler).toBeGreaterThan(100);
  });

  it('Seed M06-PROP-02#2#1: Hinweis verweist nicht auf die Unbekannte', () => {
    const task = generateTask('M06-PROP-02', 2, 'M06-PROP-02#2#1');
    expect(pruefePropTask(task)).toEqual([]);
    expect(task.hint2.text).not.toMatch(/gesuchte/);
  });

  it('Gegenprobe: alter Hinweis „der zugehörige Nenner ist der gesuchte Wert“ wird erkannt', () => {
    const task = kopie(stichprobe('M06-PROP-02', 2, 'verhaeltnisgleichung-loesen')[0] as MathTask);
    const mutiert: MathTask = {
      ...task,
      hint2: { ...task.hint2, text: `${task.hint2.text} Der zugehörige Nenner ist der gesuchte Wert.` },
    };
    expect(pruefePropTask(mutiert).some((befund) => befund.includes('unbekannten'))).toBe(true);
  });

  it('Gegenprobe: Hinweis „Kürze“ bei nicht kürzbarem Bruch wird erkannt', () => {
    const task = kopie(
      stichprobe('M06-PROP-02', 3, 'verhaeltnisgleichung-sachkontext').find((eintrag) => {
        const { p, q } = eintrag.params as Record<string, number>;
        return p === 3 && q === 7;
      }) as MathTask,
    );
    const mutiert: MathTask = { ...task, hint1: { ...task.hint1, text: `Kürze zuerst. ${task.hint1.text}` } };
    expect(pruefePropTask(mutiert).some((befund) => befund.includes('nicht kürzbar'))).toBe(true);
  });
});

/** Strichmuster der gezeichneten Linien je Kennung (leer = durchgezogen). */
function strichmuster(svg: string): Map<string, string> {
  const ergebnis = new Map<string, string>();
  for (const treffer of svg.matchAll(/<path [^>]*?(?:stroke-dasharray="([^"]*)" )?data-art="graphlinie" data-kennung="([^"]*)"\/>/g)) {
    ergebnis.set(treffer[2] as string, treffer[1] ?? '');
  }
  return ergebnis;
}

describe('K04 – Strichmuster und SVG-Beschreibung verraten nicht den richtigen Graphen', () => {
  const aufgaben = stichprobe('M06-PROP-01', 3, 'graph-auswahl');

  it('jedes Strichmuster kommt bei richtigen und falschen Graphen regelmäßig vor', () => {
    const richtig = new Map<string, number>();
    const falsch = new Map<string, number>();
    for (const task of aufgaben) {
      const svg = renderFigure(graph(task))?.svg ?? '';
      const korrekt = (task.params as Record<string, string>)['proportional'] as string;
      for (const [kennung, muster] of strichmuster(svg)) {
        const ziel = kennung === korrekt ? richtig : falsch;
        ziel.set(muster, (ziel.get(muster) ?? 0) + 1);
      }
    }
    const alle = ['', '8 4', '2 3', '10 3 2 3'];
    for (const muster of alle) {
      const r = richtig.get(muster) ?? 0;
      const f = falsch.get(muster) ?? 0;
      expect(r, `Muster „${muster}“ bei richtigen Graphen`).toBeGreaterThan(aufgaben.length * 0.15);
      expect(f, `Muster „${muster}“ bei falschen Graphen`).toBeGreaterThan(aufgaben.length * 0.15);
    }
    // Anteil der richtigen Graphen je Muster liegt nahe 1/4 (keine Kopplung an die Richtigkeit).
    for (const muster of alle) {
      const r = richtig.get(muster) ?? 0;
      expect(r / aufgaben.length, `Anteil richtig bei „${muster}“`).toBeGreaterThan(0.18);
      expect(r / aufgaben.length, `Anteil richtig bei „${muster}“`).toBeLessThan(0.32);
    }
  });

  it('SVG-Beschreibung und -Attribute klassifizieren den richtigen Graphen nicht', () => {
    for (const task of aufgaben.slice(0, 200)) {
      const ergebnis = renderFigure(graph(task));
      const svg = ergebnis?.svg ?? '';
      expect(ergebnis?.beschreibung, task.seed).not.toMatch(/Halbgerade|Ursprungshalbgerade|nicht enthält|proportional/i);
      expect(svg, task.seed).not.toMatch(/ursprungshalbgerade|data-art="gerade"/i);
      expect(ergebnis?.beschreibung, task.seed).toContain('markierten Punkten');
    }
    // Die Beschreibung nennt dennoch die tatsächlichen Koordinaten der markierten Punkte.
    const task = aufgaben[0] as MathTask;
    const figur = graph(task);
    const beschreibung = renderFigure(figur)?.beschreibung ?? '';
    for (const punkt of figur.graphen[0]!.punkte) {
      expect(beschreibung).toContain(`(${punkt.x}|${punkt.y})`);
    }
  });

  it('Seed abnahme-M06-PROP-01-L3-1: richtiger Graph ist nicht systematisch durchgezogen', () => {
    const task = generateTask('M06-PROP-01', 3, 'abnahme-M06-PROP-01-L3-1');
    expect(task.variant).toBe('graph-auswahl');
    expect(pruefePropTask(task)).toEqual([]);
  });
});

describe('K05a – Rang der Mengenoptionen', () => {
  const aufgaben = stichprobe('M06-PROP-01', 3, 'aussage-beurteilen');

  it('der richtige Wert ist regelmäßig die größere und regelmäßig die kleinere Mengenoption', () => {
    let kleiner = 0;
    let groesser = 0;
    for (const task of aufgaben) {
      const mengen = (task.choices ?? []).filter((choice) => refMengenaussage(choice.text) !== null);
      expect(mengen.length, task.seed).toBe(2);
      const werte = mengen.map((choice) => refMengenaussage(choice.text)!.y);
      const richtig = mengen.findIndex((choice) => choice.id === task.expectedChoiceId);
      const a = Number(werte[richtig]!.n) / Number(werte[richtig]!.d);
      const b = Number(werte[1 - richtig]!.n) / Number(werte[1 - richtig]!.d);
      expect(a, `${task.seed}: Ablenker gleich`).not.toBe(b);
      expect(b, `${task.seed}: Ablenker nicht positiv`).toBeGreaterThan(0);
      if (a < b) {
        kleiner += 1;
      } else {
        groesser += 1;
      }
      expect(pruefePropTask(task), task.seed).toEqual([]);
    }
    expect(kleiner / aufgaben.length, 'richtige Option ist die kleinere').toBeGreaterThan(0.3);
    expect(groesser / aufgaben.length, 'richtige Option ist die größere').toBeGreaterThan(0.3);
  });

  it('Seed M06-PROP-01#3#5 ist gültig', () => {
    expect(pruefePropTask(generateTask('M06-PROP-01', 3, 'M06-PROP-01#3#5'))).toEqual([]);
  });
});

describe('K05b – Verhältnisgleichungsauswahl', () => {
  const aufgaben = stichprobe('M06-PROP-02', 2, 'verhaeltnisgleichung-auswahl');

  it('alle Optionen haben x an derselben Stelle, genau eine ist richtig, keine ist gleichwertig', () => {
    expect(aufgaben.length).toBeGreaterThan(200);
    for (const task of aufgaben) {
      const formeln = (task.choices ?? []).map((choice) => choice.formula ?? '');
      expect(formeln.length, task.seed).toBe(4);
      const stellen = formeln.map((formel) => /= \\tfrac\{.+\}\{x\}$/.test(formel) && formel.split('x').length === 2);
      expect(stellen.every(Boolean), `${task.seed}: x nicht überall im rechten Nenner: ${formeln.join(' | ')}`).toBe(true);
      expect(new Set(formeln).size, task.seed).toBe(4);
      expect(pruefePropTask(task), task.seed).toEqual([]);
    }
  });

  it('Seed M06-PROP-02#2#0: Position von x verrät die Antwort nicht', () => {
    const task = generateTask('M06-PROP-02', 2, 'M06-PROP-02#2#0');
    expect(task.variant).toBe('verhaeltnisgleichung-auswahl');
    expect((task.choices ?? []).every((choice) => (choice.formula ?? '').endsWith('{x}'))).toBe(true);
  });

  it('Gegenprobe: eine Option mit x an anderer Stelle wird erkannt', () => {
    const task = kopie(aufgaben[0] as MathTask);
    const choices = task.choices as unknown as { formula: string }[];
    choices[0]!.formula = choices[0]!.formula.replace(/\\tfrac\{([^}]*)\}\{x\}$/, '\\tfrac{x}{$1}');
    expect(pruefePropTask(task).some((befund) => befund.includes('Position der Unbekannten'))).toBe(true);
  });

  it('Gegenprobe: gleichwertige Doppelantwort wird erkannt', () => {
    const task = kopie(aufgaben[0] as MathTask);
    const choices = task.choices as unknown as { id: string; formula: string }[];
    const richtig = choices.find((choice) => choice.id === task.expectedChoiceId)!;
    const andere = choices.find((choice) => choice.id !== task.expectedChoiceId)!;
    // a/b = c/x  ⇔  a·x = b·c  ⇔  a/c = b/x
    const [a, b, c] = /\\tfrac\{(.+?)\}\{(.+?)\} = \\tfrac\{(.+?)\}\{x\}$/.exec(richtig.formula)!.slice(1, 4);
    andere.formula = `\\tfrac{${a}}{${c}} = \\tfrac{${b}}{x}`;
    expect(pruefePropTask(task).some((befund) => befund.includes('gleichwertig'))).toBe(true);
  });
});

describe('K06 – KaTeX-Multiplikationsoperator', () => {
  it('Prozentwert-Formel enthält \\cdot (kein „48cdot 100“)', () => {
    const task = generateTask('M06-PROP-03', 3, 'abnahme-M06-PROP-03-L3-35');
    for (const schritt of task.solution) {
      expect(schritt.formula ?? '', 'fehlerhaft maskiert').not.toMatch(/\dcdot/);
    }
    expect(pruefePropTask(task)).toEqual([]);
  });

  it('alle Formeln der Familien PROP-01/02/03 sind richtig maskiert (alle Stufen)', () => {
    for (const familie of ['M06-PROP-01', 'M06-PROP-02', 'M06-PROP-03']) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 300; i++) {
          const task = generateTask(familie, level, canonicalSeed(familie, level, i));
          const formeln = [task.promptFormula, ...task.solution.map((schritt) => schritt.formula), ...(task.choices ?? []).map((choice) => choice.formula)];
          for (const formel of formeln) {
            if (formel !== null && formel !== undefined) {
              expect(katexMaskierungsbefunde(formel), `${task.seed}: ${formel}`).toEqual([]);
            }
          }
        }
      }
    }
  });

  it('Gegenprobe: „48cdot 100 : 80 = 60“ und ein Tabulatorzeichen (\\t) werden erkannt', () => {
    expect(katexMaskierungsbefunde('48cdot 100 : 80 = 60').length).toBeGreaterThan(0);
    expect(katexMaskierungsbefunde('\tfrac{1}{2}').length).toBeGreaterThan(0);
    expect(katexMaskierungsbefunde('48\\cdot 100 : 80 = 60')).toEqual([]);
    expect(katexMaskierungsbefunde('\\tfrac{1}{2} \;\\widehat{=}\; 3\\ \\text{Hefte}')).toEqual([]);
    const task = kopie(generateTask('M06-PROP-03', 3, 'abnahme-M06-PROP-03-L3-35'));
    const schritt = task.solution.find((eintrag) => eintrag.formula !== null && eintrag.formula.includes('\\cdot')) as {
      formula: string | null;
    };
    schritt.formula = (schritt.formula as string).replace('\\cdot', 'cdot');
    expect(pruefePropTask(task).some((befund) => befund.includes('ohne Rückstrich'))).toBe(true);
  });
});

describe('K07 – präsentationsbezogener Fingerprint (schematische Prozentstreifen)', () => {
  const task = generateTask('M06-PROP-03', 2, 'abnahme-M06-PROP-03-L2-2');
  const figur = streifen(task);

  function fingerprintMit(figure: ProzentstreifenFigure): string {
    return taskFingerprint({
      prompt: task.prompt,
      promptFormula: task.promptFormula,
      figure,
      answerType: task.answerType,
      requiredForm: task.requiredForm,
      targetDenominator: task.targetDenominator,
      choices: task.choices,
    });
  }

  function mitAnteilen(basis: ProzentstreifenFigure, p: number): ProzentstreifenFigure {
    return {
      ...basis,
      abschnitte: basis.abschnitte.map((abschnitt, index) => ({
        ...abschnitt,
        anteil: index === 0 ? makeRational(p, 100) : makeRational(100 - p, 100),
      })),
    };
  }

  it('Ausgangslage: der Streifen ist schematisch, der Fingerprint stimmt', () => {
    expect(figur.darstellung).toBe('schematisch');
    expect(figur.abschnitte.length).toBe(2);
    expect(fingerprintMit(figur)).toBe(task.fingerprint);
  });

  it('unsichtbare Anteile 5/95 gegen 50/50: gleiches SVG und gleicher Fingerprint', () => {
    const a = mitAnteilen(figur, 5);
    const b = mitAnteilen(figur, 50);
    expect(renderFigure(a, { id: 'x' })?.svg).toBe(renderFigure(b, { id: 'x' })?.svg);
    expect(fingerprintMit(a)).toBe(fingerprintMit(b));
    expect(fingerprintMit(a)).toBe(task.fingerprint);
  });

  it('sichtbare Beschriftung geändert: anderer Fingerprint', () => {
    const geaendert: ProzentstreifenFigure = {
      ...figur,
      abschnitte: figur.abschnitte.map((abschnitt, index) =>
        index === 1 ? { ...abschnitt, beschriftung: `${abschnitt.beschriftung} (Rest)` } : abschnitt,
      ),
    };
    expect(renderFigure(geaendert, { id: 'x' })?.svg).not.toBe(renderFigure(figur, { id: 'x' })?.svg);
    expect(fingerprintMit(geaendert)).not.toBe(fingerprintMit(figur));
    const gesamt: ProzentstreifenFigure = { ...figur, gesamtBeschriftung: `${figur.gesamtBeschriftung}!` };
    expect(fingerprintMit(gesamt)).not.toBe(fingerprintMit(figur));
  });

  it('maßstäbliche sichtbare Anteile geändert: anderer Fingerprint', () => {
    const massstab: ProzentstreifenFigure = { ...figur, darstellung: 'massstaeblich' };
    const a = mitAnteilen(massstab, 5);
    const b = mitAnteilen(massstab, 50);
    expect(renderFigure(a, { id: 'x' })?.svg).not.toBe(renderFigure(b, { id: 'x' })?.svg);
    expect(fingerprintMit(a)).not.toBe(fingerprintMit(b));
  });

  it('Darstellungsart (schematisch ↔ maßstäblich) bleibt im Fingerprint unterscheidbar', () => {
    const massstab: ProzentstreifenFigure = { ...mitAnteilen(figur, 50), darstellung: 'massstaeblich' };
    expect(fingerprintMit(massstab)).not.toBe(fingerprintMit(mitAnteilen(figur, 50)));
  });

  it('Fingerprints sind seedunabhängig und über alle schematischen Aufgaben konsistent', () => {
    let schematisch = 0;
    for (let i = 0; i < 300; i++) {
      const t = generateTask('M06-PROP-03', 2, canonicalSeed('M06-PROP-03', 2, i));
      if (t.figure?.kind !== 'prozentstreifen' || t.figure.darstellung !== 'schematisch') {
        continue;
      }
      schematisch += 1;
      const gleich = taskFingerprint({ ...t, figure: mitAnteilen(t.figure, 50) });
      expect(gleich, t.seed).toBe(t.fingerprint);
    }
    expect(schematisch).toBeGreaterThan(20);
  });
});

describe('Fingerprints der bisherigen 22 Generatorfamilien bleiben unverändert (K07)', () => {
  it('Prüfsumme über 22 Familien × 3 Stufen × 200 Seeds entspricht dem Stand 0.8.0-prototype', () => {
    const hash = createHash('sha256');
    let familien = 0;
    for (const generator of generators) {
      // M06-FRAC-03 (MS-5) ist neu und gehört nicht zum Stand 0.8.0-prototype.
      if (generator.generatorId.startsWith('M06-PROP') || generator.generatorId === 'M06-FRAC-03') {
        continue;
      }
      // Neue Familien von Herrn Winkel und Frau Zufall (ZW-1 bis ZW-3) gehören nicht zum Vergleichsstand.
      if (/^M0[56]-(DAT|KOM|FIG|WIN|KOS|SYM|KON)-/.test(generator.generatorId)) {
        continue;
      }
      // Familien der Jahrgangsstufe 7 (W2-5, Termstadt) und des Grundwissenskatalogs (GK, AF19c, Ergänzungen) ebenso.
      if (/^M0[789]-|-(GW|BEG|ERG|MUS|FEH|RUE|ALT)-/.test(generator.generatorId)) {
        continue;
      }
      familien += 1;
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 200; i++) {
          const task = generateTask(generator.generatorId, level, canonicalSeed(generator.generatorId, level, i));
          hash.update(`${generator.generatorId}${task.fingerprint}\n`);
        }
      }
    }
    expect(familien).toBe(22);
    // Berechnet am Ausgangscommit a050ce0 (0.8.0-prototype) und nach den Korrekturen (0.8.1-prototype):
    // 75f1c56953e32e38b48945908ac69324cc2efbb1d008f934f1173eee832b44bf. Seit MB-2 (Q15, Literzeichen ℓ) neu berechnet;
    // nachgewiesen ist, dass sich die Aufgaben nur im Literzeichen unterscheiden (CHANGELOG MB-2): 2292e00f…48c84.
    // Seit MB-5 (Q07, Grundmenge in den Termwertaufgaben von M06-ALG-01 auf Niveau 1) erneut neu berechnet.
    // MS-3 (Q01, Q04, Q05, Q06, Q12–Q14 u. a.): 716bbac8…00327. Seit „x“ statt „1x“ in M06-ALG-02 `summanden-umformen`
    // erneut neu berechnet; nachgewiesen ist, dass sich nur die 13 Aufgaben mit a2 = 1 unterscheiden (Parameter gleich).
    // Seit AN-1 (Anforderungsniveau, vorher 683193b7…16d98) neu berechnet; nachgewiesen ist, dass sich nur die in AN-E2
    // bis AN-E6 genannten Familien und Niveaus unterscheiden (alle Familien × 3 Niveaus × 200 Seeds gegen main verglichen).
    // Seit FA-1 (Schreibweisen und Textkorrekturen, vorher 941b3e72…3fe5f5) neu berechnet; nachgewiesen ist, dass sich die
    // Parameter nur in den Varianten unterscheiden, die FF-E2 in DECISIONS.md nennt (alle Familien × 3 Niveaus × 150 Seeds).
    // Seit BU-E2 (ohne Null und Faktor ±1, vorher 2954cb9d…4b17f) neu berechnet; nachgewiesen ist, dass sich von diesen Familien
    // nur M05-INT-01 (10 von 200 Seeds) und M05-INT-03, jeweils Niveau 1, unterscheiden (alle Familien × 3 Niveaus × 200 Seeds).
    // Seit der Qualitätsprüfung M05/M06 (Größenordnungen, Modellannahmen, Vielfalt; vorher 7dbd99f7…aac36e) neu berechnet; nachgewiesen
    // ist, dass sich nur M05-INT-01 N2, INT-03 N2, GRO-01 N2, GRO-02 N3, GRO-04 N3, GEO-02 N3 sowie M06-GEO-04 N2, GEO-06 N2/N3 und
    // ALG-01 N2 unterscheiden (alle Familien × 3 Niveaus × 200 Seeds gegen den Ausgangsstand verglichen).
    expect(hash.digest('hex')).toBe('0de840c0584f656448a6448d415aa2f0d3c07f7ada1aadea1144cdbb578873a4');
  });
});

// ---------------------------------------------------------------------------
// P2.2.5.2 (K08): gezielte Regressionstests zu K01 (diskreter Ablesepunkt) und K05b (Häufigkeitsmuster)
// ---------------------------------------------------------------------------

describe('K08 – diskreter Ablesepunkt (Seed abnahme-M06-PROP-01-L2-0)', () => {
  const task = generateTask('M06-PROP-01', 2, 'abnahme-M06-PROP-01-L2-0');
  const figur = graph(task);
  const svg = renderFigure(figur, { id: 'x' })?.svg ?? '';
  const kreise = (text: string): string[] => text.match(/<circle [^>]*data-art="zuordnungspunkt"\/>/g) ?? [];

  it('Ausgangslage: diskreter Graph mit gesuchtem Stützpunkt (2|2)', () => {
    expect(task.variant).toBe('graph-ablesen');
    expect(figur.graphen[0]?.verbindung).toBe('keine');
    expect(figur.graphen[0]?.punkte.find((punkt) => punkt.gesucht)).toMatchObject({ x: 2, y: 2 });
  });

  it('der gesuchte Punkt ist gezeichnet, liegt an (2|2), ist nicht verbunden und ohne Zahlenangabe', () => {
    const anzahl = figur.graphen[0]!.punkte.length;
    expect(kreise(svg).length).toBe(anzahl);
    expect(pruefeGraphSvg(figur, svg)).toEqual([]);
    expect(pruefePropTask(task)).toEqual([]);
    expect(svg).not.toMatch(/data-art="(graphlinie|ursprungshalbgerade|gerade)"/);
    // Die Hilfslinie endet auf der Höhe des gesuchten Punkts; die Achsenbeschriftung liefert den einzigen y-Wert.
    expect(svg.match(/data-art="gesucht-hilfslinie"/g)?.length).toBe(1);
  });

  it('Gegenprobe: ohne den gesuchten Punkt im SVG meldet die Prüfung einen Befund', () => {
    const gesuchtX = /<circle cx="([-\d.]+)" cy="([-\d.]+)"[^>]*data-art="zuordnungspunkt"\/>/;
    const alle = kreise(svg);
    // Der gesuchte Punkt liegt auf der Hilfslinie: x-Position des Lotes lesen.
    const lot = /<path d="M([-\d.]+) [-\d.]+L[-\d.]+ [-\d.]+"[^>]*data-art="gesucht-hilfslinie"\/>/.exec(svg);
    expect(lot).not.toBeNull();
    const gesuchterKreis = alle.find((kreis) => Math.abs(Number(gesuchtX.exec(kreis)?.[1]) - Number(lot![1])) < 0.6);
    expect(gesuchterKreis).toBeDefined();
    const ohne = svg.replace(gesuchterKreis as string, '');
    expect(kreise(ohne).length).toBe(kreise(svg).length - 1);
    expect(pruefeGraphSvg(figur, ohne).some((befund) => befund.includes('Punkte gezeichnet'))).toBe(true);
  });

  it('alle diskreten Ablesevarianten (alle Stufen, 1000 Seeds) zeichnen den gesuchten Punkt korrekt', () => {
    let geprueft = 0;
    for (const level of [1, 2, 3] as const) {
      for (const aufgabe of stichprobe('M06-PROP-01', level, 'graph-ablesen')) {
        const f = graph(aufgabe);
        if (!f.graphen.some((g) => g.verbindung === 'keine')) {
          continue;
        }
        const text = renderFigure(f, { id: 'x' })?.svg ?? '';
        const erwartet = f.graphen.reduce((summe, g) => summe + g.punkte.length, 0);
        expect(kreise(text).length, aufgabe.seed).toBe(erwartet);
        expect(pruefeGraphSvg(f, text), aufgabe.seed).toEqual([]);
        geprueft += 1;
      }
    }
    expect(geprueft).toBeGreaterThan(100);
  });
});

/** Häufigkeitsheuristik: je Gleichungsposition (a, b, c) zählt, wie viele Optionen dieselbe Zahl tragen. */
function haeufigkeitsTipp(formeln: string[]): number | null {
  const zahlen = formeln.map((formel) => {
    const { links, rechts } = refVerhaeltnisgleichung(formel);
    return [links.zaehler, links.nenner, rechts.zaehler].map((wert) => (wert === 'x' ? 'x' : `${wert.n}/${wert.d}`));
  });
  const punkte = zahlen.map((optionsZahlen) =>
    optionsZahlen.reduce(
      (summe, zahl, position) => summe + zahlen.filter((andere) => andere[position] === zahl).length,
      0,
    ),
  );
  const maximum = Math.max(...punkte);
  const spitzen = punkte.flatMap((wert, index) => (wert === maximum ? [index] : []));
  return spitzen.length === 1 ? (spitzen[0] as number) : null;
}

describe('K08 – Häufigkeitsmuster der Gleichungsoptionen (Seed M06-PROP-02#2#0)', () => {
  const aufgaben = stichprobe('M06-PROP-02', 2, 'verhaeltnisgleichung-auswahl');

  it('Die Heuristik erkennt das bisherige Muster (Kontrollbeispiel: richtige Option teilt die meisten Zahlen)', () => {
    const altesMuster = [
      '\\tfrac{3}{4} = \\tfrac{9}{x}',
      '\\tfrac{3}{9} = \\tfrac{4}{x}',
      '\\tfrac{4}{3} = \\tfrac{9}{x}',
      '\\tfrac{3}{4} = \\tfrac{12}{x}',
    ];
    expect(haeufigkeitsTipp(altesMuster)).toBe(0);
  });

  it('Die Heuristik trifft die richtige Option nicht systematisch (bisher 298 von 341 Fällen)', () => {
    expect(aufgaben.length).toBeGreaterThan(200);
    let richtig = 0;
    let eindeutig = 0;
    for (const task of aufgaben) {
      const tipp = haeufigkeitsTipp((task.choices ?? []).map((choice) => choice.formula ?? ''));
      if (tipp !== null) {
        eindeutig += 1;
        if ((task.choices ?? [])[tipp]?.id === task.expectedChoiceId) {
          richtig += 1;
        }
      }
    }
    expect(richtig / aufgaben.length, 'Anteil sicher erratener Aufgaben').toBeLessThan(0.3);
    expect(richtig / Math.max(eindeutig, 1), 'Trefferquote bei eindeutigem Tipp').toBeLessThan(0.45);
  });

  it('Jede Option wird unabhängig ausgewertet: genau eine richtig, vier verschiedene Lösungswerte', () => {
    for (const task of aufgaben) {
      const choices = task.choices ?? [];
      const werte = choices.map((choice) => {
        const { links, rechts } = refVerhaeltnisgleichung(choice.formula ?? '');
        return refGleichungLoesen(links, rechts);
      });
      expect(pruefePropTask(task), task.seed).toEqual([]);
      const richtigIndex = choices.findIndex((choice) => choice.id === task.expectedChoiceId);
      const gleich = werte.filter((wert) => refGleich(wert, werte[richtigIndex]!));
      expect(gleich.length, `${task.seed}: Doppelantwort`).toBe(1);
      for (let i = 0; i < werte.length; i++) {
        for (let j = i + 1; j < werte.length; j++) {
          expect(refGleich(werte[i]!, werte[j]!), `${task.seed}: Optionen ${i + 1}/${j + 1} gleichwertig`).toBe(false);
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------
// P2.2.5.3 (K05b): symmetrische Häufigkeitsstruktur der Gleichungsoptionen
// ---------------------------------------------------------------------------

describe('K05b (P2.2.5.3) – symmetrische Optionskonstruktion', () => {
  const aufgaben = stichprobe('M06-PROP-02', 2, 'verhaeltnisgleichung-auswahl');
  const formelnVon = (task: MathTask): string[] => (task.choices ?? []).map((choice) => choice.formula ?? '');

  it('je Position zwei verschiedene Zahlen je genau zweimal, keine Sonderzahl, vier verschiedene Lösungswerte', () => {
    expect(aufgaben.length).toBeGreaterThan(200);
    for (const task of aufgaben) {
      expect(gleichungsSymmetrieBefunde(formelnVon(task)), task.seed).toEqual([]);
    }
  });

  it('Rang des Lösungswerts und Position der richtigen Option sind nicht systematisch', () => {
    const rang = [0, 0, 0, 0];
    const position = [0, 0, 0, 0];
    for (const task of aufgaben) {
      const werte = formelnVon(task).map((formel) => {
        const { links, rechts } = refVerhaeltnisgleichung(formel);
        return refGleichungLoesen(links, rechts);
      });
      const richtig = (task.choices ?? []).findIndex((choice) => choice.id === task.expectedChoiceId);
      position[richtig] = (position[richtig] ?? 0) + 1;
      const r = werte.filter((wert) => wert.n * werte[richtig]!.d < werte[richtig]!.n * wert.d).length;
      rang[r] = (rang[r] ?? 0) + 1;
    }
    for (const anzahl of [...rang, ...position]) {
      expect(anzahl / aufgaben.length).toBeGreaterThan(0.08);
      expect(anzahl / aufgaben.length).toBeLessThan(0.5);
    }
  });

  it('Gegenprobe: Optionen mit einer nur einmal vorkommenden Sonderzahl werden abgelehnt', () => {
    const altesMuster = [
      '\\tfrac{3}{4} = \\tfrac{9}{x}',
      '\\tfrac{3}{9} = \\tfrac{4}{x}',
      '\\tfrac{4}{3} = \\tfrac{9}{x}',
      '\\tfrac{3}{4} = \\tfrac{12}{x}',
    ];
    expect(gleichungsSymmetrieBefunde(altesMuster).length).toBeGreaterThan(0);
  });

  it('Beispiel: 2/3 = 8/x, 2/5 = 6/x, 4/3 = 6/x, 4/5 = 8/x ist symmetrisch mit Lösungen 12, 15, 4,5, 10', () => {
    const symmetrisch = [
      '\\tfrac{2}{3} = \\tfrac{8}{x}',
      '\\tfrac{2}{5} = \\tfrac{6}{x}',
      '\\tfrac{4}{3} = \\tfrac{6}{x}',
      '\\tfrac{4}{5} = \\tfrac{8}{x}',
    ];
    expect(gleichungsSymmetrieBefunde(symmetrisch)).toEqual([]);
  });
});
