import { MANIFEST } from './manifest.mjs';

/**
 * Vollständiger Sollbestand der Serienproduktion GRAFIK-04.2 (GR-55, auf die Serie übertragen mit GR-57):
 * 366 Serienassets unter art/serie/ (182 aus GRAFIK-04.2, 24 Lehrkraftbilder aus O-3, 160 Fahrzeugbilder aus F-1), 29 Dokumentationsausgaben unter docs/zahlenheim/grafik-04-2/
 * (Kontaktbögen und Erprobungsbögen je 1×/4×, Animationsvorschauen als GIF, Referenzkomposition 1×/2×/4×, Weltschicht 2×)
 * und 37 Auslieferungsdateien unter art/atlas/ (GRAFIK-05: Sprite-Atlas und Weltschicht je PNG + JSON, 6 UI-Grafiken,
 * acht Porträts (R-08, O-5), zwölf Platzhalter-Porträts (PP-1), fünf Bilder der Weltenauswahl (WA-1), Schrift, OFL-Text) = 432 Dateien.
 * Einzige Liste: produktion.mjs schreibt genau diese Pfade, pruefen.mjs --manifest serie --ausgabe vergleicht damit.
 * README, Prompt und Prüfbericht werden nicht erzeugt und gehören nicht zum Sollbestand.
 */
export const DOK = 'docs/zahlenheim/grafik-04-2';
export const BOEGEN = ['kontaktbogen_boden', 'kontaktbogen_dach', 'kontaktbogen_gebaeude', 'kontaktbogen_ausstattung',
  'kontaktbogen_figuren_4richtungen', 'vergleich_t-l48_8richtungen', 'richtungen_t-v32_kleinwagen', 'kontaktbogen_ui'];
export const ANIMATIONEN = ['spieler_lauf-n', 'spieler_lauf-o', 'spieler_lauf-s', 'spieler_lauf-w', 'spieler_idle-s',
  'herr-winkel_idle', 'frau-bruchmann_idle', 'brunnen', 'kleinwagen-blau_32richtungen'];
export const KOMPOSITION = [1, 2, 4];
export const ATLAS = 'art/atlas';
/** UI-Grafiken der Spielauslieferung (C1). */
export const AUSLIEFERUNG_UI = ['shared_ui_panel_v1', 'shared_ui_taste_normal', 'shared_ui_taste_gedrueckt', 'shared_ui_taste_gesperrt', 'shared_ui_joystick-basis_v1', 'shared_ui_joystick-knopf_v1'];
/** Unverändert übernommene Auslieferungsdateien (Quelle → Name in art/atlas). */
export const AUSLIEFERUNG_KOPIEN = [
  ['art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png', 'zh_por_herr-winkel_v1.png'],
  // O-5 (O-E2): sieben Porträts, vom Game Director erzeugt und nachbearbeitet, unverändert ausgeliefert.
  ['art/portraet/zh_por_frau-bruchmann_v1.png', 'zh_por_frau-bruchmann_v1.png'],
  ['art/portraet/zh_por_frau-kubik_v1.png', 'zh_por_frau-kubik_v1.png'],
  ['art/portraet/zh_por_frau-mass_v1.png', 'zh_por_frau-mass_v1.png'],
  ['art/portraet/zh_por_frau-zufall_v1.png', 'zh_por_frau-zufall_v1.png'],
  ['art/portraet/zh_por_herr-komma_v1.png', 'zh_por_herr-komma_v1.png'],
  ['art/portraet/zh_por_herr-unbekannt_v1.png', 'zh_por_herr-unbekannt_v1.png'],
  ['art/portraet/zh_por_herr-ziffer_v1.png', 'zh_por_herr-ziffer_v1.png'],
  // PP-1: Platzhalter der neuen Lehrkräfte der Welten 2 bis 4 (scripts/portraet-platzhalter.mjs), unverändert ausgeliefert.
  ...['frau-zirkel', 'herr-pfeil', 'herr-zins', 'frau-kehrwert', 'herr-gerade', 'herr-binom', 'frau-scheitel', 'frau-raute', 'herr-kathete', 'frau-wurzel', 'frau-kreisel', 'frau-strahl']
    .map((id) => [`art/portraet/zh_por_${id}_v0.png`, `zh_por_${id}_v0.png`]),
  // WA-1: Bilder der Weltenauswahl, aus dem Spiel im glatten Stil aufgenommen (scripts/startbilder.mjs), unverändert ausgeliefert.
  ...['hintergrund', 'welt-1', 'welt-2', 'welt-3', 'welt-4'].map((n) => [`art/start/zh_start_${n}.webp`, `zh_start_${n}.webp`]),
  ['art/schrift/press-start-2p/PressStart2P-Regular.ttf', 'PressStart2P-Regular.ttf'],
  ['art/schrift/press-start-2p/OFL.txt', 'OFL-PressStart2P.txt'],
];
export const SOLLBESTAND = [
  ...MANIFEST.map((m) => m.pfad),
  ...BOEGEN.flatMap((n) => [1, 4].map((f) => `${DOK}/${n}_${f}x.png`)),
  ...ANIMATIONEN.map((n) => `${DOK}/animation/${n}.gif`),
  ...KOMPOSITION.map((f) => `${DOK}/referenzkomposition_ausschnitt_${f}x.png`),
  `${DOK}/weltschicht_vertikalschnitt_2x.png`,
  ...['zh_vertikalschnitt_sprites.png', 'zh_vertikalschnitt_sprites.json', 'zh_vertikalschnitt_welt.png', 'zh_vertikalschnitt_welt.json'].map((n) => `${ATLAS}/${n}`),
  ...AUSLIEFERUNG_UI.map((id) => `${ATLAS}/${id}.png`),
  ...AUSLIEFERUNG_KOPIEN.map(([, n]) => `${ATLAS}/${n}`),
].sort();
