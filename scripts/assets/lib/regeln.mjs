/**
 * Prüfregeln der Asset-Prüfung (GRAFIK-04.1.6). Reine Funktionen ohne Dateizugriff, damit pruefen.mjs und die
 * Gegenproben in tests/unit/assets-pipeline.test.ts dieselben Regeln verwenden.
 */
import { Img } from './image.mjs';
import { RGB_TO_ID, SHADOW_ALPHA } from './palette.mjs';

/** Farb-ID eines Pixels (Paletten-ID, sonst RGB-Text). */
export const fid = (img, x, y) => {
  const k = img.rgba(x, y).slice(0, 3).join(',');
  return RGB_TO_ID.get(k) || k;
};

/** Gerichtetes Farbpaar; gleiche Farben gelten nie als Übergang. */
export const paar = (a, b) => (a === b ? 'gleich' : `${a}>${b}`);

/** Zelle (i, j) eines Kachelsatzes mit Raster t. */
export function zelle(img, i, j, t) {
  const z = new Img(t, t);
  for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) z.d.set(img.rgba(i * t + x, j * t + y), (y * t + x) * 4);
  return z;
}

/**
 * Gerichtete Nachbarschaftstypen einer Dachkomposition aus ihrer Belegung (dachBelegung in dach.mjs):
 * Typ „sx,sy>sx,sy:achse“ = Kachelsatzzelle links bzw. oben → Kachelsatzzelle rechts bzw. unten.
 * Liefert Zellenzahl, Zahl der gemeinsamen Kanten und je Typ die Anzahl der Kanten.
 */
export function dachNachbarschaften(belegung) {
  const g = new Map(belegung.map((c) => [`${c.i},${c.j}`, c]));
  const typen = new Map();
  let kanten = 0;
  for (const c of belegung) for (const [di, dj, achse] of [[1, 0, 'x'], [0, 1, 'y']]) {
    const n = g.get(`${c.i + di},${c.j + dj}`);
    if (!n) continue;
    kanten++;
    const k = `${c.sx},${c.sy}>${n.sx},${n.sy}:${achse}`;
    typen.set(k, (typen.get(k) || 0) + 1);
  }
  return { zellen: belegung.length, kanten, typen };
}

/**
 * Kantenausnahmen einer gerichteten Nachbarschaft A → B (Achse x: A links, B rechts; y: A oben, B unten):
 * alle Pixelpositionen t entlang der gemeinsamen Kante, deren Farbpaar in keiner der beiden Zellen innen in
 * derselben Achse vorkommt. Ergebnis: [{ t, paar }] mit gerichtetem Farbpaar in Paletten-IDs.
 */
export function kantenAusnahmen(A, B, achse) {
  const innen = new Set(['gleich']);
  for (const I of [A, B]) for (let y = 0; y < I.h; y++) for (let x = 0; x < I.w; x++) {
    if (achse === 'x' && x < I.w - 1) innen.add(paar(fid(I, x, y), fid(I, x + 1, y)));
    if (achse === 'y' && y < I.h - 1) innen.add(paar(fid(I, x, y), fid(I, x, y + 1)));
  }
  const out = [];
  for (let t = 0; t < (achse === 'x' ? A.h : A.w); t++) {
    const p = achse === 'x' ? paar(fid(A, A.w - 1, t), fid(B, 0, t)) : paar(fid(A, t, A.h - 1), fid(B, t, 0));
    if (!innen.has(p)) out.push({ t, paar: p });
  }
  return out;
}

/** Schlüssel einer exakten Ausnahme: Zellpaar, Achse, Pixelposition, gerichtetes Farbpaar. */
export const ausnahmeKey = (e) => `${e.a.join(',')}>${e.b.join(',')}:${e.achse}@${e.t} ${e.paar}`;

/**
 * Prüfung der Dachnachbarschaften (GRAFIK-N01, Bindung an Kompositionen GRAFIK-04.1.9).
 * kompositionen: [{ id, belegung, freigabe }] – zulässige Nachbarschaften = gerichtete Typen, die in der jeweiligen
 * Komposition tatsächlich vorkommen (abgeleitet, nicht von Hand gelistet). Eine gemessene Kantenausnahme ist nur
 * zulässig, wenn sie exakt (Zellpaar, Achse, Position, Farbpaar) in der freigabe-Liste DIESER Komposition steht und
 * diese im eingefrorenen Katalog enthalten ist. Keine Vererbung zwischen Kompositionen; neue Ausnahmen brauchen eine
 * eigene ausdrückliche Freigabe. Jeder Katalogeintrag wird unabhängig davon pixelgenau nachgemessen.
 */
export function pruefeDachNachbarn(img, t, kompositionen, katalog) {
  const fehler = [];
  const kat = new Set(katalog.map(ausnahmeKey));
  const typenGesamt = new Set();
  const genutzt = new Set();
  const teile = [];
  for (const k of kompositionen) {
    const n = dachNachbarschaften(k.belegung);
    const frei = new Set((k.freigabe || []).map(ausnahmeKey));
    for (const f of frei) if (!kat.has(f)) fehler.push(`Komposition ${k.id}: Freigabe ${f} nicht im eingefrorenen Ausnahmekatalog`);
    const gemessen = [];
    for (const typ of [...n.typen.keys()].sort()) {
      typenGesamt.add(typ);
      const [ab, achse] = typ.split(':');
      const [a, b] = ab.split('>').map((s) => s.split(',').map(Number));
      for (const e of kantenAusnahmen(zelle(img, a[0], a[1], t), zelle(img, b[0], b[1], t), achse)) gemessen.push(ausnahmeKey({ a, b, achse, ...e }));
    }
    const ohne = gemessen.filter((g) => !frei.has(g) || !kat.has(g));
    if (ohne.length) fehler.push(`Nachbarkanten ${k.id}: ${ohne.length} nicht freigegebene Kantenübergänge: ${ohne.join(', ')}`);
    gemessen.filter((g) => frei.has(g)).forEach((g) => genutzt.add(g));
    teile.push(`${k.id}: ${n.zellen} Dachzellen, ${n.kanten} gemeinsame Kanten, ${n.typen.size} gerichtete Nachbarschaftstypen, ${gemessen.length} Kantenausnahmen (alle für diese Komposition freigegeben: ${ohne.length ? 'nein' : 'ja'})`);
  }
  const veraendert = [];
  for (const e of katalog) {
    const ist = kantenAusnahmen(zelle(img, e.a[0], e.a[1], t), zelle(img, e.b[0], e.b[1], t), e.achse).find((x) => x.t === e.t);
    if (!ist || ist.paar !== e.paar) veraendert.push(`${ausnahmeKey(e)} → ${ist ? ist.paar : 'keine Ausnahme mehr'}`);
  }
  if (veraendert.length) fehler.push(`Freigegebene Kantenausnahmen verändert: ${veraendert.join(', ')}`);
  return {
    fehler,
    typen: typenGesamt,
    hinweis: `${teile.join('; ')}; ${katalog.length} Kantenausnahmen exakt eingefroren und nachgemessen (${genutzt.size} davon an genutzten Nachbarschaften freigegeben)`,
  };
}

/** Gruppennaht: Übergänge nur aus dem Inneren der t × t-Einzelkacheln; Grenzen innen/außen getrennt gezählt. */
export function gruppenNaht(g, t) {
  const innen = { x: new Set(['gleich']), y: new Set(['gleich']) };
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if ((x + 1) % t) innen.x.add(paar(fid(g, x, y), fid(g, x + 1, y)));
    if ((y + 1) % t) innen.y.add(paar(fid(g, x, y), fid(g, x, y + 1)));
  }
  const zaehl = { 'innen-x': [0, 0], 'außen-x': [0, 0], 'innen-y': [0, 0], 'außen-y': [0, 0] };
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if ((x + 1) % t === 0) {
      const z = zaehl[x === g.w - 1 ? 'außen-x' : 'innen-x'];
      z[1]++; if (!innen.x.has(paar(fid(g, x, y), fid(g, (x + 1) % g.w, y)))) z[0]++;
    }
    if ((y + 1) % t === 0) {
      const z = zaehl[y === g.h - 1 ? 'außen-y' : 'innen-y'];
      z[1]++; if (!innen.y.has(paar(fid(g, x, y), fid(g, x, (y + 1) % g.h)))) z[0]++;
    }
  }
  return Object.entries(zaehl).map(([k, [neu, n]]) => [...k.split('-'), neu, n]);
}

/** Mindestlänge einer beanstandeten Randlinie (Entscheidung GRAFIK-N04). */
export const RANDLINIE_MIN = 8;

/**
 * Randlinien-Heuristik (GRAFIK-R02, Regel GRAFIK-N04): Eine einfarbige Strecke entlang einer Rand-Spalte bzw.
 * -Zeile einer Kachel ist unzulässig, wenn sie (1) länger ist als die längste innere Strecke derselben Farbe in
 * derselben Achse (0, falls die Farbe innen nicht vorkommt) und (2) mindestens 8 px lang ist.
 * Kürzere Strecken lässt nur diese Heuristik zu; alle anderen Prüfregeln bleiben wirksam.
 */
export function randLinien(g, t, achsen) {
  const befunde = [];
  const lauf = (pix) => {
    const m = new Map(); let c = null, n = 0;
    for (const p of pix) { if (p === c) n++; else { c = p; n = 1; } m.set(c, Math.max(m.get(c) || 0, n)); }
    return m;
  };
  for (const achse of achsen) {
    const innen = new Map(), rand = [];
    for (let ky = 0; ky < g.h / t; ky++) for (let kx = 0; kx < g.w / t; kx++) for (let k = 0; k < t; k++) {
      const pix = [];
      for (let s = 0; s < t; s++) {
        const [x, y] = achse === 'x' ? [kx * t + k, ky * t + s] : [kx * t + s, ky * t + k];
        pix.push(fid(g, x, y));
      }
      const m = lauf(pix);
      if (k === 0 || k === t - 1) rand.push([kx, ky, k, m]);
      else for (const [c, n] of m) innen.set(c, Math.max(innen.get(c) || 0, n));
    }
    for (const [kx, ky, k, m] of rand) for (const [c, n] of m) {
      const grenze = innen.get(c) || 0;
      if (n > grenze && n >= RANDLINIE_MIN) befunde.push(`Randlinie ${achse === 'x' ? 'Spalte' : 'Zeile'} ${k} in Kachel (${kx}, ${ky}): ${n} px Farbe ${c} (innen höchstens ${grenze}, Mindestlänge ${RANDLINIE_MIN})`);
    }
  }
  return [...new Set(befunde)];
}

/**
 * Schattenanalyse (GRAFIK-N03). Vollständige mathematische Schattenmaske ohne Begrenzung durch den Bildrahmen:
 * - Schlagschatten (versatz [dx, dy]): Punkte (x, y), an denen die um (dx, dy) verschobene Silhouette liegt,
 *   die Silhouette selbst aber nicht.
 * - Gebäudeschatten (gebaeude [w, h, v]): Grundriss w × h um v nach Südosten versetzt, ohne den Grundriss.
 * Ergebnis: vollständige Maske, davon sichtbar (im Rahmen) und abgeschnitten (außerhalb), sowie fehlende und
 * überzählige Schattenpixel innerhalb des Rahmens.
 */
export function schattenAnalyse(img, regel) {
  const deckend = (x, y) => img.inside(x, y) && img.alpha(x, y) === 255;
  const maske = new Set();
  if (regel.versatz) {
    const [dx, dy] = regel.versatz;
    for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
      if (deckend(x, y) && !deckend(x + dx, y + dy)) maske.add(`${x + dx},${y + dy}`);
    }
  } else if (regel.gebaeude) {
    const [w, h, v] = regel.gebaeude;
    for (let y = v; y < h + v; y++) for (let x = v; x < w + v; x++) if (x >= w || y >= h) maske.add(`${x},${y}`);
  }
  let sichtbar = 0, abgeschnitten = 0, fehlt = 0, zuviel = 0;
  for (const k of maske) {
    const [x, y] = k.split(',').map(Number);
    if (!img.inside(x, y)) { abgeschnitten++; continue; }
    sichtbar++;
    if (img.alpha(x, y) !== SHADOW_ALPHA) fehlt++;
  }
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    if (img.alpha(x, y) === SHADOW_ALPHA && !maske.has(`${x},${y}`)) zuviel++;
  }
  return { voll: maske.size, sichtbar, abgeschnitten, fehlt, zuviel };
}

/**
 * Nahtprüfung: Jeder Farbübergang über die Kachelnaht (letzte → erste Spalte bzw. Zeile) muss auch im Inneren der
 * Kachel in derselben Achse vorkommen. So entstehen beim Kacheln keine neuen Kanten; planmäßige Fugen am Rand
 * (Platten, Pflaster) sind zulässig, weil dieselben Übergänge auch innen auftreten. Gleiche Farben gelten nie als Kante.
 */
export function naht(img, achse) {
  const key = (a, b) => {
    const ka = a.slice(0, 3).join(','), kb = b.slice(0, 3).join(',');
    return ka === kb ? 'gleich' : `${ka}>${kb}`;
  };
  const innen = new Set(['gleich']), rand = [];
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const [nx, ny] = achse === 'x' ? [(x + 1) % img.w, y] : [x, (y + 1) % img.h];
    const k = key(img.rgba(x, y), img.rgba(nx, ny));
    if (achse === 'x' ? x === img.w - 1 : y === img.h - 1) rand.push(k); else innen.add(k);
  }
  const neu = rand.filter((k) => !innen.has(k)).length;
  return { neu, n: rand.length };
}
