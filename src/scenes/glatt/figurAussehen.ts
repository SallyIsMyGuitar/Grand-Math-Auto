/**
 * OV-2 – Aussehen der Figuren im glatten Stil: Spielfigur, Fußgängervarianten (gleiche Farbwahl wie LW-3), Fußballer
 * (LW-5) und die acht Lehrkräfte (Jackenfarbe nach Katalog, Kennzeichen nach `accessory`). Nur Palette v2.
 */
import { HAARE, HAUT, HOSEN, JACKEN, PASSANT_VARIANTEN, TORWART_TRIKOT, TRIKOTS, passantVariante } from '../pixelArt/passanten';
import type { FigurAussehen, Frisur } from './figurGlatt';
import { STANDARD_FIGUR, type FigurWahl } from '../../progress/figur';

/** FA-1: Auswahl der Spielfigur (Reihenfolge = Auswahlnummer im Spielstandscode; nur Farben der Palette v2). */
export interface FarbOption<T> {
  readonly name: string;
  readonly farbe: T;
}

/** Frisuren; Index 0 (Schirmmütze) ist die bisherige Standardfigur. */
export const SPIELER_FRISUREN: readonly { readonly name: string; readonly frisur: Frisur }[] = [
  { name: 'Schirmmütze', frisur: 'muetze' },
  { name: 'Kurz', frisur: 'kurz' },
  { name: 'Seitenscheitel', frisur: 'seite' },
  { name: 'Stacheln', frisur: 'stacheln' },
  { name: 'Locken', frisur: 'locken' },
  { name: 'Lang', frisur: 'lang' },
  { name: 'Zopf', frisur: 'zopf' },
  { name: 'Dutt', frisur: 'dutt' },
];

/** Hauttöne (dunkel, hell) aus H1–H4 und N7. */
export const SPIELER_HAUT: readonly FarbOption<readonly [string, string]>[] = [
  { name: 'dunkel', farbe: ['#5c3a26', '#8d5a3b'] },
  { name: 'mittel', farbe: ['#8d5a3b', '#c68b62'] },
  { name: 'hell', farbe: ['#c68b62', '#ebc09b'] },
  { name: 'sehr hell', farbe: ['#c68b62', '#f0e1c7'] },
];

/** Haarfarben. */
export const SPIELER_HAARE: readonly FarbOption<readonly [string, string, string]>[] = [
  { name: 'Schwarz', farbe: ['#16141b', '#2e2c36', '#46454c'] },
  { name: 'Braun', farbe: ['#4e3524', '#7a5434', '#a87c4e'] },
  { name: 'Dunkelbraun', farbe: ['#16141b', '#4e3524', '#7a5434'] },
  { name: 'Rot', farbe: ['#5a221b', '#9a3324', '#be4329'] },
  { name: 'Blond', farbe: ['#a87c4e', '#d4ae6e', '#f0e1c7'] },
  { name: 'Grau', farbe: ['#5e5e68', '#a69e99', '#c9c1ba'] },
];

/**
 * Oberteile: kräftige Farben, die Fußgänger nie tragen (Akzentfarben A1–A7, Weiß), damit die Spielfigur in der Menge
 * erkennbar bleibt (Regel aus LW-3).
 */
export const SPIELER_OBERTEILE: readonly FarbOption<readonly [string, string, string]>[] = [
  { name: 'Rot', farbe: ['#9a3324', '#dc3132', '#ea6634'] },
  { name: 'Blau', farbe: ['#1d4f78', '#3a70c2', '#3bbfd6'] },
  { name: 'Grün', farbe: ['#2a5a28', '#3fbf6f', '#bccb3a'] },
  { name: 'Gelb', farbe: ['#be4329', '#f8b425', '#fbf3de'] },
  { name: 'Orange', farbe: ['#9a3324', '#f2902a', '#f8b425'] },
  { name: 'Lila', farbe: ['#46454c', '#8e5cc4', '#e77fa6'] },
  { name: 'Rosa', farbe: ['#9a3324', '#e77fa6', '#fbf3de'] },
  { name: 'Weiß', farbe: ['#a69e99', '#f0e1c7', '#fbf3de'] },
];

/** Hosen. */
export const SPIELER_HOSEN: readonly FarbOption<string>[] = [
  { name: 'Dunkelgrau', farbe: '#2e2c36' },
  { name: 'Jeansblau', farbe: '#1d4f78' },
  { name: 'Schwarz', farbe: '#16141b' },
  { name: 'Braun', farbe: '#7a5434' },
  { name: 'Beige', farbe: '#c8af9c' },
  { name: 'Grün', farbe: '#2a5a28' },
  { name: 'Grau', farbe: '#75828f' },
  { name: 'Rot', farbe: '#9a3324' },
];

/** Schuhe. */
export const SPIELER_SCHUHE: readonly FarbOption<string>[] = [
  { name: 'Schwarz', farbe: '#16141b' },
  { name: 'Weiß', farbe: '#fbf3de' },
  { name: 'Braun', farbe: '#7a5434' },
  { name: 'Rot', farbe: '#dc3132' },
  { name: 'Blau', farbe: '#3a70c2' },
  { name: 'Grün', farbe: '#3fbf6f' },
  { name: 'Gelb', farbe: '#f8b425' },
  { name: 'Rosa', farbe: '#e77fa6' },
];

/** Aussehen der Spielfigur aus der Auswahl (fehlt = Standardfigur: rote Jacke, braunes Haar, Schirmmütze). */
export function spielerAussehen(wahl: FigurWahl = STANDARD_FIGUR): FigurAussehen {
  return {
    jacke: SPIELER_OBERTEILE[wahl.oberteil]!.farbe,
    haare: SPIELER_HAARE[wahl.haar]!.farbe,
    haut: SPIELER_HAUT[wahl.haut]!.farbe,
    hose: SPIELER_HOSEN[wahl.hose]!.farbe,
    schuhe: SPIELER_SCHUHE[wahl.schuhe]!.farbe,
    frisur: SPIELER_FRISUREN[wahl.frisur]!.frisur,
    koerper: wahl.geschlecht === 1 ? 'w' : 'm',
  };
}

/** Bisherige feste Spielfigur (Standardauswahl). */
export const SPIELER: FigurAussehen = spielerAussehen();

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

/** TU-2: Mia (fiktiv), das Kind am Marktbrunnen; türkise Jacke, damit sie unter den Fußgängern auffällt. */
export const MIA_AUSSEHEN: FigurAussehen = {
  jacke: ['#1f7aa8', '#3bbfd6', '#c9edf0'], haare: ['#5a221b', '#9a3324', '#be4329'], haut: ['#c68b62', '#ebc09b'], hose: '#3a4250', schuhe: '#f8b425', frisur: 'lang', koerper: 'w',
};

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
  // Termstadt (W-E5)
  'frau-zirkel': { jacke: ['#1d4f78', '#3bbfd6', '#c9edf0'], haare: ['#5e5e68', '#a69e99', '#c9c1ba'], haut: ['#c68b62', '#ebc09b'], hose: '#3a4250', frisur: 'dutt', kennzeichen: 'zirkel' },
  'herr-pfeil': { jacke: ['#9a3324', '#ea6634', '#ee8a55'], haare: ['#16141b', '#2e2c36', '#46454c'], haut: ['#5c3a26', '#8d5a3b'], hose: '#1d4f78', frisur: 'muetze', kennzeichen: 'pfeil' },
  'herr-zins': { jacke: ['#16141b', '#2a5a28', '#4f8a2a'], haare: ['#4e3524', '#7a5434', '#a87c4e'], haut: ['#c68b62', '#f0e1c7'], hose: '#16141b', frisur: 'seite', kennzeichen: 'muenze' },
  'frau-kehrwert': { jacke: ['#be4329', '#f8b425', '#fbf3de'], haare: ['#16141b', '#4e3524', '#7a5434'], haut: ['#8d5a3b', '#c68b62'], hose: '#7a5434', frisur: 'zopf', kennzeichen: 'kehrpfeil' },
  // Achsenburg (AB-E2)
  'herr-gerade': { jacke: ['#3a4250', '#a69e99', '#fbf3de'], haare: ['#a87c4e', '#d4ae6e', '#f0e1c7'], haut: ['#c68b62', '#ebc09b'], hose: '#1d4f78', frisur: 'stacheln', kennzeichen: 'lineal' },
  'herr-binom': { jacke: ['#5a221b', '#9a3324', '#be4329'], haare: ['#16141b', '#2e2c36', '#46454c'], haut: ['#8d5a3b', '#c68b62'], hose: '#c8af9c', frisur: 'locken', kennzeichen: 'klammern' },
  'frau-scheitel': { jacke: ['#2a5a28', '#3fbf6f', '#bccb3a'], haare: ['#5a221b', '#9a3324', '#be4329'], haut: ['#c68b62', '#f0e1c7'], hose: '#2e2c36', frisur: 'seite', kennzeichen: 'gipfel' },
  'frau-raute': { jacke: ['#46454c', '#8e5cc4', '#e77fa6'], haare: ['#16141b', '#2e2c36', '#46454c'], haut: ['#5c3a26', '#8d5a3b'], hose: '#46454c', frisur: 'dutt', kennzeichen: 'raute' },
  // Wurzelburg (WB-E2)
  'herr-kathete': { jacke: ['#4e3524', '#7a5434', '#a87c4e'], haare: ['#5e5e68', '#a69e99', '#c9c1ba'], haut: ['#c68b62', '#ebc09b'], hose: '#1d4f78', frisur: 'muetze', kennzeichen: 'leiter' },
  'frau-wurzel': { jacke: ['#2a5a28', '#78a030', '#bccb3a'], haare: ['#4e3524', '#7a5434', '#a87c4e'], haut: ['#8d5a3b', '#c68b62'], hose: '#7a5434', frisur: 'lang', kennzeichen: 'spaten' },
  'frau-kreisel': { jacke: ['#1d4f78', '#75a8e0', '#fbf3de'], haare: ['#a87c4e', '#d4ae6e', '#f0e1c7'], haut: ['#c68b62', '#f0e1c7'], hose: '#dc3132', frisur: 'locken', kennzeichen: 'kreisel' },
  'frau-strahl': { jacke: ['#be4329', '#f2902a', '#f8b425'], haare: ['#16141b', '#2e2c36', '#46454c'], haut: ['#5c3a26', '#8d5a3b'], hose: '#3a4250', frisur: 'kurz', kennzeichen: 'lupe' },
};
