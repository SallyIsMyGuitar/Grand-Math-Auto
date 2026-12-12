import { describe, expect, it } from 'vitest';
import { getTeacher, TEACHERS, TEACHER_ACCESSORIES, validateCharacterCatalog, type TeacherCharacter } from '../../src/characters';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim';
import { compileWorldSpec } from '../../src/world/spec/compile';
import { deriveTeacherProviders } from '../../src/world/spec/teachers';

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

  it('ZH-R16: Lücken in dünn besetzten Listen werden mit Index gemeldet (nicht von forEach übersprungen)', () => {
    const hole = (at: number): TeacherCharacter[] => {
      const c = clone();
      delete (c as unknown as Record<number, unknown>)[at]; // Lücke, Länge bleibt 8
      return c;
    };
    for (const at of [0, 3, 7]) {
      const c = hole(at);
      expect(c).toHaveLength(8);
      expect(at in c).toBe(false);
      expect(validateCharacterCatalog(c), `Lücke bei Index ${at}`).toEqual([`Charakter[${at}]: Lücke in der Liste (fehlender Eintrag)`]);
    }
    // mehrere Lücken, auch am Ende (`length` größer als der letzte belegte Index) und eine vollständig leere Liste
    const several = clone();
    delete (several as unknown as Record<number, unknown>)[1];
    delete (several as unknown as Record<number, unknown>)[5];
    expect(validateCharacterCatalog(several)).toEqual([
      'Charakter[1]: Lücke in der Liste (fehlender Eintrag)',
      'Charakter[5]: Lücke in der Liste (fehlender Eintrag)',
    ]);
    const tail = clone();
    tail.length = 10;
    expect(validateCharacterCatalog(tail)).toEqual(['Charakter[8]: Lücke in der Liste (fehlender Eintrag)', 'Charakter[9]: Lücke in der Liste (fehlender Eintrag)']);
    expect(validateCharacterCatalog(new Array(2) as never)).toHaveLength(2);
    // ein explizit gesetztes `undefined` ist keine Lücke, aber ebenfalls ungültig
    expect(validateCharacterCatalog([undefined] as never)).toEqual(['Charakter[0]: Objekt erwartet']);
    // Negativkontrolle: `forEach` übersieht die Lücke (so prüfte die frühere Implementierung)
    let visited = 0;
    hole(2).forEach(() => visited++);
    expect(visited).toBe(7);
  });

  it('ZH-R16: ein Katalog mit Lücke wird von der Ableitung abgelehnt (kein Anbieter, Fehler mit Index)', () => {
    const c = clone();
    delete (c as unknown as Record<number, unknown>)[4];
    const d = deriveTeacherProviders(buildZahlenheimSpec(), c);
    expect(d.providers).toEqual([]);
    expect(d.errors).toEqual(['Charakterkatalog: Charakter[4]: Lücke in der Liste (fehlender Eintrag)']);
    expect(() => compileWorldSpec(buildZahlenheimSpec(), { characters: c })).toThrow(/Charakter\[4\]: Lücke/);
  });

  it('wirft bei kaputten Eingaben nie', () => {
    for (const bad of [null, undefined, 5, 'x', {}, [null], [5], [{}], [[]]]) {
      expect(() => validateCharacterCatalog(bad as never), JSON.stringify(bad)).not.toThrow();
    }
    expect(validateCharacterCatalog(null as never)).not.toEqual([]);
    expect(validateCharacterCatalog([null] as never)).not.toEqual([]);
  });
});
