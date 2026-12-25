// Zugangsrätsel der besonderen Orte Eiskeller und Labor (SP-6, docs/spiel/SPIELSYSTEM.md 7.4, S-E5). Drei Aufgaben der Stufe 1 aus
// verschiedenen, bereits freigegebenen Generatorfamilien; danach gilt der Ort als entdeckt (+50 XP). Kein Stern, keine
// Aufgaben-XP, beliebig oft startbar, bis es gelöst ist. Die Gebäude bleiben geschlossen (G-E3).
import { recipeEntries } from './definitions';
import { ORTE_FOLGEWELTEN } from '../progress/orteWelten';
import type { MissionRecipe } from './types';

/** Anbieter-ID der Tür eines Rätselorts. */
export const zugangsAnbieter = (ortId: string): string => `raetsel:${ortId}`;
/** Ort zu einer Anbieter-ID oder null. */
export const ortVonZugang = (providerId: string): string | null => (providerId.startsWith('raetsel:') ? providerId.slice('raetsel:'.length) : null);

export interface ZugangsTuer {
  readonly ortId: string;
  readonly name: string;
  readonly text: string;
}

/** Türen der Rätselorte (Anzeige im Dialog). ENTWURF zur Abnahme durch den Game Director. */
export const ZUGANGS_TUEREN: readonly ZugangsTuer[] = [
  { ortId: 'ort-besonderer-unterirdisch', name: 'Alte Kellertür', text: 'Eine schwere Tür im Hang. Auf dem Schloss sind drei Aufgaben eingeritzt. Wer alle bearbeitet, bekommt sie auf.' },
  { ortId: 'ort-besonderer-labor', name: 'Verschlossener Laboreingang', text: 'Ein Zahlenschloss sichert den Eingang. Daneben hängt ein Zettel mit drei Aufgaben.' },
  ...ORTE_FOLGEWELTEN.flatMap((o) => (o.raetsel ? [{ ortId: o.id, name: o.raetsel.titel, text: o.raetsel.tuer }] : [])),
];

const zugang = (ortId: string, title: string, description: string, ids: Parameters<typeof recipeEntries>[0]): MissionRecipe => ({
  id: `zugang-${ortId}`,
  type: 'math_challenge',
  providerId: zugangsAnbieter(ortId),
  topicId: null,
  title,
  description,
  stage: 1,
  pool: recipeEntries(ids, 1),
  distinctGenerators: true,
  offered: true,
  awardsStar: false,
  zweck: 'zugang',
  fixedSize: 3,
});

/**
 * Rezepte der Zugangsrätsel. Pools aus Familien, deren Stufe-1-Rezepte fachlich freigegeben sind (M-F1, M-F5); je
 * Aufgabe eine andere Familie. Zusammenstellung ist ein Vorschlag zur Abnahme.
 */
export const zugangsRezepte: readonly MissionRecipe[] = [
  zugang('ort-besonderer-unterirdisch', 'Das Kellerschloss', 'Drei Aufgaben öffnen den alten Eiskeller: ganze Zahlen, Größen und Brüche.', ['M05-INT-01', 'M05-GRO-02', 'M06-FRAC-01']),
  zugang('ort-besonderer-labor', 'Das Zahlenschloss', 'Drei Aufgaben öffnen das Labor: Terme, Zuordnungen und Flächen.', ['M06-ALG-01', 'M06-PROP-01', 'M05-GEO-01']),
  ...ORTE_FOLGEWELTEN.flatMap((o) => (o.raetsel ? [zugang(o.id, o.raetsel.titel, `Drei Aufgaben öffnen den Weg: ${o.name}.`, o.raetsel.familien)] : [])),
];
