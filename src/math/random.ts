// Deterministische Seed-basierte Zufallserzeugung (P2.2.1).
//xmur3-String-Hash + mulberry32; gleicher Seed ergibt reproduzierbar dieselbe Folge.

export interface RandomSource {
  /** Gleichverteilte ganze Zahl in [min, max] (beide inklusive). */
  int(min: number, max: number): number;
  /** 0 oder 1, jeweils mit Wahrscheinlichkeit 1/2. */
  bit(): 0 | 1;
  /** Gleichverteilt false/true. */
  bool(): boolean;
  /** Gleichverteiltes Element einer nichtleeren Liste. */
  pick<T>(items: readonly T[]): T;
}

function xmur3(str: string): () => number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Erstellt eine deterministische Zufallsquelle aus einem String-Seed. */
export function createRandom(seed: string): RandomSource {
  if (seed.length > 256) {
    throw new Error('Seed zu lang (maximal 256 Zeichen).');
  }
  const next32 = xmur3(seed);
  const rand = mulberry32(next32());

  const int = (min: number, max: number): number => {
    if (!Number.isInteger(min) || !Number.isInteger(max)) {
      throw new Error('Grenzen müssen ganze Zahlen sein.');
    }
    if (max < min) {
      throw new Error('Obergrenze kleiner als Untergrenze.');
    }
    const span = max - min + 1;
    if (span > 2 ** 32) {
      throw new Error('Zahlenbereich zu groß.');
    }
    return min + Math.floor(rand() * span);
  };

  return {
    int,
    bit: () => (rand() < 0.5 ? 0 : 1),
    bool: () => rand() < 0.5,
    pick: <T>(items: readonly T[]): T => {
      if (items.length === 0) {
        throw new Error('Auswahl aus leerer Liste.');
      }
      const index = int(0, items.length - 1);
      const value = items[index];
      if (value === undefined) {
        throw new Error('Undefiniertes Listenelement.');
      }
      return value;
    },
  };
}

/**
 * Kanonischer Seed für Tests und spätere Missionen:
 * Generator-ID, Stufe und Nummer fließen deterministisch ein.
 */
export function canonicalSeed(generatorId: string, level: number, index: number): string {
  return `${generatorId}#${level}#${index}`;
}
