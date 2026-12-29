// Lehrkraft-Aufträge der Stufen 2 und 3 (MS-4, M-E11 bis M-E15, docs/mathe/MISSIONEN_ZAHLENHEIM.md Abschnitt 6).
// Stufe 2: alle Familien mit Hauptbezug auf Generatorniveau 2, alle Varianten. Stufe 3: dieselben Familien auf
// Generatorniveau 3, aufgeteilt in vernetzende und übrige Varianten (Variantenfilter E-01a); mindestens die Hälfte der
// Aufgaben ist vernetzend (E-01b). Die Einstufung `VERNETZUNG` ist ein Vorschlag zur Bestätigung durch den Game Director
// (M-E15), vom Game Director bestätigt. Seit M-F6 (17.12.2026) sind alle Rezepte abgenommen und angeboten; Titel wie
// Stufe 1, Beschreibungen sind Entwürfe.

import type { GeneratorId } from '../math/types';
import type { MissionRecipe, MissionStage, RecipeEntry } from './types';

/** Varianten des Generatorniveaus 3 je Familie: vernetzend (mehrere Verfahren in einer Aufgabe) und übrige. */
export interface Vernetzung {
  readonly vernetzend: readonly string[];
  readonly uebrige: readonly string[];
}

/** Einstufung der Niveau-3-Varianten (Vorschlag, M-E15; Begründungen in docs/mathe/MISSIONEN_ZAHLENHEIM.md 6.3). */
export const VERNETZUNG: Readonly<Partial<Record<GeneratorId, Vernetzung>>> = {
  'M05-INT-01': { vernetzend: [], uebrige: ['kette'] },
  'M05-INT-02': { vernetzend: [], uebrige: ['kette'] },
  'M05-INT-03': { vernetzend: ['klammern-produkt', 'klammer-division', 'klammer-produkt-minus'], uebrige: [] },
  'M06-FRAC-01': { vernetzend: ['kuerzen-und-erweitern'], uebrige: [] },
  'M06-FRAC-02': { vernetzend: [], uebrige: ['drei-brueche-standard', 'drei-brueche-integer', 'drei-brueche-zero'] },
  'M06-FRAC-03': { vernetzend: ['punkt-vor-strich', 'klammer-produkt', 'klammer-quotient'], uebrige: [] },
  'M05-GRO-01': { vernetzend: ['groesste', 'kleinste'], uebrige: [] },
  'M05-GRO-02': { vernetzend: ['sachkontext', 'gemischte-einheiten'], uebrige: [] },
  'M05-GRO-03': { vernetzend: ['tabelle', 'mehrschrittig'], uebrige: [] },
  'M05-GRO-04': { vernetzend: ['karte-mehrschrittig', 'vergroesserung'], uebrige: ['massstab-vergroesserung'] },
  'M05-GRO-05': { vernetzend: ['dreisatz-einheiten'], uebrige: ['dreisatz-tabelle'] },
  'M05-GEO-01': { vernetzend: ['zaun-einheiten', 'l-form-umfang'], uebrige: ['l-form-zerlegt'] },
  'M05-GEO-02': { vernetzend: ['umrechnung-flaeche', 'einheiten-gemischt', 'sachaufgabe-fliesen'], uebrige: [] },
  'M05-GEO-03': { vernetzend: ['ergaenzung', 'aussparung', 'sachaufgabe-grundstueck'], uebrige: [] },
  'M06-GEO-01': { vernetzend: ['einheiten-umrechnung'], uebrige: ['angaben-auswaehlen', 'hoehe-ausserhalb'] },
  'M06-GEO-02': { vernetzend: ['einheiten-umrechnung'], uebrige: ['seiten-hoehen-auswahl', 'zweites-paar'] },
  'M06-GEO-03': { vernetzend: ['umkehr-mit-einheiten', 'einheiten-umrechnung'], uebrige: ['seite-aus-beziehung'] },
  'M06-GEO-04': { vernetzend: ['sachaufgabe-einheiten'], uebrige: ['teilstrecken-drachenviereck', 'teilstrecken-raute'] },
  'M06-GEO-05': { vernetzend: ['aussparung-dreieck', 'giebelwand-einheiten', 'drei-teilfiguren'], uebrige: [] },
  'M06-GEO-06': { vernetzend: ['wuerfel-umrechnung', 'quader-netz-einheiten'], uebrige: ['karton-sachaufgabe'] },
  'M06-ALG-01': { vernetzend: ['geometrie-zusammenhang', 'darstellungswechsel'], uebrige: ['termwert-mehrfach', 'wertetabelle'] },
  'M06-ALG-02': { vernetzend: [], uebrige: ['gegenbeispiel', 'rechengesetze-kombinieren', 'fehler-erkennen'] },
  'M06-ALG-03': { vernetzend: ['zahlraetsel', 'sachaufgabe-ticket', 'sachaufgabe-fass', 'sachaufgabe-kiste'], uebrige: [] },
  'M06-PROP-01': { vernetzend: [], uebrige: ['aussage-beurteilen', 'graph-auswahl', 'fehlerhafte-tabelle'] },
  'M06-PROP-02': { vernetzend: ['dreisatz-einheiten', 'verhaeltnisgleichung-sachkontext'], uebrige: ['dreisatz-tabelle'] },
  // MS-6: Frau Zufall und Herr Winkel (Familien aus ZW-1 bis ZW-3, docs/mathe/TASK_GENERATORS.md).
  'M05-DAT-01': { vernetzend: ['spannweite'], uebrige: ['zwischenwert'] },
  'M05-DAT-02': { vernetzend: ['gesamt-aus-teil', 'unterschied-anzahl'], uebrige: [] },
  'M05-DAT-03': { vernetzend: ['abnahme'], uebrige: ['zwischenwert'] },
  'M05-DAT-04': { vernetzend: ['aus-text'], uebrige: [] },
  'M05-KOM-01': { vernetzend: [], uebrige: ['baum-ohne-wiederholung', 'plaetze', 'ziffern-drei', 'ziffern-zwei'] },
  'M05-FIG-01': { vernetzend: [], uebrige: ['anzahl-wahr'] },
  'M05-FIG-02': { vernetzend: [], uebrige: ['punkt-mit-abstand', 'schreibweise-verneinung'] },
  'M05-FIG-03': { vernetzend: ['mittelpunktabstand'], uebrige: ['reihe'] },
  'M05-FIG-04': { vernetzend: ['dreieck-seiten-und-winkel'], uebrige: [] },
  'M05-WIN-01': { vernetzend: [], uebrige: ['bezeichnung-ueberstumpf', 'passende-groesse'] },
  'M05-WIN-02': { vernetzend: ['bedingung-summe', 'bedingung-unterschied', 'bedingung-vielfaches'], uebrige: [] },
  'M05-KOS-01': { vernetzend: ['rechteck-ergaenzen'], uebrige: ['verschieben'] },
  'M06-SYM-01': { vernetzend: ['achse-diagonal'], uebrige: ['laengentreue', 'winkeltreue'] },
  'M06-SYM-02': { vernetzend: ['achsen-lage'], uebrige: ['keine-achse'] },
  'M06-KON-01': { vernetzend: [], uebrige: ['reihenfolge'] },
  'M06-PROP-03': { vernetzend: [], uebrige: ['rabatt', 'fuellstand', 'preissteigerung', 'personengruppe', 'sportstatistik'] },
  // W2-6: Termstadt, Jahrgangsstufe 7 (Einstufung vorläufig, nicht vom Game Director bestätigt).
  'M07-POT-01': { vernetzend: ['summe-potenzen'], uebrige: ['bruch-negativer-exponent', 'negative-basis-negativer-exponent'] },
  'M07-POT-02': { vernetzend: ['geschickt-rechnen', 'gesetze-kombinieren'], uebrige: ['produkt-potenzieren'] },
  'M07-ZEH-01': { vernetzend: ['groesste-groesse'], uebrige: ['zwischen-vorsilben'] },
  'M07-ZEH-02': { vernetzend: ['umrechnen-vorsilben', 'stapel'], uebrige: ['komma-zehnerpotenz'] },
  'M07-PAR-01': { vernetzend: ['parallelogramm-umfang'], uebrige: ['aussage-falsch'] },
  'M07-VEK-01': { vernetzend: ['parallelogramm-ergaenzen'], uebrige: ['verschiebung-umkehren'] },
  'M07-VEK-02': { vernetzend: ['dreieck-bild', 'endpunkt-aus-mittelpunkt'], uebrige: [] },
  'M07-DET-01': { vernetzend: ['grundstueck', 'viereck-zerlegen'], uebrige: [] },
  'M07-WIN-01': { vernetzend: ['dreieck-und-parallele'], uebrige: ['parallelitaet-pruefen'] },
  'M07-WIN-02': { vernetzend: ['winkel-gleichung'], uebrige: ['gleichschenkliges-dreieck'] },
  'M07-ORT-01': { vernetzend: [], uebrige: ['sachproblem-bereich', 'winkelhalbierendenpaar'] },
  'M07-ORT-02': { vernetzend: ['thaleskreis-radius', 'sehne-mittelpunktswinkel'], uebrige: [] },
  'M07-ALG-01': { vernetzend: ['zusammenfassen-termwert'], uebrige: ['klammer-potenzieren', 'terme-multiplizieren'] },
  'M07-ALG-02': { vernetzend: ['sachaufgabe-gleichung'], uebrige: ['gleichung-bruchloesung'] },
  'M07-ALG-03': { vernetzend: ['sachaufgabe-ungleichung'], uebrige: ['inversionsgesetz-zwei-schritte'] },
  'M07-ALG-04': { vernetzend: ['sachaufgabe-anteil', 'bruch-beidseitig'], uebrige: [] },
  'M07-PRO-01': { vernetzend: ['zwei-aenderungen'], uebrige: ['ohne-mehrwertsteuer'] },
  'M07-ZIN-01': { vernetzend: ['kapital-aus-endbetrag', 'angebote-vergleichen'], uebrige: [] },
  'M07-IND-01': { vernetzend: ['hyperbel-produkt'], uebrige: ['zuordnungsart'] },
  'M07-IND-02': { vernetzend: ['rest-des-vorrats', 'busfahrt'], uebrige: [] },
  'M07-DAT-01': { vernetzend: ['mittel-haeufigkeitstabelle', 'fehlender-wert'], uebrige: ['zentralwert-gerade-anzahl'] },
  'M07-DAT-02': { vernetzend: ['gekuerzte-achse', 'mittel-mit-neuem-wert'], uebrige: [] },
  // W3-5 und W4-5: Jgst. 8 und 9 (abgenommen, LA-F1).
  'M08-DRE-01': { vernetzend: ['laengste-seite-aus-winkeln'], uebrige: ['kongruenz-pruefen'] },
  'M08-DRE-02': { vernetzend: ['reihenfolge', 'dritter-winkel-zuerst'], uebrige: [] },
  'M08-VIE-01': { vernetzend: ['seite-aus-umfang'], uebrige: ['wahre-aussage'] },
  'M08-RAU-01': { vernetzend: ['kanten-im-bild'], uebrige: ['verzerrungsmassstab'] },
  'M08-POT-01': { vernetzend: ['exponent-gesucht', 'negativer-exponent'], uebrige: ['fehlender-faktor'] },
  'M08-ALG-01': { vernetzend: ['vereinfachen-und-einsetzen'], uebrige: ['klammer-in-klammer'] },
  'M08-GLE-01': { vernetzend: ['mit-binomischer-formel'], uebrige: ['sonderfall'] },
  'M08-BIN-01': { vernetzend: ['flaeche-als-term'], uebrige: ['koeffizient-gesucht'] },
  'M08-BIN-02': { vernetzend: ['geschickt-rechnen'], uebrige: ['glied-ergaenzen', 'hohe-potenzen'] },
  'M08-EXT-01': { vernetzend: ['groesste-flaeche'], uebrige: ['ergaenzung-mit-faktor'] },
  'M08-BRG-01': { vernetzend: ['zwei-nenner', 'loesung-ausgeschlossen'], uebrige: [] },
  'M08-FKT-01': { vernetzend: ['vorschrift-zur-tabelle'], uebrige: ['indirekte-zuordnung'] },
  'M08-GER-01': { vernetzend: ['fehlende-koordinate', 'orthogonal'], uebrige: [] },
  'M08-DAT-01': { vernetzend: ['tafel-aus-text', 'gewinnchance'], uebrige: [] },
  'M08-HFK-01': { vernetzend: ['gesamtzahl-gesucht', 'zwei-serien'], uebrige: [] },
  'M09-ZAH-01': { vernetzend: [], uebrige: ['wahre-aussage'] },
  'M09-WUR-01': { vernetzend: ['gleichung-umstellen'], uebrige: ['anzahl-der-loesungen'] },
  'M09-WUR-02': { vernetzend: ['radizieren-und-zusammenfassen'], uebrige: ['mit-variablen'] },
  'M09-STR-01': { vernetzend: ['abstand-urpunkt-bildpunkt'], uebrige: ['bildpunkt'] },
  'M09-STR-02': { vernetzend: ['schattenlaenge', 'flussbreite'], uebrige: [] },
  'M09-FLA-01': { vernetzend: ['plan-und-wirklichkeit'], uebrige: ['faktor-aus-flaechen'] },
  'M09-PYT-01': { vernetzend: ['leiter', 'gleichschenkliges-dreieck', 'raute-diagonalen'], uebrige: [] },
  'M09-PYT-02': { vernetzend: ['kuerzeste-strecke', 'kathete-gesucht'], uebrige: [] },
  'M09-RAU-01': { vernetzend: ['pyramide-seitenhoehe', 'kante-aus-raumdiagonale'], uebrige: [] },
  'M09-VEK-01': { vernetzend: ['gerade-der-schar', 'umfang-im-koordinatensystem'], uebrige: [] },
  'M09-TRI-01': { vernetzend: ['anderes-verhaeltnis', 'steigungswinkel'], uebrige: ['winkel-gesucht'] },
  'M09-KRE-01': { vernetzend: ['kreisring', 'flaeche-aus-umfang'], uebrige: ['radius-gesucht'] },
  'M09-KRE-02': { vernetzend: ['segment', 'zusammengesetzte-figur'], uebrige: ['winkel-gesucht'] },
  'M09-LIN-01': { vernetzend: ['nullstelle-berechnen', 'tarife-vergleichen'], uebrige: ['punkt-auf-gerade'] },
  'M09-LIN-02': { vernetzend: ['gerade-durch-zwei-punkte', 'lot-durch-punkt'], uebrige: [] },
  'M09-LGS-01': { vernetzend: ['eintrittspreise', 'einsetzen-mit-umstellen'], uebrige: [] },
  'M09-LGS-02': { vernetzend: ['zahlenraetsel'], uebrige: ['parameter-gesucht'] },
  'M09-WKT-01': { vernetzend: ['schaetzwert-nutzen', 'fehlende-kugeln'], uebrige: ['bester-schaetzwert'] },
  'M09-WKT-02': { vernetzend: ['anteil-vom-anteil', 'lose-hinzufuegen'], uebrige: [] },
  // GK-2 bis GK-6: Grundwissensfamilien (mit den Prüfvorlagen abgenommen, GK-F1).
  'M05-GW-01': { vernetzend: ['worte-verschachtelt', 'fehlender-teil'], uebrige: ['menge-zaehlen'] },
  'M05-GW-02': { vernetzend: ['eckige-klammer', 'potenz-vor-punkt', 'klammer-quadrat'], uebrige: [] },
  'M05-GW-03': { vernetzend: ['ueberschlag'], uebrige: ['kleinste-groesste-zahl'] },
  'M05-GW-04': { vernetzend: ['zwei-bedingungen'], uebrige: ['primzahlen-zaehlen'] },
  'M05-GW-05': { vernetzend: ['drei-produkte'], uebrige: ['dividend-zerlegen', 'produkt-zerlegen'] },
  'M05-GW-06': { vernetzend: ['betrag-einer-summe', 'mit-betraegen-rechnen'], uebrige: ['mitte'] },
  'M05-GW-07': { vernetzend: [], uebrige: ['vier-glieder', 'eckige-klammer'] },
  'M05-GW-08': { vernetzend: [], uebrige: ['schraegbild-auswaehlen', 'fehler-im-schraegbild'] },
  'M05-GW-09': { vernetzend: ['becher-fuellen', 'hohlmasse-ordnen'], uebrige: ['tage-in-jahre-und-tage'] },
  'M05-GW-10': { vernetzend: ['anzahl-schaetzen'], uebrige: [] },
  'M05-GW-11': { vernetzend: ['rechteck-ergaenzen', 'parallelogramm-ergaenzen'], uebrige: [] },
  'M05-GW-12': { vernetzend: ['fehlenden-wert-aus-vergleich'], uebrige: ['fehler-im-diagramm'] },
  'M05-GW-13': { vernetzend: ['gemischt-addieren'], uebrige: ['in-dezimalzahl'] },
  'M06-GW-01': { vernetzend: ['kuerzen-und-umwandeln'], uebrige: ['sachaufgabe-stuecke', 'quotient-als-gemischte-zahl'] },
  'M06-GW-02': { vernetzend: [], uebrige: ['ordnen', 'negative-vergleichen', 'bruch-dazwischen'] },
  'M06-GW-03': { vernetzend: ['sachaufgabe-gemischt'], uebrige: ['negative-brueche-mal', 'gemischt-negativ', 'negative-brueche-durch'] },
  'M06-GW-04': { vernetzend: ['operatorkette', 'anteil-vom-anteil', 'ganzes-aus-dem-rest'], uebrige: [] },
  'M06-GW-05': { vernetzend: [], uebrige: ['dezimalzahlen-ordnen', 'entbuendeln'] },
  'M06-GW-06': { vernetzend: ['nicht-gleichwertig'], uebrige: ['mehr-als-hundert-prozent', 'dezimalzahl-in-gemischte-zahl'] },
  'M06-GW-07': { vernetzend: [], uebrige: ['periodisch-vergleichen', 'gemischt-periodisch-in-bruch', 'periodisch-in-bruch'] },
  'M06-GW-08': { vernetzend: [], uebrige: ['falsch-gerundet', 'kleinste-zahl'] },
  'M06-GW-09': { vernetzend: ['sachaufgabe-abfuellen'], uebrige: ['komma-setzen', 'negative-dezimalzahlen', 'quotient-mit-komma'] },
  'M06-GW-10': { vernetzend: ['gesucht-bestimmen'], uebrige: ['prozentsatz-ueber-hundert', 'grundwert-dezimalprozent'] },
  'M06-GW-11': { vernetzend: ['preisstaffel-vergleich', 'mischung-gesamtmenge'], uebrige: ['verhaeltnisgleichung-dezimal'] },
  'M06-GW-12': { vernetzend: ['gefaess-fuellen'], uebrige: ['kubikkilometer', 'gemischte-raumangabe'] },
  'M06-GW-13': { vernetzend: ['oberflaeche-zusammengesetzt', 'volumen-zusammengesetzt', 'wasserstand'], uebrige: [] },
  'M06-GW-14': { vernetzend: ['vieleck-mit-drei-dreiecken', 'seite-aus-mittellinie'], uebrige: [] },
  'M06-GW-15': { vernetzend: ['schraege-achse'], uebrige: ['dreieck-spiegeln'] },
  'M06-GW-16': { vernetzend: ['konstruktion-anwenden'], uebrige: ['schritte-ordnen-lot'] },
  'M06-GW-17': { vernetzend: ['wertepaare-ablesen', 'term-zur-grafik'], uebrige: ['wertetabelle-rational'] },
  'M06-GW-18': { vernetzend: [], uebrige: ['gegenbeispiel-angeben', 'faktor-ausklammern', 'klammer-ausmultiplizieren'] },
  'M06-GW-19': { vernetzend: ['gleichung-ergaenzen'], uebrige: ['loesungsmenge-multiplikation', 'aequivalenzumformung'] },
  // LA-2: Begründungen mit Lücken (abgenommen, LA-F1).
  'M06-BEG-01': { vernetzend: [], uebrige: ['faktor-ausklammern', 'gegenbeispiel-und-werte'] },
  'M06-BEG-02': { vernetzend: [], uebrige: ['fehler-in-der-tabelle'] },
  // BU: Aufgabentypen aus dem Buchabgleich, fachlich abgenommen (BU-F1).
  'M06-FEH-01': { vernetzend: [], uebrige: ['klammer-nach-minus', 'punkt-vor-strich'] },
  'M06-FEH-02': { vernetzend: [], uebrige: ['quaderoberflaeche', 'trapezflaeche'] },
  'M05-RUE-01': { vernetzend: ['kontostand-am-anfang'], uebrige: ['rueckwaertskette'] },
  'M05-ALT-01': { vernetzend: ['spaetestens-losgehen'], uebrige: [] },
  'M06-ALT-01': { vernetzend: ['rabatt-auf-rabatt'], uebrige: [] },
  'M06-MUS-01': { vernetzend: ['platten-mit-rand', 'tarif-ab-wann'], uebrige: [] },
};

/** Stufe-2-Pool: alle Familien auf Generatorniveau 2, alle Varianten. */
export const stufe2Pool = (ids: readonly GeneratorId[]): RecipeEntry[] => ids.map((generatorId) => ({ generatorId, generatorLevel: 2 }));

/**
 * Stufe-3-Pool: je Familie ein Eintrag für die vernetzenden Varianten (`vernetzend: true`) und einer für die übrigen.
 * Ein Filter entfällt, wenn ein Eintrag alle Niveau-3-Varianten der Familie umfasst (bisheriges Generatorverhalten).
 */
export function stufe3Pool(ids: readonly GeneratorId[]): RecipeEntry[] {
  return ids.flatMap((generatorId): RecipeEntry[] => {
    const v = VERNETZUNG[generatorId];
    if (v === undefined) throw new Error(`Keine Vernetzungseinstufung für ${generatorId}`);
    const entries: RecipeEntry[] = [];
    if (v.vernetzend.length > 0) {
      entries.push({ generatorId, generatorLevel: 3, ...(v.uebrige.length > 0 ? { variants: v.vernetzend } : {}), vernetzend: true });
    }
    if (v.uebrige.length > 0) {
      entries.push({ generatorId, generatorLevel: 3, ...(v.vernetzend.length > 0 ? { variants: v.uebrige } : {}) });
    }
    return entries;
  });
}

interface Auftrag {
  readonly lehrkraft: string;
  readonly topicId: MissionRecipe['topicId'];
  readonly title: string;
  readonly familien: readonly GeneratorId[];
  readonly beschreibung: Readonly<Record<2 | 3, string>>;
}

const AUFTRAEGE: readonly Auftrag[] = [
  {
    // MS-5: zusätzlich die neue Familie M06-FRAC-03 (M-E14), nicht abgenommen.
    lehrkraft: 'frau-bruchmann',
    topicId: 'RS-M6-LB1',
    title: 'Bruchrechnung',
    familien: [
      'M06-FRAC-01', 'M06-FRAC-02', 'M06-FRAC-03',
      'M06-GW-01', 'M06-GW-02', 'M06-GW-03', 'M06-GW-04', 'M06-FEH-01',
    ],
    beschreibung: {
      2: 'Frau Bruchmann legt nach: ungleichnamige Brüche addieren und subtrahieren, Brüche multiplizieren und dividieren und Anteile von Anteilen berechnen. Dazu kommen gemischte Zahlen und Anteile.',
      3: 'Frau Bruchmann hat Rechenketten für Profis: drei Brüche auf einmal, Klammern und Punkt vor Strich mit Brüchen. Dazu kommen gemischte Zahlen und Anteile.',
    },
  },
  {
    lehrkraft: 'herr-ziffer',
    topicId: null,
    title: 'Ganze Zahlen',
    familien: [
      'M05-INT-01', 'M05-INT-02', 'M05-INT-03',
      'M05-GW-01', 'M05-GW-02', 'M05-GW-03', 'M05-GW-04', 'M05-GW-05', 'M05-GW-06', 'M05-GW-07', 'M05-RUE-01',
    ],
    beschreibung: {
      2: 'Herr Ziffer rechnet mit dir im Alltag: Kontostände, Temperaturen, Höhen und Spielfelder – ganze Zahlen in Sachaufgaben. Dazu kommen Potenzen, Runden, Primzahlen und mehr.',
      3: 'Herr Ziffer hat knifflige Rechenketten für dich: lange Ketten, Klammern und Punkt vor Strich mit ganzen Zahlen. Dazu kommen Potenzen, Runden, Primzahlen und mehr.',
    },
  },
  {
    lehrkraft: 'frau-mass',
    topicId: 'RS-M5-LB4',
    title: 'Größen und Maßstab',
    familien: [
      'M05-GRO-01', 'M05-GRO-02', 'M05-GRO-03', 'M05-GRO-04',
      'M05-GW-09', 'M05-GW-10', 'M05-ALT-01',
    ],
    beschreibung: {
      2: 'Frau Maß will es genauer wissen: Schätze Größen, rechne in Kommaschreibweise um, rechne mit verschiedenen Einheiten und arbeite mit Karten und Modellen. Dazu kommen Hohlmaße, Fahrzeiten und Schätzaufgaben.',
      3: 'Frau Maß verbindet alles: Vergleiche Größen in verschiedenen Einheiten, löse mehrschrittige Sachaufgaben und rechne mit Vergrößerungen und Karten. Dazu kommen Hohlmaße, Fahrzeiten und Schätzaufgaben.',
    },
  },
  {
    lehrkraft: 'frau-kubik',
    topicId: null,
    title: 'Flächen und Körper',
    familien: [
      'M05-GEO-01', 'M05-GEO-02', 'M05-GEO-03', 'M06-GEO-01', 'M06-GEO-02', 'M06-GEO-03', 'M06-GEO-04', 'M06-GEO-05', 'M06-GEO-06',
      'M05-GW-08', 'M05-GW-13', 'M06-GW-12', 'M06-GW-13', 'M06-GW-14', 'M06-FEH-02',
    ],
    beschreibung: {
      2: 'Frau Kubik dreht den Spieß um: Bestimme fehlende Seiten und Höhen, löse Sachaufgaben und berechne Oberflächen am Netz. Dazu kommen Schrägbilder und Volumen.',
      3: 'Frau Kubik plant große Projekte: Zerlege Figuren, rechne zwischen Flächeneinheiten um und berechne Flächen und Oberflächen in Sachaufgaben. Dazu kommen Schrägbilder und Volumen.',
    },
  },
  {
    lehrkraft: 'herr-komma',
    topicId: null,
    title: 'Zuordnungen, Dreisatz und Prozent',
    familien: [
      'M06-PROP-01', 'M06-PROP-02', 'M06-PROP-03', 'M05-GRO-05',
      'M06-GW-05', 'M06-GW-06', 'M06-GW-07', 'M06-GW-08', 'M06-GW-09', 'M06-GW-10', 'M06-GW-11', 'M06-BEG-02', 'M06-ALT-01',
    ],
    beschreibung: {
      2: 'Herr Komma rechnet weiter: Ergänze Tabellen, lies Graphen ab, löse Verhältnisgleichungen und berechne Prozentsätze, Prozentwerte und Grundwerte. Dazu kommen Aufgaben mit Dezimalzahlen.',
      3: 'Herr Komma prüft ganz genau: Beurteile Zuordnungen, finde Fehler in Tabellen und löse Dreisatz- und Prozentaufgaben mit Einheiten im Alltag. Dazu kommen Aufgaben mit Dezimalzahlen.',
    },
  },
  {
    lehrkraft: 'herr-unbekannt',
    topicId: 'RS-M6-LB5',
    title: 'Terme und Gleichungen',
    familien: [
      'M06-ALG-01', 'M06-ALG-02', 'M06-ALG-03',
      'M06-GW-17', 'M06-GW-18', 'M06-GW-19', 'M06-BEG-01', 'M06-MUS-01',
    ],
    beschreibung: {
      2: 'Herr Unbekannt legt nach: Termwerte mit Klammern und Dezimalzahlen, Terme umformen und Gleichungen mit Brüchen und Dezimalzahlen lösen. Dazu kommen Wertetabellen, Lösungsmengen und Muster.',
      3: 'Herr Unbekannt hat echte Rätsel: Stelle Terme zu Sachsituationen auf, widerlege Behauptungen mit Gegenbeispielen und löse Gleichungen in Sachaufgaben. Dazu kommen Wertetabellen, Lösungsmengen und Muster.',
    },
  },
  {
    // MS-6: Frau Zufall (ZW-1), Stufe 1 seit ZW-F1 angeboten.
    lehrkraft: 'frau-zufall',
    topicId: null,
    title: 'Daten und Möglichkeiten',
    familien: [
      'M05-DAT-01', 'M05-DAT-02', 'M05-DAT-03', 'M05-DAT-04', 'M05-KOM-01',
      'M05-GW-12',
    ],
    beschreibung: {
      2: 'Frau Zufall will es genauer wissen: Vergleiche Werte in Diagrammen, rechne mit Anteilen im Kreisdiagramm, fülle Vierfeldertafeln in zwei Schritten und zähle Möglichkeiten mit dem Zählprinzip. Dazu ergänzt du Tabellen und Diagramme.',
      3: 'Frau Zufall hat knifflige Daten für dich: Bestimme Spannweiten und Veränderungen, schließe vom Teil auf das Ganze, erstelle Vierfeldertafeln aus Texten und zähle Möglichkeiten ohne Wiederholung. Dazu ergänzt du Tabellen und Diagramme.',
    },
  },
  {
    // MS-6: Herr Winkel (ZW-2, ZW-3), Stufe 1 seit ZW-F1 angeboten.
    lehrkraft: 'herr-winkel',
    topicId: null,
    title: 'Figuren, Winkel und Symmetrie',
    familien: [
      'M05-FIG-01', 'M05-FIG-02', 'M05-FIG-03', 'M05-FIG-04', 'M05-WIN-01', 'M05-WIN-02', 'M05-KOS-01', 'M06-SYM-01', 'M06-SYM-02', 'M06-KON-01',
      'M05-GW-11', 'M06-GW-15', 'M06-GW-16',
    ],
    beschreibung: {
      2: 'Herr Winkel wird genauer: Abstände, Kreise im Alltag, Eigenschaften von Dreiecken und Vierecken, Winkel an Geradenkreuzungen, Quadranten, Spiegelbilder und Konstruktionen anwenden. Dazu trägst du Punkte und Spiegelbilder ein.',
      3: 'Herr Winkel prüft alles: Berechne Winkel aus Bedingungen, Mittelpunktabstände von Kreisen und fehlende Eckpunkte, spiegle an schrägen Achsen und bringe Konstruktionsschritte in die richtige Reihenfolge. Dazu trägst du Punkte und Spiegelbilder ein.',
    },
  },
];

const rezept = (a: Auftrag, stage: 2 | 3): MissionRecipe => ({
  id: `${a.lehrkraft}-s${stage}`,
  type: 'math_challenge',
  providerId: a.lehrkraft,
  topicId: a.topicId,
  title: a.title,
  description: a.beschreibung[stage],
  stage: stage as MissionStage,
  pool: stage === 2 ? stufe2Pool(a.familien) : stufe3Pool(a.familien),
  distinctGenerators: false,
  offered: true, // M-F6: vom Game Director abgenommen (17.12.2026)
});

/** Rezepte `<lehrkraft>-s2` und `<lehrkraft>-s3` (MS-4, Frau Bruchmann MS-5, Frau Zufall und Herr Winkel MS-6), seit M-F6 angeboten. */
export const stufenMissionRecipes: readonly MissionRecipe[] = AUFTRAEGE.flatMap((a) => [rezept(a, 2), rezept(a, 3)]);
