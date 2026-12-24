// GE-1: weitere kurze Geschichten in der Art von „Die geschenkte Kiste“ – ein naheliegender Denkfehler, eine Spur über
// mindestens drei Schauplätze und die Auflösung im Finale. Die Lehrkraft erzählt sie, sobald ihre Spezialmission
// abgeschlossen ist; gespeichert wird je Geschichte ein Bit (`WELT_GESCHICHTEN`), es gibt einmalig 50 XP. Für das
// Meisterabzeichen zählen sie nicht. Aufgaben nur aus den Familien der Stufe 1 der Lehrkraft (S-E6).
// Texte sind ENTWURF zur Abnahme durch den Game Director (PRUEFVORLAGE_GESCHICHTEN.md), nicht fachlich freigegeben.
import { getTeacher } from '../characters';
import type { TeacherId } from '../progress/welten';
import type { Spezialmission } from './spezial';
import { frag, knobel, rechne, type Geschichte } from './spezialBaukasten';

interface WeitereGeschichte extends Geschichte {
  readonly id: string;
  readonly lehrkraft: TeacherId;
}

const ZAHLENHEIM: readonly WeitereGeschichte[] = [
  {
    id: 'zh-huetchen',
    lehrkraft: 'herr-ziffer',
    titel: 'Der Hütchendieb',
    einleitung: 'Für den Sporttag stehen auf der 100-Meter-Bahn Hütchen, alle 10 Meter eins. Zehn Stück wurden bestellt, und jetzt fehlt eins! In der Sporthalle reden alle von einem Dieb. Zahlen lügen nicht. Gehst du der Sache nach?',
    schritte: [
      frag('npc-sporthalle-hausmeisterin', 'Frag Hausmeisterin Frau Matte nach den Hütchen.', '100 Meter, alle 10 Meter ein Hütchen: 100 geteilt durch 10 ist 10. Ich habe zehn Hütchen hingestellt, und am Ziel stand keins mehr! Bestimmt war es der Jugendtrainer, der braucht ständig welche.'),
      knobel('npc-vereinsheim-jugendtrainer', 'M05-INT-02', 'Sprich im Vereinsheim mit Jugendtrainer Herrn Flanke.', 'Ich, ein Hütchendieb? Meine Hütchen sind blau, die vom Sporttag sind rot! Rechne lieber noch einmal nach. Beim Teilen kann man sich leicht vertun.'),
      rechne('M05-INT-02 M05-INT-03', 'Rechne mit Herrn Ziffer nach.', 'Der Trainer ist unschuldig, und 100 geteilt durch 10 ist wirklich 10. Aber zehn was? Wir rechnen zwei Aufgaben, dann male ich die Bahn auf.'),
    ],
    finale: ['100 geteilt durch 10 ist 10: Das sind zehn Abschnitte! Hütchen braucht man aber am Anfang und am Ende jedes Abschnitts, also eins mehr: elf.', 'Es wurde nie eins gestohlen, es war von Anfang an eins zu wenig. Frau Matte hat sich beim Trainer entschuldigt. Und er leiht ihr ein blaues.'],
    abschluss: 'Der Hütchendieb: Zehn Abschnitte, elf Hütchen!',
    rueckblick: 'Auf der 100-Meter-Bahn schien ein Hütchen gestohlen. Für zehn Abschnitte zu 10 Metern braucht man aber elf Hütchen, es war von Anfang an eins zu wenig.',
  },
  {
    id: 'zh-torte',
    lehrkraft: 'frau-bruchmann',
    titel: 'Zwei Hälften und ein Rest',
    einleitung: 'In der Bäckerei stand gestern eine ganze Kirschtorte. Gestern wurde die Hälfte verkauft, heute wieder die Hälfte. Zwei Hälften sind ein Ganzes, also müsste sie weg sein. Aber im Kühlfach steht noch Torte! Wo kommt die her?',
    schritte: [
      frag('npc-baeckerei-geselle', 'Frag Gesellen Herrn Teig nach der Kirschtorte.', 'Gestern habe ich die Hälfte der Torte verkauft. Heute habe ich von dem, was noch da war, wieder die Hälfte verkauft. Eine Hälfte und noch eine Hälfte. Der Rest ist mir unheimlich!'),
      knobel('npc-laden', 'M06-FRAC-01', 'Frag Frau Groschen in ihrem Laden, was sie gekauft hat.', 'Gestern habe ich Torte für meine Kundschaft geholt und heute wieder. Das Stück heute war kleiner, ganz bestimmt! Schauen wir uns einmal an, wann zwei Brüche gleich groß sind.'),
      rechne('M06-FRAC-02', 'Rechne mit Frau Bruchmann die Anteile zusammen.', 'Heute war das Stück kleiner? Dann weiß ich, wo der Haken ist. Zwei Aufgaben zum Aufwärmen, dann teilen wir die Torte auf.'),
    ],
    finale: ['Gestern war es die Hälfte der ganzen Torte. Heute war es nur die Hälfte vom Rest, und die Hälfte von einem Halben ist ein Viertel.', 'Ein Halb plus ein Viertel sind drei Viertel. Ein Viertel ist also übrig, ganz ohne Spuk. Frag bei Brüchen immer: ein Bruchteil wovon? Und jetzt hol zwei Gabeln!'],
    abschluss: 'Zwei Hälften und ein Rest: Ein Viertel ist noch da!',
    rueckblick: 'Von einer Torte wurde erst die Hälfte verkauft und dann die Hälfte vom Rest. Das sind zusammen drei Viertel, ein Viertel blieb übrig.',
  },
];

const TERMSTADT: readonly WeitereGeschichte[] = [
  {
    id: 'ts-chor',
    lehrkraft: 'termstadt-frau-kehrwert',
    titel: 'Der doppelte Chor',
    einleitung: 'Zum Stadtfest singt der Chor ein Lied. Zu zehnt dauert es 4 Minuten, im Programm sind aber nur 2 Minuten frei. Die Kirchenführerin hat deshalb zehn weitere Sängerinnen und Sänger eingeladen. Ob das hilft?',
    schritte: [
      frag('npc-ts-kirche', 'Frag Kirchenführerin Frau Gewölbe nach der Probe.', 'Doppelt so viele Stimmen, halb so lange! Je mehr mitmachen, desto schneller ist man fertig, das weiß doch jeder. Nur bei der Probe hat es wieder 4 Minuten gedauert. Haben die getrödelt?'),
      knobel('npc-ts-gueterhalle', 'M07-IND-01', 'Frag Vorarbeiterin Frau Gabel, ob mehr Leute immer schneller sind.', 'Bei uns klappt das! Zwei Leute laden einen Waggon in 6 Stunden aus, vier Leute in 3 Stunden. Sie teilen sich ja die Kisten auf. Schau mit mir, wann eine Zuordnung indirekt proportional ist.'),
      rechne('M07-IND-01 M07-IND-02', 'Rechne mit Frau Kehrwert zur indirekten Proportionalität.', 'Kisten kann man aufteilen. Und ein Lied? Wir rechnen zwei Aufgaben, bei denen es wirklich passt. Dann spreche ich mit dem Chor.'),
    ],
    finale: ['Beim Ausladen bleibt das Produkt gleich: 2 mal 6 sind 12, und 4 mal 3 sind auch 12. Ein Lied wird aber nicht aufgeteilt, alle singen es gleichzeitig!', 'Mit zehn oder mit zwanzig Stimmen, es bleiben 4 Minuten. Jetzt singt der Chor nur die erste Hälfte. Dafür doppelt so laut!'],
    abschluss: 'Der doppelte Chor: Ein Lied bleibt 4 Minuten lang!',
    rueckblick: 'Ein doppelt so großer Chor sollte ein Lied in der halben Zeit singen. Indirekt proportional ist das nur, wenn sich eine Arbeit aufteilen lässt, wie beim Ausladen eines Waggons.',
  },
  {
    id: 'ts-rasen',
    lehrkraft: 'termstadt-frau-zirkel',
    titel: 'Der braune Fleck im Stadion',
    einleitung: 'Mitten auf dem Rasen im Stadion ist ein brauner Fleck. Dabei laufen dort jeden Abend zwei Rasensprenger! Die Stadionwartin verdächtigt einen Maulwurf. Ich verdächtige zwei Kreise.',
    schritte: [
      frag('npc-ts-stadion', 'Frag Stadionwartin Frau Anpfiff nach dem Fleck.', 'Jeder Sprenger spritzt 5 Meter weit, in alle Richtungen. Die beiden stehen 12 Meter auseinander. Zwei Sprenger, da muss doch alles nass werden! Nur genau in der Mitte wächst nichts mehr.'),
      knobel('npc-ts-strandbad', 'M07-ORT-01', 'Übe mit Bademeister Herrn Flosse Ortslinien.', 'Mein Rettungsring hängt an einer 10 Meter langen Leine. Alles, was ich damit gerade noch erreiche, liegt auf einer ganz bestimmten Linie. Auf welcher? Sehen wir uns zwei Beispiele an.'),
      rechne('M07-ORT-01 M07-ORT-02', 'Untersuche mit Frau Zirkel Ortslinien und Kreise.', 'Jeder Sprenger schafft also eine Kreisfläche mit dem Radius 5 Meter. Zwei Aufgaben noch, dann zeichne ich beide Kreise in den Stadionplan.'),
    ],
    finale: ['5 Meter plus 5 Meter sind 10 Meter. Die Sprenger stehen aber 12 Meter auseinander. Die Kreise berühren sich nicht einmal, dazwischen bleiben 2 Meter trocken!', 'Jetzt stehen sie 8 Meter auseinander. Die Kreise überschneiden sich, und die Mitte wird nass. Der Maulwurf war unschuldig. Er sucht jetzt einen Regenschirm.'],
    abschluss: 'Der braune Fleck im Stadion: Zwei Kreise mit Lücke!',
    rueckblick: 'Zwei Rasensprenger mit 5 Metern Reichweite standen 12 Meter auseinander. Zwischen den beiden Kreisen blieb ein trockener Streifen, bis die Sprenger näher zusammenrückten.',
  },
  {
    id: 'ts-schnitzeljagd',
    lehrkraft: 'termstadt-herr-pfeil',
    titel: 'Die Schnitzeljagd im Kreis',
    einleitung: 'Ein Hotelgast macht eine Schnitzeljagd und kommt nicht weiter. Drei Pfeile ist er abgelaufen, jeden davon richtig. Jetzt steht er wieder am Anfang und glaubt, jemand habe ihn hereingelegt!',
    schritte: [
      frag('npc-ts-hotel', 'Frag Empfangschefin Frau Kissen nach dem Zettel.', 'Darauf stehen drei Vektoren: (3 | 2), dann (−5 | 1), dann (2 | −3). „Folge allen Pfeilen, und du stehst beim Schatz.“ Er ist alles abgelaufen und stand danach wieder vor meinem Empfang!'),
      knobel('npc-ts-aussichtsturm', 'M07-PAR-01', 'Frag Turmwart Herrn Ausblick, ob der Gast richtig gelaufen ist.', 'Ich habe ihn von hier oben beobachtet. Er ist jeden Pfeil sauber abgelaufen! Verschieben wir zwei Punkte, dann siehst du, wie genau man so etwas nachrechnen kann.'),
      rechne('M07-VEK-01 M07-VEK-02', 'Rechne mit Herrn Pfeil mit Vektoren.', 'Dreimal richtig gelaufen und trotzdem wieder am Anfang? Das kann stimmen! Zwei Aufgaben, dann zählen wir die Koordinaten zusammen.'),
    ],
    finale: ['Die x-Koordinaten: 3 minus 5 plus 2 ist 0. Die y-Koordinaten: 2 plus 1 minus 3 ist auch 0. Die drei Pfeile führen genau zum Startpunkt zurück!', 'Der Schatz lag also die ganze Zeit am Start, unter der Fußmatte am Empfang: eine Dose Kekse. Frau Kissen steht seit drei Tagen darauf.'],
    abschluss: 'Die Schnitzeljagd im Kreis: Der Schatz lag am Start!',
    rueckblick: 'Drei Vektoren führten einen Hotelgast wieder zum Ausgangspunkt, weil sich ihre Koordinaten zu null addierten. Genau dort lag der Schatz.',
  },
  {
    id: 'ts-papagei',
    lehrkraft: 'termstadt-herr-unbekannt',
    titel: 'Der Papagei, der Gedanken liest',
    einleitung: 'In der Fischhalle sitzt ein Papagei, der Gedanken lesen kann! Man denkt sich eine Zahl, rechnet ein bisschen, und er kräht das Ergebnis. Immer richtig! Ich mag Geheimnisse, aber dieses will ich lüften.',
    schritte: [
      frag('npc-ts-fischhalle', 'Lass dir von Marktfrau Frau Flunder den Trick zeigen.', 'Denk dir eine Zahl. Verdopple sie, addiere 10, halbiere das Ergebnis und subtrahiere deine gedachte Zahl. Und jetzt kräht er: „Fünf!“ Unheimlich, oder? Es stimmt jedes Mal.'),
      knobel('npc-ts-bootshaus', 'M07-ALG-01', 'Frag Bootswart Herrn Riemen, welche Zahlen er versucht hat.', 'Ich habe es mit 3, mit 8 und mit 100 versucht. Jedes Mal fünf! Alle Zahlen schaffe ich aber nicht bis Feierabend. Fassen wir lieber zwei Terme zusammen, vielleicht hilft das.'),
      rechne('M07-ALG-01 M07-ALG-02', 'Rechne mit Herrn Unbekannt mit Variablen.', 'Nicht alle Zahlen probieren, sondern eine Variable nehmen! Zwei Aufgaben, dann nenne ich die gedachte Zahl x.'),
    ],
    finale: ['Verdoppeln und 10 addieren: 2x + 10. Halbieren: x + 5. Jetzt x subtrahieren, und übrig bleibt 5. Das x fällt weg, ganz gleich, welche Zahl es war!', 'Der Papagei kann nur ein einziges Wort, und das heißt „Fünf“. Bitte verrate ihn nicht. Er bekommt dafür jedes Mal eine Nuss.'],
    abschluss: 'Der Papagei, der Gedanken liest: Das x fällt weg!',
    rueckblick: 'Ein Papagei kannte bei einem Zahlentrick immer das Ergebnis. Mit einer Variablen zeigte sich, warum: Die gedachte Zahl fällt weg, es bleibt immer 5.',
  },
];

export const geschichten: readonly Spezialmission[] = [...ZAHLENHEIM, ...TERMSTADT].map((g) => {
  const name = getTeacher(g.lehrkraft)!.displayName;
  return {
    id: `geschichte-${g.id}`,
    geschichte: g.id,
    lehrkraft: g.lehrkraft,
    titel: g.titel,
    einleitung: g.einleitung,
    abschluss: g.abschluss,
    rueckblick: g.rueckblick,
    offered: true,
    schritte: g.schritte.map((s, i) => ({ id: `${g.id}-${i + 1}`, ...s(name) })),
    finale: g.finale.map((text) => ({ sprecher: name, text })),
  };
});
