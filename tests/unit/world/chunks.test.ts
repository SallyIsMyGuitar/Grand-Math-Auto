import { describe, expect, it } from 'vitest';
import { ChunkResidency, chunkBox, chunkGrid, chunkKey, chunksIntersecting, resolveChunkConfig, DEFAULT_CHUNK_CONFIG } from '../../../src/scenes/chunks/chunkMath';
import { cssColor, paintChunk, type PaintContext } from '../../../src/scenes/chunks/chunkPainter';
import { computeZoom } from '../../../src/game/camera';
import { kanaeleSpec } from '../../../src/testing/fixtures/kanaeleFixture';
import type { RenderModel } from '../../../src/world/renderModel';
import { compileWorldSpec } from '../../../src/world/spec/compile';

/** Sichtbereich wie `GameScene.chunkView`: Kameraausschnitt bei festem Zoom plus 64 px Sicherheitsrand. */
function viewOf(viewport: { w: number; h: number }, cx: number, cy: number): { x: number; y: number; w: number; h: number } {
  const zoom = computeZoom(viewport.h);
  const w = viewport.w / zoom;
  const h = viewport.h / zoom;
  const m = 64;
  return { x: cx - w / 2 - m, y: cy - h / 2 - m, w: w + 2 * m, h: h + 2 * m };
}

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
    expect([...res.resident].sort()).toEqual(['2:0', '3:0', '4:0']);
    expect(res.stats).toMatchObject({ totalBakes: 5, totalEvictions: 2, peakResident: 3, overLimitSteps: 0 });
    // Bedarf: höchstens ein Chunk sichtbar (Sicht 600 × 400 liegt in einer Spalte), aber vor der Verdrängung waren vier vorgehalten.
    expect(res.stats).toMatchObject({ peakVisible: 1, peakWanted: 1, peakBeforeEviction: 4 });
  });

  it('Spitzenbedarf ist nicht durch die Obergrenze gedeckelt: peakResident bleibt bei maxChunks, peakWanted zeigt den echten Bedarf (ZH-R10)', () => {
    // 256-px-Chunks, Sicht 600 × 600 → mindestens 3 × 3 = 9 sichtbare Chunks bei Obergrenze 4
    const { res } = run({ chunkSize: 256, maxChunks: 4, prefetch: 0 }, [{ x: 10, y: 10 }, { x: 300, y: 300 }], { w: 600, h: 600 });
    const st = res.stats;
    expect(st.peakWanted).toBeGreaterThanOrEqual(9);
    expect(st.peakVisible).toBe(st.peakWanted); // ohne Vorabbereich sind benötigt und sichtbar dasselbe
    expect(st.peakResident).toBe(st.peakWanted); // sichtbare Chunks werden nie verdrängt, die Obergrenze wird überschritten …
    expect(st.peakResident).toBeGreaterThan(4);
    expect(st.overLimitSteps).toBe(2); // … und das wird gezählt
    // Mit Vorabbereich ist der Bedarf größer als die Sicht allein.
    const withPrefetch = run({ chunkSize: 256, maxChunks: 64, prefetch: 300 }, [{ x: 1000, y: 1000 }], { w: 300, h: 300 }).res.stats;
    expect(withPrefetch.peakWanted).toBeGreaterThan(withPrefetch.peakVisible);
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
  const ctx: PaintContext = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    fillRect(...a: number[]) {
      calls.push({ op: 'fillRect', args: a, fill: String(ctx.fillStyle), alpha: ctx.globalAlpha });
    },
    strokeRect(...a: number[]) {
      calls.push({ op: 'strokeRect', args: a, fill: String(ctx.strokeStyle), alpha: ctx.globalAlpha });
    },
    beginPath() {},
    arc(...a: number[]) {
      calls.push({ op: 'arc', args: a, fill: String(ctx.fillStyle), alpha: ctx.globalAlpha });
    },
    fill() {},
    stroke() {},
    save() {},
    restore() {},
    translate(x: number, y: number) {
      state.translate = [x, y];
    },
  };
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

describe('Tatsächlicher Spitzenbedarf des Chunk-Caches auf Zahlenheim (ZH-R10)', () => {
  // Kamera über die ganze Karte (5120 × 3840) mit 32-px-Schritten; für jede Darstellungsgröße der größte gleichzeitige Bedarf.
  const viewports: [string, { w: number; h: number }][] = [
    ['iPad quer (1180 × 820)', { w: 1180, h: 820 }],
    ['iPad hoch (820 × 1180)', { w: 820, h: 1180 }],
    ['Desktop Full-HD (1920 × 1080)', { w: 1920, h: 1080 }],
    ['Desktop WQHD (2560 × 1440)', { w: 2560, h: 1440 }],
    ['Desktop 5K (5120 × 2880)', { w: 5120, h: 2880 }],
    ['kleines Fenster (320 × 180, Zoom 0,5)', { w: 320, h: 180 }],
  ];
  const peaks = new Map<string, { visible: number; wanted: number }>();

  for (const [label, vp] of viewports) {
    it(`${label}: Spitzenbedarf liegt innerhalb der Obergrenze (12 Chunks)`, () => {
      const res = new ChunkResidency(resolveChunkConfig(), 5120, 3840);
      for (let y = -64; y <= 3840 + 64; y += 32) {
        for (let x = -64; x <= 5120 + 64; x += 32) res.step(viewOf(vp, x, y), () => undefined, () => undefined);
      }
      const st = res.stats;
      peaks.set(label, { visible: st.peakVisible, wanted: st.peakWanted });
      expect(st.peakWanted, `${label}: benötigte Chunks`).toBeLessThanOrEqual(DEFAULT_CHUNK_CONFIG.maxChunks);
      expect(st.peakVisible).toBeLessThanOrEqual(st.peakWanted);
      expect(st.overLimitSteps).toBe(0);
      // Der gedeckelte Höchststand ist nie größer als der Bedarf plus ein Rest nicht mehr benötigter Chunks; er ist kein Bedarfsmaß.
      expect(st.peakBeforeEviction).toBeGreaterThanOrEqual(st.peakWanted);
    });
  }

  it('Messwerte sind aussagekräftig: der größte Bedarf wächst mit der Darstellungsgröße und erreicht nicht die Obergrenze', () => {
    const ipad = peaks.get('iPad quer (1180 × 820)');
    const k5 = peaks.get('Desktop 5K (5120 × 2880)');
    expect(ipad && k5).toBeTruthy();
    // Beim iPad passen Sicht, Rand und Vorabbereich in höchstens 3 × 2 Chunks.
    expect(ipad!.wanted).toBeLessThanOrEqual(6);
    expect(k5!.wanted).toBeGreaterThanOrEqual(ipad!.wanted);
    // Reserve zur Obergrenze: auch der größte betrachtete Bildschirm braucht weniger als 12 Chunks.
    expect(k5!.wanted).toBeLessThan(DEFAULT_CHUNK_CONFIG.maxChunks);
  });
});

describe('Spitzenbelegung bei vollem Cache und Kamerasprung (ZH-R10, Gegenprobe)', () => {
  /** Führt Bilder aus und zählt die tatsächlich gleichzeitig vorhandenen Chunks über die bake/evict-Rückrufe (wie der Renderer). */
  function trace(cfg: Parameters<typeof resolveChunkConfig>[0], views: { x: number; y: number; w: number; h: number }[]) {
    const res = new ChunkResidency(resolveChunkConfig(cfg), 5120, 3840);
    const live = new Set<string>();
    let maxLive = 0;
    let maxAfterStep = 0;
    for (const v of views) {
      res.step(
        v,
        (c) => {
          live.add(chunkKey(c.cx, c.cy));
          maxLive = Math.max(maxLive, live.size);
        },
        (key) => live.delete(key),
      );
      maxAfterStep = Math.max(maxAfterStep, live.size);
    }
    return { res, live, maxLive, maxAfterStep };
  }

  it('voller Cache + Sprung: die vor der Verdrängung vorhandenen Chunks werden erfasst und übersteigen das Limit', () => {
    // Cache füllen: Sicht wandert über sechs Chunks (Limit 6), danach springt die Kamera an das andere Kartenende.
    const walk = [0, 1, 2, 3, 4, 5].map((i) => ({ x: i * 128, y: 0, w: 200, h: 200 }));
    const jump = { x: 4500, y: 3400, w: 500, h: 500 }; // sichtbar: 4 neue Chunks, kein Chunk des alten Bereichs
    const { res, live, maxLive, maxAfterStep } = trace({ chunkSize: 256, maxChunks: 6, prefetch: 0, apron: 1 }, [...walk, jump]);
    expect(res.stats.peakResident, 'gedeckelter Wert nach der Verdrängung').toBeLessThanOrEqual(6);
    expect(maxAfterStep).toBeLessThanOrEqual(6);
    // Tatsächlich waren kurz mehr Chunks vorhanden (neue Chunks werden gebacken, bevor alte verdrängt werden).
    expect(maxLive).toBeGreaterThan(6);
    expect(res.stats.peakBeforeEviction).toBe(maxLive);
    expect(live.size).toBeLessThanOrEqual(6);
  });

  it('Vorladebereich oberhalb des Limits: sichtbare und vorab benötigte Chunks überschreiten maxChunks, alles wird gemeldet', () => {
    const cfg = { chunkSize: 256, maxChunks: 6, prefetch: 2000, prefetchBakesPerFrame: 3, apron: 1 } as const;
    const views = Array.from({ length: 30 }, (_, i) => ({ x: 1000 + i * 40, y: 1000 + i * 25, w: 300, h: 300 }));
    const { res, maxLive } = trace(cfg, views);
    const st = res.stats;
    expect(st.peakWanted, 'Bedarf liegt über dem Limit').toBeGreaterThan(6);
    expect(st.overLimitSteps, 'Bilder über dem Limit werden gezählt').toBeGreaterThan(0);
    expect(st.peakBeforeEviction).toBe(maxLive);
    expect(maxLive).toBeGreaterThanOrEqual(st.peakVisible);
  });

  it('Zahlenheim, Standardkonfiguration: voller Cache (12) und Sprünge über die Karte – Spitze vor der Verdrängung bleibt dokumentiert und begrenzt', () => {
    const vp = { w: 1180, h: 820 };
    const points = [[320, 320], [2560, 1920], [4800, 3600], [320, 3600], [4800, 300], [2560, 300], [2560, 3600], [4800, 1920], [320, 1920]] as const;
    // Zwischen den Sprüngen langsam in vielen Einzelschritten (füllt den Cache, löst Vorladen aus)
    const views: { x: number; y: number; w: number; h: number }[] = [];
    for (let i = 0; i < points.length; i++) {
      const [x, y] = points[i]!;
      const [nx, ny] = points[Math.min(i + 1, points.length - 1)]!;
      for (let s = 0; s <= 8; s++) views.push(viewOf(vp, x + ((nx - x) * s) / 80, y + ((ny - y) * s) / 80));
      views.push(viewOf(vp, nx, ny)); // Sprung
    }
    const { res, maxLive } = trace({}, views);
    const st = res.stats;
    expect(st.peakBeforeEviction).toBe(maxLive);
    expect(maxLive, 'Höchststand gleichzeitig vorhandener Chunks').toBeGreaterThanOrEqual(st.peakResident);
    // Gemessene Spitze einschließlich vorübergehender Allokation: sichtbare Chunks (höchstens 4) werden vor der Verdrängung gebacken.
    expect(maxLive).toBeLessThanOrEqual(DEFAULT_CHUNK_CONFIG.maxChunks + st.peakVisible);
    expect(st.peakResident).toBeLessThanOrEqual(DEFAULT_CHUNK_CONFIG.maxChunks);
    expect(st.overLimitSteps).toBe(0);
  });
});
