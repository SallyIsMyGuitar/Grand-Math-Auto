import { TEACHER_ACCESSORIES, type TeacherCharacter } from './types';

const ID_PATTERN = /^[a-z]+(-[a-z]+)*$/;
const MAX_GREETING = 200;
const nonEmpty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

/**
 * Strukturprüfung eines Charakterkatalogs (ZH-20). Gibt verständliche Fehlermeldungen zurück und wirft nie; der
 * Weltcompiler ruft sie auf, bevor er Provider ableitet. Die Zuordnung zu Standorten prüft die Ableitung
 * (`src/world/spec/teachers.ts`), nicht der Katalog.
 */
export function validateCharacterCatalog(catalog: readonly TeacherCharacter[]): string[] {
  const errors: string[] = [];
  if (!Array.isArray(catalog)) return ['Charakterkatalog muss eine Liste sein'];
  const seen = new Set<string>();
  // Klassische Indexschleife statt `forEach`: `forEach` überspringt Lücken in dünn besetzten Listen (ZH-R16).
  for (let i = 0; i < catalog.length; i++) {
    if (!(i in catalog)) {
      errors.push(`Charakter[${i}]: Lücke in der Liste (fehlender Eintrag)`);
      continue;
    }
    const c = catalog[i] as unknown as Record<string, unknown> | null;
    if (typeof c !== 'object' || c === null) {
      errors.push(`Charakter[${i}]: Objekt erwartet`);
      continue;
    }
    const label = typeof c['id'] === 'string' ? `Charakter ${c['id']}` : `Charakter[${i}]`;
    if (typeof c['id'] !== 'string' || !ID_PATTERN.test(c['id'])) errors.push(`${label}: "id" muss aus Kleinbuchstaben und Bindestrichen bestehen`);
    else if (seen.has(c['id'])) errors.push(`${label}: doppelte Charakter-ID`);
    else seen.add(c['id']);
    if (!nonEmpty(c['displayName'])) errors.push(`${label}: "displayName" fehlt`);
    if (!nonEmpty(c['greeting'])) errors.push(`${label}: "greeting" fehlt`);
    else if ((c['greeting'] as string).length > MAX_GREETING) errors.push(`${label}: "greeting" ist länger als ${MAX_GREETING} Zeichen`);
    if (!nonEmpty(c['quirk'])) errors.push(`${label}: "quirk" fehlt`);
    if (c['hint'] !== undefined && !nonEmpty(c['hint'])) errors.push(`${label}: "hint" muss, falls vorhanden, ein nicht leerer Text sein`);
    const look = c['look'] as Record<string, unknown> | undefined;
    if (typeof look !== 'object' || look === null) errors.push(`${label}: "look" fehlt`);
    else {
      const col = look['color'];
      if (typeof col !== 'number' || !Number.isInteger(col) || col < 0 || col > 0xffffff) errors.push(`${label}: look.color muss eine Farbe 0x000000 bis 0xffffff sein`);
      if (!TEACHER_ACCESSORIES.includes(look['accessory'] as never)) errors.push(`${label}: look.accessory muss ${TEACHER_ACCESSORIES.join('/')} sein`);
    }
  }
  return errors;
}
