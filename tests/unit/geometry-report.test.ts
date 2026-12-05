// Beispielvorschau P2.2.3: erzeugt den Abnahmebericht aus dem aktuellen Code und prüft, dass die
// eingecheckte Fassung (docs/abnahme/P2.2.3-geometrie-vorschau.html) aktuell ist.
// Neu erzeugen: GMA_WRITE_REPORT=1 npx vitest run tests/unit/geometry-report.test.ts

import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { baueAbnahmebericht, GEO_FAMILIEN, SPEZIALBEISPIELE } from '../../src/geometry/report';
import pkg from '../../package.json';

const DATEI = resolve(__dirname, '../../docs/abnahme/P2.2.3-geometrie-vorschau.html');

describe('Beispielvorschau P2.2.3', () => {
  const html = baueAbnahmebericht(pkg.version);

  it('enthält 27 Beispielaufgaben und alle Spezialbeispiele, ohne Skripte und externe Ressourcen', () => {
    expect(html.match(/class="aufgabe"/g)?.length).toBe(GEO_FAMILIEN.length * 3 + SPEZIALBEISPIELE.length);
    expect(html).not.toMatch(/<script|<link|<img|http:\/\/(?!www\.w3\.org)|https:\/\//);
    expect(html).toContain('nicht freigegeben');
  });

  it('entspricht der eingecheckten Fassung', () => {
    if (process.env['GMA_WRITE_REPORT'] === '1') {
      mkdirSync(dirname(DATEI), { recursive: true });
      writeFileSync(DATEI, html, 'utf8');
    }
    expect(existsSync(DATEI)).toBe(true);
    expect(readFileSync(DATEI, 'utf8')).toBe(html);
  });
});
