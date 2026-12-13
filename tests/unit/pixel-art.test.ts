/** GRAFIK-05: Bildauswahl der Pixel-Art-Sprites, Erprobungszoom E2, eingebackene Weltschicht und Atlasbezug. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { brunnenBild, fahrzeugBild, fahrzeugLack, fahrzeugRichtung, richtung, spielerBild } from '../../src/scenes/pixelArt/frames';
import { computeIntegerZoom, computeZoom } from '../../src/game/camera';
import { paintChunk, type ChunkOverlay, type PaintContext } from '../../src/scenes/chunks/chunkPainter';
import type { RenderModel } from '../../src/world/renderModel';

const ROOT = join(__dirname, '..', '..');
const atlas = JSON.parse(readFileSync(join(ROOT, 'art/atlas/zh_vertikalschnitt_sprites.json'), 'utf8')) as { frames: Record<string, { frame: { w: number; h: number } }> };
const welt = JSON.parse(readFileSync(join(ROOT, 'art/atlas/zh_vertikalschnitt_welt.json'), 'utf8')) as { region: { x: number; y: number; w: number; h: number } };
const P = Math.PI;

describe('Richtungen', () => {
  it('vier Laufrichtungen: Osten 0, Süden π/2 (y nach unten), Westen, Norden', () => {
    expect([0, P / 2, P, -P / 2, (3 * P) / 2].map((a) => richtung(a))).toEqual(['o', 's', 'w', 'n', 'n']);
    expect(richtung(P / 4 - 0.01)).toBe('o');
    expect(richtung(P / 4 + 0.01)).toBe('s');
  });
  it('acht Laufrichtungen (T-L4/8)', () => {
    expect([0, P / 4, P / 2, (3 * P) / 4, P, (5 * P) / 4, (3 * P) / 2, (7 * P) / 4].map((a) => richtung(a, 8))).toEqual(['o', 'so', 's', 'sw', 'w', 'nw', 'n', 'no']);
  });
  it('32 Fahrzeugrichtungen: r00 = Osten, 11,25° je Schritt im Uhrzeigersinn, Umlauf', () => {
    expect(fahrzeugRichtung(0)).toBe(0);
    expect(fahrzeugRichtung(P / 16)).toBe(1);
    expect(fahrzeugRichtung(P / 2)).toBe(8);
    expect(fahrzeugRichtung(-P / 16)).toBe(31);
    expect(fahrzeugRichtung(2 * P - 0.01)).toBe(0);
    for (let k = 0; k < 32; k++) expect(fahrzeugRichtung((k * P) / 16 + 0.04)).toBe(k);
  });
});

describe('Atlasbilder', () => {
  it('jedes auswählbare Bild existiert im Atlas', () => {
    const namen = new Set<string>();
    for (let s = 0; s < 400; s += 3) for (let a = -P; a <= P; a += P / 16) {
      for (const n of [4, 8] as const) for (const b of [true, false]) namen.add(spielerBild(a, b, s, n));
      for (let i = 0; i < 2; i++) namen.add(fahrzeugBild(a, fahrzeugLack(i)));
      namen.add(brunnenBild(s));
    }
    for (const n of namen) expect(atlas.frames[n], n).toBeDefined();
    expect(namen.size).toBe(24 + 24 + 64 + 3);
  });
  it('Lehrkraft-Ruhebilder vorhanden (4 je Lehrkraft), Figurenrahmen 16 × 24, Fahrzeuge 52 × 52', () => {
    for (const lk of ['herr-winkel', 'frau-bruchmann']) for (let i = 0; i < 4; i++) expect(atlas.frames[`zh_lk_${lk}_idle-s-${i}`]!.frame).toMatchObject({ w: 16, h: 24 });
    expect(atlas.frames['shared_veh_kleinwagen-creme_r17']!.frame).toMatchObject({ w: 52, h: 52 });
  });
  it('Animation nur aus Simulationsschritten (deterministisch, negative Schritte wie 0)', () => {
    expect(spielerBild(0, true, 0)).toBe('shared_fig_spieler_lauf-o-0');
    expect(spielerBild(0, true, 8)).toBe('shared_fig_spieler_lauf-o-1');
    expect(spielerBild(0, true, 32)).toBe('shared_fig_spieler_lauf-o-0');
    expect(spielerBild(P / 2, false, 40)).toBe('shared_fig_spieler_idle-s-1');
    expect(spielerBild(P / 4, true, 0, 8)).toBe('shared_fig_spieler-v8_lauf-so-0');
    expect(brunnenBild(-3)).toBe(brunnenBild(0));
  });
});

describe('Zoom', () => {
  it('E1 unverändert (Viertelstufen, 360 Weltpixel)', () => {
    expect(computeZoom(820)).toBe(2.25);
    expect(computeZoom(720)).toBe(2);
  });
  it('E2: ganzzahlige Gerätepixel je Weltpixel', () => {
    for (const [h, dpr] of [[820, 2], [768, 2], [820, 1], [1024, 2], [744, 3]] as const) {
      const z = computeIntegerZoom(h, dpr);
      expect(Number.isInteger(Math.round(z * dpr * 1e9) / 1e9)).toBe(true);
      expect(Math.abs(h / z - 360)).toBeLessThan(80);
    }
    expect(computeIntegerZoom(820, 2)).toBe(2.5);
    expect(computeIntegerZoom(0, 2)).toBe(1);
  });
});

describe('Weltschicht im Chunk', () => {
  const model: RenderModel = {
    width: 100, height: 100, borderThickness: 0, borderColor: 0,
    items: [
      { layer: 'ground', bounds: { x: 0, y: 0, w: 100, h: 100 }, kind: 'rect', fill: 0x111111 },
      { layer: 'marker', bounds: { x: 10, y: 10, w: 5, h: 5 }, kind: 'rect', fill: 0x222222 },
    ],
  };
  const ctx = () => {
    const log: string[] = [];
    const c: PaintContext = {
      fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1,
      fillRect: () => log.push('rect'), strokeRect: () => {}, beginPath: () => {}, arc: () => {}, fill: () => {}, stroke: () => {},
      save: () => {}, restore: () => {}, translate: () => {},
      drawImage: () => log.push('bild'),
    };
    return { c, log };
  };
  const overlay: ChunkOverlay = { image: {} as CanvasImageSource, x: 0, y: 0, w: 50, h: 50 };
  it('ohne Bildschicht unveränderte Reihenfolge und Anzahl', () => {
    const { c, log } = ctx();
    expect(paintChunk(c, model, { x: 0, y: 0, w: 64, h: 64 })).toBe(2);
    expect(log).toEqual(['rect', 'rect', 'rect']);
  });
  it('Bildschicht nach dem Boden, Ortsmarkierungen darüber', () => {
    const { c, log } = ctx();
    expect(paintChunk(c, model, { x: 0, y: 0, w: 64, h: 64 }, [overlay])).toBe(2);
    expect(log).toEqual(['rect', 'rect', 'bild', 'rect']);
  });
  it('Bildschicht außerhalb des Chunks wird nicht gezeichnet', () => {
    const { c, log } = ctx();
    paintChunk(c, model, { x: 60, y: 60, w: 30, h: 30 }, [overlay]);
    expect(log).not.toContain('bild');
  });
  it('Weltschicht deckt den Ausschnitt x 2280–2800, y 1720–2080 vollständig ab', () => {
    const r = welt.region;
    expect(r.x <= 2280 && r.y <= 1720 && r.x + r.w >= 2800 && r.y + r.h >= 2080).toBe(true);
  });
});
