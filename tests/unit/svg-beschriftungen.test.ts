// Beschriftungen in Diagrammen und Koordinatensystemen (Abschlussreview B01, B02).
import { describe, expect, it } from 'vitest';
import { renderFigure } from '../../src/geometry/svgRenderer';
import { generateTask, generators } from '../../src/math/registry';
import type { TaskFigure } from '../../src/math/types';

const zeichne = (f: TaskFigure): string => renderFigure(f, { id: 'b' })!.svg;
const zahl = (s: string, name: string): number => Number(new RegExp(` ${name}="([^"]+)"`).exec(s)![1]);

/** Namen (Punkte, Geraden), deren Rahmen eine der beiden Pfeilspitzen (13 lang, 6 je Seite) berührt. */
function verdeckteNamen(svg: string): string[] {
  const spitzen = [...svg.matchAll(/<line [^>]*marker-end="url\(#b-pfeil\)"[^>]*>/g)].map(([l]) => {
    const [x, y] = [zahl(l, 'x2'), zahl(l, 'y2')];
    return zahl(l, 'y1') === y ? { x0: x - 13, x1: x, y0: y - 6, y1: y + 6 } : { x0: x - 6, x1: x + 6, y0: y, y1: y + 13 };
  });
  return [...svg.matchAll(/(<text [^>]*data-art="name"[^>]*>)([^<]+)<\/text>/g)]
    .filter(([, t, name]) => {
      const [x, y, g] = [zahl(t!, 'x'), zahl(t!, 'y'), zahl(t!, 'font-size')];
      const [w, h] = [name!.length * g * 0.31, g * 0.38];
      return spitzen.some((s) => x - w < s.x1 && x + w > s.x0 && y - h < s.y1 && y + h > s.y0);
    })
    .map(([, , name]) => name!);
}

describe('B01: Achsenpfeile verdecken keine Namen', () => {
  it('Punkt C(5|0) aus M06-GW-15, Stufe 3, R0', () => {
    const svg = zeichne(generateTask('M06-GW-15', 3, 'R0').figure!);
    expect(svg).toContain('>C</text>');
    expect(verdeckteNamen(svg)).toEqual([]);
  });

  it('Punkte an den Enden beider Achsen; Gegenprobe mit einem Namen auf der Pfeilspitze', () => {
    const svg = zeichne({
      kind: 'geo-skizze',
      koordinaten: { xMin: -5, xMax: 5, yMin: -5, yMax: 5 },
      raster: false,
      punkte: [{ name: 'P', x: 5, y: 0, beschriftet: true }, { name: 'Q', x: 0, y: 5, beschriftet: true }],
      linien: [], polygone: [], kreise: [], boegen: [], winkel: [], streckenText: [],
    });
    expect(verdeckteNamen(svg)).toEqual([]);
    const pfeil = /<line [^>]*marker-end="url\(#b-pfeil\)"[^>]*>/.exec(svg)![0];
    const falsch = svg.replace(/<text x="[^"]+" y="[^"]+"([^>]*data-art="name"[^>]*>P<)/, `<text x="${zahl(pfeil, 'x2') - 6}" y="${zahl(pfeil, 'y2')}"$1`);
    expect(verdeckteNamen(falsch)).toEqual(['P']);
  });

  it('Stichprobe aller Familien mit Koordinatensystem', () => {
    const treffer: string[] = [];
    let n = 0;
    for (const g of generators) {
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < 40; i++) {
          const f = g.generate({ level, seed: `R${i}` }).figure;
          if (f?.kind !== 'geo-skizze' || f.koordinaten === null) continue;
          n += 1;
          const namen = verdeckteNamen(zeichne(f));
          if (namen.length) treffer.push(`${g.generatorId} N${level} R${i}: ${namen.join(', ')}`);
        }
      }
    }
    expect(n).toBeGreaterThan(100);
    expect(treffer).toEqual([]);
  });
});

describe('B02: Überschriften haben Luft zum oberen Bildrand', () => {
  // Gemessen mit Noto Sans: Der Rahmen einer 16er-Überschrift reicht rund 12,7 über ihre Grundposition.
  it.each([['M05-DAT-01', 1, 'pick-0'], ['M05-DAT-02', 1, 'pick-0'], ['M05-GW-12', 1, 'R0']] as const)('%s, Stufe %i, %s', (id, level, seed) => {
    const svg = zeichne(generateTask(id, level, seed).figure!);
    const oben = Number(/viewBox="\S+ (\S+)/.exec(svg)![1]);
    const titel = /<text [^>]*font-weight="600"[^>]*>/.exec(svg)![0];
    expect(zahl(titel, 'y') - oben).toBeGreaterThanOrEqual(14);
  });
});

describe('Seitenlängen überdecken keine Eckpunktnamen', () => {
  it('Trapeze aus M06-GW-14, auch mit kurzer Oberseite', () => {
    const treffer: string[] = [];
    for (const level of [1, 2, 3] as const) {
      for (const seed of Array.from({ length: 80 }, (_, i) => (i < 40 ? `pick-${i}` : `R${i - 40}`))) {
        const f = generateTask('M06-GW-14', level, seed).figure;
        if (f?.kind !== 'geo-skizze') continue;
        const rahmen = [...zeichne(f).matchAll(/(<text [^>]*data-art="name"[^>]*>)([^<]+)<\/text>/g)].map(([, t, name]) => {
          const [x, y, g] = [zahl(t!, 'x'), zahl(t!, 'y'), zahl(t!, 'font-size')];
          const [w, h] = [name!.length * g * 0.25, g * 0.38];
          return { name: name!, x0: x - w, x1: x + w, y0: y - h, y1: y + h };
        });
        for (const a of rahmen.filter((r) => r.name.includes('='))) {
          for (const b of rahmen.filter((r) => r.name.length === 1)) {
            if (a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0) treffer.push(`N${level} ${seed}: ${a.name}/${b.name}`);
          }
        }
      }
    }
    expect(treffer).toEqual([]);
  });
});

describe('Seitenlängen stehen außen am Dreieck (ST-4)', () => {
  it('schmales Dreieck M05-FIG-04, Stufe 3, Z23: „7 cm“ an AC steht rechts von AC, nicht auf AB', () => {
    const svg = zeichne(generateTask('M05-FIG-04', 3, 'Z23').figure!);
    const [ax, , , , cx] = /<polygon points="([^"]+)"[^>]*data-art="polygon"/.exec(svg)![1]!.split(/[ ,]/).map(Number);
    const laengen = [...svg.matchAll(/(<text [^>]*>)7 cm<\/text>/g)].map(([, t]) => zahl(t!, 'x'));
    expect(laengen).toHaveLength(2);
    expect(Math.max(...laengen)).toBeGreaterThan(Math.max(ax!, cx!));
  });
});
