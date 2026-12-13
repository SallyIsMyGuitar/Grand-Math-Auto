/**
 * GRAFIK-04.2 – Referenzkomposition des gesamten Ausschnitts x 2280–2800, y 1720–2080 (520 × 360 Weltpixel, nur
 * Bild, nicht im Spiel). Lage und Maße aller Elemente stammen aus dem RenderModel-Abgleich der Karte (`main` @
 * c4a714c, Inventar in docs/zahlenheim/grafik-04-2/README.md); die Karte selbst bleibt unverändert. Kacheln liegen
 * weltbündig: Variante = 1 + (kx mod 2) + 2 · (ky mod 2) mit kx = floor(x / 16), ky = floor(y / 16).
 */
import { readFileSync } from 'node:fs';
import { Img } from '../lib/image.mjs';

/**
 * Verbindliche Kartengeometrie (GRAFIK-04.2.1): Auszug des kompilierten RenderModels (Zäune, Stellplatzmarkierungen,
 * Poller), deckungsgleich gehalten durch tests/unit/assets-kartenmodell.test.ts. Keine doppelte Definition hier.
 */
export const KARTENMODELL = JSON.parse(readFileSync(new URL('./kartenmodell.json', import.meta.url), 'utf8'));

export const AUSSCHNITT = { x: 2280, y: 1720, w: 520, h: 360 };
const R = (x, y, w, h) => ({ x, y, w, h });

/** Inventar des Ausschnitts (Weltkoordinaten). */
export const INVENTAR = {
  asphalt: [R(2256, 1408, 64, 384), R(2288, 1760, 64, 64), R(2320, 1792, 64, 640)], // Westgasse, befahrbar (GR-29)
  kleinpflaster: [R(2704, 1536, 48, 240), R(2384, 1904, 176, 48), R(1904, 1824, 416, 240)], // Fußgängergassen, Kirchplatz
  marktpflaster: [R(2560, 1776, 320, 320)],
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
  lehrkraefte: [['zh_lk_frau-bruchmann_idle-s-0', 2590, 1832], ['zh_lk_herr-winkel_idle-s-0', 2720, 1872]],
  spieler: [2720, 2040],
  fahrzeuge: [['shared_veh_kleinwagen-blau_r08', 2340, 1860], ['shared_veh_kleinwagen-creme_r08', 2340, 1930]],
};

const schnitt = (a, c) => a.x < c.x + c.w && a.x + a.w > c.x && a.y < c.y + c.h && a.y + a.h > c.y;
const innen = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

/**
 * Pixel der Zaungrafik in Weltkoordinaten, exakt auf die Zaunflächen des RenderModels beschnitten: Ecken dort, wo sich
 * waagrechte und senkrechte Zäune überlappen, dazwischen h- bzw. v-Teile (Pfostenraster weltbündig ab Zaunbeginn).
 * Liefert [[wx, wy, Bild, bx, by], …]; kein Pixel liegt außerhalb einer Zaunfläche.
 */
export function zaunPixel(b, zaeune = KARTENMODELL.zaeune) {
  const h = zaeune.filter((r) => r.w > r.h), v = zaeune.filter((r) => r.w <= r.h);
  const ecken = [];
  for (const a of h) for (const c of v) if (schnitt(a, c)) {
    const x = Math.max(a.x, c.x), y = Math.max(a.y, c.y);
    ecken.push({ x, y, w: Math.min(a.x + a.w, c.x + c.w) - x, h: Math.min(a.y + a.h, c.y + c.h) - y });
  }
  const px = [];
  const lege = (img, r, ox, oy, sx, sy) => {
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      if (ecken.some((e) => innen(x, y, e))) continue;
      const bx = ((x - ox) % sx + sx) % sx, by = ((y - oy) % sy + sy) % sy;
      if (img.alpha(bx, by)) px.push([x, y, img, bx, by]);
    }
  };
  for (const r of h) lege(b['zh_deko_zaun-h_v1'], r, r.x, r.y, 16, 8);
  for (const r of v) lege(b['zh_deko_zaun-v_v1'], r, r.x, r.y, 8, 16);
  const e = b['zh_deko_zaun-ecke_v1'];
  for (const r of ecken) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
    if (e.alpha(x - r.x, y - r.y)) px.push([x, y, e, x - r.x, y - r.y]);
  }
  return px;
}

/** Außenumriss einer Stellplatzmarkierung (Strich mittig auf der Kante des RenderModel-Rechtecks). */
export const stellplatzUmriss = (m) => ({ x: m.x - m.strich / 2, y: m.y - m.strich / 2, w: m.w + m.strich, h: m.h + m.strich });

/**
 * Pixel der Stellplatzmarkierungen in Weltkoordinaten: Anfang, Mitte (wiederholt, zuletzt beschnitten) und Ende lückenlos
 * über die Außenhöhe des Umrisses. Liefert [[wx, wy, Bild, bx, by], …].
 */
export function stellplatzPixel(b, stellplaetze = KARTENMODELL.stellplaetze) {
  const a = b['zh_tile_parkbucht-anfang_v1'], m = b['zh_tile_parkbucht-mitte_v1'], e = b['zh_tile_parkbucht-ende_v1'];
  const px = [];
  for (const s of stellplaetze) {
    const u = stellplatzUmriss(s);
    if (u.w !== a.w) throw new Error(`Stellplatz ${u.x},${u.y}: Außenbreite ${u.w} passt nicht zur Markierung (${a.w} px)`);
    for (let y = 0; y < u.h; y++) {
      const [img, by] = y < a.h ? [a, y] : y >= u.h - e.h ? [e, y - (u.h - e.h)] : [m, (y - a.h) % m.h];
      for (let x = 0; x < u.w; x++) if (img.alpha(x, by)) px.push([u.x + x, u.y + y, img, x, by]);
    }
  }
  return px;
}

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
  const pixel = (liste) => {
    for (const [wx, wy, img, bx, by] of liste) {
      if (!innen(wx, wy, A)) continue;
      K.d.set(img.d.subarray((by * img.w + bx) * 4, (by * img.w + bx) * 4 + 4), ((wy - A.y) * A.w + (wx - A.x)) * 4);
    }
  };
  pixel(stellplatzPixel(b));
  for (const [id, x, y] of INVENTAR.gebaeude) setze(b[id.replace(/zh_(dach|geb)_/, 'zh_schatten_')], x, y);
  for (const [id, x, y] of INVENTAR.gebaeude) setze(b[id], x, y);
  for (let i = 0; i < INVENTAR.markise.n; i++) setze(b[INVENTAR.markise.id], INVENTAR.markise.x + i * 16, INVENTAR.markise.y);
  for (const [id, cx, cy] of INVENTAR.schilder) setze(b[id], cx - Math.floor(b[id].w / 2), cy - 6);
  pixel(zaunPixel(b));
  for (const [x, y] of INVENTAR.baenke) setze(b['zh_deko_bank-h_v1'], x, y);
  for (const [x, y, v] of INVENTAR.marktstaende) setze(b[v === 0 ? 'zh_deko_marktstand-rot_v1' : 'zh_deko_marktstand-gruen_v1'], x, y);
  setze(b.zh_deko_brunnen_b0, ...INVENTAR.brunnen);
  for (const [x, y] of INVENTAR.laternen) setze(b.zh_deko_laterne_v1, x, y);
  for (const { x, y } of KARTENMODELL.poller) setze(b.zh_deko_poller_v1, x, y);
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
