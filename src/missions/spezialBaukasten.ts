// Baukasten für die Spezialmissionen der Welten 2 bis 4: Schritte und Aufbau einer Geschichte.
import { ENTERABLE_BUILDINGS } from '../interiors/catalog';
import { ORTE_WELTEN } from '../interiors/orteWelten';
import type { GeneratorId } from '../math/types';
import { recipeEntries } from './definitions';
import { kernEintraege } from './kernaufgaben';
import type { SpezialSchritt } from './spezial';

/** Baut einen Schritt; `name` ist der Anzeigename der Lehrkraft. */
export type SchrittBau = (name: string) => Omit<SpezialSchritt, 'id'>;

const person = (id: string): { name: string; ort: string } => {
  const o = ORTE_WELTEN.find((x) => x.person.id === id);
  if (!o) {
    // Zahlenheim: Personen des Gebäudekatalogs.
    for (const b of ENTERABLE_BUILDINGS) for (const n of [b.npc, ...(b.extras ?? [])]) if (n.id === id) return { name: n.displayName, ort: b.label };
  }
  if (!o) throw new Error(`Spezialmission: unbekannte Person ${id}`);
  return { name: o.person.name, ort: o.label };
};
/** Aufgaben eines Schritts: erzeugte Aufgaben zum Üben, danach die Kernaufgaben der Geschichte (QM-D1); zusammen `anzahl`. */
const folge = (familien: string, kerne: readonly string[], anzahl: number) => ({
  pool: [...(familien === '' ? [] : recipeEntries(familien.split(' ') as GeneratorId[], 1)), ...kernEintraege(kerne)],
  anzahl,
});

/** Eine Person aufsuchen und anhören. */
export const frag = (id: string, auftrag: string, text: string): SchrittBau => () => {
  const p = person(id);
  return { art: 'erkunden', auftrag, ziel: { npc: id }, zielName: `${p.name} (${p.ort})`, gespraech: { sprecher: p.name, text } };
};
/** Zwei Aufgaben bei einer Person lösen; `kerne` nennt Kernaufgaben der Geschichte (Kennungen aus `kernaufgaben`), die am Ende stehen. */
export const knobel = (id: string, familien: string, auftrag: string, text: string, kerne: readonly string[] = [], anzahl = 2): SchrittBau => () => {
  const p = person(id);
  return { art: 'raetsel', auftrag, ziel: { npc: id }, zielName: `${p.name} (${p.ort})`, gespraech: { sprecher: p.name, text }, aufgaben: folge(familien, kerne, anzahl) };
};
/** Zwei Aufgaben zum Abschluss bei der Lehrkraft; die Kernaufgaben stehen am Ende, direkt vor der Auflösung. */
export const rechne = (familien: string, auftrag: string, text: string, kerne: readonly string[] = [], anzahl = 2): SchrittBau => (name) => ({
  art: 'mathematik', auftrag, ziel: { lehrkraft: true }, zielName: name, gespraech: { sprecher: name, text }, aufgaben: folge(familien, kerne, anzahl),
});

export interface Geschichte {
  readonly titel: string;
  readonly einleitung: string;
  readonly schritte: readonly SchrittBau[];
  readonly finale: readonly [string, string];
  readonly abschluss: string;
  readonly rueckblick: string;
}
