import { TEACHERS } from './teachers';
import { TERMSTADT_TEACHER_CHARACTERS } from './termstadt';
import { ACHSENBURG_TEACHER_CHARACTERS, WURZELBURG_TEACHER_CHARACTERS } from './welten34';
import type { CharacterId, TeacherCharacter } from './types';

const BY_ID: ReadonlyMap<CharacterId, TeacherCharacter> = new Map([...TEACHERS, ...TERMSTADT_TEACHER_CHARACTERS, ...ACHSENBURG_TEACHER_CHARACTERS, ...WURZELBURG_TEACHER_CHARACTERS].map((t) => [t.id, t]));

/** Lehrkraft einer beliebigen Welt oder `undefined` (kein Wurf). */
export function getTeacher(id: CharacterId): TeacherCharacter | undefined {
  return BY_ID.get(id);
}
