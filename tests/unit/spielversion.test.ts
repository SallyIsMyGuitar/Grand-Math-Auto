/** VB-1: Version einer Veröffentlichung nach Datum. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildVersion, ENTWICKLUNG, tagVon, versionFuer } from '../../scripts/spielversion.mjs';

const lauf = (id: number, run_started_at: string, conclusion: string | null = 'success') => ({ id, run_started_at, conclusion });

describe('Spielversion nach Datum (VB-1)', () => {
  it('erste Veröffentlichung des Tages ohne Buchstaben, danach -a, -b, -c', () => {
    const laeufe = [lauf(1, '2026-12-24T10:00:00Z')];
    const versionen = [2, 3, 4, 5].map((id) => {
      laeufe.unshift(lauf(id, `2026-12-25T1${id}:00:00Z`));
      return versionFuer(laeufe, id);
    });
    expect(versionen).toEqual(['2026.12.25', '2026.12.25-a', '2026.12.25-b', '2026.12.25-c']);
  });

  it('abgebrochene, fehlgeschlagene und wartende Läufe verbrauchen keinen Buchstaben', () => {
    const andere = ['cancelled', 'failure', null].map((c, i) => lauf(i + 1, '2026-12-25T08:00:00Z', c));
    expect(versionFuer([lauf(9, '2026-12-25T12:00:00Z', null), ...andere], 9)).toBe('2026.12.25');
  });

  it('Tageswechsel nach deutscher Zeit, im Winter und im Sommer', () => {
    expect(tagVon('2026-12-24T22:59:59Z')).toBe('2026.12.24');
    expect(tagVon('2026-12-24T23:00:00Z')).toBe('2026.12.25');
    expect(tagVon('2027-07-04T22:00:00Z')).toBe('2027.07.05');
  });

  it('nach -z, bei unbekanntem Lauf und ohne Startzeit wird abgebrochen', () => {
    const laeufe = Array.from({ length: 28 }, (_, i) => lauf(i + 1, '2026-12-25T12:00:00Z'));
    expect(versionFuer(laeufe.slice(0, 27), 1)).toBe('2026.12.25-z');
    expect(() => versionFuer(laeufe, 1)).toThrow(/27/);
    expect(() => versionFuer([], 1)).toThrow(/nicht gefunden/);
    expect(() => tagVon(undefined)).toThrow(/Startzeitpunkt/);
  });

  it('Build übernimmt nur das festgelegte Format', () => {
    expect(buildVersion(undefined)).toBe(ENTWICKLUNG);
    expect(buildVersion('')).toBe(ENTWICKLUNG);
    expect(buildVersion('2026.12.25-b')).toBe('2026.12.25-b');
    for (const falsch of ['1.0.0-rc.1', '2026.12.25b', '2026.12.25-B', '2026-12-25']) expect(() => buildVersion(falsch), falsch).toThrow(/GMA_VERSION/);
  });

  it('Pages-Workflow ermittelt die Version im Gate und baut damit', () => {
    const pages = readFileSync('.github/workflows/pages.yml', 'utf8');
    expect(pages).toContain('run: node scripts/spielversion.mjs');
    expect(pages).toContain('version: ${{ steps.version.outputs.version }}');
    expect(pages).toMatch(/- run: npm run build\n {8}env:\n {10}GMA_VERSION: \$\{\{ needs\.gate\.outputs\.version \}\}/);
    expect(pages).toContain('grep -rqF');
  });
});
