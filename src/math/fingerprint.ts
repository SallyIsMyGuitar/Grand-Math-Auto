// Kanonischer Aufgabenfingerprint (P2.2.1).
// Basis: Generator-ID, Variante, Stufe, kanonisierte mathematische Parameter
// und geforderte Antwortform. Nicht der Seed: inhaltlich identische Aufgaben
// erhalten denselben Fingerprint.

import type { TaskParams } from './types';

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record).sort();
    const result: Record<string, unknown> = {};
    for (const key of keys) {
      result[key] = canonicalize(record[key]);
    }
    return result;
  }
  return value;
}

/** FNV-1a über den kanonisierten Parametern; 16 Hex-Zeichen. */
export function taskFingerprint(
  generatorId: string,
  variant: string,
  difficulty: number,
  params: TaskParams,
  requiredForm: string,
): string {
  const canonical = {
    generatorId,
    variant,
    difficulty,
    params: canonicalize(params),
    requiredForm,
  };
  const json = JSON.stringify(canonical);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < json.length; i++) {
    h1 ^= json.charCodeAt(i);
    h1 = Math.imul(h1, 16777619);
    h2 = (h2 + json.charCodeAt(i) * (i + 1)) | 0;
    h2 = Math.imul(h2 ^ (h2 >>> 13), 1274126177);
  }
  const hex = ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  return hex.toUpperCase();
}
