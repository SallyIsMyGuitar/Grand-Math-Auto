/**
 * GRAFIK-04.1.4 (GRAFIK-R01 bis R08), GRAFIK-04.1.6 (GRAFIK-N01 bis N04) und GRAFIK-04.1.15 (GR-54, Variante B):
 * Produktionsregression, Gegenproben der Asset-Prüfung und des Ausgabeordnerverfahrens.
 *
 * Alle Läufe arbeiten in isolierten temporären Verzeichnissen; eingecheckte Dateien werden nicht verändert
 * (am Ende per Hash nachgewiesen). Voraussetzung: ImageMagick 6 (convert, identify). Fehlt es, werden die
 * Tests lokal übersprungen und ausdrücklich ausgewiesen. In der CI (GMA_ASSET_TESTS_PFLICHT=1, GRAFIK-04.1.7) werden
 * sie nie übersprungen: Fehlt ImageMagick 6, schlägt die Pflichtprüfung fehl.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, realpathSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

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
    import { unlinkSync } from 'node:fs';
    const img = Img.read(process.argv[1]);
    unlinkSync(process.argv[1]); // Img.write legt nur neue Dateien an (GR-54); Testkopie bewusst ersetzen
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
    tmp = realpathSync(mkdtempSync(join(tmpdir(), 'gma-assettest-'))); // kanonisch (macOS: /var → /private/var), GR-55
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
  it('R01/R08: Produktionsregression – zwei Läufe in neuen Ausgabeordnern bytegleich und identisch mit dem freigegebenen Bestand', () => {
    const d = td();
    const r = lauf('regression.mjs', [], { TMPDIR: d });
    expect(readdirSync(d)).toHaveLength(1); // Regressionsordner bleibt erhalten und wird gemeldet
    expect(r.out).toContain(`Ausgaben erhalten (manuell entfernen, wenn nicht mehr benötigt): ${join(d, readdirSync(d)[0] as string)}`);
    expect(r.out).toContain('Regression bestanden');
    expect(r.out).toContain('Lauf A gegenüber Lauf B: bytegleich (damit pixelgleich).');
    expect(r.out).toContain('Lauf A gegenüber dem eingecheckten Bestand: bytegleich (damit pixelgleich).');
    expect(r.out).not.toContain('Hinweis:');
    expect(r.code).toBe(0);
  }, ZEIT);

  it('R01: Basiserzeugung besteht die Asset-Prüfung (22 Assets, Bestand deckungsgleich) und die vollständige Ausgabevalidierung (52 Dateien)', () => {
    const r = lauf('pruefen.mjs', ['--ziel', basis]);
    expect(r.out).toContain('**Ergebnis:** bestanden · 22 Assets');
    expect(r.out).toContain('deckungsgleich mit dem Manifest');
    expect(r.code).toBe(0);
    const v = lauf('pruefen.mjs', ['--ziel', basis, '--ausgabe']);
    expect(v.out).toContain('**Ausgabebestand (52 erwartete Dateien):** vollständig, keine unerwarteten Einträge, keine Symlinks');
    expect(v.out).toContain(`Geprüfter Ordner: ${basis} (vollständige Ausgabevalidierung)`);
    expect(v.code).toBe(0);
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

  it('R06: beschädigte KI-Quelle – Abbruch vor dem Anlegen des Ausgabeordners', () => {
    const quellen = join(tmp, 'r06-quellen');
    mkdirSync(dirname(join(quellen, KI_QUELLE)), { recursive: true });
    writeFileSync(join(quellen, KI_QUELLE), 'beschädigt');
    const z = join(tmp, 'r06-ziel-a');
    const r = lauf('erzeugen.mjs', ['--ziel', z], { GMA_ASSET_QUELLEN: quellen });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`PNG nicht lesbar (beschädigt oder kein Bild): ${join(quellen, KI_QUELLE)}`);
    expect(existsSync(z)).toBe(false);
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

  // ---- GR-54 (GRAFIK-04.1.15, Variante B): Erzeugung nur in neue Ausgabeordner, keine Übernahme, keine Löschung ----
  function quelle(name: string, erzeuge: (p: string) => void) {
    const q = join(tmp, name);
    mkdirSync(dirname(join(q, KI_QUELLE)), { recursive: true });
    erzeuge(join(q, KI_QUELLE));
    return q;
  }
  /** Eigenes, leeres temporäres Verzeichnis je Lauf (TMPDIR), damit Standardausgaben isoliert bleiben. */
  let tdNr = 0;
  function td() { const d = join(tmp, `td-${++tdNr}`); mkdirSync(d); return d; }
  /** Optionale Fehlerinjektion nur im CLI-Prozess (node --import), kein Testhaken im Produktionscode. */
  function vorlade(code: string) {
    const p = join(tmp, `vorlade-${++tdNr}.mjs`);
    writeFileSync(p, `
      import { createRequire, syncBuiltinESMExports } from 'node:module';
      const cfs = createRequire(import.meta.url)('node:fs');
      ${code}
      syncBuiltinESMExports();`);
    return p;
  }
  function erzeugeCli(args: string[], opt: { env?: Record<string, string>; preload?: string; cwd?: string } = {}) {
    const r = spawnSync(NODE, [...(opt.preload ? ['--import', opt.preload] : []), join(SKRIPTE, 'erzeugen.mjs'), ...args], {
      encoding: 'utf8', env: { ...process.env, ...opt.env }, cwd: opt.cwd, maxBuffer: 1 << 26,
    });
    const out = `${r.stdout}\n${r.stderr}`;
    return { code: r.status, out, aus: out.match(/^Ausgabeordner: (\S+)$/m)?.[1] };
  }
  function erzeugeAsync(args: string[], env: Record<string, string>) {
    return new Promise<{ code: number | null; out: string; aus?: string }>((ok) => {
      const k = spawn(NODE, [join(SKRIPTE, 'erzeugen.mjs'), ...args], { env: { ...process.env, ...env } });
      let out = '';
      k.stdout.on('data', (d) => { out += d; });
      k.stderr.on('data', (d) => { out += d; });
      k.on('close', (code) => ok({ code, out, aus: out.match(/^Ausgabeordner: (\S+)$/m)?.[1] }));
    });
  }
  /** Erzeugte Dateien müssen byteidentisch zum eingecheckten Bestand sein (Ausgabe vollständig, nichts übernommen). */
  function gleichRepo(aus: string) {
    const erzeugt = dateiHashes(aus, ['art', 'docs']);
    expect(erzeugt.size).toBe(52);
    for (const [f, h] of erzeugt) expect(h, f).toBe(repoVorher.get(f));
  }
  const ERFOLG = /Erzeugung abgeschlossen: \S+ \(52 von 52 erwarteten Dateien, vollständige Ausgabevalidierung und Asset-Prüfung bestanden\)\.\nTechnisch geprüft, nicht gestalterisch freigegeben und nicht ins Repository übernommen/;

  it('GR-54: reguläre Erzeugung in einen neuen expliziten Ausgabeordner – geprüft, vollständig, bytegleich, Ordner bleibt', () => {
    const z = join(tmp, 'gr54-neu');
    const r = erzeugeCli(['--ziel', z]);
    expect(r.code).toBe(0);
    expect(r.aus).toBe(z);
    expect(r.out).toMatch(ERFOLG);
    gleichRepo(z);
    expect(statSync(z).mode & 0o777).toBe(0o700);
  }, ZEIT);

  it('GR-54: Standardaufruf ohne --ziel – zwei aufeinanderfolgende Läufe in getrennte neue Ordner, beide erhalten und bytegleich', () => {
    const d = td();
    const a = erzeugeCli([], { env: { TMPDIR: d } });
    const b = erzeugeCli([], { env: { TMPDIR: d } });
    expect([a.code, b.code]).toEqual([0, 0]);
    expect(a.aus).not.toBe(b.aus);
    expect(readdirSync(d).sort()).toEqual([a.aus, b.aus].map((p) => (p as string).slice(d.length + 1)).sort());
    expect(readdirSync(d).every((n) => n.startsWith('gma-assets-'))).toBe(true);
    expect(dateiHashes(a.aus as string, ['art', 'docs'])).toEqual(dateiHashes(b.aus as string, ['art', 'docs']));
    gleichRepo(a.aus as string);
  }, ZEIT);

  it('GR-54: parallel gestartete Läufe ohne --ziel schreiben in getrennte Ordner', async () => {
    const d = td();
    const [a, b] = await Promise.all([erzeugeAsync([], { TMPDIR: d }), erzeugeAsync([], { TMPDIR: d })]);
    expect([a.code, b.code]).toEqual([0, 0]);
    expect(a.aus).toBeTruthy();
    expect(a.aus).not.toBe(b.aus);
    expect(readdirSync(d)).toHaveLength(2);
    expect(dateiHashes(a.aus as string, ['art', 'docs'])).toEqual(dateiHashes(b.aus as string, ['art', 'docs']));
  }, ZEIT);

  it('GR-54: konkurrierende Anlage desselben expliziten Ausgabeordners – genau ein Lauf legt ihn an, der andere bricht ab', async () => {
    const z = join(tmp, 'gr54-wettlauf');
    const rs = await Promise.all([erzeugeAsync(['--ziel', z], {}), erzeugeAsync(['--ziel', z], {})]);
    expect(rs.map((r) => r.code).sort()).toEqual([0, 1]);
    const verlierer = rs.find((r) => r.code === 1) as { out: string };
    expect(verlierer.out).toContain(`Ausgabeordner ${z} nicht angelegt: Pfad existiert bereits`);
    expect(verlierer.out).not.toContain('Ausgabeordner: ');
    gleichRepo(z);
    expect(lauf('pruefen.mjs', ['--ziel', z]).code).toBe(0);
  }, ZEIT);

  it('GR-54: vorhandener Zielordner mit Nutzerdaten wird abgelehnt, Bestand unverändert', () => {
    const z = join(tmp, 'gr54-vorhanden');
    cpSync(basis, z, { recursive: true });
    writeFileSync(join(z, 'notiz.txt'), 'Nutzerdaten');
    writeFileSync(join(z, ART.paletteGpl), 'eigene Palette');
    const vorher = bestand(z);
    const r = erzeugeCli(['--ziel', z]);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Fehler: Ausgabeordner ${z} nicht angelegt: Pfad existiert bereits (vorhandene Ordner, auch leere, Dateien und Symlinks werden nie verwendet); nichts geschrieben.`);
    expect(bestand(z)).toEqual(vorher);
  }, ZEIT);

  it('GR-54: vorhandener leerer Zielordner wird abgelehnt und bleibt leer', () => {
    const z = join(tmp, 'gr54-leer');
    mkdirSync(z);
    const r = erzeugeCli(['--ziel', z]);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Ausgabeordner ${z} nicht angelegt: Pfad existiert bereits`);
    expect(readdirSync(z)).toEqual([]);
  }, ZEIT);

  it('GR-54: vorhandene Zieldatei, Symlink auf einen Ordner und verwaister Symlink werden abgelehnt, nichts verändert', () => {
    const d = join(tmp, 'gr54-pfade');
    mkdirSync(join(d, 'echt'), { recursive: true });
    writeFileSync(join(d, 'echt', 'daten.txt'), 'bleibt');
    writeFileSync(join(d, 'datei'), 'bleibt');
    symlinkSync(join(d, 'echt'), join(d, 'link'));
    symlinkSync(join(d, 'gibt-es-nicht'), join(d, 'verwaist'));
    const vorher = bestand(join(d, 'echt'));
    for (const n of ['datei', 'link', 'verwaist']) {
      const r = erzeugeCli(['--ziel', join(d, n)]);
      expect(r.code, n).toBe(1);
      expect(r.out, n).toContain(`Ausgabeordner ${join(d, n)} nicht angelegt: Pfad existiert bereits`);
    }
    expect(bestand(join(d, 'echt'))).toEqual(vorher);
    expect(readdirSync(d).sort()).toEqual(['datei', 'echt', 'link', 'verwaist']);
    expect(readFileSync(join(d, 'datei'), 'utf8')).toBe('bleibt');
    expect(readlinkSync(join(d, 'link'))).toBe(join(d, 'echt'));
    expect(readlinkSync(join(d, 'verwaist'))).toBe(join(d, 'gibt-es-nicht'));
    expect(existsSync(join(d, 'gibt-es-nicht'))).toBe(false);
  }, ZEIT);

  it('GR-54: Ziele im Repository werden abgelehnt (eingecheckte Assets unberührt), auch relativ und über einen Symlink', () => {
    const d = join(tmp, 'gr54-repo');
    mkdirSync(d);
    symlinkSync(join(ROOT, 'art'), join(d, 'art-link'));
    for (const [arg, cwd] of [[join(ROOT, 'art', 'gr54-neu'), undefined], ['gr54-neu', join(ROOT, 'art', 'src')], [join(d, 'art-link', 'gr54-neu'), undefined], [ROOT, undefined]] as const) {
      const r = erzeugeCli(['--ziel', arg], { cwd });
      expect(r.code, arg).toBe(1);
      expect(r.out, arg).toMatch(/abgelehnt: liegt im Repository|Pfad existiert bereits/);
    }
    expect(existsSync(join(ROOT, 'art', 'gr54-neu'))).toBe(false);
    expect(existsSync(join(ROOT, 'art', 'src', 'gr54-neu'))).toBe(false);
  }, ZEIT);

  it('GR-54: Fehler beim Anlegen des Ausgabeordners – fehlender bzw. ungeeigneter Elternpfad und E/A-Fehler, Pfad und Ursache gemeldet', () => {
    const fehlt = join(tmp, 'gr54-fehlt', 'aus');
    let r = erzeugeCli(['--ziel', fehlt]);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Ausgabeordner ${fehlt} nicht angelegt: übergeordneter Ordner nicht vorhanden oder nicht lesbar (ENOENT); nichts geschrieben.`);
    expect(existsSync(dirname(fehlt))).toBe(false);
    writeFileSync(join(tmp, 'gr54-datei'), 'x');
    r = erzeugeCli(['--ziel', join(tmp, 'gr54-datei', 'aus')]);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Ausgabeordner ${join(tmp, 'gr54-datei', 'aus')} nicht angelegt`);
    const z = join(tmp, 'gr54-eio');
    r = erzeugeCli(['--ziel', z], { preload: vorlade(`
      const o = cfs.mkdirSync;
      cfs.mkdirSync = function (p, ...a) { if (String(p) === ${JSON.stringify(z)}) throw Object.assign(new Error('EIO: simulierter E/A-Fehler'), { code: 'EIO' }); return o.call(this, p, ...a); };`) });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Fehler: Ausgabeordner ${z} nicht angelegt: EIO; nichts geschrieben.`);
    expect(existsSync(z)).toBe(false);
    const d = td();
    r = erzeugeCli([], { env: { TMPDIR: join(d, 'fehlt') } });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Fehler: Ausgabeordner nicht angelegt unter ${join(d, 'fehlt')} (ENOENT); nichts geschrieben.`);
    expect(readdirSync(d)).toEqual([]);
  }, ZEIT);

  it('GR-54: Fehler während der Erzeugung – unvollständige Ausgabe bleibt zur Diagnose erhalten, NICHT freigegeben', () => {
    const q = quelle('gr54-q-klein', (p) => convert(['-size', '64x64', 'xc:#C8AF9C', `PNG24:${p}`]));
    const z = join(tmp, 'gr54-erzeugungsfehler');
    const r = erzeugeCli(['--ziel', z], { env: { GMA_ASSET_QUELLEN: q } });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Fehler: Erzeugung abgebrochen in grafik-04-1-r08.mjs: KI-Quelle ungeeignet (64 × 64, verlangt quadratisch ab 512 px): ${join(q, KI_QUELLE)}`);
    expect(r.out).toContain(`Ausgabe NICHT freigegeben, zur Diagnose erhalten: ${z}`);
    expect(r.out).not.toContain('Erzeugung abgeschlossen');
    expect(existsSync(join(z, ART.paletteGpl))).toBe(true); // erster Schritt vollständig, erhalten
    expect(existsSync(join(z, ART.portraet))).toBe(false);
  }, ZEIT);

  it('GR-54: Fehler während der Validierung (einfarbige KI-Quelle 512 × 512) – Ursache gemeldet, Ausgabe erhalten, NICHT freigegeben', () => {
    const q = quelle('gr54-q-einfarbig', (p) => convert(['-size', '512x512', 'xc:#C8AF9C', `PNG24:${p}`]));
    const z = join(tmp, 'gr54-pruefehler');
    const r = erzeugeCli(['--ziel', z], { env: { GMA_ASSET_QUELLEN: q } });
    expect(r.code).toBe(1);
    expect(r.out).toContain('Fehler: Ausgabevalidierung im Ausgabeordner fehlgeschlagen.');
    expect(r.out).toMatch(/zh_por_herr-winkel_v1[^\n]*1 Farben, mindestens 16 verlangt/);
    expect(r.out).toContain(`Ausgabe NICHT freigegeben, zur Diagnose erhalten: ${z}`);
    expect(r.out).not.toContain('Erzeugung abgeschlossen');
    expect(dateiHashes(z, ['art', 'docs']).size).toBe(52);
  }, ZEIT);

  it('GR-54: fremde Datei im Ausgabeordner wird nicht überschrieben – Abbruch mit Pfad, fremder Inhalt bleibt', () => {
    const z = join(tmp, 'gr54-fremddatei');
    const palette = join(z, 'art', 'palette');
    const r = erzeugeCli(['--ziel', z], { preload: vorlade(`
      const o = cfs.mkdirSync;
      cfs.mkdirSync = function (p, ...a) { const e = o.call(this, p, ...a); if (String(p) === ${JSON.stringify(palette)}) cfs.writeFileSync(${JSON.stringify(join(palette, 'zahlenheim.gpl'))}, 'FREMD'); return e; };`) });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Fehler: Erzeugung abgebrochen in grafik-04-1.mjs: Datei existiert bereits, nicht überschrieben: ${join(palette, 'zahlenheim.gpl')}`);
    expect(r.out).toContain(`Ausgabe NICHT freigegeben, zur Diagnose erhalten: ${z}`);
    expect(readFileSync(join(palette, 'zahlenheim.gpl'), 'utf8')).toBe('FREMD');
  }, ZEIT);

  it('GR-54: fremde Notiz im Ausgabeordner während des Laufs bleibt erhalten (Reviewfall P1: keine Bestandsaufnahme, keine Löschung)', () => {
    // GR-55: Die Notiz ist eine unerwartete Datei im vollständigen Ausgabebestand → NICHT freigegeben, Notiz bleibt.
    const z = join(tmp, 'gr54-notiz');
    const r = erzeugeCli(['--ziel', z], { preload: vorlade(`
      const o = cfs.mkdirSync;
      cfs.mkdirSync = function (p, ...a) { const e = o.call(this, p, ...a); if (String(p) === ${JSON.stringify(z)}) cfs.writeFileSync(${JSON.stringify(join(z, 'notiz.txt'))}, 'fremde Notiz'); return e; };`) });
    expect(r.code).toBe(1);
    expect(r.out).toContain('unerwartete Datei: notiz.txt');
    expect(r.out).toContain(`Ausgabe NICHT freigegeben, zur Diagnose erhalten: ${z}`);
    expect(readFileSync(join(z, 'notiz.txt'), 'utf8')).toBe('fremde Notiz');
    gleichRepo(z);
  }, ZEIT);

  it('GR-54: nachträglich veränderte Dateien und Notizen in vorhandenen Ausgaben bleiben bei weiteren Läufen unberührt (Reviewfälle P1/P2)', () => {
    const z = join(tmp, 'gr54-nachher');
    expect(erzeugeCli(['--ziel', z]).code).toBe(0);
    writeFileSync(join(z, 'notiz.txt'), 'Notiz');
    const p = join(z, ART.paletteGpl);
    const alt = readFileSync(p);
    writeFileSync(p, Buffer.alloc(alt.length, 0x41)); // gleiche Größe, gleicher Inode, anderer Inhalt
    const vorher = bestand(z);
    expect(erzeugeCli(['--ziel', z]).code).toBe(1); // derselbe Ordner wird nie wiederverwendet
    const d = td();
    expect(erzeugeCli([], { env: { TMPDIR: d } }).code).toBe(0);
    expect(lauf('regression.mjs', [], { TMPDIR: d }).code).toBe(0);
    expect(bestand(z)).toEqual(vorher);
  }, ZEIT * 2);

  it('GR-54: Produktionspfad ohne Lösch-, Umbenennungs-, Link- und Kopieroperationen; geschrieben wird nur über neueDatei (Flag wx)', () => {
    const dateien: string[] = [];
    const walk = (d: string): void => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.mjs')) dateien.push(p); } };
    walk(SKRIPTE);
    expect(dateien.some((f) => f.endsWith(join('lib', 'uebernahme.mjs')) || f.endsWith(join('lib', 'arbeitsordner.mjs')))).toBe(false);
    for (const f of dateien) {
      const t = readFileSync(f, 'utf8');
      expect(t, f).not.toMatch(/\b(rmSync|rmdirSync|unlinkSync|renameSync|linkSync|symlinkSync|copyFileSync|cpSync|truncateSync)\b|\brm\(|\bunlink\(/);
      if (!f.endsWith(join('lib', 'image.mjs'))) expect(t, f).not.toMatch(/writeFileSync|appendFileSync|createWriteStream/);
      // GR-55: Ordner nur über ordner() (lib/image.mjs) bzw. neuerAusgabeordner(); nie rekursiv (folgt Symlinks)
      expect(t, f).not.toMatch(/recursive:\s*true/);
      if (!f.endsWith(join('lib', 'image.mjs')) && !f.endsWith(join('lib', 'ausgabe.mjs'))) expect(t, f).not.toMatch(/mkdirSync|mkdtempSync/);
      // GR-55: ImageMagick nur mit stdout-Ausgabe (kein Dateiziel, kein -write)
      if (!f.endsWith(join('lib', 'image.mjs'))) expect(t, f).not.toMatch(/'-write'|PNG32:\$\{|png:\$\{/);
    }
    // GR-55: im() lehnt jedes Dateiziel von ImageMagick ab, bevor convert startet
    const ziel = join(tmp, 'gr55-im-dateiziel.png');
    const r = spawnSync(NODE, ['--input-type=module', '-e', `import { im } from ${JSON.stringify(join(SKRIPTE, 'lib', 'image.mjs'))};
      for (const a of [['xc:red', process.argv[1]], ['xc:red', '-write', process.argv[1], 'PNG:-']]) { try { im('convert', a); console.log('geschrieben'); } catch (e) { console.log(e.message); } }`, ziel], { encoding: 'utf8' });
    expect(r.stdout).toContain(`ImageMagick darf nur über stdout ausgeben (Ausgabe „${ziel}“)`);
    expect(r.stdout).toContain('ImageMagick darf nur über stdout ausgeben (Ausgabe „PNG:-“)');
    expect(r.stdout).not.toContain('geschrieben');
    expect(existsSync(ziel)).toBe(false);
    expect(readFileSync(join(SKRIPTE, 'lib', 'image.mjs'), 'utf8').match(/writeFileSync\(/g)).toHaveLength(1);
  });

  it('GR-54: direkte Aufrufe der Erzeugungsmodule schreiben nichts, auch mit der früheren Umgebungsvariable auf das Repository', () => {
    const d = td();
    for (const s of ['grafik-04-1.mjs', 'grafik-04-1-r08.mjs']) {
      const r = spawnSync(NODE, [join(SKRIPTE, s)], { encoding: 'utf8', cwd: d, env: { ...process.env, GMA_ASSET_ZIEL: ROOT, TMPDIR: d } });
      expect(r.status, s).toBe(1);
      expect(r.stderr, s).toContain('Erzeugungsmodule nicht direkt aufrufen');
    }
    expect(readdirSync(d)).toEqual([]);
  }, ZEIT);

  it('GR-54: Prüfbericht wird nur neu angelegt, ein vorhandener Bericht nicht überschrieben', () => {
    const p = join(tmp, 'gr54-bericht.txt');
    writeFileSync(p, 'alter Bericht');
    const r = lauf('pruefen.mjs', ['--ziel', basis, '--bericht', p]);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Datei existiert bereits, nicht überschrieben: ${p}`);
    expect(readFileSync(p, 'utf8')).toBe('alter Bericht');
    const neu = join(tmp, 'gr54-bericht-neu.txt');
    expect(lauf('pruefen.mjs', ['--ziel', basis, '--bericht', neu]).code).toBe(0);
    expect(readFileSync(neu, 'utf8')).toContain('**Ergebnis:** bestanden · 22 Assets');
  }, ZEIT);

  // =====================================================================================================
  // GRAFIK-04.1.16 (GR-55): einheitlicher exklusiver Schreibweg, Ausgabegrenzen, vollständiger Sollbestand
  // =====================================================================================================
  const REF = 'docs/zahlenheim/grafik-04/referenz';
  const VN = { komposition: 'r091_vorher-nachher_komposition_3x.png', bogen: 'r091_vorher-nachher_assetbogen_3x.png' };
  /** Alle Einträge unterhalb von d (lstat, folgt keinem Symlink): Dateien, Ordner, Symlinks. */
  function eintraege(d: string): string[] {
    const out: string[] = [];
    const walk = (x: string): void => { for (const n of readdirSync(x)) { const p = join(x, n); out.push(relative(d, p)); if (lstatSync(p).isDirectory()) walk(p); } };
    walk(d);
    return out.sort();
  }
  const dateienIn = (d: string) => eintraege(d).filter((e) => lstatSync(join(d, e)).isFile());
  function vorherNachher(args: string[], opt: { env?: Record<string, string>; preload?: string; wurzel?: string } = {}) {
    const r = spawnSync(NODE, [...(opt.preload ? ['--import', opt.preload] : []), join(opt.wurzel ?? ROOT, 'scripts', 'assets', 'vorher-nachher.mjs'), ...args], {
      encoding: 'utf8', env: { ...process.env, ...opt.env }, maxBuffer: 1 << 26,
    });
    return { code: r.status, out: `${r.stdout}\n${r.stderr}` };
  }
  /** Echte Git-Historie mit Commit 202ef5d vorhanden? (flacher CI-Checkout: nein) */
  const HISTORIE = spawnSync('git', ['-C', ROOT, 'cat-file', '-e', '202ef5d^{commit}']).status === 0;
  /**
   * Temporäre Repositorykopie für vorher-nachher.mjs, unabhängig von der Git-Historie: scripts/assets, die
   * nachher-Bilder R-09 und ein eigenes Git-Repository, dessen Tag „202ef5d“ die Vorher-Bilder enthält.
   */
  function vnKopie() {
    const k = repoKopie();
    const git = (...a: string[]) => { const r = spawnSync('git', ['-C', k, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', ...a], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr); };
    mkdirSync(join(k, REF), { recursive: true });
    for (const n of ['r09_referenzkomposition_1x.png', 'r09_assetbogen_1x.png']) cpSync(join(ROOT, REF, n), join(k, REF, n));
    git('init', '-q');
    git('add', REF);
    git('commit', '-q', '-m', 'vorher');
    git('tag', '202ef5d');
    return k;
  }
  /** Temporäre Repositorykopie (nur scripts/assets; Eingaben gelesen aus dem echten Repository). */
  function repoKopie() {
    const k = join(tmp, `repo-${++tdNr}`);
    mkdirSync(join(k, 'scripts'), { recursive: true });
    cpSync(SKRIPTE, join(k, 'scripts', 'assets'), { recursive: true });
    return k;
  }
  function erzeugeIn(k: string, args: string[], opt: { env?: Record<string, string>; cwd?: string; skript?: string } = {}) {
    const r = spawnSync(NODE, [join(k, 'scripts', 'assets', opt.skript ?? 'erzeugen.mjs'), ...args], {
      encoding: 'utf8', env: { ...process.env, GMA_ASSET_QUELLEN: ROOT, ...opt.env }, cwd: opt.cwd, maxBuffer: 1 << 26,
    });
    return { code: r.status, out: `${r.stdout}\n${r.stderr}` };
  }
  /** Eingriff im CLI-Prozess unmittelbar vor der Ausgabevalidierung (z = Ausgabeordner). */
  function vorValidierung(code: string) {
    return vorlade(`
      const cp = createRequire(import.meta.url)('node:child_process');
      const o = cp.execFileSync;
      cp.execFileSync = function (f, args, ...r) {
        if (Array.isArray(args) && String(args[0]).endsWith('pruefen.mjs')) { const z = args[args.indexOf('--ziel') + 1]; ${code} }
        return o.call(this, f, args, ...r);
      };`);
  }

  // ---- P1: Vorher-nachher ----
  it('GR-55 P1: Vorher-nachher – vier Dateien; ImageMagick nur über stdout, genau ein nicht leerer Schreibvorgang je Bild (Repositorykopie)', () => {
    const k = vnKopie(), z = join(tmp, 'gr55-vn'), log = join(tmp, 'gr55-vn.log');
    const r = vorherNachher(['--ziel', z], { wurzel: k, preload: vorlade(`
      const cp = createRequire(import.meta.url)('node:child_process');
      const oe = cp.execFileSync, ow = cfs.writeFileSync, ap = (l, z) => ow.call(cfs, l, z, { flag: 'a' });
      cp.execFileSync = function (f, args, ...r) { if (f === 'convert') ap(${JSON.stringify(log)}, JSON.stringify({ convert: args.at(-1) }) + '\\n'); return oe.call(this, f, args, ...r); };
      cfs.writeFileSync = function (p, d, ...r) { ap(${JSON.stringify(log)}, JSON.stringify({ datei: String(p), n: d.length }) + '\\n'); return ow.call(this, p, d, ...r); };`) });
    expect(r.code, r.out).toBe(0);
    expect(dateienIn(z)).toEqual([VN.bogen, VN.komposition, 'vorher/r09_assetbogen_1x.png', 'vorher/r09_referenzkomposition_1x.png']);
    for (const f of Object.values(VN)) expect(readFileSync(join(z, f)).subarray(0, 4).toString('latin1'), f).toBe('\x89PNG');
    const eintr = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    for (const e of eintr.filter((x) => 'convert' in x)) expect(e.convert).toMatch(/^-version$|(^|:)-$/);
    for (const f of Object.values(VN)) {
      const w = eintr.filter((x) => x.datei === join(z, f));
      expect(w, f).toHaveLength(1);
      expect(w[0].n, f).toBeGreaterThan(0);
    }
  }, ZEIT);

  it('GR-55 P1: fremde Datei am Bildziel bleibt bytegleich; Konflikt mit Fehlerstatus und Pfad', () => {
    const k = vnKopie(), z = join(tmp, 'gr55-vn-fremd'), ziel = join(z, VN.komposition);
    const fremd = Buffer.from('fremder Inhalt, nicht überschreiben');
    const r = vorherNachher(['--ziel', z], { wurzel: k, preload: vorlade(`
      const o = cfs.mkdirSync;
      cfs.mkdirSync = function (p, ...a) { const e = o.call(this, p, ...a); if (String(p) === ${JSON.stringify(z)}) cfs.writeFileSync(${JSON.stringify(ziel)}, ${JSON.stringify(fremd.toString())}); return e; };`) });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Datei existiert bereits, nicht überschrieben: ${ziel}`);
    expect(r.out).toContain(`Ausgabe erhalten: ${z}`);
    expect(readFileSync(ziel).equals(fremd)).toBe(true);
  }, ZEIT);

  it('GR-55 P1: vorhandener Symlink am Bildziel bleibt samt Linkziel unverändert', () => {
    const k = vnKopie(), d = td(), z = join(d, 'aus'), ziel = join(z, VN.komposition), linkziel = join(d, 'linkziel.txt');
    writeFileSync(linkziel, 'Linkziel bleibt');
    const r = vorherNachher(['--ziel', z], { wurzel: k, preload: vorlade(`
      const o = cfs.mkdirSync;
      cfs.mkdirSync = function (p, ...a) { const e = o.call(this, p, ...a); if (String(p) === ${JSON.stringify(z)}) cfs.symlinkSync(${JSON.stringify(linkziel)}, ${JSON.stringify(ziel)}); return e; };`) });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Datei existiert bereits, nicht überschrieben: ${ziel}`);
    expect(lstatSync(ziel).isSymbolicLink()).toBe(true);
    expect(readlinkSync(ziel)).toBe(linkziel);
    expect(readFileSync(linkziel, 'utf8')).toBe('Linkziel bleibt');
  }, ZEIT);

  it.skipIf(!HISTORIE)('GR-55 P1: Vorher-nachher mit der echten Historie – beide Vergleichsbilder bytegleich zu den eingecheckten Fassungen (nur mit Commit 202ef5d; im flachen CI-Checkout übersprungen)', () => {
    const z = join(tmp, 'gr55-vn-echt');
    const r = vorherNachher(['--ziel', z]);
    expect(r.code, r.out).toBe(0);
    expect(dateienIn(z)).toHaveLength(4);
    for (const f of Object.values(VN)) expect(readFileSync(join(z, f)).equals(readFileSync(join(ROOT, REF, f))), f).toBe(true);
  }, ZEIT);

  // ---- P2: Repository- und Ausgabegrenzen ----
  it('GR-55 P2: Repositorygrenze – „..beweise“ und weitere Namen mit zwei führenden Punkten im Repository (absolut und relativ) vor der Anlage abgelehnt', () => {
    const k = repoKopie(), vorher = bestand(k);
    for (const [arg, cwd] of [[join(k, '..beweise'), undefined], [join(k, '...'), undefined], [join(k, '..x.y'), undefined], [join(k, 'scripts', '..beweise'), undefined], ['..beweise', k], [join('scripts', '..b'), k]] as const) {
      const r = erzeugeIn(k, ['--ziel', arg], { cwd });
      expect(r.code, arg).toBe(1);
      expect(r.out, arg).toContain('abgelehnt: liegt im Repository');
      expect(r.out, arg).toContain('Nichts angelegt.');
    }
    expect(bestand(k)).toEqual(vorher);
  }, ZEIT);

  it('GR-55 P2: Standardziel – TMPDIR im Repository und TMPDIR-Symlink ins Repository abgelehnt (erzeugen, regression), nichts angelegt', () => {
    const k = repoKopie(), d = td();
    mkdirSync(join(k, 'tmp'));
    mkdirSync(join(k, 'tmp2'));
    symlinkSync(join(k, 'tmp2'), join(d, 'tmp-link'));
    const vorher = bestand(k);
    for (const t of [join(k, 'tmp'), join(d, 'tmp-link')]) {
      for (const skript of ['erzeugen.mjs', 'regression.mjs']) {
        const r = erzeugeIn(k, [], { env: { TMPDIR: t }, skript });
        expect(r.code, `${skript} ${t}`).toBe(1);
        expect(r.out, `${skript} ${t}`).toContain('abgelehnt: liegt im Repository');
      }
    }
    expect(bestand(k)).toEqual(vorher);
    expect(readdirSync(d)).toEqual(['tmp-link']);
  }, ZEIT);

  it('GR-55 P2: legitimer Symlink-Elternpfad außerhalb des Repositorys (wie /var unter macOS) bleibt zulässig; Ausgabe kanonisch', () => {
    const d = td();
    mkdirSync(join(d, 'echt'));
    symlinkSync(join(d, 'echt'), join(d, 'link'));
    const a = erzeugeCli(['--ziel', join(d, 'link', '..ausgabe')]);
    expect(a.code, a.out).toBe(0);
    expect(a.aus).toBe(join(d, 'echt', '..ausgabe'));
    expect(a.out).toMatch(ERFOLG);
    gleichRepo(a.aus as string);
    const b = erzeugeCli([], { env: { TMPDIR: join(d, 'link') } });
    expect(b.code, b.out).toBe(0);
    expect(dirname(b.aus as string)).toBe(join(d, 'echt'));
    expect(readdirSync(d).sort()).toEqual(['echt', 'link']);
  }, ZEIT);

  it('GR-55 P2: stabiler Symlink aus/art auf einen Nachbarordner – Abbruch mit Pfad, außerhalb nichts geschrieben, Symlink und Nachbar unverändert', () => {
    const d = td(), z = join(d, 'aus'), nachbar = join(d, 'nachbar');
    mkdirSync(nachbar);
    writeFileSync(join(nachbar, 'bleibt.txt'), 'Nachbardaten');
    const r = erzeugeCli(['--ziel', z], { preload: vorlade(`
      const o = cfs.mkdirSync;
      cfs.mkdirSync = function (p, ...a) { const e = o.call(this, p, ...a); if (String(p) === ${JSON.stringify(z)}) cfs.symlinkSync(${JSON.stringify(nachbar)}, ${JSON.stringify(join(z, 'art'))}); return e; };`) });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Symlink im Ausgabepfad, nichts geschrieben: ${join(z, 'art')}`);
    expect(r.out).toContain(`Ausgabe NICHT freigegeben, zur Diagnose erhalten: ${z}`);
    expect(r.out).not.toContain('Erzeugung abgeschlossen');
    expect(eintraege(nachbar)).toEqual(['bleibt.txt']);
    expect(readFileSync(join(nachbar, 'bleibt.txt'), 'utf8')).toBe('Nachbardaten');
    expect(readlinkSync(join(z, 'art'))).toBe(nachbar);
    expect(readdirSync(d).sort()).toEqual(['aus', 'nachbar']);
  }, ZEIT);

  it('GR-55 P2: Symlink in einem tiefer verschachtelten Unterordner und Datei als Elternbestandteil – Abbruch, Fremddaten unverändert', () => {
    const d = td(), z = join(d, 'aus'), nachbar = join(d, 'nachbar'), referenz = join(z, REF);
    mkdirSync(nachbar);
    let r = erzeugeCli(['--ziel', z], { preload: vorlade(`
      const o = cfs.mkdirSync;
      cfs.mkdirSync = function (p, ...a) { const e = o.call(this, p, ...a); if (String(p) === ${JSON.stringify(referenz)}) cfs.symlinkSync(${JSON.stringify(nachbar)}, ${JSON.stringify(join(referenz, 'vorschau'))}); return e; };`) });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Symlink im Ausgabepfad, nichts geschrieben: ${join(referenz, 'vorschau')}`);
    expect(readdirSync(nachbar)).toEqual([]);
    const z2 = join(d, 'aus2');
    r = erzeugeCli(['--ziel', z2], { preload: vorlade(`
      const o = cfs.mkdirSync;
      cfs.mkdirSync = function (p, ...a) { const e = o.call(this, p, ...a); if (String(p) === ${JSON.stringify(z2)}) cfs.writeFileSync(${JSON.stringify(join(z2, 'docs'))}, 'Datei statt Ordner'); return e; };`) });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Kein Ordner im Ausgabepfad, nichts geschrieben: ${join(z2, 'docs')}`);
    expect(readFileSync(join(z2, 'docs'), 'utf8')).toBe('Datei statt Ordner');
    expect(readdirSync(d).sort()).toEqual(['aus', 'aus2', 'nachbar']);
  }, ZEIT);

  it('GR-55 P2: direkt importierte Erzeugungsfunktion und neueDatei() folgen keinem Symlink im Ausgabepfad', () => {
    const d = td(), z = join(d, 'aus'), nachbar = join(d, 'nachbar');
    mkdirSync(z);
    mkdirSync(nachbar);
    symlinkSync(nachbar, join(z, 'art'));
    const code = `
      import { erzeugen } from ${JSON.stringify(join(SKRIPTE, 'grafik-04-1.mjs'))};
      import { neueDatei } from ${JSON.stringify(join(SKRIPTE, 'lib', 'image.mjs'))};
      const f = [];
      try { erzeugen(process.argv[1]); } catch (e) { f.push(e.message); }
      try { neueDatei(process.argv[1] + '/art/x.txt', 'x'); } catch (e) { f.push(e.message); }
      console.log(JSON.stringify(f));`;
    const r = spawnSync(NODE, ['--input-type=module', '-e', code, z], { encoding: 'utf8' });
    expect(r.status, r.stderr).toBe(0);
    expect(JSON.parse(r.stdout.trim())).toEqual([0, 1].map(() => `Symlink im Ausgabepfad, nichts geschrieben: ${join(z, 'art')}`));
    expect(readdirSync(nachbar)).toEqual([]);
  }, ZEIT);

  // ---- P2: vollständiger Sollbestand ----
  it('GR-55 P2: fehlende Referenzausgabe r08_abgleich-weltfigur.png unmittelbar vor der Validierung – Fehlerstatus, Diagnose, Ausgabe erhalten', () => {
    const z = join(tmp, 'gr55-r08-fehlt'), f = `${REF}/r08_abgleich-weltfigur.png`;
    const r = erzeugeCli(['--ziel', z], { preload: vorValidierung(`cfs.unlinkSync(z + '/' + ${JSON.stringify(f)});`) });
    expect(r.code).toBe(1);
    expect(r.out).toContain(`fehlt: ${f}`);
    expect(r.out).toContain(`Ausgabe NICHT freigegeben, zur Diagnose erhalten: ${z}`);
    expect(r.out).not.toContain('Erzeugung abgeschlossen');
    expect(dateienIn(z)).toHaveLength(51);
  }, ZEIT);

  it('GR-55 P2: GPL-Palette bei gleicher Größe im selben Inode verändert – erkannt (Erzeugung, Ausgabevalidierung, Manifestprüfung)', () => {
    const z = join(tmp, 'gr55-gpl'), p = join(z, ART.paletteGpl);
    const r = erzeugeCli(['--ziel', z], { preload: vorValidierung(`
      const p = z + '/art/palette/zahlenheim.gpl', t = cfs.readFileSync(p, 'utf8');
      cfs.writeFileSync(p, t.replace(' 22  20  27\\tN0', ' 22  20  28\\tN0'));`) });
    expect(r.code).toBe(1);
    expect(r.out).toContain('GPL-Palettendatei weicht von Palette v2 ab (Zeile 5)');
    expect(r.out).toContain(`Ausgabe NICHT freigegeben, zur Diagnose erhalten: ${z}`);
    expect(statSync(p).size).toBe(statSync(join(ROOT, ART.paletteGpl)).size);
    expect(lauf('pruefen.mjs', ['--ziel', z]).code).toBe(1);
    expect(lauf('pruefen.mjs', ['--ziel', z, '--ausgabe']).code).toBe(1);
  }, ZEIT);

  const BESTAND_FAELLE: Array<[string, (z: string) => void, string[], boolean]> = [
    ['fehlendes Quellasset', (z) => unlinkSync(join(z, ART.gehweg)), [`fehlt: ${ART.gehweg}`], false],
    // GR-56: Strukturfehler beenden die Ausgabevalidierung vor jeder Inhaltsprüfung; „GPL-Palettendatei fehlt“
    // (Inhaltsprüfung) meldet weiterhin die Manifestprüfung
    ['fehlende Palettendatei', (z) => unlinkSync(join(z, ART.paletteGpl)), [`fehlt: ${ART.paletteGpl}`, 'keine Inhaltsprüfung durchgeführt'], false],
    ['fehlende erwartete Datei mit Ersatzdatei (weiterhin 52 Dateien)', (z) => { unlinkSync(join(z, `${REF}/r09_assetbogen_4x.png`)); writeFileSync(join(z, `${REF}/r09_assetbogen_4x_kopie.png`), readFileSync(join(z, `${REF}/r09_assetbogen_1x.png`))); },
      [`fehlt: ${REF}/r09_assetbogen_4x.png`, `unerwartete Datei: ${REF}/r09_assetbogen_4x_kopie.png`], true],
    ['unerwartete Datei im Wurzelverzeichnis', (z) => writeFileSync(join(z, 'notiz.txt'), 'Notiz'), ['unerwartete Datei: notiz.txt'], true],
    ['unerwartete Datei und unerwarteter Ordner in Unterverzeichnissen', (z) => { writeFileSync(join(z, `${REF}/vorschau/extra.png`), 'x'); mkdirSync(join(z, 'art', 'extra')); },
      [`unerwartete Datei: ${REF}/vorschau/extra.png`, 'unerwarteter Ordner: art/extra'], true],
    ['Symlink anstelle einer erwarteten regulären Datei', (z) => { const f = join(z, `${REF}/r09_assetbogen_4x.png`), k = `${z}-linkziel.png`; cpSync(f, k); unlinkSync(f); symlinkSync(k, f); },
      [`Symlink (nicht verfolgt): ${REF}/r09_assetbogen_4x.png`], true],
    ['beschädigtes Manifest-PNG', (z) => writeFileSync(join(z, ART.gehweg), 'kein PNG'), [`PNG nicht lesbar (beschädigt oder kein Bild): ${ART.gehweg}`, `keine PNG-Datei: ${ART.gehweg}`], false],
  ];
  for (const [name, manipuliere, befunde, manifestBesteht] of BESTAND_FAELLE) {
    it(`GR-55 P2: Ausgabevalidierung – ${name}: Fehlerstatus, konkrete Diagnose, Ordner genannt, Daten erhalten`, () => {
      const z = join(tmp, `gr55-bestand-${++tdNr}`);
      cpSync(basis, z, { recursive: true });
      manipuliere(z);
      const vorher = eintraege(z).map((e) => [e, lstatSync(join(z, e)).isFile() ? readFileSync(join(z, e)).toString('hex') : lstatSync(join(z, e)).isSymbolicLink() ? readlinkSync(join(z, e)) : 'dir']);
      if (name.includes('52')) expect(dateienIn(z)).toHaveLength(52);
      const r = lauf('pruefen.mjs', ['--ziel', z, '--ausgabe']);
      expect(r.code, r.out).toBe(1);
      expect(r.out).not.toContain('**Ergebnis:** bestanden');
      for (const b of befunde) expect(r.out).toContain(b);
      expect(r.out).toContain(`Geprüfter Ordner: ${z} (vollständige Ausgabevalidierung)`);
      expect(eintraege(z).map((e) => [e, lstatSync(join(z, e)).isFile() ? readFileSync(join(z, e)).toString('hex') : lstatSync(join(z, e)).isSymbolicLink() ? readlinkSync(join(z, e)) : 'dir'])).toEqual(vorher);
      // engere Manifestprüfung (ohne --ausgabe) behält ihre bisherige Funktion
      expect(lauf('pruefen.mjs', ['--ziel', z]).code).toBe(manifestBesteht ? 0 : 1);
    }, ZEIT);
  }

  // =====================================================================================================
  // GRAFIK-04.1.17 (GR-56): Struktur vor Inhalt, Berichtspfad, widerspruchsfreie Regressionsmeldungen
  // =====================================================================================================
  /**
   * Startet node mit externem Zeitwächter in eigener Prozessgruppe. Nach Ablauf wird die ganze Gruppe (auch
   * Enkelprozesse wie ein blockierter Validator) mit SIGKILL beendet; rest nennt danach noch lebende Prozesse.
   */
  function mitWaechter(args: string[], opt: { env?: Record<string, string>; cwd?: string; ms?: number } = {}) {
    return new Promise<{ code: number | null; out: string; zeit: boolean; rest: string[] }>((ok) => {
      const k = spawn(NODE, args, { env: { ...process.env, ...opt.env }, cwd: opt.cwd, detached: true });
      const pg = k.pid as number;
      let out = '', zeit = false;
      k.stdout.on('data', (x) => { out += x; });
      k.stderr.on('data', (x) => { out += x; });
      const t = setTimeout(() => { zeit = true; try { process.kill(-pg, 'SIGKILL'); } catch { /* bereits beendet */ } }, opt.ms ?? 30_000);
      k.on('close', (code) => {
        clearTimeout(t);
        setTimeout(() => {
          const ps = spawnSync('ps', ['-A', '-o', 'pid=,pgid=,stat='], { encoding: 'utf8' }).stdout;
          const rest = ps.split('\n').map((z) => z.trim().split(/\s+/)).filter(([, g, s]) => Number(g) === pg && !String(s).startsWith('Z')).map(([p]) => String(p));
          if (rest.length) try { process.kill(-pg, 'SIGKILL'); } catch { /* bereits beendet */ }
          ok({ code, out, zeit, rest });
        }, 150);
      });
    });
  }
  /** Protokollierende Fixture: Datei- und ImageMagick-Zugriffe des Validatorprozesses (pruefen.mjs) als JSON-Zeilen. */
  function protokoll(log: string) {
    return vorlade(`
      if (String(process.argv[1]).endsWith('pruefen.mjs')) {
        const cp = createRequire(import.meta.url)('node:child_process');
        const fd = cfs.openSync(${JSON.stringify(log)}, 'a'), ap = (o) => cfs.writeSync(fd, JSON.stringify(o) + '\\n');
        for (const op of ['readFileSync', 'openSync', 'statSync', 'existsSync', 'readdirSync']) {
          const o = cfs[op];
          cfs[op] = function (p, ...r) { ap({ op, p: String(p) }); return o.call(this, p, ...r); };
        }
        const oe = cp.execFileSync;
        cp.execFileSync = function (w, args, ...r) { ap({ op: 'exec', w: String(w), args: (args || []).map(String) }); return oe.call(this, w, args, ...r); };
      }`);
  }
  type Zugriff = { op: string; p?: string; w?: string; args?: string[] };
  const zugriffe = (log: string): Zugriff[] => existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  const IM = (e: Zugriff) => e.op === 'exec' && (e.w === 'convert' || e.w === 'identify');
  /** Inhalts- oder symlinkfolgende Zugriffe auf Pfade, die mit präfix beginnen (Ausgabe und ihre Nachbarn z-…). */
  const inhaltsZugriffe = (ev: Zugriff[], praefix: string) => ev.filter((e) => ['readFileSync', 'openSync', 'statSync', 'existsSync'].includes(e.op) ? String(e.p).startsWith(praefix) : IM(e) && (e.args ?? []).some((a) => a.startsWith(praefix)));
  /** Lesbarer, symlinkfreier Bestand eines Ordners (Typ je Eintrag, SHA-256 nur regulärer Dateien, Linkziele). */
  function schnappschuss(d: string): Array<[string, string]> {
    return eintraege(d).map((e) => {
      const p = join(d, e), s = lstatSync(p);
      return [e, s.isFile() ? createHash('sha256').update(readFileSync(p)).digest('hex') : s.isSymbolicLink() ? `-> ${readlinkSync(p)}` : s.isFIFO() ? 'fifo' : s.isDirectory() ? 'dir' : 'anderes'] as [string, string];
    });
  }
  /** Eingriff wie in der Fehlerinjektion vor der Validierung (Variablen cfs, cp, z), hier als eigener Prozess. */
  function eingriff(code: string, z: string) {
    const r = spawnSync(NODE, ['--input-type=module', '-e', `import cfs from 'node:fs'; import cp from 'node:child_process'; const z = process.argv[1]; ${code}`, z], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(r.stderr);
  }
  const GPL = ART.paletteGpl;
  /** [Name, Eingriff (cfs, cp, z), erwartete Diagnose, ungültiger Eintrag (relativ), Fremddaten außerhalb z (Präfix)] */
  const STRUKTUR_FAELLE: Array<[string, string, string, string]> = [
    ['FIFO statt GPL-Palette', `const p = z + '/${GPL}'; cfs.unlinkSync(p); cp.execFileSync('mkfifo', [p]);`, `keine reguläre Datei (FIFO): ${GPL}`, GPL],
    ['Verzeichnis statt GPL-Palette', `const p = z + '/${GPL}'; cfs.unlinkSync(p); cfs.mkdirSync(p);`, `keine reguläre Datei (Ordner): ${GPL}`, GPL],
    ['stabiler Symlink anstelle des Asset-Unterverzeichnisses boden', `cfs.renameSync(z + '/art/src/zahlenheim/boden', z + '-boden'); cfs.symlinkSync(z + '-boden', z + '/art/src/zahlenheim/boden');`,
      'Symlink (nicht verfolgt): art/src/zahlenheim/boden', 'art/src/zahlenheim/boden'],
    ['verwaister Symlink anstelle des Gehweg-PNGs', `cfs.unlinkSync(z + '/${ART.gehweg}'); cfs.symlinkSync(z + '-fehlt.png', z + '/${ART.gehweg}');`, `Symlink (nicht verfolgt): ${ART.gehweg}`, ART.gehweg],
    ['Symlink anstelle der PNG-Palettendatei', `const p = z + '/${ART.palette}'; cfs.copyFileSync(p, z + '-palette.png'); cfs.unlinkSync(p); cfs.symlinkSync(z + '-palette.png', p);`, `Symlink (nicht verfolgt): ${ART.palette}`, ART.palette],
    ['fehlender erwarteter Eintrag', `cfs.unlinkSync(z + '/${REF}/r09_assetbogen_4x.png');`, `fehlt: ${REF}/r09_assetbogen_4x.png`, `${REF}/r09_assetbogen_4x.png`],
    ['unerwarteter Eintrag', `cfs.writeFileSync(z + '/notiz.txt', 'Notiz');`, 'unerwartete Datei: notiz.txt', 'notiz.txt'],
  ];
  function strukturBefund(r: { code: number | null; out: string; zeit: boolean; rest: string[] }, diagnose: string, ev: Zugriff[], z: string, falsch: string) {
    expect(r.zeit, 'Zeitwächter ausgelöst: Validator blockiert').toBe(false);
    expect(r.rest, 'Kindprozesse laufen weiter').toEqual([]);
    expect(r.code, r.out).toBe(1);
    expect(r.out).toContain(diagnose);
    expect(r.out).toContain('Strukturprüfung nicht bestanden');
    expect(r.out).toContain('keine Inhaltsprüfung durchgeführt (GR-56)');
    expect(r.out).not.toContain('**Ergebnis:** bestanden');
    expect(r.out).not.toContain('Erzeugung abgeschlossen');
    expect(r.out).not.toContain('Technisch geprüft');
    expect(r.out).not.toMatch(/EISDIR|ENOENT|ENOTDIR/);
    // Nachweis: kein Inhaltszugriff unter der Ausgabe (einschließlich Symlinkziele z-…), kein ImageMagick-Aufruf
    expect(ev.some((e) => e.op === 'readdirSync'), 'Fixture hat den Validator nicht erfasst').toBe(true);
    expect(inhaltsZugriffe(ev, z)).toEqual([]);
    expect(ev.filter(IM)).toEqual([]);
    expect(ev.filter((e) => e.op === 'readdirSync' && (e.p === join(z, falsch) || String(e.p).startsWith(`${join(z, falsch)}/`)))).toEqual([]);
  }

  // ---- P2: Struktur vor Inhalt – direkter Validatoraufruf ----
  for (const [name, code, diagnose, falsch] of STRUKTUR_FAELLE) {
    it(`GR-56 P2: direkte Ausgabevalidierung – ${name}: Exit 1, Diagnose, kein Inhaltszugriff, Ausgabe und Fremddaten unverändert`, async () => {
      const d = td(), z = join(d, 'aus'), log = join(tmp, `gr56-log-${++tdNr}.jsonl`);
      cpSync(basis, z, { recursive: true });
      eingriff(code, z);
      const vorher = schnappschuss(d);
      const r = await mitWaechter(['--import', protokoll(log), join(SKRIPTE, 'pruefen.mjs'), '--ziel', z, '--ausgabe'], { ms: 30_000 });
      strukturBefund(r, diagnose, zugriffe(log), z, falsch);
      if (falsch === 'art/src/zahlenheim/boden') expect(r.out).not.toContain('fehlt: art/src/zahlenheim/boden/');
      expect(schnappschuss(d)).toEqual(vorher);
    }, ZEIT);
  }

  // ---- P2: Struktur vor Inhalt – regulärer Produktionseinstieg (Eingriff unmittelbar vor der Validierung) ----
  for (const [name, code, diagnose, falsch] of STRUKTUR_FAELLE) {
    it(`GR-56 P2: Produktionseinstieg erzeugen.mjs – ${name}: Exit 1, Diagnose, kein Inhaltszugriff, NICHT freigegeben, Ausgabe erhalten`, async () => {
      const d = td(), z = join(d, 'aus'), log = join(tmp, `gr56-log-${++tdNr}.jsonl`);
      const r = await mitWaechter(['--import', vorValidierung(code), join(SKRIPTE, 'erzeugen.mjs'), '--ziel', z],
        { env: { NODE_OPTIONS: `--import ${protokoll(log)}` }, ms: 60_000 });
      strukturBefund(r, diagnose, zugriffe(log), z, falsch);
      expect(r.out).toContain(`Ausgabe NICHT freigegeben, zur Diagnose erhalten: ${z}`);
      // Ausgabe erhalten: alle vorhandenen regulären Dateien bytegleich zum freigegebenen Bestand, ungültiger Eintrag bleibt
      // (nur reguläre Dateien lesen, lstat: die FIFO darf auch der Test nicht öffnen)
      for (const [f, h] of schnappschuss(z)) if (f !== falsch && repoVorher.has(f)) expect(h, f).toBe(repoVorher.get(f));
      expect(dateienIn(z).filter((f) => f !== 'notiz.txt').every((f) => repoVorher.has(f))).toBe(true);
      if (!diagnose.startsWith('fehlt')) expect(lstatSync(join(z, falsch))).toBeTruthy();
    }, ZEIT);
  }

  it('GR-56 P2: regulärer vollständiger Bestand – Struktur bestanden, danach Inhaltsprüfung mit ImageMagick und Palettenlesung, Exit 0', async () => {
    const log = join(tmp, `gr56-log-${++tdNr}.jsonl`);
    const r = await mitWaechter(['--import', protokoll(log), join(SKRIPTE, 'pruefen.mjs'), '--ziel', basis, '--ausgabe']);
    expect(r.zeit).toBe(false);
    expect(r.code, r.out).toBe(0);
    expect(r.out).toContain('**Ausgabebestand (52 erwartete Dateien):** vollständig, keine unerwarteten Einträge, keine Symlinks');
    const ev = zugriffe(log);
    // Gegenkontrolle der Fixture: im Erfolgsfall werden Inhalte tatsächlich gelesen
    expect(ev.filter(IM).length).toBeGreaterThan(22);
    expect(ev.some((e) => e.op === 'readFileSync' && e.p === join(basis, GPL))).toBe(true);
    expect(ev.filter((e) => e.op === 'openSync' && String(e.p).endsWith('.png') && String(e.p).startsWith(basis))).toHaveLength(51);
    expect(ev.filter((e) => e.op === 'statSync')).toEqual([]); // nur lstat, kein Symlinks folgendes stat
  }, ZEIT);

  it('GR-56 P2: Manifestprüfung (ohne --ausgabe) – FIFO, Ordner und Symlinks werden ohne blockierenden Inhaltszugriff gemeldet', async () => {
    for (const [name, code, diagnose, falsch] of STRUKTUR_FAELLE.slice(0, 5)) {
      const d = td(), z = join(d, 'aus'), log = join(tmp, `gr56-log-${++tdNr}.jsonl`);
      cpSync(basis, z, { recursive: true });
      eingriff(code, z);
      const vorher = schnappschuss(d);
      const r = await mitWaechter(['--import', protokoll(log), join(SKRIPTE, 'pruefen.mjs'), '--ziel', z], { ms: 30_000 });
      expect(r.zeit, name).toBe(false);
      expect(r.rest, name).toEqual([]);
      expect(r.code, name).toBe(1);
      expect(r.out, name).toContain(diagnose);
      expect(r.out, name).toContain('Geprüfter Ordner');
      const ev = zugriffe(log), ungueltig = join(z, falsch);
      // kein Inhalts- oder Folgezugriff auf den ungültigen Eintrag, darunter oder auf Symlinkziele außerhalb (z-…)
      expect(inhaltsZugriffe(ev, ungueltig), name).toEqual([]);
      expect(inhaltsZugriffe(ev, `${z}-`), name).toEqual([]);
      expect(ev.filter((e) => e.op === 'readdirSync' && String(e.p).startsWith(ungueltig)), name).toEqual([]);
      expect(schnappschuss(d), name).toEqual(vorher);
    }
  }, ZEIT);

  // ---- P3: Berichtspfad ----
  it('GR-56 P3: Bericht innerhalb der geprüften Ausgabe (direkt, Unterordner, relativ, über Symlink-Elternpfad) vorab abgelehnt; Bestand bleibt 52', () => {
    const d = td(), z = join(d, 'aus');
    cpSync(basis, z, { recursive: true });
    symlinkSync(join(z, 'art'), join(d, 'link'));
    const vorher = schnappschuss(d);
    const faelle: Array<[string, string]> = [[join(z, 'bericht.txt'), d], [join(z, 'art', 'bericht.txt'), d], [join('docs', 'bericht.txt'), z], [join('aus', 'bericht.txt'), d],
      [join(d, 'link', 'bericht.txt'), d], [z, d]];
    for (const [ziel, cwd] of faelle) {
      const r = spawnSync(NODE, [join(SKRIPTE, 'pruefen.mjs'), '--ziel', z, '--ausgabe', '--bericht', ziel], { encoding: 'utf8', cwd });
      expect(r.status, ziel).toBe(1);
      expect(r.stderr, ziel).toContain('Bericht abgelehnt:');
      expect(r.stderr, ziel).toContain(`liegt im geprüften Ausgabeordner ${z}`);
      expect(r.stdout, ziel).not.toContain('**Ergebnis:**');
    }
    expect(schnappschuss(d)).toEqual(vorher);
    const v = lauf('pruefen.mjs', ['--ziel', z, '--ausgabe']);
    expect(v.code, v.out).toBe(0);
    expect(dateienIn(z)).toHaveLength(52);
  }, ZEIT);

  it('GR-56 P3: Bericht außerhalb der Ausgabe wird neu angelegt; vorhandener Bericht außerhalb bleibt unverändert', () => {
    const d = td(), z = join(d, 'aus'), neu = join(d, 'bericht.txt'), alt = join(d, 'alt.txt');
    cpSync(basis, z, { recursive: true });
    writeFileSync(alt, 'alter Bericht');
    const r = lauf('pruefen.mjs', ['--ziel', z, '--ausgabe', '--bericht', neu]);
    expect(r.code, r.out).toBe(0);
    expect(readFileSync(neu, 'utf8')).toContain('**Ausgabebestand (52 erwartete Dateien):** vollständig');
    const r2 = lauf('pruefen.mjs', ['--ziel', z, '--ausgabe', '--bericht', alt]);
    expect(r2.code).toBe(1);
    expect(r2.out).toContain(`Datei existiert bereits, nicht überschrieben: ${alt}`);
    expect(readFileSync(alt, 'utf8')).toBe('alter Bericht');
    expect(dateienIn(z)).toHaveLength(52);
    expect(lauf('pruefen.mjs', ['--ziel', z, '--ausgabe']).code).toBe(0);
  }, ZEIT);

  // ---- GR-58: Pfadbestandteile vor der Bestandsbegehung, Berichtsgrenze über ganze Pfadbestandteile ----
  /** [Name, Eingriff (cfs, cp, z), erwartete Diagnose, ungültiger Eintrag (relativ)]; das Linkziel z-… enthält eine Fremddatei. */
  const PFADTEIL_FAELLE: Array<[string, string, string, string]> = [
    ['stabiler Symlink anstelle des Elternordners art', `cfs.renameSync(z + '/art', z + '-art'); cfs.writeFileSync(z + '-art/src/fremd.png', 'x'); cfs.symlinkSync(z + '-art', z + '/art');`,
      'Symlink (nicht verfolgt): art', 'art'],
    ['stabiler Symlink anstelle von art/src', `cfs.renameSync(z + '/art/src', z + '-src'); cfs.writeFileSync(z + '-src/fremd.png', 'x'); cfs.symlinkSync(z + '-src', z + '/art/src');`,
      'Symlink (nicht verfolgt): art/src', 'art/src'],
    ['reguläre Datei anstelle des Elternordners art', `cfs.renameSync(z + '/art', z + '-art'); cfs.writeFileSync(z + '/art', 'kein Ordner');`, 'kein Ordner (Datei): art', 'art'],
  ];
  it('GR-58 P2: Manifest-Bestandsabgleich prüft jeden Pfadbestandteil vor der Begehung – Symlink oder Datei an art bzw. art/src wird gemeldet, nie verfolgt', async () => {
    { // Gegenkontrolle der Fixture: ein regulärer Bestand wird mit readdirSync unter art/src begangen
      const d = td(), z = join(d, 'aus'), log = join(tmp, `gr58-log-${++tdNr}.jsonl`);
      cpSync(basis, z, { recursive: true });
      const r = await mitWaechter(['--import', protokoll(log), join(SKRIPTE, 'pruefen.mjs'), '--ziel', z], { ms: 30_000 });
      expect(r.code, r.out).toBe(0);
      expect(zugriffe(log).some((e) => e.op === 'readdirSync' && e.p === join(z, 'art/src')), 'Fixture hat die Begehung nicht erfasst').toBe(true);
    }
    for (const [name, code, diagnose, falsch] of PFADTEIL_FAELLE) {
      const d = td(), z = join(d, 'aus'), log = join(tmp, `gr58-log-${++tdNr}.jsonl`);
      cpSync(basis, z, { recursive: true });
      eingriff(code, z);
      const vorher = schnappschuss(d);
      const r = await mitWaechter(['--import', protokoll(log), join(SKRIPTE, 'pruefen.mjs'), '--ziel', z], { ms: 30_000 });
      expect(r.zeit, name).toBe(false);
      expect(r.rest, name).toEqual([]);
      expect(r.code, name).toBe(1);
      expect(r.out, name).toContain(`Bestand art/src/ **Fehler:** ${diagnose}`);
      expect(r.out, name).not.toContain('nicht im Manifest'); // die Fremddatei im Linkziel wurde nie gesehen
      expect(r.out, name).not.toMatch(/EISDIR|ENOENT|ENOTDIR/);
      const ev = zugriffe(log);
      // keine Begehung über den ungültigen Eintrag, kein Inhaltszugriff darauf oder auf das Linkziel z-…
      expect(ev.filter((e) => e.op === 'readdirSync' && (e.p === join(z, falsch) || String(e.p).startsWith(`${join(z, falsch)}/`) || String(e.p).startsWith(`${z}-`))), name).toEqual([]);
      expect(inhaltsZugriffe(ev, join(z, falsch)), name).toEqual([]);
      expect(inhaltsZugriffe(ev, `${z}-`), name).toEqual([]);
      expect(schnappschuss(d), name).toEqual(vorher);
    }
  }, ZEIT);

  it('GR-58 P2: Gegenkontrolle – regulärer Bestand wird weiter vollständig begangen; Fremddatei in echtem art/src gemeldet', () => {
    const d = td(), z = join(d, 'aus');
    cpSync(basis, z, { recursive: true });
    expect(lauf('pruefen.mjs', ['--ziel', z]).out).toContain('Bestand art/src/ deckungsgleich mit dem Manifest');
    writeFileSync(join(z, 'art/src/fremd.png'), 'x');
    const r = lauf('pruefen.mjs', ['--ziel', z]);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Bestand art/src/ **Fehler:** nicht im Manifest: art/src/fremd.png');
  }, ZEIT);

  it('GR-58 P3: Berichtspfade mit Namen, die mit „..“ beginnen, liegen in der Ausgabe – vorab abgelehnt; „../…“ außerhalb wird angelegt', () => {
    const d = td(), z = join(d, 'aus');
    cpSync(basis, z, { recursive: true });
    symlinkSync(join(z, 'art'), join(d, 'link'));
    const vorher = schnappschuss(d);
    const faelle: Array<[string, string]> = [[join(z, '..bericht.txt'), d], [join(z, '...txt'), d], [join(z, 'art', '..x', 'b.txt'), d], ['..bericht.txt', z],
      [join('aus', '..bericht.txt'), d], [join(d, 'link', '..bericht.txt'), d]];
    for (const [ziel, cwd] of faelle) {
      const r = spawnSync(NODE, [join(SKRIPTE, 'pruefen.mjs'), '--ziel', z, '--ausgabe', '--bericht', ziel], { encoding: 'utf8', cwd });
      expect(r.status, ziel).toBe(1);
      expect(r.stderr, ziel).toContain('Bericht abgelehnt:');
      expect(r.stderr, ziel).toContain(`liegt im geprüften Ausgabeordner ${z}`);
      expect(r.stdout, ziel).not.toContain('**Ergebnis:**');
    }
    expect(schnappschuss(d)).toEqual(vorher);
    expect(dateienIn(z)).toHaveLength(52);
    // Gegenkontrolle: gleichnamiger Bericht eine Ebene höher (relativ „../..bericht.txt“) liegt außerhalb und wird neu angelegt
    const aussen = join(d, '..bericht.txt');
    const r = spawnSync(NODE, [join(SKRIPTE, 'pruefen.mjs'), '--ziel', z, '--ausgabe', '--bericht', join('..', '..bericht.txt')], { encoding: 'utf8', cwd: z });
    expect(r.status, r.stderr).toBe(0);
    expect(readFileSync(aussen, 'utf8')).toContain('**Ausgabebestand (52 erwartete Dateien):** vollständig');
    expect(dateienIn(z)).toHaveLength(52);
  }, ZEIT);

  it('GR-58 P3: gemeinsame Grenzprüfung liegtIn() – ganze Pfadbestandteile statt Zeichenkettenpräfix', () => {
    const r = spawnSync(NODE, ['--input-type=module', '-e', `import { liegtIn } from ${JSON.stringify(pathToFileURL(join(SKRIPTE, 'lib/pfade.mjs')).href)};
      console.log(JSON.stringify([['/a/b', '/a/b'], ['/a/b', '/a/b/..x'], ['/a/b', '/a/b/...'], ['/a/b', '/a/b/c/..d'], ['/a/b', '/a'], ['/a/b', '/a/..b'], ['/a/b', '/a/b2'], ['/a/b', '/x']].map(([w, p]) => liegtIn(w, p))));`], { encoding: 'utf8' });
    expect(r.status, r.stderr).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual([true, true, true, true, false, false, false, false]);
    // pruefen.mjs und lib/ausgabe.mjs verwenden dieselbe Funktion; kein Präfixvergleich mit „..“ mehr
    for (const f of ['pruefen.mjs', 'lib/ausgabe.mjs']) {
      const q = readFileSync(join(SKRIPTE, f), 'utf8');
      expect(q, f).toContain('liegtIn(');
      expect(q, f).not.toMatch(/startsWith\((['"`])\.\.\1\)/);
    }
  }, ZEIT);

  // ---- P3: Regressionsmeldungen (Repositorykopie mit eingechecktem Bestand) ----
  /** Repositorykopie mit art/ und Referenzordner, damit regression.mjs gegen einen veränderbaren Bestand vergleicht. */
  function regKopie(eingriffe: (k: string) => void) {
    const k = repoKopie();
    for (const b of ['art', REF]) cpSync(join(ROOT, b), join(k, b), { recursive: true });
    eingriffe(k);
    return k;
  }
  /** Gleiche Pixel, andere Bytes: Neukodierung mit anderer Kompressionsstufe. */
  function neuKodieren(p: string) {
    const t = `${p}.neu.png`;
    convert([p, '-define', 'png:compression-level=1', `PNG32:${t}`]);
    expect(readFileSync(t).equals(readFileSync(p))).toBe(false);
    unlinkSync(p);
    cpSync(t, p);
    unlinkSync(t);
  }
  const regression = (k: string, args: string[] = []) => erzeugeIn(k, args, { skript: 'regression.mjs', env: { TMPDIR: td() } });

  it('GR-56 P3: Regression – Byteabweichung bei gleichen Pixeln: strikt Exit 1 ohne Erfolgsmeldung, --nur-pixel Exit 0 mit ausdrücklichem Hinweis', () => {
    const k = regKopie((x) => neuKodieren(join(x, ART.gehweg)));
    const s = regression(k);
    expect(s.code, s.out).toBe(1);
    expect(s.out).toContain('Lauf A gegenüber Lauf B: bytegleich (damit pixelgleich).');
    expect(s.out).toContain('Lauf A gegenüber dem eingecheckten Bestand: 1 Datei mit Byteabweichung bei gleichen Pixeln.');
    expect(s.out).toContain(`FEHLER: ${ART.gehweg}: Bytes Lauf A ≠ Repository (Pixel gleich)`);
    expect(s.out).toContain('Regression NICHT bestanden.');
    expect(s.out).not.toMatch(/Regression bestanden|identisch mit dem freigegebenen Bestand|byte- und pixelgleich/);
    const p = regression(k, ['--nur-pixel']);
    expect(p.code, p.out).toBe(0);
    expect(p.out).toContain(`Hinweis: ${ART.gehweg}: Bytes Lauf A ≠ Repository (Pixel gleich)`);
    expect(p.out).toContain('Regression im Modus --nur-pixel bestanden, NICHT bytegleich');
    expect(p.out).toContain('aber 1 Datei mit Byteabweichung');
    expect(p.out).not.toMatch(/Regression bestanden:|identisch mit dem freigegebenen Bestand|Bestand: bytegleich/);
  }, ZEIT);

  it('GR-56 P3: Regression – Pixelabweichung, fehlende und zusätzliche Datei: Exit 1 (auch --nur-pixel), Meldungen nach Art getrennt', () => {
    const k = regKopie((x) => {
      pixel(join(x, ART.gehweg), [[0, 0, farbe(join(x, ART.gehweg), 0, 0) === 'N0' ? 'N8' : 'N0']]);
      unlinkSync(join(x, ART.asphalt3));
      writeFileSync(join(x, 'art/src/zusatz.png'), readFileSync(join(x, ART.asphalt1)));
    });
    for (const args of [[], ['--nur-pixel']]) {
      const r = regression(k, args);
      expect(r.code, r.out).toBe(1);
      expect(r.out).toContain('Lauf A gegenüber Lauf B: bytegleich (damit pixelgleich).');
      expect(r.out).toContain('Lauf A gegenüber dem eingecheckten Bestand: 2 Dateien nur auf einer Seite (fehlend bzw. zusätzlich), 1 Datei mit Pixelabweichung.');
      expect(r.out).toContain(`FEHLER: ${ART.gehweg}: Pixel Lauf A ≠ Repository`);
      expect(r.out).toContain(`FEHLER: ${ART.asphalt3}: nur in Lauf A`);
      expect(r.out).toContain('FEHLER: art/src/zusatz.png: nur in Repository');
      expect(r.out).toContain('Regression NICHT bestanden.');
      expect(r.out).not.toMatch(/Regression bestanden|Regression im Modus --nur-pixel bestanden/);
    }
  }, ZEIT);

  // ---- P3: Werkzeugdiagnosen ----
  it('GR-55 P3: regression.mjs und vorher-nachher.mjs ohne ImageMagick – Exit 2 vor dem Anlegen eines Ordners', () => {
    const d = td();
    for (const skript of ['regression.mjs', 'vorher-nachher.mjs']) {
      const r = lauf(skript, [], { PATH: dirname(NODE), TMPDIR: d });
      expect(r.code, skript).toBe(2);
      expect(r.out, skript).toContain('ImageMagick-Werkzeug „convert“ nicht gefunden');
    }
    expect(readdirSync(d)).toEqual([]);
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
      (await import('node:fs')).unlinkSync(process.argv[1]); p.write(process.argv[1]);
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
