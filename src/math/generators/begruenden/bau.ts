// Baukasten für Begründungen mit Lücken (AF19c): Text, Formeln und Lücken in Leserichtung; die Bausteine entstehen aus den
// Lücken und den falschen Bausteinen. Fachliche Abnahme durch den Game Director offen, deshalb in keinem Auftrag angeboten.
import type { FeldTeil } from '../../types';
import { klartext } from '../grundwissen/bau';
import type { ZwAntwort } from '../zwHelpers';

/** Formel im Fließtext. */
export interface F { readonly f: string }
/** Lücke mit dem richtigen Baustein als Text oder Formel. */
export type Luecke = { readonly b: string } | { readonly bf: string };
export type Satzteil = string | F | Luecke;

export const f = (tex: string): F => ({ f: tex });
export const b = (text: string): Luecke => ({ b: text });
export const bf = (tex: string | number): Luecke => ({ bf: String(tex) });

const istLuecke = (t: Satzteil): t is Luecke => typeof t !== 'string' && !('f' in t);
const karte = (l: Luecke): { text: string; formel?: string } => ('b' in l ? { text: l.b } : { text: klartext(l.bf), formel: l.bf });

/** Satz ohne Lücken als Klartext; vor Satzzeichen steht kein Leerzeichen. */
const satzText = (zeile: readonly Satzteil[]): string =>
  zeile
    .map((t) => (typeof t === 'string' ? t : 'f' in t ? klartext(t.f) : karte(t).text))
    .join(' ')
    .replace(/ ([.,;:)]|-mal)/g, '$1');

export interface Begruendung {
  readonly antwort: ZwAntwort;
  /** Vollständige Begründung, Satz für Satz (AF19: Die Musterlösung zeigt die ganze Begründung). */
  readonly loesung: readonly string[];
}

/**
 * Begründung aus Sätzen mit Lücken. `falsch`: Bausteine, die in keine Lücke passen. `weitere`: andere schlüssige Belegungen
 * als Liste der Bausteine in Lückenreihenfolge.
 */
export function begruendung(zeilen: readonly (readonly Satzteil[])[], falsch: readonly Luecke[], weitere: readonly (readonly Luecke[])[] = []): Begruendung {
  const luecken = zeilen.flat().filter(istLuecke);
  const bausteine = [...luecken, ...falsch].map(karte);
  const schluessel = bausteine.map((k) => k.text);
  if (new Set(schluessel).size !== schluessel.length) throw new Error(`Doppelter Baustein: ${schluessel.join(' / ')}`);
  let nr = 0;
  const teile = zeilen.map((zeile) =>
    zeile.map((t): FeldTeil => (typeof t === 'string' ? { text: t } : 'f' in t ? { formel: t.f } : { feld: nr++ })),
  );
  return {
    antwort: {
      art: 'luecken',
      zeilen: teile,
      bausteine,
      richtig: luecken.map((_, i) => i),
      ...(weitere.length > 0 ? { weitere: weitere.map((w) => w.map((l) => schluessel.indexOf(karte(l).text))) } : {}),
    },
    loesung: zeilen.map(satzText),
  };
}
