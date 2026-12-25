// FA-1: Aussehen der Spielfigur (Game Director 21.12.2026, löst N24 ab). Reine Auswahlnummern ohne Personenbezug; die
// Zuordnung zu Farben und Frisuren steht in `src/scenes/glatt/figurAussehen.ts`. Die Reihenfolge der Felder und die
// Bitbreiten sind Teil des Spielstandscodes (Version 4) und dürfen nur mit einer neuen Codeversion geändert werden.

export const FIGUR_FELDER = ['geschlecht', 'frisur', 'haut', 'haar', 'oberteil', 'hose', 'schuhe'] as const;
export type FigurFeld = (typeof FIGUR_FELDER)[number];

/**
 * KS-1: Ausstattung über die Grundfigur hinaus. Eigener Block im Spielstandscode (Version 5, Inhaltsbit 91); Reihenfolge und
 * Bitbreiten sind ebenso fest. Neue Teile kommen nur ans Ende einer Liste. 0 bedeutet „nichts“ bzw. die bisherige Form.
 */
export const AUSSTATTUNG_FELDER = ['kopf', 'brille', 'muster', 'hals', 'ruecken', 'schnitt', 'akzent'] as const;
export type AusstattungFeld = (typeof AUSSTATTUNG_FELDER)[number];
export type WahlFeld = FigurFeld | AusstattungFeld;

/** Auswahl je Feld als Index (0 bis Anzahl − 1). Fehlende Ausstattung = 0; `normaleFigur` lässt Nullen weg. */
export type FigurWahl = { readonly [K in FigurFeld]: number } & { readonly [K in AusstattungFeld]?: number };

/** Anzahl der Möglichkeiten je Feld. */
export const FIGUR_ANZAHL: Readonly<Record<FigurFeld, number>> = { geschlecht: 2, frisur: 8, haut: 4, haar: 6, oberteil: 8, hose: 8, schuhe: 8 };

/** Bitbreite je Feld im Spielstandscode (Version 4), zusammen 18 Bit. */
export const FIGUR_BITS: Readonly<Record<FigurFeld, number>> = { geschlecht: 1, frisur: 3, haut: 2, haar: 3, oberteil: 3, hose: 3, schuhe: 3 };

export const AUSSTATTUNG_ANZAHL: Readonly<Record<AusstattungFeld, number>> = { kopf: 13, brille: 7, muster: 10, hals: 5, ruecken: 7, schnitt: 4, akzent: 8 };
/** Zusammen 22 Bit; der Block im Code hat 28 Bit (6 reserviert). */
export const AUSSTATTUNG_BITS: Readonly<Record<AusstattungFeld, number>> = { kopf: 4, brille: 3, muster: 4, hals: 3, ruecken: 3, schnitt: 2, akzent: 3 };
export const AUSSTATTUNG_BLOCK = 28;

export const ALLE_WAHLFELDER: readonly WahlFeld[] = [...FIGUR_FELDER, ...AUSSTATTUNG_FELDER];
export const wahlAnzahl = (f: WahlFeld): number => ({ ...FIGUR_ANZAHL, ...AUSSTATTUNG_ANZAHL })[f];
export const wahlWert = (w: FigurWahl, f: WahlFeld): number => w[f] ?? 0;

/** Bisherige feste Spielfigur: männlich, Schirmmütze, mittlerer Hautton, braunes Haar, rote Jacke, dunkle Hose und Schuhe. */
export const STANDARD_FIGUR: FigurWahl = { geschlecht: 0, frisur: 0, haut: 2, haar: 1, oberteil: 0, hose: 0, schuhe: 0 };

export function gueltigeFigur(w: FigurWahl): boolean {
  return ALLE_WAHLFELDER.every((f) => Number.isInteger(wahlWert(w, f)) && wahlWert(w, f) >= 0 && wahlWert(w, f) < wahlAnzahl(f)) && FIGUR_FELDER.every((f) => w[f] !== undefined);
}

/** Einheitliche Form: Ausstattung mit Wert 0 entfällt; ohne farbiges Zubehör entfällt auch die Akzentfarbe. */
export function normaleFigur(w: FigurWahl): FigurWahl {
  const out = {} as Record<WahlFeld, number>;
  for (const f of FIGUR_FELDER) out[f] = w[f];
  for (const f of AUSSTATTUNG_FELDER) if (wahlWert(w, f) !== 0 && (f !== 'akzent' || nutztAkzent(w))) out[f] = wahlWert(w, f);
  return out;
}

/** Trägt die Figur etwas, das die Akzentfarbe zeigt? */
export function nutztAkzent(w: FigurWahl): boolean {
  return (['kopf', 'muster', 'hals', 'ruecken'] as const).some((f) => wahlWert(w, f) !== 0);
}

/** Trägt die Figur Ausstattung (KS-1)? Nur dann enthält der Code den zusätzlichen Block. */
export function hatAusstattung(w: FigurWahl | undefined): boolean {
  return !!w && AUSSTATTUNG_FELDER.some((f) => f !== 'akzent' && wahlWert(w, f) !== 0);
}

export function gleicheFigur(a: FigurWahl | undefined, b: FigurWahl | undefined): boolean {
  return figurSchluessel(a) === figurSchluessel(b);
}

/** Weicht die Figur von der Standardfigur ab? (Nur dann schreibt der Code die Version 4 oder 5.) */
export function eigeneFigur(w: FigurWahl | undefined): boolean {
  return !gleicheFigur(w, STANDARD_FIGUR);
}

/** Kurzer, stabiler Schlüssel (Texturname), z. B. `0-0-2-1-0-0-0`; mit Ausstattung folgen deren Nummern nach `_`. */
export function figurSchluessel(w: FigurWahl | undefined): string {
  const x = normaleFigur(w ?? STANDARD_FIGUR);
  const basis = FIGUR_FELDER.map((f) => x[f]).join('-');
  return hatAusstattung(x) ? `${basis}_${AUSSTATTUNG_FELDER.map((f) => wahlWert(x, f)).join('-')}` : basis;
}

/**
 * Zufällige Figur (Taste „Zufall“). `zufall` liefert Werte in [0, 1). Mit `frei` auch Ausstattung, aber nur freie Teile und
 * je Platz nur in gut der Hälfte der Fälle, damit die Figur nicht überladen wirkt.
 */
export function zufallsFigur(zufall: () => number = Math.random, frei?: (f: AusstattungFeld, wert: number) => boolean): FigurWahl {
  const out = {} as Record<WahlFeld, number>;
  for (const f of FIGUR_FELDER) out[f] = Math.min(FIGUR_ANZAHL[f] - 1, Math.floor(zufall() * FIGUR_ANZAHL[f]));
  if (!frei) return out;
  for (const f of AUSSTATTUNG_FELDER) {
    const werte = Array.from({ length: AUSSTATTUNG_ANZAHL[f] }, (_x, i) => i).filter((i) => (i > 0 || f === 'akzent') && frei(f, i));
    const nehmen = f === 'akzent' || zufall() < 0.55;
    out[f] = nehmen && werte.length > 0 ? werte[Math.min(werte.length - 1, Math.floor(zufall() * werte.length))]! : 0;
  }
  return normaleFigur(out);
}
