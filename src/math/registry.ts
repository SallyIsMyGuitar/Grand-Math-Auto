// Generator-Registry: stabile Generator- und Themen-IDs (P2.2.1).
// Phaser-unabhängig; reine, deterministische Funktionen.

import type { GeneratorDefinition, GeneratorId, MathTask } from './types';
import { int01 } from './generators/int01';
import { int02 } from './generators/int02';
import { int03 } from './generators/int03';
import { frac01 } from './generators/frac01';
import { frac02 } from './generators/frac02';
import { frac03 } from './generators/frac03';
import { gro01 } from './generators/gro01';
import { gro02 } from './generators/gro02';
import { gro03 } from './generators/gro03';
import { gro04 } from './generators/gro04';
import { gro05 } from './generators/gro05';
import { geo01 } from './generators/geo01';
import { geo02 } from './generators/geo02';
import { geo03 } from './generators/geo03';
import { geo04 } from './generators/geo04';
import { geo05 } from './generators/geo05';
import { geo06 } from './generators/geo06';
import { geo07 } from './generators/geo07';
import { geo08 } from './generators/geo08';
import { geo09 } from './generators/geo09';
import { alg01 } from './generators/alg01';
import { alg02 } from './generators/alg02';
import { alg03 } from './generators/alg03';
import { prop01 } from './generators/prop01';
import { prop02 } from './generators/prop02';
import { prop03 } from './generators/prop03';
import { dat01 } from './generators/dat01';
import { dat02 } from './generators/dat02';
import { dat03 } from './generators/dat03';
import { dat04 } from './generators/dat04';
import { kom01 } from './generators/kom01';
import { fig01 } from './generators/fig01';
import { fig02 } from './generators/fig02';
import { fig03 } from './generators/fig03';
import { fig04 } from './generators/fig04';
import { win01 } from './generators/win01';
import { win02 } from './generators/win02';
import { kos01 } from './generators/kos01';
import { sym01 } from './generators/sym01';
import { sym02 } from './generators/sym02';
import { kon01 } from './generators/kon01';
import { termstadtGenerators } from './generators/termstadt';
import { generatorenJgst8, generatorenJgst9 } from './generators/welten34';
import { koerperGeneratoren, massGeneratoren } from './generators/grundwissen/geometrieGroessen';
import { zahlenGeneratoren } from './generators/grundwissen/m05Zahlen';
import { bruchGeneratoren } from './generators/grundwissen/m06Brueche';
import { dezimalGeneratoren } from './generators/grundwissen/m06Dezimal';
import { termGeneratoren } from './generators/grundwissen/m06Terme';
import { begruendungsGeneratoren } from './generators/begruenden';
import { buchabgleichGeneratoren } from './generators/buchabgleich';
import { ergaenzungsGeneratoren } from './generators/ergaenzungen';
import { datenGeneratoren, winkelGeneratoren } from './generators/grundwissen/winkelZufall';

/** Alle implementierten Generatorfamilien. Freigabestand: README.md, „Prüfstand“. */
export const generators: readonly GeneratorDefinition[] = [
  int01,
  int02,
  int03,
  frac01,
  frac02,
  gro01,
  gro02,
  gro03,
  gro04,
  gro05,
  geo01,
  geo02,
  geo03,
  geo04,
  geo05,
  geo06,
  geo07,
  geo08,
  geo09,
  alg01,
  alg02,
  alg03,
  prop01,
  prop02,
  prop03,
  // ZW-1: Frau Zufall (Daten, Vierfeldertafel, Zählprinzip)
  dat01,
  dat02,
  dat03,
  dat04,
  kom01,
  // ZW-2: Herr Winkel, Jahrgangsstufe 5
  fig01,
  fig02,
  fig03,
  fig04,
  win01,
  win02,
  kos01,
  sym01,
  sym02,
  kon01,
  // MS-5: Frau Bruchmann, Multiplikation und Division von Brüchen
  frac03,
  // W2-5: Termstadt, Jahrgangsstufe 7 (Aufgaben freigegeben, FF-F4)
  ...termstadtGenerators,
  // W3-4 und W4-4: Achsenburg (Jgst. 8) und Wurzelburg (Jgst. 9), Aufgaben freigegeben (FF-F4)
  ...generatorenJgst8,
  ...generatorenJgst9,
  // GK-2 bis GK-6: Grundwissen Jgst. 5 und 6 (abgenommen, GK-F1, CR-F1)
  ...zahlenGeneratoren,
  ...bruchGeneratoren,
  ...dezimalGeneratoren,
  ...koerperGeneratoren,
  ...massGeneratoren,
  ...winkelGeneratoren,
  ...datenGeneratoren,
  ...termGeneratoren,
  ...begruendungsGeneratoren,
  ...ergaenzungsGeneratoren,
  ...buchabgleichGeneratoren,
];

const byId: ReadonlyMap<GeneratorId, GeneratorDefinition> = new Map(
  generators.map((g) => [g.generatorId, g]),
);

export function getGenerator(generatorId: GeneratorId): GeneratorDefinition {
  const def = byId.get(generatorId);
  if (!def) {
    throw new Error(`Unbekannter Generator: ${generatorId}`);
  }
  return def;
}

export function hasGenerator(generatorId: GeneratorId): boolean {
  return byId.has(generatorId);
}

/**
 * Erzeugt eine Aufgabe deterministisch aus Generator-ID, Generatorniveau und Seed. `stage` ist die didaktische
 * Missionsstufe (nur Darstellung, E-03d); ohne Angabe bleibt die Aufgabe wie bisher.
 */
export function generateTask(generatorId: GeneratorId, level: 1 | 2 | 3, seed: string, stage?: 1 | 2 | 3): MathTask {
  return getGenerator(generatorId).generate(stage === undefined ? { level, seed } : { level, seed, stage });
}
