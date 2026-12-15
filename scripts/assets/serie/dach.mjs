/**
 * GRAFIK-04.2, D-01 bis D-05 und D-07: Dachserie auf Grundlage des freigegebenen Kachelsatzes R-01.
 *
 * - Kachelsätze: First v Standard (= R-01, unverändert), First h Standard (R-01 transponiert: Licht von Nordwesten
 *   bleibt erhalten, die Ziegelreihen laufen wieder parallel zur Traufe), First v hell (Eisdiele) und First v dunkel
 *   (Pfarrhaus) per Rampentausch. Die Umfärbungen sind injektiv; Nachbarschaften und Kantenausnahmen bleiben daher
 *   strukturgleich und lassen sich aus dem eingefrorenen Katalog von R-01 ableiten (manifest.mjs der Serie).
 * - Dachbelegung für beliebige Kachelzahlen: Bei gerader Kachelzahl quer zum First liegt der First eine halbe
 *   Kachelreihe außermittig (Karte: Pfarrhaus 8, Bürgerhäuser 14 Kachelreihen).
 * - Zusammengesetzte Dächer der Bürgerhäuser, der Eisdiele und des Pfarrhauses mit Schornsteinen, Gauben und
 *   Brandmauern; Gebäudeschatten 2 px je Geschoss.
 */
import { Img } from '../lib/image.mjs';
import { darker } from '../lib/palette.mjs';
import { COLS, ROWS, kachelsatz, schornstein, gebaeudeschatten } from '../grafik-04-1/dach.mjs';
import { idAt, rollen, transponieren, umfaerben } from './werkzeug.mjs';

const T = 16;

/** Rampentausch der Dachfarben (injektiv). */
export const DACH_FARBEN = {
  standard: null,
  hell: { R2: 'R3', R3: 'R4', R4: 'R5', R5: 'A6' },
  dunkel: { R1: 'E1', R2: 'R1', R3: 'R2', R4: 'R3', R5: 'R4' },
};
/** Ramp je Farbvariante (dunkel → hell) für Schatten von Schornsteinen und Brandmauern auf dem Dach. */
const RAMPE = {
  standard: ['R1', 'R2', 'R3', 'R4', 'R5'],
  hell: ['R1', 'R3', 'R4', 'R5', 'A6'],
  dunkel: ['E1', 'R1', 'R2', 'R3', 'R4'],
};

/** Kachelsatz 80 × 80 je First und Farbe; v/standard ist bytegleich zu R-01. */
export function kachelsatzVariante(first, farbe) {
  let s = kachelsatz();
  if (DACH_FARBEN[farbe]) s = umfaerben(s, DACH_FARBEN[farbe]);
  return first === 'h' ? transponieren(s) : s;
}

/**
 * Dachbelegung w × h: je Zelle (i, j) Kacheltyp, Variante und Lage (sx, sy) im jeweiligen Kachelsatz. First v:
 * Spalten quer, First in Spalte floor((nx − 1) / 2); First h: Belegung des transponierten Dachs, transponiert.
 */
export function belegung(w, h, first = 'v') {
  if (first === 'h') {
    return belegung(h, w, 'v').map((c) => ({ ...c, i: c.j, j: c.i, sx: c.sy, sy: c.sx }));
  }
  const nx = w / T, ny = h / T, mid = Math.floor((nx - 1) / 2);
  if (!Number.isInteger(nx) || !Number.isInteger(ny) || nx < 3 || ny < 2) throw new Error(`Dachmaß ${w} × ${h} nicht auf dem Kachelraster`);
  const out = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const col = i === 0 ? 'traufe-w' : i === nx - 1 ? 'traufe-o' : i === mid ? 'first' : i < mid ? 'flaeche-w' : 'flaeche-o';
    const row = j === 0 ? 'ortgang-n' : j === ny - 1 ? 'ortgang-s' : 'mitte';
    const v = row === 'mitte' && col.startsWith('flaeche') ? (i % 2) + 2 * (j % 2) : 0;
    const [sx, sy] = v === 0 ? [COLS.indexOf(col), ROWS.indexOf(row)] : [v - 1, col === 'flaeche-w' ? 3 : 4];
    out.push({ i, j, col, row, v, sx, sy });
  }
  return out;
}

/** Setzt ein Dach aus einem Kachelsatz (Bild) nach Belegung zusammen. */
export function zusammensetzen(satz, w, h, first) {
  const img = new Img(w, h);
  for (const c of belegung(w, h, first)) {
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const s = ((c.sy * T + y) * satz.w + c.sx * T + x) * 4, d = ((c.j * T + y) * w + c.i * T + x) * 4;
      img.d.set(satz.d.subarray(s, s + 4), d);
    }
  }
  return img;
}

/** Dunkelt Dachpixel einer Farbvariante um n Rampenstufen ab (Schattenwurf von Aufbauten, innerhalb der Palette). */
function abdunkeln(roof, x, y, farbe, n = 2) {
  if (!roof.inside(x, y)) return;
  const id = idAt(roof, x, y), r = RAMPE[farbe], i = r.indexOf(id);
  if (i >= 0) roof.set(x, y, r[Math.max(0, i - n)]);
  else if (id) roof.set(x, y, darker(darker(id)));
}

/** D-03 Schornstein v2 (8 × 8): Ziegelkopf mit Abdeckplatte, zwei Züge. v1 = R-01. */
export function schornsteinV2() {
  return rollen([
    'KKKKKKKK',
    'KaaaaaaK',
    'KaKKbKaK',
    'KaKKbKaK',
    'KaaaaaaK',
    'KcccccdK',
    'KcccccdK',
    'KKKKKKKK',
  ], { a: 'N6', b: 'N5', c: 'R3', d: 'R2' });
}

/** Setzt einen Aufbau (Schornstein, Gaube) auf das Dach; Schatten 3 px nach Südosten durch Abdunkeln. */
function aufbau(roof, teil, x, y, farbe, versatz = 3) {
  for (let j = 0; j < teil.h; j++) for (let i = 0; i < teil.w; i++) {
    if (teil.alpha(i, j) !== 255) continue;
    const px = x + i + versatz, py = y + j + versatz;
    const innen = i + versatz < teil.w && j + versatz < teil.h && teil.alpha(i + versatz, j + versatz) === 255;
    if (!innen) abdunkeln(roof, px, py, farbe);
  }
  roof.blit(teil, x, y);
}

/**
 * D-04 Gaube 16 × 12 (Dachseite s; n/o/w durch Drehen): kleines Satteldach quer zum Hauptdach, First mittig, Licht
 * von Nordwesten, an der Traufseite ein schmales Fensterband (W1 mit Lichtpunkt W4).
 */
export function gaube(seite = 's') {
  const s = rollen([
    'KKKKKKKKKKKKKKKK',
    'KaaaaaaabbbbbbbK',
    'KaaaaaaabbbbbbbK',
    'KaaaaaaabbbbbbbK',
    'KaaaaaaabbbbbbbK',
    'KaaaaaaabbbbbbbK',
    'KaaaaaaabbbbbbbK',
    'KaaaaaaabbbbbbbK',
    'KKKKKKKKKKKKKKKK',
    'KffgggggggggggfK',
    'KffgwgggggwgggfK',
    'KKKKKKKKKKKKKKKK',
  ], { a: { hi: 'R5', base: 'R4', lo: 'R3' }, b: { hi: 'R3', base: 'R2', lo: 'R1' }, f: 'N6', g: 'W1', w: 'W4' });
  // Firstlinie
  for (let y = 1; y <= 7; y++) s.set(7, y, 'R5');
  if (seite === 's') return s;
  if (seite === 'n') return dreheGaube(s, 2);
  if (seite === 'o') return dreheGaube(s, 3);
  return dreheGaube(s, 1);
}
/** Gaube drehen; die Lichtseite der Dachflächen wird danach nach Nordwesten neu verteilt. */
function dreheGaube(s, k) {
  let o = s;
  for (let n = 0; n < k; n++) {
    const t = new Img(o.h, o.w);
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
      const i = (y * o.w + x) * 4, d = (x * t.w + (t.w - 1 - y)) * 4;
      t.d.set(o.d.subarray(i, i + 4), d);
    }
    o = t;
  }
  // Licht: Dachhälfte im Norden bzw. Westen hell (R5/R4/R3), die andere dunkel (R3/R2/R1)
  const out = new Img(o.w, o.h);
  out.d.set(o.d);
  const hor = o.w > o.h; // First quer (Gaube nach Norden/Süden) oder längs
  const hell = { R1: 'R3', R2: 'R4', R3: 'R5' }, dunkel = { R5: 'R3', R4: 'R2', R3: 'R1' };
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    const id = idAt(o, x, y);
    if (!id || !id.startsWith('R')) continue;
    const ersteHaelfte = hor ? x < o.w / 2 - 1 : y < o.h / 2 - 1;
    const first = hor ? x === Math.floor(o.w / 2) - 1 : y === Math.floor(o.h / 2) - 1;
    if (first) { out.set(x, y, 'R5'); continue; }
    if (ersteHaelfte && dunkel[id] === undefined && hell[id]) out.set(x, y, hell[id]);
    if (!ersteHaelfte && dunkel[id]) out.set(x, y, dunkel[id]);
  }
  return out;
}

/**
 * D-02 Brandmauer (Auflage 16 × 16, transparent): Mauerkrone 4 px breit quer durch die Kachel, Abdeckung N6/N5,
 * Kontur N0. 'v' = Mauer in Nord-Süd-Richtung, 'h' = Ost-West.
 */
export function brandmauer(richtung = 'v') {
  const zeile = '......KabbK......'.slice(0, 16);
  const img = rollen(Array.from({ length: 16 }, () => zeile), { a: 'N7', b: { hi: 'N6', base: 'N5', lo: 'N4' } });
  return richtung === 'v' ? img : transponieren(img);
}

/**
 * D-05 Markise 16 × 8 (kachelbar in x): Streifen 4 px, Stoff hell N7 und Farbe (A2 Bäckerei, A7 Eisdiele), Saum mit
 * Bogenkante unten, Kontur N0 oben und unten; Licht von Norden (obere Stoffreihe heller).
 */
export function markise(farbe) {
  const img = new Img(16, 8);
  const dunkel = { A2: 'R2', A7: 'A5' }[farbe];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) {
    const streifen = Math.floor(x / 4) % 2 === 0 ? 'N7' : farbe;
    let id = streifen;
    if (y === 0) id = 'N0';
    else if (y === 1) id = streifen === 'N7' ? 'N8' : farbe;
    else if (y >= 5) id = streifen === 'N7' ? 'N6' : dunkel; // Saum
    if (y === 7) id = x % 4 === 0 || x % 4 === 3 ? 'N0' : (streifen === 'N7' ? 'N6' : dunkel);
    if (y === 6 && (x % 4 === 0 || x % 4 === 3)) id = streifen === 'N7' ? 'N5' : 'R1';
    img.set(x, y, id);
  }
  return img;
}

/** Zusammengesetztes Dach mit Aufbauten. aufbauten: [{ art: 'schornstein'|'schornstein2'|'gaube-<seite>', x, y }]. */
export function dachMitAufbauten(def) {
  const satz = kachelsatzVariante(def.first, def.farbe);
  const roof = zusammensetzen(satz, def.w, def.h, def.first);
  for (const m of def.brandmauern || []) {
    const bm = brandmauer(def.first === 'h' ? 'v' : 'h');
    for (let k = 0; k < (def.first === 'h' ? def.h : def.w) / T; k++) {
      const [x, y] = def.first === 'h' ? [m, k * T] : [k * T, m];
      for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) if (bm.alpha(i, j) === 255) {
        // Traufkante (Außenrand R1) bleibt frei: Die Mauer endet 1 px vor dem Dachrand
        if (x + i <= 0 || y + j <= 0 || x + i >= def.w - 1 || y + j >= def.h - 1) continue;
        // Schatten der Mauer 2 px nach Osten bzw. Süden auf das Dach
        if (def.first === 'h') abdunkeln(roof, x + i + 2, y + j, def.farbe, 1); else abdunkeln(roof, x + i, y + j + 2, def.farbe, 1);
      }
      for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
        const px = x + i, py = y + j;
        if (bm.alpha(i, j) !== 255 || px <= 0 || py <= 0 || px >= def.w - 1 || py >= def.h - 1) continue;
        const k = (j * T + i) * 4;
        roof.d.set(bm.d.subarray(k, k + 4), (py * def.w + px) * 4);
      }
    }
  }
  for (const a of def.aufbauten || []) {
    const teil = a.art === 'schornstein' ? schornstein() : a.art === 'schornstein2' ? schornsteinV2() : gaube(a.art.slice(6));
    aufbau(roof, teil, a.x, a.y, def.farbe);
  }
  return { roof, shadow: gebaeudeschatten(def.w, def.h, def.schatten) };
}

/**
 * Dächer des Ausschnitts (Maße und Firstrichtung aus der Karte, Merkmale aus `style.features`): Lage der Aufbauten
 * nach der Logik von buildingPaint.ts (Schornsteine bei 30 %/70 % auf dem First, Gauben je Dachseite).
 */
export const DAECHER = {
  zh_dach_buergerhaeuser_v1: {
    w: 240, h: 224, first: 'h', farbe: 'standard', schatten: 6, brandmauern: [72, 152],
    aufbauten: [
      { art: 'schornstein', x: 36, y: 100 }, { art: 'schornstein2', x: 196, y: 100 },
      { art: 'gaube-n', x: 104, y: 24 }, { art: 'gaube-s', x: 104, y: 184 }, { art: 'gaube-n', x: 184, y: 24 }, { art: 'gaube-s', x: 24, y: 184 },
    ],
  },
  zh_dach_eisdiele_v1: {
    w: 176, h: 160, first: 'v', farbe: 'hell', schatten: 4,
    aufbauten: [{ art: 'schornstein2', x: 124, y: 40 }, { art: 'schornstein', x: 124, y: 108 }],
  },
  zh_dach_pfarrhaus_v1: {
    w: 128, h: 176, first: 'v', farbe: 'dunkel', schatten: 4,
    aufbauten: [{ art: 'schornstein', x: 84, y: 30 }, { art: 'gaube-w', x: 20, y: 72 }, { art: 'gaube-o', x: 92, y: 120 }],
  },
};
