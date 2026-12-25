/**
 * Minimales RGBA-Rasterbild für die Asset-Skripte. Lesen und Schreiben von PNG über das vorhandene ImageMagick
 * (convert/identify); keine eigene PNG-Bibliothek, keine npm-Abhängigkeit (AP-E04).
 */
import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, parse, sep } from 'node:path';
import { C, SHADOW_ALPHA } from './palette.mjs';
import { ANGELEGT } from './ausgabe.mjs';

/**
 * ImageMagick-Version, mit der der eingecheckte Bestand erzeugt ist (Ubuntu 24.04, Paketstand in docs/grafik/ASSET_PRODUCTION.md 12.6).
 * Bytegleichheit gilt nur für diese Version; andere 6er-Versionen kodieren GIF anders, bei gleichen Pixeln.
 */
export const REFERENZ_IMAGEMAGICK = '6.9.12-98';

/**
 * Aufruf eines ImageMagick-Werkzeugs (convert, identify). Fehlt ImageMagick, endet das Skript mit einer
 * verständlichen Meldung statt eines Stacktraces (GRAFIK-04.1.4); ein bereits angelegter Ausgabeordner wird genannt.
 * ImageMagick schreibt nie selbst in Dateien (GR-55): Ausgabe nur über stdout („…:-“), kein „-write“. Dateien
 * entstehen ausschließlich über neueDatei().
 */
export function im(werkzeug, args, opts = {}) {
  if (args.includes('-write') || (werkzeug === 'convert' && args.at(-1) !== '-version' && !/(^|:)-$/.test(args.at(-1)))) {
    throw new Error(`ImageMagick darf nur über stdout ausgeben (Ausgabe „${args.at(-1)}“); Dateien nur über neueDatei().`);
  }
  try {
    return execFileSync(werkzeug, args, opts);
  } catch (e) {
    if (e.code === 'ENOENT') {
      console.error(`Fehler: ImageMagick-Werkzeug „${werkzeug}“ nicht gefunden. Die Asset-Skripte benötigen ImageMagick 6 (convert, identify) im PATH, z. B. „sudo apt-get install imagemagick“ bzw. „brew install imagemagick“.`);
      for (const a of ANGELEGT) console.error(`Bereits angelegter Ausgabeordner bleibt erhalten: ${a}`);
      process.exit(2);
    }
    throw e;
  }
}

export class Img {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.d = new Uint8Array(w * h * 4);
  }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  /** Setzt einen Pixel in Palettenfarbe (id) oder transparent (null). */
  set(x, y, id) {
    if (!this.inside(x, y)) return;
    const i = (y * this.w + x) * 4;
    if (id === null) { this.d[i + 3] = 0; return; }
    const c = C[id];
    if (!c) throw new Error(`Keine Palettenfarbe: ${id}`);
    this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = 255;
  }
  /** Schattenpixel (N0, 35 %), nur auf transparentem Grund. */
  shadow(x, y) {
    if (!this.inside(x, y)) return;
    const i = (y * this.w + x) * 4;
    if (this.d[i + 3] !== 0) return;
    const c = C.N0;
    this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = SHADOW_ALPHA;
  }
  rgba(x, y) { const i = (y * this.w + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]]; }
  alpha(x, y) { return this.inside(x, y) ? this.d[(y * this.w + x) * 4 + 3] : 0; }
  rect(x, y, w, h, id) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, id); }
  /** Kopiert ein Bild (deckende und Schattenpixel) mit Alpha-Mischung an (dx, dy). */
  blit(src, dx, dy) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const [r, g, b, a] = src.rgba(x, y);
      if (a === 0 || !this.inside(dx + x, dy + y)) continue;
      const i = ((dy + y) * this.w + dx + x) * 4;
      if (a === 255) { this.d[i] = r; this.d[i + 1] = g; this.d[i + 2] = b; this.d[i + 3] = 255; continue; }
      const t = a / 255, ia = this.d[i + 3] / 255, oa = t + ia * (1 - t);
      for (const [k, v] of [[0, r], [1, g], [2, b]]) this.d[i + k] = Math.round((v * t + this.d[i + k] * ia * (1 - t)) / oa);
      this.d[i + 3] = Math.round(oa * 255);
    }
  }
  /** Ganzzahlige Vergrößerung (Nearest-Neighbor). */
  scale(f) {
    const o = new Img(this.w * f, this.h * f);
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
      const s = ((Math.floor(y / f) * this.w) + Math.floor(x / f)) * 4, t = (y * o.w + x) * 4;
      o.d[t] = this.d[s]; o.d[t + 1] = this.d[s + 1]; o.d[t + 2] = this.d[s + 2]; o.d[t + 3] = this.d[s + 3];
    }
    return o;
  }
  /**
   * Schreibt PNG (RGBA 8 Bit, ohne Zeitstempel und Metadaten) über ImageMagick nach stdout und dann über
   * neueDatei() (GR-54/GR-55): Eine vorhandene Datei wird nie überschrieben, sondern führt zum Abbruch mit Pfad.
   */
  write(path) {
    neueDatei(path, this.png());
  }
  /** PNG-Bytes (RGBA 8 Bit, ohne Zeitstempel und Metadaten) über ImageMagick-stdout, ohne Datei. */
  png() {
    return im('convert', ['-size', `${this.w}x${this.h}`, '-depth', '8', 'rgba:-', '-strip',
      '-define', 'png:exclude-chunks=date,time', '-define', 'png:compression-level=9', 'PNG32:-'], { input: Buffer.from(this.d), maxBuffer: 1 << 28 });
  }
  /** Liest PNG über ImageMagick als RGBA. */
  static read(path) {
    let w, h, raw;
    try {
      [w, h] = im('identify', ['-format', '%w %h', `${path}[0]`], { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim().split(' ').map(Number);
      raw = im('convert', [path, '-depth', '8', 'rgba:-'], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e) {
      throw new Error(`PNG nicht lesbar (beschädigt oder kein Bild): ${path}`, { cause: e });
    }
    if (!(w > 0 && h > 0) || raw.length !== w * h * 4) throw new Error(`PNG nicht lesbar (unerwartete Größe): ${path}`);
    const img = new Img(w, h);
    img.d.set(raw.subarray(0, w * h * 4));
    return img;
  }
}

/**
 * Einziger Schreibweg der Asset-Skripte (GR-54/GR-55): legt die Datei nur neu an (Flag „wx“); vorhandene Dateien
 * und Symlinks am Ziel bleiben unangetastet, der Fehler nennt den Pfad. Fehlende Elternordner legt ordner() an.
 */
export function neueDatei(path, inhalt) {
  ordner(dirname(path));
  try {
    writeFileSync(path, inhalt, { flag: 'wx' });
  } catch (e) {
    throw new Error(e.code === 'EEXIST' ? `Datei existiert bereits, nicht überschrieben: ${path}` : `Datei nicht geschrieben (${e.code || e.message}): ${path}`);
  }
}

/**
 * Legt den Ordner p samt fehlender Elternordner einzeln an, ohne Symlinks zu folgen (GR-55). Jeder vorhandene
 * Bestandteil des absoluten Pfads muss ein echter Ordner sein (lstat): Ein Symlink, eine Datei oder ein anderer Typ
 * bricht mit Pfad ab, nichts wird verändert. Ausgabeordner sind kanonisch angelegt (lib/ausgabe.mjs); legitime
 * Symlinks oberhalb (z. B. /var unter macOS) sind dort bereits aufgelöst.
 */
export function ordner(p) {
  let d = parse(p).root;
  for (const teil of p.slice(d.length).split(sep).filter(Boolean)) {
    d = join(d, teil);
    let st;
    try { st = lstatSync(d); } catch (e) {
      if (e.code !== 'ENOENT') throw new Error(`Ordner nicht prüfbar (${e.code || e.message}): ${d}`);
      try { mkdirSync(d); } catch (e2) { throw new Error(`Ordner nicht angelegt (${e2.code || e2.message}): ${d}`); }
      continue;
    }
    if (!st.isDirectory()) throw new Error(`${st.isSymbolicLink() ? 'Symlink' : 'Kein Ordner'} im Ausgabepfad, nichts geschrieben: ${d}`);
  }
}

/** Deterministischer Zufallsgenerator (mulberry32), damit jeder Lauf dieselben Pixel liefert. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Zeichnet ein Pixelraster aus Zeichenketten; legend: Zeichen → Paletten-ID, '.' bleibt transparent. */
export function fromRows(rows, legend) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length));
  const img = new Img(w, h);
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.' || ch === ' ') return;
    const id = legend[ch];
    if (!id) throw new Error(`Zeichen ohne Farbe: '${ch}' in Zeile ${y}`);
    img.set(x, y, id);
  }));
  return img;
}

/** Schlagschatten nach Südosten: Silhouette um (dx, dy) versetzt, als N0 mit 35 % unter dem Objekt. */
export function dropShadow(img, dx, dy) {
  const out = new Img(img.w, img.h);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.alpha(x, y) === 255) out.shadow(x + dx, y + dy);
  // Objekt über den Schatten legen
  const res = new Img(img.w, img.h);
  res.blit(out, 0, 0);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.alpha(x, y) === 255) {
    const i = (y * img.w + x) * 4;
    res.d.set(img.d.subarray(i, i + 4), i);
  }
  return res;
}
