// Szenen der Welten 2 und 3 (OA-1): Sachkontexte für die Personen in Termstadt und Achsenburg, deren Gebäude keine Szene aus
// Zahlenheim teilt; Wurzelburg hat einen eigenen Katalog (`katalogWurzelburg.ts`).
// Die Kataloge `katalogTermstadt.ts` und `katalogAchsenburg.ts` übernehmen daraus je Person eine Familie.
// Regeln wie in `katalog.ts`: Zahlen, Antwortform und Rechenweg kommen unverändert aus den abgenommenen Generatorfamilien
// (Niveau 1); nur Sachtext, Dinge und Längeneinheit gehören zum Ort. Texte abgenommen (OA-F1, 23.12.2026).

import type { GanzzahlKontext, KombiStufe, MassstabObjekt } from './bausteine';
import { bruch, dreisatz, einheitWaehlen, figur, ganzzahl, kombinieren, kontextwahl, massstab, prozent, rechnen, stk, umbenennen, umrechnen, vz } from './bausteine';
import type { Einkleider, Szene } from './einkleidung';
import { arbeitszeit, dauer, DREISATZ, eur, fuer, gewicht, inhalt, kasse, laenge, preis, satz } from './katalog';

// ---------------------------------------------------------------------------
// Kurzformen
// ---------------------------------------------------------------------------

const szene = (name: string, einkleider: Szene['einkleider']): Szene => ({ name, einkleider });

/**
 * Vorrat, der ab- oder zunimmt (M05-INT-02): `holen` beschreibt die Entnahme von je k Dingen, `bestand` ist ein Nomen im Maskulinum
 * („der Kerzenvorrat“). Auf Niveau 1 ist immer ein Faktor bzw. der Dividend negativ, deshalb wird nach der Änderung gefragt.
 */
const vorrat = (bestand: string, dinge: string, holen: (anzahl: number, je: number) => string): Einkleider =>
  ganzzahl({
    mal: (n, je) => (je < 0 ? `${holen(n, -je)} Um wie viele ${dinge} ändert sich ${bestand}? Gib die Änderung mit Vorzeichen an.` : null),
    geteilt: (g, n) =>
      `In ${n} Tagen hat sich ${bestand} um ${vz(g)} ${dinge} verändert, jeden Tag gleich viel. Um wie viele ${dinge} hat er sich an einem Tag verändert? Gib die Änderung mit Vorzeichen an.`,
  });

/** Stand auf einer Skala mit Nullmarke (M05-INT-01); alle Stände bleiben zwischen `min` und `max`. */
const skala = (min: number, max: number, plus: (a: number, b: number) => string, minus: (a: number, b: number) => string): GanzzahlKontext => {
  const passt = (x: number): boolean => x >= min && x <= max;
  return {
    plus: (a, b) => (b !== 0 && passt(a) && passt(a + b) ? plus(a, b) : null),
    minus: (a, b) => (a > b && passt(a) && passt(b) ? minus(a, b) : null),
  };
};

/** Rechteck und Quadrat: Umfang (M05-GEO-01) bzw. Flächeninhalt (M05-GEO-02) in Metern oder Dezimetern. */
type Masse = (a: string, b: string) => string;
const umfang = (einheit: 'dm' | 'm', rechteck: Masse, quadrat: (a: string) => string, seiten: readonly [number, number]): Einkleider =>
  figur(einheit, {
    'rechteck-umfang': (p, l) => `${rechteck(l(p.a), l(p.b))} Berechne den Umfang.`,
    'quadrat-umfang': (p, l) => `${quadrat(l(p.a))} Berechne den Umfang.`,
  }, seiten);
const flaeche = (einheit: 'cm' | 'dm' | 'm', rechteck: Masse, quadrat: (a: string) => string, seiten: readonly [number, number]): Einkleider =>
  figur(einheit, {
    'rechteck-flaeche': (p, l) => `${rechteck(l(p.a), l(p.b))} Berechne den Flächeninhalt.`,
    'quadrat-flaeche': (p, l) => `${quadrat(l(p.a))} Berechne den Flächeninhalt.`,
  }, seiten);
/** Figur aus Kästchen (M05-GEO-03): jedes Kästchen ist ein quadratisches Teil des Orts. */
const kaestchen = (einheit: 'cm' | 'dm' | 'm', text: (kante: string) => string): Einkleider =>
  figur(einheit, { 'quadrate-zaehlen': (p, l) => text(l(p.kaestchen)) });
const quader = (einheit: 'cm' | 'dm' | 'm', q: (a: string, b: string, c: string) => string, w: (a: string) => string, seiten: readonly [number, number]): Einkleider =>
  figur(einheit, {
    'quader-schraegbild': (p, l) => `${q(l(p.a), l(p.b), l(p.c))} Berechne den Oberflächeninhalt des Quaders.`,
    'wuerfel-schraegbild': (p, l) => `${w(l(p.kante))} Berechne den Oberflächeninhalt des Würfels.`,
  }, seiten);
const diagonalen = (drache: string, raute: string): Einkleider =>
  figur('cm', {
    'flaeche-drachenviereck': () => `${drache} Die Längen der Diagonalen stehen unten. Berechne den Flächeninhalt.`,
    'flaeche-raute': () => `${raute} Die Längen der Diagonalen stehen unten. Berechne den Flächeninhalt.`,
  });
const dreieck = (einheit: 'cm' | 'dm' | 'm', text: string): Einkleider => {
  const t = (): string => `${text} Eine Grundseite und die zugehörige Höhe stehen unten. Berechne den Flächeninhalt des Dreiecks.`;
  return figur(einheit, { 'flaeche-rechtwinklig': t, 'flaeche-spitzwinklig': t });
};

const objekt = (artikel: 'ein' | 'eine', nomen: string, pronomen: 'Er' | 'Sie' | 'Es', min: number, max: number): MassstabObjekt => ({
  ein: `${artikel} ${nomen}`,
  der: `${pronomen === 'Er' ? 'der' : pronomen === 'Sie' ? 'die' : 'das'} ${nomen}`,
  pronomen,
  min,
  max,
});
const stufe = (name: string, plural: string, ...dinge: string[]): KombiStufe => ({ name, plural, dinge });

/** Einheiten, die an einem Ort zusammen vorkommen. */
const zeit = ['s', 'min', 'h'];
const laengen = ['mm', 'cm', 'dm', 'm'];
const masse = ['g', 'kg'];
const schwer = ['kg', 't'];
const hohl = ['mℓ', 'ℓ'];

// ---------------------------------------------------------------------------
// Von mehreren Welten genutzte Szenen
// ---------------------------------------------------------------------------

const bank = szene('Bank', {
  'M05-INT-01': ganzzahl(skala(-100, 200,
    (a, b) => `Ein Konto steht bei ${eur(a)}. Es werden ${Math.abs(b)} € ${b > 0 ? 'eingezahlt' : 'abgebucht'}. Wie ist der neue Kontostand? Gib ihn in Euro mit Vorzeichen an, falls er negativ ist.`,
    (a, b) => `Das Konto von Frau Taler steht bei ${eur(a)}, das von Herrn Groschen bei ${eur(b)}. Um wie viel Euro ist der Kontostand von Frau Taler höher?`)),
  'M06-PROP-03': prozent({
    '€': {
      prozentwert: (gw, p) => `Eine Kundin hat ${gw} gespart. ${p} % davon hebt sie für einen Ausflug ab. Wie viel Euro sind das?`,
      grundwert: (pw, p) => `Ein Kunde hat ${pw} von seinem Sparkonto abgehoben. Das sind ${p} % seines Guthabens. Wie viel Euro waren vorher auf dem Konto?`,
      prozentzahl: (gw, pw) => `Von ${gw} Taschengeld im Jahr legt ein Kind ${pw} auf sein Sparbuch. Wie viel Prozent des Taschengelds sind das?`,
      aussage: (gw, pw, p) => `Für ein Fahrrad braucht ein Kunde ${gw}. ${pw} hat er schon gespart; das sind ${p} % des Preises.`,
    },
  }),
});

const hotel = szene('Hotel', {
  'M05-KOM-01': kombinieren({
    person: 'Ein Gast',
    tun: 'für die Nacht ein Kissen und eine Decke aussuchen',
    stufen: [stufe('Kissen', 'Kissenarten', 'Federkissen', 'Hirsekissen', 'Nackenkissen', 'Seitenkissen'), stufe('Decke', 'Decken', 'Wolldecke', 'Daunendecke', 'Sommerdecke', 'Steppdecke', 'Kuscheldecke')],
  }),
  'M05-INT-02': vorrat('der Handtuchvorrat', 'Handtücher', (n, k) => `Für ${n} Zimmer werden je ${stk(k, 'Handtuch', 'Handtücher')} aus dem Wäscheschrank geholt.`),
});

const bootsbau = szene('Bootsbau und Bootshaus', {
  'M06-SYM-01': satz('Ein Bootsrumpf ist links und rechts der Mittelachse gleich. Deshalb zeichnet man nur eine Hälfte und spiegelt sie.', 'Auf dem Bauplan eines Ruderboots wird ein Bohrloch auf die andere Seite übertragen.'),
  'M06-SYM-02': satz('Für die Bootsflagge wird eine symmetrische Figur gesucht.', 'Auf dem Segel soll eine Figur mit Symmetrieachsen aufgenäht werden.'),
  'M05-INT-03': ganzzahl(kasse({
    kasse: 'Die Kasse im Bootshaus',
    einnahme: (n, je) => `${n} Ruderinnen und Ruderer zahlen je ${je} € ein.`,
    ausgabe: (n, je) => `Für ${n} neue Seile werden je ${je} € bezahlt.`,
    einzelEinnahme: (b) => `Es kommen ${b} € dazu.`,
    einzelAusgabe: (b) => `Es werden ${b} € ausgegeben.`,
    vergleich: () => '',
    verteilen: () => null,
  })),
});

const wasserturm = szene('Wasserturm', {
  'M05-GRO-02': umrechnen([
    { einheiten: hohl, bereich: [500, 20000, 'mℓ'], satz: (a) => `Für die Wasserprobe wurden ${a} abgefüllt.` },
    { einheiten: ['ℓ', 'hℓ'], bereich: [100, 50000, 'ℓ'], satz: (a) => `In den Tank sind heute Nacht ${a} Wasser geflossen.` },
    { einheiten: laengen, bereich: [50, 4000, 'cm'], satz: (a) => `Ein Rohr im Wasserturm ist ${a} lang.` },
    { einheiten: zeit, bereich: [1, 600, 'min'], satz: (a) => `Das Auffüllen des Tanks dauert ${a}.` },
    { einheiten: schwer, bereich: [500, 50000, 'kg'], satz: (a) => `Das Wasser im Tank wiegt heute ${a}.` },
  ]),
  'M05-DAT-03': kontextwahl({ temperatur: 'Am Wasserturm hängt ein Thermometer. Die Werte eines Tages stehen im Diagramm.' }),
});

const losbude = szene('Losbude', {
  'M05-KOM-01': kombinieren({
    person: 'Die Gewinnerin',
    tun: 'sich ein Stofftier und eine Schleife in einer Farbe aussuchen',
    stufen: [stufe('Stofftier', 'Stofftiere', 'Bär', 'Hase', 'Fuchs', 'Eule'), stufe('Schleife', 'Schleifenfarben', 'rot', 'blau', 'gelb', 'grün', 'lila')],
  }),
  'M05-DAT-02': umbenennen({
    verein: {
      einleitung: 'Neben der Losbude hängt aus, was im Loseimer steckt.',
      ersatz: [
        ['Abteilungen im Sportverein', 'Lose im Eimer'],
        ['sind in der Abteilung', 'gehören zur Sorte'],
        ['in der Abteilung', 'von der Sorte'],
        ['Mitglieder', 'Lose'],
        ['Mitglied', 'Los'],
        ['Fußball', 'Niete'],
        ['Leichtathletik', 'Kleingewinn'],
        ['Turnen', 'Trostpreis'],
        ['Tennis', 'Hauptgewinn'],
      ],
    },
  }),
});

const sterne = szene('Sternwarte und Fernrohr', {
  'M05-KOS-01': satz('Beim Blick durch das Fernrohr liegt ein Gitter über dem Bild. So bekommt jeder Punkt Koordinaten.', 'Auf der Karte neben dem Fernrohr sind Punkte in ein Koordinatensystem eingetragen.'),
  'M05-GRO-04': massstab({
    aufPlan: 'Auf dem Lageplan neben dem Fernrohr',
    imPlan: 'auf dem Lageplan',
    objekte: [objekt('ein', 'Parkplatz', 'Er', 1000, 6000), objekt('eine', 'Brücke', 'Sie', 1500, 15000), objekt('ein', 'Marktplatz', 'Er', 3000, 20000), objekt('eine', 'Straße', 'Sie', 10000, 400000), objekt('eine', 'Sitzbank', 'Sie', 80, 400), objekt('eine', 'Treppe', 'Sie', 200, 1500)],
  }),
});

// ---------------------------------------------------------------------------
// Termstadt
// ---------------------------------------------------------------------------

const aussichtsturm = szene('Aussichtsturm', {
  'M05-GRO-04': massstab({
    aufPlan: 'Auf dem Lageplan im Aussichtsturm',
    imPlan: 'auf dem Lageplan',
    objekte: [objekt('eine', 'Turmtreppe', 'Sie', 200, 2500), objekt('eine', 'Sitzbank', 'Sie', 100, 400), objekt('ein', 'Wanderweg', 'Er', 20000, 500000), objekt('eine', 'Lichtung', 'Sie', 2000, 20000)],
  }),
  'M05-GRO-02': umrechnen([
    { einheiten: laengen, bereich: [100, 5000, 'cm'], satz: (a) => `Von der ersten Plattform bis zum Boden sind es ${a}.` },
    { einheiten: ['m', 'km'], bereich: [500, 30000, 'm'], satz: (a) => `Bis zum nächsten Dorf sind es laut Wegweiser ${a}.` },
    { einheiten: zeit, bereich: [10, 240, 'min'], satz: (a) => `Eine Wandergruppe braucht bis zum Turm ${a}.` },
    { einheiten: masse, bereich: [500, 15000, 'g'], satz: (a) => `Ein Wanderrucksack wiegt ${a}.` },
    { einheiten: ['ct', '€'], bereich: [50, 1000, 'ct'], satz: (a) => `Der Eintritt für den Turm kostet ${a}.` },
  ]),
});

const gasthof = szene('Burggasthof', fuer(DREISATZ, dreisatz([
  preis('Knödel', 'Knödel', 'ein Knödel', 'einen Knödel', [1, 4]),
  preis('Portion Suppe', 'Portionen Suppe', 'eine Portion Suppe', 'eine Portion Suppe', [4, 8]),
  gewicht('Sack Semmeln', 'Säcke Semmeln', 'ein Sack Semmeln', 'einen Sack Semmeln', [1, 10]),
  inhalt('Topf', 'Töpfe', 'ein Topf', 'einen Topf', 'Suppe', [2, 12], 'Alle Töpfe sind gleich voll.'),
  dauer('Topf Knödel', 'Töpfe Knödel', 'ein Topf Knödel', 'einen Topf Knödel', [5, 25], 'Die Töpfe kommen nacheinander auf den Herd; jeder braucht gleich lang.'),
])));

const lokschuppen = szene('Lokschuppen', {
  'M05-FIG-02': satz('Frau Kessel zeichnet Schienen als Geraden auf Karopapier.', 'Auf dem Gleisplan im Lokschuppen sind die Schienen als Geraden eingezeichnet.'),
  'M05-GRO-03': rechnen([
    {
      einheiten: ['m', 'dm'],
      bereich: [1, 500, 'm'],
      summe: (a, b) => `Zwei Gleisstücke sind ${a} und ${b} lang. Wie lang sind beide zusammen?`,
      differenz: (a, b) => `Ein Abstellgleis ist ${a} lang. Die Lok belegt davon ${b}. Wie viel Gleis ist noch frei?`,
      vielfaches: (a, f) => `Eine Schiene ist ${a} lang. Wie lang sind ${f} gleiche Schienen hintereinander?`,
      teilung: (a, d) => `Ein ${a} langes Gleis besteht aus ${d} gleich langen Schienen. Wie lang ist eine Schiene?`,
    },
    {
      einheiten: schwer,
      bereich: [50, 100000, 'kg'],
      summe: (a, b) => `Der Heizer lädt erst ${a}, dann noch ${b} Kohle. Wie viel ist das zusammen?`,
      differenz: (a, b) => `Im Tender liegen ${a} Kohle. ${b} werden verheizt. Wie viel Kohle ist noch da?`,
      vielfaches: (a, f) => `Eine Fahrt verbraucht ${a} Kohle. Wie viel Kohle verbrauchen ${f} Fahrten?`,
      teilung: (a, d) => `${a} Kohle reichen für ${d} gleich lange Fahrten. Wie viel Kohle verbraucht eine Fahrt?`,
    },
  ]),
});

const sportfest = szene('Sportfest in der Sporthalle', {
  'M05-DAT-01': kontextwahl({ sport: 'Frau Reck plant das Sportfest und hat vorher die 7. Klassen befragt.' }),
  'M05-GRO-02': umrechnen([
    { einheiten: laengen, bereich: [150, 600, 'cm'], satz: (a) => `Beim Weitsprung springt ein Kind ${a} weit.` },
    { einheiten: ['m', 'km'], bereich: [400, 10000, 'm'], satz: (a) => `Beim Ausdauerlauf legt eine Gruppe ${a} zurück.` },
    { einheiten: zeit, bereich: [1, 240, 'min'], satz: (a) => `Ein Wettbewerb beim Sportfest dauert ${a}.` },
    { einheiten: masse, bereich: [200, 5000, 'g'], satz: (a) => `Eine Kugel für das Kugelstoßen wiegt ${a}.` },
    { einheiten: hohl, bereich: [500, 20000, 'mℓ'], satz: (a) => `In der Trinkstation sind ${a} Wasser.` },
  ]),
});

const container = szene('Containerlager', {
  'M06-GEO-06': quader('m',
    (a, b, c) => `Ein quaderförmiger Container bekommt außen rundherum neue Farbe, auch oben und unten. Seine Kantenlängen sind a = ${a}, b = ${b} und c = ${c}.`,
    (a) => `Ein würfelförmiger Lagerbehälter mit der Kantenlänge a = ${a} bekommt außen rundherum neue Farbe, auch oben und unten.`, [2, 12]),
  'M05-GEO-02': flaeche('m',
    (a, b) => `Ein rechteckiger Stellplatz für Container ist ${a} lang und ${b} breit. Er wird neu asphaltiert.`,
    (a) => `Ein quadratischer Stellplatz hat die Seitenlänge ${a}. Er wird neu asphaltiert.`, [3, 20]),
});

const werft = szene('Werft', {
  'M06-GEO-01': dreieck('dm', 'Frau Spant schneidet für den Bug ein dreieckiges Blech zu.'),
  'M06-GEO-03': (() => {
    const t = (): string => 'Für die Bordwand wird ein trapezförmiges Blech zugeschnitten. Die parallelen Seiten und die Höhe stehen unten. Berechne den Flächeninhalt des Trapezes.';
    return figur('dm', { 'flaeche-rechtwinklig': t, 'flaeche-trapez': t });
  })(),
});

const geheimgang = szene('Geheimgang in der Stadtmauer', {
  'M05-GEO-01': umfang('m',
    (a, b) => `Der Gang öffnet sich zu einer rechteckigen Kammer, ${a} lang und ${b} breit. Herr Fuge spannt ringsum eine Messschnur.`,
    (a) => `Hinter der Mauer liegt eine quadratische Kammer mit der Seitenlänge ${a}. Herr Fuge spannt ringsum eine Messschnur.`, [2, 15]),
  'M05-GRO-04': massstab({
    aufPlan: 'Auf Herrn Fuges Plan der Stadtmauer',
    imPlan: 'auf dem Plan',
    objekte: [objekt('eine', 'Mauernische', 'Sie', 40, 200), objekt('eine', 'Steintreppe', 'Sie', 150, 1200), objekt('ein', 'Gangstück', 'Es', 300, 5000), objekt('ein', 'Mauerabschnitt', 'Er', 5000, 100000)],
  }),
});

const brueckenkeller = szene('Brückenkeller', {
  'M05-INT-02': vorrat('der Mörtelvorrat', 'Säcke', (n, k) => `Für ${n} Brückenpfeiler werden je ${stk(k, 'Sack', 'Säcke')} Mörtel verbraucht.`),
  'M06-FRAC-01': bruch({
    einGanzes: 'Ein Käse von Ratte Rudi', jedesGanze: 'Jeder Käse', desGanzen: 'des Käses', ganzePl: 'Käse', teilePl: 'Stücke', teileDatPl: 'Stücken', jedesTeil: 'Jedes Stück', geteilt: 'geteilt', weg: 'verschwunden',
    plus: (a, b) => `Rudi findet ${a} und ${b} Stück.`, minus: (a, b) => `Es sind ${a} Stück da, ${b} davon frisst Rudi.`, nennerMax: 20,
  }),
});

const kuppel = szene('Kuppel der Sternwarte', {
  'M05-WIN-01': satz('Das große Fernrohr wird gedreht. Die Skizze zeigt den Drehwinkel.', 'Frau Okular stellt das Fernrohr auf einen neuen Stern ein und zeichnet den Winkel dazu auf.'),
  'M05-WIN-02': satz('Zwei Streben der Kuppel kreuzen sich. Die Skizze zeigt ihre Winkel.', 'In der Halterung des Fernrohrs kreuzen sich zwei Streben.'),
});

// ---------------------------------------------------------------------------
// Achsenburg
// ---------------------------------------------------------------------------

const apotheke = szene('Apotheke', {
  'M05-GRO-02': umrechnen([
    { einheiten: ['mg', 'g'], bereich: [100, 50000, 'mg'], satz: (a) => `Für eine Salbe werden ${a} Wirkstoff abgewogen.` },
    { einheiten: masse, bereich: [100, 5000, 'g'], satz: (a) => `Eine Lieferung Kräutertee wiegt ${a}.` },
    { einheiten: hohl, bereich: [10, 5000, 'mℓ'], satz: (a) => `In der Vorratsflasche sind ${a} Hustensaft.` },
    { einheiten: zeit, bereich: [1, 90, 'min'], satz: (a) => `Eine Salbe muss ${a} abkühlen.` },
    { einheiten: ['ct', '€'], bereich: [50, 5000, 'ct'], satz: (a) => `Eine Packung Pflaster kostet ${a}.` },
  ]),
  'M05-GRO-01': einheitWaehlen({
    dinge: {
      mg: ['Eine kleine Tablette wiegt etwa 200 …'], g: ['Eine Tube Salbe wiegt etwa 50 …'], kg: ['Ein Karton mit Teepackungen wiegt etwa 3 …'],
      mm: ['Eine Tablette ist etwa 4 … dick.'], cm: ['Ein Pflasterstreifen ist etwa 7 … lang.'], m: ['Der Verkaufstresen ist etwa 3 … lang.'],
      'mℓ': ['Ein Löffel Hustensaft fasst etwa 5 …'], 'ℓ': ['Eine Flasche destilliertes Wasser fasst etwa 1 …'],
      s: ['Das Aufkleben eines Pflasters dauert etwa 10 …'], min: ['Eine Beratung dauert etwa 5 …'], h: ['Die Apotheke hat samstags etwa 4 … geöffnet.'], d: ['Eine Packung mit 10 Tabletten reicht bei einer Tablette am Tag etwa 10 …'],
      ct: ['Eine einzelne Halstablette kostet etwa 20 …'], '€': ['Eine Packung Hustenbonbons kostet etwa 3 …'],
    },
    angabe: (a) => `Auf einem Etikett in der Apotheke steht die Angabe ${a}.`,
  }),
});

const rittersaal = szene('Rittersaal', {
  'M05-GEO-01': umfang('m',
    (a, b) => `Der rechteckige Rittersaal ist auf dem alten Plan ${a} lang und ${b} breit. Ringsum läuft eine Holzleiste; die Türen werden nicht abgezogen. Wie lang ist die Leiste?`,
    (a) => `Das quadratische Turmzimmer hat die Seitenlänge ${a}. Ringsum läuft eine Holzleiste; die Tür wird nicht abgezogen. Wie lang ist die Leiste?`, [4, 20]),
  'M05-GEO-02': flaeche('m',
    (a, b) => `Der rechteckige Rittersaal ist ${a} lang und ${b} breit. Er bekommt neue Dielen.`,
    (a) => `Das quadratische Turmzimmer hat die Seitenlänge ${a}. Es bekommt neue Dielen.`, [4, 20]),
  'M05-GEO-03': kaestchen('dm', (k) => `Der Boden vor dem Kamin ist mit quadratischen Steinplatten belegt. Jedes Kästchen der Abbildung ist eine Platte mit der Kantenlänge ${k}. Bestimme den Flächeninhalt der belegten Fläche.`),
});

const verlies = szene('Burgverlies', {
  'M05-INT-02': vorrat('der Kerzenvorrat', 'Kerzen', (n, k) => `In ${n} dunklen Zellen werden je ${stk(k, 'Kerze', 'Kerzen')} aufgestellt.`),
  'M06-ALG-01': satz('In die Wand des Verlieses ist ein Rechenrätsel geritzt.', 'Das Zahlenschloss an der alten Tür rechnet mit einem Term.'),
  'M06-ALG-03': satz('Das Zahlenschloss im Verlies öffnet sich mit der Lösung einer Gleichung.', 'Neben der schweren Tür ist eine Gleichung in den Stein geritzt.'),
});

const seilbahn = szene('Standseilbahn', {
  'M05-DAT-03': kontextwahl({ temperatur: 'An der Talstation hängt ein Thermometer. Herr Seil hat an einem Apriltag mitgeschrieben.' }),
  'M06-PROP-02': dreisatz([
    preis('Fahrkarte', 'Fahrkarten', 'eine Fahrkarte', 'eine Fahrkarte', [1, 6]),
    dauer('Fahrt', 'Fahrten', 'eine Fahrt', 'eine Fahrt', [0.75, 6], 'Jede Fahrt der Standseilbahn dauert gleich lang.'),
    gewicht('Rucksack', 'Rucksäcke', 'ein Rucksack', 'einen Rucksack', [1, 10]),
    laenge('Seilstück', 'Seilstücke', 'ein Seilstück', 'ein Seilstück', [0.5, 10], 'Alle Seilstücke sind gleich lang.'),
  ]),
});

const kelter = szene('Alte Weinpresse', {
  'M05-GRO-05': dreisatz([
    inhalt('Korb Trauben', 'Körbe Trauben', 'ein Korb Trauben', 'einen Korb Trauben', 'Saft', [1, 12], 'Jeder Korb Trauben gibt gleich viel Saft.'),
    gewicht('Korb Trauben', 'Körbe Trauben', 'ein Korb Trauben', 'einen Korb Trauben', [2, 25]),
    arbeitszeit('Korb Trauben', 'Körbe Trauben', 'einen Korb Trauben', [2, 20], 'Die Presse braucht für jeden Korb gleich lange.'),
    preis('Flasche Traubensaft', 'Flaschen Traubensaft', 'eine Flasche Traubensaft', 'eine Flasche Traubensaft', [2, 5]),
  ]),
  'M05-GRO-02': umrechnen([
    { einheiten: hohl, bereich: [250, 20000, 'mℓ'], satz: (a) => `Aus der Presse sind ${a} Traubensaft geflossen.` },
    { einheiten: ['ℓ', 'hℓ'], bereich: [100, 5000, 'ℓ'], satz: (a) => `Das große Saftfass fasst ${a}.` },
    { einheiten: ['kg', 't', 'g'], bereich: [1, 5000, 'kg'], satz: (a) => `Heute wurden ${a} Trauben angeliefert.` },
    { einheiten: laengen, bereich: [100, 1000, 'cm'], satz: (a) => `Der große Balken der Presse ist ${a} lang.` },
    { einheiten: zeit, bereich: [5, 600, 'min'], satz: (a) => `Das Pressen dauert ${a}.` },
  ]),
});

const spiegel = szene('Spiegelkabinett', {
  'M06-SYM-01': satz('Im Spiegelkabinett steht ein Punkt vor dem Spiegel. In der Skizze ist der Spiegel die Achse.', 'Herr Reflex erklärt sein Kabinett mit der Achsenspiegelung.'),
  'M06-SYM-02': satz('Über dem Eingang des Spiegelkabinetts hängen Spiegel in verschiedenen Formen.', 'Ein Spiegel passt genau auf sein Spiegelbild, wenn er eine Symmetrieachse hat.'),
});

const dosenwerfen = szene('Dosenwerfen', fuer(['M05-INT-01', 'M05-INT-03'], ganzzahl({
  ...skala(-60, 100,
    (a, b) => `Beim Dosenwerfen hat Mina einen Punktestand von ${vz(a)}. Im nächsten Wurf ${b > 0 ? `gewinnt sie ${stk(b, 'Punkt', 'Punkte')} dazu` : `bekommt sie ${stk(-b, 'Strafpunkt', 'Strafpunkte')}; Strafpunkte werden abgezogen`}. Wie viele Punkte hat sie danach?`,
    (a, b) => `Beim Dosenwerfen hat Mina einen Punktestand von ${vz(a)} und Ben einen von ${vz(b)}. Um wie viele Punkte liegt Mina vorne?`),
  startPlus: (s, n, je) =>
    `Beim Dosenwerfen hat Ben einen Punktestand von ${vz(s)}. Er trifft ${n}-mal eine ${je > 0 ? 'blaue Dose' : 'rote Strafdose'} und bekommt dafür jedes Mal ${vz(je)} ${Math.abs(je) === 1 ? 'Punkt' : 'Punkte'}. Wie viele Punkte hat er danach?`,
  startMinus: (s, n, je) => `Beim Dosenwerfen hat Ben einen Punktestand von ${vz(s)}. Er wirft ${n}-mal daneben und verliert jedes Mal ${stk(je, 'Punkt', 'Punkte')}. Wie viele Punkte hat er danach?`,
})));

const zuckerwatte = szene('Zuckerwatte', {
  'M05-GRO-05': dreisatz([
    preis('Zuckerwatte', 'Portionen Zuckerwatte', 'eine Portion Zuckerwatte', 'eine Portion Zuckerwatte', [2, 5]),
    arbeitszeit('Portion Zuckerwatte', 'Portionen Zuckerwatte', 'eine Portion Zuckerwatte', [1, 5], 'Jede Portion braucht gleich lange.'),
    gewicht('Sack Zucker', 'Säcke Zucker', 'ein Sack Zucker', 'einen Sack Zucker', [1, 25]),
  ]),
  'M06-FRAC-01': bruch({
    einGanzes: 'Eine Packung Zucker', jedesGanze: 'Jede Packung', desGanzen: 'der Packung', ganzePl: 'Packungen', teilePl: 'Portionen', teileDatPl: 'Portionen', jedesTeil: 'Jede Portion', geteilt: 'aufgeteilt', weg: 'verbraucht',
    plus: (a, b) => `Es liegen ${a} und ${b} Portionen bereit.`, minus: (a, b) => `Von ${a} Portionen werden ${b} verbraucht.`, nennerMax: 24,
  }),
});

const messeStaende = szene('Messehalle: Stände', {
  'M05-GEO-02': flaeche('m',
    (a, b) => `Ein rechteckiger Messestand ist ${a} lang und ${b} breit. Die Miete richtet sich nach der Fläche.`,
    (a) => `Ein quadratischer Messestand hat die Seitenlänge ${a}. Die Miete richtet sich nach der Fläche.`, [2, 15]),
  'M05-GEO-03': kaestchen('m', (k) => `Ein Messestand wird mit quadratischen Teppichstücken ausgelegt. Jedes Kästchen der Abbildung ist ein Teppichstück mit der Kantenlänge ${k}. Bestimme den Flächeninhalt des Stands.`),
});

const messeKabel = szene('Messehalle: Kabel und Bühnen', {
  'M05-GEO-01': umfang('m',
    (a, b) => `Um eine rechteckige Bühne, ${a} lang und ${b} breit, wird eine Lichterkette gelegt. Wie lang muss sie sein?`,
    (a) => `Um eine quadratische Bühne mit der Seitenlänge ${a} wird eine Lichterkette gelegt. Wie lang muss sie sein?`, [3, 20]),
  'M05-GRO-03': rechnen([{
    einheiten: ['m', 'dm', 'cm'],
    bereich: [0.5, 1000, 'm'],
    summe: (a, b) => `Zwei Kabel sind ${a} und ${b} lang. Wie lang sind sie zusammen?`,
    differenz: (a, b) => `Auf einer Rolle sind ${a} Kabel. ${b} werden abgeschnitten. Wie viel Kabel bleibt auf der Rolle?`,
    vielfaches: (a, f) => `Für jede Lampe braucht Frau Traverse ${a} Kabel. Wie viel Kabel braucht sie für ${f} Lampen?`,
    teilung: (a, d) => `${a} Kabel werden in ${d} gleich lange Stücke geschnitten. Wie lang ist ein Stück?`,
  }, {
    einheiten: ['€'],
    bereich: [1, 5000, '€'],
    summe: (a, b) => `Frau Traverse kauft Klebeband für ${a} und Kabel für ${b}. Wie viel ist das zusammen?`,
    differenz: (a, b) => `Für Kabel sind ${a} eingeplant. ${b} sind schon ausgegeben. Wie viel ist noch übrig?`,
    vielfaches: (a, f) => `Eine Lampe kostet ${a} Miete. Wie viel kosten ${f} Lampen?`,
    teilung: (a, d) => `${d} gleiche Lampen kosten zusammen ${a} Miete. Wie viel kostet eine Lampe?`,
  }, {
    einheiten: ['min', 'h', 's'],
    bereich: [1, 900, 'min'],
    summe: (a, b) => `Das Prüfen der Kabel dauert ${a}, das Prüfen der Lampen ${b}. Wie lange dauert beides zusammen?`,
    differenz: (a, b) => `Das Prüfen der Kabel dauert ${a}. ${b} sind schon geschafft. Wie lange dauert er noch?`,
    vielfaches: (a, f) => `Das Aufhängen einer Lampe dauert ${a}. Wie lange dauert es für ${f} Lampen nacheinander?`,
    teilung: (a, d) => `Für ${d} Lampen braucht Frau Traverse ${a}, für jede gleich lange. Wie lange braucht sie für eine Lampe?`,
  }]),
});

const messeZahlen = szene('Messehalle: Besucherzahlen', {
  'M05-DAT-01': umbenennen({
    freibad: { einleitung: 'Herr Balkendia hat eine Woche lang am Eingang gezählt.', ersatz: [['Besucher im Freibad', 'Besucher in Halle III']] },
    brezen: { einleitung: 'Auch am Messeimbiss führt Herr Balkendia Buch.', ersatz: [['Verkaufte Brezen', 'Verkaufte Brezen am Messeimbiss']] },
  }),
  'M05-DAT-02': umbenennen({
    pause: { einleitung: 'Herr Balkendia hat den Verkauf am Messeimbiss ausgewertet.', ersatz: [['Pausenverkauf am Montag', 'Verkauf am Messeimbiss'], ['Pausenbrote', 'Snacks'], ['Pausenbrot', 'Snack']] },
  }),
});

const kieswerk = szene('Kieswerk und Steinbruch', {
  'M05-GRO-03': rechnen([{
    einheiten: schwer,
    bereich: [100, 100000, 'kg'],
    summe: (a, b) => `Auf der Waage stehen zwei Ladungen mit ${a} und ${b}. Wie schwer sind sie zusammen?`,
    differenz: (a, b) => `Der Lkw darf ${a} laden. ${b} sind schon auf der Ladefläche. Wie viel darf noch dazu?`,
    vielfaches: (a, f) => `Eine Baggerschaufel fasst ${a}. Wie viel sind ${f} volle Schaufeln?`,
    teilung: (a, d) => `${a} werden in ${d} gleich schweren Ladungen abgefahren. Wie schwer ist eine Ladung?`,
  }, {
    einheiten: ['€'],
    bereich: [1, 5000, '€'],
    summe: (a, b) => `Ein Eimer Zierkies kostet ${a}, ein Eimer Sand ${b}. Wie viel kostet beides zusammen?`,
    differenz: (a, b) => `Ein Kunde hat ${a} dabei und kauft Steine für ${b}. Wie viel Geld bleibt übrig?`,
    vielfaches: (a, f) => `Ein Eimer Zierkies kostet ${a}. Wie viel kosten ${f} Eimer?`,
    teilung: (a, d) => `${d} Eimer Zierkies kosten zusammen ${a}. Wie viel kostet ein Eimer?`,
  }, {
    einheiten: ['min', 'h', 's'],
    bereich: [1, 900, 'min'],
    summe: (a, b) => `Das Beladen dauert ${a}, die Fahrt ${b}. Wie lange dauert beides zusammen?`,
    differenz: (a, b) => `Das Beladen des Lkw dauert ${a}. ${b} sind schon vorbei. Wie lange dauert es noch?`,
    vielfaches: (a, f) => `Eine Fahrt mit dem Lkw dauert ${a}. Wie lange dauern ${f} Fahrten?`,
    teilung: (a, d) => `${d} gleich lange Fahrten dauern zusammen ${a}. Wie lange dauert eine Fahrt?`,
  }]),
  'M06-PROP-02': dreisatz([
    gewicht('Sack Kies', 'Säcke Kies', 'ein Sack Kies', 'einen Sack Kies', [0.5, 30]),
    preis('Sack Kies', 'Säcke Kies', 'ein Sack Kies', 'einen Sack Kies', [1, 8]),
    dauer('Fahrt', 'Fahrten', 'eine Fahrt', 'eine Fahrt', [0.5, 30], 'Jede Fahrt mit dem Lkw dauert gleich lang.'),
    inhalt('Eimer', 'Eimer', 'ein Eimer', 'einen Eimer', 'Wasser', [0.25, 12], 'Zum Waschen der Steine sind alle Eimer gleich voll.'),
  ]),
  'M05-GRO-02': umrechnen([
    { einheiten: ['kg', 't', 'g'], bereich: [1, 40000, 'kg'], satz: (a) => `Ein Stein aus dem Steinbruch wiegt ${a}.` },
    { einheiten: laengen, bereich: [10, 1000, 'cm'], satz: (a) => `Eine Kante des Steinblocks ist ${a} lang.` },
    { einheiten: zeit, bereich: [1, 480, 'min'], satz: (a) => `Das Absägen eines Blocks dauert ${a}.` },
  ]),
});

const foerderband = szene('Förderband', {
  'M05-GRO-05': dreisatz([
    dauer('Umlauf', 'Umläufe', 'ein Umlauf', 'einen Umlauf', [1, 25], 'Das Förderband läuft immer gleich schnell.'),
    gewicht('Schaufel Kohle', 'Schaufeln Kohle', 'eine Schaufel Kohle', 'eine Schaufel Kohle', [1, 15]),
    laenge('Bandstück', 'Bandstücke', 'ein Bandstück', 'ein Bandstück', [1, 20], 'Alle Bandstücke sind gleich lang.'),
  ]),
  'M05-GRO-03': rechnen([{
    einheiten: schwer,
    bereich: [50, 100000, 'kg'],
    summe: (a, b) => `Das Förderband bringt am Vormittag ${a} und am Nachmittag ${b} Kohle nach oben. Wie viel ist das zusammen?`,
    differenz: (a, b) => `Heute sollen ${a} Kohle nach oben. ${b} sind schon oben. Wie viel fehlt noch?`,
    vielfaches: (a, f) => `Das Förderband bringt in jeder Stunde ${a} Kohle nach oben. Wie viel sind das in ${f} Stunden?`,
    teilung: (a, d) => `In ${d} Stunden bringt das Förderband ${a} Kohle nach oben, in jeder Stunde gleich viel. Wie viel ist das in einer Stunde?`,
  }, {
    einheiten: ['min', 'h', 's'],
    bereich: [1, 900, 'min'],
    summe: (a, b) => `Das Förderband läuft am Vormittag ${a} und am Nachmittag ${b}. Wie lange läuft es insgesamt?`,
    differenz: (a, b) => `Das Förderband soll heute ${a} laufen. ${b} sind schon vorbei. Wie lange läuft es noch?`,
    vielfaches: (a, f) => `Ein Umlauf des Förderbands dauert ${a}. Wie lange dauern ${f} gleich lange Umläufe?`,
    teilung: (a, d) => `${d} Umläufe des Förderbands dauern zusammen ${a}. Wie lange dauert ein Umlauf?`,
  }, {
    einheiten: ['m', 'dm', 'cm'],
    bereich: [0.5, 1000, 'm'],
    summe: (a, b) => `Zwei Bandstücke sind ${a} und ${b} lang. Wie lang sind sie zusammen?`,
    differenz: (a, b) => `Der Schacht ist ${a} tief. Der Förderkorb hängt schon ${b} tief. Wie weit ist es noch bis zum Boden?`,
    vielfaches: (a, f) => `Ein Bandstück ist ${a} lang. Wie lang sind ${f} Bandstücke zusammen?`,
    teilung: (a, d) => `Das Förderband ist ${a} lang und besteht aus ${d} gleich langen Stücken. Wie lang ist ein Stück?`,
  }]),
});

const buehne = szene('Bühne', {
  'M05-KOM-01': kombinieren({
    person: 'Frau Vorhang',
    tun: 'für die nächste Szene ein Bühnenbild und eine Musik auswählen',
    stufen: [stufe('Bühnenbild', 'Bühnenbilder', 'Wald', 'Schloss', 'Hafen', 'Markt'), stufe('Musik', 'Musikstücke', 'Walzer', 'Marsch', 'Tango', 'Ballade', 'Polka')],
  }),
  'M05-INT-02': vorrat('der Stuhlvorrat im Lager', 'Stühle', (n, k) => `Für ${n} Reihen vor der Bühne werden je ${stk(k, 'Stuhl', 'Stühle')} aus dem Lager geholt.`),
});

const requisiten = szene('Requisitenkeller', {
  'M05-KOM-01': kombinieren({
    person: 'Frau Fundus',
    tun: 'eine Verkleidung aus einem Hut und einem Mantel zusammenstellen',
    stufen: [stufe('Hut', 'Hüte', 'Zylinder', 'Strohhut', 'Krone', 'Helm'), stufe('Mantel', 'Mäntel', 'rot', 'schwarz', 'grün', 'golden', 'blau')],
  }),
  'M05-GRO-01': einheitWaehlen({
    dinge: {
      g: ['Ein falscher Bart wiegt etwa 20 …'], kg: ['Der Pappdrache wiegt etwa 12 …'], mm: ['Ein Knopf am Kostüm ist etwa 3 … dick.'], cm: ['Ein Zauberstab ist etwa 30 … lang.'], m: ['Der Bühnenvorhang ist etwa 5 … hoch.'],
      s: ['Ein schneller Hutwechsel dauert etwa 5 …'], min: ['Die Pause im Theater dauert etwa 20 …'], h: ['Eine Aufführung dauert etwa 2 …'], 'ℓ': ['Ein Farbeimer für das Bühnenbild fasst etwa 10 …'], 'mℓ': ['Ein Fläschchen Schminke enthält etwa 30 …'],
      '€': ['Eine Eintrittskarte kostet etwa 8 …'],
    },
    angabe: (a) => `Auf einer Requisitenkiste steht die Angabe ${a}.`,
  }),
});

const fliesen = szene('Fliesenhandel', {
  'M06-GEO-02': (() => {
    const t = (): string => 'Herr Fuge schneidet eine Fliese in Form eines Parallelogramms. Eine Seite und die zugehörige Höhe stehen unten. Berechne den Flächeninhalt der Fliese.';
    return figur('cm', { 'flaeche-a': t, 'flaeche-b': t });
  })(),
  'M06-GEO-04': diagonalen('Eine Fliese hat die Form eines Drachenvierecks.', 'Eine Fliese hat die Form einer Raute.'),
  'M06-SYM-01': satz('Jede Fliese im Mosaik hat auf der anderen Seite der Mittellinie ein Spiegelbild.', 'Frau Splitt überträgt einen Punkt des Mosaiks auf die andere Seite der Achse.'),
});

const uhrwerk = szene('Uhrwerk im Rathausturm', {
  'M05-GRO-02': umrechnen([
    { einheiten: zeit, bereich: [1, 1440, 'min'], satz: (a) => `Ein Zahnrad braucht für eine Umdrehung ${a}.` },
    { einheiten: ['h', 'd'], bereich: [12, 240, 'h'], satz: (a) => `Nach dem Aufziehen läuft das Uhrwerk ${a}.` },
    { einheiten: ['g', 'kg', 't'], bereich: [500, 2000000, 'g'], satz: (a) => `Ein Teil des Uhrwerks wiegt ${a}.` },
    { einheiten: laengen, bereich: [100, 4000, 'mm'], satz: (a) => `Der große Zeiger ist ${a} lang.` },
  ]),
  'M05-WIN-01': satz('Die beiden Zeiger der Turmuhr bilden einen Winkel. Die Skizze zeigt ihn.', 'Frau Unruh zeichnet die Stellung zweier Uhrzeiger auf.'),
});

/** Szenen der Welten 2 und 3 nach Kennung. */
export const SZENEN_WELTEN: Readonly<Record<string, Szene>> = {
  bank, hotel, bootsbau, wasserturm, losbude, sterne,
  aussichtsturm, gasthof, lokschuppen, sportfest, container, werft, geheimgang, brueckenkeller, kuppel,
  apotheke, rittersaal, verlies, seilbahn, kelter, spiegel, dosenwerfen, zuckerwatte, 'messe-staende': messeStaende, 'messe-kabel': messeKabel, 'messe-zahlen': messeZahlen,
  kieswerk, foerderband, buehne, requisiten, fliesen, uhrwerk,
};
