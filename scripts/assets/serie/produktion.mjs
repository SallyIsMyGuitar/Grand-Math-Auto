#!/usr/bin/env node
/**
 * GRAFIK-04.2 – Erzeugungsmodul der Serienproduktion (GR-54): erzeugen(ausgabe) schreibt in einen neu angelegten
 * Ausgabeordner, nur über neueDatei() (nie überschreibend). Kein eigenständiges Skript; verbindlicher Einstieg ist
 * node scripts/assets/serie/erzeugen.mjs [--ziel <neuer ordner>]. Schreibt unterhalb der Ausgabe
 *   art/serie/<welt>/<kategorie>/        native Assets laut serie/manifest.mjs (nicht freigegeben)
 *   docs/zahlenheim/grafik-04-2/         Kontaktbögen 1× und 4×, Animationsvorschauen (GIF), Richtungsbögen,
 *                                        Referenzkomposition des gesamten Ausschnitts x 2280–2800, y 1720–2080
 *   art/atlas/                           GRAFIK-05: Sprite-Atlas (PNG + Phaser-JSON), Weltschicht des Vertikalschnitts sowie
 *                                        alle übrigen Auslieferungsdateien (UI, Porträt, Schrift mit OFL-Text; C1)
 * Die freigegebenen Referenzassets (art/src/, R-01 bis R-08) werden gelesen, nicht verändert.
 */
import { join } from 'node:path';
import { nurAlsModul, ROOT } from '../lib/pfade.mjs';
import { Img, im, neueDatei } from '../lib/image.mjs';
import { MANIFEST } from './manifest.mjs';
import { MANIFEST as REFERENZ } from '../manifest.mjs';
import { bilder } from './bilder.mjs';
import { referenzkomposition, weltschicht, WELTREGION } from './komposition.mjs';
import { atlas } from './atlas.mjs';
import { readFileSync } from 'node:fs';
import { ANIMATIONEN, AUSLIEFERUNG_KOPIEN, AUSLIEFERUNG_UI, BOEGEN, KOMPOSITION } from './sollbestand.mjs';

export { AUSLIEFERUNG_KOPIEN, AUSLIEFERUNG_UI };

nurAlsModul(import.meta.url);

/** Erzeugt den vollständigen Serienbestand in den (neu angelegten) Ausgabeordner ZIEL. */
export function erzeugen(ZIEL) {
  const DOK = join(ZIEL, 'docs/zahlenheim/grafik-04-2');
  const b = bilder();
  // Freigegebene Referenzassets (nur gelesen) für Bögen und Komposition
  const ref = Object.fromEntries(REFERENZ.map((m) => [m.id, Img.read(join(ROOT, m.pfad))]));
  const alle = { ...ref, ...b };

  for (const m of MANIFEST) {
    const img = b[m.id];
    if (!img) throw new Error(`Kein Bild für ${m.id}`);
    img.write(join(ZIEL, m.pfad));
  }

  /** Bogen: Reihen von IDs auf neutralem Grund (S3), Abstand 6 px, nativ und 4×. */
  function bogen(name, reihen, grund = 'S3') {
    if (!BOEGEN.includes(name)) throw new Error(`Bogen ${name} nicht im Sollbestand (serie/sollbestand.mjs)`);
    const lagen = [];
    let by = 6, bw = 0;
    for (const r of reihen) {
      let bx = 6, rh = 0;
      for (const id of r) {
        const img = alle[id];
        if (!img) throw new Error(`Bogen ${name}: unbekannte ID ${id}`);
        lagen.push([img, bx, by]); bx += img.w + 6; rh = Math.max(rh, img.h);
      }
      bw = Math.max(bw, bx); by += rh + 6;
    }
    const k = new Img(bw, by);
    k.rect(0, 0, bw, by, grund);
    for (const [img, x, y] of lagen) k.blit(img, x, y);
    k.write(join(DOK, `${name}_1x.png`));
    k.scale(4).write(join(DOK, `${name}_4x.png`));
  }
  const ids = (re) => [...Object.keys(alle)].filter((id) => re.test(id)).sort();
  const r2 = (k) => String(k).padStart(2, '0');

  bogen('kontaktbogen_boden', [
    ['zh_tile_asphalt_v1', 'zh_tile_asphalt_v2', 'zh_tile_asphalt_v3', 'zh_tile_asphalt_v4', 'zh_tile_marktpflaster_v1', 'zh_tile_marktpflaster_v2', 'zh_tile_marktpflaster_v3', 'zh_tile_marktpflaster_v4', 'zh_tile_kleinpflaster_v1', 'zh_tile_kleinpflaster_v2', 'zh_tile_kleinpflaster_v3', 'zh_tile_kleinpflaster_v4'],
    ['zh_tile_gehweg_v1', 'zh_tile_gehweg_v2', 'zh_tile_gehweg_v3', 'zh_tile_gehweg_v4', 'zh_tile_rasen_v1', 'zh_tile_rasen_v2', 'zh_tile_rasen_v3', 'zh_tile_rasen_v4', 'zh_deko_poller_v1'],
    ['zh_tile_bordstein-n_v1', 'zh_tile_bordstein-o_v1', 'zh_tile_bordstein-s_v1', 'zh_tile_bordstein-w_v1', 'zh_tile_bordstein-no_v1', 'zh_tile_bordstein-so_v1', 'zh_tile_bordstein-sw_v1', 'zh_tile_bordstein-nw_v1', 'zh_tile_bordstein-no-i_v1', 'zh_tile_bordstein-so-i_v1', 'zh_tile_bordstein-sw-i_v1', 'zh_tile_bordstein-nw-i_v1'],
    ['zh_tile_parkbucht-anfang_v1', 'zh_tile_parkbucht-mitte_v1', 'zh_tile_parkbucht-ende_v1'],
  ]);
  bogen('kontaktbogen_dach', [
    ['zh_tileset_dach-ziegel-first-v_v1', 'zh_tileset_dach-ziegel-first-h_v1', 'zh_tileset_dach-ziegel-hell-first-v_v1', 'zh_tileset_dach-ziegel-dunkel-first-v_v1'],
    ['zh_deko_schornstein_v1', 'zh_deko_schornstein_v2', 'zh_deko_gaube-n_v1', 'zh_deko_gaube-o_v1', 'zh_deko_gaube-s_v1', 'zh_deko_gaube-w_v1', 'zh_deko_brandmauer-v_v1', 'zh_deko_brandmauer-h_v1', 'zh_deko_markise-rot_v1', 'zh_deko_markise-rosa_v1'],
    ['zh_deko_schild-baeckerei_v1', 'zh_deko_schild-eisdiele_v1', 'zh_deko_schild-rathaus_v1'],
  ]);
  bogen('kontaktbogen_gebaeude', [
    ['zh_dach_baeckerei_v1', 'zh_dach_eisdiele_v1', 'zh_dach_pfarrhaus_v1'],
    ['zh_dach_buergerhaeuser_v1', 'zh_geb_rathaus-west_v1', 'zh_geb_rathaus-ost_v1'],
  ]);
  bogen('kontaktbogen_ausstattung', [
    ['zh_deko_marktstand-rot_v1', 'zh_deko_marktstand-gruen_v1', 'zh_deko_brunnen_b0', 'zh_deko_brunnen_b1', 'zh_deko_brunnen_b2'],
    ['zh_deko_laterne_v1', 'zh_deko_bank-h_v1', 'zh_deko_bank-v_v1', 'zh_deko_zaun-h_v1', 'zh_deko_zaun-v_v1', 'zh_deko_zaun-ecke_v1'],
  ]);
  const fig = (pre, r) => [0, 1, 2, 3].map((n) => `${pre}_lauf-${r}-${n}`).concat([0, 1].map((n) => `${pre}_idle-${r}-${n}`));
  bogen('kontaktbogen_figuren_4richtungen', ['n', 'o', 's', 'w'].map((r) => fig('shared_fig_spieler', r)).concat([
    ['zh_lk_herr-winkel_idle-s-0', 'zh_lk_herr-winkel_idle-s-1', 'zh_lk_herr-winkel_idle-s-2', 'zh_lk_herr-winkel_idle-s-3'],
    ['zh_lk_frau-bruchmann_idle-s-0', 'zh_lk_frau-bruchmann_idle-s-1', 'zh_lk_frau-bruchmann_idle-s-2', 'zh_lk_frau-bruchmann_idle-s-3'],
    ...['herr-ziffer', 'herr-komma', 'frau-mass', 'frau-kubik', 'herr-unbekannt', 'frau-zufall'].map((lk) => [0, 1, 2, 3].map((n) => `zh_lk_${lk}_idle-s-${n}`)),
  ]));
  bogen('vergleich_t-l48_8richtungen', ['n', 'no', 'o', 'so', 's', 'sw', 'w', 'nw'].map((r) => fig(r.length === 2 ? 'shared_fig_spieler-v8' : 'shared_fig_spieler', r)));
  bogen('richtungen_t-v32_kleinwagen', ['blau', 'creme'].flatMap((l) => [0, 1, 2, 3].map((z) => Array.from({ length: 8 }, (_, k) => `shared_veh_kleinwagen-${l}_r${r2(z * 8 + k)}`))), 'N4');
  bogen('kontaktbogen_ui', [
    ['shared_ui_panel_v1', 'shared_ui_taste_normal', 'shared_ui_taste_gedrueckt', 'shared_ui_taste_gesperrt', 'shared_ui_gespraechshinweis_v1'],
    ['shared_ui_joystick-basis_v1', 'shared_ui_joystick-knopf_v1'],
  ]);

  /**
   * Animationsvorschau als GIF (4×, Hintergrund Pflaster S4), Bildrate laut Assetliste. Die Einzelbilder gehen als
   * PNG → MIFF-Strom über stdin an ImageMagick (keine temporären Dateien, nichts zu löschen; GR-54), das GIF kommt
   * über stdout und wird mit neueDatei() angelegt.
   */
  function gif(name, folge, rate) {
    if (!ANIMATIONEN.includes(name)) throw new Error(`Animation ${name} nicht im Sollbestand (serie/sollbestand.mjs)`);
    const w = Math.max(...folge.map((id) => alle[id].w)), h = Math.max(...folge.map((id) => alle[id].h));
    const strom = Buffer.concat(folge.map((id) => {
      const f = new Img(w + 4, h + 4);
      f.rect(0, 0, f.w, f.h, 'S4');
      f.blit(alle[id], 2, 2);
      return im('convert', ['png:-', 'MIFF:-'], { input: f.scale(4).png(), maxBuffer: 1 << 28 });
    }));
    neueDatei(join(DOK, 'animation', `${name}.gif`), im('convert', ['-delay', String(Math.round(100 / rate)), '-loop', '0', 'miff:-', '-strip', 'GIF:-'], { input: strom, maxBuffer: 1 << 28 }));
  }
  for (const r of ['n', 'o', 's', 'w']) gif(`spieler_lauf-${r}`, [0, 1, 2, 3].map((n) => `shared_fig_spieler_lauf-${r}-${n}`), 8);
  gif('spieler_idle-s', ['shared_fig_spieler_idle-s-0', 'shared_fig_spieler_idle-s-1'], 2);
  gif('herr-winkel_idle', [0, 1, 2, 3].map((n) => `zh_lk_herr-winkel_idle-s-${n}`), 4);
  gif('frau-bruchmann_idle', [0, 1, 2, 3].map((n) => `zh_lk_frau-bruchmann_idle-s-${n}`), 4);
  gif('brunnen', [0, 1, 2].map((n) => `zh_deko_brunnen_b${n}`), 4);
  gif('kleinwagen-blau_32richtungen', Array.from({ length: 32 }, (_, k) => `shared_veh_kleinwagen-blau_r${r2(k)}`), 8);

  const k = referenzkomposition(alle);
  for (const f of KOMPOSITION) (f === 1 ? k : k.scale(f)).write(join(DOK, `referenzkomposition_ausschnitt_${f}x.png`));
  // GRAFIK-05: Spielauslieferung (Vite-Import aus art/atlas/, kein public/); alle Dateien nur über neueDatei() (GR-57)
  const ATL = join(ZIEL, 'art/atlas');
  const sprites = atlas(alle, 'zh_vertikalschnitt_sprites.png');
  sprites.img.write(join(ATL, 'zh_vertikalschnitt_sprites.png'));
  neueDatei(join(ATL, 'zh_vertikalschnitt_sprites.json'), `${JSON.stringify(sprites.json, null, 1)}\n`);
  const welt = weltschicht(alle);
  welt.write(join(ATL, 'zh_vertikalschnitt_welt.png'));
  neueDatei(join(ATL, 'zh_vertikalschnitt_welt.json'), `${JSON.stringify({ bild: 'zh_vertikalschnitt_welt.png', region: WELTREGION })}\n`);
  welt.scale(2).write(join(DOK, 'weltschicht_vertikalschnitt_2x.png'));
  // C1 (GRAFIK-05.1): Alle Dateien, die das Spiel ausliefert, liegen in art/atlas/ – auch UI-Grafiken, das freigegebene Porträt
  // (R-08, unverändert übernommen), die Pixelschrift und ihr vollständiger OFL-Lizenztext. Der Anwendungscode importiert nur hier.
  for (const id of AUSLIEFERUNG_UI) alle[id].write(join(ATL, `${id}.png`));
  for (const [quelle, ziel] of AUSLIEFERUNG_KOPIEN) neueDatei(join(ATL, ziel), readFileSync(join(ROOT, quelle)));
  console.log(`GRAFIK-04.2: ${MANIFEST.length} Assets, Kontaktbögen, Animationen und Referenzkomposition geschrieben.`);
}
