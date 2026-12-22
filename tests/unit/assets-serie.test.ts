/**
 * GRAFIK-04.2: Produktionsregression und Gegenproben der Serienproduktion (art/serie, docs/zahlenheim/grafik-04-2).
 *
 * Läufe ausschließlich in temporären Verzeichnissen; eingecheckte Dateien bleiben unverändert (Hashvergleich).
 * Voraussetzung wie in assets-pipeline.test.ts: ImageMagick 6. Lokal ohne ImageMagick ausdrücklich übersprungen,
 * in der CI (GMA_ASSET_TESTS_PFLICHT=1) nie übersprungen.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const ROOT = join(__dirname, '..', '..');
const SKRIPTE = join(ROOT, 'scripts', 'assets');
const { REFERENZ_IMAGEMAGICK } = (await import(join(SKRIPTE, 'lib', 'image.mjs'))) as { REFERENZ_IMAGEMAGICK: string };
const NODE = process.execPath;
const version = (w: string) => {
  const r = spawnSync(w, ['-version'], { encoding: 'utf8' });
  return r.status === 0 ? (String(r.stdout).split('\n')[0] ?? '') : '';
};
const hatImageMagick = ['convert', 'identify'].every((w) => version(w).startsWith('Version: ImageMagick 6.'));
const istReferenz = ['convert', 'identify'].every((w) => version(w).startsWith(`Version: ImageMagick ${REFERENZ_IMAGEMAGICK} `));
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

  describe('Regression', () => {
    let r: ReturnType<typeof lauf>;
    beforeAll(() => { r = lauf(join('serie', 'regression.mjs')); }, ZEIT);

    it('zwei Läufe untereinander bytegleich, Pixel und Verzögerungen wie im eingecheckten Bestand', () => {
      expect(r.out).toContain('Lauf A gegenüber Lauf B: bytegleich (damit pixelgleich).');
      expect(r.out).toContain('Pixel und Verzögerungen gegenüber dem eingecheckten Serienbestand: gleich.');
    });

    // Bytegleichheit ist an die Referenzversion gebunden. In der CI (Pflichtmodus) immer verlangt, lokal mit anderer Version übersprungen.
    it.skipIf(!istReferenz && !PFLICHT)(`bytegleich mit dem eingecheckten Bestand (ImageMagick ${REFERENZ_IMAGEMAGICK})`, () => {
      expect(version('convert'), 'andere ImageMagick-Version als die Referenz').toContain(`ImageMagick ${REFERENZ_IMAGEMAGICK} `);
      expect(r.out).toContain('Regression bestanden: zwei Läufe in neuen Ausgabeordnern bytegleich');
      expect(r.out).toContain('Lauf A gegenüber dem eingecheckten Serienbestand: bytegleich (damit pixelgleich).');
      expect(r.out).toContain('Ausgabevalidierung bestanden');
      expect(r.code).toBe(0);
    });
  });

  it('Asset-Prüfung der Serie: 366 Assets bestanden, Bestand deckungsgleich', { timeout: ZEIT }, () => {
    const r = lauf('pruefen.mjs', ['--manifest', 'serie']);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/bestanden · 366 Assets/);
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
      expect(r.out).toContain(`**Ergebnis:** ${f.fehler} Fehler · 366 Assets`);
      expect(fehlerZeilen(r.out)).toEqual([['shared_veh_kleinwagen-blau_r08', `**Fehler:** ${f.text}`]]);
    });
  }

  // ---- GRAFIK-04.2.2: GIF-Unterscheidung in der Regression ----
  /** Klassifiziert zwei Dateien mit vergleich.mjs (pixelReicht wie im Repository-Vergleich bzw. Determinismus). */
  function klassifiziere(a: string, b: string, pixelReicht: boolean) {
    const code = `
      import { merkmale, vergleiche } from ${JSON.stringify(join(SKRIPTE, 'serie', 'vergleich.mjs'))};
      const [a, b, pr] = process.argv.slice(1);
      const { fehler, hinweise } = vergleiche(new Map([['x.gif', merkmale(a)]]), new Map([['x.gif', merkmale(b)]]), 'A', 'B', pr === '1');
      console.log(JSON.stringify({ fehler, hinweise }));`;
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
    expect(r.out).toContain('Keine Erzeugung, nichts angelegt.');
    expect(existsSync(z)).toBe(false);
  });

  // ---- GR-54: Ausgabeordnerverfahren der Serienproduktion ----
  it('GR-54: Serienerzeugung lehnt einen vorhandenen Zielordner ab und legt nichts an', { timeout: ZEIT }, () => {
    const d = mkdtempSync(join(tmpdir(), 'gma-serie-vorhanden-'));
    temp.push(d);
    writeFileSync(join(d, 'notiz.txt'), 'Nutzerdaten');
    const r = lauf(join('serie', 'erzeugen.mjs'), ['--ziel', d]);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Pfad existiert bereits');
    expect(readdirSync(d)).toEqual(['notiz.txt']);
  });

  it('GR-54: Serienerzeugung lehnt ein Ziel im Repository ab', { timeout: ZEIT }, () => {
    const z = join(ROOT, 'art', 'gma-serie-gr54-probe');
    const r = lauf(join('serie', 'erzeugen.mjs'), ['--ziel', z]);
    expect(r.code).toBe(1);
    expect(r.out).toContain('liegt im Repository');
    expect(existsSync(z)).toBe(false);
  });

  it('GR-54: direkter Aufruf des Erzeugungsmoduls produktion.mjs schreibt nichts', () => {
    const d = mkdtempSync(join(tmpdir(), 'gma-serie-direkt-'));
    temp.push(d);
    const r = spawnSync(NODE, [join(SKRIPTE, 'serie', 'produktion.mjs')], { encoding: 'utf8', cwd: d, env: { ...process.env, GMA_ASSET_ZIEL: d, TMPDIR: d } });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Erzeugungsmodule nicht direkt aufrufen');
    expect(readdirSync(d)).toEqual([]);
  });

  it('GR-57: Wartungsbefehle lehnen Ziele im Repository und fehlende Angaben ab, ohne zu schreiben', { timeout: ZEIT }, () => {
    for (const [skript, opt] of [['rahmen-einfrieren.mjs', '--ausgabe'], ['kartenmodell.mjs', '--schreiben']] as const) {
      const z = join(ROOT, 'scripts', 'assets', 'serie', `gr57-probe-${opt.slice(2)}.json`);
      const r = lauf(join('serie', skript), [opt, z]);
      expect(r.code, r.out).toBe(1);
      expect(r.out).toContain('liegt im Repository');
      expect(existsSync(z)).toBe(false);
      const leer = lauf(join('serie', skript), [opt]);
      expect(leer.code).toBe(1);
      expect(leer.out).toContain(`${opt} <neue datei> erwartet`);
    }
    // Die eingecheckten Quelldaten selbst sind als Ziel ausgeschlossen (Repository), nicht nur weil sie existieren
    const r = lauf(join('serie', 'rahmen-einfrieren.mjs'), ['--ausgabe', join(SKRIPTE, 'serie', 'rahmen.json')]);
    expect(r.out).toContain('liegt im Repository');
  });

  it('GR-54: Wartungsbefehle schreiben nur neue Dateien, vorhandene bleiben unverändert', { timeout: ZEIT }, () => {
    const d = mkdtempSync(join(tmpdir(), 'gma-serie-wartung-'));
    temp.push(d);
    const rahmen = join(d, 'rahmen.json'), karte = join(d, 'kartenmodell.json');
    const r1 = lauf(join('serie', 'rahmen-einfrieren.mjs'), ['--ausgabe', rahmen]);
    expect(r1.code, r1.out).toBe(0);
    expect(readFileSync(rahmen, 'utf8')).toBe(readFileSync(join(SKRIPTE, 'serie', 'rahmen.json'), 'utf8'));
    const r2 = lauf(join('serie', 'kartenmodell.mjs'), ['--schreiben', karte]);
    expect(r2.code, r2.out).toBe(0);
    expect(readFileSync(karte, 'utf8')).toBe(readFileSync(join(SKRIPTE, 'serie', 'kartenmodell.json'), 'utf8'));
    for (const [skript, args, datei] of [['rahmen-einfrieren.mjs', ['--ausgabe', rahmen], rahmen], ['kartenmodell.mjs', ['--schreiben', karte], karte]] as const) {
      writeFileSync(datei, 'bleibt');
      const r = lauf(join('serie', skript), [...args]);
      expect(r.code).toBe(1);
      expect(r.out).toContain('Datei existiert bereits, nicht überschrieben');
      expect(readFileSync(datei, 'utf8')).toBe('bleibt');
    }
    expect(lauf(join('serie', 'rahmen-einfrieren.mjs')).code).toBe(1);
  });

  // ---- GR-57: vollständige Ausgabevalidierung der Serie (Sollbestand, Struktur vor Inhalt wie GR-55/GR-56) ----
  const DOK = 'docs/zahlenheim/grafik-04-2';
  /** Ausgabe wie aus serie/erzeugen.mjs: Kopie von art/serie, art/atlas und den erzeugten Dokumentationsdateien (ohne .md). */
  function ausgabe() {
    const z = mkdtempSync(join(tmpdir(), 'gma-serie-ausgabe-'));
    temp.push(z);
    cpSync(join(ROOT, 'art', 'serie'), join(z, 'art', 'serie'), { recursive: true });
    cpSync(join(ROOT, 'art', 'atlas'), join(z, 'art', 'atlas'), { recursive: true });
    cpSync(join(ROOT, DOK), join(z, DOK), { recursive: true, filter: (q) => !q.endsWith('.md') });
    return z;
  }
  const validiere = (z: string) => {
    const r = spawnSync(NODE, [join(SKRIPTE, 'pruefen.mjs'), '--manifest', 'serie', '--ziel', z, '--ausgabe'], { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 60_000 });
    return { code: r.status, out: `${r.stdout}\n${r.stderr}`, signal: r.signal };
  };

  it('GR-57: Ausgabevalidierung der Serie – vollständige Ausgabe besteht (Kontrolle, 432 Dateien)', { timeout: ZEIT }, () => {
    const r = validiere(ausgabe());
    expect(r.code, r.out).toBe(0);
    expect(r.out).toContain('**Ausgabebestand (432 erwartete Dateien):** vollständig, keine unerwarteten Einträge, keine Symlinks');
    expect(r.out).toMatch(/bestanden · 366 Assets/);
  });

  const STRUKTUR = [
    { name: 'fehlende Animationsvorschau', tun: (z: string) => rmSync(join(z, DOK, 'animation', 'brunnen.gif')), text: `fehlt: ${DOK}/animation/brunnen.gif` },
    { name: 'unerwartete Datei (Notiz in der Ausgabe)', tun: (z: string) => writeFileSync(join(z, DOK, 'notiz.txt'), 'x'), text: `unerwartete Datei: ${DOK}/notiz.txt` },
    {
      name: 'Symlink statt Assetordner', text: 'Symlink (nicht verfolgt): art/serie/shared/ui',
      tun: (z: string) => { rmSync(join(z, 'art', 'serie', 'shared', 'ui'), { recursive: true }); symlinkSync(join(ROOT, 'art', 'serie', 'shared', 'ui'), join(z, 'art', 'serie', 'shared', 'ui')); },
    },
    {
      name: 'FIFO statt Animationsvorschau', text: `keine reguläre Datei (FIFO): ${DOK}/animation/brunnen.gif`,
      tun: (z: string) => { const f = join(z, DOK, 'animation', 'brunnen.gif'); rmSync(f); expect(spawnSync('mkfifo', [f]).status).toBe(0); },
    },
  ];
  for (const f of STRUKTUR) {
    it(`GR-57: Strukturfehler ${f.name} – Exit 1 mit Pfad und Typ, keine Inhaltsprüfung, kein Blockieren`, { timeout: ZEIT }, () => {
      const z = ausgabe();
      f.tun(z);
      const r = validiere(z);
      expect(r.signal).toBeNull();
      expect(r.code).toBe(1);
      expect(r.out).toContain(f.text);
      expect(r.out).toContain('Strukturprüfung nicht bestanden');
      expect(r.out).toContain('keine Inhaltsprüfung durchgeführt');
      expect(r.out).not.toContain('| shared_');
    });
  }

  it('GR-57: Ausgabevalidierung erkennt eine GIF-Ausgabe ohne GIF-Signatur', { timeout: ZEIT }, () => {
    const z = ausgabe();
    const f = join(z, DOK, 'animation', 'brunnen.gif');
    rmSync(f);
    writeFileSync(f, readFileSync(join(z, DOK, 'kontaktbogen_ui_1x.png')));
    const r = validiere(z);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`keine GIF-Datei: ${DOK}/animation/brunnen.gif`);
  });

  // ---- GR-58: Pfadbestandteile vor der Bestandsbegehung, Berichtsgrenze nach ganzen Pfadbestandteilen (Serienmanifest) ----
  /** [Name, Eingriff in die Kopie z (Linkziel außerhalb mit Fremddatei), erwartete Diagnose] */
  const PFADTEIL: Array<[string, (z: string) => void, string]> = [
    ['Symlink anstelle des Elternordners art', (z) => { renameSync(join(z, 'art'), `${z}-art`); temp.push(`${z}-art`); writeFileSync(join(`${z}-art`, 'serie', 'fremd.png'), 'x'); symlinkSync(`${z}-art`, join(z, 'art')); },
      'Symlink (nicht verfolgt): art'],
    ['Symlink anstelle von art/serie', (z) => { renameSync(join(z, 'art', 'serie'), `${z}-serie`); temp.push(`${z}-serie`); writeFileSync(join(`${z}-serie`, 'fremd.png'), 'x'); symlinkSync(`${z}-serie`, join(z, 'art', 'serie')); },
      'Symlink (nicht verfolgt): art/serie'],
    ['reguläre Datei anstelle des Elternordners art', (z) => { rmSync(join(z, 'art'), { recursive: true }); writeFileSync(join(z, 'art'), 'kein Ordner'); }, 'kein Ordner (Datei): art'],
  ];
  it('GR-58: Manifest-Bestandsabgleich der Serie prüft jeden Pfadbestandteil vor der Begehung – Symlink oder Datei an art bzw. art/serie wird gemeldet, nie verfolgt', { timeout: ZEIT }, () => {
    for (const [name, tun, diagnose] of PFADTEIL) {
      const z = kopie();
      temp.push(z);
      tun(z);
      const r = spawnSync(NODE, [join(SKRIPTE, 'pruefen.mjs'), '--manifest', 'serie', '--ziel', z], { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 60_000 });
      const out = `${r.stdout}\n${r.stderr}`;
      expect(r.signal, name).toBeNull();
      expect(r.status, name).toBe(1);
      expect(out, name).toContain(`Bestand art/serie/ **Fehler:** ${diagnose}`);
      expect(out, name).not.toContain('nicht im Manifest'); // die Fremddatei im Linkziel wurde nie gesehen
      expect(out, name).not.toMatch(/EISDIR|ENOENT|ENOTDIR/);
    }
  });

  it('GR-58: Gegenkontrolle Serie – Fremddatei in echtem art/serie wird weiter gemeldet', { timeout: ZEIT }, () => {
    const z = kopie();
    temp.push(z);
    writeFileSync(join(z, 'art', 'serie', 'fremd.png'), 'x');
    const r = lauf('pruefen.mjs', ['--manifest', 'serie', '--ziel', z]);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Bestand art/serie/ **Fehler:** nicht im Manifest: art/serie/fremd.png');
  });

  it('GR-58: Bericht der Serienvalidierung mit Namen, die mit „..“ beginnen, wird in der Ausgabe abgelehnt; außerhalb neu angelegt', { timeout: ZEIT }, () => {
    const z = ausgabe(), d = dirname(z);
    const faelle: Array<[string, string]> = [[join(z, '..bericht.txt'), d], [join(z, 'art', '..x', 'b.txt'), d], ['..bericht.txt', z], [join(z, DOK, '...txt'), d]];
    for (const [ziel, cwd] of faelle) {
      const r = spawnSync(NODE, [join(SKRIPTE, 'pruefen.mjs'), '--manifest', 'serie', '--ziel', z, '--ausgabe', '--bericht', ziel], { encoding: 'utf8', cwd, maxBuffer: 1 << 26, timeout: 60_000 });
      expect(r.status, ziel).toBe(1);
      expect(r.stderr, ziel).toContain('Bericht abgelehnt:');
      expect(r.stdout, ziel).not.toContain('**Ergebnis:**');
    }
    expect(existsSync(join(z, '..bericht.txt'))).toBe(false);
    expect(validiere(z).code).toBe(0); // Bestand unverändert (432 Dateien, keine unerwartete Datei)
    const aussen = mkdtempSync(join(tmpdir(), 'gma-serie-bericht-'));
    temp.push(aussen);
    const r = lauf('pruefen.mjs', ['--manifest', 'serie', '--ziel', z, '--ausgabe', '--bericht', join(aussen, '..bericht.txt')]);
    expect(r.code, r.out).toBe(0);
    expect(readFileSync(join(aussen, '..bericht.txt'), 'utf8')).toContain('**Ausgabebestand (432 erwartete Dateien):** vollständig');
  });

  it('GR-57: Sollbestand der Serie entspricht exakt den eingecheckten erzeugten Dateien', () => {
    const code = `import { SOLLBESTAND } from ${JSON.stringify(join(SKRIPTE, 'serie', 'sollbestand.mjs'))}; console.log(JSON.stringify(SOLLBESTAND));`;
    const r = spawnSync(NODE, ['--input-type=module', '-e', code], { encoding: 'utf8' });
    expect(r.status, r.stderr).toBe(0);
    const SOLLBESTAND = JSON.parse(r.stdout) as string[];
    const ist = [...hashes(ROOT, ['art/serie', 'art/atlas', DOK]).keys()].filter((f) => !f.endsWith('.md')).sort();
    expect(SOLLBESTAND).toEqual(ist);
    expect(SOLLBESTAND).toHaveLength(432);
  });

  it('eingecheckte Dateien sind nach allen Läufen unverändert', () => {
    expect(hashes(ROOT, BEREICHE)).toEqual(vorher);
  });
});
