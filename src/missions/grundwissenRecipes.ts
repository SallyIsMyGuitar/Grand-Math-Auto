// Aufträge der Grundwissensfamilien M05-GW und M06-GW (GK-2 bis GK-6): je Lehrkraft in Zahlenheim die Stufen 1 bis 3.
// Nicht angeboten, bis der Game Director die Prüfvorlagen abgenommen hat (GK-E1, Regel d). Bei der Freischaltung werden
// die Familien in die bestehenden Aufträge `<lehrkraft>-s1` bis `-s3` aufgenommen, damit es je Stufe bei einem Auftrag bleibt.

import type { GeneratorId } from '../math/types';
import { stufe2Pool, stufe3Pool } from './stufenRecipes';
import type { MissionRecipe, MissionStage } from './types';

interface GrundwissenAuftrag {
  readonly lehrkraft: string;
  readonly title: string;
  readonly familien: readonly GeneratorId[];
  readonly beschreibung: string;
}

export const GRUNDWISSEN_AUFTRAEGE: readonly GrundwissenAuftrag[] = [
  {
    lehrkraft: 'herr-ziffer',
    title: 'Zahlen verstehen',
    familien: ['M05-GW-01', 'M05-GW-02', 'M05-GW-03', 'M05-GW-04', 'M05-GW-05', 'M05-GW-06', 'M05-GW-07'],
    beschreibung: 'Herr Ziffer übt Fachbegriffe, Potenzen, Runden, Teilbarkeit, Primzahlen, Beträge und geschicktes Rechnen.',
  },
  {
    lehrkraft: 'frau-bruchmann',
    title: 'Gemischte Zahlen und Anteile',
    familien: ['M06-GW-01', 'M06-GW-02', 'M06-GW-03', 'M06-GW-04'],
    beschreibung: 'Frau Bruchmann wandelt gemischte Zahlen um, vergleicht Brüche an der Zahlengeraden und bestimmt Anteile und das Ganze.',
  },
  {
    lehrkraft: 'herr-komma',
    title: 'Dezimalzahlen und Prozent',
    familien: ['M06-GW-05', 'M06-GW-06', 'M06-GW-07', 'M06-GW-08', 'M06-GW-09', 'M06-GW-10', 'M06-GW-11'],
    beschreibung: 'Herr Komma rechnet mit Dezimalzahlen, wechselt zwischen Bruch, Dezimalzahl und Prozent und löst Aufgaben zu Zuordnungen.',
  },
  {
    lehrkraft: 'frau-kubik',
    title: 'Körper und Volumen',
    familien: ['M05-GW-08', 'M05-GW-13', 'M06-GW-12', 'M06-GW-13', 'M06-GW-14'],
    beschreibung: 'Frau Kubik untersucht Körper und Schrägbilder, rechnet Raumeinheiten um und berechnet Volumen und Flächen.',
  },
  {
    lehrkraft: 'frau-mass',
    title: 'Hohlmaße, Jahre und Schätzen',
    familien: ['M05-GW-09', 'M05-GW-10'],
    beschreibung: 'Frau Maß rechnet Hohlmaße und Zeitspannen um und schätzt Größen mit passenden Vergleichen.',
  },
  {
    lehrkraft: 'herr-winkel',
    title: 'Punkte, Spiegelbilder und Konstruktionen',
    familien: ['M05-GW-11', 'M06-GW-15', 'M06-GW-16'],
    beschreibung: 'Herr Winkel lässt dich Punkte eintragen, Figuren spiegeln und Konstruktionsschritte ordnen.',
  },
  {
    lehrkraft: 'frau-zufall',
    title: 'Tabellen und Diagramme',
    familien: ['M05-GW-12'],
    beschreibung: 'Frau Zufall überträgt Daten in Tabellen und Diagramme und sucht Fehler in Darstellungen.',
  },
  {
    lehrkraft: 'herr-unbekannt',
    title: 'Grundmenge, Terme und Lösungsmenge',
    familien: ['M06-GW-17', 'M06-GW-18', 'M06-GW-19'],
    beschreibung: 'Herr Unbekannt füllt Wertetabellen, formt Terme um und bestimmt Lösungsmengen von Gleichungen.',
  },
];

const pool = (familien: readonly GeneratorId[], stage: MissionStage): MissionRecipe['pool'] =>
  stage === 1 ? familien.map((generatorId) => ({ generatorId, generatorLevel: 1 })) : stage === 2 ? stufe2Pool(familien) : stufe3Pool(familien);

/** Rezepte `<lehrkraft>-gw-s1` bis `-gw-s3`: vollständig spezifiziert, gesperrt bis zur Abnahme. */
export const grundwissenMissionRecipes: readonly MissionRecipe[] = GRUNDWISSEN_AUFTRAEGE.flatMap((a) =>
  ([1, 2, 3] as const).map(
    (stage): MissionRecipe => ({
      id: `${a.lehrkraft}-gw-s${stage}`,
      type: 'math_challenge',
      providerId: a.lehrkraft,
      topicId: null,
      title: a.title,
      description: a.beschreibung,
      stage,
      pool: pool(a.familien, stage),
      distinctGenerators: false,
      offered: false,
    }),
  ),
);
