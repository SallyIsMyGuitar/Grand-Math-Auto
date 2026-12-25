// KS-1: Fertige Looks der Figurenauswahl. Ein Look ändert nur die Kleidung; Körperform, Haut, Frisur und Haarfarbe bleiben.
// Die Zahlen sind Auswahlnummern der Listen in `src/scenes/glatt/figurAussehen.ts`.

import { AUSSTATTUNG_FELDER, wahlWert, type AusstattungFeld, type FigurWahl } from '../progress/figur';

type Kleidung = { readonly oberteil: number; readonly hose: number; readonly schuhe: number } & { readonly [K in AusstattungFeld]?: number };
export interface Look {
  readonly name: string;
  readonly kleidung: Kleidung;
}

export const LOOKS: readonly Look[] = [
  { name: 'Alltag', kleidung: { oberteil: 0, hose: 0, schuhe: 0 } },
  { name: 'Mathe-Fan', kleidung: { oberteil: 1, hose: 4, schuhe: 1, muster: 8, brille: 1, ruecken: 3 } },
  { name: 'Rockbühne', kleidung: { oberteil: 5, hose: 2, schuhe: 3, muster: 7, brille: 3, ruecken: 2 } },
  { name: 'Radtour', kleidung: { oberteil: 2, hose: 0, schuhe: 6, kopf: 3, ruecken: 1, schnitt: 1, akzent: 4 } },
  { name: 'Baustelle', kleidung: { oberteil: 4, hose: 1, schuhe: 2, kopf: 7, schnitt: 3 } },
  { name: 'Strandtag', kleidung: { oberteil: 7, hose: 1, schuhe: 6, kopf: 2, brille: 3, muster: 1, schnitt: 1, akzent: 2 } },
  { name: 'Wintertag', kleidung: { oberteil: 1, hose: 6, schuhe: 2, kopf: 1, hals: 1, akzent: 1 } },
  { name: 'Gartenfest', kleidung: { oberteil: 3, hose: 5, schuhe: 1, kopf: 5, muster: 3, schnitt: 2, akzent: 6 } },
  { name: 'Katzentag', kleidung: { oberteil: 6, hose: 0, schuhe: 7, kopf: 6, muster: 6, brille: 4, akzent: 7 } },
  { name: 'Fußballplatz', kleidung: { oberteil: 2, hose: 2, schuhe: 1, muster: 9, schnitt: 1, akzent: 7 } },
  { name: 'Zauberei', kleidung: { oberteil: 5, hose: 2, schuhe: 0, kopf: 9, ruecken: 4, akzent: 5 } },
  { name: 'Königlich', kleidung: { oberteil: 7, hose: 7, schuhe: 6, kopf: 12, ruecken: 4, akzent: 1 } },
];

export function lookAnziehen(w: FigurWahl, l: Look): FigurWahl {
  const ausstattung = Object.fromEntries(AUSSTATTUNG_FELDER.map((f) => [f, l.kleidung[f] ?? 0]));
  return { geschlecht: w.geschlecht, frisur: w.frisur, haut: w.haut, haar: w.haar, oberteil: l.kleidung.oberteil, hose: l.kleidung.hose, schuhe: l.kleidung.schuhe, ...ausstattung };
}

export function lookGetragen(w: FigurWahl, l: Look): boolean {
  const k = lookAnziehen(w, l);
  return (['oberteil', 'hose', 'schuhe', ...AUSSTATTUNG_FELDER] as const).every((f) => wahlWert(w, f) === wahlWert(k, f));
}
