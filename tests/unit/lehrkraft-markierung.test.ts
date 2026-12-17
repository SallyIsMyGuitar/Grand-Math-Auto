// LK-1/LK-2: Pfeil über Lehrkräften (unentdeckt blinkend, gefunden ruhig) und Kartenmarke mit Anfangsbuchstaben.
import { describe, expect, it } from 'vitest';
import { TEACHERS } from '../../src/characters';
import { PALETTE_V2 as P } from '../../src/scenes/chunks/palette';
import { HOEHE, PFEIL_OBERKANTE, SPITZE, pfeilZustand } from '../../src/scenes/lehrkraftPfeilZustand';
import { lehrkraftInitiale } from '../../src/ui/lehrkraftMarke';

describe('Lehrkraft-Pfeil (LK-1, LK-E1)', () => {
  it('unentdeckt: blinkt (Farbwechsel gelb/orange) und wippt', () => {
    const z = Array.from({ length: 240 }, (_, i) => pfeilZustand(i, false));
    expect(new Set(z.map((q) => q.farbe))).toEqual(new Set([P.A1, P.A6]));
    expect(Math.max(...z.map((q) => q.hub)) - Math.min(...z.map((q) => q.hub))).toBeGreaterThanOrEqual(3);
  });

  it('gefunden: ruhiger Pfeil ohne Blinken, nur leichtes Wippen', () => {
    const z = Array.from({ length: 240 }, (_, i) => pfeilZustand(i, true));
    expect(new Set(z.map((q) => q.farbe))).toEqual(new Set([P.N8]));
    expect(Math.max(...z.map((q) => q.hub)) - Math.min(...z.map((q) => q.hub))).toBeLessThanOrEqual(2);
  });

  it('hängt nur von den Simulationsschritten ab und bleibt unter der Oberkante', () => {
    for (let i = 0; i < 500; i += 7) {
      expect(pfeilZustand(i, false)).toEqual(pfeilZustand(i, false));
      expect(pfeilZustand(i, false).hub + SPITZE + HOEHE).toBeLessThanOrEqual(PFEIL_OBERKANTE);
    }
  });
});

describe('Kartenmarke gefundener Lehrkräfte (LK-2)', () => {
  it('jede Lehrkraft hat einen Anfangsbuchstaben aus dem Nachnamen', () => {
    for (const t of TEACHERS) {
      const i = lehrkraftInitiale(t.id);
      expect(i, t.id).toMatch(/^[A-ZÄÖÜ]$/);
      expect(t.displayName.split(/\s+/).pop()!.charAt(0).toUpperCase()).toBe(i);
    }
    expect(lehrkraftInitiale('gibt-es-nicht')).toBe('?');
  });
});
