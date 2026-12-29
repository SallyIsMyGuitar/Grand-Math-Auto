// GE-1: weitere kurze Geschichten in der Art von „Die geschenkte Kiste“ – ein naheliegender Denkfehler, eine Spur über
// mindestens drei Schauplätze und die Auflösung im Finale. Die Lehrkraft erzählt sie, sobald ihre Spezialmission
// abgeschlossen ist; gespeichert wird je Geschichte ein Bit (`WELT_GESCHICHTEN`), es gibt einmalig 50 XP. Für das
// Meisterabzeichen zählen sie nicht. Aufgaben nur aus den Familien der Stufe 1 der Lehrkraft (S-E6).
// Texte sind ENTWURF zur Abnahme durch den Game Director (docs/pruefung/PRUEFVORLAGE_GESCHICHTEN.md), nicht fachlich freigegeben.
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
    einleitung: 'Für den Sporttag stehen auf der 100-Meter-Bahn Hütchen, alle 10 Meter eins. Zehn Stück wurden bestellt, und jetzt reichen sie nicht! In der Sporthalle reden alle von einem Dieb. Zahlen lügen nicht. Gehst du der Sache nach?',
    schritte: [
      frag('npc-sporthalle-hausmeisterin', 'Frag Hausmeisterin Frau Matte nach den Hütchen.', '100 Meter, alle 10 Meter ein Hütchen: 100 geteilt durch 10 ist 10, also habe ich zehn bestellt. Beim Aufstellen haben sie nicht bis ans Ziel gereicht! Bestimmt war es der Jugendtrainer, der braucht ständig welche.'),
      knobel('npc-vereinsheim-jugendtrainer', 'M05-INT-02', 'Sprich im Vereinsheim mit Jugendtrainer Herrn Flanke.', 'Ich, ein Hütchendieb? Meine Hütchen sind blau, die vom Sporttag sind rot! Rechne lieber noch einmal nach. Beim Teilen kann man sich leicht vertun.'),
      rechne('M05-INT-03', 'Rechne mit Herrn Ziffer nach.', 'Der Trainer ist unschuldig, und 100 geteilt durch 10 ist wirklich 10. Aber zehn was? Eine Aufgabe zum Warmwerden, dann nehmen wir uns die Bahn vor. Zeichne sie dir ruhig auf!', ['zh-huetchen-bahn']),
    ],
    finale: ['100 geteilt durch 10 ist 10: Das sind zehn Abschnitte! Am Ende jedes Abschnitts steht ein Hütchen, und dazu kommt das am Start. Macht elf.', 'Es wurde nie eins gestohlen, es war von Anfang an eins zu wenig. Frau Matte hat sich beim Trainer entschuldigt. Und er leiht ihr ein blaues.'],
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
      rechne('M06-FRAC-02', 'Rechne mit Frau Bruchmann die Anteile zusammen.', 'Heute war das Stück kleiner? Dann weiß ich, wo der Haken ist. Eine Aufgabe zum Aufwärmen, dann teilst du die Torte auf.', ['zh-torte-rest']),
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
    einleitung: 'Zum Stadtfest baut der Chor sein Podest auf und singt dann ein Lied. Zu zehnt dauert das zusammen 16 Minuten, im Programm sind aber nur 8 Minuten frei. Die Kirchenführerin hat deshalb zehn weitere Sängerinnen und Sänger eingeladen. Ob das hilft?',
    schritte: [
      frag('npc-ts-kirche', 'Frag Kirchenführerin Frau Gewölbe nach der Probe.', '12 Minuten Aufbau, 4 Minuten Lied. Mit zwanzig statt zehn Leuten geht alles doppelt so schnell, also sind wir nach 8 Minuten fertig. Das weiß doch jeder! Nur bei der Probe hat es länger gedauert. Haben die getrödelt?'),
      knobel('npc-ts-gueterhalle', 'M07-IND-01', 'Frag Vorarbeiterin Frau Gabel, ob mehr Leute immer schneller sind.', 'Bei uns klappt das! Zwei Leute laden einen Waggon in 6 Stunden aus, vier Leute in 3 Stunden, wenn alle gleich schnell arbeiten. Sie teilen sich ja die Kisten auf. Schau mit mir, wann eine Zuordnung indirekt proportional ist.'),
      rechne('M07-IND-01 M07-IND-02', 'Berechne mit Frau Kehrwert, wie lange der Auftritt dauert.', 'Kisten kann man aufteilen. Ein Podest auch. Und ein Lied? Eine Aufgabe zum Üben, dann rechnest du den Auftritt durch, und ich spreche mit dem Chor.', ['ts-chor-auftritt']),
    ],
    finale: ['Den Aufbau teilen sich alle: Doppelt so viele Leute brauchen halb so lange, also 6 Minuten. Das Lied singen aber alle gleichzeitig, es bleibt bei 4 Minuten. Zusammen sind das 10 Minuten.', 'Das sind 2 Minuten zu viel. Jetzt singt der Chor nur die erste Hälfte. Dafür doppelt so laut!'],
    abschluss: 'Der doppelte Chor: Schneller aufgebaut, gleich lang gesungen!',
    rueckblick: 'Ein doppelt so großer Chor sollte seinen Auftritt in der halben Zeit schaffen. Aber nur der Aufbau ließ sich aufteilen, das Lied nicht: Aus 16 Minuten wurden 10 Minuten und nicht 8.',
  },
  {
    id: 'ts-rasen',
    lehrkraft: 'termstadt-frau-zirkel',
    titel: 'Der braune Fleck im Stadion',
    einleitung: 'Mitten auf dem Rasen im Stadion ist ein brauner Fleck. Dabei laufen dort jeden Abend zwei Rasensprenger, und den Rest gießt die große Anlage am Rand! Die Stadionwartin verdächtigt einen Maulwurf. Ich verdächtige zwei Kreise.',
    schritte: [
      frag('npc-ts-stadion', 'Frag Stadionwartin Frau Anpfiff nach dem Fleck.', 'Jeder Sprenger spritzt 5 Meter weit, in alle Richtungen. Die beiden stehen 12 Meter auseinander. Zwei Sprenger, da muss doch alles nass werden! Nur genau in der Mitte wächst nichts mehr.'),
      knobel('npc-ts-strandbad', 'M07-ORT-01', 'Übe mit Bademeister Herrn Flosse Ortslinien.', 'Mein Rettungsring hängt an einer 10 Meter langen Leine. Alles, was ich damit gerade noch erreiche, liegt auf einer ganz bestimmten Linie. Auf welcher? Sehen wir uns zwei Beispiele an.'),
      rechne('M07-ORT-01 M07-ORT-02', 'Finde mit Frau Zirkel die trockene Stelle.', 'Jeder Sprenger schafft also eine Kreisfläche mit dem Radius 5 Meter. Eine Aufgabe zum Üben, dann zeichne ich beide Kreise in den Stadionplan, und du rechnest.', ['ts-rasen-luecke']),
    ],
    finale: ['5 Meter plus 5 Meter sind 10 Meter. Die Sprenger stehen aber 12 Meter auseinander. Die Kreise berühren sich nicht einmal, auf der Strecke dazwischen bleiben 2 Meter trocken!', 'Jetzt stehen sie 8 Meter auseinander. Die Kreise überschneiden sich, und die Mitte wird nass. Der Maulwurf war unschuldig. Er sucht jetzt einen Regenschirm.'],
    abschluss: 'Der braune Fleck im Stadion: Zwei Kreise mit Lücke!',
    rueckblick: 'Zwei Rasensprenger mit 5 Metern Reichweite standen 12 Meter auseinander. Auf der Strecke zwischen ihnen blieben 2 Meter trocken, bis die Sprenger näher zusammenrückten.',
  },
  {
    id: 'ts-schnitzeljagd',
    lehrkraft: 'termstadt-herr-pfeil',
    titel: 'Die Schnitzeljagd ohne Schatz',
    einleitung: 'Ein Hotelgast macht eine Schnitzeljagd. Drei Pfeile soll er ablaufen, dann steht er beim Schatz. Er hat an der letzten Stelle stundenlang gesucht und nur nasse Füße bekommen. Jetzt glaubt er, jemand habe ihn hereingelegt!',
    schritte: [
      frag('npc-ts-hotel', 'Frag Empfangschefin Frau Kissen nach dem Zettel.', 'Los geht es hier bei mir, im Punkt (1 | 2). Dann kommen drei Vektoren mit den Koordinaten 3 und 2, −5 und 1, 2 und −3. „Folge allen Pfeilen, und du stehst beim Schatz.“ Die Minuszeichen hat er für Suppenflecken gehalten!'),
      knobel('npc-ts-aussichtsturm', 'M07-PAR-01', 'Frag Turmwart Herrn Ausblick, ob der Gast richtig gelaufen ist.', 'Ich habe ihn von hier oben beobachtet. Er ist immer nur nach rechts und nach oben gelaufen, bis zum Punkt (11 | 8). Das ist der Ententeich! Übe mit mir das Verschieben, dann machst du es besser.'),
      rechne('M07-VEK-01 M07-VEK-02', 'Finde mit Herrn Pfeil die Stelle, an der der Schatz liegt.', 'Suppenflecken! Ein Minuszeichen ändert die Richtung, und im Ententeich liegt höchstens eine Ente. Eine Aufgabe zum Üben, dann verschiebst du den Punkt dreimal nacheinander.', ['ts-schatz-pfeile']),
    ],
    finale: ['Von (1 | 2) geht es nach (4 | 4), dann nach (−1 | 5) und zuletzt wieder nach (1 | 2). Die drei Pfeile führen genau zum Startpunkt zurück!', 'Der Schatz lag also die ganze Zeit am Start, unter der Fußmatte am Empfang: eine Dose Kekse. Frau Kissen steht seit drei Tagen darauf.'],
    abschluss: 'Die Schnitzeljagd ohne Schatz: Der Schatz lag am Start!',
    rueckblick: 'Ein Hotelgast hatte in drei Vektoren die Minuszeichen übersehen und suchte an der falschen Stelle. Richtig gerechnet führten sie zum Startpunkt zurück, und dort lag der Schatz.',
  },
  {
    id: 'ts-papagei',
    lehrkraft: 'termstadt-herr-unbekannt',
    titel: 'Der Papagei, der Gedanken liest',
    einleitung: 'In der Fischhalle sitzt ein Papagei, der Gedanken lesen kann! Man denkt sich eine Zahl, rechnet ein bisschen, und er kräht das Ergebnis. Immer richtig! Ich mag Geheimnisse, aber dieses will ich lüften.',
    schritte: [
      frag('npc-ts-fischhalle', 'Lass dir von Marktfrau Frau Flunder den Trick zeigen.', 'Denk dir eine Zahl. Verdopple sie, addiere 10, halbiere das Ergebnis und subtrahiere deine gedachte Zahl. Und jetzt kräht er dein Ergebnis! Unheimlich, oder? Es stimmt jedes Mal.'),
      knobel('npc-ts-bootshaus', 'M07-ALG-01', 'Frag Bootswart Herrn Riemen, welche Zahlen er versucht hat.', 'Ich habe es mit 3, mit 8 und mit 100 versucht. Jedes Mal hatte er recht! Mitgeschrieben habe ich leider nichts. Alle Zahlen schaffe ich aber nicht bis Feierabend. Fassen wir lieber zwei Terme zusammen, vielleicht hilft das.'),
      rechne('M07-ALG-01 M07-ALG-02', 'Lüfte mit Herrn Unbekannt das Geheimnis des Papageis.', 'Nicht alle Zahlen probieren, sondern eine Variable nehmen! Eine Aufgabe zum Üben, dann nennen wir die gedachte Zahl x und rechnen den Trick nach.', ['ts-papagei-trick']),
    ],
    finale: ['Verdoppeln und 10 addieren: 2x + 10. Halbieren: x + 5. Jetzt x subtrahieren, und übrig bleibt 5. Das x fällt weg, ganz gleich, welche Zahl es war!', 'Der Papagei kann nur ein einziges Wort, und das heißt „Fünf“. Bitte verrate ihn nicht. Er bekommt dafür jedes Mal eine Nuss.'],
    abschluss: 'Der Papagei, der Gedanken liest: Das x fällt weg!',
    rueckblick: 'Ein Papagei kannte bei einem Zahlentrick immer das Ergebnis. Mit einer Variablen zeigte sich, warum: Die gedachte Zahl fällt weg, es bleibt immer 5.',
  },
];

const ACHSENBURG: readonly WeitereGeschichte[] = [
  {
    id: 'ab-teddy',
    lehrkraft: 'achsenburg-herr-komma',
    titel: 'Wer bekommt den Teddy?',
    einleitung: 'Beim Dosenwerfen gibt es Streit. Der Riesenteddy geht an das Kind, das am besten trifft. Ida hat 12 Treffer, Ben hat 9. Klarer Fall, sagt der Budenbesitzer. Mir fehlt da noch eine Zahl. Dir auch?',
    schritte: [
      frag('npc-ab-schiessbude', 'Frag Budenbesitzer Herrn Scheppert nach den Würfen.', 'Ida hat 12-mal getroffen, Ben nur 9-mal. Zwölf ist mehr als neun, also bekommt Ida den Teddy! Gut, sie hat 20-mal geworfen und Ben 12-mal. Aber was spielt das für eine Rolle?'),
      knobel('npc-ab-zuckerwatte', 'M08-HFK-01', 'Sprich mit Frau Fluff an der Zuckerwatte.', 'Ben hat mir gerade sein Leid geklagt. Wer öfter wirft, trifft auch öfter, das ist doch keine Kunst! Wie vergleicht man das gerecht? Rechnest du mit mir?'),
      rechne('M08-HFK-01', 'Bestimme mit Herrn Komma Anteile.', 'Treffer allein sagen wenig. Treffer von wie vielen Würfen? Das ist die Frage! Eine Aufgabe zum Aufwärmen, dann vergleichen wir Ida und Ben.', ['ab-teddy']),
    ],
    finale: ['Ida: 12 von 20, das sind 60 Prozent. Ben: 9 von 12, das sind 75 Prozent. Bens relative Häufigkeit ist größer, also hat er besser getroffen!', 'Ben hat den Teddy, und Ida hat Zuckerwatte. Herr Scheppert schreibt jetzt immer dazu, wie oft geworfen wurde. In sehr kleiner Schrift.'],
    abschluss: 'Wer bekommt den Teddy? Ben, mit 75 Prozent!',
    rueckblick: 'Ida traf 12-mal bei 20 Würfen, Ben 9-mal bei 12 Würfen. Erst die relative Häufigkeit zeigte, wer besser war: 60 Prozent gegen 75 Prozent.',
  },
  {
    id: 'ab-gaeste',
    lehrkraft: 'achsenburg-frau-zufall',
    titel: 'Sechs Gäste zu viel',
    einleitung: 'Im Parkcafé spukt es, sagt der Kellner. 40 Gäste waren da, aber auf seinem Block kommt er auf 46. Sechs Gäste zu viel! Gespenster bestellen keine Suppe. Sehen wir nach?',
    schritte: [
      frag('npc-ab-parkcafe', 'Frag Kellner Herrn Tablett nach seinem Block.', '25 Gäste hatten Suppe und 21 hatten Nachspeise, das sind 46. Es waren aber nur 40 da! Gut, 10 hatten beides. Aber das hat doch damit nichts zu tun, oder?'),
      knobel('npc-ab-buehne', 'M08-DAT-01', 'Ordne mit Regisseurin Frau Vorhang Beobachtungen.', 'Bei mir singen manche, manche tanzen, und manche machen beides. Wer die Listen einfach addiert, bestellt zu viele Kostüme! Schau genau hin, was zusammengehört.'),
      rechne('M08-DAT-01', 'Werte mit Frau Zufall Beobachtungen aus.', 'Suppe oder keine, Nachspeise oder keine: Das sind vier Felder! Eine Aufgabe zum Aufwärmen, dann füllen wir die Tafel für Herrn Tablett.', ['ab-gaeste']),
    ],
    finale: ['10 Gäste hatten beides und wurden doppelt gezählt. Nur Suppe hatten 25 minus 10, also 15. Nur Nachspeise hatten 21 minus 10, also 11.', '15 plus 11 plus 10 sind 36 Gäste. Die übrigen 4 hatten weder Suppe noch Nachspeise. Kein Spuk, nur Kaffee! Herr Tablett ist fast ein bisschen enttäuscht.'],
    abschluss: 'Sechs Gäste zu viel: Kein Spuk, nur doppelt gezählt!',
    rueckblick: 'Von 40 Gästen hatten 25 Suppe und 21 Nachspeise, zusammen 46. Die Vierfeldertafel zeigte: 10 hatten beides und wurden doppelt gezählt, 4 hatten nichts davon.',
  },
  {
    id: 'ab-kasse',
    lehrkraft: 'achsenburg-herr-binom',
    titel: 'Schneller als die Kasse',
    einleitung: 'In der Bäckerei ist die Kasse kaputt, und die Schlange reicht bis zur Apotheke! Der Bäcker muss wissen, wie viel 19 mal 21 ist. Das geht im Kopf, im Kopf! Hilfst du mir, es ihm zu zeigen?',
    schritte: [
      frag('npc-ab-baeckerei', 'Frag Bäcker Herrn Laib nach seinen Brezen.', '19 Bleche, und auf jedem liegen 21 Brezen. Ich nehme einfach 20 mal 20, das sind 400. Eins weniger, eins mehr, das gleicht sich aus! Oder etwa nicht?'),
      knobel('npc-ab-apotheke', 'M08-BIN-01', 'Übe mit Apothekerin Frau Milli das Rechnen mit Klammern.', 'Bei mir muss jede Tablette stimmen, ungefähr gibt es hier nicht! Beim Ausmultiplizieren darf man keinen Summanden vergessen. Üben wir das, bevor die Schlange noch länger wird?'),
      rechne('M08-BIN-02', 'Rechne mit Herrn Binom mit den binomischen Formeln.', '19 ist 20 minus 1, und 21 ist 20 plus 1. Siehst du es, siehst du es? Eine Aufgabe zum Aufwärmen, dann sind wir schneller als jede Kasse.', ['ab-brezen']),
    ],
    finale: ['(20 − 1) mal (20 + 1) ist 20 zum Quadrat minus 1 zum Quadrat, also 400 minus 1. Das sind 399 Brezen und nicht 400!', 'Eins weniger, eins mehr gleicht sich also nicht ganz aus. Die Kasse geht wieder, aber Herr Laib fragt jetzt lieber mich. Bezahlt werde ich in Brezen, in Brezen!'],
    abschluss: 'Schneller als die Kasse: 19 mal 21 sind 399!',
    rueckblick: 'Der Bäcker rechnete für 19 mal 21 einfach 20 mal 20. Mit der dritten binomischen Formel sind es 400 minus 1, also 399 Brezen.',
  },
  {
    id: 'ab-kerzen',
    lehrkraft: 'achsenburg-herr-unbekannt',
    titel: 'Kerzen für den Kellermeister',
    einleitung: 'Der Kellermeister hat heute Geburtstag, und auf die Torte sollen Kerzen. Aber wie viele? Sein Alter verrät er nur als Rätsel. Endlich jemand nach meinem Geschmack!',
    schritte: [
      frag('npc-ab-weinkeller', 'Lass dir von Kellermeister Herrn Fass das Rätsel sagen.', 'In 12 Jahren bin ich genau doppelt so alt, wie ich vor 18 Jahren war. Mehr verrate ich nicht! Frau Kerz aus der Kirche hat 36 geraten. Sehr nett von ihr.'),
      knobel('npc-ab-kirche', 'M08-ALG-01', 'Frag Mesnerin Frau Kerz, wie sie auf 36 kommt.', 'Zweimal 18 sind 36, so habe ich es gerechnet. Die 12 blieb übrig, die habe ich weggelassen. War das falsch? Zeig mir lieber, wie man mit Klammern und Variablen umgeht.'),
      rechne('M08-GLE-01', 'Löse mit Herrn Unbekannt Gleichungen.', 'Eine Zahl weglassen, das geht natürlich nicht! Nennen wir sein Alter x. Eine Gleichung zum Üben, dann lösen wir das Rätsel und zünden die Kerzen an.', ['ab-kerzen']),
    ],
    finale: ['In 12 Jahren ist er x + 12. Vor 18 Jahren war er x − 18, das Doppelte davon ist 2x − 36. Aus x + 12 = 2x − 36 folgt x = 48.', 'Probe: In 12 Jahren ist er 60, vor 18 Jahren war er 30. Stimmt! 48 Kerzen brennen auf der Torte. So hell war es im Weinkeller noch nie.'],
    abschluss: 'Kerzen für den Kellermeister: Es sind 48!',
    rueckblick: 'Der Kellermeister nannte sein Alter nur als Rätsel. Mit der Gleichung x + 12 = 2(x − 18) kam heraus, dass er 48 Jahre alt wird.',
  },
];

const WURZELBURG: readonly WeitereGeschichte[] = [
  {
    id: 'wb-spuk',
    lehrkraft: 'wurzelburg-herr-kathete',
    titel: 'Spuk in der Geisterbahn',
    einleitung: 'In der Geisterbahn klemmt die neue Tür in der Ecke. „Es spukt!“, ruft das Gespenst. Ich glaube nicht an Gespenster. Ich glaube an rechte Winkel. Schaust du dir die Sache an?',
    schritte: [
      frag('npc-wb-geisterbahn', 'Frag Gespenst Frau Schauder nach der Tür.', 'Huhuuu! Die beiden neuen Wände sind 6 und 8 Meter lang und sollten im rechten Winkel stehen. Von einem Ende zum anderen sind es 11 Meter. Und seitdem klemmt die Tür. Das war mein Fluch! Oder?'),
      knobel('npc-wb-holzlager', 'M09-PYT-01', 'Frag Sägemeister Herrn Span nach den Brettern.', 'Die Bretter sind von mir, und die sind gerade! Ein rechter Winkel ist keine Gefühlssache, den kann man nachrechnen. Weißt du noch, welche Seite die Hypotenuse ist?'),
      rechne('M09-PYT-01 M09-PYT-02', 'Rechne mit Herrn Kathete mit dem Satz des Pythagoras.', 'Zwei Wände und der Abstand ihrer Enden, das ist ein Dreieck! Eine Übung noch, dann rechnest du aus, wie weit die Enden auseinander sein müssten. So vertreiben wir den Spuk.', ['wb-spuk-waende']),
    ],
    finale: ['6 zum Quadrat plus 8 zum Quadrat sind 36 plus 64, also 100. Bei einem rechten Winkel wären die Enden genau 10 Meter voneinander entfernt. Es sind aber 11!', 'Der Winkel ist also zu groß. Wir haben eine Wand gedreht, bis es 10 Meter waren, und die Tür geht auf. Frau Schauder ist enttäuscht. Sie übt jetzt wieder an ihrem Huhuuu.'],
    abschluss: 'Spuk in der Geisterbahn: Es war nur ein schiefer Winkel!',
    rueckblick: 'Zwei Wände mit 6 und 8 Metern sollten im rechten Winkel stehen, ihre Enden waren aber 11 statt 10 Meter voneinander entfernt. Mit dem Satz des Pythagoras war der Spuk vorbei.',
  },
  {
    id: 'wb-pizza',
    lehrkraft: 'wurzelburg-frau-kreisel',
    titel: 'Zwei kleine für eine große',
    einleitung: 'Am Strandkiosk sind die großen Pizzen aus. Dafür gibt es zwei kleine zum gleichen Preis. „Genau gleich viel!“, sagt der Besitzer. Mir dreht sich schon wieder alles. Stimmt das denn?',
    schritte: [
      frag('npc-wb-strandkiosk', 'Frag Kioskbesitzer Herrn Pommes nach den Pizzen.', 'Die große Pizza hat 40 Zentimeter Durchmesser, die kleine 20. Zweimal 20 sind 40, also ist alles gerecht! Trotzdem knurrt allen der Magen. Das liegt bestimmt an der Seeluft.'),
      knobel('npc-wb-baeckerei', 'M09-KRE-01', 'Rechne mit Bäckerin Frau Kruste am Kreis.', 'Bei runden Kuchen habe ich mich auch schon oft verschätzt. Ein Kreis wird ja nicht nur breiter, sondern auch länger! Üben wir einmal am Kreis, dann rechnest du die Flächeninhalte der beiden Pizzen aus.', ['wb-pizza-flaechen']),
      rechne('M09-KRE-01 M09-KRE-02', 'Berechne mit Frau Kreisel Kreise und Kreisteile.', 'Doppelter Durchmesser, also doppelt so viel Pizza? Da wird mir schwindelig. Eine Runde noch, dann vergleichst du die Flächeninhalte!', ['wb-pizza-anzahl']),
    ],
    finale: ['Die große Pizza hat den Radius 20 Zentimeter: 20 zum Quadrat mal Pi sind 400 Pi. Die kleine hat den Radius 10: 10 zum Quadrat mal Pi sind nur 100 Pi. Alles in Quadratzentimetern.', '400 durch 100 ist 4. Eine große Pizza ist also so viel wie vier kleine und nicht wie zwei! Herr Pommes legt jetzt zwei drauf. Und ich drehe noch eine Runde, diesmal mit Pizza.'],
    abschluss: 'Zwei kleine für eine große: Vier wären gerecht!',
    rueckblick: 'Zwei Pizzen mit 20 Zentimetern Durchmesser sollten eine mit 40 Zentimetern ersetzen. Beim doppelten Durchmesser ist der Flächeninhalt aber viermal so groß.',
  },
  {
    id: 'wb-orakel',
    lehrkraft: 'wurzelburg-frau-zufall',
    titel: 'Das Orakel vom Jahrmarkt',
    einleitung: 'An der Losbude hat ein Besucher fünf Münzwürfe hintereinander richtig vorhergesagt! Jetzt nennen ihn alle das Orakel und wollen ihre Zukunft wissen. Zufall? Ich frage lieber, wie viele es versucht haben.',
    schritte: [
      frag('npc-wb-losbude', 'Frag Losverkäufer Herrn Glückspilz nach dem Orakel.', 'Fünfmal richtig, vor meinen Augen! Das muss ein Hellseher sein. Versucht haben es heute 64 Leute, aber die anderen 63 lagen alle irgendwann daneben. Die zählen doch nicht!'),
      knobel('npc-wb-mandeln', 'M09-WKT-01', 'Zähle mit Verkäufer Herrn Krokant Ergebnisse.', 'Mir hat das Orakel gesagt, dass ich heute Mandeln verkaufe. Unglaublich! Aber wie viele Ergebnisse gibt es eigentlich, wenn man fünfmal hintereinander wirft? Übe einmal, dann zähl sie mit mir.', ['wb-orakel-ergebnisse']),
      rechne('', 'Bestimme mit Frau Zufall Wahrscheinlichkeiten.', 'Kopf oder Zahl, bei jedem Wurf zwei Möglichkeiten. Wie wahrscheinlich ist es, alles richtig zu raten? Und ist das bei 64 Leuten wirklich ein Wunder? Rechne beides aus, dann rechnen wir mit dem Orakel ab.', ['wb-orakel-chance', 'wb-orakel-erwartung']),
    ],
    finale: ['Bei fünf Würfen gibt es 2 hoch 5, also 32 gleich wahrscheinliche Ergebnisse. Wer nur rät, hat mit der Wahrscheinlichkeit ein Zweiunddreißigstel alles richtig.', 'Bei 64 Leuten sind im Durchschnitt zwei Leute dabei, denen das gelingt. Ganz ohne Hellsehen! Eigentlich fehlt uns also noch ein Orakel. Beim nächsten Wurf lag das Orakel übrigens daneben. Das hatte es nicht vorhergesehen.'],
    abschluss: 'Das Orakel vom Jahrmarkt: Alles nur geraten!',
    rueckblick: 'Ein Besucher sagte fünf Münzwürfe richtig voraus und galt als Hellseher. Bei 32 möglichen Ergebnissen und 64 Leuten ist aber zu erwarten, dass es etwa zweimal gelingt.',
  },
  {
    id: 'wb-nebel',
    lehrkraft: 'wurzelburg-herr-unbekannt',
    titel: 'Zehn Köpfe, 28 Beine',
    einleitung: 'Auf Hof Knollinger leben Hühner und Kaninchen im selben Gehege. Der Knecht hat im Nebel nur Köpfe und Beine gezählt. Jetzt weiß niemand, wie viel Futter man braucht. Zwei Unbekannte auf einmal, herrlich!',
    schritte: [
      frag('npc-wb-bauernhof', 'Frag Bäuerin Frau Knollinger nach dem Futter.', '10 Köpfe und 28 Beine hat er gezählt. Ich habe Futter für 5 Hühner und 5 Kaninchen gekauft, halbe-halbe eben. Aber die Körner reichen nicht, und Möhren bleiben übrig!'),
      knobel('npc-wb-hofscheune', 'M09-LGS-01', 'Frag Knecht Herrn Garbe, ob er richtig gezählt hat.', 'Der Nebel war so dicht, da sah jedes Tier gleich aus. Aber gezählt habe ich richtig, zweimal! Zwei Zahlen, zwei Unbekannte. Dafür gibt es doch Gleichungssysteme, oder?'),
      rechne('M09-LGS-01 M09-LGS-02', 'Löse mit Herrn Unbekannt Gleichungssysteme.', 'Eine Gleichung für die Köpfe, eine für die Beine. Mehr brauchen wir nicht! Eine Übung noch, dann findest du heraus, wie viele Hühner und Kaninchen es sind.', ['wb-nebel-tiere']),
    ],
    finale: ['x Hühner und y Kaninchen: x + y = 10 und 2 · x + 4 · y = 28. Setze ich x = 10 − y ein, bleibt 20 + 2 · y = 28. Also ist y = 4 und x = 6.', '6 Hühner und 4 Kaninchen! Probe: 12 Beine plus 16 Beine sind 28. Bei halbe-halbe wären es 30 gewesen. Der Knecht bekommt trotzdem eine Nebellampe.'],
    abschluss: 'Zehn Köpfe, 28 Beine: 6 Hühner und 4 Kaninchen!',
    rueckblick: 'Im Nebel waren nur 10 Köpfe und 28 Beine zu erkennen. Ein Gleichungssystem ergab 6 Hühner und 4 Kaninchen.',
  },
];

export const geschichten: readonly Spezialmission[] = [...ZAHLENHEIM, ...TERMSTADT, ...ACHSENBURG, ...WURZELBURG].map((g) => {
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
