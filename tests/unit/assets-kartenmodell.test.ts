/**
 * GRAFIK-04.2.1: Kartengeometrie der Asset-Komposition stammt aus dem kompilierten RenderModel.
 *
 * `scripts/assets/serie/kartenmodell.json` ist ein Auszug des RenderModels von Zahlenheim (Zäune, Stellplatzmarkierungen,
 * Poller) für die Region der Weltschicht. Die Asset-Skripte (Node.js ohne TypeScript) lesen ausschließlich diesen Auszug;
 * serie/erzeugen.mjs prüft ihn vor jeder Erzeugung verbindlich (kartenmodell.mjs, GRAFIK-04.2.2), dieser Test zusätzlich
 * mit einer unabhängigen TypeScript-Ableitung. Bei einer gewollten Kartenänderung:
 * `node scripts/assets/serie/kartenmodell.mjs --schreiben` (oder `GMA_KARTENMODELL_SCHREIBEN=1`), Assets neu erzeugen.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAP_REGISTRY } from '../../src/world/maps';
import type { RenderItem } from '../../src/world/renderModel';

const DATEI = join(__dirname, '..', '..', 'scripts', 'assets', 'serie', 'kartenmodell.json');
/** Region der Weltschicht (umfasst den Ausschnitt x 2280–2800, y 1720–2080). */
const REGION = { x: 2176, y: 1520, w: 720, h: 736 };
const ZAUNFARBE = 0x7a5a3a;

function auszug() {
  const rm = MAP_REGISTRY.find((m) => m.key === 'zahlenheim')!.load().renderModel!;
  const r = REGION;
  const trifft = (b: RenderItem['bounds']) => b.x < r.x + r.w && b.x + b.w > r.x && b.y < r.y + r.h && b.y + b.h > r.y;
  const rect = (b: RenderItem['bounds']) => ({ x: b.x, y: b.y, w: b.w, h: b.h });
  const items = rm.items.filter((i) => trifft(i.bounds));
  return {
    quelle: 'RenderModel der Karte zahlenheim (src/world/spec/render.ts), vor jeder Serienerzeugung geprüft (scripts/assets/serie/kartenmodell.mjs)',
    region: REGION,
    zaeune: items.filter((i) => i.layer === 'prop' && i.kind === 'rect' && i.fill === ZAUNFARBE && !i.stroke).map((i) => rect(i.bounds)),
    stellplaetze: items
      .filter((i) => i.layer === 'marking' && i.kind === 'rect' && i.noFill && i.stroke)
      .map((i) => ({ ...rect(i.bounds), strich: i.stroke!.width })),
    poller: items.filter((i) => i.layer === 'post').map((i) => rect(i.bounds)),
  };
}

describe('GRAFIK-04.2.1 Kartenmodell der Asset-Komposition', () => {
  it('kartenmodell.json ist deckungsgleich mit dem kompilierten RenderModel', () => {
    const soll = auszug();
    if (process.env.GMA_KARTENMODELL_SCHREIBEN === '1') writeFileSync(DATEI, `${JSON.stringify(soll, null, 2)}\n`);
    expect(JSON.parse(readFileSync(DATEI, 'utf8'))).toEqual(soll);
  });

  it('Auszug enthält die Zäune am Kirchplatztor und beide Stellplätze der Westgasse', () => {
    const a = auszug();
    expect(a.zaeune).toEqual(expect.arrayContaining([{ x: 2312, y: 1824, w: 8, h: 96 }, { x: 2312, y: 1968, w: 8, h: 96 }]));
    expect(a.stellplaetze).toEqual([{ x: 2325, y: 1834, w: 30, h: 52, strich: 2 }, { x: 2325, y: 1904, w: 30, h: 52, strich: 2 }]);
  });
});
