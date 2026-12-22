/**
 * GRAFIK-05.1: Auslieferungsregeln des Vertikalschnitts.
 * - C1: Der Anwendungscode bindet Assets ausschließlich aus art/atlas/ ein (keine Laufzeitimporte aus art/src, art/serie,
 *   art/schrift oder anderen Quellordnern).
 * - Lizenz: Liefert der Build die Pixelschrift aus, muss der vollständige OFL-Text samt Copyright mitkommen und verlinkt sein
 *   (scripts/verify-prod-build.mjs, Teil von `npm run build`).
 */
import { describe, expect, it } from 'vitest';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
// @ts-expect-error – reines JS-Modul ohne Typdeklarationen
import { OFL_QUELLE, findLicenceProblems } from '../../scripts/verify-prod-build.mjs';
import { lizenztexte } from '../../scripts/viteRechtsseiten';
import { rechtsseiten } from '../../src/rechtliches/seiten';

const ROOT = join(__dirname, '..', '..');
const dateien = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? dateien(join(d, n)) : [join(d, n)]));

describe('C1: Asset-Auslieferung ausschließlich aus art/atlas', () => {
  it('kein Verweis aus src/ auf art/ außerhalb von art/atlas/', () => {
    const treffer: string[] = [];
    for (const f of dateien(join(ROOT, 'src')).filter((p) => /\.(ts|css|html)$/.test(p))) {
      const text = readFileSync(f, 'utf8');
      for (const m of text.matchAll(/(?:\.\.\/)+art\/([^'")\s]+)/g)) if (!m[1]!.startsWith('atlas/')) treffer.push(`${relative(ROOT, f)}: ${m[0]}`);
    }
    expect(treffer).toEqual([]);
  });

  it('art/atlas enthält die Schrift, den vollständigen OFL-Text und das Porträt als Byte-Kopien der Quellen', () => {
    const paare = [
      ['art/schrift/press-start-2p/OFL.txt', 'art/atlas/OFL-PressStart2P.txt'],
      ['art/schrift/press-start-2p/PressStart2P-Regular.ttf', 'art/atlas/PressStart2P-Regular.ttf'],
      ['art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png', 'art/atlas/zh_por_herr-winkel_v1.png'],
      ['art/portraet/zh_por_frau-bruchmann_v1.png', 'art/atlas/zh_por_frau-bruchmann_v1.png'],
      ['art/portraet/zh_por_frau-kubik_v1.png', 'art/atlas/zh_por_frau-kubik_v1.png'],
      ['art/portraet/zh_por_frau-mass_v1.png', 'art/atlas/zh_por_frau-mass_v1.png'],
      ['art/portraet/zh_por_frau-zufall_v1.png', 'art/atlas/zh_por_frau-zufall_v1.png'],
      ['art/portraet/zh_por_herr-komma_v1.png', 'art/atlas/zh_por_herr-komma_v1.png'],
      ['art/portraet/zh_por_herr-unbekannt_v1.png', 'art/atlas/zh_por_herr-unbekannt_v1.png'],
      ['art/portraet/zh_por_herr-ziffer_v1.png', 'art/atlas/zh_por_herr-ziffer_v1.png'],
      ...['hintergrund', 'welt-1', 'welt-2', 'welt-3', 'welt-4'].map((n) => [`art/start/zh_start_${n}.webp`, `art/atlas/zh_start_${n}.webp`]),
    ];
    for (const [q, z] of paare) expect(readFileSync(join(ROOT, z!)).equals(readFileSync(join(ROOT, q!))), z).toBe(true);
    const ofl = readFileSync(join(ROOT, 'art/atlas/OFL-PressStart2P.txt'), 'utf8');
    expect(ofl).toContain('Copyright 2012 The Press Start 2P Project Authors');
    expect(ofl).toContain('SIL OPEN FONT LICENSE Version 1.1');
  });
});

describe('Lizenzprüfung des Produktions-Builds (findLicenceProblems)', () => {
  const build = (mitOfl: boolean, verlinkt = true) => {
    const d = mkdtempSync(join(tmpdir(), 'gma-lizenz-'));
    mkdirSync(join(d, 'assets'));
    writeFileSync(join(d, 'assets', 'PressStart2P-Regular-abc123.ttf'), 'x');
    if (mitOfl) copyFileSync(OFL_QUELLE, join(d, 'assets', 'OFL-PressStart2P-def456.txt'));
    writeFileSync(join(d, 'assets', 'index-1.js'), verlinkt ? 'const u="/assets/OFL-PressStart2P-def456.txt";' : 'const u=1;');
    return d;
  };
  it('vollständiger, verlinkter OFL-Text: keine Befunde', () => {
    const d = build(true);
    expect(findLicenceProblems(d)).toEqual([]);
    rmSync(d, { recursive: true });
  });
  it('Schrift ohne OFL-Text: Befund', () => {
    const d = build(false);
    expect(findLicenceProblems(d).join(' ')).toContain('kein vollständiger OFL-Lizenztext');
    rmSync(d, { recursive: true });
  });
  it('gekürzter OFL-Text gilt nicht als vollständig', () => {
    const d = build(false);
    writeFileSync(join(d, 'assets', 'OFL-PressStart2P-def456.txt'), readFileSync(OFL_QUELLE, 'utf8').split('\n').slice(0, 10).join('\n'));
    expect(findLicenceProblems(d).join(' ')).toContain('kein vollständiger OFL-Lizenztext');
    rmSync(d, { recursive: true });
  });
  it('OFL-Text ohne Verweis im Code: Befund', () => {
    const d = build(true, false);
    expect(findLicenceProblems(d).join(' ')).toContain('nicht verlinkt');
    rmSync(d, { recursive: true });
  });
  it('RT-1: Phaser und KaTeX brauchen vollständige, verlinkte Lizenztexte; Platzhalter sind ein Befund', () => {
    const d = mkdtempSync(join(tmpdir(), 'gma-lizenz-'));
    mkdirSync(join(d, 'assets'));
    mkdirSync(join(d, 'lizenzen'));
    writeFileSync(join(d, 'assets', 'index-1.js'), '"https://phaser.io"');
    writeFileSync(join(d, 'assets', 'KaTeX_Main-Regular-1.woff2'), 'x');
    expect(findLicenceProblems(d)).toHaveLength(6);
    for (const [name, text] of Object.entries({ ...rechtsseiten(), ...lizenztexte() })) writeFileSync(join(d, name), text);
    expect(findLicenceProblems(d)).toEqual([]);
    writeFileSync(join(d, 'datenschutz.html'), '<p>[Anbieter ?]</p>');
    expect(findLicenceProblems(d).join(' ')).toContain('datenschutz.html enthält einen Platzhalter');
    rmSync(d, { recursive: true });
  });
  it('Build ohne Schrift: keine Lizenzpflicht', () => {
    const d = mkdtempSync(join(tmpdir(), 'gma-lizenz-'));
    expect(findLicenceProblems(d)).toEqual([]);
    rmSync(d, { recursive: true });
  });
});

describe('O-5: Porträts aller Lehrkräfte', () => {
  it('jede Lehrkraft des Katalogs hat ein deckendes 128 × 128-Porträt in art/atlas und einen Eintrag in portraits.ts', async () => {
    const { TEACHERS } = await import('../../src/characters/teachers');
    const portraits = readFileSync(join(ROOT, 'src/ui/portraits.ts'), 'utf8');
    expect(TEACHERS).toHaveLength(8);
    for (const t of TEACHERS) {
      const png = readFileSync(join(ROOT, `art/atlas/zh_por_${t.id}_v1.png`));
      expect(png.readUInt32BE(16), t.id).toBe(128); // IHDR Breite
      expect(png.readUInt32BE(20), t.id).toBe(128); // IHDR Höhe
      expect(portraits, t.id).toContain(`'${t.id}':`);
      expect(portraits, t.id).toContain(`art/atlas/zh_por_${t.id}_v1.png`);
    }
  });
});

describe('PP-1: Platzhalter-Porträts der neuen Lehrkräfte (Welten 2 bis 4)', () => {
  it('jede Lehrkraft jeder Welt hat ein 128 × 128-Porträt in portraits.ts; Platzhalter sind Byte-Kopien aus art/portraet, deckend und nur in Palette v2', async () => {
    const { ALLE_LEHRKRAEFTE, personVon } = await import('../../src/progress/welten');
    const { Img } = await import('../../scripts/assets/lib/image.mjs' as string);
    const { RGB_TO_ID } = await import('../../scripts/assets/lib/palette.mjs' as string);
    const quelltext = readFileSync(join(ROOT, 'src/ui/portraits.ts'), 'utf8');
    const personen = [...new Set(ALLE_LEHRKRAEFTE.map(personVon))];
    expect(personen).toHaveLength(20);
    let platzhalter = 0;
    for (const id of personen) {
      expect(quelltext, id).toContain(`'${id}':`);
      const datei = new RegExp(`art/atlas/(zh_por_${id}_v\\d+\\.png)`).exec(quelltext)?.[1];
      expect(datei, id).toBeDefined();
      if (!datei!.endsWith('_v0.png')) continue;
      platzhalter++;
      const pfad = join(ROOT, 'art/atlas', datei!);
      expect(readFileSync(pfad).equals(readFileSync(join(ROOT, 'art/portraet', datei!))), id).toBe(true);
      const bild = Img.read(pfad);
      expect([bild.w, bild.h], id).toEqual([128, 128]);
      let fremd = 0;
      for (let i = 0; i < bild.d.length; i += 4) if (bild.d[i + 3] !== 255 || !RGB_TO_ID.has(`${bild.d[i]},${bild.d[i + 1]},${bild.d[i + 2]}`)) fremd++;
      expect(fremd, id).toBe(0);
    }
    expect(platzhalter).toBe(12);
  });
});
