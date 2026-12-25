import { TEACHERS } from './teachers';
import { TERMSTADT_TEACHER_CHARACTERS } from './termstadt';
import type { TeacherCharacter, TeacherLook } from './types';

/**
 * Lehrkräfte von Achsenburg (Welt 3, AB-E2) und Wurzelburg (Welt 4, WB-E2). Wiederkehrende Lehrkräfte behalten Name,
 * Eigenart und Aussehen (N39) und erhalten je Welt eine eigene Kennung und Begrüßung. Begrüßungen, Eigenarten und die
 * Namen der acht neuen sind **Entwürfe** und nicht vom Game Director abgenommen; alle Namen sind fiktiv (N05).
 */
interface Person {
  readonly displayName: string;
  readonly quirk: string;
  readonly look: TeacherLook;
}

const NEUE: Readonly<Record<string, Person>> = {
  'herr-gerade': { displayName: 'Herr Gerade', quirk: 'geht nur geradeaus und biegt im rechten Winkel ab', look: { color: 0x3a70c2, accessory: 'lineal' } },
  'herr-binom': { displayName: 'Herr Binom', quirk: 'spricht in Zweierpaaren', look: { color: 0x8a4b2a, accessory: 'klammern' } },
  'frau-scheitel': { displayName: 'Frau Scheitel', quirk: 'sucht überall den höchsten oder tiefsten Punkt', look: { color: 0x3fae7a, accessory: 'gipfel' } },
  'frau-raute': { displayName: 'Frau Raute', quirk: 'sortiert alles nach Ecken', look: { color: 0xc0438a, accessory: 'raute' } },
  'herr-kathete': { displayName: 'Herr Kathete', quirk: 'lehnt Leitern immer im rechten Winkel an', look: { color: 0x7a6a3a, accessory: 'leiter' } },
  'frau-wurzel': { displayName: 'Frau Wurzel', quirk: 'gräbt jeder Frage auf den Grund', look: { color: 0x4f7a34, accessory: 'spaten' } },
  'frau-kreisel': { displayName: 'Frau Kreisel', quirk: 'dreht sich beim Nachdenken im Kreis', look: { color: 0x3b9fc4, accessory: 'kreisel' } },
  'frau-strahl': { displayName: 'Frau Strahl', quirk: 'sieht alles durch eine Lupe', look: { color: 0xe0a020, accessory: 'lupe' } },
};

const BEKANNTE: ReadonlyMap<string, Person> = new Map<string, Person>([
  ...TEACHERS.map((t) => [t.id, t] as const),
  ...TERMSTADT_TEACHER_CHARACTERS.map((t) => [t.id.replace('termstadt-', ''), t] as const),
  ...Object.entries(NEUE),
]);

const charaktere = (welt: string, begruessungen: Readonly<Record<string, string>>): TeacherCharacter[] =>
  Object.entries(begruessungen).map(([person, greeting]) => {
    const p = BEKANNTE.get(person);
    if (!p) throw new Error(`Unbekannte Lehrkraft: ${person}`);
    return { id: `${welt}-${person}`, displayName: p.displayName, quirk: p.quirk, look: p.look, greeting };
  });

export const ACHSENBURG_TEACHER_CHARACTERS: readonly TeacherCharacter[] = charaktere('achsenburg', {
  'herr-ziffer': 'Eins, zwei, drei Hochzahlen! Schön, dich wiederzusehen! Auf diesem Schulhof zähle ich jetzt Faktoren. Kommst du mit?',
  'frau-bruchmann': 'Schon wieder du! Hier steht ein x im Nenner der Speisekarte. Solange es nicht null wird, bleibe ich ruhig.',
  'herr-komma': 'Von fünfzig Kunden haben zwölf ein Schnäppchen gemacht. Als Anteil klingt das gleich viel besser.',
  'frau-mass': 'Kieshaufen sind schrecklich! Bis ich einen vermessen habe, sieht er schon wieder anders aus.',
  'herr-winkel': 'Eine Burg mit lauter rechten Winkeln! Die Baumeisterin Ada Achs hätte ich gern gekannt. Nur das Dach ist ein Dreieck. Aber welches genau?',
  'frau-kubik': 'Von vorne ein Rechteck, von der Seite auch. Erst schräg gezeichnet sieht man, wie viel wirklich hineinpasst!',
  'herr-unbekannt': 'Ich stehe links und rechts vom Gleichheitszeichen zugleich. Wer bin ich? Richtig. Oder auch nicht.',
  'frau-zufall': 'Du auch hier? Das kann kein Zufall sein! Hundert Würfe, sechzehn Sechser. Mein Würfel behauptet, das sei völlig normal.',
  'frau-zirkel': 'Drei Seiten, ein Zirkel, ein Dreieck! Von hier oben sehe ich gleich zwölf davon. Halt bitte still.',
  'herr-pfeil': 'Eins nach rechts, zwei nach oben! Seit Ada Achs den Stein gesetzt hat, weiß in dieser Stadt endlich jeder, wo es langgeht.',
  'herr-zins': 'Diese Bank steht genau bei minus zwölf. Ein schlechtes Zeichen für ein Konto, wenn du mich fragst.',
  'frau-kehrwert': 'Jedem Samen genau eine Pflanze! Zwei Pflanzen aus einem Samen? Das kommt mir nicht ins Beet.',
  'herr-gerade': 'Tritt zur Seite, ich gehe geradeaus! Kurven sind mir suspekt. Steigungen dagegen liebe ich.',
  'herr-binom': 'Guten Tag und hallo! Ich drucke und binde, schwarz und weiß, a und b. Hast du Zeit und Lust?',
  'frau-scheitel': 'Siehst du den Ball? Gleich ist er ganz oben. Jetzt! Der schönste Moment dauert leider nur einen Punkt lang.',
  'frau-raute': 'Vier Ecken links, drei Ecken rechts, runde Fliesen bitte gar nicht. Wie viele Ecken hast du?',
});

export const WURZELBURG_TEACHER_CHARACTERS: readonly TeacherCharacter[] = charaktere('wurzelburg', {
  'herr-ziffer': 'Ich wollte alle Nachkommastellen der Wurzel aus zwei zählen. Das war vor drei Wochen. Es kommen immer neue!',
  'frau-bruchmann': 'Der Karottenkuchen wird in Achtel geschnitten. Achtel! Ich habe vor Freude fast geweint.',
  'herr-komma': 'Jede vierte Gondel ist blau. Mit welcher Wahrscheinlichkeit steigst du blau ein? Der Preis bleibt leider gleich.',
  'frau-mass': 'Doppelt so lang, doppelt so breit, und plötzlich braucht das Boot viermal so viel Farbe. Unerhört!',
  'herr-winkel': 'Der Turm wirft einen Schatten, und ich kenne den Winkel. Mehr braucht man nicht zum Glücklichsein.',
  'frau-kubik': 'In diesen Steinquader passt eine lange Stange, wenn man sie schräg hineinlegt. Ich habe es ausprobiert. Zweimal.',
  'herr-unbekannt': 'Früher suchte ich x. Jetzt ist auch noch y verschwunden. Zum Glück habe ich zwei Hinweise.',
  'frau-zufall': 'Mein Würfel hat kein Gedächtnis. Deshalb verzeihe ich ihm auch die sieben Einser von gestern.',
  'frau-zirkel': 'Der Burghof hat eine Ecke, von der aus man alles im rechten Winkel sieht. Sie liegt auf einem Halbkreis!',
  'herr-pfeil': 'Der Zug fährt ab! Drei nach rechts, vier nach oben. Und wie weit ist das? Fünf, natürlich.',
  'herr-zins': 'Zwei Schiffe, zwei Sparbücher, zwei Zinssätze. Und ich soll sagen, welches zuerst ankommt!',
  'frau-kehrwert': 'Neun Windräder teilen sich die Arbeit. So viel Teamgeist sieht man selten.',
  'herr-gerade': 'Eine Brücke, so gerade! Vom Startpunkt immer gleichmäßig weiter. Ich könnte weinen, aber nur senkrecht.',
  'herr-binom': 'Baum und Borke, Ast und Zweig! Hier im Wald ist alles Quadrat und Wurzel. Schön und gut!',
  'frau-scheitel': 'Zehn Meter hoch, fünf Meter tief. Zwischen dem höchsten und dem tiefsten Punkt liegt ein lauter Platsch.',
  'frau-raute': 'Diese Scheibe hat vier Ecken und zwei Diagonalen. Die Diagonalen sind das Beste daran!',
  'herr-kathete': 'Finger weg von der Leiter! Sie steht im rechten Winkel zur Mauer. Also, die Mauer zum Boden. Du weißt schon.',
  'frau-wurzel': 'Schau nicht nur auf den Baum, schau darunter! Jede Zahl hat eine Wurzel. Na ja, fast jede.',
  'frau-kreisel': 'Moment, ich denke nach! Noch eine Runde. Und noch eine. Drei Komma eins vier … jetzt ist mir schwindelig.',
  'frau-strahl': 'Halt! Durch meine Lupe bist du dreimal so groß. Aber keine Sorge, deine Winkel sind gleich geblieben.',
});
