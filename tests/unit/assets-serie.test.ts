/**
 * GRAFIK-04.2: Produktionsregression und Gegenproben der Serienproduktion (art/serie, docs/zahlenheim/grafik-04-2).
 *
 * Läufe ausschließlich in temporären Verzeichnissen; eingecheckte Dateien bleiben unverändert (Hashvergleich).
 * Voraussetzung wie in assets-pipeline.test.ts: ImageMagick 6. Lokal ohne ImageMagick ausdrücklich übersprungen,
 * in der CI (GMA_ASSET_TESTS_PFLICHT=1) nie übersprungen.
 */
import { afterAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const ROOT = join(__dirname, '..', '..');
const SKRIPTE = join(ROOT, 'scripts', 'assets');
const NODE = process.execPath;
const version = (w: string) => {
  const r = spawnSync(w, ['-version'], { encoding: 'utf8' });
  return r.status === 0 ? (String(r.stdout).split('\n')[0] ?? '') : '';
};
const hatImageMagick = ['convert', 'identify'].every((w) => version(w).startsWith('Version: ImageMagick 6.'));
const PFLICHT = process.env.GMA_ASSET_TESTS_PFLICHT === '1';
const ZEIT = 180_000;

const lauf = (skript: string, args: string[] = []) => {
  const r = spawnSync(NODE, [join(SKRIPTE, skript), ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
  return { code: r.status, out: `${r.stdout}\n${r.stderr}` };
};
const hashes = (basis: string, bereiche: string[]) => {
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
};
const BEREICHE = ['art', 'docs/zahlenheim/grafik-04-2'];
const vorher = hashes(ROOT, BEREICHE);

/** Kopie des Serienbestands in ein temporäres Wurzelverzeichnis für die Prüfung mit --ziel. */
function kopie() {
  const z = mkdtempSync(join(tmpdir(), 'gma-serie-'));
  cpSync(join(ROOT, 'art'), join(z, 'art'), { recursive: true });
  return z;
}

describe.skipIf(!hatImageMagick && !PFLICHT)('GRAFIK-04.2 Serienproduktion', () => {
  const temp: string[] = [];
  afterAll(() => temp.forEach((t) => rmSync(t, { recursive: true, force: true })));

  it('Pflichtmodus: ImageMagick 6 vorhanden', () => {
    expect(hatImageMagick).toBe(true);
  });

  it('Regression: zwei Läufe aus leeren Zielordnern bytegleich mit dem eingecheckten Bestand', { timeout: ZEIT }, () => {
    const r = lauf(join('serie', 'regression.mjs'));
    expect(r.out).toContain('bestanden');
    expect(r.code).toBe(0);
  });

  it('Asset-Prüfung der Serie: 182 Assets bestanden, Bestand deckungsgleich', { timeout: ZEIT }, () => {
    const r = lauf('pruefen.mjs', ['--manifest', 'serie']);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/bestanden · 182 Assets/);
    expect(r.out).toContain('Bestand art/serie/ deckungsgleich');
  });

  it('Gegenprobe: zusätzliche Datei im Serienbestand wird abgelehnt', { timeout: ZEIT }, () => {
    const z = kopie();
    temp.push(z);
    writeFileSync(join(z, 'art', 'serie', 'FEHLER.png'), readFileSync(join(z, 'art', 'serie', 'shared', 'ui', 'shared_ui_panel_v1.png')));
    const r = lauf('pruefen.mjs', ['--manifest', 'serie', '--ziel', z]);
    expect(r.code).not.toBe(0);
    expect(r.out).toContain('FEHLER.png');
  });

  /** Verschiebt das Fahrzeug r08 um dx px nach rechts (transparent aufgefüllt, Maß 52 × 52 bleibt). */
  function verschoben(dx: number) {
    const z = kopie();
    temp.push(z);
    const f = join(z, 'art', 'serie', 'shared', 'fahrzeug', 'shared_veh_kleinwagen-blau_r08.png');
    const r0 = spawnSync('convert', [f, '-background', 'none', '-gravity', 'NorthWest', '-splice', `${dx}x0`, '-crop', '52x52+0+0', '+repage', f]);
    expect(r0.status).toBe(0);
    return lauf('pruefen.mjs', ['--manifest', 'serie', '--ziel', z]);
  }
  /** Fehlerzeilen der Prüftabelle (ID → Ergebnisspalte). */
  const fehlerZeilen = (out: string) =>
    out.split('\n').filter((z) => z.startsWith('| ') && z.includes('**Fehler:**')).map((z) => [z.split(' | ')[0]!.slice(2), z.split(' | ')[6]!]);

  it('Kontrolle: unveränderte Kopie besteht (Gegenproben scheitern nicht an einem unabhängigen Fehler)', { timeout: ZEIT }, () => {
    const z = kopie();
    temp.push(z);
    const r = lauf('pruefen.mjs', ['--manifest', 'serie', '--ziel', z]);
    expect(r.code).toBe(0);
    expect(fehlerZeilen(r.out)).toEqual([]);
  });

  const FAELLE = [
    { dx: 1, fehler: 1, text: 'Begrenzungsrahmen [16,4,37,47] statt [15,4,36,47] (Lage gegenüber dem Anker verändert)' },
    { dx: 3, fehler: 2, text: 'Begrenzungsrahmen [18,4,39,47] statt [15,4,36,47] (Lage gegenüber dem Anker verändert); Anker x = 26, Rahmenmitte 29 (Abweichung > 1 px)' },
  ];
  for (const f of FAELLE) {
    it(`Gegenprobe: um ${f.dx} px verschobenes Fahrzeug – genau diese Rahmenabweichung, kein anderer Fehler`, { timeout: ZEIT }, () => {
      const r = verschoben(f.dx);
      expect(r.code).toBe(1);
      expect(r.out).toContain(`**Ergebnis:** ${f.fehler} Fehler · 182 Assets`);
      expect(fehlerZeilen(r.out)).toEqual([['shared_veh_kleinwagen-blau_r08', `**Fehler:** ${f.text}`]]);
    });
  }

  // ---- GRAFIK-04.2.2: GIF-Unterscheidung in der Regression ----
  /** Klassifiziert zwei Dateien mit vergleich.mjs (pixelReicht wie im Repository-Vergleich bzw. Determinismus). */
  function klassifiziere(a: string, b: string, pixelReicht: boolean) {
    const code = `
      import { merkmale, vergleiche } from ${JSON.stringify(join(SKRIPTE, 'serie', 'vergleich.mjs'))};
      const [a, b, pr] = process.argv.slice(1);
      console.log(JSON.stringify(vergleiche(new Map([['x.gif', merkmale(a)]]), new Map([['x.gif', merkmale(b)]]), 'A', 'B', pr === '1')));`;
    const r = spawnSync(NODE, ['--input-type=module', '-e', code, a, b, pixelReicht ? '1' : '0'], { encoding: 'utf8' });
    expect(r.status, r.stderr).toBe(0);
    return JSON.parse(r.stdout.trim()) as { fehler: string[]; hinweise: string[] };
  }
  function gif(name: string, args: string[]) {
    const d = mkdtempSync(join(tmpdir(), 'gma-gif-'));
    temp.push(d);
    const p = join(d, `${name}.gif`);
    const r = spawnSync('convert', [...args, p]);
    expect(r.status).toBe(0);
    return p;
  }
  const FRAMES = ['-size', '8x8', 'xc:#C8AF9C', '-size', '8x8', 'xc:#DC3132'];

  it('GIF: reine Byteabweichung (gleiche Frames und Verzögerungen) wird als solche erkannt; im Determinismusvergleich ein Fehler', () => {
    const a = gif('a', ['-delay', '25', ...FRAMES, '-loop', '0']);
    const b = gif('b', ['-delay', '25', ...FRAMES, '-loop', '0', '-set', 'comment', 'andere Bytes']);
    expect(readFileSync(a).equals(readFileSync(b))).toBe(false);
    expect(klassifiziere(a, b, true)).toEqual({ fehler: [], hinweise: ['x.gif: Bytes A ≠ B (Pixel und Verzögerungen gleich)'] });
    expect(klassifiziere(a, b, false)).toEqual({ fehler: ['x.gif: Bytes A ≠ B (Pixel und Verzögerungen gleich)'], hinweise: [] });
  });

  it('GIF: abweichende Frame-Verzögerung bei gleichen Pixeln wird als Verzögerung gemeldet, auch mit --nur-pixel ein Fehler', () => {
    const a = gif('a', ['-delay', '25', ...FRAMES, '-loop', '0']);
    const b = gif('b', ['-delay', '12', ...FRAMES, '-loop', '0']);
    expect(klassifiziere(a, b, true)).toEqual({ fehler: ['x.gif: Frame-Verzögerung (25,25 ≠ 12,12) A ≠ B'], hinweise: [] });
  });

  it('GIF: abweichende Pixel werden als Pixelabweichung gemeldet', () => {
    const a = gif('a', ['-delay', '25', ...FRAMES, '-loop', '0']);
    const b = gif('b', ['-delay', '25', '-size', '8x8', 'xc:#C8AF9C', '-size', '8x8', 'xc:#3BBFD6', '-loop', '0']);
    expect(klassifiziere(a, b, true)).toEqual({ fehler: ['x.gif: Pixel A ≠ B'], hinweise: [] });
  });

  // ---- GRAFIK-04.2.2: Aktualitätsprüfung des Kartenmodells in der Serienerzeugung ----
  /** Eingabewurzel mit den Referenzassets und einer (ggf. veränderten) Kopie des Kartenmodells. */
  function quellen(veraendern?: (m: { zaeune: Array<{ x: number }> }) => void) {
    const q = mkdtempSync(join(tmpdir(), 'gma-serie-quellen-'));
    temp.push(q);
    for (const b of ['art/src', 'art/palette']) cpSync(join(ROOT, b), join(q, b), { recursive: true });
    const rel = 'scripts/assets/serie/kartenmodell.json';
    const m = JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
    veraendern?.(m);
    mkdirSync(dirname(join(q, rel)), { recursive: true });
    writeFileSync(join(q, rel), `${JSON.stringify(m, null, 2)}\n`);
    return q;
  }
  const mitQuellen = (q: string, skript: string, args: string[] = []) => {
    const r = spawnSync(NODE, [join(SKRIPTE, skript), ...args], { encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, GMA_ASSET_QUELLEN: q } });
    return { code: r.status, out: `${r.stdout}\n${r.stderr}` };
  };

  it('Kartenmodell: unveränderte Kopie ist aktuell (Kontrolle)', { timeout: ZEIT }, () => {
    const r = mitQuellen(quellen(), join('serie', 'kartenmodell.mjs'));
    expect(r.out).toContain('Kartenmodell aktuell');
    expect(r.code).toBe(0);
  });

  it('Kartenmodell: veralteter Auszug (Zaun um 8 px verschoben) bricht die Serienerzeugung vor jeder Ausgabe ab', { timeout: ZEIT }, () => {
    const q = quellen((m) => { m.zaeune[0]!.x += 8; });
    const z = join(mkdtempSync(join(tmpdir(), 'gma-serie-ziel-')), 'ziel');
    temp.push(dirname(z));
    const r = mitQuellen(q, join('serie', 'erzeugen.mjs'), ['--ziel', z]);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Kartenmodell veraltet:');
    expect(r.out).toContain('zaeune: Datei');
    expect(r.out).toContain(`Keine Erzeugung, Ziel ${z} unverändert.`);
    expect(existsSync(z)).toBe(false);
  });

  it('eingecheckte Dateien sind nach allen Läufen unverändert', () => {
    expect(hashes(ROOT, BEREICHE)).toEqual(vorher);
  });
});
