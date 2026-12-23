// BA-2 bis BA-4: Kartenkontrast, Fehlermeldungen beim Laden eines Codes, Anzeigedauer der Einblendungen.
import { describe, expect, it } from 'vitest';
import { COLORS } from '../../src/config';
import { decodeProgress, emptyProgress, encodeProgress } from '../../src/progress';
import { EINBLENDUNG_DAUER_MS, einblendungDauer } from '../../src/ui/einblendungen';
import { KARTEN_KONTUR } from '../../src/ui/zielmarken';
import { ERSTHINWEISE } from '../../src/tutorial/texte';

/** Kontrastverhältnis nach WCAG aus der relativen Leuchtdichte. */
function kontrast(a: number, b: number): number {
  const l = (c: number): number => {
    const [r, g, bl] = [c >> 16, (c >> 8) & 255, c & 255].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [l(a), l(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

describe('BA-2: Karte ohne Farbunterscheidung lesbar', () => {
  it('die Gebäudekontur hebt sich in der Helligkeit deutlich von Wiese und Straße ab (mindestens 3 : 1)', () => {
    const kontur = parseInt(KARTEN_KONTUR.slice(1), 16);
    for (const boden of [COLORS.grass, COLORS.road]) expect(kontrast(kontur, boden)).toBeGreaterThanOrEqual(3);
    expect(kontrast(COLORS.roofDark, COLORS.grass)).toBeGreaterThan(kontrast(COLORS.roof, COLORS.grass));
  });
});

describe('BA-3: Meldungen beim Laden eines Codes', () => {
  const meldung = (code: string): string => {
    const r = decodeProgress(code);
    return r.ok ? '' : r.message;
  };
  it('nennt die gezählten Zeichen ohne das Präfix', () => {
    expect(meldung('GMA-0800-2G')).toContain('stehen 6 Zeichen');
    expect(meldung('7')).toContain('steht 1 Zeichen');
  });
  it('nennt bei einem Tippfehler leicht verwechselbare Zeichen', () => {
    const code = encodeProgress({ ...emptyProgress(), xp: 20 });
    expect(decodeProgress(code).ok).toBe(true);
    expect(meldung(code.slice(0, -1) + (code.endsWith('3') ? '4' : '3'))).toContain('8 und B');
  });
});

describe('BA-4: Anzeigedauer nach Textlänge', () => {
  it('kurze Texte wie bisher, lange länger, höchstens 8 Sekunden', () => {
    expect(einblendungDauer({ text: 'Neuer Ort' })).toBe(EINBLENDUNG_DAUER_MS);
    const f = ERSTHINWEISE.fahrzeug;
    expect(einblendungDauer({ text: f.text, zusatz: f.touch })).toBeGreaterThan(5500);
    expect(einblendungDauer({ text: 'x'.repeat(500) })).toBe(8000);
  });
});
