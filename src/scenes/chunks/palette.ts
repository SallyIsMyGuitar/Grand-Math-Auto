/**
 * Palette v2 Zahlenheim (45 Farben, freigegeben GR-27; Quelle `art/palette/zahlenheim.gpl`) für die Laufzeit-Pixel-Art
 * der Chunk-Texturen (O-1, Entscheidung O-E1). Rampen laufen von dunkel nach hell; `stufe()` geht innerhalb der Rampe
 * der nächstgelegenen Palettenfarbe heller oder dunkler. Reine Darstellung; Kartendaten und Kollision bleiben unberührt.
 */
export const PALETTE_V2 = {
  N0: 0x16141b, N1: 0x2e2c36, N2: 0x46454c, N3: 0x4e4e58, N4: 0x5e5e68, N5: 0xa69e99, N6: 0xc9c1ba, N7: 0xf0e1c7, N8: 0xfbf3de,
  S1: 0x6e6461, S2: 0x8f7d75, S3: 0xae9888, S4: 0xc8af9c,
  R1: 0x5a221b, R2: 0x9a3324, R3: 0xbe4329, R4: 0xea6634, R5: 0xee8a55,
  B1: 0x3a4250, B2: 0x556070, B3: 0x75828f,
  G1: 0x16301f, G2: 0x2a5a28, G3: 0x4f8a2a, G4: 0x78a030, G5: 0xbccb3a,
  W1: 0x1d4f78, W2: 0x1f7aa8, W3: 0x3bbfd6, W4: 0xc9edf0,
  E1: 0x4e3524, E2: 0x7a5434, E3: 0xa87c4e, E4: 0xd4ae6e,
  H1: 0x5c3a26, H2: 0x8d5a3b, H3: 0xc68b62, H4: 0xebc09b,
  A1: 0xf8b425, A2: 0xdc3132, A3: 0x3fbf6f, A4: 0x3a70c2, A5: 0x8e5cc4, A6: 0xf2902a, A7: 0xe77fa6,
} as const;

export type PaletteName = keyof typeof PALETTE_V2;
const P = PALETTE_V2;

/** Rampen (dunkel → hell). Eine Farbe gehört zur ersten Rampe, die sie enthält. */
const RAMPEN: readonly (readonly number[])[] = [
  [P.N0, P.N1, P.N2, P.N3, P.N4, P.N5, P.N6, P.N7, P.N8],
  [P.S1, P.S2, P.S3, P.S4, P.N6, P.N7],
  [P.R1, P.R2, P.R3, P.R4, P.R5],
  [P.B1, P.B2, P.B3, P.N5, P.N6],
  [P.G1, P.G2, P.G3, P.G4, P.G5],
  [P.W1, P.W2, P.W3, P.W4],
  [P.E1, P.E2, P.E3, P.E4, P.N7],
  [P.H1, P.H2, P.H3, P.H4],
];

const ALLE: readonly number[] = Object.values(PALETTE_V2);
const naechsteCache = new Map<number, number>();

/** Gewichteter RGB-Abstand (Rotmittel-Näherung), ausreichend für die Zuordnung zur Palette. */
function abstand(a: number, b: number): number {
  const ar = (a >> 16) & 0xff, ag = (a >> 8) & 0xff, ab = a & 0xff;
  const br = (b >> 16) & 0xff, bg = (b >> 8) & 0xff, bb = b & 0xff;
  const rm = (ar + br) / 2;
  const dr = ar - br, dg = ag - bg, db = ab - bb;
  return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
}

/** Nächstgelegene Farbe der Palette v2 (gecacht). */
export function naechste(color: number): number {
  const c = color & 0xffffff;
  const hit = naechsteCache.get(c);
  if (hit !== undefined) return hit;
  let best = ALLE[0]!;
  let bestD = Infinity;
  for (const p of ALLE) {
    const d = abstand(c, p);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  naechsteCache.set(c, best);
  return best;
}

/**
 * Palettenfarbe `schritte` Stufen heller (> 0) oder dunkler (< 0) als die nächstgelegene Farbe von `color`, innerhalb
 * ihrer Rampe und an deren Enden begrenzt. Akzentfarben ohne Rampe bleiben unverändert.
 */
export function stufe(color: number, schritte: number): number {
  const c = naechste(color);
  for (const r of RAMPEN) {
    const i = r.indexOf(c);
    if (i >= 0) return r[Math.max(0, Math.min(r.length - 1, i + schritte))]!;
  }
  return c;
}

/** `true`, wenn die Farbe zur Palette v2 gehört. */
export const inPalette = (color: number): boolean => ALLE.includes(color & 0xffffff);
