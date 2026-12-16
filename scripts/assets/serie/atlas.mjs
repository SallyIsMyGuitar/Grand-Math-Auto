/**
 * GRAFIK-05 – Texture-Atlas der Sprites des Vertikalschnitts (Phaser-JSON-Hash-Format, ohne Trimmen und Drehen).
 * Einfaches, deterministisches Regalverfahren in fester Eintragsreihenfolge; 1 px Abstand gegen Nachbarbluten.
 */
import { Img } from '../lib/image.mjs';
import { FAHRZEUG2_IDS } from './fahrzeuge2.mjs';

export const ATLAS_BREITE = 512;

/** Liste der Atlas-Einträge (ID-Reihenfolge = Packreihenfolge). */
export function atlasIds() {
  const ids = [];
  for (const r of ['n', 'o', 's', 'w']) {
    for (let i = 0; i < 4; i++) ids.push(`shared_fig_spieler_lauf-${r}-${i}`);
    for (let i = 0; i < 2; i++) ids.push(`shared_fig_spieler_idle-${r}-${i}`);
  }
  for (const r of ['no', 'so', 'sw', 'nw']) {
    for (let i = 0; i < 4; i++) ids.push(`shared_fig_spieler-v8_lauf-${r}-${i}`);
    for (let i = 0; i < 2; i++) ids.push(`shared_fig_spieler-v8_idle-${r}-${i}`);
  }
  for (const lk of ['herr-winkel', 'frau-bruchmann']) for (let i = 0; i < 4; i++) ids.push(`zh_lk_${lk}_idle-s-${i}`);
  for (const lack of ['blau', 'creme']) for (let k = 0; k < 32; k++) ids.push(`shared_veh_kleinwagen-${lack}_r${String(k).padStart(2, '0')}`);
  for (let i = 0; i < 3; i++) ids.push(`zh_deko_brunnen_b${i}`);
  // O-3: weitere Lehrkräfte am Ende (bestehende Lagen bleiben unverändert)
  for (const lk of ['herr-ziffer', 'herr-komma', 'frau-mass', 'frau-kubik', 'herr-unbekannt', 'frau-zufall']) for (let i = 0; i < 4; i++) ids.push(`zh_lk_${lk}_idle-s-${i}`);
  // F-1: weitere Fahrzeuge am Ende (bestehende Lagen bleiben unverändert)
  ids.push(...FAHRZEUG2_IDS);
  return ids;
}

export function atlas(bilder, bildname) {
  const ids = atlasIds();
  const frames = {};
  let x = 0, y = 0, zeile = 0;
  const lage = [];
  for (const id of ids) {
    const b = bilder[id];
    if (!b) throw new Error(`Atlas: kein Bild für ${id}`);
    if (x + b.w > ATLAS_BREITE) { x = 0; y += zeile + 1; zeile = 0; }
    lage.push([id, b, x, y]);
    frames[id] = { frame: { x, y, w: b.w, h: b.h }, rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: b.w, h: b.h }, sourceSize: { w: b.w, h: b.h } };
    x += b.w + 1;
    zeile = Math.max(zeile, b.h);
  }
  let hoehe = 1;
  while (hoehe < y + zeile) hoehe *= 2;
  const img = new Img(ATLAS_BREITE, hoehe);
  for (const [, b, ax, ay] of lage) img.blit(b, ax, ay);
  const json = { frames, meta: { app: 'Grand Math Auto – scripts/assets/serie/atlas.mjs', image: bildname, format: 'RGBA8888', size: { w: ATLAS_BREITE, h: hoehe }, scale: '1' } };
  return { img, json };
}
