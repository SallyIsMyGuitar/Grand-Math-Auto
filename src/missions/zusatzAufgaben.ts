// Begründungen und Ergänzungen (LA-2, LA-3) in den Aufträgen der Lehrkräfte ab Jahrgangsstufe 7, abgenommen mit LA-F1.
// Die Familien mischen Themen mehrerer Lehrkräfte. Deshalb erhält jede Lehrkraft nur die Varianten ihres Fachgebiets, auf
// dem Generatorniveau, das der Auftragsstufe entspricht. Auf Stufe 3 zählen sie als übrige, nicht als vernetzende Aufgaben.
import type { GeneratorId } from '../math/types';
import type { MissionStage, RecipeEntry } from './types';

type Zusatz = readonly [lehrkraft: string, stage: MissionStage, generatorId: GeneratorId, varianten: readonly string[]];

const ZUSATZ: readonly Zusatz[] = [
  ['termstadt-herr-winkel', 1, 'M07-BEG-01', ['stufen-und-nebenwinkel']],
  ['termstadt-herr-ziffer', 1, 'M07-BEG-01', ['vorzeichen-einer-potenz']],
  ['termstadt-frau-kehrwert', 2, 'M07-BEG-01', ['produktgleich']],
  ['termstadt-herr-unbekannt', 2, 'M07-BEG-01', ['ungleichung-umkehren']],
  ['termstadt-herr-winkel', 3, 'M07-BEG-01', ['aussenwinkel']],
  ['termstadt-frau-zirkel', 3, 'M07-BEG-01', ['umkreismittelpunkt']],
  ['termstadt-frau-kehrwert', 1, 'M07-ERG-01', ['hyperbelast-erkennen']],
  ['termstadt-frau-zirkel', 1, 'M07-ERG-01', ['ortsbereich-zum-bild']],
  ['termstadt-frau-zirkel', 2, 'M07-ERG-01', ['umkreis-inkreis-abstand']],
  ['termstadt-frau-zirkel', 3, 'M07-ERG-01', ['punkt-im-ortsbereich']],
  ['achsenburg-herr-winkel', 1, 'M08-BEG-01', ['dreieck-existenz']],
  ['achsenburg-frau-kehrwert', 1, 'M08-BEG-01', ['funktion-oder-nicht']],
  ['achsenburg-herr-unbekannt', 2, 'M08-BEG-01', ['besondere-loesungsmenge']],
  ['achsenburg-herr-winkel', 2, 'M08-BEG-01', ['kongruenz-begruenden']],
  ['achsenburg-herr-gerade', 3, 'M08-BEG-01', ['geraden-senkrecht']],
  ['achsenburg-frau-scheitel', 3, 'M08-BEG-01', ['kleinster-wert']],
  ['achsenburg-frau-kehrwert', 1, 'M08-ERG-01', ['gleichung-zur-beschreibung', 'nullstellen-am-graphen']],
  ['achsenburg-frau-kehrwert', 2, 'M08-ERG-01', ['beschreibung-zur-tabelle']],
  ['achsenburg-frau-zufall', 2, 'M08-ERG-01', ['fehlender-anteil-am-baum']],
  ['achsenburg-frau-zufall', 3, 'M08-ERG-01', ['anzahl-am-baum']],
  ['achsenburg-frau-kehrwert', 3, 'M08-ERG-01', ['nullstellen-pruefen']],
  ['wurzelburg-herr-unbekannt', 1, 'M09-BEG-01', ['parallele-geraden']],
  ['wurzelburg-herr-kathete', 1, 'M09-BEG-01', ['rechtwinklig-pruefen']],
  ['wurzelburg-frau-zufall', 2, 'M09-BEG-01', ['nicht-fifty-fifty']],
  ['wurzelburg-frau-wurzel', 2, 'M09-BEG-01', ['wurzel-aus-quadrat']],
  ['wurzelburg-frau-kreisel', 3, 'M09-BEG-01', ['kreis-vergroessern']],
  ['wurzelburg-herr-gerade', 3, 'M09-BEG-01', ['punkt-auf-gerade']],
  ['wurzelburg-frau-zufall', 1, 'M09-ERG-01', ['gegenereignis-als-menge']],
  ['wurzelburg-frau-wurzel', 1, 'M09-ERG-01', ['wurzel-aus-quadrat']],
  ['wurzelburg-frau-strahl', 2, 'M09-ERG-01', ['fixgerade']],
  ['wurzelburg-frau-wurzel', 2, 'M09-ERG-01', ['potenz-einer-wurzel']],
  ['wurzelburg-frau-kreisel', 3, 'M09-ERG-01', ['faktor-am-kreis']],
  ['wurzelburg-herr-unbekannt', 3, 'M09-ERG-01', ['gleichungssystem-am-graphen']],
  // BU-1: Aufgabentypen aus dem Buchabgleich, fachliche Abnahme offen.
  ['achsenburg-herr-unbekannt', 1, 'M08-SAC-01', ['gleichung-zum-zahlenraetsel', 'zahlenraetsel-loesen']],
  ['achsenburg-herr-unbekannt', 2, 'M08-SAC-01', ['quadrat-veraendert']],
  ['achsenburg-frau-bruchmann', 2, 'M08-SAC-01', ['laenge-im-plan', 'mischung-auffuellen']],
  ['achsenburg-herr-unbekannt', 3, 'M08-SAC-01', ['begegnen', 'einholen', 'raetsel-mit-quadraten']],
  ['termstadt-herr-unbekannt', 1, 'M07-MUS-01', ['umfangsterm', 'ungleichung-zum-text']],
  ['termstadt-herr-unbekannt', 2, 'M07-MUS-01', ['term-zum-plattenmuster', 'zahlentrick']],
  ['termstadt-herr-unbekannt', 3, 'M07-MUS-01', ['groesste-figur', 'zahlentrick-umkehren']],
  ['termstadt-herr-ziffer', 1, 'M07-FEH-01', ['falsche-potenzregel']],
  ['termstadt-herr-unbekannt', 1, 'M07-FEH-01', ['falsche-termumformung']],
  ['termstadt-herr-unbekannt', 2, 'M07-FEH-01', ['gleichung-mit-minusklammer']],
  ['termstadt-herr-unbekannt', 3, 'M07-FEH-01', ['ungleichung-umformen']],
  ['achsenburg-herr-unbekannt', 1, 'M08-FEH-01', ['minusklammer']],
  ['achsenburg-herr-binom', 1, 'M08-FEH-01', ['summe-mal-summe']],
  ['achsenburg-herr-binom', 2, 'M08-FEH-01', ['binomische-formel']],
  ['achsenburg-frau-bruchmann', 3, 'M08-FEH-01', ['bruchgleichung']],
  ['achsenburg-herr-unbekannt', 3, 'M08-FEH-01', ['gleichung-mit-quadrat']],
  ['wurzelburg-herr-kathete', 1, 'M09-FEH-01', ['kathete-berechnen']],
  ['wurzelburg-frau-wurzel', 2, 'M09-FEH-01', ['falsche-wurzelumformung']],
  ['wurzelburg-herr-unbekannt', 2, 'M09-FEH-01', ['einsetzen-in-gleichung']],
  ['wurzelburg-frau-strahl', 3, 'M09-FEH-01', ['strahlensatz']],
  ['wurzelburg-frau-kreisel', 3, 'M09-FEH-01', ['kreisflaeche']],
  ['wurzelburg-herr-kathete', 1, 'M09-ANW-01', ['diagonal-durch-die-oeffnung']],
  ['wurzelburg-herr-gerade', 1, 'M09-ANW-01', ['steigung-in-prozent']],
  ['wurzelburg-frau-zufall', 1, 'M09-ANW-01', ['gegenereignis-zum-text']],
  ['wurzelburg-herr-unbekannt', 2, 'M09-ANW-01', ['gleichungssystem-zum-text']],
  ['wurzelburg-frau-kreisel', 2, 'M09-ANW-01', ['radumdrehungen']],
  ['wurzelburg-herr-kathete', 2, 'M09-ANW-01', ['umweg-in-prozent']],
  ['wurzelburg-frau-zufall', 2, 'M09-ANW-01', ['chance-und-wahrscheinlichkeit']],
  ['wurzelburg-herr-gerade', 3, 'M09-ANW-01', ['gewinn-ab-wann']],
  ['wurzelburg-frau-zufall', 3, 'M09-ANW-01', ['mindestens-einmal']],
];

/** Zusätzliche Pooleinträge eines Lehrkraft-Auftrags; leer, wenn es keine gibt. */
export const zusatzPool = (lehrkraft: string, stage: MissionStage): RecipeEntry[] =>
  ZUSATZ.filter(([l, s]) => l === lehrkraft && s === stage).map(([, , generatorId, variants]) => ({ generatorId, generatorLevel: stage, variants }));
