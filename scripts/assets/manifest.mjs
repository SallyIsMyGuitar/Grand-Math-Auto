/**
 * Verzeichnis der GRAFIK-04.1-Referenzassets (22 Assets einschließlich R-08): Soll-Maße und Prüfregeln für scripts/assets/pruefen.mjs.
 * art: 'kachel' (deckend; nahtlos je Achse oder als Kachelgruppe 2 × 2 = v1–v4 im Verbund), 'kachelsatz' (Zellen
 * 16 × 16 ganz deckend oder – nur die als leer gelisteten – ganz transparent), 'deckend' (nur Alpha 255), 'sprite' (Alpha 0/255, Schatten N0 35 %
 * erlaubt, Außenrand der Figur nur Konturfarben), 'schatten' (nur Schattenpixel).
 *
 * Weitere Felder (GRAFIK-04.1.4):
 * - erzeuger: Skript, das die Datei schreibt ('grafik-04-1' Standard, 'grafik-04-1-r08' für das Porträt aus der
 *   KI-Quelle). Jedes Erzeugungsskript schreibt nur seine eigenen Einträge.
 * - anker + rahmen: Ankerpunkt und exakter Begrenzungsrahmen [x0, y0, x1, y1] der deckenden Pixel (ohne Schatten).
 *   ankerMitte: Achsen, auf denen der Anker in der Rahmenmitte liegen muss (±1 px), z. B. 'xy' für Fahrzeuge in
 *   allen Richtungen, 'x' für Figuren. Eine Verschiebung um 1 px fällt damit auf.
 * - kachelsatz.kompositionen: freigegebene Dachkompositionen; die zulässigen gerichteten Nachbarschaften werden
 *   daraus abgeleitet (GRAFIK-N01). kachelsatz.ausnahmen: exakter, eingefrorener Katalog der Kantenübergänge,
 *   die in keiner der beiden Zellen innen vorkommen (Zellpaar, Achse, Position, Farbpaar).
 * - schattenVersatz [dx, dy]: Schlagschatten als um (dx, dy) versetzte Silhouette, exakt geprüft; vollständige Maske
 *   einschließlich der Pixel außerhalb des Bildrahmens (GRAFIK-N03). schattenBeschnitt: true nur bei Figuren –
 *   Beschnitt am festen Rahmen zulässig und im Prüfbericht ausgewiesen; sonst ist Beschnitt ein Fehler.
 *   schattenGebaeude [w, h, v]: Gebäudeschatten eines Grundrisses w × h, v px nach Südosten, exakt, ohne Beschnitt.
 *   Schattenpixel ohne Regel sind ein Fehler; leere Zellen eines Kachelsatzes müssen vollständig Alpha 0 haben.
 * - minFarben/maxFarben: Farbanzahl regulärer Porträts 16–24.
 */
const gruppe = (name, ref) => [1, 2, 3, 4].map((v) => ({
  id: `zh_tile_${name}_v${v}`, ref, pfad: `art/src/zahlenheim/boden/zh_tile_${name}_v${v}.png`, w: 16, h: 16, art: 'kachel', gruppe: name,
}));

/**
 * Dach-Kachelsatz (GRAFIK-04.1.6, GRAFIK-N01): Die zulässigen Nachbarschaften werden aus den freigegebenen
 * Dachkompositionen abgeleitet (dachBelegung in grafik-04-1/dach.mjs), nicht von Hand gelistet. Eine neue
 * Dachvariante wird hier als Komposition eingetragen; ihre Nachbarschaften folgen daraus.
 * DACH_AUSNAHMEN: eingefrorener Katalog der zwölf Kantenübergänge des freigegebenen Kachelsatzes, die in keiner
 * der beiden Zellen innen vorkommen – exakt nach Zellpaar (Lage im Kachelsatz), Achse, Pixelposition t entlang
 * der Kante und gerichtetem Farbpaar. Nur für die freigegebene Referenz gültig; nie automatisch erweitern.
 * Zulässig ist eine Ausnahme nur in Kompositionen, die sie in ihrer freigabe-Liste ausdrücklich nennen (keine Vererbung).
 */
// freigabe: ausdrücklich für diese Komposition freigegebene Kantenausnahmen (Teilmenge von DACH_AUSNAHMEN, GRAFIK-04.1.9)
const DACH_KOMPOSITIONEN = [{
  id: 'zh_dach_baeckerei_v1', w: 176, h: 144,
  freigabe: [{ a: [4, 1], b: [4, 1], achse: 'y', t: 3, paar: 'R1>R2' }, { a: [4, 1], b: [4, 1], achse: 'y', t: 11, paar: 'R1>R2' }],
}];
export const DACH_AUSNAHMEN = [
  { a: [4, 1], b: [4, 1], achse: 'y', t: 3, paar: 'R1>R2' },
  { a: [4, 1], b: [4, 1], achse: 'y', t: 11, paar: 'R1>R2' },
  { a: [0, 3], b: [1, 1], achse: 'y', t: 14, paar: 'R3>R4' },
  { a: [0, 3], b: [1, 2], achse: 'y', t: 14, paar: 'R3>R4' },
  { a: [0, 3], b: [0, 3], achse: 'y', t: 14, paar: 'R3>R4' },
  { a: [0, 4], b: [3, 1], achse: 'y', t: 14, paar: 'R2>R3' },
  { a: [0, 4], b: [3, 2], achse: 'y', t: 14, paar: 'R2>R3' },
  { a: [0, 4], b: [0, 4], achse: 'y', t: 14, paar: 'R2>R3' },
  { a: [1, 1], b: [2, 3], achse: 'y', t: 13, paar: 'R5>R3' },
  { a: [2, 3], b: [2, 3], achse: 'y', t: 13, paar: 'R5>R3' },
  { a: [3, 1], b: [2, 4], achse: 'y', t: 13, paar: 'R4>R2' },
  { a: [2, 4], b: [2, 4], achse: 'y', t: 13, paar: 'R4>R2' },
];

export const MANIFEST = [
  ...gruppe('asphalt', 'R-02'),
  ...gruppe('kleinpflaster', 'R-02'),
  { id: 'zh_tile_gehweg_v1', ref: 'R-03', pfad: 'art/src/zahlenheim/boden/zh_tile_gehweg_v1.png', w: 16, h: 16, art: 'kachel', naht: 'xy' },
  { id: 'zh_tile_bordstein-s_v1', ref: 'R-03', pfad: 'art/src/zahlenheim/boden/zh_tile_bordstein-s_v1.png', w: 16, h: 16, art: 'kachel', naht: 'x' },
  ...gruppe('marktpflaster', 'R-04'),
  { id: 'zh_tileset_dach-ziegel-first-v_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_tileset_dach-ziegel-first-v_v1.png', w: 80, h: 80, art: 'kachelsatz', kachelsatz: { t: 16, leer: [[3, 3], [4, 3], [3, 4], [4, 4]], kompositionen: DACH_KOMPOSITIONEN, ausnahmen: DACH_AUSNAHMEN } },
  { id: 'zh_deko_schornstein_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_deko_schornstein_v1.png', w: 8, h: 8, art: 'deckend', rand: ['N0'] },
  { id: 'zh_dach_baeckerei_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_dach_baeckerei_v1.png', w: 176, h: 144, art: 'deckend', rand: ['R1'] },
  { id: 'zh_schatten_baeckerei_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_schatten_baeckerei_v1.png', w: 180, h: 148, art: 'schatten', schattenGebaeude: [176, 144, 4] },
  { id: 'shared_veh_kleinwagen-blau_r00', ref: 'R-05', pfad: 'art/src/shared/fahrzeug/shared_veh_kleinwagen-blau_r00.png', w: 52, h: 52, art: 'sprite', rand: ['N0', 'N1'], anker: [26, 26], rahmen: [4, 15, 47, 36], ankerMitte: 'xy', schattenVersatz: [2, 2] },
  { id: 'shared_fig_spieler_idle-s-0', ref: 'R-06', pfad: 'art/src/shared/figur/shared_fig_spieler_idle-s-0.png', w: 16, h: 24, art: 'sprite', rand: ['N0'], anker: [8, 12], rahmen: [0, 7, 15, 19], ankerMitte: 'x', schattenVersatz: [2, 2], schattenBeschnitt: true },
  { id: 'zh_por_herr-winkel_v1', ref: 'R-08', pfad: 'art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png', w: 128, h: 128, art: 'deckend', minFarben: 16, maxFarben: 24, erzeuger: 'grafik-04-1-r08' },
  { id: 'zh_lk_herr-winkel_idle-s-0', ref: 'R-07', pfad: 'art/src/zahlenheim/lehrkraft/zh_lk_herr-winkel_idle-s-0.png', w: 16, h: 24, art: 'sprite', rand: ['N0'], anker: [8, 12], rahmen: [0, 7, 15, 21], ankerMitte: 'x', schattenVersatz: [2, 2], schattenBeschnitt: true },
];
