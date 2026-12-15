/**
 * GRAFIK-04.2, L-01 und L-02: Rathaus West- und Ostflügel als individuelle Gesamtgrafik in exakter Grundstücksgröße
 * (144 × 240 bzw. 128 × 240, Anker (0, 0)), Walmdach mit Ziegeln, Grat- und Firstziegeln, Gauben, Schornstein,
 * Turm mit Zeltdach aus Schiefer, Uhr und Fahne (Merkmale laut Karte: turm, uhr, fahne, schornstein; Lage des Turms
 * wie in buildingPaint.ts: rechts oben, Kantenlänge 34, Abstand 8). Keine Fassaden; Detailgrad höher als bei
 * gewöhnlichen Gebäuden (GR-09). Gebäudeschatten 6 px (3 Geschosse) als eigene Schattenebene, Turmschatten auf dem Dach.
 */
import { Img } from '../lib/image.mjs';
import { kachel, schornstein, gebaeudeschatten } from '../grafik-04-1/dach.mjs';
import { idAt, rollen, transponieren } from './werkzeug.mjs';
import { gaube } from './dach.mjs';

const RAMPE = ['R1', 'R2', 'R3', 'R4', 'R5'];
const ab = (id, n = 1) => { const i = RAMPE.indexOf(id); return i < 0 ? id : RAMPE[Math.max(0, i - n)]; };

/** Ziegelmuster je Dachseite aus den freigegebenen Flächenkacheln (W/O: Reihen senkrecht, N/S: transponiert). */
const MUSTER = (() => {
  const m = {};
  for (const [s, col] of [['w', 'flaeche-w'], ['o', 'flaeche-o']]) {
    const g = new Img(32, 32);
    [0, 1, 2, 3].forEach((v) => g.blit(kachel(col, 'mitte', v), (v % 2) * 16, Math.floor(v / 2) * 16));
    m[s] = g;
  }
  m.n = transponieren(m.w);
  m.s = transponieren(m.o);
  return m;
})();

function walmdach(w, h) {
  const img = new Img(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = { w: x, o: w - 1 - x, n: y, s: h - 1 - y };
    const seite = Object.entries(d).sort((a, b) => a[1] - b[1])[0][0];
    const sorted = Object.values(d).sort((a, b) => a - b);
    let id = idAt(MUSTER[seite], x % 32, y % 32);
    // Grat- und Firstziegel: wo zwei Dachseiten zusammentreffen (3 px breit, Licht oben links)
    const grat = sorted[1] - sorted[0];
    const licht = seite === 'w' || seite === 'n';
    if (grat <= 2 && sorted[0] > 1) {
      const seg = (x + y) % 4 === 0;
      if (grat === 0) id = seg ? 'R3' : 'R5';
      else if (grat === 1) id = licht ? 'R5' : (seg ? 'R2' : 'R3');
      else if (!licht) id = 'R1';
    }
    // Traufe: Kontur R1, Dachrinne (Licht N6 auf N/W, N5 auf O/S)
    if (sorted[0] === 1) id = seite === 'w' || seite === 'n' ? 'N6' : 'N5';
    if (sorted[0] === 0) id = 'R1';
    img.set(x, y, id);
  }
  return img;
}

/** Turm 34 × 34 mit Zeltdach (Schiefer), Turmkugel, Uhr an der Südseite. */
function turm() {
  const n = 34, img = new Img(n, n), c = (n - 1) / 2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = x - c, dy = y - c, ax = Math.abs(dx), ay = Math.abs(dy);
    let id;
    const seite = ay >= ax ? (dy < 0 ? 'n' : 's') : (dx < 0 ? 'w' : 'o');
    // Schieferschuppen: Reihen parallel zur Traufe, versetzt
    const reihe = seite === 'n' || seite === 's' ? y : x, quer = seite === 'n' || seite === 's' ? x : y;
    const fuge = reihe % 3 === 0 || (quer + (Math.floor(reihe / 3) % 2) * 2) % 4 === 0;
    const ton = { n: ['B2', 'B3'], w: ['B2', 'B3'], o: ['B1', 'B2'], s: ['B1', 'B2'] }[seite];
    id = fuge ? ton[0] : ton[1];
    if (Math.abs(ax - ay) <= 0.5) id = seite === 'n' || seite === 'w' ? 'N6' : 'N5'; // Grate
    if (Math.max(ax, ay) >= c - 1) id = seite === 'n' || seite === 'w' ? 'N6' : 'N4'; // Traufe
    if (Math.max(ax, ay) >= c) id = 'N0';
    img.set(x, y, id);
  }
  // Turmkugel und Spitze
  const kugel = rollen(['.KKK.', 'KabbK', 'KbbcK', 'KbccK', '.KKK.'], { a: 'A1', b: 'E4', c: 'E3' });
  img.blit(kugel, 15, 15);
  // Uhr (Zifferblatt an der Südtraufe, Draufsicht stilisiert)
  const uhr = rollen(['.KKKKK.', 'KaaKaaK', 'KaaKaaK', 'KaaKKKK', 'KaaaaaK', '.KKKKK.'], { a: 'N8' });
  img.blit(uhr, 14, 26);
  return img;
}

/** Fahne 12 × 9 am Mast (Mast 1 px, Tuch rot mit Falten), Schatten über das Dach. */
function fahne() {
  return rollen([
    'KK..........',
    'KaKKKKKKKKK.',
    'KaKbbbcbbbK.',
    'KaKbbcbbbbcK',
    'KaKbcbbbbcbK',
    'KaKbbbbcbbK.',
    'KaKKKKKKKK..',
    'KaK.........',
    'KK..........',
  ], { a: 'N5', b: 'A2', c: 'R2' });
}

function aufsetzen(roof, teil, x, y, versatz) {
  for (let j = 0; j < teil.h; j++) for (let i = 0; i < teil.w; i++) {
    if (teil.alpha(i, j) !== 255) continue;
    const px = x + i + versatz, py = y + j + versatz;
    if (!roof.inside(px, py)) continue;
    const innen = teil.alpha(i + versatz, j + versatz) === 255;
    const id = idAt(roof, px, py);
    if (!innen && id) roof.set(px, py, RAMPE.includes(id) ? ab(id, 2) : id === 'N6' ? 'N4' : id === 'N5' ? 'N3' : id);
  }
  roof.blit(teil, x, y);
}

/** Rathausflügel w × 240; Turm rechts oben (Kartenlogik), Gauben auf West- und Ostseite, Schornstein. */
export function rathausFluegel(w, h = 240) {
  const roof = walmdach(w, h);
  const size = 34, tx = w - size - 8, ty = 8;
  for (const gy of [96, 160]) {
    aufsetzen(roof, gaube('w'), 14, gy, 3);
    aufsetzen(roof, gaube('o'), w - 26, gy, 3);
  }
  aufsetzen(roof, schornstein(), Math.round(w / 2) - 20, 196, 3);
  aufsetzen(roof, turm(), tx, ty, 6);
  aufsetzen(roof, fahne(), tx + 2, ty + 2, 3);
  return { roof, shadow: gebaeudeschatten(w, h, 6) };
}
