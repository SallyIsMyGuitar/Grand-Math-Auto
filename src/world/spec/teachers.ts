import { validateCharacterCatalog } from '../../characters/validate';
import type { TeacherCharacter } from '../../characters/types';
import type { FigureBarrier } from '../softBarrier';
import type { Provider } from '../types';
import type { WorldSpecV2 } from './types';

export interface TeacherDerivation {
  providers: Provider[];
  errors: string[];
}

/**
 * Leitet die Lehrkraft-Anbieter einer Karte ab (ZH-20): je Ort der Art `lehrkraft` ein `Provider` an **derselben**
 * Position. Der Ort (`places`) ist die einzige Positionsquelle; der Katalog liefert nur Name und Begrüßung. Der Verweis
 * läuft über `PlaceSpec.ref` = `TeacherCharacter.id` = `Provider.id`.
 *
 * Die abgeleiteten Anbieter sind reine Charaktere (G9): kein Angebot, bis zur ersten Begegnung verborgen (`concealed`).
 * Ohne Katalog (Aufruf ohne `characters`) werden keine Anbieter abgeleitet; Orte der Art `lehrkraft` bleiben dann reine
 * Ortsangaben (bisheriges Verhalten). Die Funktion wirft nie.
 */
export function deriveTeacherProviders(spec: WorldSpecV2, characters: readonly TeacherCharacter[] | undefined): TeacherDerivation {
  if (characters === undefined) return { providers: [], errors: [] };
  const errors: string[] = validateCharacterCatalog(characters).map((e) => `Charakterkatalog: ${e}`);
  if (errors.length > 0) return { providers: [], errors };

  const byId = new Map(characters.map((c) => [c.id, c]));
  const used = new Set<string>();
  const providers: Provider[] = [];
  for (const place of spec.places ?? []) {
    if (place.kind !== 'lehrkraft') continue;
    if (place.ref === undefined) {
      errors.push(`Lehrkraftort ${place.id}: "ref" fehlt (Verweis auf den Charakterkatalog)`);
      continue;
    }
    const character = byId.get(place.ref);
    if (!character) {
      errors.push(`Lehrkraftort ${place.id}: Charakter "${place.ref}" fehlt im Charakterkatalog`);
      continue;
    }
    if (used.has(character.id)) {
      errors.push(`Lehrkraftort ${place.id}: Charakter "${character.id}" ist bereits einem anderen Ort zugeordnet`);
      continue;
    }
    used.add(character.id);
    providers.push({
      id: character.id,
      kind: 'teacher',
      displayName: character.displayName,
      x: place.x,
      y: place.y,
      greeting: character.greeting,
      concealed: true,
    });
  }
  return { providers, errors };
}

/**
 * Weiche Sperren der Lehrkräfte (ZH-23, H-1): je abgeleitetem Anbieter eine Sperre an **derselben** Position, zunächst nur im
 * Fahrzeugkanal (Fahrzeuge stoppen vor Lehrkräften). Der Fußgängerkanal bleibt unverändert; für spätere Passanten genügt es,
 * den Kanal `fussgaenger` einzutragen. Keine eigenen Koordinaten.
 */
export function deriveTeacherBarriers(providers: readonly Provider[]): FigureBarrier[] {
  return providers.map((p) => ({ id: p.id, x: p.x, y: p.y, channels: ['fahrzeug'] as const }));
}
