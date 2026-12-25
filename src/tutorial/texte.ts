// TU-2: Texte der Einführung mit Mia (Prüfvorlage docs/pruefung/PRUEFVORLAGE_TUTORIAL.md, Abnahme durch den Game Director). Kurze Sätze in
// Du-Ansprache; getrennte Fassungen für Touch (iPad) und Tastatur (Rechner), wo die Bedienung sich unterscheidet.
import type { MathTask } from '../math/types';

export interface Fassungen {
  readonly touch: string;
  readonly tasten: string;
}

const beide = (text: string): Fassungen => ({ touch: text, tasten: text });

/** Mias Sätze in der Spielwelt (Sprechblase). */
export const MIA_TEXTE = {
  ankommen: {
    touch: 'Hallo! Du bist neu hier, oder? Schieb den Joystick unten links und komm zu mir!',
    tasten: 'Hallo! Du bist neu hier, oder? Lauf mit W, A, S und D zu mir!',
  },
  mitgehen: beide('Ich bin Mia. Komm mit! Da vorne ist Frau Bruchmann, die kann immer Hilfe brauchen.'),
  warten: beide('Hier bin ich! Kommst du?'),
  da: {
    touch: 'Das ist Frau Bruchmann. Lehrkräfte erkennst du am gelben Pfeil. Stell dich neben sie und tippe auf „Sprechen“.',
    tasten: 'Das ist Frau Bruchmann. Lehrkräfte erkennst du am gelben Pfeil. Stell dich neben sie und drück E.',
  },
  freuen: beide('Geschafft! Schau mal oben links: Für Aufträge bekommst du XP. Ist der Balken voll, steigst du im Rang auf.'),
  geschenk: {
    touch: 'Das ist für dich: ein Abenteuerbuch! Darin findest du die Karte und alle Lehrkräfte. Tippe oben rechts auf das Buch.',
    tasten: 'Das ist für dich: ein Abenteuerbuch! Darin findest du die Karte und alle Lehrkräfte. Drück B oder klick oben rechts auf das Buch.',
  },
  code: {
    touch: 'Jetzt noch etwas Wichtiges: Dein Fortschritt bleibt nur mit deinem Code erhalten. Tippe oben rechts auf das Menü und dann auf „Spielstand sichern“.',
    tasten: 'Jetzt noch etwas Wichtiges: Dein Fortschritt bleibt nur mit deinem Code erhalten. Drück Esc und klick dann auf „Spielstand sichern“.',
  },
  abschied: beide('Ab jetzt findest du dich allein zurecht. Hol dir bei Frau Bruchmann deinen ersten Stern oder besuch Herrn Winkel am Brunnen. Dort findest du auch mich, wenn du einen Tipp brauchst.'),
  /** Abschied, wenn der erste Stern schon im ersten Auftrag gelungen ist. */
  abschiedMitStern: beide('Ab jetzt findest du dich allein zurecht. Versuch bei Frau Bruchmann Stufe 2 oder besuch Herrn Winkel am Brunnen. Dort findest du auch mich, wenn du einen Tipp brauchst.'),
} as const satisfies Record<string, Fassungen>;

export type MiaText = keyof typeof MIA_TEXTE;

/** Mias Tipps am Brunnen nach der Einführung, reihum bei jedem Ansprechen. */
export const MIA_TIPPS: readonly string[] = [
  'Lehrkräfte erkennst du am gelben Pfeil über dem Kopf. Bei jeder übst du etwas anderes.',
  'In viele Häuser kannst du hineingehen. Lauf einfach durch die Tür.',
  'Du musst nicht alles zu Fuß gehen. Stell dich neben ein geparktes Fahrzeug und steig ein.',
  'Hol dir bei einer Lehrkraft einen Stern. Hinweise darfst du dabei benutzen. Dann hat sie einen besonderen Auftrag für dich.',
  'Manche Leute haben ein gelbes Ausrufezeichen über dem Kopf. Die brauchen deine Hilfe.',
  'Kommst du bei einer Aufgabe nicht weiter? Unter „Hilfe“ bekommst du einen Hinweis.',
  'Hast du dich verlaufen? Im Abenteuerbuch findest du eine Karte der ganzen Stadt.',
  'Sichere ab und zu deinen Spielstand im Menü. Ohne Code ist alles weg, wenn du das Spiel schließt.',
];

/** Erster Auftrag: Frau Bruchmann erklärt selbst; andere Lehrkräfte behalten ihre Begrüßung. */
export const ERSTER_AUFTRAG = {
  begruessung: 'Du bist neu hier? Dann hilf mir gleich mal: drei Bruchaufgaben, dann kann der Ofen an. Und keine Sorge: Wenn etwas nicht stimmt, probierst du es einfach noch einmal.',
  titel: 'Dein erster Auftrag',
  groesse: 3,
} as const;

/** Eine Zeile zur Eingabe im Aufgabenfenster, passend zum Aufgabentyp (bis zur ersten richtigen Antwort). */
export function eingabeHinweis(antwort: MathTask['answerType'], touch: boolean): string {
  if (antwort === 'single_choice') return touch ? 'Tippe auf die richtige Antwort und dann auf „Antwort prüfen“.' : 'Klick auf die richtige Antwort und dann auf „Antwort prüfen“.';
  if (antwort === 'fraction') {
    return touch ? 'Bruch eingeben: Bruchtaste, Zähler, ▼, Nenner. Mit „=“ prüfst du.' : 'Bruch eingeben: zum Beispiel 3/4 tippen. Mit Enter prüfst du.';
  }
  if (antwort === 'gaps') return 'Tippe eine Lücke an, dann den passenden Baustein und zuletzt auf „Antwort prüfen“.';
  if (antwort === 'order') return 'Tippe die Schritte in der richtigen Reihenfolge an und dann auf „Antwort prüfen“.';
  if (antwort === 'grid') return 'Tippe die Punkte im Koordinatensystem an und dann auf „Antwort prüfen“.';
  return touch ? 'Tippe deine Lösung ins Tastenfeld. Mit „=“ prüfst du.' : 'Tippe deine Lösung ein. Mit Enter prüfst du.';
}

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
