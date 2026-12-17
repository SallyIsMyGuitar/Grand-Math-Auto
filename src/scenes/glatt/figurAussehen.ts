/**
 * OV-2 – Aussehen der Figuren im glatten Stil: Spielfigur, Fußgängervarianten (gleiche Farbwahl wie LW-3), Fußballer
 * (LW-5) und die acht Lehrkräfte (Jackenfarbe nach Katalog, Kennzeichen nach `accessory`). Nur Palette v2.
 */
import { HAARE, HAUT, HOSEN, JACKEN, PASSANT_VARIANTEN, TORWART_TRIKOT, TRIKOTS, passantVariante } from '../pixelArt/passanten';
import type { FigurAussehen, Frisur } from './figurGlatt';

/** Spielfigur: rote Jacke (A2-Rampe, Spielfigur vorbehalten), braunes Haar, Schirmmütze. */
export const SPIELER: FigurAussehen = {
  jacke: ['#9a3324', '#dc3132', '#ea6634'],
  haare: ['#4e3524', '#7a5434', '#a87c4e'],
  haut: ['#c68b62', '#ebc09b'],
  hose: '#2e2c36',
  frisur: 'kurz',
};

const FRISUREN: readonly Frisur[] = ['kurz', 'lang', 'seite', 'zopf', 'locken', 'dutt', 'kurz', 'muetze'];

/** Fußgängervariante (deterministisch aus dem Index, Farbwahl wie `passantFarben`). */
export function passantAussehen(variante: number): FigurAussehen {
  const v = passantVariante(variante);
  const haut = HAUT[(v * 2 + Math.floor(v / 3)) % HAUT.length]!;
  return {
    jacke: JACKEN[v % JACKEN.length]!,
    haare: HAARE[(v * 3 + 1) % HAARE.length]!,
    haut: [haut[0], haut[1]],
    hose: HOSEN[(v * 5 + 2) % HOSEN.length]!,
    frisur: FRISUREN[(v * 5 + 3) % FRISUREN.length]!,
  };
}

export const ALLE_PASSANTEN = Array.from({ length: PASSANT_VARIANTEN }, (_, v) => v);

/** Fußballer: Trikot nach Mannschaft, Torwart dunkel, Haare und Haut wie die Fußgängervariante. */
export function fussballAussehen(team: 0 | 1, slot: number): FigurAussehen {
  const basis = passantAussehen(team * 5 + slot);
  return { ...basis, jacke: slot === 0 ? TORWART_TRIKOT : TRIKOTS[team]!, hose: '#2e2c36', frisur: basis.frisur === 'muetze' ? 'kurz' : basis.frisur };
}

/** Lehrkräfte (fiktiv). Jacken nach Katalogfarbe, auf Palette v2 gerundet. */
export const LEHRKRAFT_AUSSEHEN: Readonly<Record<string, FigurAussehen>> = {
  'herr-ziffer': { jacke: ['#1d4f78', '#3a70c2', '#75a8e0'], haare: ['#16141b', '#2e2c36', '#46454c'], haut: ['#c68b62', '#ebc09b'], hose: '#2e2c36', frisur: 'seite', kennzeichen: 'zaehlstriche' },
  'frau-bruchmann': { jacke: ['#9a3324', '#be4329', '#ee8a55'], haare: ['#4e3524', '#7a5434', '#a87c4e'], haut: ['#c68b62', '#ebc09b'], hose: '#3a4250', frisur: 'lang', kennzeichen: 'pizzastueck' },
  'herr-komma': { jacke: ['#2a5a28', '#4f8a2a', '#78a030'], haare: ['#5e5e68', '#a69e99', '#c9c1ba'], haut: ['#c68b62', '#ebc09b'], hose: '#3a4250', frisur: 'kurz', kennzeichen: 'preisschild' },
  'frau-mass': { jacke: ['#7a5434', '#d4ae6e', '#f0e1c7'], haare: ['#5a221b', '#9a3324', '#be4329'], haut: ['#8d5a3b', '#c68b62'], hose: '#2e2c36', frisur: 'zopf', kennzeichen: 'massband' },
  'herr-winkel': { jacke: ['#4e3a7a', '#8e5cc4', '#b48fe0'], haare: ['#4e3524', '#5c3a26', '#8d5a3b'], haut: ['#c68b62', '#ebc09b'], hose: '#2e2c36', frisur: 'seite', kennzeichen: 'geodreieck' },
  'frau-kubik': { jacke: ['#3a4250', '#556070', '#75828f'], haare: ['#a87c4e', '#d4ae6e', '#f0e1c7'], haut: ['#c68b62', '#ebc09b'], hose: '#2e2c36', frisur: 'dutt', kennzeichen: 'kiste' },
  'herr-unbekannt': { jacke: ['#1f2440', '#3a4250', '#556070'], haare: ['#16141b', '#2e2c36', '#46454c'], haut: ['#8d5a3b', '#c68b62'], hose: '#2e2c36', frisur: 'kurz', kennzeichen: 'fragezeichen' },
  'frau-zufall': { jacke: ['#9a3324', '#e77fa6', '#f4b6cc'], haare: ['#a87c4e', '#d4ae6e', '#f0e1c7'], haut: ['#8d5a3b', '#c68b62'], hose: '#2e2c36', frisur: 'locken', kennzeichen: 'wuerfel' },
};
