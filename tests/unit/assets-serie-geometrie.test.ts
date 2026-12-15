/**
 * GRAFIK-04.2.1: pixelgenaue Regressionstests zu Zaun (Kirchplatztor) und Stellplatzmarkierungen der Westgasse.
 *
 * Grundlage ist der Auszug des kompilierten RenderModels (`scripts/assets/serie/kartenmodell.json`, deckungsgleich
 * geprüft in assets-kartenmodell.test.ts). Voraussetzung wie die übrigen Asset-Tests: ImageMagick 6 (Referenzassets
 * werden gelesen); lokal ohne ImageMagick ausdrücklich übersprungen, in der CI (GMA_ASSET_TESTS_PFLICHT=1) nie.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = join(__dirname, '..', '..');
const hatImageMagick = ['convert', 'identify'].every((w) => String(spawnSync(w, ['-version'], { encoding: 'utf8' }).stdout ?? '').startsWith('Version: ImageMagick 6.'));
const PFLICHT = process.env.GMA_ASSET_TESTS_PFLICHT === '1';

type R = { x: number; y: number; w: number; h: number };
type Bild = { w: number; h: number; d: Uint8Array; alpha(x: number, y: number): number };
const innen = (x: number, y: number, r: R) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
const schluessel = (x: number, y: number) => `${x},${y}`;

describe.skipIf(!hatImageMagick && !PFLICHT)('GRAFIK-04.2.1 Geometrie Zaun und Stellplätze', () => {
  let K: { KARTENMODELL: { zaeune: R[]; stellplaetze: (R & { strich: number })[] }; AUSSCHNITT: R; zaunPixel: Function; stellplatzPixel: Function; stellplatzUmriss: (m: R & { strich: number }) => R; referenzkomposition: (b: Record<string, Bild>) => Bild; weltschicht: (b: Record<string, Bild>) => Bild; WELTREGION: R };
  let alle: Record<string, Bild>;
  let leer: (w: number, h: number) => Bild;

  beforeAll(async () => {
    K = await import(join(ROOT, 'scripts/assets/serie/komposition.mjs'));
    const { bilder } = await import(join(ROOT, 'scripts/assets/serie/bilder.mjs'));
    const { MANIFEST } = await import(join(ROOT, 'scripts/assets/manifest.mjs'));
    const { Img } = await import(join(ROOT, 'scripts/assets/lib/image.mjs'));
    leer = (w, h) => new Img(w, h);
    const ref = Object.fromEntries(MANIFEST.map((m: { id: string; pfad: string }) => [m.id, Img.read(join(ROOT, m.pfad))]));
    alle = { ...ref, ...bilder() };
  }, 120_000);

  /** Pixel, in denen sich die Komposition mit und ohne die genannten Sprites unterscheidet (Weltkoordinaten). */
  function beitrag(ids: string[], art: 'referenz' | 'welt' = 'referenz') {
    const f = art === 'welt' ? K.weltschicht : K.referenzkomposition;
    const mit = f(alle);
    const ohne = f({ ...alle, ...Object.fromEntries(ids.map((id) => [id, leer(alle[id]!.w, alle[id]!.h)])) });
    const A = art === 'welt' ? K.WELTREGION : K.AUSSCHNITT, diff = new Set<string>();
    for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
      const i = (y * A.w + x) * 4;
      if ([0, 1, 2, 3].some((k) => mit.d[i + k] !== ohne.d[i + k])) diff.add(schluessel(A.x + x, A.y + y));
    }
    return diff;
  }

  it('Zaun: jeder Zaunpixel liegt in einer Zaunfläche des RenderModels; Toröffnung bleibt frei', () => {
    const px = K.zaunPixel(alle) as [number, number][];
    expect(px.length).toBeGreaterThan(0);
    const ausserhalb = px.filter(([x, y]) => !K.KARTENMODELL.zaeune.some((r) => innen(x, y, r)));
    expect(ausserhalb).toEqual([]);
    const tor: R = { x: 2312, y: 1920, w: 8, h: 48 };
    expect(px.filter(([x, y]) => innen(x, y, tor))).toEqual([]);
  });

  it('Zaun: jede Zaunfläche ist über ihre volle Länge belegt, Ecken schließen lückenlos an', () => {
    const px = K.zaunPixel(alle) as [number, number][];
    const z = K.KARTENMODELL.zaeune;
    const ecken = z.filter((a) => a.w > a.h).flatMap((a) => z.filter((c) => c.w <= c.h && a.x < c.x + c.w && a.x + a.w > c.x && a.y < c.y + c.h && a.y + a.h > c.y)
      .map((c) => ({ x: Math.max(a.x, c.x), y: Math.max(a.y, c.y), w: 8, h: 8 })));
    expect(ecken).toEqual([{ x: 2312, y: 1824, w: 8, h: 8 }]);
    for (const r of z) {
      const waag = r.w > r.h;
      const belegt = new Set(px.filter(([x, y]) => innen(x, y, r)).map(([x, y]) => (waag ? x : y)));
      const fehlend = Array.from({ length: waag ? r.w : r.h }, (_, i) => (waag ? r.x : r.y) + i)
        .filter((k) => !ecken.some((e) => innen(waag ? k : e.x, waag ? e.y : k, e)))
        .filter((k) => !belegt.has(k));
      expect(fehlend, `Zaun ${r.x},${r.y} ${r.w}×${r.h}`).toEqual([]);
    }
    // Ecke: Anschluss nach Westen (Spalte 0) und nach Süden (Zeile 7), kein Überstand nach Osten (Spalten 6–7)
    const e = alle['zh_deko_zaun-ecke_v1']!;
    const spalte = (x: number) => Array.from({ length: 8 }, (_, y) => e.alpha(x, y)).filter(Boolean).length;
    const zeile = (y: number) => Array.from({ length: 8 }, (_, x) => e.alpha(x, y)).filter(Boolean).length;
    expect(spalte(0)).toBeGreaterThan(0);
    expect(zeile(7)).toBeGreaterThan(0);
    expect([spalte(6), spalte(7)]).toEqual([0, 0]);
  });

  it('Zaun in der Referenzkomposition: Bildbeitrag ausschließlich innerhalb der Zaunflächen', () => {
    const diff = [...beitrag(['zh_deko_zaun-h_v1', 'zh_deko_zaun-v_v1', 'zh_deko_zaun-ecke_v1'])].map((k) => k.split(',').map(Number) as [number, number]);
    expect(diff.length).toBeGreaterThan(0);
    expect(diff.filter(([x, y]) => !K.KARTENMODELL.zaeune.some((r) => innen(x, y, r)))).toEqual([]);
  });

  it('Stellplätze: Markierungspixel exakt gleich dem Umriss des RenderModels (Strich 2 px, lückenlos)', () => {
    const ist = new Set((K.stellplatzPixel(alle) as [number, number][]).map(([x, y]) => schluessel(x, y)));
    const soll = new Set<string>();
    for (const m of K.KARTENMODELL.stellplaetze) {
      const u = K.stellplatzUmriss(m), s = m.strich;
      const inner: R = { x: u.x + s, y: u.y + s, w: u.w - 2 * s, h: u.h - 2 * s };
      for (let y = u.y; y < u.y + u.h; y++) for (let x = u.x; x < u.x + u.w; x++) if (!innen(x, y, inner)) soll.add(schluessel(x, y));
    }
    expect(K.KARTENMODELL.stellplaetze).toHaveLength(2);
    expect([...ist].filter((k) => !soll.has(k))).toEqual([]);
    expect([...soll].filter((k) => !ist.has(k))).toEqual([]);
  });

  it('Stellplätze in der Referenzkomposition: Bildbeitrag ist genau der Umriss, ohne Unterbrechung', () => {
    const diff = beitrag(['zh_tile_parkbucht-anfang_v1', 'zh_tile_parkbucht-mitte_v1', 'zh_tile_parkbucht-ende_v1']);
    const soll = new Set((K.stellplatzPixel(alle) as [number, number][]).map(([x, y]) => schluessel(x, y)));
    expect([...diff].filter((k) => !soll.has(k))).toEqual([]);
    expect([...soll].filter((k) => !diff.has(k))).toEqual([]);
  });

  it('GRAFIK-05.1: Weltschicht – Zaunbeitrag nur in Zaunflächen, Toröffnung frei', () => {
    const diff = [...beitrag(['zh_deko_zaun-h_v1', 'zh_deko_zaun-v_v1', 'zh_deko_zaun-ecke_v1'], 'welt')].map((k) => k.split(',').map(Number) as [number, number]);
    expect(diff.length).toBeGreaterThan(0);
    expect(diff.filter(([x, y]) => !K.KARTENMODELL.zaeune.some((r) => innen(x, y, r)))).toEqual([]);
    expect(diff.filter(([x, y]) => innen(x, y, { x: 2312, y: 1920, w: 8, h: 48 }))).toEqual([]);
  });

  it('GRAFIK-05.1: Weltschicht – Stellplatzbeitrag exakt gleich dem Modellumriss', () => {
    const diff = beitrag(['zh_tile_parkbucht-anfang_v1', 'zh_tile_parkbucht-mitte_v1', 'zh_tile_parkbucht-ende_v1'], 'welt');
    const soll = new Set((K.stellplatzPixel(alle) as [number, number][]).map(([x, y]) => schluessel(x, y)));
    expect([...diff].filter((k) => !soll.has(k))).toEqual([]);
    expect([...soll].filter((k) => !diff.has(k))).toEqual([]);
  });
});
