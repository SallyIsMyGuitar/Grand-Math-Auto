// IC-1: Symbole für Browser-Tab und Homebildschirm sind vorhanden, richtig groß und auf allen Seiten eingebunden.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SYMBOLDATEIEN, symboleEinsetzen } from '../../scripts/viteSymbole';
import { rechtsseiten } from '../../src/rechtliches/seiten';

const datei = (p: string): URL => new URL(`../../${p}`, import.meta.url);

/** Breite, Höhe und Farbtyp aus dem PNG-Kopf (Farbtyp 2 = RGB ohne Transparenz). */
function png(p: string): { breite: number; hoehe: number; farbtyp: number } {
  const b = readFileSync(datei(p));
  expect(b.toString('latin1', 1, 4)).toBe('PNG');
  return { breite: b.readUInt32BE(16), hoehe: b.readUInt32BE(20), farbtyp: b[25]! };
}

describe('Symbole', () => {
  it('Homebildschirm-Symbole sind quadratisch und ohne Transparenz', () => {
    expect(png('art/symbol/apple-touch-icon.png')).toEqual({ breite: 180, hoehe: 180, farbtyp: 2 });
    expect(png('art/symbol/icon-192.png')).toEqual({ breite: 192, hoehe: 192, farbtyp: 2 });
    expect(png('art/symbol/favicon-32.png')).toMatchObject({ breite: 32, hoehe: 32 });
  });

  it('jede Seite bindet Tab- und Homebildschirm-Symbol ein, alle Verweise sind relativ und führen zu einer ausgelieferten Datei', () => {
    const seiten = { 'index.html': symboleEinsetzen(readFileSync(datei('index.html'), 'utf8')), ...rechtsseiten() };
    for (const [name, html] of Object.entries(seiten)) {
      const verweise = [...html.matchAll(/<link rel="(icon|apple-touch-icon)"[^>]*href="([^"]+)"/g)];
      expect(new Set(verweise.map((v) => v[1])), name).toEqual(new Set(['icon', 'apple-touch-icon']));
      for (const v of verweise) expect(SYMBOLDATEIEN.map((d) => `./${d}`), name).toContain(v[2]);
    }
  });
});
