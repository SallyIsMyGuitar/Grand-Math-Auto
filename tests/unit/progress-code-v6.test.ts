/** BS-2: Spielstandscode Version 6, Medaillen der Welten 2 bis 4. Die Spiellisten sind hier durch feste Testlisten ersetzt. */
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/progress/belohnung', async (original) => {
  const echt = await original<typeof import('../../src/progress/belohnung')>();
  const WELT_BELOHNUNGEN = { termstadt: ['t-1', 't-2'], achsenburg: ['a-1', 'a-2', 'a-3', 'a-4'], wurzelburg: ['w-1'] };
  return { ...echt, WELT_BELOHNUNGEN, ALLE_BELOHNUNGEN: [...echt.BELOHNUNGSSPIELE, ...Object.values(WELT_BELOHNUNGEN).flat()] };
});

const { decodeProgress, discoverTeacher, emptyProgress, encodeProgress, encodeProgressRaw, STANDARD_FIGUR, WELT_LISTEN } = await import('../../src/progress');
type Stand = ReturnType<typeof emptyProgress>;

const medaillen = (m: Record<string, number>): Pick<Stand, 'medaillen'> => ({ medaillen: m as Stand['medaillen'] });
const mitWelten = (s: Stand): Stand => ({ ...s, places: [...s.places, WELT_LISTEN.termstadt.discoveryPlaces[0]!, WELT_LISTEN.wurzelburg.specialPlaces[0]!] });

describe('Spielstandscode Version 6 (BS-2 Medaillen der Welten 2 bis 4)', () => {
  it('ohne Medaille der Welten 2 bis 4 bleiben die bisherigen Codes', () => {
    expect(encodeProgressRaw({ ...emptyProgress(), xp: 5000 })).toHaveLength(20);
    expect(encodeProgressRaw({ ...emptyProgress(), xp: 5000, ...medaillen({ 'zeitfahren-ortsrunde': 3 }) })).toHaveLength(24);
  });

  it('verlustfrei in Kombination mit allen anderen Blöcken', () => {
    const teile: ((s: Stand) => Stand)[] = [
      (s) => ({ ...s, medaillen: { ...s.medaillen, 'parcours-acker': 2 } }),
      (s) => ({ ...s, figur: { ...STANDARD_FIGUR, oberteil: 3 } }),
      mitWelten,
      (s) => discoverTeacher(s, 'herr-ziffer').state,
    ];
    for (let m = 0; m < 2 ** teile.length; m++) {
      const start: Stand = { ...emptyProgress(), xp: 1234, ...medaillen({ 't-2': 1, 'a-1': 2, 'a-4': 3, 'w-1': 3 }) };
      const s = teile.reduce((z, f, i) => (m & (1 << i) ? f(z) : z), start);
      const r = decodeProgress(encodeProgress(s));
      expect(r.ok, String(m)).toBe(true);
      if (r.ok) expect(r.state, String(m)).toEqual(s);
    }
  });

  it('jeder Einzelzeichenfehler wird erkannt', () => {
    const raw = encodeProgressRaw(mitWelten({ ...emptyProgress(), xp: 4321, ...medaillen({ 't-1': 2 }) }));
    for (let i = 0; i < raw.length; i++) {
      for (const ch of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') {
        if (ch !== raw[i]) expect(decodeProgress(raw.slice(0, i) + ch + raw.slice(i + 1)).ok, `${i}${ch}`).toBe(false);
      }
    }
  });
});
