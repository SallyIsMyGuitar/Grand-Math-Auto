import type { Rect } from '../../world/types';

/** Konfiguration des Chunk-Renderers. 1024 px und 12 Chunks sind **Testparameter**, keine Produktionswerte (F3). */
export interface ChunkConfig {
  /** Kantenlänge eines Chunks in Weltpixeln. */
  chunkSize: number;
  /** Obergrenze gleichzeitig vorgehaltener Chunk-Texturen (sichtbare Chunks werden nie verdrängt). */
  maxChunks: number;
  /** Überlappung jedes Chunks mit dem Nachbarn in Weltpixeln (verhindert Nähte beim Skalieren). */
  apron: number;
  /** Abstand um die Sicht, in dem Chunks vorab erzeugt werden (Weltpixel). */
  prefetch: number;
  /** Höchstzahl vorab erzeugter (noch nicht sichtbarer) Chunks je Bild. */
  prefetchBakesPerFrame: number;
}

export const DEFAULT_CHUNK_CONFIG: Readonly<ChunkConfig> = {
  chunkSize: 1024,
  maxChunks: 12,
  apron: 1,
  prefetch: 256,
  prefetchBakesPerFrame: 1,
};

export function resolveChunkConfig(partial: Partial<ChunkConfig> = {}): ChunkConfig {
  const cfg = { ...DEFAULT_CHUNK_CONFIG, ...partial };
  if (!Number.isInteger(cfg.chunkSize) || cfg.chunkSize < 64 || cfg.chunkSize > 4096) throw new Error(`chunkSize muss eine ganze Zahl zwischen 64 und 4096 sein (ist ${cfg.chunkSize})`);
  if (!Number.isInteger(cfg.maxChunks) || cfg.maxChunks < 1) throw new Error(`maxChunks muss eine ganze Zahl ≥ 1 sein (ist ${cfg.maxChunks})`);
  if (!Number.isInteger(cfg.apron) || cfg.apron < 0 || cfg.apron > 16) throw new Error(`apron muss eine ganze Zahl zwischen 0 und 16 sein (ist ${cfg.apron})`);
  if (!(cfg.prefetch >= 0)) throw new Error(`prefetch muss ≥ 0 sein (ist ${cfg.prefetch})`);
  if (!Number.isInteger(cfg.prefetchBakesPerFrame) || cfg.prefetchBakesPerFrame < 0) throw new Error(`prefetchBakesPerFrame muss eine ganze Zahl ≥ 0 sein (ist ${cfg.prefetchBakesPerFrame})`);
  return cfg;
}

export interface ChunkCoord {
  cx: number;
  cy: number;
}

export const chunkKey = (cx: number, cy: number): string => `${cx}:${cy}`;

/** Chunk-Raster der Welt (Anzahl Spalten und Zeilen). */
export function chunkGrid(worldW: number, worldH: number, size: number): { cols: number; rows: number } {
  return { cols: Math.ceil(worldW / size), rows: Math.ceil(worldH / size) };
}

/** Alle Chunks, die das Rechteck berühren (auf die Welt begrenzt), zeilenweise. */
export function chunksIntersecting(rect: Rect, worldW: number, worldH: number, size: number): ChunkCoord[] {
  const { cols, rows } = chunkGrid(worldW, worldH, size);
  const cx0 = Math.max(0, Math.floor(rect.x / size));
  const cx1 = Math.min(cols - 1, Math.floor((rect.x + rect.w) / size));
  const cy0 = Math.max(0, Math.floor(rect.y / size));
  const cy1 = Math.min(rows - 1, Math.floor((rect.y + rect.h) / size));
  const out: ChunkCoord[] = [];
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) out.push({ cx, cy });
  return out;
}

/** Weltbereich der Chunk-Textur einschließlich Überlappung. */
export function chunkBox(c: ChunkCoord, size: number, apron: number): Rect {
  return { x: c.cx * size - apron, y: c.cy * size - apron, w: size + 2 * apron, h: size + 2 * apron };
}

const expand = (r: Rect, m: number): Rect => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m });

export interface ResidencyStats {
  resident: number;
  visible: number;
  wanted: number;
  totalBakes: number;
  totalEvictions: number;
  /** Höchststand der vorgehaltenen Chunks **nach** der Verdrängung (durch `maxChunks` gedeckelt, daher kein Bedarfsmaß). */
  peakResident: number;
  /**
   * Tatsächlicher Spitzenbedarf (ZH-R10): größte Zahl gleichzeitig benötigter Chunks (sichtbar plus Vorabbereich) in einem
   * Bild. Anders als `peakResident` wird er nicht durch die Obergrenze gedeckelt; liegt er über `maxChunks`, reicht der
   * Cache nicht für die Sicht.
   */
  peakWanted: number;
  /** Größte Zahl gleichzeitig **sichtbarer** Chunks in einem Bild (Untergrenze des Cachebedarfs). */
  peakVisible: number;
  /**
   * Größte Zahl vorgehaltener Chunks unmittelbar **vor** der Verdrängung eines Bildes: der Spitzenbedarf an Texturen
   * einschließlich noch nicht verdrängter, nicht mehr benötigter Chunks (kurzzeitiger Spitzenwert des Speichers).
   */
  peakBeforeEviction: number;
  /** Bilder, in denen mehr Chunks gebraucht wurden als `maxChunks` erlaubt. */
  overLimitSteps: number;
}

/**
 * Reine Verwaltungslogik des Chunk-Caches (ohne Phaser): welche Chunks sichtbar sind, welche vorab erzeugt werden
 * und welche verdrängt werden. Sichtbare und vorgeladene Chunks werden nie verdrängt; Verdrängt wird der am
 * längsten ungenutzte Chunk außerhalb von Sicht und Vorabbereich.
 */
export class ChunkResidency {
  private readonly lastUsed = new Map<string, number>();
  private tick = 0;
  private totalBakes = 0;
  private totalEvictions = 0;
  private peak = 0;
  private peakWanted = 0;
  private peakVisible = 0;
  private peakBeforeEviction = 0;
  private overLimit = 0;
  private lastVisible = 0;
  private lastWanted = 0;

  constructor(
    readonly config: ChunkConfig,
    readonly worldW: number,
    readonly worldH: number,
  ) {}

  has(key: string): boolean {
    return this.lastUsed.has(key);
  }

  get resident(): readonly string[] {
    return [...this.lastUsed.keys()];
  }

  /**
   * Ein Bild: erzeugt fehlende sichtbare Chunks (alle), vorab höchstens `prefetchBakesPerFrame` weitere (nächste
   * zuerst) und verdrängt danach überzählige, nicht benötigte Chunks.
   */
  step(view: Rect, bake: (c: ChunkCoord) => void, evict: (key: string) => void): void {
    const { chunkSize: size, maxChunks, prefetch, prefetchBakesPerFrame } = this.config;
    this.tick++;
    const visible = chunksIntersecting(view, this.worldW, this.worldH, size);
    const visibleKeys = new Set(visible.map((c) => chunkKey(c.cx, c.cy)));
    const near = chunksIntersecting(expand(view, prefetch), this.worldW, this.worldH, size).filter((c) => !visibleKeys.has(chunkKey(c.cx, c.cy)));
    const centerX = view.x + view.w / 2;
    const centerY = view.y + view.h / 2;
    const dist = (c: ChunkCoord): number => Math.hypot((c.cx + 0.5) * size - centerX, (c.cy + 0.5) * size - centerY);
    near.sort((a, b) => dist(a) - dist(b) || a.cy - b.cy || a.cx - b.cx);

    const wanted = new Set(visibleKeys);
    for (const c of near) wanted.add(chunkKey(c.cx, c.cy));
    this.lastVisible = visible.length;
    this.lastWanted = wanted.size;
    this.peakVisible = Math.max(this.peakVisible, visible.length);
    this.peakWanted = Math.max(this.peakWanted, wanted.size);

    for (const c of visible) {
      const key = chunkKey(c.cx, c.cy);
      if (!this.lastUsed.has(key)) {
        bake(c);
        this.totalBakes++;
      }
      this.lastUsed.set(key, this.tick);
    }
    let budget = prefetchBakesPerFrame;
    for (const c of near) {
      const key = chunkKey(c.cx, c.cy);
      if (this.lastUsed.has(key)) this.lastUsed.set(key, this.tick);
      else if (budget > 0) {
        budget--;
        bake(c);
        this.totalBakes++;
        this.lastUsed.set(key, this.tick);
      }
    }
    if (wanted.size > maxChunks) this.overLimit++;
    this.peakBeforeEviction = Math.max(this.peakBeforeEviction, this.lastUsed.size);
    if (this.lastUsed.size > maxChunks) {
      const candidates = [...this.lastUsed.entries()]
        .filter(([key]) => !wanted.has(key))
        .sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1));
      for (const [key] of candidates) {
        if (this.lastUsed.size <= maxChunks) break;
        this.lastUsed.delete(key);
        this.totalEvictions++;
        evict(key);
      }
    }
    this.peak = Math.max(this.peak, this.lastUsed.size);
  }

  /** Entfernt alle Chunks (Neustart/Kartenwechsel); ruft `evict` je Chunk. */
  clear(evict: (key: string) => void): void {
    for (const key of [...this.lastUsed.keys()]) {
      this.lastUsed.delete(key);
      evict(key);
    }
  }

  get stats(): ResidencyStats {
    return {
      resident: this.lastUsed.size,
      visible: this.lastVisible,
      wanted: this.lastWanted,
      totalBakes: this.totalBakes,
      totalEvictions: this.totalEvictions,
      peakResident: this.peak,
      peakWanted: this.peakWanted,
      peakVisible: this.peakVisible,
      peakBeforeEviction: this.peakBeforeEviction,
      overLimitSteps: this.overLimit,
    };
  }
}
