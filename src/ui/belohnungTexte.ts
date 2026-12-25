// Texte der Belohnungsspiele für Dialog und Abenteuerbuch (BS-E1).
import type { VehicleKind } from '../entities/vehicle';
import type { Belohnungsspiel } from '../belohnung/katalog';
import { zeitText } from '../belohnung/steuerung';
import { MEDAILLE_NAME, type Medaille } from '../progress/belohnung';

export const VEHICLE_ART_NAME: Readonly<Record<VehicleKind, string>> = {
  kleinwagen: 'Auto',
  lieferwagen: 'Lieferwagen',
  bus: 'Bus',
  traktor: 'Traktor',
  fahrrad: 'Fahrrad',
  motorroller: 'Motorroller',
  taxi: 'Taxi',
  muellwagen: 'Müllwagen',
  cabrio: 'Cabrio',
  quad: 'Quad',
  kipplaster: 'Kipplaster',
  gelaendewagen: 'Geländewagen',
  wohnmobil: 'Wohnmobil',
  holztransporter: 'Holztransporter',
  postauto: 'Postauto',
};

/** Zeilen zu Medaillengrenzen, bester Medaille und Bestzeit der Sitzung. */
export function belohnungZeile(spiel: Belohnungsspiel, medaille: Medaille | null, bestzeit: number | null): string[] {
  const out: string[] = [`Start: ${spiel.ort}`];
  if (spiel.art === 'eigen') {
    out.push(...spiel.regeln);
  } else if (spiel.art === 'zeitfahren') {
    const [g, si, b] = spiel.zeiten;
    out.push(`Gold bis ${zeitText(g)}, Silber bis ${zeitText(si)}, Bronze bis ${zeitText(b)}`);
  } else {
    const [, si, b] = spiel.fehler;
    out.push(`Gold ohne Fehler, Silber bis ${si} Fehler, Bronze bis ${b} Fehler`);
  }
  out.push(`Deine beste Medaille: ${medaille ? MEDAILLE_NAME[medaille] : 'noch keine'}`);
  if (bestzeit !== null && spiel.art === 'eigen') {
    if (spiel.bestwert) out.push(`Deine Bestleistung heute: ${spiel.bestwert.text(bestzeit)}`);
  } else if (bestzeit !== null) out.push(`Deine Bestzeit heute: ${zeitText(bestzeit)}`);
  return out;
}
