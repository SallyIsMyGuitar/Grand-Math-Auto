import { describe, expect, it } from 'vitest';
import { WELTEN, WELTENAUSWAHL_EREIGNIS } from '../../src/ui/weltenauswahl';

describe('GRAFIK-06 Weltenliste', () => {
  it('vier Welten in fester Reihenfolge, nur Welt 1 spielbar (Karte 1 Zahlenheim)', () => {
    expect(WELTEN.map((w) => [w.id, w.nummer, w.umfang, w.spielbar])).toEqual([
      ['welt-1', 1, 'Grundwissen 5/6', true],
      ['welt-2', 2, 'Grundwissen 7', false],
      ['welt-3', 3, 'Grundwissen 8', false],
      ['welt-4', 4, 'Grundwissen 9', false],
    ]);
    expect(WELTEN[0]!.karte).toContain('Zahlenheim');
    for (const w of WELTEN.slice(1)) expect(w.karte).toBeNull();
  });

  it('Rückkehrereignis hat einen eigenen Namensraum', () => {
    expect(WELTENAUSWAHL_EREIGNIS).toBe('gma:weltenauswahl');
  });
});
