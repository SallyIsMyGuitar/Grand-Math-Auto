// TU-1: Texte des Tutorials (Prüfvorlage PRUEFVORLAGE_TUTORIAL.md, Abnahme durch den Game Director). Je Schritt höchstens
// drei kurze Sätze in Du-Ansprache; getrennte Fassungen für Touch (iPad) und Tastatur (Rechner).

import type { TutorialSchritt } from './ablauf';

export interface SchrittText {
  readonly touch: string;
  readonly tasten: string;
  /** Hervorgehobene HUD-Elemente (data-testid), sofern sichtbar. */
  readonly ziele?: { readonly touch?: readonly string[]; readonly tasten?: readonly string[] };
  /**
   * Lage der Sprechblase: unten (Standard, zwischen Joystick und Tasten), oben (über Dialogen) oder links unten (im freien
   * Bereich der Aufgabenspalte, damit Aufgabe und Tastenfeld frei bleiben).
   */
  readonly lage?: 'oben' | 'unten' | 'aufgabe';
  /** Abschluss-Schaltfläche statt Mitmach-Handlung (letzter Schritt). */
  readonly fertig?: boolean;
}

export const TUTORIAL_TEXTE: Readonly<Record<TutorialSchritt, SchrittText>> = {
  laufen: {
    touch: 'Willkommen in Zahlenheim! Leg den Daumen auf den Joystick links unten und schieb ihn in eine Richtung, um zu laufen.',
    tasten: 'Willkommen in Zahlenheim! Lauf mit W, A, S, D oder mit den Pfeiltasten.',
    ziele: { touch: ['joystick'] },
  },
  lehrkraft: {
    touch: 'Der orange Pfeil an deiner Figur führt dich zu Frau Bruchmann. Lehrkräfte erkennst du am gelben Pfeil über dem Kopf. Stell dich neben sie und tippe auf „Sprechen“.',
    tasten: 'Der orange Pfeil an deiner Figur führt dich zu Frau Bruchmann. Lehrkräfte erkennst du am gelben Pfeil über dem Kopf. Stell dich neben sie und drück E zum Sprechen.',
    ziele: { touch: ['action1'], tasten: ['action1'] },
  },
  annehmen: {
    touch: 'Lehrkräfte haben Aufträge für dich. Wähle für den Anfang den Kurzauftrag mit 3 Aufgaben und tippe auf „Annehmen“.',
    tasten: 'Lehrkräfte haben Aufträge für dich. Wähle für den Anfang den Kurzauftrag mit 3 Aufgaben und klick auf „Annehmen“.',
    ziele: { touch: ['dialog-size-3', 'dialog-accept'], tasten: ['dialog-size-3', 'dialog-accept'] },
    lage: 'oben',
  },
  aufgabe: {
    touch: 'Tippe deine Lösung ins Tastenfeld. Für einen Bruch: Bruchtaste, Zähler, mit ▼ in den Nenner, dann „=“. Stimmt es nicht, darfst du es noch einmal versuchen oder dir Hilfe holen.',
    tasten: 'Tippe deine Lösung ein, einen Bruch zum Beispiel als 3/4. Mit Enter prüfst du. Stimmt es nicht, darfst du es noch einmal versuchen oder dir Hilfe holen.',
    lage: 'aufgabe',
  },
  belohnung: {
    touch: 'Geschafft! Für jeden Auftrag bekommst du XP. Mit genug XP steigst du im Rang auf, und ein Stern schaltet die nächste Stufe frei. Tippe auf „Weiterspielen“.',
    tasten: 'Geschafft! Für jeden Auftrag bekommst du XP. Mit genug XP steigst du im Rang auf, und ein Stern schaltet die nächste Stufe frei. Klick auf „Weiterspielen“.',
    lage: 'aufgabe',
  },
  buch: {
    touch: 'Jetzt schauen wir ins Abenteuerbuch. Tippe oben rechts auf das Buch.',
    tasten: 'Jetzt schauen wir ins Abenteuerbuch. Drück B oder klick oben rechts auf das Buch.',
    ziele: { touch: ['buch-button'], tasten: ['buch-button'] },
  },
  buchAnsehen: {
    touch: 'Hier findest du deinen Rang, alle Lehrkräfte und die Karte von Zahlenheim. Schließ das Buch, wenn du fertig bist.',
    tasten: 'Hier findest du deinen Rang, alle Lehrkräfte und die Karte von Zahlenheim. Schließ das Buch (B oder Esc), wenn du fertig bist. Mit M kommst du jederzeit direkt zur Karte.',
    lage: 'oben',
  },
  sichern: {
    touch: 'Ganz wichtig: Dein Fortschritt bleibt nur mit deinem Spielstandscode erhalten. Tippe oben rechts auf das Menü.',
    tasten: 'Ganz wichtig: Dein Fortschritt bleibt nur mit deinem Spielstandscode erhalten. Drück Esc oder klick oben rechts auf das Menü.',
    ziele: { touch: ['menu-button'], tasten: ['menu-button'] },
  },
  sichernMenue: {
    touch: 'Tippe auf „Spielstand sichern“.',
    tasten: 'Klick auf „Spielstand sichern“.',
    ziele: { touch: ['menu-save'], tasten: ['menu-save'] },
    lage: 'oben',
  },
  code: {
    touch: 'Das ist dein Code. Kopier ihn oder schreib ihn ab, aber ohne deinen Namen. Beim nächsten Mal lädst du ihn auf dem Startbildschirm. Viel Spaß in Zahlenheim!',
    tasten: 'Das ist dein Code. Kopier ihn oder schreib ihn ab, aber ohne deinen Namen. Beim nächsten Mal lädst du ihn auf dem Startbildschirm. Viel Spaß in Zahlenheim!',
    ziele: { touch: ['save-copy'], tasten: ['save-copy'] },
    lage: 'oben',
    fertig: true,
  },
};

/** Einmalige Hinweise beim ersten Kontakt (nur in einem neuen Spiel), über die bestehenden Einblendungen. */
export const ERSTHINWEISE = {
  fahrzeug: {
    text: 'Ein Fahrzeug!',
    touch: 'Tippe auf „Einsteigen“. Gas, Bremse und Aussteigen findest du dann rechts unten.',
    tasten: 'E: Einsteigen und Aussteigen · W: Gas · S oder Leertaste: Bremsen · A/D: Lenken',
  },
  raum: {
    text: 'Du bist drinnen!',
    touch: 'Hier warten oft Aufgaben. Zum Hinausgehen läufst du wieder durch die Tür.',
    tasten: 'Hier warten oft Aufgaben. Zum Hinausgehen läufst du wieder durch die Tür.',
  },
} as const;

export type ErsthinweisId = keyof typeof ERSTHINWEISE;
