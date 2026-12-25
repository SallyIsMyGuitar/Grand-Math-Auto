/**
 * EZ-1 – Gespräche je Spielwelt. Reine Daten je Welt (`zahlenheim.ts`, `termstadt.ts`, …), dazu eine gemeinsame Regel, wer
 * wann was sagt (`index.ts`). Erzählgerüst, Tonfall und Schreibregeln: `docs/welten/ERZAEHLGERUEST.md`.
 */

/** Eine sprechende Figur: Anzeigename und ihre Sätze; bei jedem Ansprechen folgt der nächste. */
export interface Rolle {
  /** Ohne Geschlecht, wenn die gezeichnete Figur ausgewählt wird (Fußgänger, Personengruppen). */
  readonly name: string;
  readonly saetze: readonly string[];
}

export interface WeltGespraeche {
  /** Alle Texte dieser Welt sind geschrieben: Der Test prüft dann auch Vollständigkeit und Dubletten. */
  readonly fertig?: true;
  /** Umherlaufende Fußgänger: Person n erhält Rolle n (reihum, wenn es mehr Personen als Rollen gibt). */
  readonly fussgaenger: readonly Rolle[];
  /** Fußballspiel: Sätze reihum über die Spielenden verteilt. */
  readonly fussball: readonly string[];
  /** Was man im jeweiligen Stadtviertel erzählt; Schlüssel: `AreaSpec.id`, gewählt nach dem Standort beim Ansprechen. */
  readonly viertel: Readonly<Record<string, readonly string[]>>;
  /** Personengruppen, Statisten und Tierherden; Schlüssel: `HerdenSpec.id`. Mitglied i erhält Rolle i (reihum). */
  readonly gruppen: Readonly<Record<string, readonly Rolle[]>>;
  /** Personen mit festem Platz in der Reihenfolge von `STATISTEN[welt]`. */
  readonly feste: readonly Rolle[];
  /**
   * Weitere Sätze von Personen, die schon eine Begrüßung haben (Lehrkräfte, Personen in Gebäuden, Marktstände,
   * Streckenposten); Schlüssel: `Provider.id`. Zuerst kommt immer die Begrüßung.
   */
  readonly weitere: Readonly<Record<string, readonly string[]>>;
  /** Hinweis zum Standort je Lehrkraft; kommt nur, solange sie noch nicht gefunden ist. Schlüssel: `Provider.id`. */
  readonly lehrkraefte: Readonly<Record<string, string>>;
  /** Hinweis je besonderem Ort oder Entdeckungsort; kommt nur, solange er noch nicht entdeckt ist. Schlüssel: `PlaceSpec.id`. */
  readonly orte: Readonly<Record<string, string>>;
}
