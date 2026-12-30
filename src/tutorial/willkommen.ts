// P2 (E1): Begrüßung und erstes Ziel in Termstadt, Achsenburg und Wurzelburg. Zahlenheim behält Mia (TU-E5). Texte höchstens zwei
// Sätze; das Fenster zeigt das HUD, das Ziel bleibt danach in der Auftragsleiste und als Marke auf Minimap und Karte.
import { medailleVon, weltBegonnen, WELT_LISTEN, type ProgressState } from '../progress';
import { SPIELE_JE_WELT } from '../belohnung/katalog';
import type { WeltId } from '../world/welten';

export interface Willkommen {
  readonly titel: string;
  readonly text: string;
  /** Lehrkraft des ersten Ziels (die nächste am Startpunkt). */
  readonly lehrkraft: string;
  /** Auftrag in der Auftragsleiste. */
  readonly ziel: string;
}

export const WILLKOMMEN: Readonly<Partial<Record<WeltId, Willkommen>>> = {
  termstadt: {
    titel: 'Willkommen in Termstadt!',
    text: 'Du bist in der Stadt am Fluss angekommen. Dein erstes Ziel: Geh nach links zu Frau Bruchmann, sie steht am x-Platz unter einem gelben Pfeil.',
    lehrkraft: 'termstadt-frau-bruchmann',
    ziel: 'Sprich am x-Platz mit Frau Bruchmann.',
  },
  achsenburg: {
    titel: 'Willkommen in Achsenburg!',
    text: 'Du stehst im Ursprung, hier kreuzen sich die beiden Achsen der Stadt. Dein erstes Ziel: Geh nach links zu Frau Bruchmann, sie steht beim Café „Zum Steigungsdreieck“ unter einem gelben Pfeil.',
    lehrkraft: 'achsenburg-frau-bruchmann',
    ziel: 'Sprich mit Frau Bruchmann beim Café „Zum Steigungsdreieck“.',
  },
  wurzelburg: {
    titel: 'Willkommen in Wurzelburg!',
    text: 'Du bist in der Waldstadt am See angekommen. Dein erstes Ziel: Geh nach links zu Frau Bruchmann, sie steht beim Café Wurzelwerk unter einem gelben Pfeil.',
    lehrkraft: 'wurzelburg-frau-bruchmann',
    ziel: 'Sprich mit Frau Bruchmann beim Café Wurzelwerk.',
  },
};

/** Noch nichts in dieser Welt erreicht? (Fortschritt in anderen Welten zählt nicht.) */
export function weltNeu(state: ProgressState, welt: WeltId): boolean {
  return !weltBegonnen(state, welt) && SPIELE_JE_WELT[welt].every((s) => medailleVon(state, s.id) === null);
}

/** Das erste Ziel gilt, bis eine Lehrkraft dieser Welt angesprochen ist. */
export function erstesZielErreicht(state: ProgressState, welt: WeltId): boolean {
  return WELT_LISTEN[welt].teachers.some((id) => state.teachers[id].found);
}
