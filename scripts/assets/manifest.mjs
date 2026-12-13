/**
 * Verzeichnis der GRAFIK-04.1-Referenzassets: Soll-Maße und Prüfregeln für scripts/assets/pruefen.mjs.
 * art: 'kachel' (deckend; nahtlos je Achse oder als Kachelgruppe 2 × 2 = v1–v4 im Verbund), 'kachelsatz' (Zellen
 * 16 × 16 ganz deckend oder – nur die als leer gelisteten – ganz transparent), 'deckend' (nur Alpha 255), 'sprite' (Alpha 0/255, Schatten N0 35 %
 * erlaubt, Außenrand der Figur nur Konturfarben), 'schatten' (nur Schattenpixel).
 */
const gruppe = (name, ref) => [1, 2, 3, 4].map((v) => ({
  id: `zh_tile_${name}_v${v}`, ref, pfad: `art/src/zahlenheim/boden/zh_tile_${name}_v${v}.png`, w: 16, h: 16, art: 'kachel', gruppe: name,
}));

export const MANIFEST = [
  ...gruppe('asphalt', 'R-02'),
  ...gruppe('kleinpflaster', 'R-02'),
  { id: 'zh_tile_gehweg_v1', ref: 'R-03', pfad: 'art/src/zahlenheim/boden/zh_tile_gehweg_v1.png', w: 16, h: 16, art: 'kachel', naht: 'xy' },
  { id: 'zh_tile_bordstein-s_v1', ref: 'R-03', pfad: 'art/src/zahlenheim/boden/zh_tile_bordstein-s_v1.png', w: 16, h: 16, art: 'kachel', naht: 'x' },
  ...gruppe('marktpflaster', 'R-04'),
  { id: 'zh_tileset_dach-ziegel-first-v_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_tileset_dach-ziegel-first-v_v1.png', w: 80, h: 80, art: 'kachelsatz', kachelsatz: { t: 16, leer: [[3, 3], [4, 3], [3, 4], [4, 4]] } },
  { id: 'zh_deko_schornstein_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_deko_schornstein_v1.png', w: 8, h: 8, art: 'deckend', rand: ['N0'] },
  { id: 'zh_dach_baeckerei_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_dach_baeckerei_v1.png', w: 176, h: 144, art: 'deckend', rand: ['R1'] },
  { id: 'zh_schatten_baeckerei_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_schatten_baeckerei_v1.png', w: 180, h: 148, art: 'schatten' },
  { id: 'shared_veh_kleinwagen-blau_r00', ref: 'R-05', pfad: 'art/src/shared/fahrzeug/shared_veh_kleinwagen-blau_r00.png', w: 52, h: 52, art: 'sprite', rand: ['N0', 'N1'], anker: [26, 26] },
  { id: 'shared_fig_spieler_idle-s-0', ref: 'R-06', pfad: 'art/src/shared/figur/shared_fig_spieler_idle-s-0.png', w: 16, h: 24, art: 'sprite', rand: ['N0'], anker: [8, 12] },
  { id: 'zh_por_herr-winkel_v1', ref: 'R-08', pfad: 'art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png', w: 128, h: 128, art: 'deckend', maxFarben: 24 },
  { id: 'zh_lk_herr-winkel_idle-s-0', ref: 'R-07', pfad: 'art/src/zahlenheim/lehrkraft/zh_lk_herr-winkel_idle-s-0.png', w: 16, h: 24, art: 'sprite', rand: ['N0'], anker: [8, 12] },
];
