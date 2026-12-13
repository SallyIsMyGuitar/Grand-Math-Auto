/**
 * GRAFIK-04.2, V-01: Kleinwagen in 32 Richtungen (11,25°) × 2 Lackfarben, Rahmen 52 × 52, Anker (26, 26).
 *
 * Quelle ist das freigegebene Referenzfahrzeug R-05 (Richtung r00, Front nach Osten). Jede Richtung entsteht durch
 * Drehung um die Fahrzeugmitte mit 4 × 4 Abtastpunkten je Zielpixel und Mehrheitswert der Palettenfarben; danach
 * wird die Außenkontur N0 neu gezogen und der Schlagschatten (2 px nach Südosten) aus der neuen Silhouette berechnet.
 * Die Lichtkanten bleiben fahrzeugbezogen (Front hell, Heck dunkler laut Assetliste). r00, r08, r16 und r24 sind
 * pixelgenaue Drehungen um 0°/90°/180°/270°; r00 ist bytegleich zu R-05.
 * Richtungsindex wie die Fahrzeugphysik: heading 0 = Osten, im Uhrzeigersinn, Bild = round(heading / 11,25°) mod 32.
 */
import { Img, dropShadow } from '../lib/image.mjs';
import { kleinwagenR00 } from '../grafik-04-1/fahrzeug.mjs';
import { idAt, ohneSchatten, umfaerben } from './werkzeug.mjs';

/** Lackfarben: blau = R-05; creme per Rampentausch (Karosserie hell, Schattenseite N5). */
export const LACKE = {
  blau: null,
  creme: { A4: 'N7', W1: 'N5', W3: 'N8' },
};

export function kleinwagen(richtung, lack = 'blau') {
  let quelle = ohneSchatten(kleinwagenR00('blau'));
  if (LACKE[lack]) quelle = umfaerben(quelle, LACKE[lack]);
  const theta = (richtung * Math.PI * 2) / 32, c = Math.cos(-theta), s = Math.sin(-theta);
  const out = new Img(52, 52), C = 26;
  for (let y = 0; y < 52; y++) for (let x = 0; x < 52; x++) {
    const zaehl = new Map();
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const dx = x + (i + 0.5) / 4 - C, dy = y + (j + 0.5) / 4 - C;
      const sx = Math.floor(C + dx * c - dy * s + 1e-9), sy = Math.floor(C + dx * s + dy * c + 1e-9);
      const id = sx >= 0 && sy >= 0 && sx < 52 && sy < 52 ? idAt(quelle, sx, sy) : null;
      zaehl.set(id, (zaehl.get(id) || 0) + 1);
    }
    const leer = zaehl.get(null) || 0;
    zaehl.delete(null);
    if (leer >= 8 || zaehl.size === 0) continue;
    const best = [...zaehl.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
    out.set(x, y, best);
  }
  // Außenkontur: deckende Pixel an der Silhouettenkante werden N0 (Spiegel und Kontur wie R-05)
  const k = new Img(52, 52);
  k.d.set(out.d);
  for (let y = 0; y < 52; y++) for (let x = 0; x < 52; x++) {
    if (out.alpha(x, y) !== 255) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => out.alpha(x + dx, y + dy) !== 255)) {
      const id = idAt(out, x, y);
      if (id !== 'N0' && id !== 'N1') k.set(x, y, 'N0');
    }
  }
  return dropShadow(k, 2, 2);
}
