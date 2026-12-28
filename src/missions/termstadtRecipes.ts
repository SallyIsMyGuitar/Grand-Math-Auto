// Lehrkraft-Aufträge in Termstadt (W2-6, docs/mathe/CURRICULUM_TERMSTADT.md): je Lehrkraft drei Stufen auf dem gleich hohen
// Generatorniveau; Stufe 3 mit mindestens der Hälfte vernetzender Aufgaben (E-01b). Beschreibungen und
// Vernetzungseinstufung sind abgenommen (LA-F1), die Aufgaben der Familien fachlich freigegeben (FF-F4, LA-F1).

import type { GeneratorId } from '../math/types';
import { stufe2Pool, stufe3Pool } from './stufenRecipes';
import type { MissionRecipe, MissionStage, RecipeEntry } from './types';
import { zusatzPool } from './zusatzAufgaben';

interface Auftrag {
  /** Kennung ohne Weltvorsatz. */
  readonly person: string;
  readonly topicId: MissionRecipe['topicId'];
  readonly title: string;
  readonly familien: readonly GeneratorId[];
  readonly beschreibung: readonly [string, string, string];
}

const AUFTRAEGE: readonly Auftrag[] = [
  {
    person: 'herr-ziffer',
    topicId: 'RS-M7-LB1',
    title: 'Potenzen',
    familien: ['M07-POT-01', 'M07-POT-02'],
    beschreibung: [
      'Herr Ziffer zählt jetzt mit Hochzahlen: Berechne Potenzwerte, achte auf das Vorzeichen und fasse Potenzen mit gleicher Basis zusammen.',
      'Herr Ziffer dreht das Vorzeichen um: Rechne mit negativen Exponenten und wende die Potenzgesetze an.',
      'Herr Ziffer kombiniert alles: Rechne geschickt mit mehreren Potenzgesetzen und mit Brüchen als Basis.',
    ],
  },
  {
    person: 'frau-mass',
    topicId: 'RS-M7-LB1',
    title: 'Zehnerpotenzen und Vorsilben',
    familien: ['M07-ZEH-01', 'M07-ZEH-02'],
    beschreibung: [
      'Frau Maß vermisst Sterne und Staubkörner: Ordne Vorsilben zu und schreibe große Zahlen mit Zehnerpotenzen.',
      'Frau Maß wird genauer: Deute Kurzzeichen und gib Größen mit Zehnerpotenzen in der Grundeinheit an.',
      'Frau Maß vergleicht alles mit allem: Rechne zwischen Vorsilben um und ordne sehr große und sehr kleine Größen.',
    ],
  },
  {
    person: 'herr-pfeil',
    topicId: 'RS-M7-LB2',
    title: 'Parallelverschiebung und Vektoren',
    familien: ['M07-PAR-01', 'M07-VEK-01', 'M07-VEK-02'],
    beschreibung: [
      'Herr Pfeil zieht um, immer geradeaus: Verschiebe Punkte, lies Vektoren ab und berechne Mittelpunkte.',
      'Herr Pfeil packt auch rückwärts: Finde Gegenvektoren und Urpunkte, rechne mit negativen Koordinaten und nutze die Eigenschaften der Verschiebung.',
      'Herr Pfeil plant den großen Umzug: Ergänze Parallelogramme, verschiebe ganze Dreiecke und kehre Verschiebungen um.',
    ],
  },
  {
    person: 'frau-kubik',
    topicId: 'RS-M7-LB2',
    title: 'Flächeninhalt mit Determinanten',
    familien: ['M07-DET-01'],
    beschreibung: [
      'Frau Kubik nutzt jede schräge Lücke: Berechne Determinanten und die Flächeninhalte von Dreiecken.',
      'Frau Kubik kennt nur noch die Eckpunkte: Bestimme zuerst die Vektoren und dann den Flächeninhalt.',
      'Frau Kubik verteilt Grundstücke: Zerlege Vierecke und rechne mit dem Maßstab eines Lageplans.',
    ],
  },
  {
    person: 'herr-winkel',
    topicId: 'RS-M7-LB2',
    title: 'Winkel an Parallelen und in Figuren',
    familien: ['M07-WIN-01', 'M07-WIN-02'],
    beschreibung: [
      'Herr Winkel prüft die Gleise: Bestimme Stufenwinkel und Wechselwinkel und nutze die Winkelsumme.',
      'Herr Winkel schaut auch von außen: Rechne mit Ergänzungswinkeln und Außenwinkeln.',
      'Herr Winkel will Beweise: Entscheide, ob Geraden parallel sind, und finde Winkel über eine Gleichung.',
    ],
  },
  {
    person: 'frau-zirkel',
    topicId: 'RS-M7-LB3',
    title: 'Ortslinien und Kreise',
    familien: ['M07-ORT-01', 'M07-ORT-02'],
    beschreibung: [
      'Frau Zirkel zieht ihre Kreise: Erkenne Ortslinien und die Lage von Geraden am Kreis.',
      'Frau Zirkel denkt in Bereichen: Beschreibe Ortsbereiche und rechne mit Tangente und Thaleskreis.',
      'Frau Zirkel stellt knifflige Fragen: Löse Sachprobleme mit Ortsbereichen und berechne Winkel am Kreis.',
    ],
  },
  {
    person: 'herr-unbekannt',
    topicId: 'RS-M7-LB4',
    title: 'Terme, Gleichungen und Ungleichungen',
    familien: ['M07-ALG-01', 'M07-ALG-02', 'M07-ALG-03'],
    beschreibung: [
      'Herr Unbekannt sucht wieder x: Fasse Terme zusammen, stelle Terme auf, löse Gleichungen und lies Intervalle.',
      'Herr Unbekannt legt x auf beide Seiten: Löse Gleichungen und Ungleichungen in mehreren Schritten. Dazu kommen Plattenmuster und Zahlentricks.',
      'Herr Unbekannt versteckt x im Alltag: Stelle Gleichungen und Ungleichungen auf und löse sie. Dazu kommen Terme, Plattenmuster und Zahlentricks.',
    ],
  },
  {
    person: 'frau-bruchmann',
    topicId: 'RS-M7-LB4',
    title: 'Gleichungen mit Brüchen',
    familien: ['M07-ALG-04'],
    beschreibung: [
      'Frau Bruchmann teilt x in Stücke: Löse Gleichungen mit Stammbrüchen und einfachen Dezimalzahlen.',
      'Frau Bruchmann nimmt den Kehrwert: Löse Gleichungen mit beliebigen Brüchen und Dezimalzahlen.',
      'Frau Bruchmann verteilt gerecht: Stelle Gleichungen mit Anteilen auf und löse Gleichungen mit Brüchen auf beiden Seiten.',
    ],
  },
  {
    person: 'herr-komma',
    topicId: 'RS-M7-LB5',
    title: 'Prozentrechnung',
    familien: ['M07-PRO-01'],
    beschreibung: [
      'Herr Komma jagt Sonderangebote: Berechne neue Preise nach einer Erhöhung oder Senkung.',
      'Herr Komma will den alten Preis wissen: Berechne den Grundwert nach einer Preisänderung.',
      'Herr Komma prüft den Kassenzettel: Rechne die Mehrwertsteuer heraus und verfolge zwei Preisänderungen nacheinander.',
    ],
  },
  {
    person: 'herr-zins',
    topicId: 'RS-M7-LB5',
    title: 'Zinsrechnung',
    familien: ['M07-ZIN-01'],
    beschreibung: [
      'Herr Zins eröffnet dir ein Sparkonto: Berechne Jahreszinsen und ordne die Begriffe zu.',
      'Herr Zins stellt die Fragen andersherum: Berechne den Zinssatz oder das Kapital.',
      'Herr Zins vergleicht Angebote: Finde das bessere Angebot und schließe vom Endbetrag auf das Kapital.',
    ],
  },
  {
    person: 'frau-kehrwert',
    topicId: 'RS-M7-LB5',
    title: 'Indirekte Proportionalität',
    familien: ['M07-IND-01', 'M07-IND-02'],
    beschreibung: [
      'Frau Kehrwert verteilt die Arbeit: Ergänze Tabellen und löse einfache Aufgaben zur indirekten Proportionalität.',
      'Frau Kehrwert prüft das Produkt: Finde Fehler in Tabellen, lies am Hyperbelast ab und rechne mit dem Dreisatz.',
      'Frau Kehrwert plant um: Unterscheide die Zuordnungsarten und löse mehrschrittige Sachaufgaben.',
    ],
  },
  {
    person: 'frau-zufall',
    topicId: 'RS-M7-LB6',
    title: 'Daten und Kenngrößen',
    familien: ['M07-DAT-01', 'M07-DAT-02'],
    beschreibung: [
      'Frau Zufall führt Statistik: Bestimme Modalwert und Spannweite und beurteile Stichproben.',
      'Frau Zufall sucht die Mitte: Berechne das arithmetische Mittel, bestimme den Zentralwert und achte auf Ausreißer.',
      'Frau Zufall traut keinem Diagramm: Werte Häufigkeitstabellen aus, bestimme Zentralwerte und durchschaue täuschende Darstellungen.',
    ],
  },
];

const stufe1Pool = (ids: readonly GeneratorId[]): RecipeEntry[] => ids.map((generatorId) => ({ generatorId, generatorLevel: 1 }));
const POOL = { 1: stufe1Pool, 2: stufe2Pool, 3: stufe3Pool } as const;

const rezept = (a: Auftrag, stage: MissionStage): MissionRecipe => ({
  id: `termstadt-${a.person}-s${stage}`,
  type: 'math_challenge',
  providerId: `termstadt-${a.person}`,
  topicId: a.topicId,
  title: a.title,
  description: a.beschreibung[stage - 1]!,
  stage,
  pool: [...POOL[stage](a.familien), ...zusatzPool(`termstadt-${a.person}`, stage)],
  distinctGenerators: false,
  offered: true, // vom Game Director abgenommen (LA-F1)
});

/** 36 Rezepte `termstadt-<person>-s1` bis `-s3` in der Reihenfolge der Lernbereiche. */
export const termstadtMissionRecipes: readonly MissionRecipe[] = AUFTRAEGE.flatMap((a) => ([1, 2, 3] as const).map((s) => rezept(a, s)));
