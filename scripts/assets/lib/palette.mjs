/**
 * Grundpalette v2 Zahlenheim (45 Farben, freigegeben vom Game Director am 13.12.2026; Reserve X2–X4 bleibt ungenutzt).
 * Einzige Quelle der Farbwerte für die Asset-Skripte. Reihenfolge = Reihenfolge der Palettendateien.
 */
export const PALETTE = [
  ['N0', '16141B'], ['N1', '2E2C36'], ['N2', '46454C'], ['N3', '4E4E58'], ['N4', '5E5E68'],
  ['N5', 'A69E99'], ['N6', 'C9C1BA'], ['N7', 'F0E1C7'], ['N8', 'FBF3DE'],
  ['S1', '6E6461'], ['S2', '8F7D75'], ['S3', 'AE9888'], ['S4', 'C8AF9C'],
  ['R1', '5A221B'], ['R2', '9A3324'], ['R3', 'BE4329'], ['R4', 'EA6634'], ['R5', 'EE8A55'],
  ['B1', '3A4250'], ['B2', '556070'], ['B3', '75828F'],
  ['G1', '16301F'], ['G2', '2A5A28'], ['G3', '4F8A2A'], ['G4', '78A030'], ['G5', 'BCCB3A'],
  ['W1', '1D4F78'], ['W2', '1F7AA8'], ['W3', '3BBFD6'], ['W4', 'C9EDF0'],
  ['E1', '4E3524'], ['E2', '7A5434'], ['E3', 'A87C4E'], ['E4', 'D4AE6E'],
  ['H1', '5C3A26'], ['H2', '8D5A3B'], ['H3', 'C68B62'], ['H4', 'EBC09B'],
  ['A1', 'F8B425'], ['A2', 'DC3132'], ['A3', '3FBF6F'], ['A4', '3A70C2'], ['A5', '8E5CC4'], ['A6', 'F2902A'], ['A7', 'E77FA6'],
];

/** Inhalt der GPL-Palettendatei (einzige Definition; Erzeugung und Ausgabevalidierung, GR-55). */
export const PALETTE_GPL = [
  'GIMP Palette',
  'Name: Zahlenheim v2',
  'Columns: 9',
  '# Grundpalette v2, 45 Farben, freigegeben 13.12.2026; Reserve X2-X4 ungenutzt',
  ...PALETTE.map(([id, hex]) => `${parseInt(hex.slice(0, 2), 16).toString().padStart(3)} ${parseInt(hex.slice(2, 4), 16).toString().padStart(3)} ${parseInt(hex.slice(4, 6), 16).toString().padStart(3)}\t${id} #${hex}`),
  '',
].join('\n');

/** Deckkraft der Schattenebene (AP-E10): 35 % von 255, gerundet. Schattenpixel haben immer die Farbe N0. */
export const SHADOW_ALPHA = 89;

/** Farbe als [r, g, b] zu einer Paletten-ID. */
export const C = Object.fromEntries(
  PALETTE.map(([id, hex]) => [id, [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)]]),
);

/** Schlüssel "r,g,b" → Paletten-ID (für die Prüfung). */
export const RGB_TO_ID = new Map(PALETTE.map(([id]) => [C[id].join(','), id]));

/** Rampen von dunkel nach hell (für Abdunkeln um eine Stufe, z. B. Schornsteinschatten auf dem Dach). */
export const RAMPS = [
  ['N0', 'N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8'],
  ['S1', 'S2', 'S3', 'S4'],
  ['R1', 'R2', 'R3', 'R4', 'R5'],
  ['B1', 'B2', 'B3'],
  ['G1', 'G2', 'G3', 'G4', 'G5'],
  ['W1', 'W2', 'W3', 'W4'],
  ['E1', 'E2', 'E3', 'E4'],
  ['H1', 'H2', 'H3', 'H4'],
];

/** Paletten-ID eine Stufe dunkler in derselben Rampe (unterste Stufe bleibt). */
export function darker(id) {
  for (const r of RAMPS) {
    const i = r.indexOf(id);
    if (i >= 0) return r[Math.max(0, i - 1)];
  }
  return id;
}
