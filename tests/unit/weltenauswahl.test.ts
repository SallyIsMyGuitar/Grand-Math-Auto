import { describe, expect, it } from 'vitest';
import { MAP_REGISTRY, weltSelection } from '../../src/world/maps';
import { belebungsFaktor, istSpielwelt, WELT_IDS } from '../../src/world/welten';
import { WELT_LISTEN } from '../../src/progress';
import { WELTEN, WELTENAUSWAHL_EREIGNIS, karte, weltenListe } from '../../src/ui/weltenauswahl';

describe('Weltenliste (GRAFIK-06, W2-2)', () => {
  it('vier Welten in fester Reihenfolge mit kumulativem Grundwissen (W34-S1)', () => {
    expect(WELTEN.map((w) => [w.id, w.nummer, w.welt, w.umfang])).toEqual([
      ['welt-1', 1, 'zahlenheim', 'Grundwissen 5/6'],
      ['welt-2', 2, 'termstadt', 'Grundwissen 5–7'],
      ['welt-3', 3, 'achsenburg', 'Grundwissen 5–8'],
      ['welt-4', 4, 'wurzelburg', 'Grundwissen 5–9'],
    ]);
    expect(WELTEN[0]).toMatchObject({ stand: 'spielbar', karte: 'Karte 1 · Zahlenheim' });
  });

  it('der Stand jeder Welt folgt allein dem Kartenregister; ohne Eintrag „In Arbeit“', () => {
    for (const w of WELTEN) {
      const eintrag = MAP_REGISTRY.find((e) => e.key === w.welt);
      expect(w.stand, w.id).toBe(eintrag?.stand ?? 'arbeit');
      expect(w.karte === null, w.id).toBe(!eintrag);
    }
    const nurDrei = weltenListe([{ key: 'achsenburg', label: 'Achsenburg', stand: 'begehbar', load: MAP_REGISTRY[0]!.load }]);
    expect(nurDrei.map((w) => w.stand)).toEqual(['arbeit', 'arbeit', 'begehbar', 'arbeit']);
    expect(nurDrei[2]!.karte).toBe('Karte 3 · Achsenburg');
    // Platzhalter sind deaktiviert, alle anderen Karten wählbar (seit W34-A3 gibt es im Spiel keinen Platzhalter mehr).
    expect(nurDrei.map((w) => karte(w).includes('disabled aria-disabled="true"'))).toEqual([true, true, false, true]);
    expect(WELTEN.some((w) => karte(w).includes('disabled'))).toBe(false);
  });

  it('LP-2: jede spielbare Karte zeigt die Porträts ihrer Lehrkräfte, zunächst alle grau; Platzhalterkarten zeigen keine', () => {
    for (const w of WELTEN) {
      const html = karte(w);
      expect([...html.matchAll(/data-lehrkraft="([^"]+)" data-gefunden="nein" src="[^"]+"/g)].map((m) => m[1]), w.id).toEqual([...WELT_LISTEN[w.welt].teachers]);
    }
    expect(karte({ ...WELTEN[1]!, stand: 'arbeit' })).not.toContain('wa-lehrkraefte');
  });

  it('jeder Registereintrag lädt eine Karte, deren Kennung dem Schlüssel entspricht', () => {
    for (const e of MAP_REGISTRY) {
      expect(WELT_IDS).toContain(e.key);
      expect(e.stand).toBeDefined();
      expect(weltSelection(e.key)!.load().data.id).toBe(e.key);
    }
    expect(weltSelection('gibtsnicht')).toBeNull();
  });

  it('Spielwelten und Belebung: Testkarten zählen nicht, Zahlenheim hat Faktor 1', () => {
    expect(istSpielwelt('termstadt')).toBe(true);
    expect(istSpielwelt('fixture-kanaele')).toBe(false);
    expect(istSpielwelt(undefined)).toBe(false);
    expect(belebungsFaktor(5120, 3840)).toBe(1);
    expect(belebungsFaktor(6400, 4800)).toBeCloseTo(1.25, 6);
  });

  it('Rückkehrereignis hat einen eigenen Namensraum', () => {
    expect(WELTENAUSWAHL_EREIGNIS).toBe('gma:weltenauswahl');
  });
});
