// Szenenkatalog (NS-1): Sachkontexte je Ort für die Aufträge der Gebäude-NPCs und Marktstände.
// Jede Szene kleidet genau die Generatorfamilien ein, die ihre Auftraggeberinnen und Auftraggeber stellen
// (npcRecipes.ts, marktRecipes.ts). Texte sind personenneutral, damit beide Personen eines Gebäudes dieselbe Szene nutzen.
// Fiktive Orte und Vereine (N05). Plausibilitätsgrenzen (Preis je Stück, Nenner, Längen) stehen bei den Kontexten.

import type { MathTask } from '../../math/types';
import type { DreisatzKontext, GanzzahlKontext } from './bausteine';
import { bruch, dreisatz, einheitWaehlen, figur, ganzzahl, kombinieren, kontextwahl, massstab, prozent, rahmen, rechnen, stk, umbenennen, umrechnen, vz, zahl } from './bausteine';
import type { Einkleider, Szene } from './einkleidung';

// ---------------------------------------------------------------------------
// Kurzformen für Dreisatz-Kontexte
// ---------------------------------------------------------------------------

type Bereich = readonly [number, number];

/** Preis: „4 Brezen kosten 8 €.“ */
export function preis(ding: string, mehrzahl: string, einsNom: string, einsAkk: string, je: Bereich, gleich?: string): DreisatzKontext {
  return {
    einheit: '€',
    ding,
    mehrzahl,
    eins: einsAkk,
    gleich: gleich ?? `Alle ${mehrzahl} kosten gleich viel.`,
    satz: (a, w) => `${a} kosten ${w}.`,
    frage: (a) => `Wie viel kosten ${a}?`,
    frageEins: `Wie viel kostet ${einsNom}?`,
    jeStueck: je,
  };
}

/** Masse: „5 Säcke Mehl wiegen zusammen 30 kg.“ */
export function gewicht(ding: string, mehrzahl: string, einsNom: string, einsAkk: string, je: Bereich, gleich?: string): DreisatzKontext {
  return {
    einheit: 'kg',
    ding,
    mehrzahl,
    eins: einsAkk,
    gleich: gleich ?? `Alle ${mehrzahl} sind gleich schwer.`,
    satz: (a, w) => `${a} wiegen zusammen ${w}.`,
    frage: (a) => `Wie viel wiegen ${a} zusammen?`,
    frageEins: `Wie viel wiegt ${einsNom}?`,
    jeStueck: je,
  };
}

/** Hohlmaß: „4 Kanister enthalten zusammen 20 ℓ Benzin.“ */
export function inhalt(ding: string, mehrzahl: string, einsNom: string, einsAkk: string, stoff: string, je: Bereich, gleich: string): DreisatzKontext {
  return {
    einheit: 'ℓ',
    ding,
    mehrzahl,
    eins: einsAkk,
    gleich,
    satz: (a, w) => `${a} enthalten zusammen ${w} ${stoff}.`,
    frage: (a) => `Wie viel ${stoff} enthalten ${a} zusammen?`,
    frageEins: `Wie viel ${stoff} enthält ${einsNom}?`,
    jeStueck: je,
  };
}

/** Zeit: „3 Radwechsel dauern zusammen 24 min.“ */
export function dauer(ding: string, mehrzahl: string, einsNom: string, einsAkk: string, je: Bereich, gleich: string): DreisatzKontext {
  return {
    einheit: 'min',
    ding,
    mehrzahl,
    eins: einsAkk,
    gleich,
    satz: (a, w) => `${a} dauern zusammen ${w}.`,
    frage: (a) => `Wie lange dauern ${a} zusammen?`,
    frageEins: `Wie lange dauert ${einsNom}?`,
    jeStueck: je,
  };
}

/** Länge: „3 Regale sind zusammen 12 m lang.“ */
export function laenge(ding: string, mehrzahl: string, einsNom: string, einsAkk: string, je: Bereich, gleich: string): DreisatzKontext {
  return {
    einheit: 'm',
    ding,
    mehrzahl,
    eins: einsAkk,
    gleich,
    satz: (a, w) => `${a} sind zusammen ${w} lang.`,
    frage: (a) => `Wie lang sind ${a} zusammen?`,
    frageEins: `Wie lang ist ${einsNom}?`,
    jeStueck: je,
  };
}

/** Arbeitszeit je Stück: „Für 5 Kisten braucht man zusammen 12 min.“ (für Dinge, die bearbeitet werden) */
export function arbeitszeit(ding: string, mehrzahl: string, einsAkk: string, je: Bereich, gleich: string): DreisatzKontext {
  return {
    einheit: 'min',
    ding,
    mehrzahl,
    eins: einsAkk,
    gleich,
    satz: (a, w) => `Für ${a} braucht man zusammen ${w}.`,
    frage: (a) => `Wie lange braucht man für ${a}?`,
    frageEins: `Wie lange braucht man für ${einsAkk}?`,
    jeStueck: je,
  };
}

export const eur = (n: number): string => `${vz(n)} €`;
const grad = (n: number): string => `${vz(n)} °C`;
/** Erklärung für negative Kassenstände, nur wenn ein negativer Stand vorkommt. */
const minusHinweis = (...staende: number[]): string =>
  staende.some((s) => s < 0) ? ' Ein negativer Kassenstand bedeutet: Die Kasse ist im Minus.' : '';

/** Gleicher Einkleider für mehrere Familien. */
export const fuer = (ids: readonly string[], e: Einkleider): Record<string, Einkleider> => Object.fromEntries(ids.map((id) => [id, e]));

export const DREISATZ = ['M05-GRO-05', 'M06-PROP-02'] as const;
const GANZZAHL = ['M05-INT-01', 'M05-INT-02', 'M05-INT-03'] as const;
const BRUCH = ['M06-FRAC-01', 'M06-FRAC-02'] as const;

// ---------------------------------------------------------------------------
// Kassen (ganze Zahlen)
// ---------------------------------------------------------------------------

/** Kasse mit Einnahmen und Ausgaben in Euro; Wörter je Ort. */
export function kasse(o: {
  readonly kasse: string; // „Die Kaffeekasse im Rathaus“
  readonly einnahme: (anzahl: number, je: number) => string; // „4 Kolleginnen und Kollegen zahlen je 3 € ein.“
  readonly ausgabe: (anzahl: number, je: number) => string; // „Für 4 Packungen Kaffee werden je 5 € bezahlt.“
  readonly einzelEinnahme: (b: number) => string; // „Es kommen 8 € dazu.“
  readonly einzelAusgabe: (b: number) => string; // „Für Milch werden 3 € ausgegeben.“
  readonly vergleich: (a: number, b: number) => string; // Unterschied zweier Stände, Frage inklusive
  readonly verteilen: (gesamt: number, anzahl: number) => string | null;
}): GanzzahlKontext {
  return {
    plus: (a, b) =>
      b === 0 ? null : `${o.kasse} steht bei ${eur(a)}. ${b > 0 ? o.einzelEinnahme(b) : o.einzelAusgabe(-b)} Wie hoch ist der Kassenstand danach?${minusHinweis(a, a + b)}`,
    minus: (a, b) => (a < b ? null : o.vergleich(a, b)),
    mal: (anzahl, je) =>
      je > 0
        ? `${o.einnahme(anzahl, je)} Um wie viel Euro steigt der Kassenstand?`
        : `${o.ausgabe(anzahl, -je)} Um wie viel Euro ändert sich der Kassenstand? Gib die Änderung mit Vorzeichen an.`,
    geteilt: o.verteilen,
    startPlus: (start, anzahl, je) =>
      `${o.kasse} steht bei ${eur(start)}. ${je > 0 ? o.einnahme(anzahl, je) : o.ausgabe(anzahl, -je)} Wie hoch ist der Kassenstand danach?${minusHinweis(start, start + anzahl * je)}`,
    startMinus: (start, anzahl, je) =>
      `${o.kasse} steht bei ${eur(start)}. ${o.ausgabe(anzahl, je)} Wie hoch ist der Kassenstand danach?${minusHinweis(start, start - anzahl * je)}`,
  };
}

// ---------------------------------------------------------------------------
// Szenen
// ---------------------------------------------------------------------------

const baeckerei: Szene = {
  name: 'Bäckerei',
  einkleider: {
    ...fuer(BRUCH, bruch({
      einGanzes: 'Ein Blech Kuchen',
      jedesGanze: 'Jedes Blech',
      desGanzen: 'des Blechs',
      ganzePl: 'Bleche',
      teilePl: 'Stücke',
      teileDatPl: 'Stücken',
      jedesTeil: 'Jedes Stück',
      geteilt: 'geschnitten',
      weg: 'verkauft',
      plus: (a, b) => `In der Theke liegen ${a} Stück Apfelkuchen und ${b} Stück Zwetschgendatschi.`,
      minus: (a, b) => `In der Theke liegen noch ${a} Stück Käsekuchen. ${b} Stück werden verkauft.`,
      nennerMax: 20,
    })),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['g', 'kg'],
        bereich: [50, 25000, 'g'],
        summe: (a, b) => `Für einen Brotteig werden ${a} Weizenmehl und ${b} Roggenmehl abgewogen. Wie viel Mehl ist das zusammen?`,
        differenz: (a, b) => `In einem Mehlsack sind ${a}. Für den Teig werden ${b} entnommen. Wie viel Mehl bleibt im Sack?`,
        vielfaches: (a, f) => `Für ein Blech Brezen braucht man ${a} Teig. Wie viel Teig braucht man für ${f} Bleche?`,
        teilung: (a, d) => `${a} Teig werden gleichmäßig auf ${d} Bleche verteilt. Wie viel Teig kommt auf jedes Blech?`,
      },
      {
        einheiten: ['ℓ', 'mℓ'],
        bereich: [50, 10000, 'mℓ'],
        summe: (a, b) => `Für einen Hefeteig werden ${a} Milch und ${b} Wasser abgemessen. Wie viel Flüssigkeit ist das zusammen?`,
        differenz: (a, b) => `In der Milchkanne sind ${a}. Für den Teig werden ${b} verbraucht. Wie viel Milch ist noch in der Kanne?`,
        vielfaches: (a, f) => `Für einen Teig braucht man ${a} Milch. Wie viel Milch braucht man für ${f} Teige?`,
      },
      {
        einheiten: ['min', 'h'],
        bereich: [5, 300, 'min'],
        summe: (a, b) => `Der Ofen läuft zuerst ${a} für die Brote und danach noch ${b} für die Brezen. Wie lange läuft er insgesamt?`,
        differenz: (a, b) => `Ein Hefeteig muss ${a} ruhen. ${b} sind schon vorbei. Wie lange muss er noch ruhen?`,
        vielfaches: (a, f) => `Jedes Blech backt ${a}. Die Bleche kommen nacheinander in den Ofen. Wie lange dauert es für ${f} Bleche?`,
        teilung: (a, d) => `In ${a} backt der Ofen nacheinander ${d} Bleche, jedes gleich lang. Wie lange backt ein Blech?`,
      },
    ]),
    ...fuer(DREISATZ, dreisatz([
      preis('Breze', 'Brezen', 'eine Breze', 'eine Breze', [1, 2]),
      preis('Stück Torte', 'Stück Torte', 'ein Stück Torte', 'ein Stück Torte', [3, 5], 'Jedes Stück Torte kostet gleich viel.'),
      preis('Laib Brot', 'Laibe Brot', 'ein Laib Brot', 'einen Laib Brot', [3, 6]),
      gewicht('Sack Mehl', 'Säcke Mehl', 'ein Sack Mehl', 'einen Sack Mehl', [5, 25]),
      inhalt('Kanne', 'Kannen', 'eine Kanne', 'eine Kanne', 'Milch', [2, 5], 'Alle Milchkannen sind gleich voll.'),
      dauer('Blech Plätzchen', 'Bleche Plätzchen', 'ein Blech', 'ein Blech', [6, 15], 'Die Bleche kommen nacheinander in den Ofen; jedes Blech backt gleich lang.'),
    ])),
  },
};

const eisdiele: Szene = {
  name: 'Eisdiele',
  einkleider: {
    ...fuer(BRUCH, bruch({
      einGanzes: 'Eine Eistorte',
      jedesGanze: 'Jede Eistorte',
      desGanzen: 'der Eistorte',
      ganzePl: 'Eistorten',
      teilePl: 'Stücke',
      teileDatPl: 'Stücken',
      jedesTeil: 'Jedes Stück',
      geteilt: 'geschnitten',
      weg: 'verkauft',
      plus: (a, b) => `Im Kühlfach liegen ${a} Stück Erdbeer-Eistorte und ${b} Stück Schoko-Eistorte.`,
      minus: (a, b) => `Im Kühlfach liegen noch ${a} Stück Eistorte. ${b} Stück werden verkauft.`,
      nennerMax: 16,
    })),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['g', 'kg'],
        bereich: [50, 10000, 'g'],
        summe: (a, b) => `Für eine Eistorte werden ${a} Sahne und ${b} Erdbeeren abgewogen. Wie viel wiegt das zusammen?`,
        differenz: (a, b) => `In der Wanne sind ${a} Schokoladeneis. ${b} werden verkauft. Wie viel Eis ist noch in der Wanne?`,
        vielfaches: (a, f) => `Für eine Eistorte braucht man ${a} Sahne. Wie viel Sahne braucht man für ${f} Eistorten?`,
        teilung: (a, d) => `${a} Sahne werden gleichmäßig auf ${d} Eistorten verteilt. Wie viel Sahne kommt auf jede Eistorte?`,
      },
      {
        einheiten: ['ℓ', 'mℓ'],
        bereich: [50, 10000, 'mℓ'],
        summe: (a, b) => `In die Eismaschine kommen ${a} Milch und ${b} Sahne. Wie viel Flüssigkeit ist das zusammen?`,
        differenz: (a, b) => `In der Kanne sind ${a} Milch. Für Milchshakes werden ${b} verbraucht. Wie viel Milch ist noch in der Kanne?`,
        vielfaches: (a, f) => `Für eine Ladung Vanilleeis braucht man ${a} Milch. Wie viel Milch braucht man für ${f} Ladungen?`,
      },
      {
        einheiten: ['mℓ'],
        bereich: [50, 2000, 'mℓ'],
        teilung: (a, d) => `${a} Milchshake werden gleichmäßig auf ${d} Gläser verteilt. Wie viel kommt in jedes Glas?`,
      },
    ]),
    ...fuer(DREISATZ, dreisatz([
      preis('Kugel Eis', 'Kugeln Eis', 'eine Kugel Eis', 'eine Kugel Eis', [1, 3], 'Jede Kugel Eis kostet gleich viel.'),
      preis('Eisbecher', 'Eisbecher', 'ein Eisbecher', 'einen Eisbecher', [4, 9]),
      inhalt('Eiswanne', 'Eiswannen', 'eine Eiswanne', 'eine Eiswanne', 'Eis', [2, 6], 'Alle Eiswannen sind gleich groß und gleich voll.'),
      gewicht('Kiste Erdbeeren', 'Kisten Erdbeeren', 'eine Kiste Erdbeeren', 'eine Kiste Erdbeeren', [2, 5]),
      dauer('Waffel', 'Waffeln', 'eine Waffel', 'eine Waffel', [2, 5], 'Das Waffeleisen backt eine Waffel nach der anderen, jede gleich lang.'),
    ])),
  },
};

const rathaus: Szene = {
  name: 'Rathaus',
  einkleider: {
    ...fuer(GANZZAHL, ganzzahl(kasse({
      kasse: 'Die Kaffeekasse im Rathaus',
      einnahme: (n, je) => `${n} Kolleginnen und Kollegen zahlen je ${je} € in die Kaffeekasse ein.`,
      ausgabe: (n, je) => `Für ${n} Packungen Kaffee werden je ${je} € aus der Kaffeekasse bezahlt.`,
      einzelEinnahme: (b) => `Beim Bürgerfest kommen ${b} € dazu.`,
      einzelAusgabe: (b) => `Für Milch und Zucker werden ${b} € ausgegeben.`,
      vergleich: (a, b) =>
        `Im März stand die Kaffeekasse im Rathaus bei ${eur(a)}, im April bei ${eur(b)}. Um wie viel Euro war der Kassenstand im März höher als im April?`,
      verteilen: (g, n) =>
        g > 0
          ? `Eine Spende von ${g} € wird gleichmäßig auf ${n} Vereine der Stadt verteilt. Wie viel Euro bekommt jeder Verein?`
          : `Die Kosten für die Blumen im Rathaus stehen mit ${eur(g)} im Kassenbuch. Sie werden gleichmäßig auf ${n} Monate verteilt. Welcher Betrag steht für jeden Monat im Kassenbuch?`,
    }))),
    'M05-GRO-04': massstab({
      aufPlan: 'Auf dem Bauplan des Rathauses',
      imPlan: 'im Bauplan',
      objekte: [
        { ein: 'ein Stuhl', der: 'der Stuhl', pronomen: 'Er', min: 40, max: 100 },
        { ein: 'ein Fenster', der: 'das Fenster', pronomen: 'Es', min: 60, max: 250 },
        { ein: 'eine Tür', der: 'die Tür', pronomen: 'Sie', min: 80, max: 250 },
        { ein: 'ein Tisch im Sitzungssaal', der: 'der Tisch', pronomen: 'Er', min: 120, max: 500 },
        { ein: 'eine Wand', der: 'die Wand', pronomen: 'Sie', min: 300, max: 3000 },
        { ein: 'ein Flur', der: 'der Flur', pronomen: 'Er', min: 500, max: 4000 },
      ],
    }),
  },
};

const kirche: Szene = {
  name: 'Kirche',
  einkleider: {
    'M05-GRO-02': umrechnen([
      { einheiten: ['t', 'kg'], bereich: [300, 10000, 'kg'], satz: (a) => `Die große Glocke im Kirchturm wiegt ${a}.` },
      { einheiten: ['kg', 'g'], bereich: [500, 10000, 'g'], satz: (a) => `Ein Karton mit Opferkerzen wiegt ${a}.` },
      { einheiten: ['mm', 'cm', 'dm'], bereich: [100, 1000, 'mm'], satz: (a) => `Eine Altarkerze ist ${a} lang.` },
      { einheiten: ['m', 'dm', 'cm'], bereich: [2, 30, 'm'], satz: (a) => `Das Glockenseil ist ${a} lang.` },
      { einheiten: ['s', 'min', 'h'], bereich: [60, 1800, 's'], satz: (a) => `Das Mittagsläuten dauert ${a}.` },
      { einheiten: ['ct', '€'], satz: (a) => `In der Kollekte sind ${a}.` },
      { einheiten: ['ℓ', 'mℓ'], bereich: [500, 10000, 'mℓ'], satz: (a) => `Im Weihwasserbecken sind ${a} Wasser.` },
    ]),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['s', 'min', 'h'],
        bereich: [1, 60, 'min'],
        summe: (a, b) => `Die Glocken läuten morgens ${a} und abends ${b}. Wie lange läuten sie insgesamt?`,
        differenz: (a, b) => `Ein Orgelstück dauert ${a}. ${b} sind schon vorbei. Wie lange dauert es noch?`,
        vielfaches: (a, f) => `Die Glocken läuten jeden Mittag ${a}. Wie lange läuten sie an ${f} Tagen zusammen?`,
        teilung: (a, d) => `Ein Orgelstück dauert ${a} und hat ${d} gleich lange Teile. Wie lange dauert ein Teil?`,
      },
      {
        einheiten: ['mm', 'cm', 'dm', 'm'],
        bereich: [10, 2000, 'cm'],
        summe: (a, b) => `Für den Blumenschmuck werden zwei Bänder gebraucht. Eines ist ${a} lang, das andere ${b}. Wie lang sind beide zusammen?`,
        vielfaches: (a, f) => `Für jeden Blumenschmuck in der Kirche braucht man ${a} Band. Wie viel Band braucht man für ${f} Blumenschmucke?`,
        teilung: (a, d) => `${a} Band werden in ${d} gleich lange Stücke geschnitten. Wie lang ist jedes Stück?`,
      },
      {
        einheiten: ['mm', 'cm'],
        bereich: [50, 600, 'mm'],
        differenz: (a, b) => `Eine Kerze war ${a} lang. Sie ist um ${b} heruntergebrannt. Wie lang ist sie jetzt?`,
      },
      {
        einheiten: ['g', 'kg'],
        bereich: [20, 25000, 'g'],
        summe: (a, b) => `Zwei Pakete mit Kerzenwachs wiegen ${a} und ${b}. Wie viel wiegen sie zusammen?`,
        differenz: (a, b) => `Ein Sack Kerzenwachs wiegt ${a}. Für neue Kerzen werden ${b} verbraucht. Wie viel Wachs ist noch im Sack?`,
        vielfaches: (a, f) => `Eine Kerze wiegt ${a}. Wie viel wiegen ${f} gleiche Kerzen?`,
        teilung: (a, d) => `${a} Wachs reichen genau für ${d} gleich schwere Kerzen. Wie viel wiegt eine Kerze?`,
      },
      {
        einheiten: ['€', 'ct'],
        bereich: [10, 50000, 'ct'],
        summe: (a, b) => `In der Kollekte am Samstag waren ${a}, am Sonntag ${b}. Wie viel ist das zusammen?`,
        differenz: (a, b) => `Für Blumenschmuck sind ${a} eingeplant. ${b} sind schon ausgegeben. Wie viel ist noch übrig?`,
        vielfaches: (a, f) => `Eine Opferkerze kostet ${a}. Wie viel kosten ${f} Opferkerzen?`,
        teilung: (a, d) => `${a} aus der Kollekte werden gleichmäßig auf ${d} Hilfsprojekte verteilt. Wie viel bekommt jedes Projekt?`,
      },
    ]),
    'M05-GRO-04': massstab({
      aufPlan: 'Auf dem Bauplan der Kirche',
      imPlan: 'im Bauplan',
      objekte: [
        { ein: 'ein Kerzenständer', der: 'der Kerzenständer', pronomen: 'Er', min: 20, max: 150 },
        { ein: 'ein Altar', der: 'der Altar', pronomen: 'Er', min: 100, max: 300 },
        { ein: 'ein Kirchenfenster', der: 'das Kirchenfenster', pronomen: 'Es', min: 100, max: 600 },
        { ein: 'eine Kirchenbank', der: 'die Kirchenbank', pronomen: 'Sie', min: 200, max: 500 },
        { ein: 'das Portal', der: 'das Portal', pronomen: 'Es', min: 200, max: 500 },
        { ein: 'das Kirchenschiff', der: 'das Kirchenschiff', pronomen: 'Es', min: 800, max: 4000 },
      ],
    }),
    'M06-GEO-04': figur('cm', {
      'flaeche-raute': () =>
        'In einem Kirchenfenster sitzt ein rautenförmiges Stück aus buntem Glas. Die Längen der Diagonalen stehen unten. Berechne den Flächeninhalt des Glasstücks.',
      'flaeche-drachenviereck': () =>
        'Für ein Fenster im Kirchenmodell wird ein Drachenviereck aus Transparentpapier ausgeschnitten. Die Längen der Diagonalen stehen unten. Berechne den Flächeninhalt des Drachenvierecks.',
    }),
  },
};

const schule: Szene = {
  name: 'Schule',
  einkleider: {
    'M05-GEO-01': figur('m', {
      'rechteck-umfang': (p, l) =>
        `Ein rechteckiges Klassenzimmer ist ${l(p.a)} lang und ${l(p.b)} breit. Ringsum werden neue Fußleisten angebracht; die Tür wird nicht abgezogen. Wie viele Meter Fußleiste braucht man? Berechne den Umfang des Zimmers.`,
      'quadrat-umfang': (p, l) =>
        `Ein quadratischer Werkraum hat die Seitenlänge ${l(p.a)}. Ringsum werden neue Fußleisten angebracht; die Tür wird nicht abgezogen. Wie viele Meter Fußleiste braucht man? Berechne den Umfang des Raums.`,
    }, [5, 15]),
    'M05-GEO-02': figur('m', {
      'rechteck-flaeche': (p, l) =>
        `Im rechteckigen Musiksaal wird ein neuer Boden verlegt. Der Saal ist ${l(p.a)} lang und ${l(p.b)} breit. Berechne den Flächeninhalt des Bodens.`,
      'quadrat-flaeche': (p, l) =>
        `Der Boden des quadratischen Kunstraums wird neu versiegelt. Der Raum hat die Seitenlänge ${l(p.a)}. Berechne den Flächeninhalt des Bodens.`,
    }, [5, 15]),
    'M05-INT-03': ganzzahl(kasse({
      kasse: 'Die Klassenkasse der 7b',
      einnahme: (n, je) => `${n} Kinder zahlen je ${je} € in die Klassenkasse ein.`,
      ausgabe: (n, je) => `Für ${n} Eintrittskarten werden je ${je} € aus der Klassenkasse bezahlt.`,
      einzelEinnahme: (b) => `Beim Kuchenverkauf kommen ${b} € dazu.`,
      einzelAusgabe: (b) => `Für Bastelmaterial werden ${b} € ausgegeben.`,
      vergleich: (a, b) => `Die Klassenkasse der 7a steht bei ${eur(a)}, die der 7b bei ${eur(b)}. Um wie viel Euro steht die 7a besser da?`,
      verteilen: () => null,
    })),
    'M05-GRO-02': umrechnen([
      { einheiten: ['s', 'min'], bereich: [60, 1800, 's'], satz: (a) => `Der Probealarm dauert ${a}.` },
      { einheiten: ['min', 'h'], bereich: [120, 600, 'min'], satz: (a) => `Der Wandertag dauert ${a}.` },
      { einheiten: ['h', 'd'], bereich: [48, 168, 'h'], satz: (a) => `Die Klassenfahrt dauert ${a}.` },
      { einheiten: ['ct', '€'], bereich: [10, 5000, 'ct'], satz: (a) => `Für Kopien sammelt das Sekretariat ${a} ein.` },
      { einheiten: ['g', 'kg'], bereich: [500, 25000, 'g'], satz: (a) => `Ein Paket Kopierpapier wiegt ${a}.` },
      { einheiten: ['mm', 'cm', 'dm', 'm'], bereich: [5, 100, 'm'], satz: (a) => `Der Flur vor dem Sekretariat ist ${a} lang.` },
      { einheiten: ['ℓ', 'mℓ'], bereich: [500, 5000, 'mℓ'], satz: (a) => `Die Kaffeemaschine im Lehrerzimmer fasst ${a} Wasser.` },
    ]),
  },
};

/** Zahlenrätsel der Rätselecke (M06-ALG-03, Niveau 1): nur natürliche Lösungen. */
const raetselGleichung: Einkleider = (t: MathTask) => {
  if (t.difficulty !== 1) return null;
  const loesung = zahl(t.params.loesung);
  const b = zahl(t.params.b);
  const c = zahl(t.params.c);
  const a = zahl(t.params.a);
  if (!Number.isInteger(loesung) || loesung < 1 || !Number.isInteger(c) || c < 1) return null;
  if (t.variant === 'loesen-addition' && Number.isInteger(b) && b >= 1 && a === 1) {
    return {
      prompt: `Rätselkarte aus der Rätselecke: „Ich denke mir eine Zahl und addiere ${b}. Ich erhalte ${c}.“ Die passende Gleichung steht unten. Löse sie und gib die gedachte Zahl an.`,
    };
  }
  if (t.variant === 'loesen-multiplikation' && Number.isInteger(a) && a >= 2 && b === 0) {
    return {
      prompt: `Rätselkarte aus der Rätselecke: „Ich denke mir eine Zahl und multipliziere sie mit ${a}. Ich erhalte ${c}.“ Die passende Gleichung steht unten. Löse sie und gib die gedachte Zahl an.`,
    };
  }
  return null;
};

/** Rechenmaschine der Rätselecke (M06-ALG-01, Niveau 1). */
const raetselTerm: Einkleider = (t: MathTask) => {
  if (t.difficulty !== 1) return null;
  if (t.variant === 'termwert-natuerlich' || t.variant === 'termwert-ganzzahl') {
    const x = zahl(t.params.x);
    const vorzeichen = t.variant === 'termwert-ganzzahl' ? ' Achte auf das Vorzeichen.' : '';
    return {
      prompt: `Die Rechenmaschine in der Rätselecke rechnet nach dem Term unten. Gibt man die Zahl ${vz(x)} ein, setzt sie x = ${vz(x)}. Welche Zahl zeigt die Maschine an? Berechne den Termwert.${vorzeichen}`,
    };
  }
  if (t.variant === 'term-zuordnung') {
    const teile = t.prompt.split(' Welcher Term');
    if (teile.length !== 2) return null;
    return { prompt: `Auf einer Rätselkarte steht: „${teile[0]}“ Welcher Term${teile[1]}` };
  }
  return null;
};

const bibliothek: Szene = {
  name: 'Stadtbibliothek',
  einkleider: {
    'M05-GRO-01': einheitWaehlen({
      dinge: {
        mg: ['Eine Briefmarke wiegt etwa 50 …'],
        g: ['Ein Taschenbuch wiegt etwa 200 …'],
        kg: ['Ein dicker Bildband wiegt etwa 2 …', 'Eine Kiste mit Büchern wiegt etwa 15 …'],
        t: ['Alle Bücher der Stadtbibliothek wiegen zusammen etwa 20 …'],
        mm: ['Ein Lesezeichen ist etwa 1 … dick.'],
        cm: ['Ein Buch ist etwa 20 … hoch.'],
        dm: ['Ein Bilderbuch ist etwa 3 … breit.'],
        m: ['Ein Bücherregal ist etwa 2 … hoch.'],
        km: ['Der Weg von der Schule zur Stadtbibliothek ist etwa 2 … lang.'],
        s: ['Das Ausleihen am Automaten dauert etwa 30 …'],
        min: ['Eine Vorlesestunde dauert etwa 45 …'],
        h: ['Die Bibliothek hat samstags etwa 4 … geöffnet.'],
        d: ['Ein Buch darf man etwa 28 … ausleihen.'],
        ct: ['Eine Kopie kostet etwa 10 …'],
        '€': ['Ein Jahresausweis für die Bibliothek kostet etwa 10 …'],
        'mℓ': ['Eine Tube Kleber für Buchrücken enthält etwa 50 …'],
        'ℓ': ['Die Gießkanne für die Pflanzen im Lesesaal fasst etwa 5 …'],
        'hℓ': ['Die Regentonne hinter der Bibliothek fasst etwa 3 …'],
      },
      angabe: (a) => `Auf einem Notizzettel am Ausleihtresen steht die Angabe ${a}.`,
    }),
    'M05-GRO-02': umrechnen([
      { einheiten: ['m', 'dm', 'cm', 'mm'], bereich: [50, 500, 'cm'], satz: (a) => `Ein Bücherregal ist ${a} breit.` },
      { einheiten: ['g', 'kg'], bereich: [500, 20000, 'g'], satz: (a) => `Ein Stapel Bücher wiegt ${a}.` },
      { einheiten: ['d', 'h'], bereich: [1, 42, 'd'], satz: (a) => `Die Leihfrist für ein Hörbuch beträgt ${a}.` },
      { einheiten: ['s', 'min', 'h'], bereich: [10, 120, 'min'], satz: (a) => `Die Vorlesestunde dauert ${a}.` },
      { einheiten: ['ct', '€'], bereich: [10, 2000, 'ct'], satz: (a) => `Die Gebühr für zu spät zurückgegebene Bücher beträgt ${a}.` },
      { einheiten: ['ℓ', 'mℓ'], bereich: [500, 10000, 'mℓ'], satz: (a) => `In der Gießkanne sind ${a} Wasser.` },
    ]),
    'M06-ALG-01': raetselTerm,
    'M06-ALG-03': raetselGleichung,
  },
};

const supermarkt: Szene = {
  name: 'Supermarkt',
  einkleider: {
    ...fuer(DREISATZ, dreisatz([
      preis('Flasche Apfelsaft', 'Flaschen Apfelsaft', 'eine Flasche Apfelsaft', 'eine Flasche Apfelsaft', [1, 3]),
      preis('Packung Müsli', 'Packungen Müsli', 'eine Packung Müsli', 'eine Packung Müsli', [2, 5]),
      preis('Kiste Mineralwasser', 'Kisten Mineralwasser', 'eine Kiste Mineralwasser', 'eine Kiste Mineralwasser', [4, 9]),
      gewicht('Netz Kartoffeln', 'Netze Kartoffeln', 'ein Netz Kartoffeln', 'ein Netz Kartoffeln', [1, 5]),
      dauer('Einkauf', 'Einkäufe', 'ein Einkauf', 'einen Einkauf', [1, 5], 'An der Kasse dauert jeder Einkauf gleich lang.'),
    ])),
    'M06-PROP-03': prozent({
      '€': {
        prozentwert: (gw, p) => `Ein Elektrogerät aus dem Prospekt kostet ${gw}. In der Aktionswoche gibt es ${p} % Rabatt. Wie viel Euro spart man?`,
        grundwert: (pw, p) => `Bei einem Elektrogerät aus dem Prospekt spart man ${pw}; das sind ${p} % des Preises. Wie viel Euro kostet das Gerät ohne Rabatt?`,
        prozentzahl: (gw, pw) => `Ein Gartenmöbel-Angebot aus dem Prospekt kostet sonst ${gw}. In dieser Woche ist es ${pw} günstiger. Wie viel Prozent des Preises spart man?`,
        aussage: (gw, pw, p) => `Der Großeinkauf für ein Fest kostet ${gw}. Mit einem Gutschein spart die Familie ${pw}; das sind ${p} % des Einkaufs.`,
      },
    }),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['kg'],
        bereich: [1, 1000, 'kg'],
        summe: (a, b) => `Auf dem Lieferschein stehen ${a} Mehl und ${b} Zucker. Wie viel ist das zusammen?`,
        differenz: (a, b) => `Geliefert wurden ${a} Bananen. ${b} davon liegen schon im Regal. Wie viel ist noch im Lager?`,
        vielfaches: (a, f) => `Eine Kiste mit Obst wiegt ${a}. Wie viel wiegen ${f} solche Kisten?`,
        teilung: (a, d) => `${a} Äpfel werden gleichmäßig auf ${d} Kisten verteilt. Wie viel kommt in jede Kiste?`,
      },
      {
        einheiten: ['ℓ'],
        bereich: [1, 100, 'ℓ'],
        summe: (a, b) => `Geliefert werden ${a} Milch und ${b} Saft. Wie viel ist das zusammen?`,
        differenz: (a, b) => `Im Kühlregal stehen ${a} Milch. ${b} werden verkauft. Wie viel Milch ist noch da?`,
        vielfaches: (a, f) => `Ein Karton enthält ${a} Saft. Wie viel enthalten ${f} gleiche Kartons?`,
        teilung: (a, d) => `${a} Saft verteilen sich gleichmäßig auf ${d} Kartons. Wie viel ist in jedem Karton?`,
      },
      {
        einheiten: ['€', 'ct'],
        bereich: [10, 20000, 'ct'],
        summe: (a, b) => `Ein Einkauf kostet ${a}, ein zweiter ${b}. Wie viel kosten beide zusammen?`,
        differenz: (a, b) => `Eine Kundin zahlt mit ${a}. Ihr Einkauf kostet ${b}. Wie viel Wechselgeld bekommt sie?`,
        vielfaches: (a, f) => `Eine Packung Tee kostet ${a}. Wie viel kosten ${f} gleiche Packungen?`,
        teilung: (a, d) => `${a} Wechselgeld werden gleichmäßig auf ${d} Kassen verteilt. Wie viel kommt in jede Kasse?`,
      },
    ]),
  },
};

const baumarkt: Szene = {
  name: 'Baumarkt',
  einkleider: {
    'M05-GEO-01': figur('m', {
      'rechteck-umfang': (p, l) =>
        `Ein rechteckiger Gemüsegarten ist ${l(p.a)} lang und ${l(p.b)} breit. Er bekommt ringsum einen Zaun. Wie viele Meter Zaun braucht man? Berechne den Umfang.`,
      'quadrat-umfang': (p, l) =>
        `Ein quadratischer Hühnerauslauf hat die Seitenlänge ${l(p.a)}. Er bekommt ringsum einen Zaun. Wie viele Meter Zaun braucht man? Berechne den Umfang.`,
    }, [3, 20]),
    'M05-GEO-02': figur('m', {
      'rechteck-flaeche': (p, l) =>
        `Eine rechteckige Terrasse ist ${l(p.a)} lang und ${l(p.b)} breit. Sie wird mit Platten belegt. Berechne den Flächeninhalt der Terrasse.`,
      'quadrat-flaeche': (p, l) =>
        `Für eine quadratische Rasenfläche mit der Seitenlänge ${l(p.a)} wird Rollrasen gekauft. Berechne den Flächeninhalt der Rasenfläche.`,
    }, [3, 15]),
    'M05-GEO-03': figur('dm', {
      'quadrate-zaehlen': (p, l) =>
        `Ein Fliesenspiegel ist aus quadratischen Fliesen gelegt. Jedes Kästchen der Abbildung ist eine Fliese mit der Kantenlänge ${l(p.kaestchen)}. Bestimme den Flächeninhalt des Fliesenspiegels.`,
    }),
    'M06-GEO-02': figur('cm', {
      'flaeche-a': () =>
        'Für ein Bastelset wird aus Sperrholz ein Parallelogramm gesägt. Die Seite und die zugehörige Höhe stehen unten. Berechne den Flächeninhalt des Holzstücks.',
      'flaeche-b': () =>
        'Für ein Bastelset wird aus Sperrholz ein Parallelogramm gesägt. Die Seite und die zugehörige Höhe stehen unten. Berechne den Flächeninhalt des Holzstücks.',
    }),
    'M06-GEO-05': figur('cm', {
      'rechteck-dreieck': () =>
        'Aus Sperrholz wird die Vorderwand eines Vogelhauses gesägt: unten ein Rechteck, oben ein Dreieck als Giebel. Die Maße in Zentimetern stehen in der Abbildung. Berechne den Flächeninhalt der Vorderwand.',
      'rechteck-trapez': () =>
        'Aus einer Holzplatte wird ein Werkstück gesägt, das aus einem Rechteck und einem Trapez besteht. Die Maße in Zentimetern stehen in der Abbildung. Berechne den Flächeninhalt des Werkstücks.',
      'rechteck-parallelogramm': () =>
        'Aus einer Holzplatte wird ein Werkstück gesägt, das aus einem Rechteck und einem Parallelogramm besteht. Die Maße in Zentimetern stehen in der Abbildung. Berechne den Flächeninhalt des Werkstücks.',
    }),
  },
};

const lager: Szene = {
  name: 'Lager',
  einkleider: {
    'M06-GEO-06': figur('cm', {
      'quader-schraegbild': (p, l) =>
        `Ein quaderförmiger Versandkarton wird rundherum mit Packpapier beklebt. Seine Kantenlängen sind a = ${l(p.a)}, b = ${l(p.b)} und c = ${l(p.c)}. Wie viel Packpapier braucht man mindestens, wenn nichts überlappt? Berechne den Oberflächeninhalt des Kartons.`,
      'wuerfel-schraegbild': (p, l) =>
        `Ein würfelförmiges Paket mit der Kantenlänge a = ${l(p.kante)} wird rundherum mit Folie beklebt. Wie viel Folie braucht man mindestens, wenn nichts überlappt? Berechne den Oberflächeninhalt des Pakets.`,
    }, [5, 20]),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['kg', 't'],
        bereich: [100, 20000, 'kg'],
        summe: (a, b) => `Ein Lastwagen lädt zwei Ladungen mit ${a} und ${b}. Wie schwer ist die Ladung zusammen?`,
        differenz: (a, b) => `Ein Lastwagen darf ${a} laden. Es sind schon ${b} geladen. Wie viel darf noch dazukommen?`,
        vielfaches: (a, f) => `Eine Ladung Fliesen wiegt ${a}. Wie viel wiegen ${f} solche Ladungen?`,
        teilung: (a, d) => `${a} Ware werden gleichmäßig auf ${d} Lastwagen verteilt. Wie schwer ist die Ladung jedes Lastwagens?`,
      },
      {
        einheiten: ['g', 'kg'],
        bereich: [50, 30000, 'g'],
        summe: (a, b) => `Zwei Pakete wiegen ${a} und ${b}. Wie schwer sind sie zusammen?`,
        differenz: (a, b) => `Ein Paket darf höchstens ${a} wiegen. Es wiegt schon ${b}. Wie viel darf noch hinein?`,
        vielfaches: (a, f) => `Ein Päckchen wiegt ${a}. Wie viel wiegen ${f} gleiche Päckchen?`,
        teilung: (a, d) => `${a} Schrauben werden gleichmäßig in ${d} Kartons gepackt. Wie viel wiegt der Inhalt jedes Kartons?`,
      },
      {
        einheiten: ['min', 'h'],
        bereich: [5, 600, 'min'],
        summe: (a, b) => `Das Beladen dauert ${a}, die Fahrt zum Kunden ${b}. Wie lange dauert beides zusammen?`,
        differenz: (a, b) => `Die Liefertour dauert ${a}. ${b} sind schon geschafft. Wie lange dauert sie noch?`,
        vielfaches: (a, f) => `Das Ausladen dauert bei jedem Kunden ${a}. Wie lange dauert es bei ${f} Kunden zusammen?`,
        teilung: (a, d) => `Für ${d} gleich lange Lieferungen braucht die Fahrerin ${a}. Wie lange dauert eine Lieferung?`,
      },
    ]),
    'M05-GRO-02': umrechnen([
      { einheiten: ['km', 'm'], bereich: [1, 300, 'km'], satz: (a) => `Die Liefertour ist ${a} lang.` },
      { einheiten: ['m', 'dm', 'cm'], bereich: [50, 1000, 'cm'], satz: (a) => `Ein Lagerregal ist ${a} lang.` },
      { einheiten: ['t', 'kg'], bereich: [100, 10000, 'kg'], satz: (a) => `Der Lieferwagen hat ${a} geladen.` },
      { einheiten: ['kg', 'g'], bereich: [100, 30000, 'g'], satz: (a) => `Ein Paket wiegt ${a}.` },
      { einheiten: ['h', 'min'], bereich: [10, 600, 'min'], satz: (a) => `Die Liefertour dauert ${a}.` },
      { einheiten: ['min', 's'], bereich: [60, 1800, 's'], satz: (a) => `Das Einscannen aller Pakete dauert ${a}.` },
      { einheiten: ['€', 'ct'], bereich: [100, 5000, 'ct'], satz: (a) => `Das Porto für ein Paket kostet ${a}.` },
      { einheiten: ['hℓ', 'ℓ', 'mℓ'], bereich: [5, 100, 'ℓ'], satz: (a) => `Im Tank des Lieferwagens sind ${a} Diesel.` },
    ]),
    ...fuer(DREISATZ, dreisatz([
      gewicht('Paket', 'Pakete', 'ein Paket', 'ein Paket', [1, 20]),
      dauer('Lieferung', 'Lieferungen', 'eine Lieferung', 'eine Lieferung', [2, 15], 'Jede Lieferung dauert gleich lang.'),
      {
        einheit: '€',
        ding: 'Paket',
        mehrzahl: 'Pakete',
        eins: 'ein Paket',
        gleich: 'Das Porto ist für alle Pakete gleich.',
        satz: (a, w) => `Das Porto für ${a} kostet ${w}.`,
        frage: (a) => `Wie viel kostet das Porto für ${a}?`,
        frageEins: 'Wie viel kostet das Porto für ein Paket?',
        jeStueck: [3, 9],
      },
      laenge('Regal', 'Regale', 'ein Regal', 'ein Regal', [1, 5], 'Alle Lagerregale sind gleich lang und stehen in einer Reihe.'),
      inhalt('Kanister', 'Kanister', 'ein Kanister', 'einen Kanister', 'Scheibenwasser', [2, 10], 'Alle Kanister mit Scheibenwasser sind gleich voll.'),
    ])),
  },
};

const autowerkstatt: Szene = {
  name: 'Autowerkstatt',
  einkleider: {
    ...fuer(DREISATZ, dreisatz([
      dauer('Radwechsel', 'Radwechsel', 'ein Radwechsel', 'einen Radwechsel', [2, 15], 'Jeder Radwechsel dauert gleich lang.'),
      preis('Zündkerze', 'Zündkerzen', 'eine Zündkerze', 'eine Zündkerze', [3, 12]),
      preis('Wischerblatt', 'Wischerblätter', 'ein Wischerblatt', 'ein Wischerblatt', [5, 15]),
      gewicht('Reifen', 'Reifen', 'ein Reifen', 'einen Reifen', [6, 12]),
      inhalt('Kanister', 'Kanister', 'ein Kanister', 'einen Kanister', 'Motoröl', [1, 5], 'Alle Kanister Motoröl sind gleich voll.'),
    ])),
    'M05-GRO-01': einheitWaehlen({
      dinge: {
        g: ['Eine Zündkerze wiegt etwa 50 …'],
        kg: ['Ein Autoreifen wiegt etwa 9 …'],
        t: ['Ein Auto wiegt etwa 1,5 …'],
        mm: ['Das Profil eines neuen Reifens ist etwa 8 … tief.'],
        cm: ['Ein Reifen ist etwa 20 … breit.'],
        m: ['Ein Auto ist etwa 4 … lang.'],
        km: ['Nach etwa 15000 … ist ein Ölwechsel fällig.'],
        s: ['Die Hebebühne hebt ein Auto in etwa 20 … hoch.'],
        min: ['Ein Ölwechsel dauert etwa 30 …'],
        h: ['Eine große Inspektion dauert etwa 3 …'],
        d: ['Ein Ersatzteil aus Übersee ist mit dem Schiff etwa 40 … unterwegs.'],
        ct: ['Eine Unterlegscheibe kostet etwa 10 …'],
        '€': ['Ein Satz Wischerblätter kostet etwa 25 …'],
        'mℓ': ['Ein Lackstift enthält etwa 10 …'],
        'ℓ': ['Ein Autotank fasst etwa 50 …'],
      },
      angabe: (a) => `Auf einem Ersatzteil in der Werkstatt steht die Angabe ${a}.`,
    }),
    'M05-GRO-02': umrechnen([
      { einheiten: ['t', 'kg'], bereich: [700, 3000, 'kg'], satz: (a) => `Ein Kleinwagen wiegt ${a}.` },
      { einheiten: ['kg', 'g'], bereich: [200, 5000, 'g'], satz: (a) => `Ein Satz Bremsbeläge wiegt ${a}.` },
      { einheiten: ['m', 'dm', 'cm'], bereich: [300, 600, 'cm'], satz: (a) => `Ein Auto ist ${a} lang.` },
      { einheiten: ['cm', 'mm'], bereich: [5, 300, 'mm'], satz: (a) => `Eine Schraube ist ${a} lang.` },
      { einheiten: ['km', 'm'], bereich: [1, 50, 'km'], satz: (a) => `Die Probefahrt ist ${a} lang.` },
      { einheiten: ['s', 'min', 'h'], bereich: [5, 600, 'min'], satz: (a) => `Die Reparatur dauert ${a}.` },
      { einheiten: ['ℓ', 'mℓ'], bereich: [500, 10000, 'mℓ'], satz: (a) => `In den Motor werden ${a} Öl gefüllt.` },
      { einheiten: ['€', 'ct'], satz: (a) => `Ein Ersatzteil kostet ${a}.` },
    ]),
  },
};

const tankstelle: Szene = {
  name: 'Tankstelle',
  einkleider: {
    ...fuer(DREISATZ, dreisatz([
      inhalt('Kanister', 'Kanister', 'ein Kanister', 'einen Kanister', 'Benzin', [5, 10], 'Alle Kanister werden gleich voll getankt.'),
      preis('Liter Super', 'Liter Super', 'ein Liter Super', 'einen Liter Super', [1.5, 2.2], 'Jeder Liter Super kostet gleich viel.'),
      preis('Autowäsche', 'Autowäschen', 'eine Autowäsche', 'eine Autowäsche', [5, 15], 'Jede Autowäsche kostet gleich viel.'),
      preis('Flasche Scheibenreiniger', 'Flaschen Scheibenreiniger', 'eine Flasche Scheibenreiniger', 'eine Flasche Scheibenreiniger', [2, 6]),
      dauer('Autowäsche', 'Autowäschen', 'eine Autowäsche', 'eine Autowäsche', [3, 10], 'In der Waschstraße dauert jede Autowäsche gleich lang.'),
      gewicht('Sack Streusalz', 'Säcke Streusalz', 'ein Sack Streusalz', 'einen Sack Streusalz', [5, 25]),
    ])),
    'M06-PROP-03': prozent({
      '€': {
        prozentwert: (gw, p) => `Die Tankstelle nimmt an einem Vormittag im Shop ${gw} ein. ${p} % davon stammen aus dem Verkauf von Getränken. Wie viel Euro sind das?`,
        grundwert: (pw, p) => `In der Waschstraße wurden heute ${pw} eingenommen; das sind ${p} % der Tageseinnahmen der Tankstelle. Wie viel Euro hat die Tankstelle heute insgesamt eingenommen?`,
        prozentzahl: (gw, pw) => `Die Tankstelle nimmt an einem Tag im Shop ${gw} ein. Davon stammen ${pw} aus dem Verkauf von Snacks. Wie viel Prozent der Einnahmen sind das?`,
        aussage: (gw, pw, p) => `Die Tankstelle nimmt an einem Tag im Shop ${gw} ein; ${pw} davon stammen aus dem Verkauf von Zeitungen, das sind ${p} % der Einnahmen.`,
      },
      'ℓ': {
        prozentwert: (gw, p) => `Ein Tank der Tankstelle fasst ${gw} Diesel. ${p} % davon sind schon verkauft. Wie viel Liter sind das?`,
        grundwert: (pw, p) => `In einem Tank der Tankstelle sind noch ${pw} Benzin; das sind ${p} % seiner Füllmenge. Wie viel Liter fasst der Tank?`,
        prozentzahl: (gw, pw) => `Ein Tank der Tankstelle fasst ${gw}. Es sind ${pw} eingefüllt. Wie viel Prozent des Tanks sind gefüllt?`,
        aussage: (gw, pw, p) => `Ein Tank der Tankstelle fasst ${gw}; ${pw} sind eingefüllt, das sind ${p} % der Füllmenge.`,
      },
    }),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['ℓ'],
        bereich: [1, 80, 'ℓ'],
        summe: (a, b) => `In einen Behälter werden zuerst ${a} Diesel und später noch einmal ${b} gefüllt. Wie viel ist das zusammen?`,
        differenz: (a, b) => `In einem Kanister waren ${a} Benzin. ${b} werden in einen Rasenmäher gefüllt. Wie viel ist noch im Kanister?`,
        vielfaches: (a, f) => `Ein Kanister fasst ${a}. Wie viel fassen ${f} gleiche Kanister?`,
        teilung: (a, d) => `${a} Scheibenwasser werden gleichmäßig auf ${d} Kanister verteilt. Wie viel kommt in jeden Kanister?`,
      },
      {
        einheiten: ['€', 'ct'],
        bereich: [50, 15000, 'ct'],
        summe: (a, b) => `Ein Kunde kauft im Shop der Tankstelle zuerst für ${a} und später noch einmal für ${b} ein. Wie viel zahlt er insgesamt?`,
        differenz: (a, b) => `Eine Kundin zahlt mit ${a}. Ihr Einkauf kostet ${b}. Wie viel Wechselgeld bekommt sie?`,
        vielfaches: (a, f) => `Ein Artikel im Shop kostet ${a}. Wie viel kosten ${f} gleiche Artikel?`,
        teilung: (a, d) => `${a} Trinkgeld werden gleichmäßig auf ${d} Mitarbeitende verteilt. Wie viel bekommt jede und jeder?`,
      },
    ]),
  },
};

/** Tordifferenz des fiktiven SV Zahlenheim (ganze Zahlen); Spielergebnisse nur bis 6 Tore Unterschied. */
const tordifferenz: GanzzahlKontext = {
  plus: (a, b) =>
    Math.abs(b) > 6
      ? null
      : `Vor dem letzten Spieltag hat der SV Zahlenheim eine Tordifferenz von ${vz(a)}. ${
          b > 0 ? `Das letzte Spiel gewinnt er mit ${stk(b, 'Tor', 'Toren')} Unterschied.` : b < 0 ? `Das letzte Spiel verliert er mit ${stk(-b, 'Tor', 'Toren')} Unterschied.` : 'Das letzte Spiel endet unentschieden.'
        } Wie lautet die Tordifferenz am Ende der Saison?`,
  minus: (a, b) =>
    a < b
      ? null
      : `Der SV Zahlenheim hat eine Tordifferenz von ${vz(a)}, der TSV Rechenberg eine von ${vz(b)}. Um wie viele Tore ist die Tordifferenz des SV Zahlenheim größer?`,
};

const vereinskasse = kasse({
  kasse: 'Die Mannschaftskasse',
  einnahme: (n, je) => `${n} Spielerinnen und Spieler zahlen je ${je} € in die Mannschaftskasse ein.`,
  ausgabe: (n, je) => `Für ${n} Kästen Wasser werden je ${je} € aus der Mannschaftskasse bezahlt.`,
  einzelEinnahme: (b) => `Beim Kuchenverkauf kommen ${b} € dazu.`,
  einzelAusgabe: (b) => `Für neue Bälle werden ${b} € ausgegeben.`,
  vergleich: (a, b) => `Die Kasse der Mädchenmannschaft steht bei ${eur(a)}, die der Jungenmannschaft bei ${eur(b)}. Um wie viel Euro steht die Mädchenmannschaft besser da?`,
  verteilen: (g, n) =>
    g > 0
      ? `Der Verein verteilt eine Spende von ${g} € gleichmäßig auf ${n} Jugendmannschaften. Wie viel Euro bekommt jede Mannschaft?`
      : `Die Kosten für neue Trinkflaschen stehen mit ${eur(g)} im Kassenbuch. Sie werden gleichmäßig auf ${n} Mannschaften aufgeteilt. Welcher Betrag steht für jede Mannschaft im Kassenbuch?`,
});

const vereinsheim: Szene = {
  name: 'Vereinsheim',
  einkleider: {
    'M05-INT-01': (t, rand) => {
      // Tordifferenz oder Mannschaftskasse; passt die gewählte nicht, die andere.
      const reihenfolge = rand.bool() ? [tordifferenz, vereinskasse] : [vereinskasse, tordifferenz];
      for (const k of reihenfolge) {
        const e = ganzzahl(k)(t, rand);
        if (e !== null) return e;
      }
      return null;
    },
    'M05-INT-02': ganzzahl(vereinskasse),
    'M05-INT-03': ganzzahl(vereinskasse),
    'M06-FRAC-02': bruch({
      einGanzes: 'Eine Pizza',
      jedesGanze: 'Jede Pizza',
      desGanzen: 'der Pizza',
      ganzePl: 'Pizzen',
      teilePl: 'Stücke',
      teileDatPl: 'Stücken',
      jedesTeil: 'Jedes Stück',
      geteilt: 'geschnitten',
      weg: 'gegessen',
      plus: (a, b) => `Nach dem Training essen die Spielerinnen ${a} Stück und die Spieler ${b} Stück.`,
      minus: (a, b) => `Nach dem Training liegen ${a} Stück Pizza auf dem Tisch. Die Mannschaft isst ${b} Stück davon.`,
      nennerMax: 16,
    }),
  },
};

const sporthalle: Szene = {
  name: 'Sporthalle',
  einkleider: {
    'M05-GEO-01': figur('m', {
      'rechteck-umfang': (p, l) =>
        `Ein rechteckiges Spielfeld in der Halle ist ${l(p.a)} lang und ${l(p.b)} breit. Die Randlinie wird neu aufgeklebt. Wie viele Meter Klebeband braucht man? Berechne den Umfang.`,
      'quadrat-umfang': (p, l) =>
        `Für ein Spiel wird ein quadratisches Feld mit der Seitenlänge ${l(p.a)} abgeklebt. Wie viele Meter Klebeband braucht man für den Rand? Berechne den Umfang.`,
    }, [6, 20]),
    'M06-GEO-05': figur('m', {
      'rechteck-dreieck': () =>
        'Auf dem Hallenboden wird eine Spielfläche farbig markiert. Sie besteht aus einem Rechteck und einem Dreieck; die Maße in Metern stehen in der Abbildung. Berechne den Flächeninhalt der Spielfläche.',
      'rechteck-trapez': () =>
        'Auf dem Hallenboden wird eine Spielfläche farbig markiert. Sie besteht aus einem Rechteck und einem Trapez; die Maße in Metern stehen in der Abbildung. Berechne den Flächeninhalt der Spielfläche.',
      'rechteck-parallelogramm': () =>
        'Auf dem Hallenboden wird eine Spielfläche farbig markiert. Sie besteht aus einem Rechteck und einem Parallelogramm; die Maße in Metern stehen in der Abbildung. Berechne den Flächeninhalt der Spielfläche.',
    }),
    'M05-GEO-02': figur('m', {
      'rechteck-flaeche': (p, l) =>
        `Der rechteckige Geräteraum ist ${l(p.a)} lang und ${l(p.b)} breit. Sein Boden wird mit Matten ausgelegt. Berechne den Flächeninhalt des Bodens.`,
      'quadrat-flaeche': (p, l) =>
        `Für eine Turnstunde wird eine quadratische Fläche mit der Seitenlänge ${l(p.a)} mit Matten ausgelegt. Berechne den Flächeninhalt der Fläche.`,
    }, [3, 15]),
    'M06-GEO-06': figur('dm', {
      'quader-schraegbild': (p, l) =>
        `Ein quaderförmiges Schaumstoffteil für den Bewegungsparcours wird rundherum mit Kunstleder bezogen. Seine Kantenlängen sind a = ${l(p.a)}, b = ${l(p.b)} und c = ${l(p.c)}. Wie viel Kunstleder braucht man mindestens? Berechne den Oberflächeninhalt.`,
      'wuerfel-schraegbild': (p, l) =>
        `Ein würfelförmiger Schaumstoffbaustein mit der Kantenlänge a = ${l(p.kante)} wird rundherum mit Stoff bezogen. Wie viel Stoff braucht man mindestens? Berechne den Oberflächeninhalt.`,
    }, [3, 10]),
  },
};

const freibad: Szene = {
  name: 'Freibad',
  einkleider: {
    'M05-INT-01': ganzzahl({
      plus: (a, b) =>
        b === 0 || a < -15 || Math.abs(b) > 12 || a + b < -15 || a + b > 25
          ? null
          : `${a < 0 || a + b < 0 ? 'An einem Wintertag' : 'An einem Apriltag'} zeigt das Thermometer am Freibad morgens ${grad(a)}. Bis zum Mittag ${b > 0 ? `steigt die Temperatur um ${b} °C` : `fällt die Temperatur um ${-b} °C`}. Welche Temperatur zeigt das Thermometer mittags?`,
      minus: (a, b) =>
        a < b || b < -15 || a - b > 18
          ? null
          : `Mittags zeigt das Thermometer am Freibad ${grad(a)}, in der Nacht davor waren es ${grad(b)}. Um wie viel Grad war es mittags wärmer als in der Nacht?`,
    }),
    'M05-GRO-02': umrechnen([
      { einheiten: ['hℓ', 'ℓ'], bereich: [100, 100000, 'ℓ'], satz: (a) => `In das Kinderbecken werden ${a} Wasser nachgefüllt.` },
      { einheiten: ['ℓ', 'mℓ'], bereich: [250, 2000, 'mℓ'], satz: (a) => `Eine Trinkflasche fasst ${a}.` },
      { einheiten: ['km', 'm'], bereich: [100, 10000, 'm'], satz: (a) => `Eine Schwimmerin schwimmt heute ${a}.` },
      { einheiten: ['m', 'dm', 'cm'], bereich: [100, 600, 'cm'], satz: (a) => `Das Sprungbrett ist ${a} lang.` },
      { einheiten: ['h', 'min'], bereich: [6, 14, 'h'], satz: (a) => `Das Freibad hat an einem Sommertag ${a} geöffnet.` },
      { einheiten: ['min', 's'], bereich: [60, 1800, 's'], satz: (a) => `Das Aufwärmen vor dem Schwimmkurs dauert ${a}.` },
      { einheiten: ['€', 'ct'], bereich: [100, 1000, 'ct'], satz: (a) => `Eine Eintrittskarte kostet ${a}.` },
      { einheiten: ['kg', 'g'], bereich: [500, 25000, 'g'], satz: (a) => `Ein Eimer Chlortabletten wiegt ${a}.` },
    ]),
    'M05-GEO-02': figur('m', {
      'rechteck-flaeche': (p, l) =>
        `Das rechteckige Nichtschwimmerbecken ist ${l(p.a)} lang und ${l(p.b)} breit. Für eine Abdeckplane braucht man den Flächeninhalt der Wasserfläche. Berechne den Flächeninhalt.`,
      'quadrat-flaeche': (p, l) =>
        `Das quadratische Planschbecken hat die Seitenlänge ${l(p.a)}. Für eine Abdeckplane braucht man den Flächeninhalt der Wasserfläche. Berechne den Flächeninhalt.`,
    }, [5, 20]),
    ...fuer(DREISATZ, dreisatz([
      preis('Portion Pommes', 'Portionen Pommes', 'eine Portion Pommes', 'eine Portion Pommes', [2, 4]),
      preis('Eis am Stiel', 'Eis am Stiel', 'ein Eis am Stiel', 'ein Eis am Stiel', [1, 3], 'Jedes Eis am Stiel kostet gleich viel.'),
      gewicht('Beutel Pommes', 'Beutel Pommes', 'ein Beutel Pommes', 'einen Beutel Pommes', [2, 5], 'Alle Beutel mit tiefgekühlten Pommes sind gleich schwer.'),
      inhalt('Kanister Sirup', 'Kanister Sirup', 'ein Kanister Sirup', 'einen Kanister Sirup', 'Sirup', [2, 5], 'Alle Kanister Sirup für die Limonade sind gleich voll.'),
      dauer('Portion', 'Portionen', 'eine Portion', 'eine Portion', [2, 6], 'Die Portionen Pommes werden nacheinander frittiert, jede gleich lang.'),
    ])),
  },
};

const scheune: Szene = {
  name: 'Scheune',
  einkleider: {
    'M06-GEO-01': figur('m', {
      'flaeche-rechtwinklig': () =>
        'Ein dreieckiges Stück Wiese wird mit Wildblumen eingesät. Die Grundseite und die zugehörige Höhe stehen unten. Berechne den Flächeninhalt des Wiesenstücks.',
      'flaeche-spitzwinklig': () =>
        'Ein dreieckiges Stück Wiese wird mit Wildblumen eingesät. Die Grundseite und die zugehörige Höhe stehen unten. Berechne den Flächeninhalt des Wiesenstücks.',
    }),
    'M06-GEO-02': figur('m', {
      'flaeche-a': () =>
        'Ein Kartoffelacker hat die Form eines Parallelogramms. Die Seite und die zugehörige Höhe stehen unten. Berechne den Flächeninhalt des Ackers.',
      'flaeche-b': () =>
        'Ein Kartoffelacker hat die Form eines Parallelogramms. Die Seite und die zugehörige Höhe stehen unten. Berechne den Flächeninhalt des Ackers.',
    }),
    'M06-GEO-03': figur('m', {
      'flaeche-rechtwinklig': () =>
        'Ein Gemüsefeld hat die Form eines Trapezes. Die parallelen Seiten und die Höhe stehen unten. Berechne den Flächeninhalt des Feldes.',
      'flaeche-trapez': () =>
        'Ein Gemüsefeld hat die Form eines Trapezes. Die parallelen Seiten und die Höhe stehen unten. Berechne den Flächeninhalt des Feldes.',
    }),
    'M06-GEO-04': figur('m', {
      'flaeche-raute': () =>
        'Ein Blumenbeet vor der Scheune hat die Form einer Raute. Die Längen der Diagonalen stehen unten. Berechne den Flächeninhalt des Beets.',
      'flaeche-drachenviereck': () =>
        'Ein Kräuterbeet hat die Form eines Drachenvierecks. Die Längen der Diagonalen stehen unten. Berechne den Flächeninhalt des Beets.',
    }),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['kg', 't'],
        bereich: [100, 30000, 'kg'],
        summe: (a, b) => `Auf dem Anhänger liegen zwei Ladungen Heu mit ${a} und ${b}. Wie schwer ist das Heu zusammen?`,
        differenz: (a, b) => `In der Scheune lagern ${a} Stroh. ${b} werden eingestreut. Wie viel Stroh bleibt übrig?`,
        vielfaches: (a, f) => `Eine Ladung Heu wiegt ${a}. Wie viel wiegen ${f} gleich schwere Ladungen?`,
        teilung: (a, d) => `${a} Futter werden gleichmäßig auf ${d} Anhänger verteilt. Wie viel kommt auf jeden Anhänger?`,
      },
      {
        einheiten: ['g', 'kg'],
        bereich: [10, 1500, 'g'],
        summe: (a, b) => `Für die Kaninchen werden morgens ${a} Heu und abends ${b} gebraucht. Wie viel ist das an einem Tag?`,
        differenz: (a, b) => `In einem Futtersack sind ${a} Körner. ${b} werden an die Hühner verfüttert. Wie viel ist noch im Sack?`,
        vielfaches: (a, f) => `In jeden Futternapf kommen ${a} Körner. Wie viel Futter braucht man für ${f} Näpfe?`,
        teilung: (a, d) => `${a} Körner werden gleichmäßig auf ${d} Futterschalen verteilt. Wie viel kommt in jede Schale?`,
      },
    ]),
    'M06-FRAC-01': bruch({
      einGanzes: 'Ein Sack Kraftfutter',
      jedesGanze: 'Jeder Sack',
      desGanzen: 'des Sacks',
      ganzePl: 'Säcke',
      teilePl: 'Portionen',
      teileDatPl: 'Portionen',
      jedesTeil: 'Jede Portion',
      geteilt: 'aufgeteilt',
      weg: 'verfüttert',
      plus: (a, b) => `Morgens werden ${stk(a, 'Portion', 'Portionen')} und abends ${stk(b, 'Portion', 'Portionen')} verfüttert.`,
      minus: (a, b) => `Es sind noch ${stk(a, 'Portion', 'Portionen')} da. ${stk(b, 'Portion wird', 'Portionen werden')} verfüttert.`,
      nennerMax: 20,
    }),
  },
};

const bauernhof: Szene = {
  name: 'Bauernhof',
  einkleider: {
    'M05-GEO-03': figur('m', {
      'quadrate-zaehlen': (p, l) =>
        `Auf dem Hofplan ist ein Gemüsegarten eingezeichnet. Jedes Kästchen der Abbildung steht für ein Quadrat mit der Seitenlänge ${l(p.kaestchen)}. Bestimme den Flächeninhalt des Gartens.`,
    }),
    'M06-FRAC-01': bruch({
      einGanzes: 'Ein Acker',
      jedesGanze: 'Jeder Acker',
      desGanzen: 'des Ackers',
      ganzePl: 'Äcker',
      teilePl: 'Streifen',
      teileDatPl: 'Streifen',
      jedesTeil: 'Jeder Streifen',
      geteilt: 'eingeteilt',
      weg: 'mit Mais bepflanzt',
      plus: (a, b) => `${a} Streifen sind mit Mais und ${b} Streifen mit Weizen bepflanzt.`,
      minus: (a, b) => `${a} Streifen sind reif. ${b} Streifen davon sind schon geerntet.`,
      nennerMax: 20,
    }),
    'M05-GEO-01': figur('m', {
      'rechteck-umfang': (p, l) =>
        `Eine rechteckige Pferdekoppel ist ${l(p.a)} lang und ${l(p.b)} breit. Sie bekommt einen neuen Zaun. Wie viele Meter Zaun braucht man ringsum? Berechne den Umfang.`,
      'quadrat-umfang': (p, l) =>
        `Ein quadratischer Hühnerauslauf hat die Seitenlänge ${l(p.a)}. Er bekommt einen neuen Zaun. Wie viele Meter Zaun braucht man ringsum? Berechne den Umfang.`,
    }, [6, 20]),
    'M05-GRO-04': massstab({
      aufPlan: 'Auf dem Hofplan',
      imPlan: 'im Hofplan',
      objekte: [
        { ein: 'ein Melkschemel', der: 'der Melkschemel', pronomen: 'Er', min: 20, max: 60 },
        { ein: 'eine Hundehütte', der: 'die Hundehütte', pronomen: 'Sie', min: 60, max: 150 },
        { ein: 'ein Futtertrog', der: 'der Futtertrog', pronomen: 'Er', min: 100, max: 300 },
        { ein: 'ein Hoftor', der: 'das Hoftor', pronomen: 'Es', min: 200, max: 600 },
        { ein: 'ein Traktor', der: 'der Traktor', pronomen: 'Er', min: 300, max: 600 },
        { ein: 'eine Stallwand', der: 'die Stallwand', pronomen: 'Sie', min: 500, max: 3000 },
      ],
    }),
  },
};

const laden: Szene = {
  name: 'Laden',
  einkleider: {
    'M05-INT-03': ganzzahl(kasse({
      kasse: 'Das Kassenbuch des Ladens',
      einnahme: (n, je) => `Dann werden ${n} Einnahmen von je ${je} € eingetragen.`,
      ausgabe: (n, je) => `Dann werden ${n} Rechnungen über je ${je} € bezahlt und eingetragen.`,
      einzelEinnahme: (b) => `Dann wird eine Einnahme von ${b} € eingetragen.`,
      einzelAusgabe: (b) => `Dann wird eine Ausgabe von ${b} € eingetragen.`,
      vergleich: () => '',
      verteilen: () => null,
    })),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['€', 'ct'],
        bereich: [10, 10000, 'ct'],
        summe: (a, b) => `Ein Kunde kauft Lebensmittel für ${a} und Putzmittel für ${b}. Wie viel muss er zahlen?`,
        differenz: (a, b) => `Eine Kundin zahlt mit ${a}. Ihr Einkauf kostet ${b}. Wie viel Wechselgeld bekommt sie?`,
        vielfaches: (a, f) => `Eine Packung kostet ${a}. Wie viel kosten ${f} gleiche Packungen?`,
        teilung: (a, d) => `${a} Wechselgeld werden gleichmäßig auf ${d} Kassenfächer verteilt. Wie viel kommt in jedes Fach?`,
      },
      {
        einheiten: ['g', 'kg'],
        bereich: [50, 5000, 'g'],
        summe: (a, b) => `An der Theke werden ${a} Käse und ${b} Wurst abgewogen. Wie viel wiegt beides zusammen?`,
        differenz: (a, b) => `Ein Laib Käse wiegt ${a}. ${b} werden abgeschnitten. Wie viel wiegt der Rest?`,
        vielfaches: (a, f) => `Eine Packung Käse wiegt ${a}. Wie viel wiegen ${f} gleiche Packungen?`,
        teilung: (a, d) => `${a} Bonbons werden gleichmäßig auf ${d} Tüten verteilt. Wie viel wiegt der Inhalt jeder Tüte?`,
      },
    ]),
    ...fuer(DREISATZ, dreisatz([
      gewicht('Kiste Äpfel', 'Kisten Äpfel', 'eine Kiste Äpfel', 'eine Kiste Äpfel', [3, 12]),
      preis('Glas Marmelade', 'Gläser Marmelade', 'ein Glas Marmelade', 'ein Glas Marmelade', [2, 5]),
      inhalt('Kiste Apfelsaft', 'Kisten Apfelsaft', 'eine Kiste Apfelsaft', 'eine Kiste Apfelsaft', 'Saft', [4, 9], 'In jeder Kiste Apfelsaft ist gleich viel Saft.'),
      {
        einheit: 'min',
        ding: 'Kiste',
        mehrzahl: 'Kisten',
        eins: 'eine Kiste',
        gleich: 'Jede Kiste wird gleich schnell ausgepackt und eingeräumt.',
        satz: (a, w) => `Das Einräumen von ${a} dauert ${w}.`,
        frage: (a) => `Wie lange dauert das Einräumen von ${a}?`,
        frageEins: 'Wie lange dauert das Einräumen einer Kiste?',
        jeStueck: [1, 6],
      },
    ])),
  },
};

// Der Laden vergleicht keine zwei Kassen; INT-03 nutzt nur startPlus und startMinus.

const marktObst: Szene = {
  name: 'Obststand',
  einkleider: {
    'M05-GRO-03': rechnen([
      {
        einheiten: ['g', 'kg'],
        bereich: [100, 10000, 'g'],
        summe: (a, b) => `Am Obststand werden ${a} Kirschen und ${b} Erdbeeren abgewogen. Wie viel ist das zusammen?`,
        differenz: (a, b) => `In einer Kiste sind ${a} Äpfel. ${b} werden verkauft. Wie viel ist noch in der Kiste?`,
        vielfaches: (a, f) => `Eine Kiste Himbeeren wiegt ${a}. Wie viel wiegen ${f} gleich schwere Kisten?`,
        teilung: (a, d) => `${a} Pflaumen werden gleichmäßig auf ${d} Tüten verteilt. Wie viel kommt in jede Tüte?`,
      },
      {
        einheiten: ['€', 'ct'],
        bereich: [50, 3000, 'ct'],
        summe: (a, b) => `Ein Kunde kauft Obst für ${a} und Gemüse für ${b}. Wie viel muss er zahlen?`,
        differenz: (a, b) => `Eine Kundin zahlt mit ${a}. Ihr Obst kostet ${b}. Wie viel Wechselgeld bekommt sie?`,
        vielfaches: (a, f) => `Eine Obstkiste kostet ${a}. Wie viel kosten ${f} gleiche Obstkisten?`,
      },
    ]),
    'M06-PROP-02': dreisatz([
      preis('Kilogramm Äpfel', 'Kilogramm Äpfel', 'ein Kilogramm Äpfel', 'ein Kilogramm Äpfel', [1.5, 4], 'Jedes Kilogramm Äpfel kostet gleich viel.'),
      preis('Schale Erdbeeren', 'Schalen Erdbeeren', 'eine Schale Erdbeeren', 'eine Schale Erdbeeren', [2, 5]),
      preis('Melone', 'Melonen', 'eine Melone', 'eine Melone', [2, 5]),
      gewicht('Kiste Orangen', 'Kisten Orangen', 'eine Kiste Orangen', 'eine Kiste Orangen', [3, 12]),
    ]),
  },
};

const marktKaese: Szene = {
  name: 'Käsestand',
  einkleider: fuer(BRUCH, bruch({
    einGanzes: 'Ein Käselaib',
    jedesGanze: 'Jeder Käselaib',
    desGanzen: 'des Käselaibs',
    ganzePl: 'Käselaibe',
    teilePl: 'Stücke',
    teileDatPl: 'Stücken',
    jedesTeil: 'Jedes Stück',
    geteilt: 'geschnitten',
    weg: 'verkauft',
    plus: (a, b) => `In der Theke liegen ${a} Stück Bergkäse und ${b} Stück Emmentaler.`,
    minus: (a, b) => `Vom Bergkäse liegen noch ${a} Stück in der Theke. ${b} Stück werden verkauft.`,
    nennerMax: 20,
  })),
};

/** Blumenstand: Standkasse mit Einnahmen und Ausgaben (ganze Zahlen). */
const marktBlumen: Szene = {
  name: 'Blumenstand',
  einkleider: fuer(['M05-INT-02', 'M05-INT-03'], ganzzahl(kasse({
    kasse: 'Die Kasse am Blumenstand',
    einnahme: (n, je) => `${n} Kundinnen und Kunden kaufen je einen Strauß für ${je} €.`,
    ausgabe: (n, je) => `Für ${n} Bund Rosen werden der Gärtnerei je ${je} € aus der Kasse am Blumenstand bezahlt.`,
    einzelEinnahme: (b) => `Für einen großen Strauß kommen ${b} € dazu.`,
    einzelAusgabe: (b) => `Für Schleifenband werden ${b} € ausgegeben.`,
    vergleich: (a, b) => `Am Vormittag stand die Kasse am Blumenstand bei ${eur(a)}, am Mittag bei ${eur(b)}. Um wie viel Euro war der Stand am Vormittag höher?`,
    verteilen: (g, n) =>
      g > 0
        ? null
        : `Die Standmiete steht mit ${eur(g)} im Kassenbuch des Blumenstands. Sie wird gleichmäßig auf ${n} Markttage verteilt. Welcher Betrag steht für jeden Markttag im Kassenbuch?`,
  }))),
};

const marktHonig: Szene = {
  name: 'Honigstand',
  einkleider: {
    'M05-GRO-02': umrechnen([
      { einheiten: ['g', 'kg'], bereich: [100, 3000, 'g'], satz: (a) => `Ein großes Glas Honig wiegt ${a}.` },
      { einheiten: ['ℓ', 'mℓ'], bereich: [1000, 30000, 'mℓ'], satz: (a) => `Ein Eimer Honig enthält ${a}.` },
      { einheiten: ['€', 'ct'], bereich: [100, 2000, 'ct'], satz: (a) => `Ein Glas Honig kostet ${a}.` },
      { einheiten: ['s', 'min', 'h'], bereich: [60, 7200, 's'], satz: (a) => `Das Abfüllen eines Eimers Honig dauert ${a}.` },
      { einheiten: ['d', 'h'], bereich: [1, 14, 'd'], satz: (a) => `Frisch geschleuderter Honig ruht vor dem Abfüllen ${a}.` },
      { einheiten: ['cm', 'mm'], bereich: [50, 500, 'mm'], satz: (a) => `Eine Bienenwachskerze ist ${a} lang.` },
    ]),
    'M05-GRO-05': dreisatz([
      preis('Glas Honig', 'Gläser Honig', 'ein Glas Honig', 'ein Glas Honig', [4, 9]),
      preis('Bienenwachskerze', 'Bienenwachskerzen', 'eine Bienenwachskerze', 'eine Bienenwachskerze', [2, 9]),
      gewicht('Eimer Honig', 'Eimer Honig', 'ein Eimer Honig', 'einen Eimer Honig', [2, 9]),
      {
        einheit: 'min',
        ding: 'Glas',
        mehrzahl: 'Gläser',
        eins: 'ein Glas',
        gleich: 'Jedes Glas wird gleich schnell abgefüllt.',
        satz: (a, w) => `Das Abfüllen von ${a} dauert ${w}.`,
        frage: (a) => `Wie lange dauert das Abfüllen von ${a}?`,
        frageEins: 'Wie lange dauert das Abfüllen eines Glases?',
        jeStueck: [1, 3],
      },
    ]),
  },
};

const marktGewuerze: Szene = {
  name: 'Gewürzstand',
  einkleider: {
    'M06-PROP-02': dreisatz([
      preis('Tütchen Zimt', 'Tütchen Zimt', 'ein Tütchen Zimt', 'ein Tütchen Zimt', [1, 4]),
      preis('Packung Tee', 'Packungen Tee', 'eine Packung Tee', 'eine Packung Tee', [3, 9]),
      gewicht('Sack Reis', 'Säcke Reis', 'ein Sack Reis', 'einen Sack Reis', [1, 10]),
    ]),
    'M06-PROP-03': prozent({
      '€': {
        prozentwert: (gw, p) => `Der Gewürzstand nimmt am Samstag ${gw} ein. ${p} % davon stammen aus dem Verkauf von Tee. Wie viel Euro sind das?`,
        grundwert: (pw, p) => `Am Samstag verkauft der Gewürzstand Tee für ${pw}; das sind ${p} % der Tageseinnahmen. Wie viel Euro nimmt der Stand an diesem Tag insgesamt ein?`,
        prozentzahl: (gw, pw) => `Der Gewürzstand nimmt an einem Markttag ${gw} ein, davon ${pw} mit Pfeffer. Wie viel Prozent der Einnahmen sind das?`,
        aussage: (gw, pw, p) => `Der Gewürzstand nimmt an einem Markttag ${gw} ein; ${pw} davon stammen aus dem Teeverkauf, das sind ${p} % der Einnahmen.`,
      },
    }),
  },
};

const marktStoffe: Szene = {
  name: 'Stoffstand',
  einkleider: {
    'M05-GEO-01': figur('dm', {
      'rechteck-umfang': (p, l) =>
        `Eine rechteckige Tischdecke ist ${l(p.a)} lang und ${l(p.b)} breit. Ringsum wird eine Borte angenäht. Wie lang muss die Borte sein? Berechne den Umfang.`,
      'quadrat-umfang': (p, l) =>
        `Eine quadratische Picknickdecke hat die Seitenlänge ${l(p.a)}. Ringsum wird eine Borte angenäht. Wie lang muss die Borte sein? Berechne den Umfang.`,
    }, [5, 20]),
    'M05-GEO-02': figur('cm', {
      'rechteck-flaeche': (p, l) =>
        `Für eine Patchworkdecke wird ein rechteckiges Stoffstück zugeschnitten, ${l(p.a)} lang und ${l(p.b)} breit. Berechne den Flächeninhalt des Stoffstücks.`,
      'quadrat-flaeche': (p, l) =>
        `Ein quadratischer Topflappen hat die Seitenlänge ${l(p.a)}. Berechne den Flächeninhalt des Topflappens.`,
    }, [5, 20]),
  },
};

// ---------------------------------------------------------------------------
// NS-2: Szenen der neuen Gebäude (GZ) und der Aufgabenschritte der Spezialmissionen
// ---------------------------------------------------------------------------

/** Ein Satz vor kontextfreien Aufgaben, gleich für alle Varianten. */
export const satz = (...saetze: string[]): Einkleider => rahmen({ '*': saetze });

/** Wassertiefen am Weiher in Dezimetern: 0 dm ist die Wasseroberfläche, negative Werte liegen darunter (höchstens 6 m tief). */
const TIEFE_MAX = 60;
const wassertiefe: GanzzahlKontext = {
  plus: (a, b) => {
    if (b === 0 || a > 0 || a < -TIEFE_MAX || a + b > 0 || a + b < -TIEFE_MAX) return null;
    return `Frau Rute misst die Tiefe im Weiher; 0 dm ist die Wasseroberfläche. Ihr Senkblei hängt bei ${vz(a)} dm. Sie ${b > 0 ? `zieht es um ${b} dm hoch` : `lässt es um ${-b} dm tiefer sinken`}. In welcher Tiefe hängt das Senkblei jetzt? Gib die Tiefe in dm mit Vorzeichen an.`;
  },
  minus: (a, b) => {
    if (a < b || a > 0 || b < -TIEFE_MAX) return null;
    return `Frau Rute misst die Tiefe im Weiher; 0 dm ist die Wasseroberfläche. Am Steg liegt der Grund bei ${vz(a)} dm, in der Mitte bei ${vz(b)} dm. Um wie viele Dezimeter liegt der Grund am Steg höher als in der Mitte?`;
  },
  mal: (anzahl, je) =>
    je >= 0 || anzahl * -je > TIEFE_MAX
      ? null
      : `Frau Rute lässt ihr Senkblei von der Wasseroberfläche (0 dm) aus ${anzahl}-mal um je ${-je} dm tiefer sinken. Wo hängt es danach? Gib die Tiefe in dm mit Vorzeichen an.`,
  geteilt: (gesamt, anzahl) =>
    gesamt >= 0 || gesamt < -TIEFE_MAX
      ? null
      : `Der tiefste Punkt im Weiher liegt bei ${vz(gesamt)} dm. Frau Rute lässt ihr Senkblei in ${anzahl} gleich großen Schritten dorthin sinken. Um wie viele Dezimeter ändert sich die Tiefe bei jedem Schritt? Gib die Änderung mit Vorzeichen an.`,
};

/** Temperaturen im Eiskeller und draußen. */
const kellertemperatur: GanzzahlKontext = {
  plus: (a, b) =>
    b === 0 || a < -20 || a > 8 || Math.abs(b) > 15 || a + b < -20 || a + b > 8
      ? null
      : `Im Eiskeller zeigt das Thermometer ${grad(a)}. ${b > 0 ? `Die Tür bleibt offen, und die Temperatur steigt um ${b} °C` : `Dann werden neue Eisblöcke hineingebracht, und die Temperatur fällt um ${-b} °C`}. Welche Temperatur zeigt das Thermometer danach?`,
  minus: (a, b) =>
    a < b || a > 30 || b < -20 || b > 8
      ? null
      : `Draußen vor dem Eiskeller sind es ${grad(a)}, drinnen ${grad(b)}. Um wie viel Grad ist es draußen wärmer als drinnen?`,
  mal: (anzahl, je) =>
    je >= 0 || anzahl * -je > 20
      ? null
      : `Im Winter wird der Eiskeller mit Eisblöcken gefüllt. Die Temperatur darin sinkt ${anzahl} Tage lang um je ${-je} °C. Um wie viel Grad ändert sich die Temperatur insgesamt? Gib die Änderung mit Vorzeichen an.`,
  geteilt: (gesamt, anzahl) =>
    gesamt === 0 || Math.abs(gesamt) > 12
      ? null
      : `In ${anzahl} Stunden hat sich die Temperatur im Eiskeller um ${vz(gesamt)} °C verändert, jede Stunde gleich viel. Um wie viel Grad hat sie sich in einer Stunde verändert? Gib die Änderung mit Vorzeichen an.`,
};

/** Kreidevorrat im Materialraum der Schule (Spezialmission „Inventurchaos“): Zugänge plus, Abgänge minus. */
const kreideInventur: GanzzahlKontext = {
  plus: (a, b) =>
    b === 0 || a < 2 || a + b < 0
      ? null
      : `Laut Inventurliste stehen ${a} Kartons Kreide im Materialraum. Dann wird eingetragen: ${b > 0 ? `Rückgabe + ${b}` : `Ausleihe ${vz(b)}`}. Wie viele Kartons stehen danach auf der Liste?`,
  minus: (a, b) =>
    a < 2 || a < b || b < 0
      ? null
      : `Im Regal stehen ${a} Kartons Kreide, laut Liste sollten es ${b} sein. Wie viele Kartons stehen mehr im Regal als auf der Liste?`,
  mal: (anzahl, je) =>
    je > 0
      ? `Im Materialraum stehen ${anzahl} Kartons Kreide. In jedem Karton liegen ${stk(je, 'Schachtel', 'Schachteln')}. Wie viele Schachteln sind das?`
      : `${anzahl} Klassen holen sich je ${stk(-je, 'Schachtel', 'Schachteln')} Kreide aus dem Materialraum. Um wie viele Schachteln ändert sich der Vorrat? Gib die Änderung mit Vorzeichen an.`,
  geteilt: (gesamt, anzahl) =>
    gesamt > 0
      ? `${gesamt} Schachteln Kreide werden gleichmäßig auf ${anzahl} Klassenzimmer verteilt. Wie viele Schachteln bekommt jedes Klassenzimmer?`
      : `In ${anzahl} Wochen hat sich der Kreidevorrat um ${vz(gesamt)} Schachteln verändert, jede Woche gleich viel. Um wie viele Schachteln hat er sich in einer Woche verändert? Gib die Änderung mit Vorzeichen an.`,
  startPlus: (start, anzahl, je) =>
    start < 2 || start + anzahl * je < 0
      ? null
      : `Laut Liste stehen ${start} Kartons Kreide im Materialraum. ${je > 0 ? `${anzahl} Klassen geben je ${stk(je, 'Karton', 'Kartons')} zurück.` : `${anzahl} Klassen leihen sich je ${stk(-je, 'Karton', 'Kartons')} aus.`} Wie viele Kartons stehen danach auf der Liste?`,
  startMinus: (start, anzahl, je) =>
    start < 2 || start - anzahl * je < 0
      ? null
      : `Laut Liste stehen ${start} Kartons Kreide im Materialraum. ${anzahl} Klassen leihen sich je ${stk(je, 'Karton', 'Kartons')} aus. Wie viele Kartons stehen danach auf der Liste?`,
};

/** Fahrgäste im Bus (Punkt vor Strich): Einsteigen plus, Aussteigen minus. */
const fahrgaeste: GanzzahlKontext = {
  startPlus: (start, anzahl, je) =>
    start < 2 || start > 80 || start + anzahl * je < 0 || start + anzahl * je > 80
      ? null
      : `Im Bus der Linie 2 sitzen ${start} Fahrgäste. An den nächsten ${anzahl} Haltestellen ${je > 0 ? `${je === 1 ? 'steigt jeweils 1 Fahrgast' : `steigen jeweils ${je} Fahrgäste`} ein` : `${je === -1 ? 'steigt jeweils 1 Fahrgast' : `steigen jeweils ${-je} Fahrgäste`} aus`}; niemand steigt ${je > 0 ? 'aus' : 'ein'}. Wie viele Fahrgäste sitzen danach im Bus?`,
  startMinus: (start, anzahl, je) =>
    start < 2 || start > 80 || start - anzahl * je < 0
      ? null
      : `Im Bus der Linie 2 sitzen ${start} Fahrgäste. An den nächsten ${anzahl} Haltestellen ${je === 1 ? 'steigt jeweils 1 Fahrgast' : `steigen jeweils ${je} Fahrgäste`} aus; niemand steigt ein. Wie viele Fahrgäste sitzen danach im Bus?`,
};

/** Pfandkasse im Getränkemarkt. */
const pfandkasse = kasse({
  kasse: 'Die Pfandkasse im Getränkemarkt',
  einnahme: (n, je) => `${n} Kundinnen und Kunden kaufen je eine Kiste und zahlen je ${je} € Pfand.`,
  ausgabe: (n, je) => `${n} Kundinnen und Kunden geben leere Kisten zurück und bekommen je ${je} € Pfand ausgezahlt.`,
  einzelEinnahme: (b) => `Für neue Kisten kommen ${b} € Pfand dazu.`,
  einzelAusgabe: (b) => `Für zurückgegebene Flaschen werden ${b} € Pfand ausgezahlt.`,
  vergleich: (a, b) => `Am Montag stand die Pfandkasse bei ${eur(a)}, am Dienstag bei ${eur(b)}. Um wie viel Euro war der Stand am Montag höher?`,
  verteilen: () => null,
});

/** Brüche im Stall: Heuballen. */
const heuballen = {
  einGanzes: 'Ein Heuballen',
  jedesGanze: 'Jeder Heuballen',
  desGanzen: 'des Heuballens',
  ganzePl: 'Heuballen',
  teilePl: 'Portionen',
  teileDatPl: 'Portionen',
  jedesTeil: 'Jede Portion',
  geteilt: 'aufgeteilt',
  weg: 'verfüttert',
  plus: (a: number, b: number) => `Die Pferde bekommen ${stk(a, 'Portion', 'Portionen')}, die Kühe ${stk(b, 'Portion', 'Portionen')}.`,
  minus: (a: number, b: number) => `Es sind noch ${stk(a, 'Portion', 'Portionen')} da. Die Pferde fressen ${stk(b, 'Portion', 'Portionen')}.`,
  nennerMax: 16,
};

/** Brüche in der Gärtnerei: ein Beet in Reihen. */
const beet = {
  einGanzes: 'Ein Beet',
  jedesGanze: 'Jedes Beet',
  desGanzen: 'des Beets',
  ganzePl: 'Beete',
  teilePl: 'Reihen',
  teileDatPl: 'Reihen',
  jedesTeil: 'Jede Reihe',
  geteilt: 'eingeteilt',
  weg: 'bepflanzt',
  plus: (a: number, b: number) => `Frau Blüte bepflanzt ${stk(a, 'Reihe', 'Reihen')} mit Tulpen und ${stk(b, 'Reihe', 'Reihen')} mit Narzissen.`,
  minus: (a: number, b: number) => `Auf den Beeten stehen noch ${stk(a, 'Reihe', 'Reihen')} Salat. ${stk(b, 'Reihe wird', 'Reihen werden')} davon geerntet.`,
  nennerMax: 20,
};

/** Pizza für das Stadtfest (Spezialmission „Pizzastreit“). */
const stadtfestPizza = {
  einGanzes: 'Eine Pizza für das Stadtfest',
  jedesGanze: 'Jede Pizza',
  desGanzen: 'der Pizza',
  ganzePl: 'Pizzen',
  teilePl: 'Stücke',
  teileDatPl: 'Stücken',
  jedesTeil: 'Jedes Stück',
  geteilt: 'geschnitten',
  weg: 'verteilt',
  plus: (a: number, b: number) => `Der Sportverein bekommt ${a} Stück, die Wasserwacht ${b} Stück.`,
  minus: (a: number, b: number) => `Vom Stadtfest sind noch ${a} Stück übrig. ${b} Stück davon gehen an die Helferinnen und Helfer.`,
  nennerMax: 16,
};

const alteWerkstatt: Szene = {
  name: 'Alte Werkstatt',
  einkleider: {
    'M06-KON-01': satz(
      'Frau Zahnrad entschlüsselt einen alten Bauplan aus der Werkstatt.',
      'Auf einem vergilbten Bauplan in der Alten Werkstatt sind Zirkelspuren zu sehen.',
    ),
    'M06-SYM-01': satz(
      'Auf einem alten Bauplan ist nur eine Hälfte des Werkstücks gezeichnet; die andere entsteht durch Spiegeln.',
      'Frau Zahnrad überträgt Bohrlöcher von einem alten Bauplan auf die andere Seite des Werkstücks.',
    ),
    'M06-GEO-01': figur('cm', {
      'flaeche-rechtwinklig': () =>
        'Herr Rost will aus einem dreieckigen Blechschild einen Spoiler für seine Seifenkiste bauen. Die Grundseite und die zugehörige Höhe des Schilds stehen unten. Berechne, wie viel Blech das Schild hat (Flächeninhalt).',
      'flaeche-spitzwinklig': () =>
        'Herr Rost will aus einem dreieckigen Blechschild einen Spoiler für seine Seifenkiste bauen. Die Grundseite und die zugehörige Höhe des Schilds stehen unten. Berechne, wie viel Blech das Schild hat (Flächeninhalt).',
    }),
  },
};

const eiskeller: Szene = {
  name: 'Eiskeller',
  einkleider: fuer(['M05-INT-01', 'M05-INT-02'], ganzzahl(kellertemperatur)),
};

const labor: Szene = {
  name: 'Labor (Labortafel)',
  einkleider: {
    'M06-ALG-02': satz('An der Labortafel stehen Terme aus einem Versuch.', 'Herr Formel räumt die Labortafel auf und vereinfacht dabei die Terme.'),
    'M06-ALG-03': satz('An der Labortafel steht eine Gleichung aus einem Versuch.', 'Herr Formel hat eine Gleichung an die Labortafel geschrieben.'),
  },
};

const laboreingang: Szene = {
  name: 'Laboreingang (Zahlenschloss)',
  einkleider: fuer(['M06-ALG-01', 'M06-ALG-02'], satz('Auf dem verrosteten Zahlenschloss am Laboreingang ist eingraviert:')),
};

const laborPasswort: Szene = {
  name: 'Labor (Passwort)',
  einkleider: { 'M06-ALG-03': satz('Frau Pipette hält dir die nächste Passwortgleichung hin.') },
};

const pfarrhaus: Szene = {
  name: 'Pfarrhaus',
  einkleider: {
    'M05-DAT-01': kontextwahl({
      brezen: 'Frau Kalender plant den Brezenstand beim Pfarrfest. Dafür hat ihr die Bäckerei ihre Verkaufszahlen der letzten Woche gegeben.',
    }),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['€'],
        bereich: [1, 60, '€'],
        summe: (a, b) => `Beim Pfarrfest gibt eine Familie am Kuchenstand ${a} und am Getränkestand ${b} aus. Wie viel zahlt sie zusammen?`,
        differenz: (a, b) => `Eine Familie hat ${a} dabei und kauft am Kuchenstand für ${b} ein. Wie viel Geld bleibt übrig?`,
        vielfaches: (a, f) => `Ein Los mit Getränkegutschein kostet beim Pfarrfest ${a}. Wie viel kosten ${f} Lose?`,
      },
      {
        einheiten: ['€'],
        bereich: [5, 1000, '€'],
        summe: (a, b) => `Beim Pfarrfest bringt der Kuchenverkauf ${a} und der Brezenstand ${b}. Wie viel ist das zusammen?`,
        differenz: (a, b) => `Für das Pfarrfest sind ${a} eingeplant. ${b} sind schon für Becher und Servietten ausgegeben. Wie viel ist noch übrig?`,
        vielfaches: (a, f) => `Eine Biertischgarnitur für das Pfarrfest kostet ${a} Miete. Wie viel kosten ${f} Garnituren?`,
        teilung: (a, d) => `Der Erlös aus dem Losverkauf von ${a} wird gleichmäßig auf ${d} Hilfsprojekte verteilt. Wie viel bekommt jedes Projekt?`,
      },
      {
        einheiten: ['min', 'h'],
        bereich: [5, 300, 'min'],
        summe: (a, b) => `Der Aufbau für das Pfarrfest dauert ${a}, der Abbau ${b}. Wie lange dauert beides zusammen?`,
        differenz: (a, b) => `Die Tombola dauert ${a}. ${b} sind schon vorbei. Wie lange dauert es noch?`,
        vielfaches: (a, f) => `Jede Führung durch den Pfarrgarten dauert ${a}. Wie lange dauern ${f} Führungen zusammen?`,
        teilung: (a, d) => `Das Programm auf der Bühne dauert ${a} und hat ${d} gleich lange Teile. Wie lange dauert ein Teil?`,
      },
    ]),
    'M05-GEO-02': figur('m', {
      'rechteck-flaeche': (p, l) =>
        `Der rechteckige Gemeindesaal ist ${l(p.a)} lang und ${l(p.b)} breit. Er bekommt einen neuen Holzboden. Berechne den Flächeninhalt des Bodens.`,
      'quadrat-flaeche': (p, l) =>
        `Die quadratische Bühne im Gemeindesaal hat die Seitenlänge ${l(p.a)}. Sie bekommt einen neuen Teppich. Berechne den Flächeninhalt der Bühne.`,
    }, [3, 20]),
    'M05-GRO-02': umrechnen([
      { einheiten: ['s', 'min', 'h'], bereich: [10, 180, 'min'], satz: (a) => `Laut Pfarrbrief dauert der Seniorennachmittag ${a}.` },
      { einheiten: ['d', 'h'], bereich: [1, 14, 'd'], satz: (a) => `Die Gemeindefahrt aus dem Pfarrbrief dauert ${a}.` },
      { einheiten: ['kg', 'g'], bereich: [500, 20000, 'g'], satz: (a) => `Ein Stapel Pfarrbriefe wiegt ${a}.` },
      { einheiten: ['€', 'ct'], bereich: [50, 5000, 'ct'], satz: (a) => `Eine Familie spendet laut Pfarrbrief ${a} für die Orgel.` },
      { einheiten: ['m', 'dm', 'cm'], bereich: [200, 2000, 'cm'], satz: (a) => `Der Gemeindesaal ist ${a} breit.` },
    ]),
  },
};

const post: Szene = {
  name: 'Post',
  einkleider: {
    'M05-GRO-01': einheitWaehlen({
      dinge: {
        g: ['Ein Brief wiegt etwa 20 …', 'Eine Postkarte wiegt etwa 5 …'],
        kg: ['Ein Paket mit Büchern wiegt etwa 4 …'],
        t: ['Ein voll beladener Postlaster wiegt etwa 7 …'],
        mm: ['Ein Brief ist etwa 3 … dick.'],
        cm: ['Ein Briefumschlag ist etwa 22 … lang.'],
        m: ['Der Schalterraum ist etwa 8 … lang.'],
        km: ['Die Zustelltour ist etwa 25 … lang.'],
        s: ['Das Abstempeln eines Briefs dauert etwa 2 …'],
        min: ['Die Mittagspause am Schalter dauert etwa 45 …'],
        h: ['Die Post hat samstags etwa 3 … geöffnet.'],
        d: ['Ein Paket ins Ausland ist etwa 5 … unterwegs.'],
        ct: ['Eine Postkarte kostet etwa 95 … Porto.'],
        '€': ['Ein großes Paket kostet etwa 17 … Porto.'],
      },
      angabe: (a) => `Auf einem Paketschein steht die Angabe ${a}.`,
    }),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['g'],
        bereich: [1, 1000, 'g'],
        summe: (a, b) => `Frau Marke wiegt zwei Briefe: Einer wiegt ${a}, der andere ${b}. Wie viel wiegen beide zusammen?`,
        differenz: (a, b) => `Eine Sendung wiegt mit Verpackung ${a}. Die Verpackung allein wiegt ${b}. Wie viel wiegt der Inhalt?`,
        vielfaches: (a, f) => `Ein Brief wiegt ${a}. Wie viel wiegen ${f} gleiche Briefe?`,
        teilung: (a, d) => `${d} gleiche Briefe wiegen zusammen ${a}. Wie viel wiegt ein Brief?`,
      },
      {
        einheiten: ['kg'],
        bereich: [1, 100, 'kg'],
        summe: (a, b) => `Frau Marke legt zwei Pakete auf die Waage: Eines wiegt ${a}, das andere ${b}. Wie viel wiegen beide zusammen?`,
        differenz: (a, b) => `Ein Paket darf höchstens ${a} wiegen. Es wiegt schon ${b}. Wie viel darf noch hinein?`,
        vielfaches: (a, f) => `Ein Päckchen wiegt ${a}. Wie viel wiegen ${f} gleiche Päckchen?`,
        teilung: (a, d) => `Ein Postsack mit ${d} gleich schweren Paketen wiegt ${a}. Wie viel wiegt ein Paket?`,
      },
      {
        einheiten: ['€'],
        bereich: [1, 100, '€'],
        summe: (a, b) => `Eine Kundin verschickt zwei Pakete. Das Porto beträgt ${a} und ${b}. Wie viel zahlt sie zusammen?`,
        differenz: (a, b) => `Ein Kunde zahlt mit ${a}. Das Porto kostet ${b}. Wie viel Wechselgeld bekommt er?`,
        vielfaches: (a, f) => `Ein Päckchen kostet ${a} Porto. Wie viel kosten ${f} gleiche Päckchen?`,
        teilung: (a, d) => `${d} gleiche Pakete kosten zusammen ${a} Porto. Wie viel kostet ein Paket?`,
      },
    ]),
    'M05-GRO-02': umrechnen([
      { einheiten: ['km', 'm'], bereich: [1, 40, 'km'], satz: (a) => `Die Zustelltour von Herrn Bote ist ${a} lang.` },
      { einheiten: ['s', 'min', 'h'], bereich: [5, 480, 'min'], satz: (a) => `Die Zustelltour dauert ${a}.` },
      { einheiten: ['kg', 'g'], bereich: [100, 31500, 'g'], satz: (a) => `Ein Paket wiegt ${a}.` },
      { einheiten: ['€', 'ct'], bereich: [50, 5000, 'ct'], satz: (a) => `Das Porto für ein Paket beträgt ${a}.` },
    ]),
    ...fuer(DREISATZ, dreisatz([
      arbeitszeit('Brief', 'Briefe', 'einen Brief', [0.5, 2], 'Herr Bote braucht für jeden Brief gleich lange.'),
      preis('Briefmarke', 'Briefmarken', 'eine Briefmarke', 'eine Briefmarke', [0.5, 3]),
      gewicht('Paket', 'Pakete', 'ein Paket', 'ein Paket', [1, 20]),
    ])),
  },
};

const druckerei: Szene = {
  name: 'Druckerei',
  einkleider: {
    'M05-GRO-04': massstab({
      aufPlan: 'Auf dem Lageplan des Marktplatzes, den die Druckerei gerade druckt,',
      imPlan: 'im Lageplan',
      objekte: [
        { ein: 'ein Brunnen', der: 'der Brunnen', pronomen: 'Er', min: 200, max: 800 },
        { ein: 'ein Busstopp', der: 'der Busstopp', pronomen: 'Er', min: 300, max: 1500 },
        { ein: 'ein Haus', der: 'das Haus', pronomen: 'Es', min: 600, max: 3000 },
        { ein: 'der Marktplatz', der: 'der Marktplatz', pronomen: 'Er', min: 2000, max: 10000 },
        { ein: 'eine Straße', der: 'die Straße', pronomen: 'Sie', min: 5000, max: 100000 },
      ],
    }),
    'M06-SYM-02': satz(
      'Für das neue Logo des Sportvereins prüft die Druckerei verschiedene Figuren.',
      'Herr Letter sucht eine Figur für ein Plakat, die auch gespiegelt gleich aussieht.',
    ),
    'M06-SYM-01': satz(
      'Frau Raster entwirft ein Muster für Geschenkpapier; jeder Punkt wird gespiegelt.',
      'Für ein spiegelgleiches Logo überträgt Frau Raster einen Punkt auf die andere Seite.',
    ),
    'M06-PROP-02': dreisatz([
      preis('Plakat', 'Plakate', 'ein Plakat', 'ein Plakat', [1, 10]),
      preis('Packung Flyer', 'Packungen Flyer', 'eine Packung Flyer', 'eine Packung Flyer', [5, 20]),
      arbeitszeit('Druckbogen', 'Druckbögen', 'einen Druckbogen', [0.75, 5], 'Die Maschine braucht für jeden Druckbogen gleich lange.'),
    ]),
  },
};

const getraenkemarkt: Szene = {
  name: 'Getränkemarkt',
  einkleider: {
    'M05-GRO-02': umrechnen([
      { einheiten: ['ℓ', 'mℓ'], bereich: [200, 2000, 'mℓ'], satz: (a) => `Im Getränkemarkt steht eine Flasche mit ${a} Saft.` },
      { einheiten: ['hℓ', 'ℓ'], bereich: [100, 10000, 'ℓ'], satz: (a) => `Im Lager stehen ${a} Mineralwasser.` },
      { einheiten: ['kg', 'g'], bereich: [5000, 25000, 'g'], satz: (a) => `Eine volle Getränkekiste wiegt ${a}.` },
      { einheiten: ['t', 'kg'], bereich: [500, 10000, 'kg'], satz: (a) => `Die Lieferung von heute wiegt ${a}.` },
      { einheiten: ['€', 'ct'], bereich: [150, 600, 'ct'], satz: (a) => `Das Pfand für eine Kiste beträgt ${a}.` },
    ]),
    'M06-PROP-02': dreisatz([
      preis('Flasche Apfelschorle', 'Flaschen Apfelschorle', 'eine Flasche Apfelschorle', 'eine Flasche Apfelschorle', [0.5, 2]),
      preis('Flasche Limo', 'Flaschen Limo', 'eine Flasche Limo', 'eine Flasche Limo', [0.5, 2]),
      inhalt('Flasche', 'Flaschen', 'eine Flasche', 'eine Flasche', 'Saft', [0.25, 2], 'Alle Saftflaschen sind gleich voll.'),
      gewicht('Flasche', 'Flaschen', 'eine volle Flasche', 'eine volle Flasche', [0.25, 2], 'Alle vollen Flaschen sind gleich schwer.'),
      arbeitszeit('Kiste', 'Kisten', 'eine Kiste', [0.75, 3], 'Das Einräumen dauert bei jeder Kiste gleich lang.'),
    ]),
    'M05-INT-03': ganzzahl(pfandkasse),
  },
};

const schreinerei: Szene = {
  name: 'Schreinerei',
  einkleider: {
    'M05-WIN-01': satz('Herr Hobel prüft eine Ecke an einem Werkstück.', 'Herr Hobel hat zwei Leisten aneinandergelegt und den Winkel dazwischen markiert.'),
    'M05-WIN-02': satz('Auf einer Holzplatte kreuzen sich zwei Sägeschnitte.', 'Herr Hobel hat zwei gerade Linien über ein Brett gezogen.'),
    'M05-GEO-03': figur('dm', {
      'quadrate-zaehlen': (p, l) =>
        `Frau Säge legt eine Tischplatte aus quadratischen Holzstücken. Jedes Kästchen der Abbildung ist ein Holzstück mit der Kantenlänge ${l(p.kaestchen)}. Bestimme den Flächeninhalt der Tischplatte.`,
    }),
    'M06-GEO-02': figur('cm', {
      'flaeche-a': () =>
        'Frau Säge schneidet ein Brett in Form eines Parallelogramms zu. Die Seite und die zugehörige Höhe stehen unten. Berechne den Flächeninhalt des Bretts.',
      'flaeche-b': () =>
        'Frau Säge schneidet ein Brett in Form eines Parallelogramms zu. Die Seite und die zugehörige Höhe stehen unten. Berechne den Flächeninhalt des Bretts.',
    }),
  },
};

const fahrradladen: Szene = {
  name: 'Fahrradladen',
  einkleider: {
    'M05-FIG-03': satz('Frau Speiche zeichnet ein neues Kettenblatt als Kreis vor.', 'Frau Speiche zeichnet eine runde Klingel in Originalgröße auf.'),
    'M05-GRO-02': umrechnen([
      { einheiten: ['km', 'm'], bereich: [1, 100, 'km'], satz: (a) => `Die Radtour am Sonntag ist ${a} lang.` },
      { einheiten: ['m', 'dm', 'cm'], bereich: [100, 250, 'cm'], satz: (a) => `Eine Fahrradkette ist ${a} lang.` },
      { einheiten: ['cm', 'mm'], bereich: [20, 800, 'mm'], satz: (a) => `Eine Speiche ist ${a} lang.` },
      { einheiten: ['kg', 'g'], bereich: [8000, 25000, 'g'], satz: (a) => `Ein Fahrrad wiegt ${a}.` },
      { einheiten: ['s', 'min', 'h'], bereich: [5, 300, 'min'], satz: (a) => `Die Reparatur dauert ${a}.` },
    ]),
    'M05-GRO-04': massstab({
      aufPlan: 'Auf der Radkarte von Zahlenheim',
      imPlan: 'auf der Radkarte',
      objekte: [
        { ein: 'eine Brücke', der: 'die Brücke', pronomen: 'Sie', min: 500, max: 5000 },
        { ein: 'ein Radweg am Weiher', der: 'der Radweg', pronomen: 'Er', min: 5000, max: 200000 },
        { ein: 'ein Rastplatz', der: 'der Rastplatz', pronomen: 'Er', min: 1000, max: 5000 },
        { ein: 'eine Abkürzung durch den Wald', der: 'die Abkürzung', pronomen: 'Sie', min: 10000, max: 300000 },
        { ein: 'ein Fahrradständer am Bahnhof', der: 'der Fahrradständer', pronomen: 'Er', min: 100, max: 1000 },
        { ein: 'eine Bushaltestelle', der: 'die Bushaltestelle', pronomen: 'Sie', min: 300, max: 1500 },
        { ein: 'ein Kreisverkehr', der: 'der Kreisverkehr', pronomen: 'Er', min: 1500, max: 6000 },
      ],
    }),
    'M05-GRO-05': dreisatz([
      preis('Fahrradschlauch', 'Fahrradschläuche', 'ein Fahrradschlauch', 'einen Fahrradschlauch', [4, 12]),
      arbeitszeit('Platten', 'Platten', 'einen Platten', [5, 20], 'Herr Kette flickt jeden Platten gleich schnell.'),
      preis('Leihrad pro Tag', 'Tage Leihrad', 'ein Tag Leihrad', 'einen Tag Leihrad', [8, 20], 'Jeder Tag mit dem Leihrad kostet gleich viel.'),
    ]),
  },
};

const gaertnerei: Szene = {
  name: 'Gärtnerei',
  einkleider: {
    'M06-FRAC-02': bruch(beet),
    'M06-FRAC-01': bruch(beet),
    'M05-GEO-02': figur('m', {
      'rechteck-flaeche': (p, l) =>
        `Ein rechteckiges Blumenbeet ist ${l(p.a)} lang und ${l(p.b)} breit. Es wird mit Erde aufgefüllt. Berechne den Flächeninhalt des Beets.`,
      'quadrat-flaeche': (p, l) =>
        `Ein quadratisches Kräuterbeet hat die Seitenlänge ${l(p.a)}. Es wird mit Mulch bedeckt. Berechne den Flächeninhalt des Beets.`,
    }, [1, 12]),
    'M05-KOM-01': kombinieren({
      person: 'Herr Samen',
      tun: 'einen Strauß aus einer Blumensorte mit einem Band in einer Farbe binden',
      stufen: [
        { name: 'Blumensorte', plural: 'Blumensorten', dinge: ['Rosen', 'Tulpen', 'Nelken', 'Sonnenblumen'] },
        { name: 'Bandfarbe', plural: 'Bandfarben', dinge: ['rot', 'gelb', 'weiß', 'blau', 'rosa'] },
      ],
    }),
  },
};

const feuerwehr: Szene = {
  name: 'Feuerwehr',
  einkleider: {
    'M05-KOS-01': satz('Im Einsatzplan der Feuerwehr sind die Hydranten als Punkte in einem Koordinatensystem eingetragen.', 'Herr Schlauch markiert auf dem Einsatzplan, wo die Löschfahrzeuge stehen.'),
    'M05-GRO-05': dreisatz([
      inhalt('Löscheimer', 'Löscheimer', 'ein Löscheimer', 'einen Löscheimer', 'Wasser', [5, 10], 'Alle Löscheimer sind gleich voll.'),
      laenge('Leiterteil', 'Leiterteile', 'ein Leiterteil', 'ein Leiterteil', [2, 5], 'Alle Teile der Steckleiter sind gleich lang.'),
      gewicht('Schlauchrolle', 'Schlauchrollen', 'eine Schlauchrolle', 'eine Schlauchrolle', [4, 9], 'Alle Schlauchrollen sind gleich schwer.'),
      dauer('Übungsdurchgang', 'Übungsdurchgänge', 'ein Übungsdurchgang', 'einen Übungsdurchgang', [3, 9], 'Jeder Übungsdurchgang dauert gleich lang.'),
      preis('Rauchmelder', 'Rauchmelder', 'ein Rauchmelder', 'einen Rauchmelder', [5, 9], 'Alle Rauchmelder für das Gerätehaus kosten gleich viel.'),
    ]),
    'M05-GRO-02': umrechnen([
      { einheiten: ['m', 'dm', 'cm'], bereich: [500, 3000, 'cm'], satz: (a) => `Ein Feuerwehrschlauch ist ${a} lang.` },
      { einheiten: ['km', 'm'], bereich: [500, 20000, 'm'], satz: (a) => `Der Weg zum Einsatzort ist ${a} lang.` },
      { einheiten: ['hℓ', 'ℓ'], bereich: [500, 10000, 'ℓ'], satz: (a) => `Der Tank des Löschfahrzeugs fasst ${a} Wasser.` },
      { einheiten: ['s', 'min', 'h'], bereich: [30, 600, 's'], satz: (a) => `Das Ausrücken dauert ${a}.` },
      { einheiten: ['t', 'kg'], bereich: [3000, 20000, 'kg'], satz: (a) => `Das Löschfahrzeug wiegt ${a}.` },
    ]),
    'M05-FIG-02': satz('Frau Leiter zeichnet den Übungsplatz auf Karopapier.', 'Auf der Übungsskizze von Frau Leiter sind Schläuche und Leitern als Linien eingezeichnet.'),
  },
};

const kletterhalle: Szene = {
  name: 'Kletterhalle',
  einkleider: {
    'M06-GEO-05': figur('m', {
      'rechteck-dreieck': () =>
        'Frau Griff plant ein neues Wandstück: unten ein Rechteck, oben ein Dreieck. Die Maße in Metern stehen in der Abbildung. Berechne den Flächeninhalt des Wandstücks.',
      'rechteck-trapez': () =>
        'Frau Griff plant ein neues Wandstück aus einem Rechteck und einem Trapez. Die Maße in Metern stehen in der Abbildung. Berechne den Flächeninhalt des Wandstücks.',
      'rechteck-parallelogramm': () =>
        'Frau Griff plant ein neues Wandstück aus einem Rechteck und einem Parallelogramm. Die Maße in Metern stehen in der Abbildung. Berechne den Flächeninhalt des Wandstücks.',
    }),
    'M06-GEO-03': figur('m', {
      'flaeche-rechtwinklig': () =>
        'Ein Teil der Kletterwand hat die Form eines Trapezes. Die parallelen Seiten und die Höhe stehen unten. Berechne den Flächeninhalt des Wandteils.',
      'flaeche-trapez': () =>
        'Ein Teil der Kletterwand hat die Form eines Trapezes. Die parallelen Seiten und die Höhe stehen unten. Berechne den Flächeninhalt des Wandteils.',
    }),
    'M05-FIG-04': satz('Herr Seil sortiert neue Klettergriffe nach ihrer Form.', 'Ein Klettergriff hat diese Form.'),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['m'],
        bereich: [3, 120, 'm'],
        summe: (a, b) => `Herr Seil hat ein Kletterseil mit ${a} und eines mit ${b}. Wie lang sind beide zusammen?`,
        differenz: (a, b) => `Ein Kletterseil ist ${a} lang. ${b} werden für eine kurze Route abgeschnitten. Wie lang ist der Rest?`,
        vielfaches: (a, f) => `Jede Route an der Boulderwand ist ${a} hoch. Wie viele Meter klettert man bei ${f} Routen?`,
        teilung: (a, d) => `Eine Seilrolle mit ${a} wird in ${d} gleich lange Seile geschnitten. Wie lang ist jedes Seil?`,
      },
      {
        einheiten: ['kg'],
        bereich: [1, 100, 'kg'],
        summe: (a, b) => `Zwei Kisten mit Klettergriffen wiegen ${a} und ${b}. Wie viel wiegen sie zusammen?`,
        differenz: (a, b) => `Eine Kiste mit Griffen wiegt ${a}. Herr Seil nimmt Griffe mit zusammen ${b} heraus. Wie viel wiegt die Kiste jetzt?`,
        vielfaches: (a, f) => `Ein großer Klettergriff wiegt ${a}. Wie viel wiegen ${f} gleiche Griffe?`,
        teilung: (a, d) => `${d} gleiche Kisten mit Griffen wiegen zusammen ${a}. Wie viel wiegt eine Kiste?`,
      },
      {
        einheiten: ['€'],
        bereich: [5, 1000, '€'],
        summe: (a, b) => `Eine Kundin kauft in der Kletterhalle Ausrüstung für ${a} und Zubehör für ${b}. Wie viel kostet beides zusammen?`,
        differenz: (a, b) => `Eine Familie zahlt mit ${a}. Der Eintritt kostet ${b}. Wie viel Wechselgeld bekommt sie?`,
        vielfaches: (a, f) => `Ein Kletterkurs kostet ${a}. Wie viel kosten ${f} solche Kurse?`,
        teilung: (a, d) => `${d} gleiche Karabiner kosten zusammen ${a}. Wie viel kostet ein Karabiner?`,
      },
      {
        einheiten: ['min', 'h'],
        bereich: [1, 900, 'min'],
        summe: (a, b) => `Eine Kletterin klettert ${a} an der Wand und macht dann ${b} Pause. Wie lange ist das zusammen?`,
        differenz: (a, b) => `Der Kletterkurs dauert ${a}. ${b} sind schon vorbei. Wie lange dauert er noch?`,
        vielfaches: (a, f) => `Jede Übungseinheit dauert ${a}. Wie lange dauern ${f} Übungseinheiten zusammen?`,
        teilung: (a, d) => `Ein Kurs von ${a} wird in ${d} gleich lange Teile geteilt. Wie lange dauert ein Teil?`,
      },
    ]),
  },
};

const spielzeugfabrik: Szene = {
  name: 'Spielzeugfabrik',
  einkleider: {
    'M06-GEO-06': figur('cm', {
      'quader-schraegbild': (p, l) =>
        `Eine quaderförmige Spielzeugschachtel hat die Kantenlängen a = ${l(p.a)}, b = ${l(p.b)} und c = ${l(p.c)}. Sie wird ohne Überlappung aus Pappe gefaltet. Wie viel Pappe braucht man mindestens? Berechne den Oberflächeninhalt.`,
      'wuerfel-schraegbild': (p, l) =>
        `Ein würfelförmiger Bauklotz mit der Kantenlänge a = ${l(p.kante)} wird rundherum bemalt. Berechne den Oberflächeninhalt, also die Fläche, die bemalt wird.`,
    }, [2, 30]),
    'M06-PROP-02': dreisatz([
      preis('Bauklotz', 'Bauklötze', 'ein Bauklotz', 'einen Bauklotz', [0.5, 3]),
      preis('Spielfigur', 'Spielfiguren', 'eine Spielfigur', 'eine Spielfigur', [1, 5]),
      arbeitszeit('Bauklotz', 'Bauklötze', 'einen Bauklotz', [0.75, 5], 'Die Maschine braucht für jeden Bauklotz gleich lange.'),
    ]),
    'M05-KOM-01': kombinieren({
      person: 'Frau Würfel',
      tun: 'ein neues Spiel aus einem Spielbrett und einer Farbe für die Spielfiguren zusammenstellen',
      stufen: [
        { name: 'Spielbrett', plural: 'Spielbretter', dinge: ['Holz', 'Pappe', 'Stoff', 'Kunststoff'] },
        { name: 'Figurenfarbe', plural: 'Figurenfarben', dinge: ['rot', 'blau', 'grün', 'gelb', 'schwarz'] },
      ],
    }),
    'M06-SYM-02': satz('Frau Würfel entwirft Spielfelder, die gespiegelt gleich aussehen sollen.', 'Für ein neues Brettspiel prüft Frau Würfel die Form eines Spielfelds.'),
  },
};

const busdepot: Szene = {
  name: 'Busdepot',
  einkleider: {
    'M05-GRO-02': umrechnen([
      { einheiten: ['s', 'min', 'h'], bereich: [20, 120, 'min'], satz: (a) => `Eine Rundfahrt der Linie 2 dauert ${a}.` },
      { einheiten: ['km', 'm'], bereich: [500, 50000, 'm'], satz: (a) => `Die Strecke der Linie 2 ist ${a} lang.` },
      { einheiten: ['t', 'kg'], bereich: [8000, 20000, 'kg'], satz: (a) => `Ein Linienbus wiegt ${a}.` },
      { einheiten: ['€', 'ct'], bereich: [50, 3000, 'ct'], satz: (a) => `Eine Fahrkarte kostet ${a}.` },
    ]),
    'M05-DAT-03': kontextwahl({ bus: 'Frau Linie wertet die Zählung eines Tages aus.' }),
    'M05-DAT-01': umbenennen({
      freibad: {
        einleitung: 'Herr Takt hat eine Woche lang die Fahrgäste der Linie 2 gezählt.',
        ersatz: [
          ['Besucher im Freibad', 'Fahrgäste der Linie 2'],
          ['Besucher', 'Fahrgäste'],
        ],
      },
    }),
    'M05-INT-03': ganzzahl(fahrgaeste),
  },
};

const solarfirma: Szene = {
  name: 'Solarfirma',
  einkleider: {
    'M05-GEO-02': figur('m', {
      'rechteck-flaeche': (p, l) =>
        `Eine rechteckige Dachfläche ist ${l(p.a)} lang und ${l(p.b)} breit. Sie wird ganz mit Solarmodulen belegt. Berechne den Flächeninhalt der Dachfläche.`,
      'quadrat-flaeche': (p, l) =>
        `Auf einem Garagendach ist eine quadratische Fläche mit der Seitenlänge ${l(p.a)} für Solarmodule frei. Berechne den Flächeninhalt der Fläche.`,
    }, [2, 20]),
    'M06-PROP-03': prozent({
      '€': {
        prozentwert: (gw, p) => `Ein Auftrag der Solarfirma kostet ${gw}. Die Stadt bezahlt ${p} % davon als Zuschuss. Wie viel Euro bezahlt die Stadt?`,
        grundwert: (pw, p) => `Für einen Auftrag der Solarfirma gibt es ${pw} Zuschuss; das sind ${p} % des Preises. Wie viel Euro kostet der Auftrag?`,
        prozentzahl: (gw, pw) => `Ein Auftrag der Solarfirma kostet ${gw}. Die Stadt gibt ${pw} dazu. Wie viel Prozent des Preises sind das?`,
        aussage: (gw, pw, p) => `Zubehör für eine Solaranlage kostet ${gw}. Im Angebot ist es ${pw} günstiger; das sind ${p} % des Preises.`,
      },
    }),
    'M06-PROP-02': dreisatz([
      preis('Befestigungsklemme', 'Befestigungsklemmen', 'eine Befestigungsklemme', 'eine Befestigungsklemme', [0.5, 3.5]),
      gewicht('Montageschiene', 'Montageschienen', 'eine Montageschiene', 'eine Montageschiene', [0.25, 2.5]),
      arbeitszeit('Befestigungsklemme', 'Befestigungsklemmen', 'eine Befestigungsklemme', [0.75, 3], 'Für jede Befestigungsklemme braucht das Team gleich lange.'),
      inhalt('Kanister', 'Kanister', 'ein Kanister', 'einen Kanister', 'Reinigungsmittel', [0.25, 2.5], 'Alle Kanister mit Reinigungsmittel für die Solarmodule sind gleich voll.'),
    ]),
    'M06-ALG-01': satz('Herr Watt rechnet seine Messwerte mit einem Term aus.', 'In Herrn Watts Stromtagebuch steht ein Term.'),
  },
};

const radiosender: Szene = {
  name: 'Radiosender',
  einkleider: {
    'M05-DAT-02': kontextwahl({
      schulweg: 'Für die Sendung „Unterwegs in Zahlenheim“ hat der Radiosender eine Klasse befragt.',
      obst: 'Für die große Umfrage hat der Radiosender Kinder nach ihrem Lieblingsobst gefragt.',
    }),
    'M06-FRAC-01': bruch({
      einGanzes: 'Eine Sendestunde',
      jedesGanze: 'Jede Sendestunde',
      desGanzen: 'der Sendestunde',
      ganzePl: 'Sendestunden',
      teilePl: 'Abschnitte',
      teileDatPl: 'Abschnitten',
      jedesTeil: 'Jeder Abschnitt',
      geteilt: 'eingeteilt',
      weg: 'mit Musik gefüllt',
      plus: (a, b) => `${stk(a, 'Abschnitt ist', 'Abschnitte sind')} Musik, ${stk(b, 'Abschnitt ist', 'Abschnitte sind')} Nachrichten.`,
      minus: (a, b) => `${stk(a, 'Abschnitt ist', 'Abschnitte sind')} noch frei. ${stk(b, 'Abschnitt wird', 'Abschnitte werden')} davon mit Werbung gefüllt.`,
      nennerMax: 12,
    }),
    'M05-GRO-02': umrechnen([
      { einheiten: ['s', 'min', 'h'], bereich: [10, 7200, 's'], satz: (a) => `Laut Sendeplan dauert der Beitrag ${a}.` },
      { einheiten: ['d', 'h'], bereich: [1, 7, 'd'], satz: (a) => `Die Sonderwoche des Radiosenders dauert ${a}.` },
    ]),
    'M06-ALG-01': satz('Herr Regler berechnet die Sendezeit mit einem Term.', 'Auf dem Mischpult klebt ein Zettel mit einem Term.'),
  },
};

const stall: Szene = {
  name: 'Stall',
  einkleider: {
    'M06-FRAC-02': bruch(heuballen),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['kg'],
        bereich: [1, 100, 'kg'],
        summe: (a, b) => `Frau Hafer füttert morgens ${a} Heu und abends ${b}. Wie viel Heu ist das zusammen?`,
        differenz: (a, b) => `Im Hafersack sind ${a} Hafer. ${b} werden verfüttert. Wie viel Hafer ist noch im Sack?`,
        vielfaches: (a, f) => `Ein Kalb bekommt jeden Tag ${a} Kraftfutter. Wie viel Kraftfutter braucht es in ${f} Tagen?`,
        teilung: (a, d) => `${a} Futter werden gleichmäßig auf ${d} Tröge verteilt. Wie viel kommt in jeden Trog?`,
      },
      {
        einheiten: ['ℓ'],
        bereich: [1, 200, 'ℓ'],
        summe: (a, b) => `Frau Hafer füllt morgens ${a} Wasser und abends ${b} in die Tränke. Wie viel ist das zusammen?`,
        differenz: (a, b) => `In der Tränke sind ${a} Wasser. Die Kühe trinken ${b}. Wie viel Wasser ist noch in der Tränke?`,
        vielfaches: (a, f) => `Ein Kalb trinkt jeden Tag ${a} Milch. Wie viel Milch trinkt es in ${f} Tagen?`,
        teilung: (a, d) => `${a} Wasser werden auf ${d} Tränken gleich verteilt. Wie viel kommt in jede Tränke?`,
      },
    ]),
    'M05-GRO-02': umrechnen([
      { einheiten: ['ℓ', 'mℓ'], bereich: [250, 20000, 'mℓ'], satz: (a) => `Herr Eimer füllt ${a} Milch in eine Kanne.` },
      { einheiten: ['hℓ', 'ℓ'], bereich: [100, 5000, 'ℓ'], satz: (a) => `Im Milchtank sind ${a} Milch.` },
      { einheiten: ['kg', 'g'], bereich: [500, 30000, 'g'], satz: (a) => `Ein Kälbchen hat in einer Woche ${a} zugenommen.` },
      { einheiten: ['s', 'min', 'h'], bereich: [5, 240, 'min'], satz: (a) => `Das Melken dauert ${a}.` },
    ]),
    'M05-GRO-05': dreisatz([
      inhalt('Kanne', 'Kannen', 'eine Kanne', 'eine Kanne', 'Milch', [5, 40], 'Alle Milchkannen sind gleich voll.'),
      inhalt('Kuh', 'Kühe', 'eine Kuh', 'eine Kuh', 'Milch am Tag', [10, 40], 'Jede Kuh gibt am Tag gleich viel Milch.'),
      arbeitszeit('Kuh', 'Kühe', 'eine Kuh', [5, 15], 'Das Melken dauert bei jeder Kuh gleich lang.'),
    ]),
  },
};

const anglerhuette: Szene = {
  name: 'Anglerhütte',
  einkleider: {
    'M05-GRO-03': rechnen([
      {
        einheiten: ['kg'],
        bereich: [1, 100, 'kg'],
        summe: (a, b) => `Der Fang vom Samstag wiegt ${a}, der Fang vom Sonntag ${b}. Wie viel wiegen beide zusammen?`,
        differenz: (a, b) => `Laut Fangbuch wog der Fang im Mai ${a}, der Fang im April ${b}. Wie viel schwerer war der Fang im Mai?`,
        vielfaches: (a, f) => `Eine volle Kühlbox wiegt ${a}. Wie viel wiegen ${f} gleich schwere Kühlboxen zusammen?`,
        teilung: (a, d) => `Der Fang des Tages wiegt ${a} und wird gleichmäßig auf ${d} Kühlboxen verteilt. Wie viel kommt in jede Kühlbox?`,
      },
      {
        einheiten: ['g'],
        bereich: [1, 1000, 'g'],
        summe: (a, b) => `Herr Köder wiegt zwei Beutel mit Fischfutter: Einer wiegt ${a}, der andere ${b}. Wie schwer sind beide zusammen?`,
        differenz: (a, b) => `In einem Beutel sind ${a} Fischfutter. ${b} werden verbraucht. Wie viel ist noch im Beutel?`,
        vielfaches: (a, f) => `Ein Beutel Fischfutter wiegt ${a}. Wie viel wiegen ${f} gleiche Beutel?`,
        teilung: (a, d) => `${d} gleiche Gewichte für die Angel wiegen zusammen ${a}. Wie viel wiegt eines davon?`,
      },
      {
        einheiten: ['m'],
        bereich: [1, 500, 'm'],
        summe: (a, b) => `Auf der Rolle sind ${a} Angelschnur. Herr Köder spult ${b} dazu. Wie viel Schnur ist dann auf der Rolle?`,
        differenz: (a, b) => `Auf der Rolle sind ${a} Angelschnur. Ein Stück von ${b} reißt ab. Wie viel Schnur ist noch auf der Rolle?`,
        vielfaches: (a, f) => `Für jede Angel braucht man ${a} Schnur. Wie viel Schnur braucht man für ${f} Angeln?`,
        teilung: (a, d) => `${a} Angelschnur werden auf ${d} Ruten gleich aufgeteilt. Wie viel Schnur bekommt jede Rute?`,
      },
    ]),
    'M05-GRO-01': einheitWaehlen({
      dinge: {
        g: ['Ein Köderwurm wiegt etwa 1 …', 'Ein Haken wiegt etwa 2 …'],
        kg: ['Ein großer Karpfen wiegt etwa 6 …'],
        mm: ['Ein Angelhaken ist etwa 15 … lang.'],
        cm: ['Eine Forelle ist etwa 35 … lang.'],
        m: ['Eine Angelrute ist etwa 3 … lang.'],
        km: ['Der Weg um den Weiher ist etwa 2 … lang.'],
        min: ['Mit dem Fahrrad braucht man vom Marktplatz zum Weiher etwa 15 …'],
        h: ['Ein Angeltag dauert etwa 6 …'],
        'ℓ': ['Der Eimer für die Fische fasst etwa 10 …'],
      },
      angabe: (a) => `Im Fangbuch steht die Angabe ${a}.`,
    }),
    ...fuer(['M05-INT-01', 'M05-INT-02'], ganzzahl(wassertiefe)),
  },
};

const foersterhuette: Szene = {
  name: 'Försterhütte',
  einkleider: {
    'M05-GRO-04': massstab({
      aufPlan: 'Auf der Wanderkarte von Frau Fichte',
      imPlan: 'auf der Wanderkarte',
      objekte: [
        { ein: 'ein Hochsitz', der: 'der Hochsitz', pronomen: 'Er', min: 200, max: 800 },
        { ein: 'eine Holzbrücke', der: 'die Holzbrücke', pronomen: 'Sie', min: 500, max: 3000 },
        { ein: 'eine Lichtung', der: 'die Lichtung', pronomen: 'Sie', min: 2000, max: 20000 },
        { ein: 'ein Waldweg', der: 'der Waldweg', pronomen: 'Er', min: 5000, max: 300000 },
      ],
    }),
    'M05-FIG-02': satz('Frau Fichte zeichnet die Waldwege als Linien auf Karopapier.', 'Auf der Wanderkarte sind zwei Wege als Geraden eingezeichnet.'),
    'M05-DAT-01': umbenennen({
      brezen: {
        einleitung: 'Herr Specht hat eine Woche lang die Vögel am Futterhaus gezählt.',
        ersatz: [
          ['Verkaufte Brezen', 'Vögel am Futterhaus'],
          ['Brezen', 'Vögel'],
          ['Breze', 'Vogel'],
          ['verkauft', 'gezählt'],
        ],
      },
    }),
    'M05-KOS-01': satz('Herr Specht trägt die Nester im Wald als Punkte in ein Koordinatensystem ein.', 'Auf der Nesterkarte von Herrn Specht ist jedes Nest ein Punkt.'),
  },
};

// Szenen nur für die Aufgabenschritte der Spezialmissionen (SG): passend zu den Dialogen in spezialKatalog.ts.

const materialraum: Szene = {
  name: 'Materialraum der Schule (Inventurchaos)',
  einkleider: fuer(GANZZAHL, ganzzahl(kreideInventur)),
};

const stadtfest: Szene = {
  name: 'Pizza für das Stadtfest (Pizzastreit)',
  einkleider: fuer(BRUCH, bruch(stadtfestPizza)),
};

const lagerflaeche: Szene = {
  name: 'Lagerfläche hinter der Autowerkstatt (Palettenrätsel)',
  einkleider: {
    'M05-GEO-01': figur('m', {
      'rechteck-umfang': (p, l) =>
        `Die rechteckige Lagerfläche ist ${l(p.a)} lang und ${l(p.b)} breit. Sie wird ringsum mit Absperrband abgegrenzt. Wie viele Meter Band braucht man? Berechne den Umfang.`,
      'quadrat-umfang': (p, l) =>
        `Ein quadratischer Stellplatz für Paletten hat die Seitenlänge ${l(p.a)}. Er wird ringsum mit Absperrband abgegrenzt. Wie viele Meter Band braucht man? Berechne den Umfang.`,
    }, [2, 20]),
    'M05-GEO-02': figur('m', {
      'rechteck-flaeche': (p, l) =>
        `Die rechteckige Lagerfläche ist ${l(p.a)} lang und ${l(p.b)} breit. Darauf sollen Paletten stehen. Berechne den Flächeninhalt der Lagerfläche.`,
      'quadrat-flaeche': (p, l) =>
        `Ein quadratischer Stellplatz für Paletten hat die Seitenlänge ${l(p.a)}. Berechne den Flächeninhalt des Stellplatzes.`,
    }, [2, 20]),
    'M05-GEO-03': figur('dm', {
      'quadrate-zaehlen': (p, l) =>
        `Ein Stück der Lagerfläche ist mit quadratischen Steinplatten ausgelegt. Jedes Kästchen der Abbildung ist eine Platte mit der Kantenlänge ${l(p.kaestchen)}. Bestimme den Flächeninhalt des ausgelegten Stücks.`,
    }),
  },
};

const spielplatz: Szene = {
  name: 'Spielplatz an der alten Linde (Sturmnacht)',
  einkleider: {
    'M06-SYM-01': satz('Auf dem Bauplan des Klettergerüsts ist ein Haltegriff als Punkt P eingezeichnet. Auf der anderen Seite soll ein Griff an der gespiegelten Stelle sitzen.'),
    'M06-SYM-02': satz('Das Klettergerüst soll wieder auf beiden Seiten gleich aussehen. Ein Kind zeigt dir eine Platte des Gerüsts.'),
  },
};

const rathausStadtplan: Szene = {
  name: 'Rathaus, Stadtplan nach dem Sturm (Sturmnacht)',
  einkleider: fuer(['M05-FIG-01', 'M05-FIG-02'], satz('Auf dem großen Stadtplan im Rathaus sind die Straßen als Linien eingezeichnet. Der Sturm hat ihn durcheinandergebracht.')),
};

const kircheUhr: Szene = {
  name: 'Kirche, Zeiger der Kirchturmuhr (Sturmnacht)',
  einkleider: {
    'M05-WIN-01': satz('Herr Glock hat die verbogenen Zeiger der Kirchturmuhr auf den Tisch gelegt. Zwischen zwei Zeigerteilen ist ein Winkel markiert.'),
    'M05-WIN-02': satz('Zwei verbogene Zeiger der Kirchturmuhr liegen über Kreuz auf dem Tisch. Ihre Verlängerungen sind als Geraden g und h gezeichnet.'),
  },
};

const vereinsheimTraining: Szene = {
  name: 'Vereinsheim, Training (Der verschwundene Würfel)',
  einkleider: {
    'M05-KOM-01': kombinieren({
      person: 'Herr Flanke',
      tun: 'für ein Kind eine Hose und ein Trikot auslosen',
      stufen: [
        { name: 'Hose', plural: 'Hosen', dinge: ['schwarz', 'weiß', 'blau', 'rot'] },
        { name: 'Trikot', plural: 'Trikots', dinge: ['gelb', 'grün', 'rot', 'blau', 'weiß'] },
      ],
    }),
  },
};

const freibadBesucher: Szene = {
  name: 'Freibad, Besucherdiagramm (Der verschwundene Würfel)',
  einkleider: { 'M05-DAT-01': kontextwahl({ freibad: 'Herr Welle zeigt dir sein Besucherdiagramm.' }) },
};

const weidezaun: Szene = {
  name: 'Weidezaun auf dem Bauernhof (Die falsche Lieferung)',
  einkleider: {
    'M05-GRO-02': umrechnen([
      { einheiten: ['km', 'm'], bereich: [20, 2000, 'm'], satz: (a) => `Der neue Weidezaun soll ${a} lang werden.` },
      { einheiten: ['m', 'dm', 'cm'], bereich: [100, 3000, 'cm'], satz: (a) => `Ein Stück Weidezaun ist ${a} lang.` },
      { einheiten: ['cm', 'mm'], bereich: [100, 2000, 'mm'], satz: (a) => `Ein Zaunpfosten steckt ${a} tief im Boden.` },
      { einheiten: ['kg', 'g'], bereich: [500, 30000, 'g'], satz: (a) => `Eine Rolle Weidezaun wiegt ${a}.` },
    ]),
    'M05-GRO-03': rechnen([
      {
        einheiten: ['m'],
        bereich: [1, 2000, 'm'],
        summe: (a, b) => `Zwei Stücke Weidezaun sind ${a} und ${b} lang. Wie lang sind beide zusammen?`,
        differenz: (a, b) => `Auf einer Rolle sind ${a} Weidezaun. ${b} werden abgewickelt. Wie viel Zaun ist noch auf der Rolle?`,
        vielfaches: (a, f) => `Ein Stück Weidezaun ist ${a} lang. Wie lang sind ${f} solche Stücke zusammen?`,
        teilung: (a, d) => `${a} Weidezaun werden in ${d} gleich lange Stücke geschnitten. Wie lang ist jedes Stück?`,
      },
      {
        einheiten: ['kg'],
        bereich: [1, 1000, 'kg'],
        summe: (a, b) => `Die Zaunrollen wiegen ${a}, die Pfosten ${b}. Wie viel wiegt die Lieferung zusammen?`,
        differenz: (a, b) => `Die Lieferung wiegt ${a}. Die Pfosten davon wiegen ${b}. Wie viel wiegen die Zaunrollen?`,
        vielfaches: (a, f) => `Eine Rolle Weidezaun wiegt ${a}. Wie viel wiegen ${f} gleich schwere Rollen?`,
        teilung: (a, d) => `${d} gleiche Zaunrollen wiegen zusammen ${a}. Wie viel wiegt eine Rolle?`,
      },
    ]),
  },
};

/** Alle Szenen nach Kennung. Kennungen sind stabil (RecipeEntry.szene). */
export const SZENEN: Readonly<Record<string, Szene>> = {
  baeckerei,
  eisdiele,
  rathaus,
  kirche,
  schule,
  bibliothek,
  supermarkt,
  baumarkt,
  lager,
  autowerkstatt,
  tankstelle,
  vereinsheim,
  sporthalle,
  freibad,
  scheune,
  bauernhof,
  laden,
  'markt-obst': marktObst,
  'markt-kaese': marktKaese,
  'markt-blumen': marktBlumen,
  'markt-honig': marktHonig,
  'markt-gewuerze': marktGewuerze,
  'markt-stoffe': marktStoffe,
  // NS-2: neue Gebäude (GZ)
  'alte-werkstatt': alteWerkstatt,
  eiskeller,
  labor,
  laboreingang,
  'labor-passwort': laborPasswort,
  pfarrhaus,
  post,
  druckerei,
  getraenkemarkt,
  schreinerei,
  fahrradladen,
  gaertnerei,
  feuerwehr,
  kletterhalle,
  spielzeugfabrik,
  busdepot,
  solarfirma,
  radiosender,
  stall,
  anglerhuette,
  foersterhuette,
  // NS-2: Aufgabenschritte der Spezialmissionen
  materialraum,
  stadtfest,
  lagerflaeche,
  spielplatz,
  'rathaus-stadtplan': rathausStadtplan,
  'kirche-uhr': kircheUhr,
  'vereinsheim-training': vereinsheimTraining,
  'freibad-besucher': freibadBesucher,
  weidezaun,
};
