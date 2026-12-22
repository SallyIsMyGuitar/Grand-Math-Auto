import { describe, expect, it } from 'vitest';
import { fixtureMapEntries } from '../../../src/testing/fixtureMaps';
import { DEFAULT_MAP_KEY, MAP_REGISTRY, resolveMapSelection, selectMap } from '../../../src/world/maps';

/** Register des instrumentierten E2E-Builds: Produktionsregister plus Testwelten (Diedorf, Kanäle). */
const E2E_REGISTRY = [...MAP_REGISTRY, ...fixtureMapEntries];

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
    expect(resolveMapSelection('?welt=diedorf', E2E_REGISTRY).load().data.id).toBe('diedorf-testkarte');
  });

  it('Diedorf ist im Produktionsregister nicht enthalten (ZH-R07): ohne E2E-Register fällt die Auswahl auf die Standardwelt zurück', () => {
    expect(MAP_REGISTRY.map((e) => e.key)).not.toContain('diedorf');
    const s = resolveMapSelection('?welt=diedorf');
    expect(s.key).toBe('zahlenheim');
    expect(s.notice).toMatch(/Unbekannte Welt „diedorf“/);
  });

  it('unbekannte, leere, mehrfache und überlange Werte führen kontrolliert zur Standardwelt mit Hinweis', () => {
    const cases: [string, RegExp][] = [
      ['?welt=gibtsnicht', /Unbekannte Welt „gibtsnicht“/],
      ['?welt=', /leer/],
      ['?welt=%20%20', /leer/],
      ['?welt=zahlenheim&welt=andere', /mehrfach/],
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

  it('Rückfallmeldung nennt die tatsächlich geladene Standardwelt (ZH-R09), nie Diedorf', () => {
    const fallback = MAP_REGISTRY.find((e) => e.key === DEFAULT_MAP_KEY)!;
    for (const search of ['?welt=gibtsnicht', '?welt=', '?welt=a&welt=b', `?welt=${'x'.repeat(80)}`]) {
      const notice = resolveMapSelection(search).notice!;
      expect(notice, search).toContain(`Es wird die Welt „${fallback.label}“ geladen.`);
      expect(notice, search).not.toMatch(/Diedorf/);
    }
    // Das Etikett folgt dem Register: eine andere Standardwelt wird in der Meldung benannt (kein fest eingetragener Name).
    const custom = [{ ...fallback, label: 'Testwelt Eins' }];
    expect(resolveMapSelection('?welt=nein', custom).notice).toContain('„Testwelt Eins“');
    // Auch mit dem Register des E2E-Builds (Diedorf vorhanden) bleibt die Rückfallwelt die Standardwelt.
    expect(resolveMapSelection('?welt=nein', E2E_REGISTRY).notice).toContain(`„${fallback.label}“`);
    expect(fallback.label).toBe(resolveMapSelection('').load().data.displayName);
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
    expect(keys).toEqual(['zahlenheim', 'termstadt', 'achsenburg', 'wurzelburg']);
    const withFixtures = E2E_REGISTRY;
    expect(withFixtures.map((e) => e.key)).toEqual(['zahlenheim', 'termstadt', 'achsenburg', 'wurzelburg', 'diedorf', 'fixture-kanaele']);
    expect(resolveMapSelection('?welt=fixture-kanaele', withFixtures).load().data.id).toBe('fixture-kanaele');
    expect(() => resolveMapSelection('?welt=x', [{ key: 'andere', label: 'Andere', load: () => MAP_REGISTRY[0]!.load() }])).toThrow(/Standardwelt/);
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
    expect(selectMap('?welt=diedorf', E2E_REGISTRY, true).key).toBe('diedorf');
  });

  it('Standardwelt ist Zahlenheim (F1); Diedorf ist nur noch intern explizit wählbar', () => {
    expect(DEFAULT_MAP_KEY).toBe('zahlenheim');
    expect(selectMap('', MAP_REGISTRY, false).load().data.id).toBe('zahlenheim');
    expect(selectMap('?welt=diedorf', E2E_REGISTRY, true).load().data.id).toBe('diedorf-testkarte');
    // Im öffentlichen Registerzustand ist Diedorf auch mit URL-Auswertung nicht wählbar.
    expect(selectMap('?welt=diedorf', MAP_REGISTRY, true).key).toBe('zahlenheim');
  });
});
