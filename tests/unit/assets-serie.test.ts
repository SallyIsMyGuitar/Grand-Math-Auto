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
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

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

  it('eingecheckte Dateien sind nach allen Läufen unverändert', () => {
    expect(hashes(ROOT, BEREICHE)).toEqual(vorher);
  });
});
