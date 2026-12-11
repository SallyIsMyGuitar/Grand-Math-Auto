import { describe, expect, it } from 'vitest';
import { fixtureMapEntries } from '../../../src/testing/fixtureMaps';
import { DEFAULT_MAP_KEY, MAP_REGISTRY, resolveMapSelection, selectMap } from '../../../src/world/maps';

describe('Kartenwahl (interne Testauswahl ?welt=…, F1 geändert)', () => {
  it('ohne Parameter: Standardwelt Zahlenheim, kein Hinweis', () => {
    for (const search of ['', '?', '?x=1', '?foo=bar&baz']) {
      const s = resolveMapSelection(search);
      expect(s.key, search).toBe('zahlenheim');
      expect(s.notice).toBeNull();
      expect(s.requested).toBeNull();
      expect(s.load().data.id).toBe('zahlenheim');
    }
    expect(DEFAULT_MAP_KEY).toBe('zahlenheim');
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
      expect(s.key, search).toBe('zahlenheim');
      expect(s.notice, search).toMatch(notice);
      expect(s.load().data.id).toBe('zahlenheim');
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

describe('Öffentlicher Build: kein URL-Parameter zur Kartenauswahl (F1, geändert 11.12.2026)', () => {
  it('ohne URL-Auswertung wird die URL vollständig ignoriert: Standardwelt, kein Hinweis', () => {
    for (const search of ['?welt=zahlenheim', '?welt=diedorf', '?welt=gibtsnicht', '?welt=', '?welt=a&welt=b', '?welt=fixture-kanaele']) {
      const s = selectMap(search, MAP_REGISTRY, false);
      expect(s.key, search).toBe(DEFAULT_MAP_KEY);
      expect(s.notice, search).toBeNull();
      expect(s.requested, search).toBeNull();
    }
  });

  it('mit URL-Auswertung (nur E2E-Build) wählt der Parameter die Welt', () => {
    expect(selectMap('?welt=zahlenheim', MAP_REGISTRY, true).key).toBe('zahlenheim');
    expect(selectMap('?welt=gibtsnicht', MAP_REGISTRY, true).notice).toMatch(/Unbekannte Welt/);
  });

  it('Standardwelt ist Zahlenheim (F1); Diedorf ist nur noch intern explizit wählbar', () => {
    expect(DEFAULT_MAP_KEY).toBe('zahlenheim');
    expect(selectMap('', MAP_REGISTRY, false).load().data.id).toBe('zahlenheim');
    expect(selectMap('?welt=diedorf', MAP_REGISTRY, true).load().data.id).toBe('diedorf-testkarte');
  });
});
