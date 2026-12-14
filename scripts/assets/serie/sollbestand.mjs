import { MANIFEST } from './manifest.mjs';

/**
 * Vollständiger Sollbestand der Serienproduktion GRAFIK-04.2 (GR-55, auf die Serie übertragen mit GR-57):
 * 182 Serienassets unter art/serie/ und 28 Dokumentationsausgaben unter docs/zahlenheim/grafik-04-2/
 * (Kontaktbögen und Erprobungsbögen je 1×/4×, Animationsvorschauen als GIF, Referenzkomposition 1×/2×/4×) = 210 Dateien.
 * Einzige Liste: produktion.mjs schreibt genau diese Pfade, pruefen.mjs --manifest serie --ausgabe vergleicht damit.
 * README, Prompt und Prüfbericht werden nicht erzeugt und gehören nicht zum Sollbestand.
 */
export const DOK = 'docs/zahlenheim/grafik-04-2';
export const BOEGEN = ['kontaktbogen_boden', 'kontaktbogen_dach', 'kontaktbogen_gebaeude', 'kontaktbogen_ausstattung',
  'kontaktbogen_figuren_4richtungen', 'vergleich_t-l48_8richtungen', 'richtungen_t-v32_kleinwagen', 'kontaktbogen_ui'];
export const ANIMATIONEN = ['spieler_lauf-n', 'spieler_lauf-o', 'spieler_lauf-s', 'spieler_lauf-w', 'spieler_idle-s',
  'herr-winkel_idle', 'frau-bruchmann_idle', 'brunnen', 'kleinwagen-blau_32richtungen'];
export const KOMPOSITION = [1, 2, 4];
export const SOLLBESTAND = [
  ...MANIFEST.map((m) => m.pfad),
  ...BOEGEN.flatMap((n) => [1, 4].map((f) => `${DOK}/${n}_${f}x.png`)),
  ...ANIMATIONEN.map((n) => `${DOK}/animation/${n}.gif`),
  ...KOMPOSITION.map((f) => `${DOK}/referenzkomposition_ausschnitt_${f}x.png`),
].sort();
