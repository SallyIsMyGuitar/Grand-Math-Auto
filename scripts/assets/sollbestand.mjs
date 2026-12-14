import { REF_REL } from './lib/pfade.mjs';
import { MANIFEST } from './manifest.mjs';

/**
 * Vollständiger Sollbestand der Referenzproduktion (GR-55): 22 Quellassets, 2 Palettendateien, 28 Referenzausgaben
 * (22 Vorschauen 4×, R-09 Komposition und Assetbogen je 1×/4×, R-08 Vorschau 1× und Abgleichbild) = 52 Dateien.
 * Einzige Liste (GR-55): aus manifest.mjs abgeleitet; die Erzeugungsmodule schreiben genau diese Pfade, pruefen.mjs --ausgabe vergleicht damit.
 */
export const PALETTENDATEIEN = { gpl: 'art/palette/zahlenheim.gpl', png: 'art/palette/zahlenheim.png' };
export const vorschau = (id, f = 4) => `${REF_REL}/vorschau/${id}_${f}x.png`;
export const R09 = { komposition: (f) => `${REF_REL}/r09_referenzkomposition_${f}x.png`, bogen: (f) => `${REF_REL}/r09_assetbogen_${f}x.png` };
const R08 = MANIFEST.find((m) => m.erzeuger === 'grafik-04-1-r08').id;
export const R08_ABGLEICH = `${REF_REL}/r08_abgleich-weltfigur.png`;
export const SOLLBESTAND = [
  ...MANIFEST.map((m) => m.pfad),
  ...Object.values(PALETTENDATEIEN),
  ...MANIFEST.map((m) => vorschau(m.id)),
  ...[1, 4].flatMap((f) => [R09.komposition(f), R09.bogen(f)]),
  vorschau(R08, 1), R08_ABGLEICH,
].sort();
