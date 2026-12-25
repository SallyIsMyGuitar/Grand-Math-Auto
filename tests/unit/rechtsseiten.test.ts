/** RT-1, RT-E4: Datenschutz- und Lizenzseite mit vollständigen Lizenztexten, ohne Angaben zum Betreiber. */
import { describe, expect, it } from 'vitest';
import { lizenztexte } from '../../scripts/viteRechtsseiten';
import { buildVersion } from '../../scripts/spielversion.mjs';
import { rechtslinks } from '../../src/rechtliches/links';
import { LIZENZTEXTE, rechtsseiten } from '../../src/rechtliches/seiten';

describe('Rechtsseiten', () => {
  it('Links und gebaute Seiten stimmen überein', () => {
    const verlinkt = [...rechtslinks('wa').matchAll(/href="\.\/([a-z]+\.html)"/g)].map((m) => m[1]);
    expect(verlinkt).toEqual(['datenschutz.html', 'lizenzen.html']);
    expect(Object.keys(rechtsseiten())).toEqual(verlinkt);
  });

  it('Startbildschirm und Menü nennen die Version (ST-5, VB-1)', () => {
    expect(rechtslinks('menu')).toContain(`data-testid="menu-version">Version ${buildVersion(process.env.GMA_VERSION)}<`);
  });

  it('keine Kontaktdaten und keine Platzhalter', () => {
    for (const html of Object.values(rechtsseiten())) expect(html).not.toMatch(/mailto:|tel:|\?\s*\]|null|undefined/);
  });

  it('jeder Lizenztext ist vorhanden, verlinkt und nennt die Rechteinhaber', () => {
    const texte = lizenztexte();
    expect(Object.keys(texte).sort()).toEqual(Object.values(LIZENZTEXTE).sort());
    for (const datei of Object.keys(texte)) expect(rechtsseiten()['lizenzen.html']).toContain(`href="./${datei}"`);
    for (const name of ['Phaser Studio Inc.', 'Arnout Kazemier', 'Liam Brummitt', 'Mapbox', 'Vladimir Agafonkin']) expect(texte[LIZENZTEXTE.phaser], name).toContain(name);
    expect(texte[LIZENZTEXTE.katex]).toContain('Khan Academy');
    expect(texte[LIZENZTEXTE.katexSchriften]).toMatch(/^Copyright \(c\) 2009-2010, Design Science[\s\S]*SIL OPEN FONT LICENSE Version 1\.1/);
  });
});
