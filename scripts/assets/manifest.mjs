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
 * - kachelsatz.nachbarn: Zellpaare [[i, j], [i, j], achse], die im Dach aneinanderstoßen; jeder Übergang über die
 *   gemeinsame Kante muss im Inneren der beiden Zellen vorkommen. kachelsatz.bekannt: gemessene Abweichungen des
 *   freigegebenen Assets (GR-35, eingefroren); jede Änderung der Anzahl ist ein Fehler.
 * - schattenVersatz [dx, dy]: Schlagschatten als um (dx, dy) versetzte Silhouette, exakt geprüft.
 *   schattenGebaeude [w, h, v]: Gebäudeschatten eines Grundrisses w × h, v px nach Südosten, exakt geprüft.
 *   Schattenpixel ohne Regel sind ein Fehler; leere Zellen eines Kachelsatzes müssen vollständig Alpha 0 haben.
 * - minFarben/maxFarben: Farbanzahl regulärer Porträts 16–24.
 */
const gruppe = (name, ref) => [1, 2, 3, 4].map((v) => ({
  id: `zh_tile_${name}_v${v}`, ref, pfad: `art/src/zahlenheim/boden/zh_tile_${name}_v${v}.png`, w: 16, h: 16, art: 'kachel', gruppe: name,
}));

/** Zellpaare des Satteldach-Kachelsatzes, die beim Zusammensetzen eines Dachs (dach.mjs) aneinanderstoßen. */
function dachNachbarn() {
  const p = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) p.push([[i, j], [i + 1, j], 'x']); // Traufe → Fläche → First → Fläche → Traufe
  for (let i = 0; i < 5; i++) p.push([[i, 0], [i, 1], 'y'], [[i, 1], [i, 1], 'y'], [[i, 1], [i, 2], 'y']); // Ortgang N → Mitte (gestapelt) → Ortgang S
  for (let v = 0; v < 3; v++) {
    for (const [zeile, flaeche] of [[3, 1], [4, 3]]) {
      const z = [v, zeile];
      p.push([[flaeche - 1, 1], z, 'x'], [z, [flaeche + 1, 1], 'x']); // Variante zwischen Traufe/First bzw. First/Traufe
      p.push([z, [flaeche, 1], 'y'], [[flaeche, 1], z, 'y'], [[flaeche, 0], z, 'y'], [z, [flaeche, 2], 'y'], [z, z, 'y']); // Variante über/unter Mitte, Ortgang
    }
  }
  return p;
}

export const MANIFEST = [
  ...gruppe('asphalt', 'R-02'),
  ...gruppe('kleinpflaster', 'R-02'),
  { id: 'zh_tile_gehweg_v1', ref: 'R-03', pfad: 'art/src/zahlenheim/boden/zh_tile_gehweg_v1.png', w: 16, h: 16, art: 'kachel', naht: 'xy' },
  { id: 'zh_tile_bordstein-s_v1', ref: 'R-03', pfad: 'art/src/zahlenheim/boden/zh_tile_bordstein-s_v1.png', w: 16, h: 16, art: 'kachel', naht: 'x' },
  ...gruppe('marktpflaster', 'R-04'),
  { id: 'zh_tileset_dach-ziegel-first-v_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_tileset_dach-ziegel-first-v_v1.png', w: 80, h: 80, art: 'kachelsatz', kachelsatz: { t: 16, leer: [[3, 3], [4, 3], [3, 4], [4, 4]], nachbarn: dachNachbarn(), bekannt: { '4,1>4,1:y': 2, '0,3>1,1:y': 1, '0,4>3,1:y': 1, '1,1>2,3:y': 1, '3,1>2,4:y': 1, '0,3>1,2:y': 1, '0,3>0,3:y': 1, '0,4>3,2:y': 1, '0,4>0,4:y': 1, '2,3>2,3:y': 1, '2,4>2,4:y': 1 } } },
  { id: 'zh_deko_schornstein_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_deko_schornstein_v1.png', w: 8, h: 8, art: 'deckend', rand: ['N0'] },
  { id: 'zh_dach_baeckerei_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_dach_baeckerei_v1.png', w: 176, h: 144, art: 'deckend', rand: ['R1'] },
  { id: 'zh_schatten_baeckerei_v1', ref: 'R-01', pfad: 'art/src/zahlenheim/dach/zh_schatten_baeckerei_v1.png', w: 180, h: 148, art: 'schatten', schattenGebaeude: [176, 144, 4] },
  { id: 'shared_veh_kleinwagen-blau_r00', ref: 'R-05', pfad: 'art/src/shared/fahrzeug/shared_veh_kleinwagen-blau_r00.png', w: 52, h: 52, art: 'sprite', rand: ['N0', 'N1'], anker: [26, 26], rahmen: [4, 15, 47, 36], ankerMitte: 'xy', schattenVersatz: [2, 2] },
  { id: 'shared_fig_spieler_idle-s-0', ref: 'R-06', pfad: 'art/src/shared/figur/shared_fig_spieler_idle-s-0.png', w: 16, h: 24, art: 'sprite', rand: ['N0'], anker: [8, 12], rahmen: [0, 7, 15, 19], ankerMitte: 'x', schattenVersatz: [2, 2] },
  { id: 'zh_por_herr-winkel_v1', ref: 'R-08', pfad: 'art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png', w: 128, h: 128, art: 'deckend', minFarben: 16, maxFarben: 24, erzeuger: 'grafik-04-1-r08' },
  { id: 'zh_lk_herr-winkel_idle-s-0', ref: 'R-07', pfad: 'art/src/zahlenheim/lehrkraft/zh_lk_herr-winkel_idle-s-0.png', w: 16, h: 24, art: 'sprite', rand: ['N0'], anker: [8, 12], rahmen: [0, 7, 15, 21], ankerMitte: 'x', schattenVersatz: [2, 2] },
];
