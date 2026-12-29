// QM-D1: Kernaufgaben der Spezialmissionen und Geschichten. Eine Kernaufgabe stellt genau die Rechnung, an der die Handlung
// hängt, mit den Zahlen der Geschichte. Aufbau wie eine Generatorvariante (`Entwurf`), aber mit festen Werten.
import type { Entwurf } from '../../math/generators/welten34/bau';
import type { GeneratorId } from '../../math/types';

export interface Kernaufgabe {
  /** Familie der Lehrkraft (Stufe 1), zu deren Kompetenz die Aufgabe gehört. */
  readonly familie: GeneratorId;
  readonly entwurf: Entwurf;
  /**
   * Schreibweisen des entscheidenden Ergebnisses („80 m“, „80 Meter“). Sie dürfen in keinem Text stehen, den man vor der
   * Aufgabe liest (Titel, Einleitung, Aufträge, Dialoge, frühere Aufgaben, Aufgabentext und erster Hinweis); Test
   * `kernaufgaben.test.ts`.
   */
  readonly geheim: readonly string[];
}

export type Kernaufgaben = Readonly<Record<string, Kernaufgabe>>;
