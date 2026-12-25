// TO-4: Alle Geräusche mit Zahl der Fassungen und Lautheit. Reine Rechnung ohne Web Audio; läuft im Worker und in Tests.

import { EINZELKLAENGE, MOTORARTEN, SCHLEIFEN, UMGEBUNGEN, type Einzelklang, type KlangName, type Motorart, type Schleifenklang } from '../klaenge';
import * as f from './fahrzeuge';
import * as n from './natur';
import * as o from './orte';
import * as s from './schritte';
import * as g from './signale';
import { kuerzen, pegeln, wuerfel, type Stereo, type Welle, type Zufall } from './werkzeug';

interface Bauplan {
  /** Verschiedene Fassungen: Wiederkehrende Geräusche klingen nie zweimal nacheinander gleich. */
  readonly fassungen: number;
  /** Zielwert der Lautheit (Effektivwert über 50 ms, siehe `lautheit`); zum Vergleich: Musik rund 0,05. */
  readonly laut: number;
  readonly bauen: (r: Zufall) => Welle | Stereo;
}
const plan = (fassungen: number, laut: number, bauen: Bauplan['bauen']): Bauplan => ({ fassungen, laut, bauen });

const EINZELN: Readonly<Record<Einzelklang, Bauplan>> = {
  tipp: plan(3, 0.055, g.tipp),
  ansprechen: plan(1, 0.08, g.ansprechen),
  richtig: plan(1, 0.12, g.richtig),
  punkt: plan(1, 0.11, g.punkt),
  los: plan(1, 0.13, g.los),
  etappe: plan(1, 0.09, g.etappe),
  entdeckt: plan(1, 0.12, g.entdeckt),
  stern: plan(1, 0.13, g.stern),
  geschafft: plan(1, 0.17, g.geschafft),
  auszeichnung: plan(1, 0.18, g.auszeichnung),
  einsammeln: plan(2, 0.1, g.einsammeln),
  countdown: plan(1, 0.11, g.countdown),
  startschuss: plan(1, 0.15, g.startschuss),
  zeitKnapp: plan(1, 0.06, g.zeitKnapp),
  medaille: plan(1, 0.16, g.medaille),
  ballon: plan(2, 0.11, g.ballon),
  gespenst: plan(1, 0.1, g.gespenst),
  schrittStein: plan(6, 0.03, s.schrittStein),
  schrittGras: plan(6, 0.022, s.schrittGras),
  schrittKies: plan(6, 0.03, s.schrittKies),
  schrittHolz: plan(6, 0.034, s.schrittHolz),
  schrittLaub: plan(6, 0.026, s.schrittLaub),
  tuer: plan(2, 0.085, s.tuer),
  tuerLaden: plan(2, 0.075, s.tuerLaden),
  tuerSchwer: plan(2, 0.1, s.tuerSchwer),
  autotuer: plan(3, 0.11, f.autotuer),
  anlasser: plan(2, 0.075, (r) => f.anlasser(r, false)),
  anlasserDiesel: plan(2, 0.085, (r) => f.anlasser(r, true)),
  klingel: plan(1, 0.075, f.klingel),
  stoss: plan(4, 0.17, f.stoss),
  huetchen: plan(3, 0.1, f.huetchen),
  hupe: plan(1, 0.09, () => f.hupe([415, 523], 0.34)),
  hupeTief: plan(1, 0.1, () => f.hupe([233, 294], 0.55)),
  druckluft: plan(2, 0.05, f.druckluft),
  amsel: plan(4, 0.034, n.amsel),
  meise: plan(2, 0.028, n.meise),
  spatz: plan(4, 0.026, n.spatz),
  buchfink: plan(2, 0.03, n.buchfink),
  taube: plan(2, 0.03, n.taube),
  kuckuck: plan(2, 0.028, n.kuckuck),
  specht: plan(2, 0.03, n.specht),
  moewe: plan(3, 0.036, n.moewe),
  fluegel: plan(2, 0.06, n.fluegel),
  kuh: plan(3, 0.07, n.kuh),
  schaf: plan(4, 0.055, n.schaf),
  ente: plan(3, 0.055, n.ente),
  hund: plan(3, 0.08, n.hund),
  huhn: plan(3, 0.045, n.huhn),
  frosch: plan(1, 0.04, n.frosch),
  ball: plan(4, 0.09, o.ball),
  jubel: plan(1, 0.1, o.jubel),
  platsch: plan(3, 0.07, n.platsch),
  glocke: plan(1, 0.08, o.glocke),
  hammer: plan(3, 0.055, o.hammer),
  zughorn: plan(1, 0.09, o.zughorn),
  warnglocke: plan(1, 0.05, o.warnglocke),
  schiffshorn: plan(1, 0.09, o.schiffshorn),
  lukas: plan(1, 0.08, o.lukas),
};

const MOTOR_LAUT: Readonly<Record<Motorart, number>> = { klein: 0.05, sport: 0.06, diesel: 0.056, lkw: 0.064, traktor: 0.068, roller: 0.044, quad: 0.056 };
const UMGEBUNG: Readonly<Record<(typeof UMGEBUNGEN)[number], readonly [number, Bauplan['bauen']]>> = {
  wind: [0.02, n.wind], blaetter: [0.026, n.blaetter], fluss: [0.036, n.fluss], wellen: [0.04, n.wellen], brunnen: [0.036, n.brunnen], menge: [0.05, o.menge],
  zug: [0.1, o.zug], rollen: [0.04, f.rollen], rollenKies: [0.05, f.rollenKies], quietschen: [0.05, f.quietschen], freilauf: [0.035, f.freilauf],
};

const PLAENE = {
  ...EINZELN,
  ...Object.fromEntries(MOTORARTEN.flatMap((m) => [
    [`${m}Leer`, plan(1, MOTOR_LAUT[m] * 0.8, (r) => f.motor(r, m, false))],
    [`${m}Last`, plan(1, MOTOR_LAUT[m], (r) => f.motor(r, m, true))],
  ])),
  ...Object.fromEntries(UMGEBUNGEN.map((u) => [u, plan(1, ...UMGEBUNG[u])])),
} as Readonly<Record<KlangName, Bauplan>>;

/** Reihenfolge der Berechnung: Bedienung zuerst, die langen Schleifen zuletzt. */
export const ALLE_KLAENGE: readonly (Einzelklang | Schleifenklang)[] = [...EINZELKLAENGE, ...SCHLEIFEN];

/** Alle Fassungen eines Klangs, je mit einem oder zwei Kanälen, auf Lautheit gebracht. */
export function berechnen(name: KlangName): Welle[][] {
  const { fassungen, laut, bauen } = PLAENE[name];
  return Array.from({ length: fassungen }, (_, i) => {
    const x = bauen(wuerfel(name, i));
    const kanaele = x instanceof Float32Array ? [x] : [x.links, x.rechts];
    pegeln(kanaele, laut);
    return (SCHLEIFEN as readonly string[]).includes(name) ? kanaele : kuerzen(kanaele);
  });
}
