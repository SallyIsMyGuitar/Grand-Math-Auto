/** RT-1: Impressum und Datenschutz erscheinen erst mit vollständigen Angaben; Lizenzen immer. */
import { describe, expect, it } from 'vitest';
import { lizenztexte } from '../../scripts/viteRechtsseiten';
import { ANGABEN, datenschutzBereit, impressumBereit, type Betreiberangaben } from '../../src/rechtliches/angaben';
import { rechtslinks, verfuegbareSeiten } from '../../src/rechtliches/links';
import { LIZENZTEXTE, rechtsseiten } from '../../src/rechtliches/seiten';

const VOLL: Betreiberangaben = {
  name: 'Test Person',
  anschrift: ['Testweg 1', '00000 Teststadt'],
  email: 'test@example.org',
  zweiterKontakt: 'Kontakt <A&B>',
  hosting: { anbieter: 'Testanbieter', grundlage: 'Es besteht ein Vertrag.', speicherdauer: 'Protokolle werden gelöscht.' },
  stand: 'Teststand',
};

describe('Rechtsseiten', () => {
  it('jede fehlende Angabe hält die betroffene Seite zurück', () => {
    expect(verfuegbareSeiten(VOLL)).toEqual(['impressum', 'datenschutz', 'lizenzen']);
    for (const feld of ['anschrift', 'email', 'zweiterKontakt'] as const) expect(verfuegbareSeiten({ ...VOLL, [feld]: null }), feld).toEqual(['lizenzen']);
    for (const feld of ['hosting', 'stand'] as const) expect(verfuegbareSeiten({ ...VOLL, [feld]: null }), feld).toEqual(['impressum', 'lizenzen']);
    expect(impressumBereit({ ...VOLL, email: ' ' })).toBe(false);
    expect(impressumBereit({ ...VOLL, anschrift: [] })).toBe(false);
    expect(datenschutzBereit({ ...VOLL, hosting: { ...VOLL.hosting!, speicherdauer: '' } })).toBe(false);
  });

  it('Links und gebaute Seiten stimmen überein, auch mit den echten Angaben', () => {
    for (const a of [ANGABEN, VOLL]) {
      const verlinkt = [...rechtslinks('wa', a).matchAll(/href="\.\/([a-z]+\.html)"/g)].map((m) => m[1]);
      expect(verlinkt).toEqual(Object.keys(rechtsseiten(a)));
      for (const html of Object.values(rechtsseiten(a))) expect(html).not.toMatch(/\?\s*\]|null|undefined/);
    }
  });

  it('Angaben werden maskiert eingesetzt', () => {
    expect(rechtsseiten(VOLL)['impressum.html']).toContain('Kontakt &lt;A&amp;B&gt;');
    expect(rechtsseiten(VOLL)['datenschutz.html']).toContain('Protokolle werden gelöscht.');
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
