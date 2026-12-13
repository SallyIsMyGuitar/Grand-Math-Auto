/**
 * GRAFIK-04.1.4 (GRAFIK-R01 bis R08): Produktionsregression und Gegenproben der Asset-Pipeline.
 *
 * Alle Läufe arbeiten in isolierten temporären Verzeichnissen; eingecheckte Dateien werden nicht verändert
 * (am Ende per Hash nachgewiesen). Voraussetzung: ImageMagick 6 (convert, identify). Fehlt es, werden die
 * Tests übersprungen (Skip wird im Testlauf ausgewiesen); die CI-Integration ist gesondert zu entscheiden.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const ROOT = join(__dirname, '..', '..');
const SKRIPTE = join(ROOT, 'scripts', 'assets');
const NODE = process.execPath;
const hatImageMagick =
  spawnSync('convert', ['-version']).status === 0 && spawnSync('identify', ['-version']).status === 0;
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
};

describe.skipIf(!hatImageMagick)('Asset-Pipeline GRAFIK-04.1.4', () => {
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
    expect(r.out).toMatch(/Nachbarkanten: .*2,1>2,1:y/);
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

  // ---- R08: keine Veränderung eingecheckter Dateien ----
  it('R08: eingecheckte Dateien sind nach allen Läufen unverändert', () => {
    expect(dateiHashes(ROOT, BEREICHE)).toEqual(repoVorher);
  });
});
