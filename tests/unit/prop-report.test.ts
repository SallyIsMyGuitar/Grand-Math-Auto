// Vorschau der Zuordnungsgraphen (P2.2.5 Teil A): erzeugt die Seite aus dem
// aktuellen Code und prüft, dass die eingecheckte Fassung aktuell ist.
// Neu erzeugen: GMA_WRITE_REPORT=1 npx vitest run tests/unit/prop-report.test.ts

import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { baueAbnahmebeispiele, baueGraphVorschau, VORSCHAUE_FAELLE } from '../../src/geometry/propReport';
import pkg from '../../package.json';

const DATEI = resolve(__dirname, '../../docs/abnahme/P2.2.5-graphen-vorschau.html');
const MARKDOWN = resolve(__dirname, '../../docs/abnahme/P2.2.5-proportionalitaet.md');

describe('Graphvorschau P2.2.5 Teil A', () => {
  const html = baueGraphVorschau(pkg.version);

  it('enthält je Vorschaufall eine Abbildung, ohne Skripte und externe Ressourcen', () => {
    expect(html.match(/class="aufgabe"/g)?.length).toBe(VORSCHAUE_FAELLE.length);
    expect(html).not.toMatch(/<script|<link|<img|http:\/\/(?!www\.w3\.org)|https:\/\//);
    expect(html).toContain('Nicht freigegeben');
    expect(html.match(/<svg /g)?.length).toBe(VORSCHAUE_FAELLE.length);
  });

  it('entspricht der eingecheckten Fassung', () => {
    if (process.env['GMA_WRITE_REPORT'] === '1') {
      mkdirSync(dirname(DATEI), { recursive: true });
      writeFileSync(DATEI, html, 'utf8');
    }
    expect(existsSync(DATEI)).toBe(true);
    expect(readFileSync(DATEI, 'utf8')).toBe(html);
  });

  it('Abnahmebeispiele: sechs reguläre und acht Spezialbeispiele mit Seed und Fingerprint', () => {
    const markdown = baueAbnahmebeispiele(pkg.version);
    expect(markdown.match(/^### /gm)?.length).toBe(14);
    expect(markdown.match(/Seed `[^`]+` · Fingerprint `[0-9A-F]{16}`/g)?.length).toBe(14);
    expect(markdown).toContain('nicht freigegeben');
    if (process.env['GMA_WRITE_REPORT'] === '1') {
      writeFileSync(MARKDOWN, markdown, 'utf8');
    }
    expect(existsSync(MARKDOWN)).toBe(true);
    expect(readFileSync(MARKDOWN, 'utf8')).toBe(markdown);
  });
});
