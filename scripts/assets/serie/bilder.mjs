/**
 * GRAFIK-04.2: alle Bilder der Serienproduktion im Speicher (ID → Img). Einzige Quelle für produktion.mjs
 * (schreibt Dateien) und rahmen-einfrieren.mjs (misst Begrenzungsrahmen).
 */
import * as boden from './boden.mjs';
import * as dach from './dach.mjs';
import { rathausFluegel } from './rathaus.mjs';
import * as A from './ausstattung.mjs';
import * as F from './figuren.mjs';
import { kleinwagen } from './fahrzeug.mjs';
import { fahrzeug, FAHRZEUGARTEN } from './fahrzeuge2.mjs';
import * as U from './ui.mjs';

export function bilder() {
  const b = {};
  for (const v of ['v2', 'v3', 'v4']) b[`zh_tile_gehweg_${v}`] = boden.gehwegVariante(v);
  for (const t of boden.BORDSTEIN_TYPEN.filter((t) => t !== 's')) b[`zh_tile_bordstein-${t}_v1`] = boden.bordstein(t);
  for (const t of ['anfang', 'mitte', 'ende']) b[`zh_tile_parkbucht-${t}_v1`] = boden.parkbucht(t);
  b.zh_deko_poller_v1 = boden.poller();
  boden.teilen(boden.rasen()).forEach((t, i) => { b[`zh_tile_rasen_v${i + 1}`] = t; });

  b['zh_tileset_dach-ziegel-first-h_v1'] = dach.kachelsatzVariante('h', 'standard');
  b['zh_tileset_dach-ziegel-hell-first-v_v1'] = dach.kachelsatzVariante('v', 'hell');
  b['zh_tileset_dach-ziegel-dunkel-first-v_v1'] = dach.kachelsatzVariante('v', 'dunkel');
  for (const [id, def] of Object.entries(dach.DAECHER)) {
    const { roof, shadow } = dach.dachMitAufbauten(def);
    b[id] = roof;
    b[id.replace('zh_dach_', 'zh_schatten_')] = shadow;
  }
  b.zh_deko_schornstein_v2 = dach.schornsteinV2();
  for (const s of ['n', 'o', 's', 'w']) b[`zh_deko_gaube-${s}_v1`] = dach.gaube(s);
  for (const r of ['v', 'h']) b[`zh_deko_brandmauer-${r}_v1`] = dach.brandmauer(r);
  b['zh_deko_markise-rot_v1'] = dach.markise('A2');
  b['zh_deko_markise-rosa_v1'] = dach.markise('A7');
  b['zh_deko_schild-baeckerei_v1'] = U.schild('Bäckerei');
  b['zh_deko_schild-eisdiele_v1'] = U.schild('Eisdiele');
  b['zh_deko_schild-rathaus_v1'] = U.schild('Rathaus', 'E4');

  for (const [k, w] of [['west', 144], ['ost', 128]]) {
    const { roof, shadow } = rathausFluegel(w);
    b[`zh_geb_rathaus-${k}_v1`] = roof;
    b[`zh_schatten_rathaus-${k}_v1`] = shadow;
  }

  b['zh_deko_marktstand-rot_v1'] = A.marktstand(0);
  b['zh_deko_marktstand-gruen_v1'] = A.marktstand(1);
  for (const n of [0, 1, 2]) b[`zh_deko_brunnen_b${n}`] = A.brunnen(n);
  b.zh_deko_laterne_v1 = A.laterne();
  b['zh_deko_bank-h_v1'] = A.bank('h');
  b['zh_deko_bank-v_v1'] = A.bank('v');
  for (const t of ['h', 'v', 'ecke']) b[`zh_deko_zaun-${t}_v1`] = A.zaun(t);

  for (const r of F.RICHTUNGEN_8) {
    const pre = r.length === 2 ? 'shared_fig_spieler-v8' : 'shared_fig_spieler';
    for (const n of [0, 1, 2, 3]) b[`${pre}_lauf-${r}-${n}`] = F.spieler(r, 'lauf', n);
    for (const n of [0, 1]) if (!(r === 's' && n === 0)) b[`${pre}_idle-${r}-${n}`] = F.spieler(r, 'idle', n);
  }
  for (const n of [1, 2, 3]) b[`zh_lk_herr-winkel_idle-s-${n}`] = F.winkel(n);
  for (const n of [0, 1, 2, 3]) b[`zh_lk_frau-bruchmann_idle-s-${n}`] = F.bruchmann(n);
  for (const id of F.WEITERE_IDS) for (const n of [0, 1, 2, 3]) b[`zh_lk_${id}_idle-s-${n}`] = F.weitereLehrkraft(id, n);

  for (const lack of ['blau', 'creme']) for (let k = 0; k < 32; k++) {
    if (lack === 'blau' && k === 0) continue;
    b[`shared_veh_kleinwagen-${lack}_r${String(k).padStart(2, '0')}`] = kleinwagen(k, lack);
  }
  // F-1: weitere Fahrzeuge, je 32 Richtungen
  for (const art of Object.keys(FAHRZEUGARTEN)) for (let k = 0; k < 32; k++) b[`shared_veh_${art}_r${String(k).padStart(2, '0')}`] = fahrzeug(art, k);

  b.shared_ui_panel_v1 = U.panel();
  for (const z of ['normal', 'gedrueckt', 'gesperrt']) b[`shared_ui_taste_${z}`] = U.taste(z);
  b['shared_ui_joystick-basis_v1'] = U.joystickBasis();
  b['shared_ui_joystick-knopf_v1'] = U.joystickKnopf();
  b.shared_ui_gespraechshinweis_v1 = U.gespraechshinweis();
  return b;
}
