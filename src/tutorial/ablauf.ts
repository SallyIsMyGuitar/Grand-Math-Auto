// TU-1: Ablauf des Tutorials am Spielanfang (Game Director 20.12.2026, präzisiert N29). Reine Zustandsmaschine ohne
// Phaser und DOM: Jeder Schritt endet erst, wenn das Kind die Handlung selbst ausgeführt hat (Mitmach-Schritte statt
// Bildtafeln). Die Steuerung (src/ui/tutorial.ts) liefert je Bild eine Beobachtung und zeigt den Text des Schritts.

export const TUTORIAL_SCHRITTE = [
  'laufen',
  'lehrkraft',
  'annehmen',
  'aufgabe',
  'belohnung',
  'buch',
  'buchAnsehen',
  'sichern',
  'sichernMenue',
  'code',
] as const;

export type TutorialSchritt = (typeof TUTORIAL_SCHRITTE)[number];
export type TutorialStand = TutorialSchritt | 'fertig';

/** Was die Steuerung in einem Bild sieht. */
export interface Beobachtung {
  /** Zurückgelegter Weg der Spielfigur seit Beginn des Schritts (Weltpixel). */
  readonly weg: number;
  /** Anbieterdialog einer Lehrkraft offen. */
  readonly lehrkraftDialog: boolean;
  /** Zustand des Mathematikauftrags (MissionController). */
  readonly auftrag: 'idle' | 'active' | 'completed';
  readonly buchOffen: boolean;
  readonly menueOffen: boolean;
  /** Spielstandscode im Menü angezeigt. */
  readonly codeSichtbar: boolean;
}

/** Weg, ab dem „Laufen“ als geschafft gilt (etwa drei Figurenbreiten). */
export const LAUF_WEG = 64;

/** Nächster Stand nach einer Beobachtung (unverändert, solange die Handlung aussteht). */
export function weiter(stand: TutorialStand, b: Beobachtung): TutorialStand {
  switch (stand) {
    case 'fertig':
      return 'fertig';
    case 'laufen':
      return b.weg >= LAUF_WEG ? 'lehrkraft' : stand;
    case 'lehrkraft':
      if (b.auftrag === 'active') return 'aufgabe';
      return b.lehrkraftDialog ? 'annehmen' : stand;
    case 'annehmen':
      if (b.auftrag === 'active') return 'aufgabe';
      return b.lehrkraftDialog ? stand : 'lehrkraft';
    case 'aufgabe':
      if (b.auftrag === 'completed') return 'belohnung';
      // Auftrag abgebrochen: zurück zur Lehrkraft.
      return b.auftrag === 'idle' ? 'lehrkraft' : stand;
    case 'belohnung':
      return b.auftrag === 'idle' ? 'buch' : stand;
    case 'buch':
      return b.buchOffen ? 'buchAnsehen' : stand;
    case 'buchAnsehen':
      return b.buchOffen ? stand : 'sichern';
    case 'sichern':
      return b.menueOffen ? (b.codeSichtbar ? 'code' : 'sichernMenue') : stand;
    case 'sichernMenue':
      if (b.codeSichtbar) return 'code';
      return b.menueOffen ? stand : 'sichern';
    case 'code':
      // Menü geschlossen: Tutorial beendet (auch ohne „Fertig“).
      return b.menueOffen ? stand : 'fertig';
  }
}

/** Anzeige „Schritt n von 7“: Teilschritte zählen zu ihrem Hauptschritt. */
export const SCHRITT_ANZAHL = 7;
const NUMMER: Readonly<Record<TutorialSchritt, number>> = {
  laufen: 1,
  lehrkraft: 2,
  annehmen: 3,
  aufgabe: 4,
  belohnung: 5,
  buch: 6,
  buchAnsehen: 6,
  sichern: 7,
  sichernMenue: 7,
  code: 7,
};

export function schrittNummer(s: TutorialSchritt): number {
  return NUMMER[s];
}

export function istSchritt(s: string | null | undefined): s is TutorialSchritt {
  return (TUTORIAL_SCHRITTE as readonly string[]).includes(s ?? '');
}
