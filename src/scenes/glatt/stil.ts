/**
 * OV-E1 – Darstellungsstil der Karte Zahlenheim. Standard ist der glatte Stil (Vorschlag A); `?stil=pixel` zeigt den
 * bisherigen Pixel-Stil (Vergleich, Rückfall). Im instrumentierten E2E-Build bleibt der Pixel-Stil Standard, damit die
 * bestehenden Pixelprüfungen (GRAFIK-05.2) gelten; `?stil=glatt` prüft den glatten Stil.
 */
export type StilWahl = 'glatt' | 'pixel';

export function stilWahl(search: string = typeof location === 'undefined' ? '' : location.search, e2e: boolean = import.meta.env.MODE === 'e2e'): StilWahl {
  const p = new URLSearchParams(search).get('stil');
  if (p === 'glatt' || p === 'pixel') return p;
  return e2e ? 'pixel' : 'glatt';
}
