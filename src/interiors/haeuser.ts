// Zusätzliche begehbare Häuser (HB-1): Wohnhäuser und kleine Betriebe, die vorher verschlossen waren. Je Welt eine Datendatei.
// Betriebe haben eine Person mit Auftrag (vorhandene Generatorfamilien, Niveau 1, ohne Stern), Wohnhäuser nur Gespräche mit
// Hinweisen und Geschichten. Alle Personen sind fiktiv (N05). Die Häuser stehen nicht im Spielstand: Sie sind von Anfang an
// offen und zählen für kein Abzeichen; der Spielstandscode bleibt unverändert.

import type { GeneratorId } from '../math/types';
import type { DoorSide, InteriorNpcSpec } from './catalog';
import type { RoomDesign } from './rooms';
import { HAEUSER_ACHSENBURG } from './haeuserAchsenburg';
import { HAEUSER_TERMSTADT } from './haeuserTermstadt';
import { HAEUSER_WURZELBURG } from './haeuserWurzelburg';
import { HAEUSER_ZAHLENHEIM } from './haeuserZahlenheim';

/** Ein Haus in der Datendatei einer Welt. */
export interface HausSpec {
  /** Kurzname, eindeutig je Welt; daraus entstehen Raum- und Personen-IDs. */
  readonly name: string;
  /** Gebäude-ID der Karte (`BuildingSpec.id`). */
  readonly bau: string;
  readonly tuer: DoorSide;
  /** Versatz der Tür aus der Seitenmitte (px). */
  readonly versatz?: number;
  /** Beschriftung des Gebäudes und Name des Raums. */
  readonly label: string;
  /** Raum aus `RAEUME_HAEUSER`, `RAEUME_WELTEN` oder `ROOM_DESIGNS`. */
  readonly raum: string;
  /** Eigener Farbton des Raums, damit gleich eingerichtete Häuser verschieden aussehen. */
  readonly ton?: Partial<Pick<RoomDesign, 'wall' | 'floor'>>;
  /** Zwei oder drei Personen: Name und Text; die erste ist die Hauptperson (mit Auftrag, falls es einen gibt). */
  readonly personen: readonly (readonly [name: string, text: string])[];
  readonly auftrag?: { readonly title: string; readonly szene: string; readonly generators: readonly GeneratorId[] };
}

export type HausWelt = 'zahlenheim' | 'termstadt' | 'achsenburg' | 'wurzelburg';

export interface Haus extends Omit<HausSpec, 'personen'> {
  readonly welt: HausWelt;
  /** ID des Innenraums. */
  readonly id: string;
  readonly personen: readonly InteriorNpcSpec[];
}

const KURZ: Readonly<Record<HausWelt, string>> = { zahlenheim: 'zh', termstadt: 'ts', achsenburg: 'ab', wurzelburg: 'wb' };

/** Feste Grafikvariante je Person aus ihrer ID (nur Darstellung). */
const look = (id: string): number => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 11);

const lies = (welt: HausWelt, haeuser: readonly HausSpec[]): Haus[] =>
  haeuser.map((h) => {
    const slug = `${KURZ[welt]}-haus-${h.name}`;
    return {
      ...h,
      welt,
      id: `innen-${slug}`,
      personen: h.personen.map(([displayName, greeting], i) => {
        const id = `npc-${slug}${i === 0 ? '' : `-${i + 1}`}`;
        return { id, displayName, greeting, look: look(id) };
      }),
    };
  });

export const HAEUSER: readonly Haus[] = [
  ...lies('zahlenheim', HAEUSER_ZAHLENHEIM),
  ...lies('termstadt', HAEUSER_TERMSTADT),
  ...lies('achsenburg', HAEUSER_ACHSENBURG),
  ...lies('wurzelburg', HAEUSER_WURZELBURG),
];

/** Beschriftung je Gebäude-ID der Karten (Gebäude-IDs der Häuser sind über alle Welten eindeutig). */
export const HAUS_LABELS: ReadonlyMap<string, string> = new Map(HAEUSER.map((h) => [h.bau, h.label]));
