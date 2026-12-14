/**
 * GRAFIK-04.1 / 04.1.1 – Referenzassets Zahlenheim erzeugen (R-01 bis R-07, R-09, R-10).
 *
 * Modul ohne eigenen Aufruf (GR-54): erzeugen.mjs ruft erzeugen(ausgabe) mit einem neu angelegten Ausgabeordner auf.
 * Voraussetzung: ImageMagick (convert, identify). Keine npm-Abhängigkeiten. Läuft deterministisch: Jeder Lauf
 * erzeugt bytegleiche Dateien. Schreibt nur neue Dateien (keine Überschreibung) unter der Ausgabewurzel:
 *   art/palette/                 Palettendateien (GPL, PNG 1 px je Farbe)
 *   art/src/<welt>/<kategorie>/  native Referenzassets (PNG, RGBA)
 *   docs/zahlenheim/grafik-04/referenz/  4×-Vorschauen und Referenzkomposition R-09
 * Danach prüft scripts/assets/pruefen.mjs alle Dateien und schreibt den Prüfbericht.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { nurAlsModul, REF_REL } from './lib/pfade.mjs';
import { Img, neueDatei } from './lib/image.mjs';
import { PALETTE } from './lib/palette.mjs';
import { MANIFEST } from './manifest.mjs';
import * as boden from './grafik-04-1/boden.mjs';
import * as dach from './grafik-04-1/dach.mjs';
import { kleinwagenR00 } from './grafik-04-1/fahrzeug.mjs';
import { spielerIdleSued, winkelIdleSued } from './grafik-04-1/figur.mjs';

nurAlsModul(import.meta.url);
const VORSCHAU = 4;

/** Schreibt R-01 bis R-07, R-09 und R-10 unter die Ausgabewurzel ROOT (neu angelegter Ausgabeordner). */
export function erzeugen(ROOT) {
  const REF = join(ROOT, REF_REL);
  // Palettendateien (R-10)
  mkdirSync(join(ROOT, 'art/palette'), { recursive: true });
  neueDatei(join(ROOT, 'art/palette/zahlenheim.gpl'), [
    'GIMP Palette',
    'Name: Zahlenheim v2',
    'Columns: 9',
    '# Grundpalette v2, 45 Farben, freigegeben 13.12.2026; Reserve X2-X4 ungenutzt',
    ...PALETTE.map(([id, hex]) => `${parseInt(hex.slice(0, 2), 16).toString().padStart(3)} ${parseInt(hex.slice(2, 4), 16).toString().padStart(3)} ${parseInt(hex.slice(4, 6), 16).toString().padStart(3)}\t${id} #${hex}`),
    '',
  ].join('\n'));
  const pal = new Img(PALETTE.length, 1);
  PALETTE.forEach(([id], i) => pal.set(i, 0, id));
  pal.write(join(ROOT, 'art/palette/zahlenheim.png'));

  // Assets erzeugen
  const { roof, shadow } = dach.baeckerei();
  const gruppe = (name, img) => Object.fromEntries(boden.teilen(img).map((t, i) => [`zh_tile_${name}_v${i + 1}`, t]));
  const bilder = {
    ...gruppe('asphalt', boden.asphalt()),
    ...gruppe('kleinpflaster', boden.kleinpflaster()),
    ...gruppe('marktpflaster', boden.marktpflaster()),
    'zh_tile_gehweg_v1': boden.gehweg(),
    'zh_tile_bordstein-s_v1': boden.bordsteinSued(),
    'zh_tileset_dach-ziegel-first-v_v1': dach.kachelsatz(),
    'zh_deko_schornstein_v1': dach.schornstein(),
    'zh_dach_baeckerei_v1': roof,
    'zh_schatten_baeckerei_v1': shadow,
    'shared_veh_kleinwagen-blau_r00': kleinwagenR00('blau'),
    'shared_fig_spieler_idle-s-0': spielerIdleSued(),
    'zh_lk_herr-winkel_idle-s-0': winkelIdleSued(),
  };
  // Nur die eigenen Einträge schreiben; R-08 (erzeuger 'grafik-04-1-r08') entsteht in grafik-04-1-r08.mjs.
  const EIGENE = MANIFEST.filter((m) => (m.erzeuger || 'grafik-04-1') === 'grafik-04-1');
  mkdirSync(join(REF, 'vorschau'), { recursive: true });
  for (const m of EIGENE) {
    const img = bilder[m.id];
    if (!img) throw new Error(`Kein Bild für ${m.id}`);
    img.write(join(ROOT, m.pfad));
    img.scale(VORSCHAU).write(join(REF, 'vorschau', `${m.id}_4x.png`));
  }

  /**
   * R-09 Referenzkomposition 384 × 256 (Probefläche nach Kartenlogik, keine Kartenänderung): Bäckereidach 176 × 144
   * mit Schatten, umlaufende Kleinpflastergasse, Marktplatzpflaster östlich, Gehweg mit Bordstein, Fahrbahn 64 px
   * (Asphalt, wie die befahrbaren Altstadtgassen), Kleinwagen in Fahrtrichtung Osten, Spielfigur und Herr Winkel.
   */
  const K = new Img(384, 256);
  // Kachelwahl wie im Spiel vorgesehen: Variante = 1 + (kx mod 2) + 2 · (ky mod 2), Kachelindex aus der Position.
  const fill = (name, x0, y0, w, h) => {
    for (let y = y0; y < y0 + h; y += 16) for (let x = x0; x < x0 + w; x += 16) {
      const id = bilder[`zh_tile_${name}_v1`] && bilder[`zh_tile_${name}_v2`] ? `zh_tile_${name}_v${1 + ((x / 16) % 2) + 2 * ((y / 16) % 2)}` : `zh_tile_${name}_v1`;
      K.blit(bilder[id], x, y);
    }
  };
  fill('marktpflaster', 192, 0, 192, 176);
  fill('kleinpflaster', 0, 0, 192, 176);
  fill('bordstein-s', 0, 176, 384, 16);
  fill('asphalt', 0, 192, 384, 64);
  K.blit(shadow, 16, 16);
  K.blit(roof, 16, 16);
  const anker = (img, ax, ay, wx, wy) => K.blit(img, wx - ax, wy - ay);
  anker(bilder['shared_veh_kleinwagen-blau_r00'], 26, 26, 292, 224);
  anker(bilder['shared_fig_spieler_idle-s-0'], 8, 12, 252, 128);
  anker(bilder['zh_lk_herr-winkel_idle-s-0'], 8, 12, 318, 72);
  K.write(join(REF, 'r09_referenzkomposition_1x.png'));
  K.scale(VORSCHAU).write(join(REF, 'r09_referenzkomposition_4x.png'));

  /** R-09 (zweites Bild): Assetbogen – alle Referenzassets einzeln auf neutralem Grund (N6), nativ nebeneinander. */
  const reihen = [
    ['zh_tile_asphalt_v1', 'zh_tile_asphalt_v2', 'zh_tile_asphalt_v3', 'zh_tile_asphalt_v4', 'zh_tile_kleinpflaster_v1', 'zh_tile_kleinpflaster_v2', 'zh_tile_kleinpflaster_v3', 'zh_tile_kleinpflaster_v4', 'zh_tile_gehweg_v1', 'zh_tile_bordstein-s_v1'],
    ['zh_tile_marktpflaster_v1', 'zh_tile_marktpflaster_v2', 'zh_tile_marktpflaster_v3', 'zh_tile_marktpflaster_v4', 'zh_deko_schornstein_v1', 'shared_fig_spieler_idle-s-0', 'zh_lk_herr-winkel_idle-s-0', 'shared_veh_kleinwagen-blau_r00'],
    ['zh_tileset_dach-ziegel-first-v_v1'],
  ];
  const lagen = [];
  let by = 8, bw = 0;
  for (const r of reihen) {
    let bx = 8, rh = 0;
    for (const id of r) { lagen.push([id, bx, by]); bx += bilder[id].w + 8; rh = Math.max(rh, bilder[id].h); }
    bw = Math.max(bw, bx); by += rh + 8;
  }
  const bogen = new Img(bw, by);
  bogen.rect(0, 0, bw, by, 'N6');
  for (const [id, x, y] of lagen) bogen.blit(bilder[id], x, y);
  bogen.write(join(REF, 'r09_assetbogen_1x.png'));
  bogen.scale(VORSCHAU).write(join(REF, 'r09_assetbogen_4x.png'));

  console.log(`GRAFIK-04.1: ${EIGENE.length} Assets, Palette (${PALETTE.length} Farben), R-09 geschrieben.`);
}
