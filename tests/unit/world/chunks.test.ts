import { describe, expect, it } from 'vitest';
import { ChunkResidency, chunkBox, chunkGrid, chunkKey, chunksIntersecting, resolveChunkConfig, DEFAULT_CHUNK_CONFIG } from '../../../src/scenes/chunks/chunkMath';
import { cssColor, paintChunk, type PaintContext } from '../../../src/scenes/chunks/chunkPainter';
import { kanaeleSpec } from '../../../src/testing/fixtures/kanaeleFixture';
import type { RenderModel } from '../../../src/world/renderModel';
import { compileWorldSpec } from '../../../src/world/spec/compile';

describe('Chunk-Mathematik', () => {
  it('Standardparameter sind Testwerte (1024 px, 12 Chunks) und validiert konfigurierbar', () => {
    expect(DEFAULT_CHUNK_CONFIG).toMatchObject({ chunkSize: 1024, maxChunks: 12 });
    expect(resolveChunkConfig({ chunkSize: 512, maxChunks: 4 })).toMatchObject({ chunkSize: 512, maxChunks: 4, apron: 1 });
    for (const bad of [{ chunkSize: 10 }, { chunkSize: 1.5 }, { chunkSize: 9000 }, { maxChunks: 0 }, { apron: -1 }, { prefetch: -5 }, { prefetchBakesPerFrame: 0.5 }]) {
      expect(() => resolveChunkConfig(bad), JSON.stringify(bad)).toThrow();
    }
  });

  it('Chunk-Raster, Schnittmenge und Box mit Überlappung', () => {
    expect(chunkGrid(5120, 3840, 1024)).toEqual({ cols: 5, rows: 4 });
    expect(chunkGrid(1100, 1100, 1024)).toEqual({ cols: 2, rows: 2 });
    expect(chunksIntersecting({ x: 1000, y: 0, w: 100, h: 10 }, 5120, 3840, 1024)).toEqual([{ cx: 0, cy: 0 }, { cx: 1, cy: 0 }]);
    expect(chunksIntersecting({ x: -100, y: -100, w: 200, h: 200 }, 5120, 3840, 1024)).toEqual([{ cx: 0, cy: 0 }]); // auf die Welt begrenzt
    expect(chunksIntersecting({ x: -500, y: -500, w: 100, h: 100 }, 5120, 3840, 1024)).toEqual([]); // vollständig außerhalb
    expect(chunksIntersecting({ x: 9000, y: 9000, w: 10, h: 10 }, 5120, 3840, 1024)).toEqual([]);
    expect(chunksIntersecting({ x: 5000, y: 3700, w: 500, h: 500 }, 5120, 3840, 1024)).toEqual([{ cx: 4, cy: 3 }]);
    expect(chunkBox({ cx: 2, cy: 1 }, 1024, 1)).toEqual({ x: 2047, y: 1023, w: 1026, h: 1026 });
    expect(chunkKey(3, 2)).toBe('3:2');
  });
});

describe('Chunk-Verwaltung (Sichtbarkeit, Lazy, LRU, Obergrenze)', () => {
  const run = (cfg: Parameters<typeof resolveChunkConfig>[0], views: { x: number; y: number }[], size = { w: 600, h: 400 }) => {
    const res = new ChunkResidency(resolveChunkConfig(cfg), 5120, 3840);
    const baked: string[] = [];
    const evicted: string[] = [];
    const peaks: number[] = [];
    for (const v of views) {
      res.step({ ...v, ...size }, (c) => baked.push(chunkKey(c.cx, c.cy)), (k) => evicted.push(k));
      peaks.push(res.stats.resident);
    }
    return { res, baked, evicted, peaks };
  };

  it('erzeugt nur sichtbare Chunks (Lazy) und erzeugt sie nur einmal', () => {
    const { res, baked } = run({ prefetch: 0 }, [{ x: 100, y: 100 }, { x: 110, y: 100 }, { x: 120, y: 110 }]);
    expect(baked).toEqual(['0:0']);
    expect(res.stats).toMatchObject({ resident: 1, totalBakes: 1, totalEvictions: 0 });
  });

  it('sichtbare Chunks sind sofort vollständig vorhanden; Vorabchunks nur im Budget je Bild', () => {
    const res = new ChunkResidency(resolveChunkConfig({ prefetch: 300, prefetchBakesPerFrame: 1 }), 5120, 3840);
    const baked: string[] = [];
    // Sicht überdeckt die Chunk-Ecke 0:0 / 1:0 / 0:1 / 1:1
    res.step({ x: 900, y: 900, w: 300, h: 300 }, (c) => baked.push(chunkKey(c.cx, c.cy)), () => undefined);
    expect(baked.slice(0, 4).sort()).toEqual(['0:0', '0:1', '1:0', '1:1']);
    expect(res.stats.visible).toBe(4);
    const before = baked.length;
    res.step({ x: 900, y: 900, w: 300, h: 300 }, (c) => baked.push(chunkKey(c.cx, c.cy)), () => undefined);
    expect(baked.length - before).toBeLessThanOrEqual(1);
  });

  it('hält die Obergrenze ein und verdrängt den am längsten ungenutzten Chunk zuerst', () => {
    // Bahn über 5 Chunks einer Zeile mit Obergrenze 3
    const views = [0, 1, 2, 3, 4].map((i) => ({ x: i * 1024 + 100, y: 100 }));
    const { res, baked, evicted, peaks } = run({ chunkSize: 1024, maxChunks: 3, prefetch: 0 }, views);
    expect(baked).toEqual(['0:0', '1:0', '2:0', '3:0', '4:0']);
    expect(evicted).toEqual(['0:0', '1:0']);
    expect(Math.max(...peaks)).toBe(3);
    expect(res.resident.sort()).toEqual(['2:0', '3:0', '4:0']);
    expect(res.stats).toMatchObject({ totalBakes: 5, totalEvictions: 2, peakResident: 3, overLimitSteps: 0 });
  });

  it('kehrt eine verdrängte Region zurück, wird sie erneut gebacken (Cache statt Dauerspeicher)', () => {
    const { baked, evicted } = run({ maxChunks: 2, prefetch: 0 }, [{ x: 100, y: 100 }, { x: 2200, y: 100 }, { x: 4300, y: 100 }, { x: 100, y: 100 }]);
    expect(baked.filter((k) => k === '0:0')).toHaveLength(2);
    expect(evicted).toContain('0:0');
  });

  it('wird mehr Fläche gebraucht als erlaubt, bleibt alles Sichtbare erhalten und es wird gezählt', () => {
    const { res, evicted } = run({ chunkSize: 256, maxChunks: 2, prefetch: 0 }, [{ x: 10, y: 10 }], { w: 600, h: 600 });
    expect(res.stats.resident).toBe(res.stats.visible);
    expect(res.stats.resident).toBeGreaterThan(2);
    expect(res.stats.overLimitSteps).toBe(1);
    expect(evicted).toEqual([]);
  });

  it('clear() gibt jeden Chunk genau einmal frei; danach ist der Cache leer', () => {
    const { res } = run({ prefetch: 0 }, [{ x: 900, y: 900 }]);
    const freed: string[] = [];
    res.clear((k) => freed.push(k));
    expect(freed.sort()).toEqual(['0:0', '0:1', '1:0', '1:1']);
    expect(res.stats.resident).toBe(0);
    res.clear((k) => freed.push(k));
    expect(freed).toHaveLength(4);
  });

  it('eine lange Fahrt über die ganze Welt bleibt dauerhaft bei höchstens 12 Chunks (mit Vorabbereich)', () => {
    const views: { x: number; y: number }[] = [];
    for (let i = 0; i < 1200; i++) views.push({ x: (i * 4) % 4500, y: ((i * 3) % 3400) });
    const { res } = run({ chunkSize: 1024, maxChunks: 12, prefetch: 256 }, views, { w: 520, h: 360 });
    expect(res.stats.peakResident).toBeLessThanOrEqual(12);
    expect(res.stats.overLimitSteps).toBe(0);
    expect(res.stats.totalBakes).toBeGreaterThan(res.stats.peakResident - 1);
  });
});

/** Zeichenaufzeichnung statt echtem Canvas. */
function recorder(): { ctx: PaintContext; calls: { op: string; args: number[]; fill: string; alpha: number }[]; translate: number[] } {
  const calls: { op: string; args: number[]; fill: string; alpha: number }[] = [];
  const state = { translate: [0, 0] };
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    fillRect(...a: number[]) {
      calls.push({ op: 'fillRect', args: a, fill: String(this.fillStyle), alpha: this.globalAlpha });
    },
    strokeRect(...a: number[]) {
      calls.push({ op: 'strokeRect', args: a, fill: String(this.strokeStyle), alpha: this.globalAlpha });
    },
    beginPath() {},
    arc(...a: number[]) {
      calls.push({ op: 'arc', args: a, fill: String(this.fillStyle), alpha: this.globalAlpha });
    },
    fill() {},
    stroke() {},
    save() {},
    restore() {},
    translate(x: number, y: number) {
      state.translate = [x, y];
    },
  } as unknown as PaintContext;
  return { ctx, calls, translate: state.translate };
}

describe('Chunk-Painter', () => {
  const model: RenderModel = {
    width: 5120,
    height: 3840,
    borderThickness: 16,
    borderColor: 0x4f7040,
    items: [
      { layer: 'ground', bounds: { x: 0, y: 0, w: 5120, h: 3840 }, kind: 'rect', fill: 0x789b60 },
      { layer: 'building', bounds: { x: 100, y: 100, w: 50, h: 40 }, kind: 'rect', fill: 0xb77752 },
      { layer: 'building', bounds: { x: 3000, y: 3000, w: 50, h: 40 }, kind: 'rect', fill: 0xb77752 },
      { layer: 'prop', bounds: { x: 200, y: 200, w: 32, h: 32 }, kind: 'circle', fill: 0x4a7a3a, stroke: { color: 0x4f7040, width: 2 } },
      { layer: 'marking', bounds: { x: 0, y: 1000, w: 2000, h: 96 }, kind: 'dashes', fill: 0xe8e6dc, dashes: { horizontal: true, dash: 24, gap: 24, thickness: 4 } },
    ],
  };

  it('Farbformat und Verschiebung: Chunk-Ursprung wird auf (0,0) der Textur gelegt', () => {
    expect(cssColor(0x789b60)).toBe('#789b60');
    expect(cssColor(0x0000ff)).toBe('#0000ff');
    const r = recorder();
    const drawn = paintChunk(r.ctx, model, chunkBox({ cx: 0, cy: 0 }, 1024, 1));
    expect(drawn).toBeGreaterThan(0);
    expect(r.calls[0]).toMatchObject({ op: 'fillRect', args: [-1, -1, 1026, 1026], fill: '#4f7040' }); // Kartenrand zuerst
  });

  it('zeichnet nur Elemente im Chunk (Sichtbarkeitsbegrenzung)', () => {
    const near = recorder();
    const far = recorder();
    const nearCount = paintChunk(near.ctx, model, chunkBox({ cx: 0, cy: 0 }, 1024, 1));
    const farCount = paintChunk(far.ctx, model, chunkBox({ cx: 4, cy: 3 }, 1024, 1));
    expect(nearCount).toBe(4); // Boden, Haus, Baum, Mittellinie – nicht das ferne Haus
    expect(farCount).toBe(1); // nur der Boden
    expect(far.calls.some((c) => c.args[0] === 3000)).toBe(false);
    expect(near.calls.some((c) => c.op === 'arc')).toBe(true);
  });

  it('gestrichelte Linien: Anfang richtet sich nach dem Chunk, kein Strich außerhalb', () => {
    const r = recorder();
    paintChunk(r.ctx, model, { x: 1024, y: 960, w: 1026, h: 1026 });
    const dashes = r.calls.filter((c) => c.fill === '#e8e6dc');
    expect(dashes.length).toBeGreaterThan(10);
    for (const d of dashes) {
      expect(d.args[0]!).toBeGreaterThanOrEqual(1024 - 48);
      expect(d.args[0]!).toBeLessThan(1024 + 1026);
      expect(d.args[1]).toBe(1048 - 2);
    }
  });

  it('echtes Darstellungsmodell: jeder Chunk der Testwelt ist zeichenbar, Elemente liegen in mindestens einem Chunk', () => {
    const m = compileWorldSpec(structuredClone(kanaeleSpec)).renderModel!;
    const { cols, rows } = chunkGrid(m.width, m.height, 1024);
    const counts = new Map<string, number>();
    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) counts.set(chunkKey(cx, cy), paintChunk(recorder().ctx, m, chunkBox({ cx, cy }, 1024, 1)));
    }
    expect([...counts.values()].every((n) => n >= 1)).toBe(true);
    for (const item of m.items) {
      const inside = chunksIntersecting(item.bounds, m.width, m.height, 1024);
      expect(inside.length).toBeGreaterThanOrEqual(1);
    }
  });
});
