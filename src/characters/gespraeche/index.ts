import type { Vec2 } from '../../world/types';
import { ACHSENBURG_GESPRAECHE } from './achsenburg';
import { TERMSTADT_GESPRAECHE } from './termstadt';
import type { Rolle, WeltGespraeche } from './typen';
import { WURZELBURG_GESPRAECHE } from './wurzelburg';
import { ZAHLENHEIM_GESPRAECHE } from './zahlenheim';

export type { Rolle, WeltGespraeche } from './typen';

export const GESPRAECHE: Readonly<Record<string, WeltGespraeche>> = {
  zahlenheim: ZAHLENHEIM_GESPRAECHE,
  termstadt: TERMSTADT_GESPRAECHE,
  achsenburg: ACHSENBURG_GESPRAECHE,
  wurzelburg: WURZELBURG_GESPRAECHE,
};

/** Karten ohne eigene Gespräche (Testkarten). */
const OHNE_WELT: WeltGespraeche = {
  fussgaenger: [{ name: 'Jemand aus der Stadt', saetze: ['Hallo! Schön, dass du vorbeischaust.'] }],
  fussball: ['Nicht jetzt, wir haben gleich Anstoß!'],
  viertel: {}, gruppen: {}, feste: [], weitere: {}, lehrkraefte: {}, orte: {},
};

const reihum = <T>(liste: readonly T[], i: number): T | undefined => (liste.length ? liste[i % liste.length] : undefined);

/** Laufende Nummer am Ende einer Kennung (`fussgaenger-07` → 7, `markt-1-0` → 0). */
const nummer = (id: string): number => Number(id.slice(id.lastIndexOf('-') + 1)) || 0;

/** Ort, von dem jemand erzählen kann. */
export interface Tippziel extends Vec2 {
  readonly id: string;
}

export interface Umgebung {
  /** Viertel, in dem das Gespräch stattfindet (`AreaSpec.id`). */
  readonly viertel: string | null;
  /** Lehrkräfte bzw. Orte, die noch nicht gefunden sind. */
  readonly lehrkraefte: readonly Tippziel[];
  readonly orte: readonly Tippziel[];
  readonly standort: Vec2;
}

/**
 * Gesprächsstand einer Welt für die laufende Sitzung. Wer dieselbe Person noch einmal anspricht, hört ihren nächsten Satz.
 * Fußgänger wechseln dabei ab: eigener Satz, Hinweis auf etwas noch nicht Gefundenes, etwas über das Viertel.
 */
export class Gespraeche {
  private readonly zaehler = new Map<string, number>();

  constructor(readonly daten: WeltGespraeche) {}

  static fuer(welt: string | undefined): Gespraeche {
    return new Gespraeche((welt !== undefined ? GESPRAECHE[welt] : undefined) ?? OHNE_WELT);
  }

  fussgaenger(id: string): Rolle {
    return reihum(this.daten.fussgaenger, Math.max(0, nummer(id) - 1))!;
  }

  fussballSatz(index: number): string {
    return reihum(this.daten.fussball, index)!;
  }

  /** Rolle eines Mitglieds einer Gruppe (`<HerdenSpec.id>-<index>`), sofern die Welt eine festlegt. */
  mitglied(id: string): Rolle | undefined {
    return reihum(this.daten.gruppen[id.slice(0, id.lastIndexOf('-'))] ?? [], nummer(id));
  }

  /** Person mit festem Platz; ohne eigene Rolle spricht sie wie ein Fußgänger. */
  fester(index: number): Rolle {
    return this.daten.feste[index] ?? this.vertretung(index);
  }

  /** Rolle für Personen, für die (noch) keine eigene geschrieben ist. */
  vertretung(index: number): Rolle {
    return reihum(this.daten.fussgaenger, index)!;
  }

  /** Nächster Satz einer Person aus ihrer Liste. */
  naechster(id: string, saetze: readonly string[]): string {
    return reihum(saetze, this.weiter(id)) ?? '';
  }

  /** Nächster Satz eines Fußgängers. */
  naechsterMitTipp(id: string, saetze: readonly string[], umgebung: Umgebung): string {
    const n = this.weiter(id);
    // Runde aus drei Teilen: eigener Satz, Hinweis, Viertel. Fehlt ein Teil, rückt der eigene Satz nach.
    const runde = Math.floor(n / 3);
    const eigener = reihum(saetze, runde)!;
    if (n % 3 === 1) return this.tipp(nummer(id), umgebung) ?? reihum(saetze, runde + 1)!;
    if (n % 3 === 2) return reihum(umgebung.viertel ? (this.daten.viertel[umgebung.viertel] ?? []) : [], nummer(id) + runde) ?? reihum(saetze, runde + 1)!;
    return eigener;
  }

  /** Hinweis auf das nächste noch nicht Gefundene: die Hälfte der Leute kennt eher Lehrkräfte, die andere eher Orte. */
  private tipp(nr: number, u: Umgebung): string | null {
    const naechste = (ziele: readonly Tippziel[], texte: Readonly<Record<string, string>>): string | null => {
      const bekannt = ziele.filter((z) => texte[z.id]);
      if (bekannt.length === 0) return null;
      const d = (z: Tippziel): number => Math.hypot(z.x - u.standort.x, z.y - u.standort.y);
      return texte[bekannt.reduce((a, b) => (d(b) < d(a) ? b : a)).id]!;
    };
    const lehrkraft = naechste(u.lehrkraefte, this.daten.lehrkraefte);
    const ort = naechste(u.orte, this.daten.orte);
    return nr % 2 === 0 ? (lehrkraft ?? ort) : (ort ?? lehrkraft);
  }

  private weiter(id: string): number {
    const n = this.zaehler.get(id) ?? 0;
    this.zaehler.set(id, n + 1);
    return n;
  }
}
