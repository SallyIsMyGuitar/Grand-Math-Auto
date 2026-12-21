import { TEACHERS } from './teachers';
import type { TeacherCharacter } from './types';

/**
 * Lehrkräfte Termstadts (Welt 2, W-E4, W-E5): die acht aus Zahlenheim mit eigener Kennung je Welt und einer Begrüßung, die
 * das Wiedersehen aufgreift (N39), dazu vier neue. Begrüßungen, Eigenarten und die Namen der vier neuen sind **Entwürfe**
 * und nicht vom Game Director abgenommen; alle Namen sind fiktiv (N05).
 */
const WIEDERSEHEN: Readonly<Record<string, string>> = {
  'herr-ziffer': 'Schön, dich wiederzusehen! Ich zähle jetzt in Zehnerpotenzen. Das spart enorm viel Zeit.',
  'frau-bruchmann': 'Du auch hier? Im Café schneiden sie den Kuchen nach Augenmaß. Nach Augenmaß! Ich bleibe lieber draußen.',
  'herr-komma': 'Da bist du ja wieder! Im Kaufhaus gibt es heute zwanzig Prozent auf alles. Fragt sich nur: von welchem Preis?',
  'frau-mass': 'Halt, ich messe noch! Von hier bis zum nächsten Stern reicht mein Maßband nicht ganz.',
  'herr-winkel': 'Sieh dir diese Gleise an! Parallel, überall parallel. Endlich ein Ort, an dem nichts schief ist.',
  'frau-kubik': 'Hallo noch einmal! Container lassen sich wunderbar stapeln. Nur die schrägen Lücken machen mir Sorgen.',
  'herr-unbekannt': 'Du suchst x? Du stehst darauf. Ob es auch das x ist, das du meinst, ist eine andere Frage.',
  'frau-zufall': 'Mein Würfel sagt, das Spiel geht unentschieden aus. Im Mittel hat er recht.',
};

export const TERMSTADT_TEACHER_CHARACTERS: readonly TeacherCharacter[] = [
  ...TEACHERS.map((t) => ({ ...t, id: `termstadt-${t.id}`, greeting: WIEDERSEHEN[t.id] ?? t.greeting })),
  {
    id: 'termstadt-frau-zirkel',
    displayName: 'Frau Zirkel',
    greeting: 'Bleib bitte genau dort stehen! Du bist jetzt der Mittelpunkt. Einen Moment, ich ziehe nur kurz den Kreis.',
    quirk: 'zieht um alles und jeden einen Kreis',
    look: { color: 0x2f8f8a, accessory: 'zirkel' },
  },
  {
    id: 'termstadt-herr-pfeil',
    displayName: 'Herr Pfeil',
    greeting: 'Vorsicht, Umzug! Bei mir wird nur geradeaus geschoben. Drehen kostet extra.',
    quirk: 'verschiebt alles geradeaus und dreht niemals etwas',
    look: { color: 0xc4622d, accessory: 'pfeil' },
  },
  {
    id: 'termstadt-herr-zins',
    displayName: 'Herr Zins',
    greeting: 'Guten Tag! Du hast mich drei Minuten warten lassen. Mit Zinsen sind das schon drei Minuten und ein bisschen.',
    quirk: 'rechnet jede Wartezeit in Zinsen um',
    look: { color: 0x2d5d46, accessory: 'muenze' },
  },
  {
    id: 'termstadt-frau-kehrwert',
    displayName: 'Frau Kehrwert',
    greeting: 'Packst du mit an? Zu zweit sind wir doppelt so schnell fertig. Zu hundert wären wir es schon gestern gewesen.',
    quirk: 'verteilt jede Arbeit auf möglichst viele Hände',
    look: { color: 0x9a7b1f, accessory: 'kehrpfeil' },
  },
];
