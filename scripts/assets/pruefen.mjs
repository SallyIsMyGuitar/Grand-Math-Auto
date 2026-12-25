#!/usr/bin/env node
/**
 * Automatisierte Asset-Prüfung (Prüfliste Punkte 1–5 aus docs/grafik/ASSET_PRODUCTION.md 4.5, Grundfassung GRAFIK-04.1).
 *
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/pruefen.mjs [--ziel <ordner> [--ausgabe]] [--bericht <neue datei.md>]
 * Liest nur; --bericht legt den Bericht als neue Datei an (vorhandene Dateien werden nicht überschrieben, GR-54).
 * Zwei Prüfumfänge (GR-55):
 * - Manifestprüfung (Standard, auch für das Repository): 22 Manifest-Assets, Bestand art/src/, beide Palettendateien.
 * - Vollständige Ausgabevalidierung (--ausgabe, nur mit --ziel; verbindlich in erzeugen.mjs und serie/erzeugen.mjs):
 *   zusätzlich der gesamte Ordner gegen den Sollbestand aus sollbestand.mjs (52 Dateien) bzw. mit --manifest serie
 *   aus serie/sollbestand.mjs (224 Dateien einschließlich art/atlas, GR-57). Zwei Phasen (GR-56):
 *   Phase 1 Strukturprüfung nur mit lstat und Begehung echter Ordner, ohne Inhalte zu lesen: fehlende und
 *   unerwartete Einträge, Symlinks (nicht verfolgt), FIFOs, Sockets, Gerätedateien und Ordner statt Datei werden mit
 *   Pfad und Typ benannt. Bei einem Strukturfehler Exit 1 ohne jede Inhaltsprüfung.
 *   Phase 2 Inhaltsprüfung (PNG- und GIF-Signaturen, Manifest-Assets, Palettendateien) nur nach bestandener Phase 1.
 *   Ein Bericht (--bericht) innerhalb des geprüften Ausgabeordners wird vorab abgelehnt (GR-56).
 *   Eine Bestandsprüfung erkennt keine beliebige inhaltliche Änderung der Referenzausgaben; dafür dient der
 *   Bytevergleich der Produktionsregression (regression.mjs). Grenze: Gleichzeitiger Austausch von Pfadbestandteilen
 *   während der Prüfung ist nicht atomar abgesichert (stabile Einträge vor der Validierung, GR-56).
 * - Auch die Manifestprüfung liest eine Datei nur, wenn jeder Pfadbestandteil unterhalb der Prüfwurzel ein echter
 *   Ordner und die Datei selbst regulär ist (zugang()); sonst Befund mit Pfad und Typ statt Inhaltszugriff.
 * Prüft je Asset aus manifest.mjs: Maße, nur Palettenfarben, Alpha nur 0/255 (Schattenpixel: N0 mit 35 %),
 * Dateiname nach Namensregel, nahtlose Kacheln und Kachelgruppen 2 × 2, Nachbarkanten im Dach-Kachelsatz,
 * Außenrand in Konturfarbe, Ankerpunkt mit exaktem Begrenzungsrahmen, bei Porträts Farbobergrenze und
 * isolierte Einzelpixel. Zusätzlich: Palettendatei vollständig (45 Farben, keine Reserve belegt).
 * Exit-Code 1 bei einem Fehler, 2 bei fehlendem ImageMagick.
 */
import { closeSync, lstatSync, openSync, readFileSync, readSync, readdirSync, realpathSync } from 'node:fs';
import { basename, dirname, join, resolve, relative } from 'node:path';
import { Img, neueDatei } from './lib/image.mjs';
import { PALETTE, PALETTE_GPL, RGB_TO_ID, SHADOW_ALPHA } from './lib/palette.mjs';
import * as STANDARD from './manifest.mjs';
import { PALETTENDATEIEN, SOLLBESTAND as SOLL_STANDARD } from './sollbestand.mjs';
import { dachBelegung } from './grafik-04-1/dach.mjs';
import { gruppenNaht, naht, pruefeDachNachbarn, randLinien, schattenAnalyse } from './lib/regeln.mjs';
import { ROOT, fehlerAbfangen, liegtIn } from './lib/pfade.mjs';

fehlerAbfangen();
// Prüfwurzel: Repository oder ein Zielordner der Erzeugung (--ziel, z. B. aus regression.mjs)
const zi = process.argv.indexOf('--ziel');
const BASIS = zi > 0 ? resolve(process.cwd(), process.argv[zi + 1]) : ROOT;
// Manifest: Standard GRAFIK-04.1 (freigegebene Referenzassets); --manifest serie prüft die Serienproduktion
// GRAFIK-04.2 (eigenes Verzeichnis art/serie/, nicht freigegeben). Ohne Angabe ist das Verhalten unverändert.
const mi = process.argv.indexOf('--manifest');
const SERIE = mi > 0 && process.argv[mi + 1] === 'serie';
const MOD = SERIE ? await import('./serie/manifest.mjs') : STANDARD;
// Sollbestand der vollständigen Ausgabevalidierung: Referenzproduktion bzw. Serie (GR-55, GR-57)
const SOLLBESTAND = SERIE ? (await import('./serie/sollbestand.mjs')).SOLLBESTAND : SOLL_STANDARD;
const TITEL = MOD.TITEL || '# Prüfbericht GRAFIK-04.1 bis 04.1.9 (automatisch erzeugt)';
const MANIFEST = MOD.MANIFEST;
const BESTAND = MOD.BESTAND || 'art/src';
const PALETTE_PRUEFEN = MOD.PALETTE_PRUEFEN !== false;
const AUSGABE = process.argv.includes('--ausgabe');
if (AUSGABE && zi < 0) throw new Error('--ausgabe prüft einen Ausgabeordner und verlangt --ziel <ordner>.');

// ---- Gemeinsame Strukturfunktionen (GR-56): nur lstat und Begehung echter Ordner, keine Inhalte, kein Symlink ----
const st = (p) => { try { return lstatSync(p); } catch { return null; } };
/** Typbezeichnung eines lstat-Ergebnisses. */
const typ = (s) => s.isFile() ? 'Datei' : s.isDirectory() ? 'Ordner' : s.isSymbolicLink() ? 'Symlink' : s.isFIFO() ? 'FIFO'
  : s.isSocket() ? 'Socket' : s.isBlockDevice() || s.isCharacterDevice() ? 'Gerätedatei' : 'unbekannter Typ';
/**
 * Prüft, ob rel (relativ zu BASIS) gefahrlos gelesen bzw. begangen werden kann: jeder Pfadbestandteil unterhalb von
 * BASIS ein echter Ordner, das Ziel eine reguläre Datei (ordner: ein echter Ordner, GR-58). Liefert null oder die
 * Diagnose mit Pfad und Typ.
 */
function zugang(rel, ordner = false) {
  const teile = rel.split('/');
  for (let k = 1; k <= teile.length; k++) {
    const r = teile.slice(0, k).join('/'), s = st(join(BASIS, r)), letzter = k === teile.length;
    if (!s) return `fehlt: ${r}`;
    if (s.isSymbolicLink()) return `Symlink (nicht verfolgt): ${r}`;
    if (letzter && !ordner ? !s.isFile() : !s.isDirectory()) return `${letzter && !ordner ? 'keine reguläre Datei' : 'kein Ordner'} (${typ(s)}): ${r}`;
  }
  return null;
}
/** Begeht echte Ordner unterhalb von d (lstat); besuch(rel, stat) liefert true, wenn ein Ordner betreten werden soll. */
function begehe(d, besuch, fehler) {
  let namen;
  try { namen = readdirSync(d).sort(); } catch (e) { fehler.push(`nicht lesbar (${e.code || e.message}): ${relative(BASIS, d) || '.'}`); return; }
  for (const n of namen) {
    const p = join(d, n), s = st(p);
    if (!s) fehler.push(`nicht lesbar: ${relative(BASIS, p)}`);
    else if (besuch(relative(BASIS, p), s) && s.isDirectory()) begehe(p, besuch, fehler);
  }
}

// ---- Bericht innerhalb des geprüften Ausgabeordners vorab ablehnen (GR-56) ----
const bi = process.argv.indexOf('--bericht');
const BERICHT = bi > 0 ? resolve(process.cwd(), process.argv[bi + 1] ?? '') : null;
if (BERICHT && AUSGABE) {
  const kanon = (p) => { try { return realpathSync.native(p); } catch { return null; } };
  const kBasis = kanon(BASIS), kEltern = kanon(dirname(BERICHT));
  const kandidaten = [BERICHT, ...(kEltern ? [join(kEltern, basename(BERICHT))] : [])];
  if (kandidaten.some((p) => liegtIn(BASIS, p) || (kBasis && liegtIn(kBasis, p)))) { // ganze Pfadbestandteile (GR-58)
    throw new Error(`Bericht abgelehnt: ${BERICHT} liegt im geprüften Ausgabeordner ${BASIS} (wäre ein zusätzlicher Eintrag im validierten Bestand). Bericht außerhalb der Ausgabe ablegen; nichts geprüft, nichts geschrieben.`);
  }
}
/** Gibt den Bericht aus, legt ihn ggf. neu an (GR-54) und beendet den Prozess. */
function abschluss(zeilen, code) {
  if (BERICHT) { // nur neu anlegen (GR-54); Elternordner aufgelöst, damit Symlinks oberhalb (z. B. /var) zulässig bleiben
    let eltern;
    try { eltern = realpathSync.native(dirname(BERICHT)); } catch (e) { throw new Error(`Bericht nicht geschrieben: Ordner ${dirname(BERICHT)} nicht vorhanden (${e.code || e.message}).`); }
    neueDatei(join(eltern, basename(BERICHT)), zeilen.join('\n'));
  }
  console.log(zeilen.join('\n'));
  console.log(`Geprüfter Ordner: ${BASIS} (${AUSGABE ? 'vollständige Ausgabevalidierung' : 'Manifestprüfung'})`);
  process.exit(code);
}

// ---- Phase 1 (GR-56): vollständige Strukturprüfung der Ausgabe gegen den Sollbestand, ohne Inhalte zu lesen ----
const ausgabeFehler = [];
if (AUSGABE) {
  const soll = new Set(SOLLBESTAND), ordner = new Set(SOLLBESTAND.flatMap((f) => f.split('/').slice(0, -1).map((_, k, t) => t.slice(0, k + 1).join('/'))));
  const wurzel = st(BASIS), gesehen = new Set(), gemeldet = [];
  if (!wurzel || !wurzel.isDirectory()) ausgabeFehler.push(`Ausgabeordner fehlt oder ist kein Ordner (${wurzel ? typ(wurzel) : 'fehlt'}): ${BASIS}`);
  else {
    begehe(BASIS, (r, s) => {
      gesehen.add(r);
      const melde = (t) => { ausgabeFehler.push(t); gemeldet.push(r); return false; };
      if (s.isSymbolicLink()) return melde(`Symlink (nicht verfolgt): ${r}`);
      if (s.isDirectory()) return ordner.has(r) || melde(soll.has(r) ? `keine reguläre Datei (Ordner): ${r}` : `unerwarteter Ordner: ${r}`);
      if (!s.isFile()) return melde(soll.has(r) || ordner.has(r) ? `keine reguläre Datei (${typ(s)}): ${r}` : `unzulässiger Dateityp (${typ(s)}): ${r}`);
      if (ordner.has(r)) return melde(`kein Ordner (Datei): ${r}`);
      if (!soll.has(r)) melde(`unerwartete Datei: ${r}`);
      return false;
    }, ausgabeFehler);
    // fehlende Einträge; unterhalb eines bereits gemeldeten Eintrags (z. B. Symlink statt Ordner) nicht doppelt gemeldet
    for (const f of SOLLBESTAND) if (!gesehen.has(f) && !gemeldet.some((g) => f.startsWith(`${g}/`))) ausgabeFehler.push(`fehlt: ${f}`);
  }
  if (ausgabeFehler.length) {
    abschluss([
      MOD.TITEL || '# Prüfbericht GRAFIK-04.1 (automatisch erzeugt)',
      '',
      `**Ergebnis:** **Fehler:** Strukturprüfung nicht bestanden (${ausgabeFehler.length} Fehler) – keine Inhaltsprüfung durchgeführt (GR-56)`,
      '',
      `**Ausgabebestand (${SOLLBESTAND.length} erwartete Dateien):** **Fehler:** ${ausgabeFehler.join('; ')}`,
      '',
    ], 1);
  }
}

// ---- Phase 2: Inhaltsprüfung, in der Ausgabevalidierung erst nach bestandener Strukturprüfung; in der
// Manifestprüfung wird jede Datei vor dem Lesen über zugang() geprüft ----
if (AUSGABE) {
  const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const GIF = [Buffer.from('GIF87a'), Buffer.from('GIF89a')];
  for (const f of SOLLBESTAND.filter((x) => x.endsWith('.png') || x.endsWith('.gif'))) {
    const kopf = Buffer.alloc(8), fd = openSync(join(BASIS, f), 'r');
    try { readSync(fd, kopf, 0, 8, 0); } finally { closeSync(fd); }
    if (f.endsWith('.png') ? !kopf.equals(PNG) : !GIF.some((g) => kopf.subarray(0, 6).equals(g))) ausgabeFehler.push(`keine ${f.endsWith('.png') ? 'PNG' : 'GIF'}-Datei: ${f}`);
  }
}

const NAME = /^(zh|shared)_[a-z0-9]+(-[a-z0-9]+)*_[a-z0-9]+(-[a-z0-9]+)*_[a-z0-9]+(-[a-z0-9]+)*$/;
const ergebnisse = [];

for (const m of MANIFEST) {
  const fehler = [], hinweise = [];
  const pfad = join(BASIS, m.pfad), z = zugang(m.pfad);
  if (z) { ergebnisse.push({ m, fehler: [z.startsWith('fehlt: ') ? 'Datei fehlt' : z], hinweise, farben: 0 }); continue; }
  let img;
  try { img = Img.read(pfad); } catch (e) { ergebnisse.push({ m, fehler: [e.message.replace(BASIS + '/', '')], hinweise, farben: 0 }); continue; }
  if (img.w !== m.w || img.h !== m.h) fehler.push(`Maß ${img.w} × ${img.h} statt ${m.w} × ${m.h}`);
  if (!NAME.test(m.id) || !m.pfad.endsWith(`/${m.id}.png`)) fehler.push('Dateiname verletzt die Namensregel');
  const farben = new Set();
  let fremd = 0, halb = 0, schatten = 0, transparent = 0;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const [r, g, b, a] = img.rgba(x, y);
    if (a === 0) { transparent++; continue; }
    const id = RGB_TO_ID.get([r, g, b].join(','));
    if (a === SHADOW_ALPHA && id === 'N0') { schatten++; continue; }
    if (a !== 255) { halb++; continue; }
    if (!id) fremd++; else farben.add(id);
  }
  if (fremd) fehler.push(`${fremd} Pixel außerhalb der Palette`);
  if (halb) fehler.push(`${halb} halbtransparente Pixel (nicht Schatten)`);
  if (m.art === 'kachelsatz') {
    const t = m.kachelsatz.t, leer = new Set(m.kachelsatz.leer.map(([i, j]) => `${i},${j}`));
    for (let j = 0; j < img.h / t; j++) for (let i = 0; i < img.w / t; i++) {
      let opak = 0, sichtbar = 0;
      for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) {
        const a = img.alpha(i * t + x, j * t + y);
        if (a === 255) opak++;
        if (a !== 0) sichtbar++;
      }
      if (leer.has(`${i},${j}`)) { if (sichtbar) fehler.push(`Leere Zelle (${i}, ${j}): ${sichtbar} Pixel mit Alpha > 0 (verlangt: vollständig Alpha 0)`); }
      else if (opak !== t * t) fehler.push(`Zelle (${i}, ${j}): ${opak} deckende Pixel statt ${t * t}`);
    }
    if (img.w % t || img.h % t) fehler.push('Kachelsatz nicht auf dem 16-px-Raster');
    if (m.kachelsatz.kompositionen) {
      const kompositionen = m.kachelsatz.kompositionen.map((k) => ({ id: k.id, belegung: k.belegung || dachBelegung(k.w, k.h), freigabe: k.freigabe || [] }));
      const r = pruefeDachNachbarn(img, t, kompositionen, m.kachelsatz.ausnahmen || []);
      fehler.push(...r.fehler);
      hinweise.push(r.hinweis);
    }
  }
  if (m.art === 'kachel' || m.art === 'deckend') {
    if (transparent || schatten) fehler.push(`${transparent + schatten} nicht deckende Pixel in deckendem Asset`);
  }
  if (m.art === 'schatten' && farben.size) fehler.push('Schattenasset enthält deckende Pixel');
  if (m.maxFarben && farben.size > m.maxFarben) fehler.push(`${farben.size} Farben, höchstens ${m.maxFarben} zulässig`);
  if (m.minFarben && farben.size < m.minFarben) fehler.push(`${farben.size} Farben, mindestens ${m.minFarben} verlangt`);
  if (m.maxFarben) {
    // Pixelraster: keine isolierten Einzelpixel außer Kontur N0 (Rauschen/Kantenglättung)
    let einzel = 0;
    for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
      const c = img.rgba(x, y).slice(0, 3).join(',');
      if (RGB_TO_ID.get(c) === 'N0') continue;
      let gleich = false;
      for (let dy = -1; dy <= 1 && !gleich; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!(dx || dy)) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= img.w || ny >= img.h) continue;
        if (img.rgba(nx, ny).slice(0, 3).join(',') === c) { gleich = true; break; }
      }
      if (!gleich) einzel++;
    }
    (einzel ? fehler : hinweise).push(`${einzel} isolierte Einzelpixel${einzel ? '' : ' – sauberes Pixelraster'}; ${farben.size} Farben`);
  }
  if (m.art === 'sprite' && !schatten) hinweise.push('kein Schlagschatten');
  // Schattengeometrie je Assettyp (GRAFIK-R03, GRAFIK-N03): vollständige Maske einschließlich der Pixel außerhalb
  // des Bildrahmens; sichtbarer Teil exakt verglichen, Beschnitt nur bei Figuren (schattenBeschnitt) zulässig
  const regel = m.schattenVersatz ? { versatz: m.schattenVersatz } : m.schattenGebaeude ? { gebaeude: m.schattenGebaeude } : null;
  let schattenWerte = null;
  if (regel) {
    const s = schattenAnalyse(img, regel);
    schattenWerte = s;
    if (s.zuviel || s.fehlt) fehler.push(`Schattengeometrie: ${s.zuviel} Schattenpixel außerhalb, ${s.fehlt} fehlende Schattenpixel (Soll sichtbar ${s.sichtbar})`);
    if (s.abgeschnitten && !m.schattenBeschnitt) fehler.push(`Schattenbeschnitt unzulässig: ${s.abgeschnitten} von ${s.voll} Schattenpixeln liegen außerhalb des Bildrahmens`);
    if (!s.zuviel && !s.fehlt) {
      hinweise.push(`Schattengeometrie exakt: Maske ${s.voll}, sichtbar ${s.sichtbar}, abgeschnitten ${s.abgeschnitten}${s.abgeschnitten && m.schattenBeschnitt ? ' (regelkonformer Beschnitt am Figurenrahmen)' : ''}`);
    }
  } else if (schatten && m.art !== 'kachel' && m.art !== 'deckend') {
    fehler.push(`${schatten} Schattenpixel ohne Schattenregel im Manifest`);
  }
  if (m.art === 'kachel' && m.naht) {
    for (const achse of m.naht) {
      const { neu, n } = naht(img, achse);
      (neu === 0 ? hinweise : fehler).push(`Naht ${achse}: ${neu} von ${n} Übergängen nur an der Naht${neu === 0 ? ' – nahtlos' : ' – sichtbare Naht'}`);
    }
    fehler.push(...randLinien(img, img.w, m.naht));
  }
  if (m.rand) {
    // Außenrand: deckende Pixel, die an Transparenz, Schatten oder Bildrand grenzen, müssen Konturfarbe haben
    let falsch = 0;
    const deckend = (x, y) => x >= 0 && y >= 0 && x < img.w && y < img.h && img.alpha(x, y) === 255;
    for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
      if (!deckend(x, y)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => deckend(x + dx, y + dy))) continue;
      const [r, g, b] = img.rgba(x, y);
      if (!m.rand.includes(RGB_TO_ID.get([r, g, b].join(',')))) falsch++;
    }
    if (falsch) fehler.push(`${falsch} Randpixel ohne Konturfarbe (${m.rand.join('/')})`);
  }
  if (m.anker) {
    const [ax, ay] = m.anker;
    if (img.alpha(ax, ay) !== 255) fehler.push(`Ankerpunkt (${ax}, ${ay}) liegt nicht auf der Figur`);
    let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
    for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.alpha(x, y) === 255) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    const ist = [x0, y0, x1, y1];
    if (m.rahmen && ist.join() !== m.rahmen.join()) fehler.push(`Begrenzungsrahmen [${ist}] statt [${m.rahmen}] (Lage gegenüber dem Anker verändert)`);
    const mitte = [(x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2];
    for (const [k, a, mm] of [['x', ax, mitte[0]], ['y', ay, mitte[1]]]) {
      if ((m.ankerMitte || '').includes(k) && Math.abs(a - mm) > 1) fehler.push(`Anker ${k} = ${a}, Rahmenmitte ${mm} (Abweichung > 1 px)`);
    }
    if (!m.rahmen) fehler.push('Kein Soll-Begrenzungsrahmen im Manifest');
    else hinweise.push(`Anker (${ax}, ${ay}), Rahmen [${ist}]`);
  }
  ergebnisse.push({ m, fehler, hinweise, farben: farben.size, schatten, schattenWerte });
}

// Kachelgruppen 2 × 2 (GRAFIK-R02): zulässig sind nur Übergänge im Inneren der Einzelkacheln. Innere Grenzen
// (v1|v2, v3|v4, v1/v3, v2/v4) und äußere Grenzen (Umbruch des Verbunds) werden getrennt dagegen geprüft.
for (const name of [...new Set(MANIFEST.filter((m) => m.gruppe).map((m) => m.gruppe))]) {
  const teile = MANIFEST.filter((m) => m.gruppe === name);
  const e1 = ergebnisse.find((e) => e.m === teile[0]);
  if (teile.length !== 4 || teile.some((m) => zugang(m.pfad))) { e1.fehler.push(`Kachelgruppe ${name} unvollständig`); continue; }
  let kacheln;
  try { kacheln = teile.map((m) => Img.read(join(BASIS, m.pfad))); } catch { continue; }
  if (kacheln.some((k) => k.w !== 16 || k.h !== 16)) continue;
  const g = new Img(32, 32);
  kacheln.forEach((k, i) => g.blit(k, (i % 2) * 16, Math.floor(i / 2) * 16));
  const erg = gruppenNaht(g, 16);
  for (const [art, achse, neu, n] of erg) {
    (neu === 0 ? e1.hinweise : e1.fehler).push(`Gruppe ${art} Grenze ${achse}: ${neu} von ${n} Übergängen nicht im Kachelinneren${neu === 0 ? ' – nahtlos' : ' – sichtbare Naht'}`);
  }
  for (const r of randLinien(g, 16, 'xy')) e1.fehler.push(r);
}

// Bestandsabgleich (GRAFIK-R05): jede Datei unter art/src/ (Serie: art/serie/) muss im Manifest stehen und umgekehrt; Begehung ohne
// Symlinks zu folgen (GR-56). Vor der Begehung wird jeder Pfadbestandteil des Bestands (z. B. art, art/serie) über
// zugang() geprüft (GR-58): ein Symlink an einem Elternordner wird nie verfolgt. Ein fehlender Bestand meldet die Manifestprüfung.
const bestandFehler = [];
{
  const soll = new Set(MANIFEST.map((m) => m.pfad)), src = join(BASIS, BESTAND), z = zugang(BESTAND, true);
  if (z && !z.startsWith('fehlt: ')) bestandFehler.push(z);
  else if (!z) begehe(src, (r, x) => {
    if (x.isDirectory()) return true;
    if (x.isSymbolicLink()) bestandFehler.push(`Symlink (nicht verfolgt): ${r}`);
    else if (!x.isFile()) bestandFehler.push(`unzulässiger Dateityp (${typ(x)}): ${r}`);
    else if (!soll.has(r)) bestandFehler.push(`nicht im Manifest: ${r}`);
    return false;
  }, bestandFehler);
}

// Palettendateien: PNG (45 × 1, Palette v2) und GPL (Format, Farbwerte und Reihenfolge exakt, GR-55)
const palFehler = [];
// Serie (--manifest serie): Palettendateien gehören zum freigegebenen Bestand (art/palette) und werden dort geprüft
if (PALETTE_PRUEFEN) {
  const gplPfad = join(BASIS, PALETTENDATEIEN.gpl), gplZugang = zugang(PALETTENDATEIEN.gpl);
  if (gplZugang) palFehler.push(gplZugang.startsWith('fehlt: ') ? 'GPL-Palettendatei fehlt' : `GPL-Palettendatei: ${gplZugang}`);
  else if (readFileSync(gplPfad, 'utf8') !== PALETTE_GPL) {
    const ist = readFileSync(gplPfad, 'utf8').split('\n'), sollZ = PALETTE_GPL.split('\n');
    const k = sollZ.findIndex((z, n) => ist[n] !== z);
    palFehler.push(`GPL-Palettendatei weicht von Palette v2 ab (Zeile ${(k < 0 ? sollZ.length : k) + 1})`);
  }
  const palPfad = join(BASIS, PALETTENDATEIEN.png), palZugang = zugang(PALETTENDATEIEN.png);
  if (palZugang) palFehler.push(palZugang.startsWith('fehlt: ') ? 'Palettendatei fehlt' : `Palettendatei: ${palZugang}`);
  else {
    const p = Img.read(palPfad);
    if (p.w !== 45 || p.h !== 1) palFehler.push(`Palettendatei ${p.w} × ${p.h} statt 45 × 1`);
    const ids = new Set();
    for (let x = 0; x < p.w; x++) { const [r, g, b] = p.rgba(x, 0); ids.add(RGB_TO_ID.get([r, g, b].join(','))); }
    if (ids.size !== PALETTE.length || ids.has(undefined)) palFehler.push('Palettendatei weicht von Palette v2 ab');
  }
}

const alle = ergebnisse.flatMap((e) => e.fehler).length + palFehler.length + bestandFehler.length + ausgabeFehler.length;
const zeilen = [
  TITEL,
  '',
  'Erzeugt mit `node scripts/assets/pruefen.mjs --bericht …`. Prüfliste Punkte 1–5 (Palette, Maße, Alpha, Dateiname, nahtlose Kacheln und Kachelgruppen 2 × 2, Randlinien-Heuristik ab 8 px) sowie aus den Kompositionen abgeleitete Dachnachbarschaften mit exakt eingefrorenen, je Komposition freigegebenen Ausnahmen, Schattenmasken (vollständig, sichtbar, abgeschnitten; Beschnitt nur bei Figuren zulässig), Konturrand, Ankerpunkt mit Begrenzungsrahmen, Bestandsabgleich und – bei Porträts – Farbgrenzen 16–24 und isolierte Einzelpixel. Die Sichtprüfung (Punkte 6–11) ist nicht Teil dieses Berichts.',
  '',
  `**Ergebnis:** ${alle === 0 ? 'bestanden' : `${alle} Fehler`} · ${ergebnisse.length} Assets · Palettendatei ${!PALETTE_PRUEFEN ? 'nicht Teil dieses Bestands (art/palette, Standardprüfung)' : palFehler.length ? `**Fehler:** ${palFehler.join('; ')}` : 'in Ordnung (45 Farben, Reserve unbelegt)'} · Bestand ${BESTAND}/ ${bestandFehler.length ? `**Fehler:** ${bestandFehler.join('; ')}` : 'deckungsgleich mit dem Manifest'}`,
  '',
  ...(AUSGABE ? [`**Ausgabebestand (${SOLLBESTAND.length} erwartete Dateien):** ${ausgabeFehler.length ? `**Fehler:** ${ausgabeFehler.join('; ')}` : 'vollständig, keine unerwarteten Einträge, keine Symlinks'}`, ''] : []),
  '| ID | Bezug | Datei | Maß | Farben | Schattenpixel | Ergebnis | Hinweise |',
  '|---|---|---|---|---|---|---|---|',
  ...ergebnisse.map(({ m, fehler, hinweise, farben, schatten }) =>
    `| ${m.id} | ${m.ref} | \`${m.pfad}\` | ${m.w} × ${m.h} | ${farben} | ${schatten ?? 0} | ${fehler.length ? `**Fehler:** ${fehler.join('; ')}` : 'bestanden'} | ${hinweise.join('; ') || '–'} |`),
  '',
];
abschluss(zeilen, alle === 0 ? 0 : 1);
