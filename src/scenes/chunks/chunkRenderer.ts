import Phaser from 'phaser';
import type { RenderModel } from '../../world/renderModel';
import type { Rect } from '../../world/types';
import { ausCanvas, rueckseiteFreigeben } from '../canvasTextur';
import { chunkBox, chunkKey, resolveChunkConfig, ChunkResidency, type ChunkConfig, type ChunkCoord, type ResidencyStats } from './chunkMath';
import { clearSchattenFlaeche, paintChunk, type ChunkOverlay, type ChunkStil } from './chunkPainter';
import { clearPatternCache } from './patterns';
import { clearPixelTileCache } from './pixelTiles';
import { clearGlattTileCache } from './glattTiles';

/** OV-3: Auflösung der Chunk-Texturen im glatten Stil (Texturpixel je Weltpixel). */
export const GLATT_AUFLOESUNG = 2;

/** OV-3: Chunk-Raster im glatten Stil: kleinere Chunks, damit der Texturspeicher trotz doppelter Auflösung begrenzt bleibt. */
export const GLATT_CHUNKS = { chunkSize: 512, maxChunks: 16 } as const;

/** Messwerte des Chunk-Renderers. `computedBytes` ist **berechnet**, kein beobachteter Speicherbedarf. */
export interface ChunkStats extends ResidencyStats {
  chunkSize: number;
  maxChunks: number;
  /** Berechneter Texturspeicher der vorgehaltenen Chunks: resident × (Kante + 2·Überlappung)² × 4 Byte (RGBA). */
  computedBytes: number;
  lastBakeMs: number;
  maxBakeMs: number;
  totalBakeMs: number;
  /** Chunk-Texturen, die dieser Renderer derzeit im Texture-Manager hält (Leckprüfung). */
  textureCount: number;
  /** Höchststand gleichzeitig vorhandener Chunk-Texturen im Texture-Manager (am Renderer gezählt, einschließlich kurzzeitiger Überschreitung vor der Verdrängung). */
  peakLiveTextures: number;
}

interface ChunkEntry {
  key: string;
  textureKey: string;
  image: Phaser.GameObjects.Image;
  canvas: HTMLCanvasElement;
  box: Rect;
}

let instanceCounter = 0;

/**
 * Chunk-Renderer-Prototyp (ZH-05, F3). Backt die statische Welt lazy in Chunk-Texturen (Canvas 2D → Texture), zeigt
 * nur Chunks im Sichtbereich plus Vorabbereich, hält höchstens `maxChunks` Texturen vor und gibt alles bei
 * `destroy()` frei. Arbeitet mit dem rendererunabhängigen `RenderModel`; die Karte kennt den Renderer nicht.
 * Funktioniert unter WebGL und Canvas-Renderer gleichermaßen (Canvas-Texturen).
 */
export class ChunkRenderer {
  private readonly config: ChunkConfig;
  private readonly residency: ChunkResidency;
  private readonly entries = new Map<string, ChunkEntry>();
  private readonly id = ++instanceCounter;
  private destroyed = false;
  /** Größte Zahl gleichzeitig tatsächlich vorhandener Chunk-Texturen (auch kurzzeitig, vor der Verdrängung). */
  private peakLive = 0;
  private lastBakeMs = 0;
  private maxBakeMs = 0;
  private totalBakeMs = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly model: RenderModel,
    options: Partial<ChunkConfig> = {},
    /** Eingebackene statische Bildschichten (GRAFIK-05, Vertikalschnitt); Standard: keine. */
    private readonly overlays: readonly ChunkOverlay[] = [],
    /** O-1: Darstellungsstil der Chunk-Texturen (Standard: bisherige Darstellung). */
    private readonly stil: ChunkStil = 'klassisch',
    /** TB: malt unbewegte Kulissen in Weltkoordinaten auf den fertigen Chunk (kostet danach keine Zeichenzeit je Bild). */
    private readonly kulissen: ((ctx: CanvasRenderingContext2D, box: Rect) => void) | null = null,
  ) {
    this.config = resolveChunkConfig(options);
    this.residency = new ChunkResidency(this.config, model.width, model.height);
  }

  /**
   * ST-1: Nach der Rückkehr eines verlorenen WebGL-Kontexts (iPadOS nach App-Wechsel oder bei Speicherknappheit) sind die
   * Texturen ohne Rückseite leer. Alle Chunks verwerfen; das nächste Bild zeichnet die sichtbaren neu.
   */
  neuZeichnen(): void {
    if (this.destroyed) return;
    this.residency.clear((key) => this.release(key));
  }

  /** Erzeugt die für `view` sichtbaren Chunks sofort (vor dem ersten Bild). */
  prime(view: Rect): void {
    this.update(view);
  }

  /** Einmal pro Bild mit dem sichtbaren Weltausschnitt aufrufen. */
  update(view: Rect): void {
    if (this.destroyed) return;
    this.residency.step(
      view,
      (c) => this.bake(c),
      (key) => this.release(key),
    );
  }

  private bake(c: ChunkCoord): void {
    const t0 = performance.now();
    const { chunkSize, apron } = this.config;
    const box = chunkBox(c, chunkSize, apron);
    const canvas = document.createElement('canvas');
    // OV-3: Der glatte Stil backt in doppelter Auflösung (Kantenglättung bleibt bei Kamerazoom ≈ 2 scharf).
    const a = this.stil === 'glatt' ? GLATT_AUFLOESUNG : 1;
    canvas.width = box.w * a;
    canvas.height = box.h * a;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D nicht verfügbar (Chunk-Renderer)');
    if (a !== 1) ctx.scale(a, a);
    ctx.save();
    paintChunk(ctx, this.model, box, this.overlays, this.stil);
    ctx.restore();
    if (this.kulissen) {
      ctx.save();
      ctx.translate(-box.x, -box.y);
      this.kulissen(ctx, box);
      ctx.restore();
    }
    const key = chunkKey(c.cx, c.cy);
    const textureKey = `chunk:${this.id}:${key}`;
    const texture = ausCanvas(this.scene, textureKey, canvas, a !== 1 ? Phaser.Textures.FilterMode.LINEAR : Phaser.Textures.FilterMode.NEAREST);
    const image = this.scene.add.image(box.x, box.y, textureKey).setOrigin(0, 0).setDepth(0).setScale(1 / a);
    // ST-1: Die Textur liegt auf der Grafikkarte; die Rückseite (rund 4 MB je Chunk) wird im glatten Stil nicht mehr gebraucht.
    if (texture && this.stil === 'glatt') rueckseiteFreigeben(texture, canvas);
    this.entries.set(key, { key, textureKey, image, canvas, box });
    this.peakLive = Math.max(this.peakLive, this.entries.size);
    const ms = performance.now() - t0;
    this.lastBakeMs = ms;
    this.maxBakeMs = Math.max(this.maxBakeMs, ms);
    this.totalBakeMs += ms;
  }

  private release(key: string): void {
    const e = this.entries.get(key);
    if (!e) return;
    this.entries.delete(key);
    e.image.destroy();
    if (this.scene.textures.exists(e.textureKey)) this.scene.textures.remove(e.textureKey);
    // Speicher der Canvas-Rückseite sofort freigeben (wichtig für iOS-Safari).
    e.canvas.width = 0;
    e.canvas.height = 0;
  }

  get stats(): ChunkStats {
    const { chunkSize, maxChunks, apron } = this.config;
    const edge = chunkSize + 2 * apron;
    const r = this.residency.stats;
    return {
      ...r,
      chunkSize,
      maxChunks,
      computedBytes: r.resident * edge * edge * 4 * (this.stil === 'glatt' ? GLATT_AUFLOESUNG ** 2 : 1),
      lastBakeMs: this.lastBakeMs,
      maxBakeMs: this.maxBakeMs,
      totalBakeMs: this.totalBakeMs,
      textureCount: this.entries.size,
      peakLiveTextures: this.peakLive,
    };
  }

  /**
   * Canvas-Rückseiten aller vorhandenen Chunks (nur lesend, für Ressourcenprüfungen im E2E-Build; nach `release`
   * haben freigegebene Canvas die Größe 0 × 0).
   */
  get canvases(): readonly HTMLCanvasElement[] {
    return [...this.entries.values()].map((e) => e.canvas);
  }

  /** Canvas-Rückseiten mit ihrem Weltausschnitt (nur lesend, pixelgenaue Prüfungen im E2E-Build). */
  get eintraege(): readonly { canvas: HTMLCanvasElement; box: Rect }[] {
    return [...this.entries.values()].map((e) => ({ canvas: e.canvas, box: e.box }));
  }

  /** Gibt alle Chunk-Texturen, Bilder und Canvas-Rückseiten frei. Idempotent. */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.residency.clear((key) => this.release(key));
    clearPatternCache();
    clearPixelTileCache();
    clearGlattTileCache();
    clearSchattenFlaeche();
  }
}
