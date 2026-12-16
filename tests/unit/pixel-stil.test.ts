import { describe, expect, it } from 'vitest';
import { paintChunk, SCHATTEN, type PaintContext } from '../../src/scenes/chunks/chunkPainter';
import { PALETTE_V2, inPalette, naechste, stufe } from '../../src/scenes/chunks/palette';
import { kachelGroesse, materialVon } from '../../src/scenes/chunks/pixelTiles';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim';
import type { RenderModel } from '../../src/world/renderModel';
import { compileWorldSpec } from '../../src/world/spec/compile';

/** O-1 (O-E1): Laufzeit-Pixel-Art der Chunk-Texturen. */

describe('Palette v2', () => {
  it('enthält genau die 45 freigegebenen Farben', () => {
    expect(Object.keys(PALETTE_V2)).toHaveLength(45);
    expect(new Set(Object.values(PALETTE_V2)).size).toBe(45);
  });

  it('ordnet jede Farbe einer Palettenfarbe zu, Palettenfarben bleiben unverändert', () => {
    for (const c of Object.values(PALETTE_V2)) expect(naechste(c)).toBe(c);
    for (const c of [0x6f757b, 0xc4bfb2, 0x6aa857, 0x4f8fbe, 0xe4d9c3, 0x123456, 0xffffff, 0x000000]) expect(inPalette(naechste(c))).toBe(true);
  });

  it('stuft innerhalb der Rampe ab und begrenzt an den Enden', () => {
    expect(stufe(PALETTE_V2.R3, 1)).toBe(PALETTE_V2.R4);
    expect(stufe(PALETTE_V2.R3, -2)).toBe(PALETTE_V2.R1);
    expect(stufe(PALETTE_V2.R1, -1)).toBe(PALETTE_V2.R1);
    expect(stufe(PALETTE_V2.G5, 3)).toBe(PALETTE_V2.G5);
    expect(stufe(PALETTE_V2.A1, 1)).toBe(PALETTE_V2.A1);
  });
});

describe('Materialzuordnung der Bodenmuster', () => {
  const model = compileWorldSpec(buildZahlenheimSpec()).renderModel!;
  const muster = model.items.filter((i) => i.pattern);

  it('Zahlenheim: Gehwege → Gehweg, Altstadtgassen → Kleinpflaster, Plätze → Marktpflaster, Becken → Fliesen', () => {
    const mats = new Set(muster.filter((i) => i.pattern!.kind === 'pflaster').map((i) => materialVon(i.fill, i.pattern!)));
    expect(mats).toEqual(new Set(['gehweg', 'kleinpflaster', 'marktpflaster', 'fliesen']));
    const sidewalk = muster.find((i) => i.layer === 'sidewalk')!;
    expect(materialVon(sidewalk.fill, sidewalk.pattern!)).toBe('gehweg');
  });

  it('jede Musterart der Karte hat ein Material und eine Kachelgröße, die die Chunk-Kante teilt', () => {
    for (const i of muster) {
      const m = materialVon(i.fill, i.pattern!);
      expect(m).toBeTruthy();
      expect(1024 % kachelGroesse(m)).toBe(0);
    }
  });
});

/** Zeichenaufzeichnung ohne DOM (keine Musterkacheln, keine Schattenmaske). */
function recorder(): { ctx: PaintContext; fills: string[]; arcs: number } {
  const fills: string[] = [];
  let arcs = 0;
  const ctx: PaintContext = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    fillRect() {
      fills.push(String(ctx.fillStyle));
    },
    strokeRect() {},
    beginPath() {},
    arc() {
      arcs++;
    },
    fill() {},
    stroke() {},
    save() {},
    restore() {},
    translate() {},
  };
  return {
    ctx,
    fills,
    get arcs() {
      return arcs;
    },
  } as { ctx: PaintContext; fills: string[]; arcs: number };
}

describe('Chunk-Painter im Pixel-Art-Stil', () => {
  const model: RenderModel = {
    width: 2048,
    height: 2048,
    borderThickness: 16,
    borderColor: 0x4f7040,
    items: [
      { layer: 'ground', bounds: { x: 0, y: 0, w: 2048, h: 2048 }, kind: 'rect', fill: 0x789b60 },
      { layer: 'terrain', bounds: { x: 300, y: 300, w: 100, h: 60 }, kind: 'rect', fill: 0x4f8fbe, pattern: { kind: 'wasser', color: 0x9ccbe6 }, stroke: { color: 0xcfe6f2, width: 3 } },
      { layer: 'building', bounds: { x: 100, y: 100, w: 50, h: 40 }, kind: 'rect', fill: 0xb77752 },
      { layer: 'building', bounds: { x: 110, y: 110, w: 20, h: 10 }, kind: 'poly', fill: 0x8f5a3c, points: [{ x: 110, y: 110 }, { x: 130, y: 110 }, { x: 120, y: 120 }] },
      { layer: 'prop', bounds: { x: 200, y: 200, w: 32, h: 32 }, kind: 'circle', fill: 0x4a7a3a, stroke: { color: 0x4f7040, width: 2 } },
    ],
  };

  it('zeichnet nur Farben der Palette v2 und keine kantengeglätteten Kreise', () => {
    const r = recorder();
    paintChunk(r.ctx, model, { x: -1, y: -1, w: 1026, h: 1026 }, [], 'pixel');
    expect(r.arcs).toBe(0);
    const farben = r.fills.slice(1).map((f) => parseInt(f.slice(1), 16)); // erster Aufruf: Kartenrand
    expect(farben.length).toBeGreaterThan(10);
    for (const c of farben) expect(inPalette(c), `#${c.toString(16)}`).toBe(true);
  });

  it('Uferkante: heller Rand W4 und Uferschatten W1', () => {
    const r = recorder();
    paintChunk(r.ctx, model, { x: -1, y: -1, w: 1026, h: 1026 }, [], 'pixel');
    expect(r.fills).toContain(`#${PALETTE_V2.W4.toString(16)}`);
    expect(r.fills).toContain(`#${PALETTE_V2.W1.toString(16)}`);
  });

  it('klassischer Stil bleibt unverändert (Kreise über arc)', () => {
    const r = recorder();
    paintChunk(r.ctx, model, { x: -1, y: -1, w: 1026, h: 1026 });
    expect(r.arcs).toBeGreaterThan(0);
  });

  it('Schlagschatten nach Südosten mit 35 % in N0 (Stilleitfaden, ASSET_PRODUCTION 1.4)', () => {
    expect(SCHATTEN).toEqual({ dx: 4, dy: 4, alpha: 0.35, farbe: PALETTE_V2.N0 });
  });
});

describe('O-2: Ausstattung und Schilder als Pixel-Art', () => {
  const model = compileWorldSpec(buildZahlenheimSpec()).renderModel!;

  it('jedes Element eines Ausstattungsobjekts trägt denselben Darstellungshinweis, Teile ab 0 gezählt', () => {
    const deko = model.items.filter((i) => i.deko);
    expect(deko.length).toBeGreaterThan(100);
    const gruppen = new Map<string, number[]>();
    for (const i of deko) {
      const k = `${i.deko!.art}:${i.deko!.box.x},${i.deko!.box.y},${i.deko!.box.w},${i.deko!.box.h}`;
      gruppen.set(k, [...(gruppen.get(k) ?? []), i.deko!.teil]);
    }
    for (const [k, teile] of gruppen) expect(teile.includes(0), k).toBe(true);
    for (const art of ['baum', 'laterne', 'bank']) expect(deko.some((i) => i.deko!.art === art), art).toBe(true);
  });

  it('ein Baum wird einmal als Pixel-Art gezeichnet (nur Palette v2 und Schatten), ohne arc', () => {
    const baum = model.items.filter((i) => i.deko?.art === 'baum').slice(0, 4);
    const box = baum[0]!.deko!.box;
    const r = recorder();
    paintChunk(r.ctx, { ...model, items: baum }, { x: box.x - 20, y: box.y - 20, w: 200, h: 200 }, [], 'pixel');
    expect(r.arcs).toBe(0);
    for (const f of r.fills.slice(1)) expect(inPalette(parseInt(f.slice(1), 16)), f).toBe(true);
    expect(r.fills).toContain(`#${PALETTE_V2.G1.toString(16).padStart(6, '0')}`);
  });

  it('klassischer Stil zeichnet Ausstattung unverändert über ihre Elemente', () => {
    const baum = model.items.filter((i) => i.deko?.art === 'baum').slice(0, 4);
    const box = baum[0]!.deko!.box;
    const r = recorder();
    paintChunk(r.ctx, { ...model, items: baum }, { x: box.x - 20, y: box.y - 20, w: 200, h: 200 });
    expect(r.arcs).toBeGreaterThan(0);
  });
});
