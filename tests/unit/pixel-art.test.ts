/** GRAFIK-05: Bildauswahl der Pixel-Art-Sprites, Erprobungszoom E2, eingebackene Weltschicht und Atlasbezug. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Laufzustand, brunnenBild, fahrzeugBild, fahrzeugLack, fahrzeugRichtung, richtung, spielerBild } from '../../src/scenes/pixelArt/frames';
import { FixedStepLoop } from '../../src/game/loop';
import type { GameCore } from '../../src/game/core';
import type { InputState } from '../../src/input/InputState';
import { computeIntegerZoom, computeZoom, geraetepixelJeWeltpixel } from '../../src/game/camera';
import { paintChunk, type ChunkOverlay, type PaintContext } from '../../src/scenes/chunks/chunkPainter';
import type { RenderModel } from '../../src/world/renderModel';
import { resolveMapSelection } from '../../src/world/maps';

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
    for (const lk of ['herr-winkel', 'frau-bruchmann', 'herr-ziffer', 'herr-komma', 'frau-mass', 'frau-kubik', 'herr-unbekannt', 'frau-zufall']) for (let i = 0; i < 4; i++) expect(atlas.frames[`zh_lk_${lk}_idle-s-${i}`]!.frame).toMatchObject({ w: 16, h: 24 });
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
  it('E2: ganze Zahl Pufferpixel je Weltpixel, sichtbare Höhe nahe 360', () => {
    for (const h of [320, 568, 720, 768, 820, 1024, 1080, 1366, 1640]) {
      const z = computeIntegerZoom(h);
      expect(Number.isInteger(z)).toBe(true);
      expect(z).toBeGreaterThanOrEqual(1);
      expect(Math.abs(h / z - 360)).toBeLessThanOrEqual(h / z / 2 + 1);
    }
    expect(computeIntegerZoom(820)).toBe(2);
    expect(computeIntegerZoom(1640)).toBe(4);
    expect(computeIntegerZoom(0)).toBe(1);
  });
  it('Gerätepixel je Weltpixel: Puffer = CSS-Größe → Zoom × DPR; höher aufgelöster Puffer wird berücksichtigt', () => {
    expect(geraetepixelJeWeltpixel(2, 2, 1180, 1180)).toBe(4);
    expect(geraetepixelJeWeltpixel(2, 1, 1280, 1280)).toBe(2);
    expect(geraetepixelJeWeltpixel(4, 2, 2360, 1180)).toBe(4);
    expect(geraetepixelJeWeltpixel(2, 1.25, 1000, 1000)).toBe(2.5);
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
  it('GRAFIK-05.2: ersetzte Ebene (Poller) ganz im Bereich der Bildschicht wird nicht gezeichnet, außerhalb unverändert', () => {
    const mit: RenderModel = { ...model, items: [...model.items, { layer: 'post', bounds: { x: 20, y: 20, w: 8, h: 8 }, kind: 'rect', fill: 0x333333, stroke: { color: 0xffffff, width: 1 } }, { layer: 'post', bounds: { x: 46, y: 20, w: 8, h: 8 }, kind: 'rect', fill: 0x333333 }] };
    const ersetzt: ChunkOverlay = { ...overlay, ersetzt: ['post'] };
    // Poller bei x 20 liegt ganz in der Bildschicht (0–50) → entfällt; Poller bei x 46 ragt hinaus (46–54) → bleibt
    const a = ctx();
    expect(paintChunk(a.c, mit, { x: 0, y: 0, w: 64, h: 64 }, [ersetzt])).toBe(3);
    expect(a.log).toEqual(['rect', 'rect', 'rect', 'bild', 'rect']); // Rand, Boden, äußerer Poller, Bild, Markierung
    // Ohne Angabe `ersetzt` bisherige Reihenfolge (beide Poller unter der Bildschicht)
    const b = ctx();
    expect(paintChunk(b.c, mit, { x: 0, y: 0, w: 64, h: 64 }, [overlay])).toBe(4);
    expect(b.log).toEqual(['rect', 'rect', 'rect', 'rect', 'bild', 'rect']);
    // Ohne Bildschicht (übrige Karten) unverändert
    const c = ctx();
    expect(paintChunk(c.c, mit, { x: 0, y: 0, w: 64, h: 64 })).toBe(4);
  });
  it('GRAFIK-05.2: alle Vektorpoller im Bereich der Weltschicht sind als Pixel-Art in ihr enthalten (Kartenmodell der Serie)', () => {
    const km = JSON.parse(readFileSync(join(ROOT, 'scripts/assets/serie/kartenmodell.json'), 'utf8')) as { poller: { x: number; y: number; w: number; h: number }[] };
    const r = welt.region;
    const zahlenheim = resolveMapSelection('').load().renderModel!;
    const post = zahlenheim.items.filter((i) => i.layer === 'post' && i.bounds.x >= r.x && i.bounds.y >= r.y && i.bounds.x + i.bounds.w <= r.x + r.w && i.bounds.y + i.bounds.h <= r.y + r.h);
    const s = (l: { x: number; y: number; w: number; h: number }[]) => l.map((b) => `${b.x},${b.y},${b.w},${b.h}`).sort();
    expect(s(post.map((i) => i.bounds))).toEqual(s(km.poller));
    expect(post.length).toBe(6);
  });
  it('Weltschicht deckt den Ausschnitt x 2280–2800, y 1720–2080 vollständig ab', () => {
    const r = welt.region;
    expect(r.x <= 2280 && r.y <= 1720 && r.x + r.w >= 2800 && r.y + r.h >= 2080).toBe(true);
  });
});

describe('GRAFIK-05.2: Laufanimation als reine Funktion der Simulationsschrittfolge', () => {
  type Achse = { x: number; y: number };
  /**
   * Echter FixedStepLoop (Schrittweite 1 s, damit die Schrittzahl je Bild exakt vorgegeben werden kann) mit einem Kern,
   * der die Figur je Schritt entlang der Eingabeachse bewegt; x ≥ `wand` ist blockiert. `plan` gibt die Simulationsschritte
   * je Renderbild vor (0 = Bild ohne Schritt). Die Eingabe ändert sich nur zwischen zwei Bildern (wie im Browser) und ist
   * eine Funktion des Schrittzählers. Wie GameScene: Achse vor der Simulation lesen, Modus danach.
   * Liefert den Animationszustand (Bildname) je erreichtem Simulationsschritt und je Renderbild.
   */
  function spielen(plan: number[], achseAb: (schritt: number) => Achse, auswahl: 'schrittfolge' | 'renderdifferenz' = 'schrittfolge', wand = Infinity) {
    const player = { x: 100, y: 100, facing: Math.PI / 2 }; // Startblick Süd wie createPlayer
    let achse: Achse = { x: 0, y: 0 };
    const core = {
      mode: 'onFoot',
      step: () => {
        const len = Math.hypot(achse.x, achse.y);
        if (len > 0.0001) {
          player.facing = Math.atan2(achse.y, achse.x);
          player.x = Math.min(wand, player.x + achse.x);
          player.y += achse.y;
        }
      },
      hasPendingInteraction: false,
    } as unknown as GameCore;
    const input = { getAxis: () => achse, getSteer: () => 0, isHeld: () => false, consumePressed: () => false, throttleReleaseCount: 0, brakeReleaseCount: 0 } as unknown as InputState;
    const loop = new FixedStepLoop(core, input, 1, 1000);
    const lz = new Laufzustand();
    let zeit = 0;
    loop.update(zeit, false);
    lz.aktualisieren(loop.stepCount, { x: 0, y: 0 }); // wie GameScene.create: erstes Bild vor dem ersten Schritt
    let letzte = { x: player.x, y: player.y };
    const jeSchritt = new Map<number, string>();
    const jeBild: string[] = [];
    for (const k of plan) {
      achse = achseAb(loop.stepCount);
      const vorher = input.getAxis();
      zeit += k * 1000;
      expect(loop.update(zeit, false)).toBe(k);
      const bewegt = auswahl === 'schrittfolge'
        ? lz.aktualisieren(loop.stepCount, vorher, (core as unknown as { mode: string }).mode === 'onFoot')
        : Math.abs(player.x - letzte.x) + Math.abs(player.y - letzte.y) > 0.01;
      letzte = { x: player.x, y: player.y };
      const bild = spielerBild(player.facing, bewegt, loop.stepCount);
      jeBild.push(bild);
      if (loop.stepCount === 0) continue;
      // Je Simulationsschritt eindeutig (Renderbilder ohne Schritt ändern nichts) – nur für die neue Ableitung gefordert
      if (auswahl === 'schrittfolge') expect(jeSchritt.get(loop.stepCount) ?? bild, `Schritt ${loop.stepCount}`).toBe(bild);
      jeSchritt.set(loop.stepCount, bild);
    }
    return { jeSchritt, jeBild };
  }

  // Eingabe wechselt nur an Vielfachen von 4 Schritten: Stillstand – Ost – Ost – Süd – Stillstand – Nord …
  const ACHSEN: Achse[] = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 0 }, { x: 0, y: -1 }, { x: 0, y: 0 }, { x: 0.6, y: 0.8 }];
  const achseAb = (n: number): Achse => ACHSEN[Math.floor(n / 4) % ACHSEN.length]!;
  const GESAMT = 64;
  const plaene: Record<string, number[]> = {
    'ein Schritt je Bild (Referenz)': Array(GESAMT).fill(1),
    'zwei Schritte je Bild': Array(GESAMT / 2).fill(2),
    'vier Schritte je Bild': Array(GESAMT / 4).fill(4),
    'Zwischenbilder ohne Schritt (120 Hz)': Array(GESAMT).fill(0).flatMap(() => [0, 1]),
    'gemischt mit Zwischenbildern': Array(GESAMT / 8).fill(0).flatMap(() => [3, 1, 0, 0, 2, 2, 0]),
  };

  it('identische Schrittfolgen ergeben identische Animationszustände, unabhängig von Zahl und Takt der Renderbilder', () => {
    const ref = spielen(plaene['ein Schritt je Bild (Referenz)']!, achseAb).jeSchritt;
    expect(ref.size).toBe(GESAMT);
    for (const [name, plan] of Object.entries(plaene)) {
      const r = spielen(plan, achseAb).jeSchritt;
      expect([...r.keys()].length, name).toBeGreaterThan(0);
      for (const [schritt, bild] of r) expect(bild, `${name}, Schritt ${schritt}`).toBe(ref.get(schritt));
    }
  });

  it('Bewegungsbeginn, Stillstand und Richtungswechsel je Schritt', () => {
    const ref = spielen(plaene['ein Schritt je Bild (Referenz)']!, achseAb).jeSchritt;
    // Schritte 1–4: keine Eingabe → Ruhebild Süd (Startblick); 5–12: Lauf Ost; 13–16: Lauf Süd; 17–20: Ruhe (Blick Süd)
    expect(ref.get(1)).toMatch(/_idle-s-/);
    expect(ref.get(4)).toMatch(/_idle-s-/);
    expect(ref.get(5)).toMatch(/_lauf-o-/); // erster Schritt mit Eingabe läuft sofort
    expect(ref.get(12)).toMatch(/_lauf-o-/);
    expect(ref.get(13)).toMatch(/_lauf-s-/); // Richtungswechsel im ersten Schritt der neuen Eingabe
    expect(ref.get(17)).toMatch(/_idle-s-/); // Stillstand im ersten Schritt ohne Eingabe
    expect(ref.get(21)).toMatch(/_lauf-n-/);
    // Laufphase folgt dem Schrittzähler (8 Schritte je Bild): Schritt 5 → Bild 0, Schritt 8 → Bild 1
    expect(ref.get(5)).toBe('shared_fig_spieler_lauf-o-0');
    expect(ref.get(8)).toBe('shared_fig_spieler_lauf-o-1');
  });

  it('Zwischenbilder ohne Simulationsschritt übernehmen den Zustand des letzten Schritts (kein Flackern bei 120 Hz)', () => {
    const { jeBild } = spielen(Array(40).fill(0).flatMap(() => [0, 1]), () => ({ x: 1, y: 0 }));
    expect(jeBild.slice(2).filter((b) => b.includes('_idle-'))).toEqual([]);
  });

  it('Review-Gegenprobe: Bewegung, dann Stillstand am Hindernis – gleiche Schrittfolge, gleicher Zustand bei 1 und 2 Schritten je Bild', () => {
    // Figur steht 1 px vor der Wand: Schritt 1 bewegt, Schritt 2 nicht (blockiert), Eingabe in beiden Schritten gleich
    const a = spielen([1, 1, 1, 1], () => ({ x: 1, y: 0 }), 'schrittfolge', 101).jeSchritt;
    const b = spielen([2, 2], () => ({ x: 1, y: 0 }), 'schrittfolge', 101).jeSchritt;
    expect(b.get(2)).toBe(a.get(2));
    expect(b.get(4)).toBe(a.get(4));
    // Die bisherige Ableitung aus Positionsdifferenzen je Renderbild unterscheidet sich hier (ursprünglicher Befund)
    const alt1 = spielen([1, 1], () => ({ x: 1, y: 0 }), 'renderdifferenz', 101).jeSchritt;
    const alt2 = spielen([2], () => ({ x: 1, y: 0 }), 'renderdifferenz', 101).jeSchritt;
    expect(alt1.get(2)).not.toBe(alt2.get(2));
  });

  it('Gegenprobe: Ableitung aus Positionsdifferenzen je Renderbild flackert bei 120 Hz und hängt vom Plan ab', () => {
    const { jeBild } = spielen(Array(40).fill(0).flatMap(() => [0, 1]), () => ({ x: 1, y: 0 }), 'renderdifferenz');
    expect(jeBild.filter((b) => b.includes('_idle-')).length).toBeGreaterThan(30);
  });

  it('im Fahrzeug und beim ersten Aufruf kein Laufen; Renderbild ohne neuen Schritt behält den Zustand', () => {
    const lz = new Laufzustand();
    expect(lz.aktualisieren(5, { x: 1, y: 0 })).toBe(false); // erster Aufruf (Szenenstart): noch kein Schritt dieser Szene
    expect(lz.aktualisieren(6, { x: 1, y: 0 })).toBe(true);
    expect(lz.aktualisieren(6, { x: 0, y: 0 })).toBe(true); // kein neuer Schritt: Eingabe ohne Wirkung
    expect(lz.aktualisieren(7, { x: 0, y: 0 })).toBe(false);
    expect(lz.aktualisieren(8, { x: 1, y: 0 }, false)).toBe(false); // im Fahrzeug
    expect(lz.aktualisieren(9, { x: 0.00005, y: 0 })).toBe(false); // unter der Schwelle der Simulation
  });
});
