/**
 * Verzeichnis der GRAFIK-04.1-Referenzassets: Soll-Maße und Prüfregeln für scripts/assets/pruefen.mjs.
 * art: 'kachel' (deckend, nahtlos je Achse), 'deckend' (nur Alpha 255), 'sprite' (Alpha 0/255, Schatten N0 35 %
 * erlaubt, Außenrand der Figur nur Konturfarben), 'schatten' (nur Schattenpixel).
 */
export const MANIFEST = [
  { id: 'zh_tile_asphalt_v1', ref: 'R-02', pfad: 'art/src/zahlenheim/boden/zh_tile_asphalt_v1.png', w: 16, h: 16, art: 'kachel', naht: 'xy' },
  { id: 'zh_tile_kleinpflaster_v1', ref: 'R-02', pfad: 'art/src/zahlenheim/boden/zh_tile_kleinpflaster_v1.png', w: 16, h: 16, art: 'kachel', naht: 'xy' },
  { id: 'zh_tile_gehweg_v1', ref: 'R-03', pfad: 'art/src/zahlenheim/boden/zh_tile_gehweg_v1.png', w: 16, h: 16, art: 'kachel', naht: 'xy' },
  { id: 'zh_tile_bordstein-s_v1', ref: 'R-03', pfad: 'art/src/zahlenheim/boden/zh_tile_bordstein-s_v1.png', w: 16, h: 16, art: 'kachel', naht: 'x' },
  { id: 'zh_tile_marktpflaster_v1', ref: 'R-04', pfad: 'art/src/zahlenheim/boden/zh_tile_marktpflaster_v1.png', w: 16, h: 16, art: 'kachel', naht: 'xy' },
  { id: 'zh_tileset_dach-ziegel-first-v_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_tileset_dach-ziegel-first-v_v1.png', w: 80, h: 48, art: 'deckend', kachelsatz: { t: 16, cols: 5, rows: 3 } },
  { id: 'zh_deko_schornstein_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_deko_schornstein_v1.png', w: 8, h: 8, art: 'deckend', rand: ['N0'] },
  { id: 'zh_dach_baeckerei_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_dach_baeckerei_v1.png', w: 176, h: 144, art: 'deckend', rand: ['R1'] },
  { id: 'zh_schatten_baeckerei_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_schatten_baeckerei_v1.png', w: 180, h: 148, art: 'schatten' },
  { id: 'shared_veh_kleinwagen-blau_r00', ref: 'R-05', pfad: 'art/src/shared/fahrzeug/shared_veh_kleinwagen-blau_r00.png', w: 52, h: 52, art: 'sprite', rand: ['N0', 'N1'], anker: [26, 26] },
  { id: 'shared_fig_spieler_idle-s-0', ref: 'R-06', pfad: 'art/src/shared/figur/shared_fig_spieler_idle-s-0.png', w: 16, h: 24, art: 'sprite', rand: ['N0'], anker: [8, 12] },
  { id: 'zh_lk_herr-winkel_idle-s-0', ref: 'R-07', pfad: 'art/src/zahlenheim/lehrkraft/zh_lk_herr-winkel_idle-s-0.png', w: 16, h: 24, art: 'sprite', rand: ['N0'], anker: [8, 12] },
];
