// MB-1 bis MB-5: Aufträge der weiteren Lehrkräfte, Stufe 1 (M-E10, docs/mathe/MISSIONEN_ZAHLENHEIM.md Abschnitt 5).
import { describe, expect, it } from 'vitest';
import { generateTask } from '../../src/math/registry';
import { generateMissionTasks, getMissionRecipe, missionDefinition, MissionController, MISSION_SIZES } from '../../src/missions';
import { renderReviewSheet, selectReviewTasks } from '../../src/testing/reviewSheet';

/** Rezepte der weiteren Lehrkräfte mit erwarteten Varianten auf Generatorniveau 1. */
const RECIPES: Record<string, { provider: string; variants: Record<string, string[]> }> = {
  'herr-ziffer-s1': {
    provider: 'herr-ziffer',
    variants: {
      'M05-INT-01': ['standard'],
      'M05-INT-02': ['division', 'multiplikation'],
      'M05-INT-03': ['punkt-vor-strich'],
      'M05-GW-01': ['fachbegriff', 'zugehoerigkeit'],
      'M05-GW-02': ['potenz-schreiben', 'quadratzahl'],
      'M05-GW-03': ['tausender', 'zehner-hunderter'],
      'M05-GW-04': ['primzahl-waehlen', 'teilbar-waehlen'],
      'M05-GW-05': ['produkt-geschickt', 'rechnen-mit-null', 'summe-geschickt'],
      'M05-GW-06': ['betrag', 'gegenzahl', 'punkt-ablesen'],
      'M05-GW-07': ['klammer-aufloesen', 'vorzeichen-oder-rechenzeichen'],
      'M05-RUE-01': ['aenderung-gesucht', 'ausgangszahl'],
    },
  },
  'frau-mass-s1': {
    provider: 'frau-mass',
    variants: {
      'M05-GRO-01': ['einheit-waehlen', 'masszahl-einheit'],
      'M05-GRO-02': ['umrechnung-groessere-einheit', 'umrechnung-kleinere-einheit'],
      'M05-GRO-03': ['differenz', 'summe', 'teilung', 'vielfaches'],
      'M05-GRO-04': ['wirkliche-laenge', 'zeichnungslaenge'],
      'M05-GW-09': ['dezi-und-zentiliter', 'jahre-und-tage'],
      'M05-GW-10': ['groesse-schaetzen'],
      'M05-ALT-01': ['dauer-am-fahrplan'],
    },
  },
  'frau-kubik-s1': {
    provider: 'frau-kubik',
    variants: {
      'M05-GEO-01': ['quadrat-umfang', 'rechteck-umfang'],
      'M05-GEO-02': ['quadrat-flaeche', 'rechteck-flaeche'],
      'M05-GEO-03': ['einheiten-einfach', 'quadrate-zaehlen'],
      'M06-GEO-01': ['flaeche-rechtwinklig', 'flaeche-spitzwinklig'],
      'M06-GEO-02': ['flaeche-a', 'flaeche-b'],
      'M06-GEO-03': ['flaeche-rechtwinklig', 'flaeche-trapez'],
      'M06-GEO-04': ['flaeche-drachenviereck', 'flaeche-raute'],
      'M06-GEO-05': ['rechteck-dreieck', 'rechteck-parallelogramm'],
      'M06-GEO-06': ['quader-schraegbild', 'wuerfel-schraegbild'],
      'M05-GW-08': ['gegenstand-zuordnen', 'koerper-benennen'],
      'M05-GW-13': ['benachbarte-einheiten'],
      'M06-GW-12': ['liter-und-raummass', 'raumeinheiten-einfach'],
      'M06-GW-13': ['volumen-quader', 'volumen-wuerfel'],
      'M06-GW-14': ['mittellinie-berechnen'],
      'M06-FEH-02': ['dreiecksflaeche', 'umfang-des-rechtecks'],
    },
  },
  'herr-komma-s1': {
    provider: 'herr-komma',
    variants: {
      'M06-PROP-01': ['gegenbeispiel', 'regel-zuordnen', 'tabelle-pruefen'],
      'M06-PROP-02': ['dreisatz-einheit', 'dreisatz-hochrechnen', 'dreisatz-leistung'],
      'M06-PROP-03': ['groesse-erkennen', 'grundwert-einfach', 'prozentwert-einfach', 'prozentzahl-einfach'],
      'M05-GRO-05': ['teilen', 'vervielfachen'],
      'M06-GW-05': ['stellenwert-benennen', 'ziffer-an-der-stelle'],
      'M06-GW-06': ['prozent-als-hundertstel', 'stufenzahl-in-dezimalzahl', 'wichtige-bruchteile'],
      'M06-GW-07': ['schreibweise-mit-periode', 'ziffer-in-der-periode'],
      'M06-GW-08': ['auf-einer-oder-zehntel'],
      'M06-GW-09': ['komma-unter-komma', 'mal-durch-stufenzahl'],
      'M06-GW-10': ['dezimalprozent-in-dezimalzahl', 'dezimalzahl-in-prozent'],
      'M06-GW-11': ['fuellgraph-einfach', 'preisstaffel'],
      'M06-BEG-02': ['nicht-quotientengleich', 'quotientengleich'],
      'M06-ALT-01': ['guenstigere-packung'],
    },
  },
  'herr-unbekannt-s1': {
    provider: 'herr-unbekannt',
    variants: {
      'M06-ALG-01': ['term-zuordnung', 'termwert-ganzzahl', 'termwert-natuerlich'],
      'M06-ALG-02': [
        'aequivalenz-einfach',
        'rechengesetze-assoziativ-addition',
        'rechengesetze-kommutativ-addition',
        'rechengesetze-kommutativ-multiplikation',
        'zusammenfassen',
      ],
      'M06-ALG-03': ['loesen-addition', 'loesen-multiplikation'],
      'M06-GW-17': ['wertetabelle-natuerlich', 'zahl-aus-der-grundmenge'],
      'M06-GW-18': ['gleichartige-zusammenfassen', 'term-aus-text'],
      'M06-GW-19': ['aequivalente-gleichung', 'probe-durchfuehren'],
      'M06-BEG-01': ['aequivalenz-widerlegen'],
      'M06-MUS-01': ['figur-fortsetzen', 'term-zum-tarif'],
    },
  },
};

describe.each(Object.entries(RECIPES))('%s', (id, spec) => {
  const recipe = getMissionRecipe(id);

  it('Stufe 1, Pool = Familien mit Hauptbezug auf Generatorniveau 1, angeboten (M-F5)', () => {
    expect(recipe.providerId).toBe(spec.provider);
    expect(recipe.stage).toBe(1);
    expect(recipe.offered).toBe(true);
    expect(recipe.pool).toEqual(Object.keys(spec.variants).map((generatorId) => ({ generatorId, generatorLevel: 1 })));
    expect(new MissionController().getOffers(spec.provider).map((r) => r.id)).toEqual([id, id.replace('-s1', '-s2'), id.replace('-s1', '-s3')]); // M-F6
    expect(new MissionController().accept(spec.provider)).toMatchObject({ ok: true });
  });

  it.each(MISSION_SIZES)('Größe %i: 200 Missionsseeds ohne Fehler, ohne Dublette, nur Poolfamilien auf Niveau 1', (size) => {
    const def = missionDefinition(recipe, size);
    for (let s = 0; s < 200; s++) {
      const tasks = generateMissionTasks(def, `mb-${s}`);
      expect(tasks).toHaveLength(size);
      expect(new Set(tasks.map((t) => t.fingerprint)).size).toBe(size);
      for (const t of tasks) {
        expect(Object.keys(spec.variants)).toContain(t.generatorId);
        expect(t.difficulty).toBe(1);
      }
    }
  });

  it('Niveau 1 erzeugt genau die erwarteten Varianten', () => {
    for (const [g, variants] of Object.entries(spec.variants)) {
      const seen = new Set<string>();
      for (let i = 0; i < 300; i++) seen.add(generateTask(g, 1, `v#${i}`).variant);
      expect([...seen].sort(), g).toEqual([...variants].sort());
    }
  });

  it('Prüfvorlage: mindestens 30 verschiedene Aufgaben, alle Varianten, fehlerfrei gerendert', () => {
    const items = selectReviewTasks(recipe);
    expect(items.length).toBeGreaterThanOrEqual(30);
    expect(new Set(items.map((i) => i.task.fingerprint)).size).toBe(items.length);
    const covered = new Set(items.map((i) => `${i.task.generatorId}:${i.task.variant}`));
    for (const [g, variants] of Object.entries(spec.variants)) for (const v of variants) expect(covered).toContain(`${g}:${v}`);
    const html = renderReviewSheet(recipe, items, { katexCss: 'k.css', date: '2026-12-16' });
    expect(html).not.toContain('katex-error');
    expect(html).not.toContain('class="abb-fehler"');
    expect(html).toContain(recipe.description);
    // Jede Abbildung erscheint in der Prüfvorlage (O14: Sichtprüfung der gerenderten Abbildungen).
    const mitAbbildung = items.reduce((n, i) => n + (i.task.figure ? 1 : 0) + (i.task.choices ?? []).filter((c) => c.figure).length, 0);
    expect((html.match(/<div class="abb">|<table class="abb-tabelle">/g) ?? []).length).toBe(mitAbbildung);
  });
});
