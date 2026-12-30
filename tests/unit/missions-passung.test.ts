// C1/C2: Titel und Beschreibung der Lehrkraftaufträge passen zu den tatsächlich erzeugten Aufgaben.
// Neue Familie bei einer Lehrkraft: Themenwörter in THEMA ergänzen und Titel sowie Beschreibung prüfen.
import { describe, expect, it } from 'vitest';
import type { GeneratorId, MathTask } from '../../src/math/types';
import { generateMissionTasks, getMissionRecipe, missionDefinition, missionRecipes, type MissionRecipe } from '../../src/missions';

type Welt = 'zahlenheim' | 'termstadt' | 'achsenburg' | 'wurzelburg';
/** Höchster Jahrgang, aus dem Familien stammen dürfen (Zahlenheim: Klassen 5 und 6). */
const JAHRGANG: Readonly<Record<Welt, number>> = { zahlenheim: 6, termstadt: 7, achsenburg: 8, wurzelburg: 9 };
const ANZAHL: Readonly<Record<Welt, number>> = { zahlenheim: 8, termstadt: 12, achsenburg: 16, wurzelburg: 20 };

const LEHRKRAFT = /^(?:(termstadt|achsenburg|wurzelburg)-)?(?:frau|herr)-[a-z]+-s[123]$/;
const welt = (r: MissionRecipe): Welt => (LEHRKRAFT.exec(r.id)![1] as Welt | undefined) ?? 'zahlenheim';
const rezepte = missionRecipes.filter((r) => LEHRKRAFT.test(r.id));
const ausWelt = (w: Welt) => rezepte.filter((r) => welt(r) === w);

/** Familie → Themenwörter; mindestens eines steht in Titel oder Beschreibung jedes Auftrags, der die Familie nutzt. */
const THEMA: Readonly<Partial<Record<GeneratorId, RegExp>>> = {
  'M05-ALT-01': /Fahrzeit/,
  'M05-GW-09': /Hohlmaße/,
  'M05-GW-10': /Schätzaufgaben/,
  'M06-MUS-01': /Muster/,
  'M06-GEO-02': /Fläche.*Viereck|Viereck.*Fläche|Vieleck|Flächen/,
  'M06-GEO-03': /Vieleck|Flächen/,
  'M06-GEO-04': /Vieleck|Flächen/,
  'M06-GEO-06': /Oberfläche/,
  'M07-ALG-01': /Term/,
  'M07-ALG-02': /Gleichung/,
  'M07-ALG-03': /Ungleichung/,
  'M07-ALG-04': /Gleichungen mit .*(Brüchen|Faktoren|Anteilen)|Anteilen/,
  'M07-DAT-01': /Kenngrößen/,
  'M07-DAT-02': /Stichprobe|Ausreißer|Darstellung/,
  'M07-DET-01': /Determinante|Koordinatensystem|Vierecke|Grundstück/,
  'M07-IND-01': /[Ii]ndirekt|Zuordnung/,
  'M07-IND-02': /[Ii]ndirekt|Zuordnung/,
  'M07-MUS-01': /Term|Muster|muster/,
  'M07-ORT-01': /Ortslinie|Ortsbereich/,
  'M07-ORT-02': /Kreis|Umkreis|Inkreis/,
  'M07-PAR-01': /[Vv]erschieb/,
  'M07-POT-01': /Potenz/,
  'M07-POT-02': /Potenz/,
  'M07-PRO-01': /Prozent|Preis/,
  'M07-VEK-01': /Vektor/,
  'M07-VEK-02': /Vektor|Punkt/,
  'M07-WIN-01': /Winkel/,
  'M07-WIN-02': /Winkel/,
  'M07-ZEH-01': /Vorsilbe/,
  'M07-ZEH-02': /Zehnerpotenz/,
  'M07-ZIN-01': /Zins/,
  'M08-ALG-01': /Term/,
  'M08-BIN-01': /[Mm]ultiplizier|klammer|Produkt|Flächenterm/,
  'M08-BIN-02': /[Bb]inomische/,
  'M08-BRG-01': /Bruchgleichung/,
  'M08-DAT-01': /Tafel|tafel/,
  'M08-DRE-01': /Dreieck/,
  'M08-DRE-02': /Konstruktion/,
  'M08-EXT-01': /Extremwert/,
  'M08-FKT-01': /Funktion/,
  'M08-GER-01': /Gerade/,
  'M08-GLE-01': /Gleichung/,
  'M08-HFK-01': /Häufigkeit|Versuchsreihe|Serien/,
  'M08-POT-01': /Potenz/,
  'M08-RAU-01': /Schrägbild|verzerrte Länge/,
  'M08-VIE-01': /Viereck/,
  'M09-FLA-01': /Streckung|gestreckt/,
  'M09-KRE-01': /Kreis/,
  'M09-KRE-02': /Kreis/,
  'M09-LGS-01': /Gleichungssystem/,
  'M09-LGS-02': /Gleichungssystem/,
  'M09-LIN-01': /Lineare Funktion|Gerade|Tarif/,
  'M09-LIN-02': /Lineare Funktion|Gerade/,
  'M09-PYT-01': /Pythagoras/,
  'M09-PYT-02': /Pythagoras|kürzeste Strecke/,
  'M09-RAU-01': /Körper/,
  'M09-STR-01': /Streckung/,
  'M09-STR-02': /Strahlens/,
  'M09-TRI-01': /Sinus/,
  'M09-VEK-01': /Vektor/,
  'M09-WKT-01': /Wahrscheinlichkeit/,
  'M09-WKT-02': /Wahrscheinlichkeit/,
  'M09-WUR-01': /[Ww]urzel|Gleichungen mit Quadraten/,
  'M09-WUR-02': /[Ww]urzel/,
  'M09-ZAH-01': /Zahlen/,
};

/** Titel der Aufträge aus Familien verschiedener Themen: Jedes Thema mit etwa der Hälfte der Aufgaben steht im Titel. */
const TITEL: Readonly<Record<string, string>> = {
  'achsenburg-herr-gerade': 'Funktionen und Geraden',
  'achsenburg-herr-komma': 'Relative Häufigkeit und Prozente',
  'achsenburg-frau-kubik': 'Schrägbilder und Oberflächen',
  'achsenburg-frau-zirkel': 'Konstruktionen an Dreieck und Kreis',
  'achsenburg-herr-pfeil': 'Vektoren, Punkte und Geraden',
  'achsenburg-frau-scheitel': 'Extremwerte und binomische Formeln',
  'achsenburg-frau-raute': 'Vierecke und Winkel',
  'wurzelburg-herr-ziffer': 'Zahlenmengen und Potenzen',
  'wurzelburg-frau-mass': 'Flächeninhalte und Streckungen',
  'wurzelburg-herr-winkel': 'Dreiecke, Sinus, Kosinus, Tangens',
  'wurzelburg-herr-pfeil': 'Vektoren, Strecken und Geraden',
  'wurzelburg-herr-zins': 'Prozente, Zinsen und Gleichungen',
  'wurzelburg-frau-scheitel': 'Extremwerte und binomische Formeln',
  'wurzelburg-frau-raute': 'Vierecke und Winkel',
};

const aufgaben = (id: string, seeds: number): MathTask[] =>
  Array.from({ length: seeds }, (_, i) => generateMissionTasks(missionDefinition(getMissionRecipe(id), 10), `passung/${i}`)).flat();
const varianten = (id: string, seeds = 20): Set<string> => new Set(aufgaben(id, seeds).map((t) => `${t.generatorId}/${t.variant}`));

describe('Passung von Titel, Beschreibung und Aufgaben (C2)', () => {
  it('erfasst alle Lehrkräfte aller Welten mit drei Stufen', () => {
    for (const w of Object.keys(ANZAHL) as Welt[]) expect(ausWelt(w).length, w).toBe(ANZAHL[w] * 3);
  });

  it('nennt jede Aufgabenfamilie in Titel oder Beschreibung', () => {
    const fehlt: string[] = [];
    for (const r of rezepte)
      for (const id of new Set(r.pool.map((e) => e.generatorId))) {
        const wort = THEMA[id];
        // Kennungen mit Fehlersuche, Begründen, Anwenden, Ergänzen, Rückwärts- und Sachaufgaben gehören zum Thema der Lehrkraft.
        if (!wort) {
          if (welt(r) !== 'zahlenheim' && !/-(BEG|ERG|FEH|ANW|RUE|SAC)-/.test(id)) fehlt.push(`${id}: keine Themenwörter`);
        } else if (!wort.test(`${r.title} ${r.description}`)) fehlt.push(`${r.id}: ${id}`);
      }
    expect(fehlt).toEqual([]);
  });

  it('behält den Titel über alle Stufen und nennt bei gemischten Aufträgen beide Themen', () => {
    for (const [lehrkraft, titel] of Object.entries(TITEL))
      for (const stufe of [1, 2, 3]) expect(getMissionRecipe(`${lehrkraft}-s${stufe}`).title, lehrkraft).toBe(titel);
  });

  it('nutzt nur Familien bis zum Jahrgang der Welt', () => {
    for (const r of rezepte) for (const e of r.pool) expect(Number(/^M0(\d)/.exec(e.generatorId)![1]), `${r.id} ${e.generatorId}`).toBeLessThanOrEqual(JAHRGANG[welt(r)]);
  });

  it('nennt die Mehrwertsteuer, wo sie herausgerechnet wird', () => {
    for (const id of ['termstadt-herr-komma-s3', 'achsenburg-herr-komma-s3', 'achsenburg-herr-zins-s3']) {
      expect(varianten(id), id).toContain('M07-PRO-01/ohne-mehrwertsteuer');
      expect(getMissionRecipe(id).description, id).toMatch(/Mehrwertsteuer/);
    }
  });

  it('stellt nur Aufgaben ohne Taschenrechner', () => {
    for (const r of rezepte) for (const t of aufgaben(r.id, 1)) expect(t.calculatorAllowed, `${r.id} ${t.variant}`).toBe(false);
  }, 30_000);
});

describe('Herr Gerade in Achsenburg (C1)', () => {
  const ids = [1, 2, 3].map((s) => `achsenburg-herr-gerade-s${s}`);

  it('heißt nicht mehr „Ursprungsgeraden“, weil auch andere Funktionen vorkommen', () => {
    for (const id of ids) {
      const r = getMissionRecipe(id);
      expect(r.title).toBe('Funktionen und Geraden');
      expect(r.description).toMatch(/Funktion/);
      expect(r.description).toMatch(/Gerade/);
      expect([...new Set(r.pool.map((e) => e.generatorId))]).toEqual(expect.arrayContaining(['M08-GER-01', 'M08-FKT-01']));
    }
  });

  it('übt weiterhin alle bisherigen Kompetenzen beider Familien', () => {
    expect([...varianten(ids[0]!)].sort()).toEqual(['M08-FKT-01/funktion-erkennen', 'M08-FKT-01/funktionswert', 'M08-GER-01/nullstelle', 'M08-GER-01/steigung-ablesen']);
    expect([...varianten(ids[1]!)].sort()).toEqual([
      'M08-FKT-01/wertemenge', 'M08-FKT-01/x-gesucht', 'M08-GER-01/gleichung-zum-graphen', 'M08-GER-01/gleichung-zur-tabelle', 'M08-GER-01/steigung-aus-punkt',
    ]);
    expect([...varianten(ids[2]!)].sort()).toEqual([
      'M08-BEG-01/geraden-senkrecht', 'M08-FKT-01/indirekte-zuordnung', 'M08-FKT-01/vorschrift-zur-tabelle', 'M08-GER-01/fehlende-koordinate', 'M08-GER-01/orthogonal',
    ]);
  });
});

describe('Zusatzfamilien der Stufe 3 bleiben beim Thema (C2)', () => {
  it.each([
    ['wurzelburg-frau-bruchmann-s3', 'M09-WUR-01', ['gleichung-umstellen']],
    ['wurzelburg-frau-raute-s3', 'M09-PYT-01', ['raute-diagonalen']],
    ['wurzelburg-frau-scheitel-s3', 'M09-PYT-02', ['kuerzeste-strecke']],
  ])('%s: %s', (id, familie, erwartet) => {
    expect([...varianten(id)].filter((v) => v.startsWith(familie))).toEqual(erwartet.map((v) => `${familie}/${v}`));
  });

  it('lässt keine der ausgeschlossenen Aufgabenarten in Wurzelburg entfallen', () => {
    const uebrig = new Set(ausWelt('wurzelburg').filter((r) => r.stage === 3).flatMap((r) => [...varianten(r.id, 40)]));
    for (const v of ['M09-WUR-01/anzahl-der-loesungen', 'M09-PYT-01/leiter', 'M09-PYT-01/gleichschenkliges-dreieck', 'M09-PYT-02/kathete-gesucht']) expect(uebrig).toContain(v);
  }, 30_000);
});

describe('Aufträge der Bewohnerinnen und Bewohner (C2)', () => {
  it('verspricht bei der gemischten Umrechnungsfamilie keine einzelne Größe', () => {
    for (const npc of ['npc-post-bote', 'npc-fahrradladen', 'npc-busdepot']) {
      const r = getMissionRecipe(`${npc}-s1`);
      expect(r.pool.map((e) => e.generatorId), npc).toContain('M05-GRO-02');
      expect(r.description, npc).toMatch(/Größen um/);
    }
  });
});
