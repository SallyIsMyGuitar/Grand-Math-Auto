import { describe, expect, it } from 'vitest';
import { getTeacher, TEACHERS, TEACHER_ACCESSORIES, validateCharacterCatalog, type TeacherCharacter } from '../../src/characters';

const EXPECTED_IDS = ['herr-ziffer', 'frau-bruchmann', 'herr-komma', 'frau-mass', 'herr-winkel', 'frau-kubik', 'herr-unbekannt', 'frau-zufall'];
const clone = (): TeacherCharacter[] => structuredClone(TEACHERS) as TeacherCharacter[];

describe('Charakterkatalog der acht Lehrkräfte (ZH-20)', () => {
  it('enthält genau die acht Lehrkräfte von Zahlenheim in der Reihenfolge von GDD 14.2', () => {
    expect(TEACHERS.map((t) => t.id)).toEqual(EXPECTED_IDS);
    expect(TEACHERS.map((t) => t.displayName)).toEqual([
      'Herr Ziffer', 'Frau Bruchmann', 'Herr Komma', 'Frau Maß', 'Herr Winkel', 'Frau Kubik', 'Herr Unbekannt', 'Frau Zufall',
    ]);
  });

  it('ist gültig; Katalog und Zugriff sind eindeutig', () => {
    expect(validateCharacterCatalog(TEACHERS)).toEqual([]);
    for (const id of EXPECTED_IDS) expect(getTeacher(id)?.id).toBe(id);
    expect(getTeacher('unbekannt')).toBeUndefined();
  });

  it('enthält weder Koordinaten noch mathematische Spezialgebiete (eine Quelle je Information)', () => {
    const allowed = ['id', 'displayName', 'greeting', 'quirk', 'hint', 'look'];
    for (const t of TEACHERS) {
      expect(Object.keys(t).filter((k) => !allowed.includes(k)), t.id).toEqual([]);
      expect(Object.keys(t.look).sort(), t.id).toEqual(['accessory', 'color']);
    }
  });

  it('Begrüßungen sind reine Charaktertexte ohne Angebot oder Aufgabe (G9)', () => {
    for (const t of TEACHERS) {
      expect(t.greeting, t.id).not.toMatch(/auftrag|mission|aufgabe|angebot|vorschau|annehmen/i);
      expect(t.greeting.length, t.id).toBeGreaterThan(20);
      expect(t.greeting.length, t.id).toBeLessThanOrEqual(200);
    }
  });

  it('jede Lehrkraft hat ein eigenes Kennzeichen; Farbe ist nie das einzige Merkmal', () => {
    expect(new Set(TEACHERS.map((t) => t.look.accessory)).size).toBe(8);
    expect(new Set(TEACHERS.map((t) => t.look.color)).size).toBe(8);
    for (const t of TEACHERS) expect(TEACHER_ACCESSORIES).toContain(t.look.accessory);
  });

  it('der Katalog nennt vor der Begegnung keinen Hinweistext (Hinweise folgen mit dem Abenteuerbuch)', () => {
    for (const t of TEACHERS) expect(t.hint).toBeUndefined();
  });
});

describe('Katalogvalidierung: Negativfälle', () => {
  const messages = (mutate: (c: TeacherCharacter[]) => void): string => {
    const c = clone();
    mutate(c);
    return validateCharacterCatalog(c).join('\n');
  };

  it('meldet doppelte, leere und ungültige Kennungen', () => {
    expect(messages((c) => { c[1]!.id = c[0]!.id; })).toMatch(/doppelte Charakter-ID/);
    expect(messages((c) => { c[0]!.id = ''; })).toMatch(/"id" muss/);
    expect(messages((c) => { c[0]!.id = 'Herr Ziffer'; })).toMatch(/"id" muss/);
  });

  it('meldet fehlende oder leere Texte und überlange Begrüßungen', () => {
    expect(messages((c) => { c[0]!.displayName = '  '; })).toMatch(/displayName/);
    expect(messages((c) => { c[0]!.greeting = ''; })).toMatch(/greeting/);
    expect(messages((c) => { c[0]!.greeting = 'x'.repeat(201); })).toMatch(/länger als 200/);
    expect(messages((c) => { c[0]!.quirk = ''; })).toMatch(/quirk/);
    expect(messages((c) => { c[0]!.hint = ' '; })).toMatch(/hint/);
  });

  it('meldet ungültiges Aussehen', () => {
    expect(messages((c) => { (c[0] as unknown as { look?: unknown }).look = undefined; })).toMatch(/look/);
    expect(messages((c) => { c[0]!.look.color = -1; })).toMatch(/Farbe/);
    expect(messages((c) => { c[0]!.look.color = 1.5; })).toMatch(/Farbe/);
    expect(messages((c) => { (c[0]!.look as { accessory: string }).accessory = 'hut'; })).toMatch(/accessory/);
  });

  it('wirft bei kaputten Eingaben nie', () => {
    for (const bad of [null, undefined, 5, 'x', {}, [null], [5], [{}], [[]]]) {
      expect(() => validateCharacterCatalog(bad as never), JSON.stringify(bad)).not.toThrow();
    }
    expect(validateCharacterCatalog(null as never)).not.toEqual([]);
    expect(validateCharacterCatalog([null] as never)).not.toEqual([]);
  });
});
