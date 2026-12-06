// Vorschau der Zuordnungsgraphen und Prozentstreifen (P2.2.5): erzeugt beide
// Seiten aus dem aktuellen Code und prüft, dass die eingecheckten Fassungen
// aktuell sind.
// Neu erzeugen: GMA_WRITE_REPORT=1 npx vitest run tests/unit/prop-report.test.ts

import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  baueAbnahmebeispiele,
  baueGraphVorschau,
  baueProzentstreifenVorschau,
  VORSCHAUE_FAELLE,
  VORSCHAUE_FAELLE_PROZENT,
} from '../../src/geometry/propReport';
import pkg from '../../package.json';

const DATEI = resolve(__dirname, '../../docs/abnahme/P2.2.5-graphen-vorschau.html');
const DATEI_PROZENT = resolve(__dirname, '../../docs/abnahme/P2.2.5-prozentstreifen-vorschau.html');
const MARKDOWN = resolve(__dirname, '../../docs/abnahme/P2.2.5-proportionalitaet.md');
const BEISPIELE = 6 + 9 + 3 + 8;

describe('Graphvorschau P2.2.5 Teil A', () => {
  const html = baueGraphVorschau(pkg.version);

  it('enthält je Vorschaufall eine Abbildung, ohne Skripte und externe Ressourcen', () => {
    expect(html.match(/class="aufgabe"/g)?.length).toBe(VORSCHAUE_FAELLE.length);
    expect(html).not.toMatch(/<script|<link|<img|http:\/\/(?!www\.w3\.org)|https:\/\//);
    expect(html).toContain('Nicht freigegeben');
    expect(html.match(/<svg /g)?.length).toBe(VORSCHAUE_FAELLE.length);
  });

  it('Graphauswahl: zwei verschiedene Seeds mit unterschiedlicher richtiger Kennung', () => {
    const seeds = [...html.matchAll(/Variante <code>graph-auswahl<\/code> · Seed <code>([^<]+)<\/code>/g)].map((treffer) => treffer[1]);
    expect(seeds.length).toBe(2);
    expect(new Set(seeds).size).toBe(2);
    const alle = [...html.matchAll(/Seed <code>([^<]+)<\/code>/g)].map((treffer) => treffer[1]);
    expect(new Set(alle).size).toBe(alle.length);
  });

  it('entspricht der eingecheckten Fassung', () => {
    if (process.env['GMA_WRITE_REPORT'] === '1') {
      mkdirSync(dirname(DATEI), { recursive: true });
      writeFileSync(DATEI, html, 'utf8');
    }
    expect(existsSync(DATEI)).toBe(true);
    expect(readFileSync(DATEI, 'utf8')).toBe(html);
  });

  it('Abnahmebeispiele: reguläre und Spezialbeispiele beider Teile mit Seed und Fingerprint', () => {
    const markdown = baueAbnahmebeispiele(pkg.version);
    expect(markdown.match(/^### /gm)?.length).toBe(BEISPIELE);
    expect(markdown.match(/Seed `[^`]+` · Fingerprint `[0-9A-F]{16}`/g)?.length).toBe(BEISPIELE);
    expect(markdown).toContain('nicht freigegeben');
    if (process.env['GMA_WRITE_REPORT'] === '1') {
      writeFileSync(MARKDOWN, markdown, 'utf8');
    }
    expect(existsSync(MARKDOWN)).toBe(true);
    expect(readFileSync(MARKDOWN, 'utf8')).toBe(markdown);
  });
});

describe('Prozentstreifen-Vorschau P2.2.5 Teil B', () => {
  const html = baueProzentstreifenVorschau(pkg.version);

  it('enthält je Vorschaufall einen Prozentstreifen, ohne Skripte und externe Ressourcen', () => {
    expect(html.match(/class="aufgabe"/g)?.length).toBe(VORSCHAUE_FAELLE_PROZENT.length);
    expect(html).not.toMatch(/<script|<link|<img|http:\/\/(?!www\.w3\.org)|https:\/\//);
    expect(html).toContain('Nicht freigegeben');
    expect(html.match(/<svg /g)?.length).toBe(VORSCHAUE_FAELLE_PROZENT.length);
    expect(html.match(/data-art="prozentstreifen-rahmen"/g)?.length).toBe(VORSCHAUE_FAELLE_PROZENT.length);
  });

  it('entspricht der eingecheckten Fassung', () => {
    if (process.env['GMA_WRITE_REPORT'] === '1') {
      mkdirSync(dirname(DATEI_PROZENT), { recursive: true });
      writeFileSync(DATEI_PROZENT, html, 'utf8');
    }
    expect(existsSync(DATEI_PROZENT)).toBe(true);
    expect(readFileSync(DATEI_PROZENT, 'utf8')).toBe(html);
  });
});
