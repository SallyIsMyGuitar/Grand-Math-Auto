/**
 * Manifest der Serienproduktion GRAFIK-04.2 (Assetliste docs/grafik/ASSET_PRODUCTION.md 5.2). Status aller Einträge:
 * **nicht freigegeben** (gestalterische Freigabe durch den Game Director ausstehend). Eigener Bestand art/serie/,
 * getrennt von den 22 freigegebenen Referenzassets unter art/src/ (diese bleiben unverändert und werden hier nur
 * referenziert). Prüfung: node scripts/assets/pruefen.mjs --manifest serie [--ziel …]
 *
 * Felder wie im Manifest von GRAFIK-04.1 (scripts/assets/manifest.mjs). Zusätzlich:
 * - rahmen der Sprites mit Anker stammen aus serie/rahmen.json (eingefroren mit
 *   node scripts/assets/serie/rahmen-einfrieren.mjs --ausgabe <neue datei> nach Sichtprüfung, Übernahme von Hand; jede spätere Lageänderung fällt auf).
 * - Dach-Kachelsätze: Kantenausnahmen werden aus dem eingefrorenen Katalog von R-01 abgeleitet (Transposition bzw.
 *   injektiver Rampentausch); die Freigabe je Komposition ist ausdrücklich gelistet (keine Vererbung, GRAFIK-04.1.9).
 */
import { readFileSync } from 'node:fs';
import { DACH_AUSNAHMEN } from '../manifest.mjs';
import { belegung, DACH_FARBEN, DAECHER } from './dach.mjs';
import { BORDSTEIN_TYPEN } from './boden.mjs';
import { FAHRZEUGARTEN } from './fahrzeuge2.mjs';

export const BESTAND = 'art/serie';
export const PALETTE_PRUEFEN = false;
export const TITEL = '# Prüfbericht GRAFIK-04.2 – Serienproduktion (automatisch erzeugt, nicht freigegeben)';

const RAHMEN = JSON.parse(readFileSync(new URL('./rahmen.json', import.meta.url), 'utf8'));
const B = 'art/serie';
const e = (id, kat, w, h, art, extra = {}) => ({ id, ref: extra.ref, pfad: `${B}/${id.startsWith('shared_') ? 'shared' : 'zahlenheim'}/${kat}/${id}.png`, w, h, art, ...extra });
const sprite = (id, kat, w, h, ref, anker, extra = {}) => e(id, kat, w, h, 'sprite', { ref, anker, rahmen: RAHMEN[id], ...extra });

// ── Dach: abgeleitete Kantenausnahmen ─────────────────────────────────────────────────────────────────────────
const tausch = (paar, map) => paar.split('>').map((f) => (map && map[f]) || f).join('>');
export function ausnahmenFuer(first, farbe) {
  return DACH_AUSNAHMEN.map((a) => {
    const paar = tausch(a.paar, DACH_FARBEN[farbe]);
    return first === 'h'
      ? { a: [a.a[1], a.a[0]], b: [a.b[1], a.b[0]], achse: a.achse === 'y' ? 'x' : 'y', t: a.t, paar }
      : { ...a, paar };
  });
}
const komposition = (id, freigabe) => {
  const d = DAECHER[id];
  return { id, w: d.w, h: d.h, belegung: belegung(d.w, d.h, d.first), freigabe };
};
// Ausdrücklich je Komposition freigegebene Ausnahmen (gemessen, nicht vererbt; Status: nicht freigegeben)
const FREIGABE = {
  zh_dach_buergerhaeuser_v1: [{ a: [1, 4], b: [1, 4], achse: 'x', t: 3, paar: 'R1>R2' }, { a: [1, 4], b: [1, 4], achse: 'x', t: 11, paar: 'R1>R2' }],
  zh_dach_eisdiele_v1: [
    { a: [4, 1], b: [4, 1], achse: 'y', t: 3, paar: 'R1>R3' }, { a: [4, 1], b: [4, 1], achse: 'y', t: 11, paar: 'R1>R3' },
    { a: [0, 3], b: [1, 2], achse: 'y', t: 14, paar: 'R4>R5' }, { a: [0, 4], b: [3, 2], achse: 'y', t: 14, paar: 'R3>R4' },
  ],
  zh_dach_pfarrhaus_v1: [{ a: [4, 1], b: [4, 1], achse: 'y', t: 3, paar: 'E1>R1' }, { a: [4, 1], b: [4, 1], achse: 'y', t: 11, paar: 'E1>R1' }],
};
const LEER = [[3, 3], [4, 3], [3, 4], [4, 4]];
const satz = (id, first, farbe, komp) => e(id, 'dach', 80, 80, 'kachelsatz', {
  ref: 'D-01', kachelsatz: { t: 16, leer: LEER, kompositionen: [komposition(komp, FREIGABE[komp])], ausnahmen: ausnahmenFuer(first, farbe) },
});
const RAND = { standard: 'R1', hell: 'R1', dunkel: 'E1' };

const kacheln = (name, n, ref, extra = {}) => Array.from({ length: n }, (_, i) => e(`zh_tile_${name}_v${i + 1}`, 'boden', 16, 16, 'kachel', { ref, gruppe: name, ...extra }));

export const MANIFEST = [
  // K-02 Gehweg v2–v4 (v1 = R-03)
  ...['v2', 'v3', 'v4'].map((v) => e(`zh_tile_gehweg_${v}`, 'boden', 16, 16, 'kachel', { ref: 'K-02', naht: 'xy' })),
  // K-05 Bordsteinkanten (s = R-03)
  ...BORDSTEIN_TYPEN.filter((t) => t !== 's').map((t) => e(`zh_tile_bordstein-${t}_v1`, 'boden', 16, 16, 'kachel', { ref: 'K-05', ...(t === 'n' ? { naht: 'x' } : t === 'o' || t === 'w' ? { naht: 'y' } : {}) })),
  // K-06 Parkbucht, K-07 Poller, K-08 Rasen
  ...['anfang', 'mitte', 'ende'].map((t) => e(`zh_tile_parkbucht-${t}_v1`, 'boden', 32, 16, 'sprite', { ref: 'K-06' })),
  sprite('zh_deko_poller_v1', 'boden', 8, 8, 'K-07', [3, 3], { rand: ['N0'], ankerMitte: 'xy', schattenVersatz: [1, 1] }),
  ...kacheln('rasen', 4, 'K-08'),
  // D-01 Kachelsätze, D-01/D-03/D-04/D-07 zusammengesetzte Dächer und Schatten
  satz('zh_tileset_dach-ziegel-first-h_v1', 'h', 'standard', 'zh_dach_buergerhaeuser_v1'),
  satz('zh_tileset_dach-ziegel-hell-first-v_v1', 'v', 'hell', 'zh_dach_eisdiele_v1'),
  satz('zh_tileset_dach-ziegel-dunkel-first-v_v1', 'v', 'dunkel', 'zh_dach_pfarrhaus_v1'),
  ...Object.entries(DAECHER).flatMap(([id, d]) => [
    e(id, 'dach', d.w, d.h, 'deckend', { ref: 'D-01', rand: [RAND[d.farbe]] }),
    e(id.replace('zh_dach_', 'zh_schatten_'), 'dach', d.w + d.schatten, d.h + d.schatten, 'schatten', { ref: 'D-07', schattenGebaeude: [d.w, d.h, d.schatten] }),
  ]),
  e('zh_deko_schornstein_v2', 'dach', 8, 8, 'deckend', { ref: 'D-03', rand: ['N0'] }),
  ...['n', 's'].map((s) => e(`zh_deko_gaube-${s}_v1`, 'dach', 16, 12, 'deckend', { ref: 'D-04', rand: ['N0'] })),
  ...['o', 'w'].map((s) => e(`zh_deko_gaube-${s}_v1`, 'dach', 12, 16, 'deckend', { ref: 'D-04', rand: ['N0'] })),
  ...['v', 'h'].map((r) => e(`zh_deko_brandmauer-${r}_v1`, 'dach', 16, 16, 'sprite', { ref: 'D-02' })),
  e('zh_deko_markise-rot_v1', 'dach', 16, 8, 'kachel', { ref: 'D-05', naht: 'x' }),
  e('zh_deko_markise-rosa_v1', 'dach', 16, 8, 'kachel', { ref: 'D-05', naht: 'x' }),
  e('zh_deko_schild-baeckerei_v1', 'dach', 70, 12, 'deckend', { ref: 'D-06', rand: ['N0'] }),
  e('zh_deko_schild-eisdiele_v1', 'dach', 70, 12, 'deckend', { ref: 'D-06', rand: ['N0'] }),
  e('zh_deko_schild-rathaus_v1', 'dach', 62, 12, 'deckend', { ref: 'D-06', rand: ['N0'] }),
  // L-01, L-02 Rathaus
  e('zh_geb_rathaus-west_v1', 'gebaeude', 144, 240, 'deckend', { ref: 'L-01', rand: ['R1'] }),
  e('zh_schatten_rathaus-west_v1', 'gebaeude', 150, 246, 'schatten', { ref: 'L-01', schattenGebaeude: [144, 240, 6] }),
  e('zh_geb_rathaus-ost_v1', 'gebaeude', 128, 240, 'deckend', { ref: 'L-02', rand: ['R1'] }),
  e('zh_schatten_rathaus-ost_v1', 'gebaeude', 134, 246, 'schatten', { ref: 'L-02', schattenGebaeude: [128, 240, 6] }),
  // A-01 bis A-05 Ausstattung
  sprite('zh_deko_marktstand-rot_v1', 'deko', 48, 34, 'A-01', [0, 0], { rand: ['N0'], schattenVersatz: [3, 3] }),
  sprite('zh_deko_marktstand-gruen_v1', 'deko', 48, 34, 'A-01', [0, 0], { rand: ['N0'], schattenVersatz: [3, 3] }),
  ...[0, 1, 2].map((b) => sprite(`zh_deko_brunnen_b${b}`, 'deko', 56, 56, 'A-02', [26, 26], { rand: ['N0'], ankerMitte: 'xy', schattenVersatz: [2, 2] })),
  sprite('zh_deko_laterne_v1', 'deko', 12, 12, 'A-03', [5, 5], { rand: ['N0'], ankerMitte: 'xy', schattenVersatz: [2, 2] }),
  sprite('zh_deko_bank-h_v1', 'deko', 36, 18, 'A-04', [0, 0], { rand: ['N0'], schattenVersatz: [2, 2] }),
  sprite('zh_deko_bank-v_v1', 'deko', 18, 36, 'A-04', [0, 0], { rand: ['N0'], schattenVersatz: [2, 2] }),
  e('zh_deko_zaun-h_v1', 'deko', 16, 8, 'sprite', { ref: 'A-05' }),
  e('zh_deko_zaun-v_v1', 'deko', 8, 16, 'sprite', { ref: 'A-05' }),
  e('zh_deko_zaun-ecke_v1', 'deko', 8, 8, 'sprite', { ref: 'A-05' }),
  // F-01 Spielfigur (4 Richtungen; idle-s-0 = R-06) und Vergleichsbogen 8 Richtungen (nur Diagonalen neu)
  ...['n', 'o', 's', 'w'].flatMap((r) => [
    ...[0, 1, 2, 3].map((b) => figur(`shared_fig_spieler_lauf-${r}-${b}`, 'F-01', r)),
    ...[0, 1].filter((b) => !(r === 's' && b === 0)).map((b) => figur(`shared_fig_spieler_idle-${r}-${b}`, 'F-01', r)),
  ]),
  ...['no', 'so', 'sw', 'nw'].flatMap((r) => [
    ...[0, 1, 2, 3].map((b) => figur(`shared_fig_spieler-v8_lauf-${r}-${b}`, 'T-L4/8', r)),
    ...[0, 1].map((b) => figur(`shared_fig_spieler-v8_idle-${r}-${b}`, 'T-L4/8', r)),
  ]),
  // F-02, F-03 Lehrkräfte (Herr Winkel idle-s-0 = R-07)
  ...[1, 2, 3].map((b) => figur(`zh_lk_herr-winkel_idle-s-${b}`, 'F-02', 's', 'lehrkraft')),
  ...[0, 1, 2, 3].map((b) => figur(`zh_lk_frau-bruchmann_idle-s-${b}`, 'F-03', 's', 'lehrkraft')),
  // O-3 weitere Lehrkräfte (Optik Zahlenheim)
  ...['herr-ziffer', 'herr-komma', 'frau-mass', 'frau-kubik', 'herr-unbekannt', 'frau-zufall'].flatMap((id) =>
    [0, 1, 2, 3].map((b) => figur(`zh_lk_${id}_idle-s-${b}`, 'O-3', 's', 'lehrkraft'))),
  // V-01 Kleinwagen 32 Richtungen × 2 Farben (blau r00 = R-05)
  ...['blau', 'creme'].flatMap((l) => Array.from({ length: 32 }, (_, k) => k).filter((k) => !(l === 'blau' && k === 0))
    .map((k) => sprite(`shared_veh_kleinwagen-${l}_r${String(k).padStart(2, '0')}`, 'fahrzeug', 52, 52, 'V-01', [26, 26], { rand: ['N0', 'N1'], ankerMitte: 'xy', schattenVersatz: [2, 2] }))),
  // F-1 weitere Fahrzeuge, 32 Richtungen je Art (nicht freigegeben). Anker = Fahrzeugmitte der Physik; der Traktor ist
  // vorn schmaler als hinten, daher ohne Mittenregel.
  ...Object.entries(FAHRZEUGARTEN).flatMap(([art, { rahmen: r }]) => Array.from({ length: 32 }, (_, k) =>
    sprite(`shared_veh_${art}_r${String(k).padStart(2, '0')}`, 'fahrzeug', r, r, 'F-1', [r / 2, r / 2], { rand: ['N0', 'N1'], ankerMitte: art === 'traktor' || art.startsWith('fahrrad') ? '' : 'xy', schattenVersatz: [2, 2] }))),
  // U-01 bis U-04
  e('shared_ui_panel_v1', 'ui', 24, 24, 'sprite', { ref: 'U-01', rand: ['N0'] }),
  ...['normal', 'gedrueckt', 'gesperrt'].map((z) => e(`shared_ui_taste_${z}`, 'ui', 24, 24, 'sprite', { ref: 'U-02', rand: ['N0'] })),
  e('shared_ui_joystick-basis_v1', 'ui', 70, 70, 'sprite', { ref: 'U-03' }),
  e('shared_ui_joystick-knopf_v1', 'ui', 30, 30, 'sprite', { ref: 'U-03', rand: ['N0'] }),
  e('shared_ui_gespraechshinweis_v1', 'ui', 16, 16, 'sprite', { ref: 'U-04', rand: ['N0'] }),
];

function figur(id, ref, richtung, kat = 'figur') {
  const diagonal = richtung.length === 2;
  // Anker in der Rahmenmitte quer zur Blickrichtung (s/n: x, o/w: y); Diagonalen ohne Mittenregel (Vergleich)
  const ankerMitte = diagonal ? '' : richtung === 's' || richtung === 'n' ? 'x' : 'y';
  return sprite(id, kat, 16, 24, ref, [8, 12], { rand: ['N0'], ankerMitte, schattenVersatz: [2, 2], schattenBeschnitt: true });
}
