/**
 * GRAFIK-04.2 – Referenzkomposition des gesamten Ausschnitts x 2280–2800, y 1720–2080 (520 × 360 Weltpixel, nur
 * Bild, nicht im Spiel). Lage und Maße aller Elemente stammen aus dem RenderModel-Abgleich der Karte (`main` @
 * c4a714c, Inventar in docs/zahlenheim/grafik-04-2/README.md); die Karte selbst bleibt unverändert. Kacheln liegen
 * weltbündig: Variante = 1 + (kx mod 2) + 2 · (ky mod 2) mit kx = floor(x / 16), ky = floor(y / 16).
 */
import { Img } from '../lib/image.mjs';

export const AUSSCHNITT = { x: 2280, y: 1720, w: 520, h: 360 };
const R = (x, y, w, h) => ({ x, y, w, h });

/** Inventar des Ausschnitts (Weltkoordinaten). */
export const INVENTAR = {
  asphalt: [R(2256, 1408, 64, 384), R(2288, 1760, 64, 64), R(2320, 1792, 64, 640)], // Westgasse, befahrbar (GR-29)
  kleinpflaster: [R(2704, 1536, 48, 240), R(2384, 1904, 176, 48), R(1904, 1824, 416, 240)], // Fußgängergassen, Kirchplatz
  marktpflaster: [R(2560, 1776, 320, 320)],
  parkbuchten: [[2338, 1834], [2338, 1904]],
  gebaeude: [
    ['zh_dach_buergerhaeuser_v1', 2320, 1536], ['zh_dach_baeckerei_v1', 2384, 1760], ['zh_dach_eisdiele_v1', 2384, 1952],
    ['zh_dach_pfarrhaus_v1', 2192, 2064], ['zh_geb_rathaus-west_v1', 2560, 1536], ['zh_geb_rathaus-ost_v1', 2752, 1536],
  ],
  markise: { id: 'zh_deko_markise-rot_v1', x: 2424, y: 1904, n: 6 },
  schilder: [['zh_deko_schild-baeckerei_v1', 2472, 1832], ['zh_deko_schild-eisdiele_v1', 2472, 2032]],
  marktstaende: [[2620, 1802, 0], [2698, 1802, 1], [2776, 1802, 0], [2578, 2038, 1], [2628, 2038, 0], [2768, 2038, 1]],
  brunnen: [2694, 1910],
  laternen: [[2576, 1792], [2576, 2068]],
  baenke: [[2262, 1850]],
  zaun: { v: [[2312, 1832, 88], [2312, 1968, 96]], h: [[1904, 1824, 408]], ecke: [[2312, 1824]] },
  poller: [[2380, 1904], [2380, 1944], [2316, 1920], [2316, 1960]],
  lehrkraefte: [['zh_lk_frau-bruchmann_idle-s-0', 2590, 1832], ['zh_lk_herr-winkel_idle-s-0', 2720, 1872]],
  spieler: [2720, 2040],
  fahrzeuge: [['shared_veh_kleinwagen-blau_r08', 2340, 1860], ['shared_veh_kleinwagen-creme_r08', 2340, 1930]],
};

export function referenzkomposition(b) {
  const A = AUSSCHNITT, K = new Img(A.w, A.h);
  const fuellen = (name, r) => {
    for (let wy = Math.max(r.y, A.y); wy < Math.min(r.y + r.h, A.y + A.h); wy++) {
      for (let wx = Math.max(r.x, A.x); wx < Math.min(r.x + r.w, A.x + A.w); wx++) {
        const kx = Math.floor(wx / 16), ky = Math.floor(wy / 16);
        const t = b[`zh_tile_${name}_v${1 + (kx % 2) + 2 * (ky % 2)}`];
        const i = ((wy % 16) * 16 + (wx % 16)) * 4;
        K.d.set(t.d.subarray(i, i + 4), ((wy - A.y) * A.w + (wx - A.x)) * 4);
      }
    }
  };
  const setze = (img, wx, wy) => K.blit(img, wx - A.x, wy - A.y);
  fuellen('rasen', A);
  INVENTAR.asphalt.forEach((r) => fuellen('asphalt', r));
  INVENTAR.kleinpflaster.forEach((r) => fuellen('kleinpflaster', r));
  INVENTAR.marktpflaster.forEach((r) => fuellen('marktpflaster', r));
  for (const [x, y] of INVENTAR.parkbuchten) {
    setze(b['zh_tile_parkbucht-anfang_v1'], x, y); setze(b['zh_tile_parkbucht-mitte_v1'], x, y + 16); setze(b['zh_tile_parkbucht-ende_v1'], x, y + 36);
  }
  for (const [id, x, y] of INVENTAR.gebaeude) setze(b[id.replace(/zh_(dach|geb)_/, 'zh_schatten_')], x, y);
  for (const [id, x, y] of INVENTAR.gebaeude) setze(b[id], x, y);
  for (let i = 0; i < INVENTAR.markise.n; i++) setze(b[INVENTAR.markise.id], INVENTAR.markise.x + i * 16, INVENTAR.markise.y);
  for (const [id, cx, cy] of INVENTAR.schilder) setze(b[id], cx - Math.floor(b[id].w / 2), cy - 6);
  for (const [x, y, len] of INVENTAR.zaun.h) for (let i = 0; i < len; i += 16) setze(b['zh_deko_zaun-h_v1'], x + i, y);
  for (const [x, y, len] of INVENTAR.zaun.v) for (let i = 0; i < len; i += 16) setze(b['zh_deko_zaun-v_v1'], x, y + i);
  for (const [x, y] of INVENTAR.zaun.ecke) setze(b['zh_deko_zaun-ecke_v1'], x, y);
  for (const [x, y] of INVENTAR.baenke) setze(b['zh_deko_bank-h_v1'], x, y);
  for (const [x, y, v] of INVENTAR.marktstaende) setze(b[v === 0 ? 'zh_deko_marktstand-rot_v1' : 'zh_deko_marktstand-gruen_v1'], x, y);
  setze(b.zh_deko_brunnen_b0, ...INVENTAR.brunnen);
  for (const [x, y] of INVENTAR.laternen) setze(b.zh_deko_laterne_v1, x, y);
  for (const [x, y] of INVENTAR.poller) setze(b.zh_deko_poller_v1, x, y);
  for (const [id, x, y] of INVENTAR.fahrzeuge) setze(b[id], x - 26, y - 26);
  for (const [id, x, y] of INVENTAR.lehrkraefte) setze(b[id], x - 8, y - 12);
  setze(b['shared_fig_spieler_idle-s-0'], INVENTAR.spieler[0] - 8, INVENTAR.spieler[1] - 12);
  return K;
}

/**
 * GRAFIK-05 – Weltschicht des Vertikalschnitts (statisch, in die Chunk-Texturen eingebacken). Umfasst die Region aller
 * Gebäude des Ausschnitts vollständig. Transparent, wo das Inventar nichts vorgibt (dort bleibt die bisherige Darstellung
 * sichtbar); Rasen nur innerhalb des Ausschnitts. Ohne bewegte oder animierte Objekte (Brunnen, Fahrzeuge, Figuren:
 * Sprites im Spiel). Ergänzungen außerhalb des Ausschnitts aus dem RenderModel-Abgleich: Eisdielen-Markise (y 2112),
 * Laternen x 2842, Poller y 1532, Rathausschilder an den Positionen der Gebäudebeschriftungen.
 */
export const WELTREGION = { x: 2176, y: 1520, w: 720, h: 736 };
const ERGAENZUNG = {
  markise: { id: 'zh_deko_markise-rosa_v1', x: 2424, y: 2112, n: 6 },
  laternen: [[2852, 1792], [2852, 2068]],
  poller: [[2704, 1532], [2744, 1532]],
  schilder: [['zh_deko_schild-rathaus_v1', 2632, 1656], ['zh_deko_schild-rathaus_v1', 2816, 1656]],
};

export function weltschicht(b) {
  const G = WELTREGION, A = AUSSCHNITT, K = new Img(G.w, G.h);
  const fuellen = (name, r, grenze = G) => {
    const x0 = Math.max(r.x, grenze.x, G.x), x1 = Math.min(r.x + r.w, grenze.x + grenze.w, G.x + G.w);
    const y0 = Math.max(r.y, grenze.y, G.y), y1 = Math.min(r.y + r.h, grenze.y + grenze.h, G.y + G.h);
    for (let wy = y0; wy < y1; wy++) {
      for (let wx = x0; wx < x1; wx++) {
        const kx = Math.floor(wx / 16), ky = Math.floor(wy / 16);
        const t = b[`zh_tile_${name}_v${1 + (kx % 2) + 2 * (ky % 2)}`];
        const i = ((wy % 16) * 16 + (wx % 16)) * 4;
        K.d.set(t.d.subarray(i, i + 4), ((wy - G.y) * G.w + (wx - G.x)) * 4);
      }
    }
  };
  const setze = (img, wx, wy) => K.blit(img, wx - G.x, wy - G.y);
  fuellen('rasen', A, A);
  INVENTAR.asphalt.forEach((r) => fuellen('asphalt', r));
  INVENTAR.kleinpflaster.forEach((r) => fuellen('kleinpflaster', r));
  INVENTAR.marktpflaster.forEach((r) => fuellen('marktpflaster', r));
  for (const [x, y] of INVENTAR.parkbuchten) {
    setze(b['zh_tile_parkbucht-anfang_v1'], x, y); setze(b['zh_tile_parkbucht-mitte_v1'], x, y + 16); setze(b['zh_tile_parkbucht-ende_v1'], x, y + 36);
  }
  for (const [id, x, y] of INVENTAR.gebaeude) setze(b[id.replace(/zh_(dach|geb)_/, 'zh_schatten_')], x, y);
  for (const [id, x, y] of INVENTAR.gebaeude) setze(b[id], x, y);
  for (const m of [INVENTAR.markise, ERGAENZUNG.markise]) for (let i = 0; i < m.n; i++) setze(b[m.id], m.x + i * 16, m.y);
  for (const [id, cx, cy] of [...INVENTAR.schilder, ...ERGAENZUNG.schilder]) setze(b[id], cx - Math.floor(b[id].w / 2), cy - 6);
  for (const [x, y, len] of INVENTAR.zaun.h) for (let i = 0; i < len; i += 16) if (x + i >= G.x) setze(b['zh_deko_zaun-h_v1'], x + i, y);
  for (const [x, y, len] of INVENTAR.zaun.v) for (let i = 0; i < len; i += 16) setze(b['zh_deko_zaun-v_v1'], x, y + i);
  for (const [x, y] of INVENTAR.zaun.ecke) setze(b['zh_deko_zaun-ecke_v1'], x, y);
  for (const [x, y] of INVENTAR.baenke) setze(b['zh_deko_bank-h_v1'], x, y);
  for (const [x, y, v] of INVENTAR.marktstaende) setze(b[v === 0 ? 'zh_deko_marktstand-rot_v1' : 'zh_deko_marktstand-gruen_v1'], x, y);
  for (const [x, y] of [...INVENTAR.laternen, ...ERGAENZUNG.laternen]) setze(b.zh_deko_laterne_v1, x, y);
  for (const [x, y] of [...INVENTAR.poller, ...ERGAENZUNG.poller]) setze(b.zh_deko_poller_v1, x, y);
  return K;
}
