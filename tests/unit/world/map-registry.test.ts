import { describe, expect, it } from 'vitest';
import { fixtureMapEntries } from '../../../src/testing/fixtureMaps';
import { DEFAULT_MAP_KEY, MAP_REGISTRY, resolveMapSelection } from '../../../src/world/maps';

describe('Kartenwahl (?welt=…, F1)', () => {
  it('ohne Parameter: Standardwelt Diedorf, kein Hinweis', () => {
    for (const search of ['', '?', '?x=1', '?foo=bar&baz']) {
      const s = resolveMapSelection(search);
      expect(s.key, search).toBe('diedorf');
      expect(s.notice).toBeNull();
      expect(s.requested).toBeNull();
      expect(s.load().data.id).toBe('diedorf-testkarte');
    }
    expect(DEFAULT_MAP_KEY).toBe('diedorf');
  });

  it('bekannte Welten, unabhängig von Groß-/Kleinschreibung und Leerraum', () => {
    for (const search of ['?welt=zahlenheim', '?welt=Zahlenheim', '?welt=ZAHLENHEIM', '?welt=%20zahlenheim%20', '?a=1&welt=zahlenheim']) {
      const s = resolveMapSelection(search);
      expect(s.key, search).toBe('zahlenheim');
      expect(s.notice, search).toBeNull();
      expect(s.load().data.id).toBe('zahlenheim');
    }
    expect(resolveMapSelection('?welt=diedorf').load().data.id).toBe('diedorf-testkarte');
  });

  it('unbekannte, leere, mehrfache und überlange Werte führen kontrolliert zur Standardwelt mit Hinweis', () => {
    const cases: [string, RegExp][] = [
      ['?welt=gibtsnicht', /Unbekannte Welt „gibtsnicht“/],
      ['?welt=', /leer/],
      ['?welt=%20%20', /leer/],
      ['?welt=zahlenheim&welt=diedorf', /mehrfach/],
      ['?welt=zahlenheim&welt=zahlenheim', /mehrfach/],
      [`?welt=${'a'.repeat(500)}`, /zu lang/],
      ['?welt=../etc/passwd', /Unbekannte Welt/],
      ['?welt=<script>alert(1)</script>', /Unbekannte Welt/],
      ['?welt=fixture-kanaele', /Unbekannte Welt/], // Testwelten gehören nicht ins produktive Register
    ];
    for (const [search, notice] of cases) {
      const s = resolveMapSelection(search);
      expect(s.key, search).toBe('diedorf');
      expect(s.notice, search).toMatch(notice);
      expect(s.load().data.id).toBe('diedorf-testkarte');
    }
  });

  it('wirft nie, auch bei kaputten Zeichenfolgen; sehr lange Eingaben werden im Hinweis gekürzt', () => {
    for (const search of ['?welt=%E0%A4%A', '?%%%', 'welt=zahlenheim', '#welt=zahlenheim', '?welt=\u0000']) expect(() => resolveMapSelection(search), search).not.toThrow();
    expect(resolveMapSelection(`?welt=${'x'.repeat(41)}`).notice!.length).toBeLessThan(200);
  });

  it('jede Auswahl lädt eine frische Karte (veränderliche Collider werden nicht geteilt)', () => {
    const a = resolveMapSelection('').load();
    const b = resolveMapSelection('').load();
    expect(a).not.toBe(b);
    expect(a.colliders).not.toBe(b.colliders);
  });

  it('Register: eindeutige Schlüssel, Testwelten nur über ein ausdrücklich übergebenes Register', () => {
    const keys = MAP_REGISTRY.map((e) => e.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toEqual(['diedorf', 'zahlenheim']);
    const withFixtures = [...MAP_REGISTRY, ...fixtureMapEntries];
    expect(resolveMapSelection('?welt=fixture-kanaele', withFixtures).load().data.id).toBe('fixture-kanaele');
    expect(() => resolveMapSelection('?welt=x', [{ key: 'andere', load: () => MAP_REGISTRY[0]!.load() }])).toThrow(/Standardwelt/);
  });
});
