/**
 * LW-3 – Erscheinungsbild der Fußgänger (Z24, Vorschlag L-E5): Die Spielfigur in anderen Farben. Aus den vorhandenen
 * Spielerbildern (`shared_fig_spieler_*`, 4 Richtungen × Lauf/Ruhe) entstehen zur Laufzeit Varianten, indem die Farbrampen
 * für Jacke, Haare, Haut und Hose gegen andere Rampen der Grundpalette v2 getauscht werden. Keine neuen Grafikdateien.
 *
 * Regeln: nur Farben der Palette v2; nie die rote Jacke der Spielfigur (A2-Rampe) und keine Akzentfarben A1–A7 (bleiben
 * Spielfigur, Interaktion und Rückmeldung vorbehalten), damit die Spielfigur in der Menge erkennbar bleibt.
 * Reine Funktionen ohne Phaser (Unit-Tests).
 */

/** Farbrollen der Spielfigur (Hex wie im Atlas, Rampen dunkel → hell). */
export const SPIELER_RAMPEN = {
  jacke: ['#9a3324', '#dc3132', '#ea6634'],
  haare: ['#4e3524', '#7a5434', '#a87c4e'],
  haut: ['#8d5a3b', '#c68b62'],
  hose: ['#2e2c36'],
} as const;

/** Jackenrampen aus Palette v2 (gedeckt, ohne Rot und ohne Akzente). */
export const JACKEN: readonly (readonly [string, string, string])[] = [
  ['#3a4250', '#556070', '#75828f'], // B1–B3 Blaugrau
  ['#2a5a28', '#4f8a2a', '#78a030'], // G2–G4 Grün
  ['#1d4f78', '#1f7aa8', '#3bbfd6'], // W1–W3 Wasserblau
  ['#6e6461', '#8f7d75', '#ae9888'], // S1–S3 Steingrau
  ['#46454c', '#5e5e68', '#a69e99'], // N2, N4, N5 Dunkelgrau
  ['#7a5434', '#a87c4e', '#d4ae6e'], // E2–E4 Ocker
  ['#16301f', '#2a5a28', '#4f8a2a'], // G1–G3 Tannengrün
  ['#ae9888', '#c8af9c', '#c9c1ba'], // S3, S4, N6 Beige
];

/** Haarrampen (Schwarz, Braun, Rotbraun, Blond, Grau). */
export const HAARE: readonly (readonly [string, string, string])[] = [
  ['#16141b', '#2e2c36', '#46454c'],
  ['#4e3524', '#7a5434', '#a87c4e'],
  ['#5a221b', '#5c3a26', '#8d5a3b'],
  ['#a87c4e', '#d4ae6e', '#f0e1c7'],
  ['#5e5e68', '#a69e99', '#c9c1ba'],
];

/** Hauttöne (dunkel, hell) aus H1–H4. */
export const HAUT: readonly (readonly [string, string])[] = [
  ['#8d5a3b', '#c68b62'],
  ['#5c3a26', '#8d5a3b'],
  ['#c68b62', '#ebc09b'],
];

/** Hosen (N1, B1, E1, N3). */
export const HOSEN: readonly string[] = ['#2e2c36', '#3a4250', '#4e3524', '#4e4e58'];

/** Zahl der Erscheinungsbilder (Texturen werden je Variante einmal erzeugt). */
export const PASSANT_VARIANTEN = 16;

/** Variante eines Fußgängers aus seinem Erscheinungsindex. */
export const passantVariante = (look: number): number => ((Math.floor(look) % PASSANT_VARIANTEN) + PASSANT_VARIANTEN) % PASSANT_VARIANTEN;

/** Farbtausch (Quelle → Ziel, Kleinbuchstaben-Hex) einer Variante. Zusammensetzung deterministisch aus dem Index. */
export function passantFarben(variante: number): Map<string, string> {
  const v = passantVariante(variante);
  const jacke = JACKEN[v % JACKEN.length]!;
  const haare = HAARE[(v * 3 + 1) % HAARE.length]!;
  const haut = HAUT[(v * 2 + Math.floor(v / 3)) % HAUT.length]!;
  const hose = HOSEN[(v * 5 + 2) % HOSEN.length]!;
  const map = new Map<string, string>();
  SPIELER_RAMPEN.jacke.forEach((c, i) => map.set(c, jacke[i]!));
  SPIELER_RAMPEN.haare.forEach((c, i) => map.set(c, haare[i]!));
  SPIELER_RAMPEN.haut.forEach((c, i) => map.set(c, haut[i]!));
  map.set(SPIELER_RAMPEN.hose[0], hose);
  return map;
}

/** Wendet einen Farbtausch auf RGBA-Pixel an (deckende Pixel; Schatten und Umriss bleiben). */
export function farbenTauschen(data: Uint8ClampedArray, map: ReadonlyMap<string, string>): void {
  const lut = new Map<number, number>();
  for (const [from, to] of map) lut.set(parseInt(from.slice(1), 16), parseInt(to.slice(1), 16));
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] !== 255) continue;
    const key = (data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!;
    const to = lut.get(key);
    if (to === undefined) continue;
    data[i] = (to >> 16) & 0xff;
    data[i + 1] = (to >> 8) & 0xff;
    data[i + 2] = to & 0xff;
  }
}

/** LW-5: Trikots der Fußballmannschaften (West Wasserblau W1–W3, Ost Hell N6–N8) und der Torhüter (Dunkelgrau). */
export const TRIKOTS: readonly (readonly [string, string, string])[] = [
  ['#1d4f78', '#1f7aa8', '#3bbfd6'],
  ['#c9c1ba', '#f0e1c7', '#fbf3de'],
];
export const TORWART_TRIKOT: readonly [string, string, string] = ['#46454c', '#5e5e68', '#a69e99'];

/** Farbtausch eines Fußballers: Trikot nach Mannschaft (Torwart dunkel), Haare und Haut wechselnd, Hose N1. */
export function fussballFarben(team: 0 | 1, slot: number): Map<string, string> {
  const map = passantFarben(team * 5 + slot);
  const jacke = slot === 0 ? TORWART_TRIKOT : TRIKOTS[team]!;
  SPIELER_RAMPEN.jacke.forEach((c, i) => map.set(c, jacke[i]!));
  map.set(SPIELER_RAMPEN.hose[0], '#2e2c36');
  return map;
}

export const fussballTextur = (team: 0 | 1, slot: number): string => `gma-px-fussball-${team}-${slot}`;

/** Texturschlüssel einer Variante. */
export const passantTextur = (variante: number): string => `gma-px-passant-${passantVariante(variante)}`;

/**
 * Bildname im Variantentextur (gleiche Namen wie die Spielerbilder, ohne Atlas-Präfix). Fußgänger gehen in vier Richtungen;
 * Laufbilder hängen am zurückgelegten Weg (Schrittlänge wie die Spielfigur), Ruhebilder an den Simulationsschritten.
 */
export function passantBild(facing: number, moving: boolean, walked: number, steps: number): string {
  const TAU = Math.PI * 2;
  const a = ((facing % TAU) + TAU) % TAU;
  const r = (['o', 's', 'w', 'n'] as const)[Math.round(a / (TAU / 4)) % 4]!;
  // Spielfigur: 120 px/s, 7,5 Laufbilder/s → 16 px je Laufbild.
  return moving ? `lauf-${r}-${Math.floor(Math.max(0, walked) / 16) % 4}` : `idle-${r}-${Math.floor(Math.max(0, steps) / 40) % 2}`;
}
