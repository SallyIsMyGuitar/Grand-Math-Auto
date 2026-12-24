import { ALTSTADT } from './altstadt';
import { JAHRMARKT } from './jahrmarkt';
import type { Belebung, Kulisse } from './typen';

export * from './typen';

/** Alle belebten Stadtabschnitte Achsenburgs. */
export const ACHSENBURG_BELEBUNG: readonly Belebung[] = [JAHRMARKT, ALTSTADT];

/** Kulissen je Welt; andere Welten haben (noch) keine. */
export const KULISSEN: Readonly<Record<string, readonly Kulisse[]>> = {
  achsenburg: ACHSENBURG_BELEBUNG.flatMap((b) => b.kulissen),
};
