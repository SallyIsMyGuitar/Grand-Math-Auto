// GK-2 bis GK-6: Familien des Grundwissenskatalogs – Vertrag, Darstellung, Varianten, gesperrte Aufträge.
// Die Schreibweisen prüft schreibweisen.test.ts für jede registrierte Familie.
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { generateTask } from '../../src/math/registry';
import { validateTaskAnswer } from '../../src/math/validation';
import { renderFigure } from '../../src/geometry/svgRenderer';
import type { MathTask, TaskFigure } from '../../src/math/types';
import {
  entryMatches,
  generateMissionTasks,
  getMissionRecipe,
  grundwissenMissionRecipes,
  minVernetzend,
  missionDefinition,
  MissionController,
  missionRecipes,
} from '../../src/missions';
import { typedRaw } from './overlayTyping';

/** Familien mit erwarteten Varianten je Generatorniveau. */
const GW_FAMILIEN: Record<string, readonly [string[], string[], string[]]> = {
  'M05-GW-01': [['fachbegriff', 'zugehoerigkeit'], ['term-aus-worten', 'vergleichszeichen'], ['fehlender-teil', 'menge-zaehlen', 'worte-verschachtelt']],
  'M05-GW-02': [['potenz-schreiben', 'quadratzahl'], ['potenz-benennen', 'potenzwert', 'quadratzahl-umkehr'], ['eckige-klammer', 'klammer-quadrat', 'potenz-vor-punkt']],
  'M05-GW-03': [['tausender', 'zehner-hunderter'], ['grosse-stelle', 'uebertrag'], ['kleinste-groesste-zahl', 'ueberschlag']],
  'M05-GW-04': [['primzahl-waehlen', 'teilbar-waehlen'], ['naechste-primzahl', 'teiler-aussage', 'ziffer-ergaenzen'], ['primzahlen-zaehlen', 'zwei-bedingungen']],
  'M05-GW-05': [['produkt-geschickt', 'rechnen-mit-null', 'summe-geschickt'], ['faktor-ausklammern', 'gemeinsamer-divisor'], ['dividend-zerlegen', 'drei-produkte', 'produkt-zerlegen']],
  'M05-GW-06': [['betrag', 'gegenzahl', 'punkt-ablesen'], ['ordnen', 'zahlen-mit-betrag', 'zwei-punkte-ablesen'], ['betrag-einer-summe', 'mit-betraegen-rechnen', 'mitte']],
  'M05-GW-07': [['klammer-aufloesen', 'vorzeichen-oder-rechenzeichen'], ['summe-vereinfachen', 'vereinfachen-und-rechnen'], ['eckige-klammer', 'vier-glieder']],
  'M05-GW-08': [['gegenstand-zuordnen', 'koerper-benennen'], ['ecken-kanten-flaechen', 'steckbrief', 'tiefe-im-schraegbild'], ['fehler-im-schraegbild', 'schraegbild-auswaehlen']],
  'M05-GW-09': [['dezi-und-zentiliter', 'jahre-und-tage'], ['dezimal-hohlmasse', 'hohlmasse-gemischt', 'jahre-tage-gemischt'], ['becher-fuellen', 'hohlmasse-ordnen', 'tage-in-jahre-und-tage']],
  'M05-GW-10': [['groesse-schaetzen'], ['mit-vergleichsgroesse'], ['anzahl-schaetzen']],
  'M05-GW-11': [['lage-erkennen', 'punkt-eintragen'], ['schnittpunkt-notieren', 'strecke-eintragen'], ['parallelogramm-ergaenzen', 'rechteck-ergaenzen']],
  'M05-GW-12': [['diagramm-zur-tabelle', 'werte-in-tabelle'], ['diagramm-zum-text', 'fehlenden-wert-ergaenzen'], ['fehlenden-wert-aus-vergleich', 'fehler-im-diagramm']],
  'M05-GW-13': [['benachbarte-einheiten'], ['einheit-uebersprungen', 'in-kleinere-einheit'], ['gemischt-addieren', 'in-dezimalzahl']],
  'M06-GW-01': [['echt-unecht', 'in-gemischte-zahl', 'in-unechten-bruch'], ['in-gemischte-zahl-negativ', 'in-unechten-bruch-negativ'], ['kuerzen-und-umwandeln', 'quotient-als-gemischte-zahl', 'sachaufgabe-stuecke']],
  'M06-GW-02': [['ablesen', 'gleicher-nenner-oder-zaehler'], ['ablesen-negativ', 'verschiedene-nenner'], ['bruch-dazwischen', 'negative-vergleichen', 'ordnen']],
  'M06-GW-03': [['gemischt-und-bruch', 'gleicher-nenner'], ['gemischt-durch-bruch', 'gemischt-mal-gemischt', 'verschiedene-nenner'], ['gemischt-negativ', 'negative-brueche-durch', 'negative-brueche-mal', 'sachaufgabe-gemischt']],
  'M06-GW-04': [['bruchteil-einer-groesse', 'mehrere-ganze-verteilen'], ['das-ganze-bestimmen', 'relativer-anteil'], ['anteil-vom-anteil', 'ganzes-aus-dem-rest', 'operatorkette']],
  'M06-GW-05': [['stellenwert-benennen', 'ziffer-an-der-stelle'], ['aus-stellenwerten', 'zahlengerade-ablesen'], ['dezimalzahlen-ordnen', 'entbuendeln']],
  'M06-GW-06': [['prozent-als-hundertstel', 'stufenzahl-in-dezimalzahl', 'wichtige-bruchteile'], ['bruch-erweitern-in-dezimalzahl', 'dezimalzahl-in-bruch', 'gefaerbter-anteil', 'prozent-in-bruch'], ['dezimalzahl-in-gemischte-zahl', 'mehr-als-hundert-prozent', 'nicht-gleichwertig']],
  'M06-GW-07': [['schreibweise-mit-periode', 'ziffer-in-der-periode'], ['durch-division', 'endlich-oder-periodisch'], ['gemischt-periodisch-in-bruch', 'periodisch-in-bruch', 'periodisch-vergleichen']],
  'M06-GW-08': [['auf-einer-oder-zehntel'], ['mit-uebertrag', 'negativ-runden'], ['falsch-gerundet', 'kleinste-zahl']],
  'M06-GW-09': [['komma-unter-komma', 'mal-durch-stufenzahl'], ['durch-dezimalzahl', 'multiplizieren', 'verschiedene-stellenzahl'], ['komma-setzen', 'negative-dezimalzahlen', 'quotient-mit-komma', 'sachaufgabe-abfuellen']],
  'M06-GW-10': [['dezimalprozent-in-dezimalzahl', 'dezimalzahl-in-prozent'], ['prozentsatz-berechnen', 'prozentwert-dezimalprozent'], ['gesucht-bestimmen', 'grundwert-dezimalprozent', 'prozentsatz-ueber-hundert']],
  'M06-GW-11': [['fuellgraph-einfach', 'preisstaffel'], ['fuellgraph-gefaess', 'tabelle-deuten', 'verhaeltnisgleichung-aufstellen'], ['mischung-gesamtmenge', 'preisstaffel-vergleich', 'verhaeltnisgleichung-dezimal']],
  'M06-GW-12': [['liter-und-raummass', 'raumeinheiten-einfach'], ['dezimal-umwandeln', 'hohlmass-mit-umrechnung', 'mehrstufig'], ['gefaess-fuellen', 'gemischte-raumangabe', 'kubikkilometer']],
  'M06-GW-13': [['volumen-quader', 'volumen-wuerfel'], ['aquarium-in-liter', 'kante-aus-volumen', 'verschiedene-einheiten'], ['oberflaeche-zusammengesetzt', 'volumen-zusammengesetzt', 'wasserstand']],
  'M06-GW-14': [['mittellinie-berechnen'], ['flaeche-mit-mittellinie', 'vieleck-mit-zwei-dreiecken'], ['seite-aus-mittellinie', 'vieleck-mit-drei-dreiecken']],
  'M06-GW-15': [['bildpunkt-antippen'], ['bildfigur-waehlen', 'strecke-spiegeln'], ['dreieck-spiegeln', 'schraege-achse']],
  'M06-GW-16': [['konstruktion-waehlen'], ['schritte-ordnen'], ['konstruktion-anwenden', 'schritte-ordnen-lot']],
  'M06-GW-17': [['wertetabelle-natuerlich', 'zahl-aus-der-grundmenge'], ['grundmenge-waehlen', 'wertepaare-eintragen', 'wertetabelle-ganze-zahlen'], ['term-zur-grafik', 'wertepaare-ablesen', 'wertetabelle-rational']],
  'M06-GW-18': [['gleichartige-zusammenfassen', 'term-aus-text'], ['mit-zahlen-zusammenfassen', 'term-zur-skizze', 'wertevergleich'], ['faktor-ausklammern', 'gegenbeispiel-angeben', 'klammer-ausmultiplizieren']],
  'M06-GW-19': [['aequivalente-gleichung', 'probe-durchfuehren'], ['loesungsmenge-addition', 'probe-beurteilen'], ['aequivalenzumformung', 'gleichung-ergaenzen', 'loesungsmenge-multiplikation']],
};

const N = 200;

const abbildungen = (t: MathTask): TaskFigure[] => [t.figure, ...(t.choices ?? []).map((c) => c.figure)].filter((f): f is TaskFigure => !!f);
const formeln = (t: MathTask): string[] => {
  const e = t.eingabe;
  const eingabe = e?.art === 'felder' ? e.zeilen.flat().map((x) => ('formel' in x ? x.formel : null)) : e?.art === 'reihenfolge' ? e.schritte.map((s) => s.formel ?? null) : [];
  return [t.promptFormula, t.hint1.formula, t.hint2.formula, ...t.solution.map((s) => s.formula), ...(t.choices ?? []).map((c) => c.formula ?? null), ...eingabe].filter(
    (f): f is string => typeof f === 'string',
  );
};

describe.each(Object.entries(GW_FAMILIEN))('%s', (id, stufen) => {
  it.each([1, 2, 3] as const)('Niveau %i: Vertrag, Antwort, Darstellung, Varianten', { timeout: 30_000 }, (level) => {
    const varianten = new Set<string>();
    const gesetzt = new Set<string>();
    for (let s = 0; s < N; s++) {
      const t = generateTask(id, level, `gw-${s}`);
      varianten.add(t.variant);
      expect(t.difficulty).toBe(level);
      expect(generateTask(id, level, `gw-${s}`)).toEqual(t);
      for (const f of formeln(t)) if (!gesetzt.has(f)) { gesetzt.add(f); katex.renderToString(f, { throwOnError: true, strict: 'ignore' }); }
      expect(validateTaskAnswer(typedRaw(t), t).state, `${t.seed} ${typedRaw(t)}`).toBe('correct');
      if (t.answerType === 'single_choice') {
        expect(t.choices!.length).toBeGreaterThanOrEqual(3);
        expect(new Set(t.choices!.map((c) => JSON.stringify(c.figure ?? c.formula ?? c.text))).size).toBe(t.choices!.length);
      }
      for (const f of abbildungen(t)) {
        if (f.kind === 'tabelle' || f.kind === 'teilflaechen-raster') continue;
        const bild = renderFigure(f, { id: 't' });
        expect(bild, `${id} ${t.seed}`).not.toBeNull();
        expect(bild!.svg).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    expect([...varianten].sort()).toEqual(stufen[level - 1]);
  });
});

describe('Grundwissensaufträge: gesperrt bis zur Abnahme', () => {
  it('24 Rezepte im Katalog, keines angeboten; jede Familie bei genau einer Lehrkraft', () => {
    expect(grundwissenMissionRecipes).toHaveLength(24);
    for (const r of grundwissenMissionRecipes) {
      expect(missionRecipes).toContain(r);
      expect(r.offered).toBe(false);
      expect(new MissionController().getOffers(r.providerId).map((o) => o.id)).not.toContain(r.id);
      expect(getMissionRecipe(`${r.providerId}-s${r.stage}`).offered).toBe(true);
    }
    const s1 = grundwissenMissionRecipes.filter((r) => r.stage === 1).flatMap((r) => r.pool.map((e) => e.generatorId));
    expect([...s1].sort()).toEqual(Object.keys(GW_FAMILIEN));
  });

  it('alle Größen ohne Dublette, Quote auf Stufe 3 (60 Seeds)', { timeout: 60_000 }, () => {
    for (const r of grundwissenMissionRecipes) {
      const vernetzend = r.pool.some((e) => e.vernetzend);
      for (const n of [3, 5, 10] as const) {
        const def = missionDefinition(r, n);
        for (let s = 0; s < 60; s++) {
          const tasks = generateMissionTasks(def, `gw-${s}`);
          expect(new Set(tasks.map((t) => t.fingerprint)).size).toBe(n);
          if (vernetzend) expect(tasks.filter((t) => r.pool.some((e) => e.vernetzend && entryMatches(e, t))).length).toBeGreaterThanOrEqual(minVernetzend(n));
        }
      }
    }
  });
});
