/**
 * GRAFIK-04.1.4 (GRAFIK-R01 bis R08) und GRAFIK-04.1.6 (GRAFIK-N01 bis N04): Produktionsregression und
 * Gegenproben der Asset-Pipeline.
 *
 * Alle Läufe arbeiten in isolierten temporären Verzeichnissen; eingecheckte Dateien werden nicht verändert
 * (am Ende per Hash nachgewiesen). Voraussetzung: ImageMagick 6 (convert, identify). Fehlt es, werden die
 * Tests lokal übersprungen und ausdrücklich ausgewiesen. In der CI (GMA_ASSET_TESTS_PFLICHT=1, GRAFIK-04.1.7) werden
 * sie nie übersprungen: Fehlt ImageMagick 6, schlägt die Pflichtprüfung fehl.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const ROOT = join(__dirname, '..', '..');
const SKRIPTE = join(ROOT, 'scripts', 'assets');
const NODE = process.execPath;
/** Erste Zeile von „<werkzeug> -version“, leer wenn das Werkzeug fehlt. */
function version(werkzeug: string) {
  const r = spawnSync(werkzeug, ['-version'], { encoding: 'utf8' });
  return r.status === 0 ? (String(r.stdout).split('\n')[0] ?? '') : '';
}
const VERSIONEN = { convert: version('convert'), identify: version('identify') };
const hatImageMagick = Object.values(VERSIONEN).every((v) => v.startsWith('Version: ImageMagick 6.'));
/** In der CI gesetzt (GRAFIK-04.1.7): Asset-Tests werden nie übersprungen; fehlendes ImageMagick 6 ist ein Fehler. */
const PFLICHT = process.env.GMA_ASSET_TESTS_PFLICHT === '1';
const SKIP_HINWEIS = '[asset-pipeline] ImageMagick 6 nicht verfügbar – Asset-Pipeline-Tests werden ÜBERSPRUNGEN (kein Abnahmenachweis).';
const ZEIT = 120_000;

function lauf(skript: string, args: string[] = [], env: Record<string, string> = {}) {
  const r = spawnSync(NODE, [join(SKRIPTE, skript), ...args], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
    maxBuffer: 1 << 26,
  });
  return { code: r.status, out: `${r.stdout}\n${r.stderr}` };
}

/** Bearbeitet eine PNG-Datei pixelgenau über die Bildbibliothek der Asset-Skripte (keine Mischfarben). */
function pixel(datei: string, punkte: Array<[number, number, string | null | 'schatten']>) {
  const code = `
    import { Img } from ${JSON.stringify(join(SKRIPTE, 'lib', 'image.mjs'))};
    const img = Img.read(process.argv[1]);
    for (const [x, y, v] of JSON.parse(process.argv[2])) {
      if (v === 'schatten') { img.set(x, y, null); img.shadow(x, y); } else img.set(x, y, v);
    }
    img.write(process.argv[1]);`;
  const r = spawnSync(NODE, ['--input-type=module', '-e', code, datei, JSON.stringify(punkte)], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
}

function convert(args: string[]) {
  const r = spawnSync('convert', args, { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
}

function dateiHashes(basis: string, bereiche: string[]) {
  const m = new Map<string, string>();
  const walk = (d: string): void => {
    if (!existsSync(d)) return;
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) walk(p);
      else m.set(relative(basis, p), createHash('sha256').update(readFileSync(p)).digest('hex'));
    }
  };
  bereiche.forEach((b) => walk(join(basis, b)));
  return m;
}

/** Führt ein kurzes ES-Modul mit den Asset-Bibliotheken aus und liefert dessen JSON-Ausgabe. */
function modul(code: string, ...args: string[]) {
  const kopf = `
    import { Img } from ${JSON.stringify(join(SKRIPTE, 'lib', 'image.mjs'))};
    import * as R from ${JSON.stringify(join(SKRIPTE, 'lib', 'regeln.mjs'))};
    import { dachBelegung } from ${JSON.stringify(join(SKRIPTE, 'grafik-04-1', 'dach.mjs'))};
    import { C } from ${JSON.stringify(join(SKRIPTE, 'lib', 'palette.mjs'))};
    const out = (v) => console.log(JSON.stringify(v));`;
  const r = spawnSync(NODE, ['--input-type=module', '-e', kopf + code, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout.trim().split('\n').pop() as string);
}

/** Farb-ID eines Pixels (Vorbedingungen der Gegenproben). */
function farbe(datei: string, x: number, y: number): string {
  return modul('const i = Img.read(process.argv[1]); out(R.fid(i, +process.argv[2], +process.argv[3]));', datei, String(x), String(y));
}

/** Vollständiger Bestand eines Ordners: Dateien mit SHA-256 und Verzeichnisse. */
function bestand(basis: string) {
  const m = new Map<string, string>();
  const walk = (d: string): void => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) { m.set(`${relative(basis, p)}/`, 'dir'); walk(p); }
      else m.set(relative(basis, p), createHash('sha256').update(readFileSync(p)).digest('hex'));
    }
  };
  walk(basis);
  return m;
}

const BEREICHE = ['art', 'docs/zahlenheim/grafik-04', 'docs/assets'];
const ART = {
  asphalt1: 'art/src/zahlenheim/boden/zh_tile_asphalt_v1.png',
  asphalt3: 'art/src/zahlenheim/boden/zh_tile_asphalt_v3.png',
  gehweg: 'art/src/zahlenheim/boden/zh_tile_gehweg_v1.png',
  dachsatz: 'art/src/zahlenheim/dach/zh_tileset_dach-ziegel-first-v_v1.png',
  schatten: 'art/src/zahlenheim/dach/zh_schatten_baeckerei_v1.png',
  auto: 'art/src/shared/fahrzeug/shared_veh_kleinwagen-blau_r00.png',
  spieler: 'art/src/shared/figur/shared_fig_spieler_idle-s-0.png',
  portraet: 'art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png',
  palette: 'art/palette/zahlenheim.png',
  paletteGpl: 'art/palette/zahlenheim.gpl',
  winkel: 'art/src/zahlenheim/lehrkraft/zh_lk_herr-winkel_idle-s-0.png',
  dach: 'art/src/zahlenheim/dach/zh_dach_baeckerei_v1.png',
};
/** Eingefrorener Ausnahmekatalog des Dach-Kachelsatzes aus manifest.mjs. */
function dachKatalog(): Array<{ a: number[]; b: number[]; achse: string; t: number; paar: string }> {
  const r = spawnSync(NODE, ['--input-type=module', '-e', `import { MANIFEST } from ${JSON.stringify(join(SKRIPTE, 'manifest.mjs'))}; console.log(JSON.stringify(MANIFEST.find((m) => m.art === 'kachelsatz').kachelsatz.ausnahmen));`], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
}
const KI_QUELLE = 'docs/zahlenheim/grafik-04/quellen/r08_herr-winkel_chatgpt_2026-12-13.png';

if (PFLICHT) {
  describe('Asset-Pipeline: Pflichtausführung in der CI (GRAFIK-04.1.7)', () => {
    it('ImageMagick 6 (convert und identify) ist vorhanden', () => {
      expect(VERSIONEN.convert).toMatch(/^Version: ImageMagick 6\./);
      expect(VERSIONEN.identify).toMatch(/^Version: ImageMagick 6\./);
    });
  });
}

// Lokal ohne ImageMagick 6: ausdrücklich ausgewiesener Skip (Testname und Hinweis im Testlauf)
if (!hatImageMagick && !PFLICHT) {
  describe('Asset-Pipeline', () => {
    it.skip(SKIP_HINWEIS, () => {});
  });
}

describe.skipIf(!hatImageMagick && !PFLICHT)('Asset-Pipeline GRAFIK-04.1.4 und 04.1.6', () => {
  let ausgefuehrt = 0;
  beforeEach(() => { ausgefuehrt++; });
  afterAll(() => {
    // direkt auf den Dateideskriptor: im CI-Protokoll sichtbar, auch wenn Vitest Konsolenausgaben bestandener Tests unterdrückt
    writeSync(2, `[asset-pipeline] ${ausgefuehrt} Asset-Pipeline-Tests ausgeführt; convert: ${VERSIONEN.convert}; identify: ${VERSIONEN.identify}\n`);
  });
  let tmp: string;
  let basis: string; // vollständige Erzeugung aus leerem Zielordner, Ausgangspunkt der Gegenproben
  let repoVorher: Map<string, string>;

  beforeAll(() => {
    repoVorher = dateiHashes(ROOT, BEREICHE);
    tmp = mkdtempSync(join(tmpdir(), 'gma-assettest-'));
    basis = join(tmp, 'basis');
    const r = lauf('erzeugen.mjs', ['--ziel', basis]);
    if (r.code !== 0) throw new Error(r.out);
  }, ZEIT);

  afterAll(() => {
    if (tmp) rmSync(tmp, { recursive: true, force: true });
  });

  /** Kopie der Basis, Manipulation, Prüfung; liefert Exit-Code und Ausgabe von pruefen.mjs. */
  function gegenprobe(name: string, manipuliere: (z: string) => void) {
    const z = join(tmp, name);
    cpSync(basis, z, { recursive: true });
    manipuliere(z);
    return lauf('pruefen.mjs', ['--ziel', z]);
  }

  // ---- R01 / R08: Reproduktion ----
  it('R01/R08: Produktionsregression – zwei Läufe aus leeren Zielordnern bytegleich und identisch mit dem freigegebenen Bestand', () => {
    const r = lauf('regression.mjs');
    expect(r.out).toContain('Regression bestanden');
    expect(r.code).toBe(0);
  }, ZEIT);

  it('R01: Basiserzeugung besteht die Asset-Prüfung (22 Assets, Bestand deckungsgleich)', () => {
    const r = lauf('pruefen.mjs', ['--ziel', basis]);
    expect(r.out).toContain('**Ergebnis:** bestanden · 22 Assets');
    expect(r.out).toContain('deckungsgleich mit dem Manifest');
    expect(r.code).toBe(0);
  }, ZEIT);

  // ---- R02: Kachelgruppen ----
  it('R02: N0-Linie in Asphalt v1, x = 15, y = 1…14 (innere Gruppengrenze) schlägt fehl', () => {
    const r = gegenprobe('r02-n0', (z) => pixel(join(z, ART.asphalt1), Array.from({ length: 14 }, (_, i) => [15, i + 1, 'N0'] as [number, number, string])));
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/Gruppe innen Grenze x: [1-9]\d* von/);
  }, ZEIT);

  it('R02: N3-Randlinie in Asphalt v1, x = 15, y = 1…14 wird von der Randlinienprüfung erkannt', () => {
    const r = gegenprobe('r02-n3', (z) => pixel(join(z, ART.asphalt1), Array.from({ length: 14 }, (_, i) => [15, i + 1, 'N3'] as [number, number, string])));
    expect(r.code).toBe(1);
    expect(r.out).toContain('Randlinie Spalte 15 in Kachel (0, 0): 14 px Farbe N3');
  }, ZEIT);

  it('R02: harte Naht an der äußeren Gruppengrenze schlägt fehl', () => {
    const r = gegenprobe('r02-aussen', (z) => pixel(join(z, ART.asphalt3), Array.from({ length: 16 }, (_, i) => [0, i, 'R4'] as [number, number, string])));
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/Gruppe außen Grenze x: [1-9]\d* von/);
  }, ZEIT);

  it('R02: fehlendes Gruppenteil schlägt fehl', () => {
    const r = gegenprobe('r02-fehlt', (z) => rmSync(join(z, ART.asphalt3)));
    expect(r.code).toBe(1);
    expect(r.out).toContain('Kachelgruppe asphalt unvollständig');
  }, ZEIT);

  // ---- R03: leere Zellen und Schattengeometrie ----
  it('R03: Schattenpixel bei (55, 55) in leerer Dachzelle schlägt fehl', () => {
    const r = gegenprobe('r03-zelle', (z) => pixel(join(z, ART.dachsatz), [[55, 55, 'schatten']]));
    expect(r.code).toBe(1);
    expect(r.out).toContain('Leere Zelle (3, 3): 1 Pixel mit Alpha > 0');
  }, ZEIT);

  it('R03: vollständig transparenter Gebäudeschatten schlägt fehl', () => {
    const r = gegenprobe('r03-gebaeude', (z) => convert([join(z, ART.schatten), '-alpha', 'transparent', `PNG32:${join(z, ART.schatten)}`]));
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/Schattengeometrie: 0 Schattenpixel außerhalb, [1-9]\d* fehlende/);
  }, ZEIT);

  it('R03: isolierter Schattenpixel bei (0, 0) außerhalb der Spielfigur schlägt fehl', () => {
    const r = gegenprobe('r03-figur', (z) => pixel(join(z, ART.spieler), [[0, 0, 'schatten']]));
    expect(r.code).toBe(1);
    expect(r.out).toContain('Schattengeometrie: 1 Schattenpixel außerhalb');
  }, ZEIT);

  it('R03: Schattenpixel in deckender Kachel schlägt fehl', () => {
    const r = gegenprobe('r03-kachel', (z) => pixel(join(z, ART.gehweg), [[3, 3, 'schatten']]));
    expect(r.code).toBe(1);
    expect(r.out).toContain('nicht deckende Pixel in deckendem Asset');
  }, ZEIT);

  // ---- R04: Farbanzahl Porträt ----
  it('R04: vollständig mit N0 gefülltes Porträt schlägt fehl', () => {
    const r = gegenprobe('r04-n0', (z) => convert([join(z, ART.portraet), '-fill', '#16141B', '-colorize', '100', `PNG32:${join(z, ART.portraet)}`]));
    expect(r.code).toBe(1);
    expect(r.out).toContain('1 Farben, mindestens 16 verlangt');
  }, ZEIT);

  it('R04: isolierter Einzelpixel im Porträt schlägt fehl', () => {
    const r = gegenprobe('r04-einzel', (z) => pixel(join(z, ART.portraet), [[5, 5, 'A3']]));
    expect(r.code).toBe(1);
    expect(r.out).toContain('1 isolierte Einzelpixel');
  }, ZEIT);

  // ---- R05: Bestand und Lage ----
  it('R05: zusätzliche Datei art/src/FEHLER.png schlägt fehl', () => {
    const r = gegenprobe('r05-extra', (z) => cpSync(join(z, ART.gehweg), join(z, 'art/src/FEHLER.png')));
    expect(r.code).toBe(1);
    expect(r.out).toContain('nicht im Manifest: art/src/FEHLER.png');
  }, ZEIT);

  for (const px of [1, 3]) {
    it(`R05: Fahrzeug um ${px} px verschoben schlägt fehl`, () => {
      const r = gegenprobe(`r05-auto-${px}`, (z) =>
        convert([join(z, ART.auto), '-background', 'none', '-gravity', 'northwest', '-splice', `${px}x0`, '-crop', '52x52+0+0', '+repage', `PNG32:${join(z, ART.auto)}`]));
      expect(r.code).toBe(1);
      expect(r.out).toContain(`Begrenzungsrahmen [${4 + px},15,${47 + px},36] statt [4,15,47,36]`);
    }, ZEIT);
  }

  // ---- Grundregeln (seit GRAFIK-04.1) ----
  it('Grundregel: Fremdfarbe, falsches Maß, Halbtransparenz, Palettendatei und Dachkante werden erkannt', () => {
    const r = gegenprobe('grund', (z) => {
      convert([join(z, ART.gehweg), '-fill', '#FF00FF', '-draw', 'point 3,3', `PNG32:${join(z, ART.gehweg)}`]);
      convert([join(z, ART.asphalt3), '-crop', '15x16+0+0', '+repage', `PNG32:${join(z, ART.asphalt3)}`]);
      convert([join(z, ART.spieler), '-channel', 'A', '-fx', 'i==8&&j==12?128/255:u', '+channel', `PNG32:${join(z, ART.spieler)}`]);
      convert([join(z, ART.palette), '-crop', '44x1+0+0', '+repage', `PNG32:${join(z, ART.palette)}`]);
      pixel(join(z, ART.dachsatz), Array.from({ length: 16 }, (_, i) => [47, 16 + i, 'R1'] as [number, number, string]));
    });
    expect(r.code).toBe(1);
    expect(r.out).toContain('1 Pixel außerhalb der Palette');
    expect(r.out).toContain('Maß 15 × 16 statt 16 × 16');
    expect(r.out).toContain('1 halbtransparente Pixel');
    expect(r.out).toContain('Palettendatei 44 × 1 statt 45 × 1');
    expect(r.out).toMatch(/Nachbarkanten zh_dach_baeckerei_v1: .*2,1>2,1:y/);
  }, ZEIT);

  // ---- R06: Werkzeuge, Eingaben, keine Teilaktualisierung ----
  it('R06: beschädigte PNG-Datei wird mit Dateipfad gemeldet', () => {
    const r = gegenprobe('r06-kaputt', (z) => writeFileSync(join(z, ART.gehweg), 'kein PNG'));
    expect(r.code).toBe(1);
    expect(r.out).toContain(`PNG nicht lesbar (beschädigt oder kein Bild): ${ART.gehweg}`);
  }, ZEIT);

  it('R06: ohne ImageMagick verständliche Meldung, Exit-Code 2, Ziel bleibt leer', () => {
    const z = join(tmp, 'r06-ohne-im');
    const r = lauf('erzeugen.mjs', ['--ziel', z], { PATH: dirname(NODE) });
    expect(r.code).toBe(2);
    expect(r.out).toContain('ImageMagick-Werkzeug „convert“ nicht gefunden');
    expect(existsSync(z)).toBe(false);
  }, ZEIT);

  it('R06: beschädigte KI-Quelle – Abbruch vor dem Schreiben, Ziel unverändert', () => {
    const quellen = join(tmp, 'r06-quellen');
    const rel = 'docs/zahlenheim/grafik-04/quellen/r08_herr-winkel_chatgpt_2026-12-13.png';
    mkdirSync(dirname(join(quellen, rel)), { recursive: true });
    writeFileSync(join(quellen, rel), 'beschädigt');
    const z = join(tmp, 'r06-ziel-a');
    mkdirSync(z);
    writeFileSync(join(z, 'marker.txt'), 'unverändert');
    const r = lauf('erzeugen.mjs', ['--ziel', z], { GMA_ASSET_QUELLEN: quellen });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`PNG nicht lesbar (beschädigt oder kein Bild): ${join(quellen, rel)}`);
    expect(readdirSync(z)).toEqual(['marker.txt']);
  }, ZEIT);

  it('R06: Fehler im zweiten Erzeugungsschritt (ungeeignete KI-Quelle) hinterlässt keine Teilausgabe', () => {
    const quellen = join(tmp, 'r06-quellen-klein');
    const rel = 'docs/zahlenheim/grafik-04/quellen/r08_herr-winkel_chatgpt_2026-12-13.png';
    mkdirSync(dirname(join(quellen, rel)), { recursive: true });
    convert(['-size', '64x64', 'xc:#C8AF9C', `PNG24:${join(quellen, rel)}`]);
    const z = join(tmp, 'r06-ziel-b');
    mkdirSync(z);
    writeFileSync(join(z, 'marker.txt'), 'unverändert');
    const r = lauf('erzeugen.mjs', ['--ziel', z], { GMA_ASSET_QUELLEN: quellen });
    expect(r.code).toBe(1);
    expect(r.out).toContain('KI-Quelle ungeeignet (64 × 64');
    expect(r.out).toContain('Erzeugung abgebrochen in grafik-04-1-r08.mjs');
    expect(readdirSync(z)).toEqual(['marker.txt']);
  }, ZEIT);

  it('R06: Erzeugungsskripte schreiben nicht direkt ins Repository', () => {
    const r = lauf('grafik-04-1.mjs', [], { GMA_ASSET_ZIEL: '' });
    expect(r.code).toBe(1);
    expect(r.out).toContain('nur über „node scripts/assets/erzeugen.mjs“');
  }, ZEIT);

  // =====================================================================================================
  // GRAFIK-04.1.6
  // =====================================================================================================

  // ---- N01: Dachnachbarschaften ----
  it('N01: Abdeckung – 99 Dachzellen, 178 Kanten, 53 gerichtete Nachbarschaftstypen aus der Belegung des Bäckereidachs, Belegung entspricht dem Asset', () => {
    const r = modul(`
      const satz = Img.read(process.argv[1]), dach = Img.read(process.argv[2]);
      const b = dachBelegung(176, 144);
      let gleich = 0; const abweichend = [];
      for (const c of b) {
        let ok = true;
        for (let y = 0; y < 16 && ok; y++) for (let x = 0; x < 16; x++) {
          if (dach.rgba(c.i * 16 + x, c.j * 16 + y).join() !== satz.rgba(c.sx * 16 + x, c.sy * 16 + y).join()) { ok = false; break; }
        }
        if (ok) gleich++; else abweichend.push([c.i, c.j]);
      }
      const n = R.dachNachbarschaften(b);
      out({ zellen: n.zellen, kanten: n.kanten, typen: n.typen.size, summe: [...n.typen.values()].reduce((a, v) => a + v, 0), gleich, abweichend });
    `, join(basis, ART.dachsatz), join(basis, ART.dach));
    expect(r).toMatchObject({ zellen: 99, kanten: 178, typen: 53, summe: 178 });
    // Abweichungen nur in den Zellen unter dem Schornstein (8 × 8 bei 124, 26 → Zellen 7–8 / 1–2)
    expect(r.gleich + r.abweichend.length).toBe(99);
    for (const [i, j] of r.abweichend) { expect([7, 8]).toContain(i); expect([1, 2]).toContain(j); }
    const p = lauf('pruefen.mjs', ['--ziel', basis]);
    expect(p.out).toContain('zh_dach_baeckerei_v1: 99 Dachzellen, 178 gemeinsame Kanten, 53 gerichtete Nachbarschaftstypen, 2 Kantenausnahmen (alle für diese Komposition freigegeben: ja)');
  }, ZEIT);

  it('N01: alle 53 Nachbarschaftstypen werden tatsächlich geprüft (Fremdübergang je Typ wird erkannt)', () => {
    const r = modul(`
      const satz = Img.read(process.argv[1]);
      const katalog = JSON.parse(process.argv[2]);
      const frei = katalog.filter((e) => e.a.join() === '4,1' && e.b.join() === '4,1');
      const b = [{ id: 'zh_dach_baeckerei_v1', belegung: dachBelegung(176, 144), freigabe: frei }];
      const typen = [...R.dachNachbarschaften(b[0].belegung).typen.keys()];
      const erkannt = [];
      for (const k of typen) {
        const [ab, achse] = k.split(':');
        const [a] = ab.split('>').map((s) => s.split(',').map(Number));
        const m = Img.read(process.argv[1]);
        // Randpixel von A an der gemeinsamen Kante (Position 7) auf Magenta-fremde Palettenfarbe E1 setzen
        const [x, y] = achse === 'x' ? [a[0] * 16 + 15, a[1] * 16 + 7] : [a[0] * 16 + 7, a[1] * 16 + 15];
        m.set(x, y, 'E1');
        const f = R.pruefeDachNachbarn(m, 16, b, katalog).fehler.join(' ');
        if (f.includes(k + '@7 ')) erkannt.push(k);
      }
      out({ typen: typen.length, erkannt: erkannt.length, basis: R.pruefeDachNachbarn(satz, 16, b, katalog).fehler });
    `, join(basis, ART.dachsatz), JSON.stringify(dachKatalog()));
    expect(r.basis).toEqual([]);
    expect(r).toMatchObject({ typen: 53, erkannt: 53 });
  }, ZEIT);

  it('N01: Gegenprobe 1 – Pixel (15, 49) R2 → R1 erzeugt neuen Übergang an (0,3) → (1,1), x-Achse', () => {
    expect(farbe(join(basis, ART.dachsatz), 15, 49)).toBe('R2');
    const r = gegenprobe('n01-1', (z) => pixel(join(z, ART.dachsatz), [[15, 49, 'R1']]));
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/Nachbarkanten zh_dach_baeckerei_v1: \d+ nicht freigegebene Kantenübergänge: [^|]*0,3>1,1:x@1 R1>/);
  }, ZEIT);

  it('N01: Gegenprobe 2 – Pixel (14, 63) R3 → N0 verändert eine eingefrorene Ausnahme bei gleicher Anzahl', () => {
    expect(farbe(join(basis, ART.dachsatz), 14, 63)).toBe('R3');
    const r = gegenprobe('n01-2', (z) => pixel(join(z, ART.dachsatz), [[14, 63, 'N0']]));
    expect(r.code).toBe(1);
    expect(r.out).toContain('Freigegebene Kantenausnahmen verändert: 0,3>1,1:y@14 R3>R4 → N0>R4');
    expect(r.out).toContain('0,3>0,3:y@14 R3>R4 → N0>R4');
    expect(r.out).toContain('nicht freigegebene Kantenübergänge: 0,3>2,3:y@14 N0>R3');
    expect(r.out).toContain('Nachbarkanten zh_dach_baeckerei_v1:');
  }, ZEIT);

  it('N01: Gegenprobe 3 – die zwölf freigegebenen Ausnahmen werden exakt akzeptiert', () => {
    const k = dachKatalog();
    expect(k).toHaveLength(12);
    const r = lauf('pruefen.mjs', ['--ziel', basis]);
    expect(r.code).toBe(0);
    expect(r.out).toContain('12 Kantenausnahmen exakt eingefroren und nachgemessen (2 davon an genutzten Nachbarschaften freigegeben)');
    const m = modul(`
      const satz = Img.read(process.argv[1]);
      out(JSON.parse(process.argv[2]).map((e) => (R.kantenAusnahmen(R.zelle(satz, e.a[0], e.a[1], 16), R.zelle(satz, e.b[0], e.b[1], 16), e.achse).find((x) => x.t === e.t) || {}).paar === e.paar));
    `, join(basis, ART.dachsatz), JSON.stringify(k));
    expect(m).toEqual(Array(12).fill(true));
  }, ZEIT);

  // ---- N01 (04.1.9): Ausnahmen nur für ausdrücklich freigegebene Kompositionen ----
  /** Prüft Kompositionen [{ id, w, h, freigabe }] gegen den Kachelsatz der Basis mit dem eingefrorenen Katalog. */
  function kompositionen(liste: Array<{ id: string; w: number; h: number; freigabe: unknown[] }>) {
    return modul(`
      const satz = Img.read(process.argv[1]);
      const k = JSON.parse(process.argv[2]).map((x) => ({ ...x, belegung: dachBelegung(x.w, x.h) }));
      out(R.pruefeDachNachbarn(satz, 16, k, JSON.parse(process.argv[3])));
    `, join(basis, ART.dachsatz), JSON.stringify(liste), JSON.stringify(dachKatalog()));
  }
  const BAECKEREI_FREI = () => dachKatalog().filter((e) => e.a.join() === '4,1' && e.b.join() === '4,1');

  it('N01 (04.1.9): Bäckereidach mit seinen zwei freigegebenen Ausnahmen besteht; alle zwölf Katalogeinträge exakt', () => {
    expect(BAECKEREI_FREI()).toHaveLength(2);
    const r = kompositionen([{ id: 'baeckerei', w: 176, h: 144, freigabe: BAECKEREI_FREI() }]);
    expect(r.fehler).toEqual([]);
    expect(r.hinweis).toContain('baeckerei: 99 Dachzellen, 178 gemeinsame Kanten, 53 gerichtete Nachbarschaftstypen, 2 Kantenausnahmen');
    expect(r.hinweis).toContain('12 Kantenausnahmen exakt eingefroren und nachgemessen');
  }, ZEIT);

  it('N01 (04.1.9): neue Komposition 80 × 64 mit bisher ungenutzten und genutzten Referenzausnahmen ohne eigene Freigabe wird abgelehnt', () => {
    const r = kompositionen([
      { id: 'baeckerei', w: 176, h: 144, freigabe: BAECKEREI_FREI() },
      { id: 'neu-80x64', w: 80, h: 64, freigabe: [] },
    ]);
    const f = r.fehler.join(' ');
    expect(f).toContain('Nachbarkanten neu-80x64:');
    expect(f).toContain('0,3>1,2:y@14 R3>R4'); // bisher ungenutzte Referenzausnahme
    expect(f).toContain('0,4>3,2:y@14 R2>R3'); // bisher ungenutzte Referenzausnahme
    expect(f).toContain('4,1>4,1:y@3 R1>R2'); // in der Bäckerei genutzte Ausnahme wird nicht vererbt
    expect(f).toContain('4,1>4,1:y@11 R1>R2');
    expect(f).not.toContain('Nachbarkanten baeckerei:');
  }, ZEIT);

  it('N01 (04.1.9): auch die Bäckereiausnahmen allein werden nicht auf eine neue Komposition übertragen', () => {
    const r = kompositionen([{ id: 'neu-80x64', w: 80, h: 64, freigabe: BAECKEREI_FREI() }]);
    const f = r.fehler.join(' ');
    expect(f).toContain('Nachbarkanten neu-80x64:');
    expect(f).not.toContain('4,1>4,1:y@3'); // ausdrücklich freigegeben → zulässig
    expect(f).toContain('0,3>1,2:y@14 R3>R4');
    const ohne = kompositionen([{ id: 'baeckerei-ohne-freigabe', w: 176, h: 144, freigabe: [] }]);
    expect(ohne.fehler.join(' ')).toContain('Nachbarkanten baeckerei-ohne-freigabe: 2 nicht freigegebene Kantenübergänge: 4,1>4,1:y@3 R1>R2, 4,1>4,1:y@11 R1>R2');
  }, ZEIT);

  it('N01 (04.1.9): Freigabe außerhalb des eingefrorenen Katalogs wird abgelehnt', () => {
    const r = kompositionen([{ id: 'neu', w: 80, h: 64, freigabe: [{ a: [0, 3], b: [2, 3], achse: 'y', t: 2, paar: 'R1>R5' }] }]);
    expect(r.fehler.join(' ')).toContain('Komposition neu: Freigabe 0,3>2,3:y@2 R1>R5 nicht im eingefrorenen Ausnahmekatalog');
  }, ZEIT);

  // ---- N02: sichere Zielübernahme ----
  /** Ziel mit vollständigem Produktionsbestand (Kopie der Basis) plus Fremddatei. */
  function zielMitBestand(name: string) {
    const z = join(tmp, name);
    cpSync(basis, z, { recursive: true });
    writeFileSync(join(z, 'fremd.txt'), 'bleibt');
    return z;
  }
  function quelle(name: string, erzeuge: (p: string) => void) {
    const q = join(tmp, name);
    mkdirSync(dirname(join(q, KI_QUELLE)), { recursive: true });
    erzeuge(join(q, KI_QUELLE));
    return q;
  }

  it('N02: Gegenprobe 1 – Verzeichniskonflikt am Fahrzeugpfad, Zielbestand unverändert (auch beide Palettendateien)', () => {
    const z = zielMitBestand('n02-1');
    rmSync(join(z, ART.auto));
    mkdirSync(join(z, ART.auto));
    writeFileSync(join(z, ART.auto, 'inhalt.txt'), 'x');
    writeFileSync(join(z, ART.palette), 'alte Palette png');
    writeFileSync(join(z, ART.paletteGpl), 'alte Palette gpl');
    const vorher = bestand(z);
    const r = lauf('erzeugen.mjs', ['--ziel', z]);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Zielkonflikt, keine Übernahme, Ziel ${z} unverändert: ${join(z, ART.auto)} ist ein Verzeichnis`);
    expect(bestand(z)).toEqual(vorher);
    expect(readFileSync(join(z, ART.palette), 'utf8')).toBe('alte Palette png');
    expect(readFileSync(join(z, ART.paletteGpl), 'utf8')).toBe('alte Palette gpl');
  }, ZEIT);

  it('N02: Gegenprobe 2 – einfarbige KI-Quelle 512 × 512: Asset-Prüfung schlägt vor der Übernahme fehl, Ziel unverändert', () => {
    const q = quelle('n02-2-q', (p) => convert(['-size', '512x512', 'xc:#C8AF9C', `PNG24:${p}`]));
    const z = zielMitBestand('n02-2');
    const vorher = bestand(z);
    const r = lauf('erzeugen.mjs', ['--ziel', z], { GMA_ASSET_QUELLEN: q });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Asset-Prüfung im Arbeitsordner fehlgeschlagen; keine Übernahme, Ziel ${z} unverändert.`);
    expect(r.out).toMatch(/zh_por_herr-winkel_v1[^\n]*1 Farben, mindestens 16 verlangt/);
    expect(r.out).not.toContain('Erzeugung abgeschlossen');
    expect(bestand(z)).toEqual(vorher);
  }, ZEIT);

  it('N02: Gegenprobe 3 – beschädigte KI-Quelle, Zielbestand unverändert', () => {
    const q = quelle('n02-3-q', (p) => writeFileSync(p, 'beschädigt'));
    const z = zielMitBestand('n02-3');
    const vorher = bestand(z);
    const r = lauf('erzeugen.mjs', ['--ziel', z], { GMA_ASSET_QUELLEN: q });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`PNG nicht lesbar (beschädigt oder kein Bild): ${join(q, KI_QUELLE)}`);
    expect(bestand(z)).toEqual(vorher);
  }, ZEIT);

  it('N02: Gegenprobe 4 – Fehler im zweiten Erzeugungsschritt, Zielbestand unverändert', () => {
    const q = quelle('n02-4-q', (p) => convert(['-size', '64x64', 'xc:#C8AF9C', `PNG24:${p}`]));
    const z = zielMitBestand('n02-4');
    const vorher = bestand(z);
    const r = lauf('erzeugen.mjs', ['--ziel', z], { GMA_ASSET_QUELLEN: q });
    expect(r.code).toBe(1);
    expect(r.out).toContain('Erzeugung abgebrochen in grafik-04-1-r08.mjs');
    expect(bestand(z)).toEqual(vorher);
  }, ZEIT);

  /** Ruft uebernehmen() aus lib/uebernahme.mjs isoliert auf (Störungen nur hier, nicht über den CLI-Einstieg). */
  function uebernahme(quelle: string, ziel: string, stoerung: string) {
    const code = `
      import { uebernehmen } from ${JSON.stringify(join(SKRIPTE, 'lib', 'uebernahme.mjs'))};
      import { readdirSync, statSync, writeFileSync } from 'node:fs';
      import { join, relative } from 'node:path';
      const [q, z] = [process.argv[1], process.argv[2]];
      const lauf = (d) => readdirSync(d).flatMap((n) => statSync(join(d, n)).isDirectory() ? lauf(join(d, n)) : [relative(q, join(d, n))]);
      const stoerung = ${stoerung};
      try { uebernehmen(q, z, lauf(q).sort(), stoerung); console.log('OK'); } catch (e) { console.log(e.message); process.exit(1); }`;
    const r = spawnSync(NODE, ['--input-type=module', '-e', code, quelle, ziel], { encoding: 'utf8' });
    return { code: r.status, out: `${r.stdout}${r.stderr}` };
  }
  /** Ziel mit altem Inhalt aller Produktionsdateien und fehlendem Teilbaum (art/src/shared wird neu angelegt). */
  function altesZiel(name: string) {
    const z = zielMitBestand(name);
    for (const f of [...bestand(z).keys()].filter((k) => !k.endsWith('/') && k !== 'fremd.txt')) writeFileSync(join(z, f), `alt:${f}`);
    rmSync(join(z, 'art/src/shared'), { recursive: true });
    return z;
  }

  it('N02: Gegenprobe 5 – Abbruch nach 5 übernommenen Dateien, Rücksicherung per Bestands- und Hashvergleich', () => {
    const z = altesZiel('n02-5');
    const vorher = bestand(z);
    const r = uebernahme(basis, z, '{ nachDateien: 5 }');
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/Übernahme fehlgeschlagen \(kontrollierter Testabbruch nach 5 übernommenen Dateien\); Zielbestand .* wiederhergestellt \((\d+) Dateien zurückgeschrieben, (\d+) neue entfernt\)/);
    const [, zur, neu] = r.out.match(/\((\d+) Dateien zurückgeschrieben, (\d+) neue entfernt\)/) as RegExpMatchArray;
    expect(Number(zur) + Number(neu)).toBe(5);
    expect(Number(zur)).toBeGreaterThan(0);
    expect(Number(neu)).toBeGreaterThan(0);
    expect(bestand(z)).toEqual(vorher);
  }, ZEIT);

  it('N02 (04.1.9): vorbestehendes .gma-neu-Verzeichnis und .gma-neu-Datei bleiben unberührt, Übernahme gelingt', () => {
    const z = zielMitBestand('n02-fremd');
    mkdirSync(join(z, `${ART.palette}.gma-neu`));
    writeFileSync(join(z, `${ART.palette}.gma-neu`, 'inhalt.txt'), 'fremdes Verzeichnis');
    writeFileSync(join(z, `${ART.paletteGpl}.gma-neu`), 'fremde Datei');
    const r = lauf('erzeugen.mjs', ['--ziel', z]);
    expect(r.code).toBe(0);
    expect(readFileSync(join(z, `${ART.palette}.gma-neu`, 'inhalt.txt'), 'utf8')).toBe('fremdes Verzeichnis');
    expect(readFileSync(join(z, `${ART.paletteGpl}.gma-neu`), 'utf8')).toBe('fremde Datei');
    expect(dateiHashes(z, ['art/src'])).toEqual(dateiHashes(basis, ['art/src']));
    expect(readFileSync(join(z, ART.palette))).toEqual(readFileSync(join(basis, ART.palette)));
    expect([...bestand(z).keys()].filter((k) => /\.gma-neu-/.test(k))).toEqual([]);
  }, ZEIT);

  it('N02 (04.1.9): Abbruch mit fremden .gma-neu-Einträgen – Fremdes bleibt, Ziel wiederhergestellt', () => {
    const z = altesZiel('n02-fremd-abbruch');
    mkdirSync(join(z, `${ART.palette}.gma-neu`));
    writeFileSync(join(z, `${ART.palette}.gma-neu`, 'inhalt.txt'), 'fremdes Verzeichnis');
    writeFileSync(join(z, `${ART.paletteGpl}.gma-neu`), 'fremde Datei');
    const vorher = bestand(z);
    const r = uebernahme(basis, z, '{ nachDateien: 6 }');
    expect(r.code).toBe(1);
    expect(r.out).toContain('wiederhergestellt');
    expect(bestand(z)).toEqual(vorher);
  }, ZEIT);

  it('N02 (04.1.9/04.1.12): Fehler beim Entfernen des Transaktionsordners verhindert die Rücksicherung nicht', () => {
    const z = altesZiel('n02-bereinigung');
    const vorher = bestand(z);
    const r = uebernahme(basis, z, `{ nachDateien: 6, punkt: (n) => { if (n === 'aufraeumen') throw new Error('Bereinigung gestört'); } }`);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/Übernahme fehlgeschlagen \(kontrollierter Testabbruch nach 6 übernommenen Dateien\); Zielbestand .* wiederhergestellt .*Bereinigungsfehler: Transaktionsordner \S+\.gma-uebernahme-\w+ nicht entfernt: Bereinigung gestört/);
    const nachher = bestand(z);
    const rest = [...nachher.keys()].filter((k) => k.startsWith('.gma-uebernahme-'));
    expect(rest.length).toBeGreaterThan(0); // nur der eigene, nicht entfernte Transaktionsordner bleibt
    for (const k of rest) nachher.delete(k);
    expect(nachher).toEqual(vorher);
  }, ZEIT);

  it('N02 (04.1.9): Fehler während der Rücksicherung – übrige Dateien wiederhergestellt, Sicherung erhalten und gemeldet', () => {
    const z = altesZiel('n02-ruecksicherung');
    const vorher = bestand(z);
    const r = uebernahme(basis, z, `{ nachDateien: 5, punkt: (n, i) => { if (n === 'rueck-vor-wiederherstellen' && i.f === ${JSON.stringify(ART.palette)}) throw new Error('Rücksicherung gestört'); } }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Rücksicherung UNVOLLSTÄNDIG (1 Fehler: Rücksicherung art/palette/zahlenheim.png: Rücksicherung gestört)');
    expect(r.out).not.toContain('wiederhergestellt (');
    const pfad = (r.out.match(/Sicherung erhalten: (\S+)/) as RegExpMatchArray)[1] as string;
    expect(readFileSync(join(pfad, 'alt', ART.palette), 'utf8')).toBe(`alt:${ART.palette}`);
    const nachher = bestand(z);
    for (const [k, v] of vorher) if (k !== ART.palette) expect(nachher.get(k)).toBe(v);
    expect(nachher.has(ART.palette)).toBe(false); // nicht wiederherstellbar: Original liegt in der Sicherung
    rmSync(pfad, { recursive: true, force: true });
  }, ZEIT);

  it('N02 (04.1.11): Review-Gegenprobe 1 – konkurrierender Schreiber legt eine neue Zieldatei an: Rollback löscht sie nicht, Verzeichnisfehler wird gemeldet', () => {
    const z = altesZiel('n02-konkurrenz-neu');
    const vorher = bestand(z);
    const fremd = ART.auto;
    const r = uebernahme(basis, z, `{ punkt: (n, i) => { if (n === 'vor-installieren' && i.f === ${JSON.stringify(fremd)}) writeFileSync(i.p, 'fremder Schreiber'); } }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Übernahme fehlgeschlagen (konkurrierender Schreiber: ${join(z, fremd)} wurde während der Übernahme angelegt)`);
    expect(r.out).toContain('Rücksicherung UNVOLLSTÄNDIG');
    expect(r.out).toContain(`Verzeichnis ${join(z, 'art/src/shared/fahrzeug')}: enthält fremden Inhalt, nicht entfernt`);
    expect(r.out).not.toContain('wiederhergestellt (');
    expect(readFileSync(join(z, fremd), 'utf8')).toBe('fremder Schreiber');
    const pfad = (r.out.match(/Sicherung erhalten: (\S+)/) as RegExpMatchArray)[1] as string;
    expect(existsSync(pfad)).toBe(true);
    const nachher = bestand(z);
    for (const [k, v] of vorher) expect(nachher.get(k)).toBe(v);
    const zusatz = [...nachher.keys()].filter((k) => !vorher.has(k) && !k.startsWith('.gma-uebernahme-'));
    expect(zusatz.sort()).toEqual(['art/src/shared/', 'art/src/shared/fahrzeug/', fremd].sort());
    rmSync(pfad, { recursive: true, force: true });
  }, ZEIT);

  it('N02 (04.1.11): Review-Gegenprobe 2 – bereits übernommene Datei wird fremd überschrieben: Rollback überschreibt sie nicht, Sicherung bleibt', () => {
    const z = altesZiel('n02-konkurrenz-alt');
    const vorher = bestand(z);
    const dateien = [...bestand(basis).keys()].filter((k) => !k.endsWith('/')).sort();
    const erste = dateien.find((k) => vorher.has(k)) as string;
    const r = uebernahme(basis, z, `{ nachDateien: 5, punkt: (() => { let k = 0; return (n) => { if (n === 'nach-installieren' && ++k === 5) writeFileSync(join(z, ${JSON.stringify(erste)}), 'fremder Schreiber'); }; })() }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Rücksicherung UNVOLLSTÄNDIG (2 Fehler: ${erste}: zwischenzeitlich fremd verändert, nicht angetastet; Rücksicherung ${erste}: Pfad fremd belegt, Original in der Sicherung)`);
    expect(readFileSync(join(z, erste), 'utf8')).toBe('fremder Schreiber');
    const pfad = (r.out.match(/Sicherung erhalten: (\S+)/) as RegExpMatchArray)[1] as string;
    expect(readFileSync(join(pfad, 'alt', erste), 'utf8')).toBe(`alt:${erste}`);
    const nachher = bestand(z);
    for (const [k, v] of vorher) if (k !== erste) expect(nachher.get(k)).toBe(v);
    expect([...nachher.keys()].filter((k) => !k.startsWith('.gma-uebernahme-')).sort()).toEqual([...vorher.keys()].sort());
    rmSync(pfad, { recursive: true, force: true });
  }, ZEIT);

  it('N02 (04.1.11): vorhandene Zieldatei wird vor dem Ersetzen fremd verändert – keine Übernahme dieser Datei, Fremdes bleibt', () => {
    const z = altesZiel('n02-konkurrenz-ersetzen');
    const vorher = bestand(z);
    const r = uebernahme(basis, z, `{ punkt: (n, i) => { if (n === 'vor-sichern' && i.f === ${JSON.stringify(ART.palette)}) writeFileSync(i.p, 'fremder Schreiber'); } }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`konkurrierender Schreiber: ${join(z, ART.palette)} wurde seit der Prüfung verändert`);
    expect(r.out).toContain('wiederhergestellt (');
    expect(readFileSync(join(z, ART.palette), 'utf8')).toBe('fremder Schreiber');
    const nachher = bestand(z);
    for (const [k, v] of vorher) if (k !== ART.palette) expect(nachher.get(k)).toBe(v);
  }, ZEIT);

  it('N02 (04.1.11): Fehler beim Entfernen eines angelegten Verzeichnisses wird nicht verschluckt', () => {
    const z = altesZiel('n02-verzeichnis');
    const r = uebernahme(basis, z, `{ nachDateien: 5, punkt: (() => { let k = 0; return (n) => { if (n === 'nach-installieren' && ++k === 5) writeFileSync(join(z, 'art/src/shared/fremd.txt'), 'fremd'); }; })() }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Rücksicherung UNVOLLSTÄNDIG (1 Fehler: Verzeichnis ${join(z, 'art/src/shared')}: enthält fremden Inhalt, nicht entfernt)`);
    expect(readFileSync(join(z, 'art/src/shared/fremd.txt'), 'utf8')).toBe('fremd');
    const pfad = (r.out.match(/Sicherung erhalten: (\S+)/) as RegExpMatchArray)[1] as string;
    expect(existsSync(pfad)).toBe(true);
    rmSync(pfad, { recursive: true, force: true });
  }, ZEIT);

  it('N02 (04.1.9): alte Test-Umgebungsvariable ist im CLI wirkungslos und löscht keine fremden .gma-neu-Dateien', () => {
    const z = zielMitBestand('n02-env');
    writeFileSync(join(z, `${ART.palette}.gma-neu`), 'fremd');
    const r = lauf('erzeugen.mjs', ['--ziel', z], { GMA_ASSET_TEST_UEBERNAHME_FEHLER: '0' });
    expect(r.code).toBe(0);
    expect(r.out).toContain('Erzeugung abgeschlossen');
    expect(readFileSync(join(z, `${ART.palette}.gma-neu`), 'utf8')).toBe('fremd');
  }, ZEIT);

  // ---- GR-53 (GRAFIK-04.1.14): Fehlerstatus und Bereinigung über den tatsächlichen CLI-Einstieg ----
  /**
   * Startet erzeugen.mjs mit einer vorgeladenen Fehlerinjektion (node --import): Sie ersetzt einzelne fs-Funktionen
   * nur im CLI-Prozess (Kindprozesse erben --import nicht). TMPDIR ist ein eigener leerer Ordner, damit der
   * Arbeitsordner nach dem Lauf geprüft werden kann. Kein Testhaken im Produktionscode.
   */
  let cliNr = 0;
  function cli(z: string, injektion: string) {
    const td = join(tmp, `cli-tmp-${++cliNr}`);
    mkdirSync(td);
    const vorlade = join(tmp, `cli-stoerung-${cliNr}.mjs`);
    writeFileSync(vorlade, `
      import { createRequire, syncBuiltinESMExports } from 'node:module';
      import { basename, dirname, join } from 'node:path';
      const cfs = createRequire(import.meta.url)('node:fs');
      const TD = ${JSON.stringify(td)};
      const pfadVon = new Map();
      const oOpen = cfs.openSync;
      cfs.openSync = function (p, ...r) { const fd = oOpen.call(this, p, ...r); pfadVon.set(fd, String(p)); return fd; };
      const ist = (fd, endung) => (pfadVon.get(fd) ?? '').endsWith(endung);
      const istArbeit = (p) => dirname(String(p)) === TD && basename(String(p)).startsWith('gma-assets-');
      const eio = (name) => Object.assign(new Error('EIO: simulierter E/A-Fehler (' + name + ')'), { code: 'EIO' });
      const stoere = (name, wenn) => { const o = cfs[name]; cfs[name] = function (...a) { if (wenn(...a)) throw eio(name); return o.apply(this, a); }; };
      ${injektion}
      syncBuiltinESMExports();`);
    const r = spawnSync(NODE, ['--import', vorlade, join(SKRIPTE, 'erzeugen.mjs'), '--ziel', z], {
      encoding: 'utf8', env: { ...process.env, TMPDIR: td }, maxBuffer: 1 << 26,
    });
    return { code: r.status, out: `${r.stdout}\n${r.stderr}`, td };
  }
  /** Nach dem Lock-Entfernen am Ende der Übernahme (Arbeitsordner ist erfasst, Bereinigung noch nicht begonnen). */
  const NACH_UEBERNAHME = (aktion: string) => `
    const oUnlink = cfs.unlinkSync; let getan = false;
    cfs.unlinkSync = function (p) { const r = oUnlink.call(this, p); if (!getan && String(p).endsWith('.gma-uebernahme.lock')) { getan = true; const A = cfs.readdirSync(TD).map((n) => join(TD, n)).find(istArbeit); ${aktion} } return r; };`;

  it('GR-53 CLI: regulärer Lauf meldet Erfolg erst nach vollständiger Bereinigung und hinterlässt keinen Arbeitsordner', () => {
    const z = join(tmp, 'gr53-erfolg');
    const r = cli(z, '');
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/Erzeugung abgeschlossen: \S+ \(\d+ Dateien, Asset-Prüfung vor der Übernahme bestanden\)/);
    expect(readdirSync(r.td)).toEqual([]);
    expect(dateiHashes(z, BEREICHE)).toEqual(dateiHashes(basis, BEREICHE));
    expect([...bestand(z).keys()].filter((k) => k.includes('.gma-uebernahme'))).toEqual([]);
  }, ZEIT);

  it('GR-53 CLI (P1, Reviewfall): Austausch des Transaktionsordners beim Schließen des Journals – Ersatz samt fremd.txt bleibt, Exit 1', () => {
    const z = join(tmp, 'gr53-tausch-tx');
    const r = cli(z, `
      const oClose = cfs.closeSync; let getan = false;
      cfs.closeSync = function (fd) { const p = pfadVon.get(fd) ?? ''; const r = oClose.call(this, fd);
        if (!getan && p.endsWith('protokoll.jsonl')) { getan = true; const tx = dirname(p); cfs.renameSync(tx, tx + '-weg'); cfs.mkdirSync(tx); cfs.writeFileSync(join(tx, 'fremd.txt'), 'fremd'); console.log('GETAUSCHT ' + tx); }
        return r; };`);
    expect(r.code).toBe(1);
    const tx = (r.out.match(/GETAUSCHT (\S+)/) as RegExpMatchArray)[1] as string;
    expect(readFileSync(join(tx, 'fremd.txt'), 'utf8')).toBe('fremd');
    expect(r.out).toContain(`Fehler: Übernahme ins Ziel ${z} abgeschlossen, Bereinigung unvollständig: Transaktionsordner ${tx} ausgetauscht oder nicht als eigener nachweisbar, nicht entfernt`);
    expect(r.out).not.toContain('Erzeugung abgeschlossen:');
    expect(dateiHashes(z, BEREICHE)).toEqual(dateiHashes(basis, BEREICHE));
  }, ZEIT);

  it('GR-53 CLI (P2, Reviewfall): Journalfehler, gescheiterte Rücksicherung und Bereinigungsfehler des Arbeitsordners – nichts wird verdrängt', () => {
    const z = altesZiel('gr53-verdraengt');
    const erste = [...bestand(basis).keys()].filter((k) => !k.endsWith('/')).sort()[0] as string;
    const r = cli(z, `
      let defekt = false;
      stoere('writeSync', (fd, d) => { if (ist(fd, 'protokoll.jsonl') && String(d).includes('"schritt":"installiert"')) defekt = true; return defekt && ist(fd, 'protokoll.jsonl'); });
      stoere('linkSync', (q) => String(q).includes('/alt/'));
      stoere('rmdirSync', (p) => istArbeit(p));
      stoere('rmSync', (p) => istArbeit(p));`);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Fehler: Übernahme fehlgeschlagen (EIO: simulierter E/A-Fehler (writeSync)); Rücksicherung UNVOLLSTÄNDIG');
    expect(r.out).toContain(`Rücksicherung ${erste}: EIO: simulierter E/A-Fehler (linkSync)`);
    expect(r.out).toContain('Journalfehler: Protokoll nicht fortgeschrieben: EIO: simulierter E/A-Fehler (writeSync)');
    const tx = (r.out.match(/Sicherung erhalten: (\S+)/) as RegExpMatchArray)[1] as string;
    expect(readFileSync(join(tx, 'alt', erste), 'utf8')).toBe(`alt:${erste}`);
    expect(r.out).toMatch(/Zusätzlich: Arbeitsordner \S+gma-assets-\w+ nicht vollständig entfernt \(zur Sichtung erhalten\): \S+: EIO: simulierter E\/A-Fehler \(rmdirSync\)/);
    expect(readdirSync(r.td)).toHaveLength(1); // leerer Arbeitsordner bleibt, gemeldet
  }, ZEIT);

  it('GR-53 CLI: ausgetauschter Arbeitsordner wird nicht angetastet, Erfolg der Übernahme getrennt gemeldet', () => {
    const z = join(tmp, 'gr53-tausch-arbeit');
    const r = cli(z, NACH_UEBERNAHME(`cfs.renameSync(A, A + '-weg'); cfs.mkdirSync(A); cfs.writeFileSync(join(A, 'fremd.txt'), 'fremd'); console.log('ARBEIT ' + A);`));
    expect(r.code).toBe(1);
    const a = (r.out.match(/ARBEIT (\S+)/) as RegExpMatchArray)[1] as string;
    expect(readFileSync(join(a, 'fremd.txt'), 'utf8')).toBe('fremd');
    expect(r.out).toContain(`Fehler: Arbeitsordner ${a} nicht vollständig entfernt (zur Sichtung erhalten): ${a} ausgetauscht oder nicht als eigener nachweisbar, nicht angetastet`);
    expect(r.out).toContain(`Erzeugung und Übernahme selbst sind abgeschlossen: ${z}`);
    expect(dateiHashes(z, BEREICHE)).toEqual(dateiHashes(basis, BEREICHE));
  }, ZEIT);

  it('GR-53 CLI: fremde Dateien im Arbeitsordner bleiben samt Ordnern erhalten, Eigenes wird entfernt', () => {
    const z = join(tmp, 'gr53-fremd-arbeit');
    const r = cli(z, NACH_UEBERNAHME(`cfs.writeFileSync(join(A, 'fremd.txt'), 'fremd'); cfs.writeFileSync(join(A, 'art', 'src', 'fremd2.txt'), 'fremd2'); console.log('ARBEIT ' + A);`));
    expect(r.code).toBe(1);
    const a = (r.out.match(/ARBEIT (\S+)/) as RegExpMatchArray)[1] as string;
    expect(readFileSync(join(a, 'fremd.txt'), 'utf8')).toBe('fremd');
    expect(readFileSync(join(a, 'art', 'src', 'fremd2.txt'), 'utf8')).toBe('fremd2');
    expect(r.out).toContain(`${join(a, 'art', 'src')}: enthält nicht erfasste Einträge, nicht entfernt`);
    expect(existsSync(join(a, 'art', 'palette'))).toBe(false); // erfasster eigener Bestand entfernt
    expect(readdirSync(join(a, 'art', 'src'))).toEqual(['fremd2.txt']);
  }, ZEIT);

  // ---- N03: Schattenbeschnitt ----
  it('N03: Gegenprobe 1 – Referenzwerte der Schattenmasken (vollständig / sichtbar / abgeschnitten)', () => {
    const r = lauf('pruefen.mjs', ['--ziel', basis]);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/shared_veh_kleinwagen-blau_r00 [^\n]*Schattengeometrie exakt: Maske 118, sichtbar 118, abgeschnitten 0;/);
    expect(r.out).toMatch(/shared_fig_spieler_idle-s-0 [^\n]*Schattengeometrie exakt: Maske 38, sichtbar 28, abgeschnitten 10 \(regelkonformer Beschnitt am Figurenrahmen\)/);
    expect(r.out).toMatch(/zh_lk_herr-winkel_idle-s-0 [^\n]*Schattengeometrie exakt: Maske 38, sichtbar 24, abgeschnitten 14 \(regelkonformer Beschnitt am Figurenrahmen\)/);
    expect(r.out).toMatch(/zh_schatten_baeckerei_v1 [^\n]*Schattengeometrie exakt: Maske 1264, sichtbar 1264, abgeschnitten 0/);
  }, ZEIT);

  it('N03: Gegenprobe 2 – fehlender sichtbarer Schattenpixel der Spielfigur schlägt fehl', () => {
    const r = gegenprobe('n03-2', (z) => pixel(join(z, ART.spieler), [[12, 20, null]]));
    expect(r.code).toBe(1);
    expect(r.out).toContain('Schattengeometrie: 0 Schattenpixel außerhalb, 1 fehlende Schattenpixel (Soll sichtbar 28)');
  }, ZEIT);

  it('N03: Gegenprobe 3 – überzähliger Schattenpixel neben der Silhouette schlägt fehl', () => {
    const r = gegenprobe('n03-3', (z) => pixel(join(z, ART.spieler), [[6, 21, 'schatten']]));
    expect(r.code).toBe(1);
    expect(r.out).toContain('Schattengeometrie: 1 Schattenpixel außerhalb, 0 fehlende Schattenpixel (Soll sichtbar 28)');
  }, ZEIT);

  it('N03: Gegenprobe 4 – Fahrzeug mit geometrisch korrektem, aber abgeschnittenem Schatten wird abgelehnt', () => {
    const r = gegenprobe('n03-4', (z) =>
      convert([join(z, ART.auto), '-background', 'none', '-gravity', 'northwest', '-splice', '4x0', '-crop', '52x52+0+0', '+repage', `PNG32:${join(z, ART.auto)}`]));
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/shared_veh_kleinwagen-blau_r00 [^\n]*Schattenbeschnitt unzulässig: [1-9]\d* von 118 Schattenpixeln liegen außerhalb des Bildrahmens/);
    expect(r.out).not.toMatch(/shared_veh_kleinwagen-blau_r00 [^\n]*Schattengeometrie: /);
  }, ZEIT);

  it('N03: Gegenprobe 5 – Gebäudeschatten um 1 px verschoben schlägt fehl', () => {
    const r = gegenprobe('n03-5', (z) =>
      convert([join(z, ART.schatten), '-background', 'none', '-gravity', 'northwest', '-splice', '1x0', '-crop', '180x148+0+0', '+repage', `PNG32:${join(z, ART.schatten)}`]));
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/zh_schatten_baeckerei_v1 [^\n]*Schattengeometrie: 0 Schattenpixel außerhalb, 144 fehlende Schattenpixel \(Soll sichtbar 1264\)/);
  }, ZEIT);

  // ---- N04: Randlinienregel ----
  /** Synthetische Kachel 16 × 16 (N4), innen eine N3-Strecke von 3 px, am rechten Rand eine Linie der Länge n. */
  function randTest(farbeLinie: string, n: number) {
    return modul(`
      const k = new Img(16, 16);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) k.set(x, y, 'N4');
      for (let y = 2; y < 5; y++) k.set(5, y, 'N3');
      for (let y = 0; y < +process.argv[2]; y++) k.set(15, y, process.argv[1]);
      out({ rand: R.randLinien(k, 16, 'x'), naht: R.naht(k, 'x').neu, innen: 3 });
    `, farbeLinie, String(n));
  }

  it('N04: N3-Randlinie mit 7 px wird von der Randlinienheuristik akzeptiert', () => {
    expect(randTest('N3', 7).rand).toEqual([]);
  });
  it('N04: N3-Randlinie mit 8 px wird abgelehnt', () => {
    expect(randTest('N3', 8).rand).toEqual(['Randlinie Spalte 15 in Kachel (0, 0): 8 px Farbe N3 (innen höchstens 3, Mindestlänge 8)']);
  });
  it('N04: N3-Randlinie mit 14 px schlägt fehl', () => {
    expect(randTest('N3', 14).rand).toEqual(['Randlinie Spalte 15 in Kachel (0, 0): 14 px Farbe N3 (innen höchstens 3, Mindestlänge 8)']);
  });
  it('N04: N0-Randlinie mit 14 px schlägt fehl (Farbe innen nicht vorhanden → Grenze 0)', () => {
    expect(randTest('N0', 14).rand).toEqual(['Randlinie Spalte 15 in Kachel (0, 0): 14 px Farbe N0 (innen höchstens 0, Mindestlänge 8)']);
  });
  it('N04: kurze Linie unter 8 px bleibt anderen Regeln unterworfen (N0, 7 px: Nahtprüfung schlägt an)', () => {
    const r = randTest('N0', 7);
    expect(r.rand).toEqual([]);
    expect(r.naht).toBeGreaterThan(0);
  });
  it('N04: bestehende Kachelgruppen und Einzelkacheln bestehen weiterhin', () => {
    const r = lauf('pruefen.mjs', ['--ziel', basis]);
    expect(r.code).toBe(0);
    expect(r.out).not.toMatch(/Randlinie (Spalte|Zeile)/);
    for (const g of ['asphalt', 'kleinpflaster', 'marktpflaster']) expect(r.out).toMatch(new RegExp(`zh_tile_${g}_v1 [^\\n]*Gruppe außen Grenze y: 0 von`));
  }, ZEIT);

  // ---- Porträt: Farbgrenzen 16–24 ----
  /** Porträt mit genau n Farben: Zusammenlegen vorhandener Farben (keine Einzelpixel) bzw. 2 × 2-Blöcke neuer Farben im Hintergrund. */
  function portraetFarben(name: string, n: number) {
    return gegenprobe(name, (z) => modul(`
      const p = Img.read(process.argv[1]), n = +process.argv[2];
      const merge = [['W3', 'W4'], ['H1', 'H2'], ['N4', 'N7']];
      const neu = ['R2', 'R3', 'R4', 'G2', 'G3', 'B3', 'E2'];
      const ist = () => { const s = new Set(); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) s.add(R.fid(p, x, y)); return s.size; };
      let k = 0;
      while (ist() > n) { const [a, b] = merge[k++]; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) if (R.fid(p, x, y) === a) p.set(x, y, b); }
      k = 0;
      while (ist() < n) { const c = neu[k]; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) p.set(2 + 3 * k + dx, 2 + dy, c); k++; }
      p.write(process.argv[1]);
      out(ist());
    `, join(z, ART.portraet), String(n)));
  }
  for (const [n, ok] of [[15, false], [16, true], [24, true], [25, false]] as Array<[number, boolean]>) {
    it(`Porträt mit ${n} Farben wird ${ok ? 'akzeptiert' : 'abgelehnt'}`, () => {
      const r = portraetFarben(`por-${n}`, n);
      expect(r.out).toMatch(new RegExp(`zh_por_herr-winkel_v1 [^\\n]*0 isolierte Einzelpixel`));
      if (ok) {
        expect(r.code).toBe(0);
        expect(r.out).toMatch(new RegExp(`zh_por_herr-winkel_v1 [^\\n]*\\| bestanden \\|[^\\n]*${n} Farben`));
      } else {
        expect(r.code).toBe(1);
        expect(r.out).toContain(n < 16 ? `${n} Farben, mindestens 16 verlangt` : `${n} Farben, höchstens 24 zulässig`);
      }
    }, ZEIT);
  }

  // ---- R08: keine Veränderung eingecheckter Dateien ----
  it('R08: eingecheckte Dateien sind nach allen Läufen unverändert', () => {
    expect(dateiHashes(ROOT, BEREICHE)).toEqual(repoVorher);
  });
});
