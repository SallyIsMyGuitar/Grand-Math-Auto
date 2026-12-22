// TU-2: Ablauf der Einführung „Dein erster Tag in Zahlenheim“ (Game Director 21.12.2026, ersetzt die Schritte aus TU-1).
// Reine Zustandsmaschine ohne Phaser und DOM: Jeder Schritt endet erst, wenn das Kind die Handlung selbst ausgeführt oder
// Mias Satz mit „Weiter“ bestätigt hat. Die Steuerung (src/ui/tutorial.ts) liefert je Bild eine Beobachtung.

export const TUTORIAL_SCHRITTE = [
  /** Mia winkt am Brunnen; die Spielfigur läuft zu ihr. */
  'ankommen',
  /** Mia läuft voraus zu Frau Bruchmann, die den ersten Auftrag vergibt. */
  'mitgehen',
  /** Aufgabenfenster offen. */
  'rechnen',
  /** Alle Aufgaben bearbeitet, Abschlussübersicht noch offen. */
  'geloest',
  /** Zurück in der Stadt: XP-Balken, Mia freut sich. */
  'freuen',
  /** Mia schenkt das Abenteuerbuch. */
  'geschenk',
  'buchAnsehen',
  /** Spielstand im Menü sichern. */
  'code',
  'codeNotieren',
  'abschied',
] as const;

export type TutorialSchritt = (typeof TUTORIAL_SCHRITTE)[number];
export type TutorialStand = TutorialSchritt | 'fertig';

/** Was die Steuerung in einem Bild sieht. */
export interface Beobachtung {
  /** Spielfigur steht zu Fuß im Freien bei Mia oder hat sie angesprochen. */
  readonly beiMia: boolean;
  /** Mias Satz bestätigt („Weiter“ oder Ansprechen). */
  readonly bestaetigt: boolean;
  /** Zustand des Mathematikauftrags einer Lehrkraft (MissionController). */
  readonly auftrag: 'idle' | 'active' | 'completed';
  readonly buchOffen: boolean;
  readonly menueOffen: boolean;
  /** Spielstandscode im Menü angezeigt. */
  readonly codeSichtbar: boolean;
}

/** Nächster Stand nach einer Beobachtung (unverändert, solange die Handlung aussteht). */
export function weiter(stand: TutorialStand, b: Beobachtung): TutorialStand {
  switch (stand) {
    case 'fertig':
      return 'fertig';
    case 'ankommen':
      if (b.auftrag === 'active') return 'rechnen';
      return b.beiMia ? 'mitgehen' : stand;
    case 'mitgehen':
      return b.auftrag === 'active' ? 'rechnen' : stand;
    case 'rechnen':
      if (b.auftrag === 'completed') return 'geloest';
      // Auftrag abgebrochen: Mia bringt das Kind wieder zu Frau Bruchmann.
      return b.auftrag === 'idle' ? 'mitgehen' : stand;
    case 'geloest':
      return b.auftrag === 'idle' ? 'freuen' : stand;
    case 'freuen':
      return b.bestaetigt ? 'geschenk' : stand;
    case 'geschenk':
      return b.buchOffen ? 'buchAnsehen' : stand;
    case 'buchAnsehen':
      return b.buchOffen ? stand : 'code';
    case 'code':
      return b.codeSichtbar ? 'codeNotieren' : stand;
    case 'codeNotieren':
      return b.menueOffen ? stand : 'abschied';
    case 'abschied':
      return b.bestaetigt ? 'fertig' : stand;
  }
}

/** Das Abenteuerbuch gibt es erst als Geschenk. */
export function buchSchonDa(stand: TutorialStand): boolean {
  return stand === 'fertig' || TUTORIAL_SCHRITTE.indexOf(stand) >= TUTORIAL_SCHRITTE.indexOf('geschenk');
}

export function istSchritt(s: string | null | undefined): s is TutorialSchritt {
  return (TUTORIAL_SCHRITTE as readonly string[]).includes(s ?? '');
}
