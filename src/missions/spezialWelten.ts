// Spezialmissionen in Achsenburg und Wurzelburg (W3-7, W4-7) sowie Termstadt (W2-8, Texte in `spezialTermstadt.ts`): je Lehrkraft eine kurze, abgeschlossene Geschichte über mindestens
// drei Schauplätze (wie SG-1). Aufgaben nur aus den Familien der Stufe 1 der jeweiligen Lehrkraft (S-E6).
// Vorläufig angeboten (W34-E1, W2-E10); Texte und Mathematik sind ENTWURF und fachlich zu prüfen.
// Zahlen in den Dialogen gehören zur Geschichte und sind in sich stimmig; die Aufgaben erzeugen die Generatoren.
import type { TeacherId } from '../progress/model';
import type { Spezialmission } from './spezial';
import { frag, knobel, rechne, type Geschichte } from './spezialBaukasten';
import { GESCHICHTEN_TERMSTADT } from './spezialTermstadt';
import { WELTEN34_ANGEBOTEN } from './welten34Recipes';

/** „achsenburg-frau-mass“ → „Frau Maß“. */
const lehrkraftName = (id: string): string => {
  const [anrede, name] = id.split('-').slice(1) as [string, string];
  const gross = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
  return `${gross(anrede)} ${name === 'mass' ? 'Maß' : gross(name)}`;
};

const GESCHICHTEN: Readonly<Record<string, Geschichte>> = {
  'achsenburg-herr-ziffer': {
    titel: 'Die geschrumpfte Hochzahl',
    einleitung: 'Für den Achsentag habe ich 10 hoch 4 Programmhefte bestellt. Geliefert wurde ein einziges dünnes Päckchen! Wo sind die anderen Hefte geblieben?',
    schritte: [
      frag('npc-ab-druckerei', 'Frag in der Druckerei nach der Bestellung.', 'Ich habe alles gedruckt! Auf dem Zettel stand eine 10 und daneben eine 4. Zehn mal vier, macht 40 Hefte. Stimmt etwas nicht?'),
      knobel('npc-ab-messe-3', 'M08-POT-01', 'Übe mit Statistiker Herrn Balkendia das Rechnen mit Potenzen.', 'Die kleine Zahl oben sagt, wie oft die Basis als Faktor vorkommt. Mal sehen, ob du Potenzen sicher multiplizierst.'),
      rechne('M08-POT-01 M07-POT-02', 'Prüfe mit Herrn Ziffer die neue Bestellung.', 'Zehn mal vier statt zehn hoch vier! Erst eine Aufgabe zum Aufwärmen, dann rechnen wir aus, wie viele Hefte noch fehlen.', ['ab-hefte']),
    ],
    finale: ['10 hoch 4 heißt 10 mal 10 mal 10 mal 10. Das sind 10 000 Hefte, nicht 40!', '10 000 minus 40: Es fehlen also noch 9960 Hefte. Die Druckerei wird heute Überstunden machen. Und ich schreibe Hochzahlen ab jetzt größer.'],
    abschluss: 'Die geschrumpfte Hochzahl: Aus 40 Heften werden doch noch 10 000!',
    rueckblick: 'Herr Ziffer bestellte 10 hoch 4 Programmhefte und bekam 40. Die Druckerei hatte die Hochzahl als normalen Faktor gelesen.',
  },
  'achsenburg-frau-bruchmann': {
    titel: 'Ein Tisch für Null',
    einleitung: 'In meinem Buch steht eine Reservierung: „Torte aufteilen, Tisch für Null“. Durch null kann ich aber nicht teilen! Wer bestellt denn so etwas?',
    schritte: [
      frag('npc-ab-hotel', 'Frag Portier Herrn Schlüssel, wer angerufen hat.', 'Der Anruf kam über unser Telefon, aus dem Rathaus. Die Dame sagte nur: „Null, wie immer.“ Mehr weiß ich nicht.'),
      knobel('npc-ab-rathaus', 'M08-BRG-01', 'Sprich mit Bürgermeisterin Frau Null im Rathaus.', 'Ein Tisch für Null? Das bin ich, so heiße ich! Wie viele wir sind? Die Torte hat 16 Stücke, und am Tisch bekommt jede Person genau zwei. Mehr weiß ich nicht. Aber zeig mir doch kurz, wann ein Nenner verboten ist.'),
      rechne('M08-BRG-01 M07-ALG-04', 'Teile mit Frau Bruchmann die Torte ein.', 'Frau Null! Das ist ein Name und keine Anzahl! Dann können wir ja doch noch teilen. Eine Aufgabe zum Aufwärmen, dann finden wir heraus, wie viele Teller wir brauchen.', ['ab-torte']),
    ],
    finale: ['16 geteilt durch x ist 2, also sind es acht Personen. Zwei von 16 Stücken sind ein Achtel der Torte. Der Nenner ist 8 und alles ist erlaubt.', 'Merk dir: Im Nenner darf nie null stehen. Am Tisch darf Frau Null aber gerne sitzen.'],
    abschluss: 'Ein Tisch für Null: Die Torte ist gerettet und gerecht geteilt!',
    rueckblick: 'Eine Reservierung für Null brachte Frau Bruchmann zur Verzweiflung. Gemeint war Bürgermeisterin Frau Null. Aus 16 Tortenstücken, zwei für jede Person, ergab sich: Sie kommen zu acht.',
  },
  'achsenburg-herr-komma': {
    titel: 'Neun von zehn',
    einleitung: 'Am Kaufhaus hängt ein Plakat: „90 Prozent sind zufrieden, viel mehr als auf der Messe!“ Das klingt eindrucksvoll. Aber wie viele Leute wurden überhaupt gefragt?',
    schritte: [
      frag('npc-ab-kaufhaus', 'Frag Verkäuferin Frau Etikett nach der Umfrage.', 'Wir haben zehn Leute gefragt, neun waren zufrieden. Der zehnte war mein Bruder. Reicht das etwa nicht?'),
      knobel('npc-ab-messe-3', 'M08-HFK-01', 'Vergleiche mit Statistiker Herrn Balkendia die Umfragen.', 'Bei uns waren es 160 von 200. Für den Vergleich brauchen wir die relative Häufigkeit. Erst eine Übung, dann unsere Umfrage. Rechnest du mit?', ['ab-messe']),
      rechne('M08-HFK-01', 'Rechne mit Herrn Komma die Anteile nach.', 'Nur zehn Leute, und einer davon war der Bruder! Was wird aus dem Plakat, wenn bloß eine einzige Person anders antwortet? Nach einer Übung rechnen wir es aus.', ['ab-umfrage']),
    ],
    finale: ['9 von 10 sind 90 Prozent, 160 von 200 sind 80 Prozent. Gerechnet ist beides richtig.', 'Aber bei nur zehn Befragten ändert eine einzige Antwort das Ergebnis um 10 Prozentpunkte. Schon wären beide gleichauf! Erst viele Antworten machen das Ergebnis verlässlich.'],
    abschluss: 'Neun von zehn: Das Plakat bekommt eine Fußnote!',
    rueckblick: 'Das Kaufhaus warb mit 90 Prozent Zufriedenheit. Gefragt wurden nur zehn Personen, auf der Messe dagegen 200. Eine einzige andere Antwort hätte den Vorsprung von 10 Prozentpunkten ausgelöscht.',
  },
  'achsenburg-frau-mass': {
    titel: 'Das schiefe Grundstück',
    einleitung: 'Die Stadt will mit der Gärtnerei Grundstücke tauschen: ein schiefes Parallelogramm gegen ein Rechteck. Jetzt streiten alle, welches größer ist. Hilfst du mir beim Messen?',
    schritte: [
      frag('npc-ab-gaertnerei', 'Frag Gärtner Herrn Setzling nach seinem Rechteck.', 'Mein Feld ist 60 Meter lang und 40 Meter breit. Das schiefe sieht viel kleiner aus. Ich lasse mich doch nicht hereinlegen!'),
      knobel('npc-ab-fliesenhandel', 'M06-GEO-02', 'Lass dir von Herrn Fuge Parallelogramme zeigen.', 'Schneide links ein Dreieck ab und setze es rechts wieder an, schon ist es ein Rechteck. Probier es an zwei Fliesen aus.'),
      rechne('M06-GEO-02 M06-GEO-03 M06-GEO-04', 'Berechne mit Frau Maß Flächeninhalte.', 'Ich habe das Parallelogramm vermessen: Grundseite, schräge Seite und Höhe. Eine Fläche zum Aufwärmen, dann ist das schiefe Grundstück dran.', ['ab-grundstueck']),
    ],
    finale: ['Rechteck: 60 mal 40, also 2400 Quadratmeter. Parallelogramm: Grundseite mal Höhe, wieder 60 mal 40. Genau gleich groß!', 'Schief sieht nur kleiner aus. Entscheidend ist die Höhe und nicht die schräge Seite.'],
    abschluss: 'Das schiefe Grundstück: Der Tausch ist fair!',
    rueckblick: 'Ein Rechteck sollte gegen ein Parallelogramm getauscht werden. Beide hatten die gleiche Grundseite und Höhe und damit denselben Flächeninhalt.',
  },
  'achsenburg-herr-winkel': {
    titel: 'Der Giebel, der nicht passt',
    einleitung: 'Der Burggiebel braucht ein neues Dreieck aus Holz. Ich habe dem Baumarkt alle drei Winkel genannt, und trotzdem passt das Teil nicht! Wie kann das sein?',
    schritte: [
      frag('npc-ab-baumarkt', 'Frag im Baumarkt nach dem Holzdreieck.', '40, 40 und 100 Grad hat er genannt, und alle drei Winkel stimmen aufs Grad genau! Eine Länge stand nicht auf dem Zettel. Da habe ich eine handliche genommen.'),
      knobel('npc-ab-burg-palas', 'M08-DRE-01', 'Prüfe mit Burgführerin Frau Zinne Dreiecke.', 'Der alte Giebel ist riesig, das neue Teil passt in meine Handtasche. Wann sind zwei Dreiecke denn nun wirklich gleich?'),
      rechne('M08-DRE-01 M07-WIN-02', 'Untersuche mit Herrn Winkel die Dreiecke.', 'Gleiche Winkel, andere Größe! Da habe ausgerechnet ich nur an Winkel gedacht. Eine Aufgabe zum Aufwärmen, dann schreiben wir einen besseren Zettel.', ['ab-giebel']),
    ],
    finale: ['Die drei Winkel legen nur die Form fest, nicht die Größe. Für kongruente Dreiecke brauche ich mindestens eine Seite.', 'Zum Beispiel eine Seite und die zwei anliegenden Winkel: 6 Meter, 40 Grad und 40 Grad. Das schreibe ich jetzt auf den Zettel. In Großbuchstaben.'],
    abschluss: 'Der Giebel, der nicht passt: Das neue Dreieck sitzt!',
    rueckblick: 'Herr Winkel bestellte ein Dreieck nur über seine drei Winkel und bekam ein viel zu kleines. Erst mit der Länge der Grundseite und den beiden anliegenden Winkeln war es eindeutig.',
  },
  'achsenburg-frau-kubik': {
    titel: 'Die zu kurze Kiste',
    einleitung: 'Ich habe eine Kiste für die Bühne gezeichnet, schön im Schrägbild und in Originalgröße. Gebaut wurde sie viel zu kurz! Dabei war meine Zeichnung völlig richtig.',
    schritte: [
      frag('npc-ab-buehne', 'Sieh dir mit Regisseurin Frau Vorhang die Kiste an.', 'Unser Drache sollte darin schlafen. Jetzt schaut hinten der Schwanz heraus, und nicht nur die Spitze! Gebaut hat sie die Beraterin im Baumarkt.'),
      knobel('npc-ab-baumarkt', 'M08-RAU-01', 'Sprich mit Frau Schraubzwinge über die Zeichnung.', 'Ich habe jede Linie abgemessen. Nach hinten waren es 40 Zentimeter, also habe ich 40 gesägt. War das falsch? Zeig mir, wie man ein Schrägbild liest.'),
      rechne('M08-RAU-01 M06-GEO-06', 'Berechne mit Frau Kubik wahre Längen und Oberflächen.', 'Aha! Kanten nach hinten werden im Bild verkürzt gezeichnet. Eine Aufgabe zum Aufwärmen, dann berechnen wir, wie tief die Kiste wirklich werden muss.', ['ab-kiste']),
    ],
    finale: ['Mein Verzerrungsmaßstab war 0,5. Aus 40 Zentimetern im Bild werden in Wirklichkeit 80 Zentimeter.', 'Die neue Kiste ist doppelt so tief und der Drache schläft wieder ganz. Er ist aus Pappe, aber trotzdem.'],
    abschluss: 'Die zu kurze Kiste: Der Drache passt hinein!',
    rueckblick: 'Eine Kiste wurde nach dem Schrägbild nur 40 statt 80 Zentimeter tief gebaut. Niemand hatte an den Verzerrungsmaßstab gedacht.',
  },
  'achsenburg-herr-unbekannt': {
    titel: 'Der Sack ohne Etikett',
    einleitung: 'Vor dem Rathaus stehen zwei gleiche Säcke ohne Etikett. Niemand weiß, wie schwer sie sind. Unsere Waage ist kaputt, aber am Güterbahnhof wurden sie schon einmal gewogen. Den Rest finden wir selbst heraus!',
    schritte: [
      frag('npc-ab-gueterbahnhof', 'Frag Lademeister Herrn Waggon nach den Säcken.', 'Die habe ich gewogen! Beide Säcke zusammen mit einem Gewicht von 3 Kilogramm waren genau 11 Kilogramm schwer. Einzeln? Das stand nicht auf meiner Liste.'),
      knobel('npc-ab-winzerhof', 'M08-ALG-01', 'Räum mit Winzerin Frau Rebe Terme auf.', 'Säcke zu Säcken, Kilogramm zu Kilogramm! Nur Gleiches darf man zusammenfassen. Das ist bei Trauben genauso.'),
      rechne('M08-GLE-01', 'Löse mit Herrn Unbekannt Gleichungen.', 'Zwei gleiche Säcke und ein Gewicht, das wird eine Gleichung! Auf beiden Seiten immer dasselbe tun, dann bleibt sie im Gleichgewicht. Einmal üben, dann sind die Säcke dran.', ['ab-sack']),
    ],
    finale: ['Zwei x plus 3 gleich 11. Zuerst 3 abziehen: Zwei Säcke wiegen 8 Kilogramm. Dann halbieren: Ein Sack wiegt 4 Kilogramm.', 'Im Sack waren übrigens Rosinen. Nur deshalb war das x so klebrig.'],
    abschluss: 'Der Sack ohne Etikett: x wiegt 4 Kilogramm!',
    rueckblick: 'Zwei gleiche Säcke und 3 Kilogramm wogen zusammen 11 Kilogramm. Mit einer Gleichung fand Herr Unbekannt heraus, dass ein Sack 4 Kilogramm wiegt.',
  },
  'achsenburg-frau-zufall': {
    titel: 'Das Rad ist dran',
    einleitung: 'Ein Junge will sein ganzes Taschengeld ans Glücksrad tragen. Zehnmal kam Blau, jetzt müsse einfach Rot kommen! Wir sollten ihn schnell aufklären.',
    schritte: [
      frag('npc-ab-losbude', 'Frag Losverkäuferin Frau Niete nach dem Glücksrad.', 'Vier Felder rot, vier Felder blau, alle gleich groß. Zehnmal Blau hintereinander ist selten, aber das Rad ist in Ordnung.'),
      knobel('npc-ab-schiessbude', 'M08-HFK-01', 'Berechne mit Herrn Scheppert relative Häufigkeiten.', 'Meine Dosen fallen auch mal zehnmal nicht um. Lass uns lieber nachrechnen, wie oft etwas wirklich passiert ist.'),
      rechne('M08-DAT-01 M08-HFK-01', 'Werte mit Frau Zufall Beobachtungen aus.', 'Ich habe jede Drehung aufgeschrieben. Nach einer Übung sehen wir nach, was nach einer langen Reihe Blau wirklich kam. Dann sieht man, was Zufall ist und was nur Hoffnung.', ['ab-rad']),
    ],
    finale: ['Nach einer Reihe Blau kam in 48 Prozent der Fälle Rot, also etwa in der Hälfte. Kein Wunder: Vier von acht Feldern sind rot, egal, was vorher kam.', 'Ein Glücksrad hat kein Gedächtnis. Der Junge hat sein Geld behalten und sich Zuckerwatte gekauft.'],
    abschluss: 'Das Rad ist dran: Taschengeld gerettet!',
    rueckblick: 'Nach zehnmal Blau glaubte ein Junge, nun müsse Rot kommen. Frau Zufalls Liste zeigte: Auch nach einer Reihe Blau kam nur in 48 Prozent der Fälle Rot. Ein Glücksrad hat kein Gedächtnis.',
  },
  'achsenburg-frau-zirkel': {
    titel: 'Zwei Latten sind zu wenig',
    einleitung: 'Für mein Fernrohr brauche ich einen dreieckigen Rahmen. Der erste ist schief geworden. Der Baumarkt sagt, mein Zettel sei schuld. Kannst du nachforschen?',
    schritte: [
      frag('npc-ab-fernrohr', 'Frag Astronomin Frau Linse nach dem Rahmen.', 'Der Rahmen kippt! Zwei Latten sind richtig lang, aber der Winkel dazwischen ist viel zu spitz.'),
      knobel('npc-ab-baumarkt', 'M08-DRE-02', 'Sieh dir im Baumarkt den Zettel an.', 'Hier steht: 3 Meter und 4 Meter. Sonst nichts! Wie weit soll ich die Latten denn aufklappen? Welche Angaben braucht man für ein Dreieck?'),
      rechne('M08-DRE-02', 'Plane mit Frau Zirkel die Konstruktion.', 'Die dritte Angabe fehlt! Wie viele Rahmen passen denn zu meinem Zettel? Eine Aufgabe zum Aufwärmen, dann zählen wir nach.', ['ab-rahmen']),
    ],
    finale: ['Schon mit ganzen Metern passen fünf verschiedene Rahmen zu meinem Zettel, mit Zentimetern noch viel mehr! Erst die dritte Seite macht das Dreieck eindeutig.', 'Ich nehme 3, 4 und 5 Meter: Seite, Seite, Seite. Das gibt sogar einen rechten Winkel, das Fernrohr steht jetzt kerzengerade. Drei Seiten, ein Dreieck!'],
    abschluss: 'Zwei Latten sind zu wenig: Der Rahmen steht!',
    rueckblick: 'Auf Frau Zirkels Zettel standen nur zwei Seitenlängen. Erst mit der dritten Angabe wurde aus vielen möglichen Dreiecken genau eines.',
  },
  'achsenburg-herr-pfeil': {
    titel: 'Der verirrte Waggon',
    einleitung: 'Ein Waggon voller Weintrauben sollte zum Punkt (3 | 5). Dort steht aber nichts, gar nichts! Und die Trauben werden nicht frischer.',
    schritte: [
      frag('npc-ab-bahnhof', 'Frag Zugchefin Frau Gleis nach dem Waggon.', 'Den habe ich selbst abgestellt. Fünf nach rechts, drei nach oben. So stand es doch auf dem Zettel, oder?'),
      knobel('npc-ab-bibliothek', 'M07-VEK-02', 'Verschiebe mit Bibliothekar Herrn Band Punkte.', 'Zuerst nach rechts, dann nach oben. So finde ich jedes Buch, auch wenn es verschoben wurde. Wer das vertauscht, landet bei den Kochbüchern.'),
      rechne('M07-VEK-01 M07-VEK-02', 'Bestimme mit Herrn Pfeil Punkte und Pfeile.', 'Vertauscht! Erst üben wir einmal, dann bestimmen wir den Pfeil, der den Waggon an den richtigen Platz bringt.', ['ab-waggon']),
    ],
    finale: ['(3 | 5) heißt 3 nach rechts und 5 nach oben. Der Waggon stand aber bei (5 | 3). Also ging es 2 nach links und 2 nach oben, schon war er da.', 'Die Reihenfolge entscheidet! Die Trauben sind gerettet, ein paar habe ich zur Sicherheit probiert.'],
    abschluss: 'Der verirrte Waggon: Er stand bei (5 | 3)!',
    rueckblick: 'Ein Waggon sollte zum Punkt (3 | 5) und landete bei (5 | 3). Jemand hatte die x- und die y-Koordinate vertauscht. Eine Verschiebung um 2 nach links und 2 nach oben brachte ihn ans Ziel.',
  },
  'achsenburg-herr-zins': {
    titel: 'Die geschenkte Kiste',
    einleitung: 'Am Winzerhof hängt ein Schild: „Nimm fünf Kisten Traubensaft, zahl nur vier! 25 Prozent gespart!“ Ich habe den Geldbeutel schon in der Hand. Aber stimmt das überhaupt?',
    schritte: [
      frag('npc-ab-winzerhof', 'Frag Winzerin Frau Rebe nach dem Angebot.', 'Eine Kiste kostet 8 Euro. Du zahlst vier und bekommst eine geschenkt. Eine von vier, das sind doch 25 Prozent! Oder habe ich zu viel Sonne abbekommen?'),
      knobel('npc-ab-sparkasse', 'M07-PRO-01', 'Rechne mit Beraterin Frau Konto Prozente.', 'Bei Prozenten frage ich immer zuerst: Prozent wovon? Ohne Grundwert unterschreibe ich gar nichts.'),
      rechne('M07-PRO-01', 'Prüfe mit Herrn Zins das Angebot.', 'Prozent wovon? Von vier Kisten oder von fünf? Eine Aufgabe zum Aufwärmen, dann rechnen wir nach, bevor ich mein ganzes Geld in Saft anlege.', ['ab-saft']),
    ],
    finale: ['Fünf Kisten kosten sonst 40 Euro, im Angebot 32 Euro. Gespart sind 8 Euro von 40 Euro, also 20 Prozent.', 'Der Grundwert ist der Preis für alle fünf Kisten, nicht der für vier. Ein gutes Angebot ist es trotzdem. Jetzt brauche ich nur noch jemanden, der fünf Kisten trägt.'],
    abschluss: 'Die geschenkte Kiste: 20 Prozent gespart, nicht 25!',
    rueckblick: 'Fünf Kisten Saft gab es zum Preis von vier. Gespart waren 8 Euro von 40 Euro, also 20 Prozent und nicht 25.',
  },
  'achsenburg-frau-kehrwert': {
    titel: 'Ein Gast, zwei Zimmer',
    einleitung: 'Im Hotel Nullstelle gibt es Ärger mit der Zimmerliste. Ein Gast hat zwei Zimmer, und keiner weiß, wohin mit seinem Koffer. Das ist ein Fall für Funktionen!',
    schritte: [
      frag('npc-ab-hotel', 'Lass dir von Portier Herrn Schlüssel die Liste zeigen.', 'Der erste Gast hat Zimmer 3, der zweite Zimmer 5, das geht nach einer festen Regel. Aber Frau Rot, unser vierter Gast, steht mit zwei verschiedenen Zimmern in der Liste! Wohin soll ich ihren Koffer bringen?'),
      knobel('npc-ab-sparkasse', 'M08-FKT-01', 'Untersuche mit Frau Konto Zuordnungen.', 'Bei uns gehört zu jeder Kontonummer genau ein Kontostand. Sonst wäre hier die Hölle los! Prüf einmal diese Zuordnungen.'),
      rechne('M08-FKT-01', 'Bring mit Frau Kehrwert die Liste in Ordnung.', 'Zu jedem Gast genau ein Zimmer, dann ist die Zuordnung eindeutig. Genau das ist eine Funktion. Eine Übung noch, dann hilft uns die Regel des Hotels.', ['ab-koffer']),
    ],
    finale: ['Die Regel ist y = 2x + 1. Für den vierten Gast ergibt das 2 mal 4 plus 1, also Zimmer 9. Die 7 war verrutscht, dort wohnt der dritte Gast.', 'Bei einer Funktion dürften sich übrigens zwei Gäste ein Zimmer teilen. Verboten ist nur, dass ein Gast zwei Zimmer hat.'],
    abschluss: 'Ein Gast, zwei Zimmer: Der Koffer ist angekommen!',
    rueckblick: 'In der Hotelliste gehörten zu einem Gast zwei Zimmer. Bei einer Funktion gehört aber zu jedem x-Wert genau ein y-Wert. Die Regel y = 2x + 1 führte zu Zimmer 9.',
  },
  'achsenburg-herr-gerade': {
    titel: 'Die krumme Rebenreihe',
    einleitung: 'Am Winzerhof ist eine Rebenreihe krumm! Ich sehe es genau. Die Winzerin sagt, ich brauche eine Brille. Wir brauchen Messwerte, keine Brille!',
    schritte: [
      frag('npc-ab-winzerhof', 'Frag Winzerin Frau Rebe nach den Pfosten.', 'Die Pfosten stehen bei (2|1), (4|2) und (6|4). Die Reihe beginnt im Ursprung und ist gerade wie ein Lineal. Glaube ich.'),
      knobel('npc-ab-talstation', 'M08-GER-01', 'Übe mit Bahnwart Herrn Seil Steigungen.', 'Meine Bahn hat überall dieselbe Steigung, sonst würde das Seil springen. So prüft man auch Punkte: y geteilt durch x.'),
      rechne('M08-GER-01', 'Prüfe mit Herrn Gerade die Steigungen.', 'Bei einer Ursprungsgeraden ist y geteilt durch x immer gleich. Erst eine Übung, dann die Pfosten!', ['ab-pfosten']),
    ],
    finale: ['1 geteilt durch 2 ist ein Halb, 2 geteilt durch 4 auch. Aber 4 geteilt durch 6 sind zwei Drittel!', 'Der dritte Pfosten muss nach (6 | 3). Dann ist die Reihe schnurgerade und ich kann wieder schlafen.'],
    abschluss: 'Die krumme Rebenreihe: Der dritte Pfosten war schuld!',
    rueckblick: 'Drei Pfosten sollten auf einer Ursprungsgeraden stehen. Beim dritten passte die Steigung nicht, er musste von (6|4) nach (6 | 3).',
  },
  'achsenburg-herr-binom': {
    titel: 'Die Lücke im Hof',
    einleitung: 'Mein quadratischer Hof bekommt neue Fliesen. Jede Seite ist 3 Meter plus 2 Meter lang. Also habe ich 3 zum Quadrat plus 2 zum Quadrat bestellt, 9 plus 4 Quadratmeter. Alles verlegt, und jetzt klafft da eine Lücke, eine Lücke!',
    schritte: [
      frag('npc-ab-fliesenhandel', 'Frag Fliesenhändler Herrn Fuge nach der Lieferung.', 'Bestellt waren 13 Quadratmeter, geliefert habe ich 13 Quadratmeter. Ein großes Quadrat und ein kleines, beide liegen schon. Daneben ist noch alles frei. An mir liegt es nicht!'),
      knobel('npc-ab-schulzentrum', 'M08-BIN-01', 'Übe mit Hausmeister Herrn Kreide das Ausmultiplizieren.', 'Bei einer Klammer mal einer Klammer muss jeder mit jedem. Da vergisst man leicht zwei Produkte. Probier es!'),
      rechne('', 'Berechne mit Herrn Binom, wie viel im Hof fehlt.', 'Zwei Quadrate liegen, und trotzdem ist der Hof nicht voll? Komm, komm! Zuerst berechnen wir die fehlende Fläche, dann die Zahl der Fliesen.', ['ab-hof-flaeche', 'ab-hof-fliesen']),
    ],
    finale: ['Der ganze Hof hat 5 mal 5, also 25 Quadratmeter. Bestellt waren 9 plus 4, also 13. Es fehlen 12 Quadratmeter: zwei Rechtecke, je 3 mal 2 Meter.', 'Diese zwei Rechtecke sind das Mittelglied, das Mittelglied! a Quadrat plus 2ab plus b Quadrat, und 2ab ist 2 mal 3 mal 2. Mit 48 Fliesen zu 50 mal 50 Zentimetern ist die Lücke zu. Nie die Mitte vergessen!'],
    abschluss: 'Die Lücke im Hof: Das Mittelglied ist gefunden!',
    rueckblick: 'Für einen Hof mit der Seitenlänge 3 plus 2 Meter wurden nur 13 statt 25 Quadratmeter Fliesen bestellt. Es fehlten 12 Quadratmeter: zwei Rechtecke mit je 3 mal 2 Metern, das Mittelglied 2ab der binomischen Formel.',
  },
  'achsenburg-frau-scheitel': {
    titel: 'Zwanzig Meter Absperrband',
    einleitung: 'Für das Kinderturnier haben wir genau 20 Meter Absperrband. Damit soll das größtmögliche rechteckige Spielfeld entstehen. Aber welches ist das größte?',
    schritte: [
      frag('npc-ab-sportheim', 'Frag Platzwartin Frau Eckfahne nach ihrem Vorschlag.', 'Ich habe 8 mal 2 Meter abgesteckt. 16 Quadratmeter, schön lang! Der Torwart meint allerdings, er stehe im Abseits.'),
      knobel('npc-ab-fernrohr', 'M08-EXT-01', 'Suche mit Astronomin Frau Linse Extremwerte.', 'Jede Wurfbahn hat einen höchsten Punkt. An der Scheitelform liest man ihn einfach ab. Versuch es!'),
      rechne('M08-EXT-01 M08-BIN-02', 'Finde mit Frau Scheitel den größten Wert.', 'Ist eine Seite x lang, dann ist die andere 10 minus x lang. Gesucht ist der größte Flächeninhalt. Wärmen wir uns kurz auf, dann stecken wir das Feld ab!', ['ab-spielfeld']),
    ],
    finale: ['7 mal 3 sind 21, 6 mal 4 sind 24 und 5 mal 5 sind 25 Quadratmeter. Danach wird es wieder weniger.', 'Das Quadrat gewinnt! Der Scheitel liegt bei x gleich 5. Und der Torwart hat endlich Platz.'],
    abschluss: 'Zwanzig Meter Absperrband: 5 mal 5 ist das größte Feld!',
    rueckblick: 'Mit 20 Metern Absperrband sollte das größte rechteckige Feld entstehen. Es war das Quadrat mit 5 Metern Seitenlänge und 25 Quadratmetern.',
  },
  'achsenburg-frau-raute': {
    titel: 'Vier gleiche Seiten',
    einleitung: 'Ich habe Quadrate bestellt: „vier gleich lange Seiten“. Gekommen sind lauter schiefe Fliesen! Der Händler behauptet, er habe genau geliefert, was ich wollte.',
    schritte: [
      frag('npc-ab-fliesenhandel', 'Frag Herrn Fuge nach der Bestellung.', 'Vier gleich lange Seiten, bitte sehr! Rauten, alle miteinander. Mehr stand nicht auf dem Zettel, und Gedanken lesen kann ich nicht.'),
      knobel('npc-ab-spiegelkabinett', 'M08-VIE-01', 'Erkenne mit Herrn Reflex Vierecke im Spiegel.', 'In meinen Spiegeln sieht jedes Viereck anders aus. Man muss die Eigenschaften prüfen, nicht das Aussehen. Traust du dich?'),
      rechne('M08-VIE-01', 'Beschreibe mit Frau Raute Vierecke genau.', 'Eine Raute hat auch vier gleiche Seiten. Wie peinlich, ausgerechnet ich! Eine Übung, dann schreiben wir eine Bestellung, bei der sicher Quadrate kommen.', ['ab-bestellung']),
    ],
    finale: ['Jedes Quadrat ist eine Raute, aber nicht jede Raute ist ein Quadrat. Es fehlte der rechte Winkel.', 'Neue Bestellung: vier gleich lange Seiten und ein rechter Winkel. Die Rauten behalte ich natürlich trotzdem.'],
    abschluss: 'Vier gleiche Seiten: Ein rechter Winkel hat gefehlt!',
    rueckblick: 'Frau Raute wollte Quadrate und beschrieb nur vier gleich lange Seiten. Geliefert wurden Rauten, denn der rechte Winkel stand nicht dabei.',
  },
  'wurzelburg-herr-ziffer': {
    titel: 'Die tausendste Stelle',
    einleitung: 'Jemand kauft in der ganzen Stadt das Papier auf und schreibt Ziffern darauf. 1,41421356 und so weiter! Finden wir heraus, was das soll, bevor uns das Papier ausgeht.',
    schritte: [
      frag('npc-wb-bibliothek', 'Frag Bibliothekarin Frau Rinde nach dem Papier.', 'Pst! Der Archivar will die Wurzel aus 2 vollständig aufschreiben. Er ist bei der tausendsten Stelle und glaubt, er sei gleich fertig.'),
      knobel('npc-wb-museum', 'M09-ZAH-01', 'Ordne mit Kuratorin Frau Vitrine Zahlen.', 'In meinen Vitrinen hat jede Zahlenmenge ihr Fach. Natürlich, ganz, rational, reell. Sortierst du mir zwei Zahlen ein?'),
      rechne('M09-ZAH-01 M08-POT-01', 'Prüfe mit Herrn Ziffer die Zahlenmengen.', 'Die Wurzel aus 2! Wird er damit jemals fertig? Erst eine Übung, dann klärst du das. Danach reden wir mit ihm.', ['wb-ziffer-wurzel2']),
    ],
    finale: ['Die Wurzel aus 2 ist irrational. Ihre Nachkommastellen enden nie und wiederholen sich nie periodisch.', 'Der Archivar wäre also nie fertig geworden. Er schreibt jetzt einfach √2. Zwei Zeichen statt tausend Stellen!'],
    abschluss: 'Die tausendste Stelle: Das Papier ist gerettet!',
    rueckblick: 'Ein Archivar wollte alle Nachkommastellen der Wurzel aus 2 aufschreiben. Weil die Zahl irrational ist, wäre er nie fertig geworden.',
  },
  'wurzelburg-frau-bruchmann': {
    titel: 'Der verbotene Gast',
    einleitung: '12 Stücke Karottenkuchen, gerecht verteilt! Im Rezeptbuch steht: Stücke pro Gast gleich 12 : (x − 4). Das x ist die Zahl der Leute im Haus. Heute kam die Rechenmaschine ins Stocken und qualmte. Was ist da nur passiert?',
    schritte: [
      frag('npc-wb-cafe', 'Frag Wirtin Frau Möhre nach der Rechenmaschine.', 'Vier von uns arbeiten hier und essen nichts, deshalb minus 4. Heute früh habe ich gezählt, wie viele Leute im Haus sind, und die Zahl eingetippt. Dann kam Rauch!'),
      knobel('npc-wb-museum', 'M08-BRG-01', 'Prüfe mit Kuratorin Frau Vitrine Bruchterme.', 'Auch unser altes Rechenbrett verträgt nicht jede Zahl. Schau dir immer den Nenner an! Übe einmal, dann finde die Zahl, bei der es im Café geraucht hat.', ['wb-bruchmann-verboten']),
      rechne('M08-BRG-01 M07-ALG-04', 'Löse mit Frau Bruchmann Gleichungen mit Brüchen.', 'Vier minus vier ist null, und durch null kann keine Maschine teilen. Kein Gast, kein Kuchen! Ich will aber zwei Stücke pro Gast. Wie voll muss das Haus dafür sein?', ['wb-bruchmann-gaeste']),
    ],
    finale: ['Für x gleich 4 ist der Term nicht definiert. Es waren nur die vier Angestellten da, also gibt es auch keine Portion pro Gast.', 'Mit zehn Leuten im Haus sind sechs davon Gäste. 12 geteilt durch 6, das macht zwei Stücke für jeden Gast. Kommt bitte alle!'],
    abschluss: 'Der verbotene Gast: Die Rechenmaschine läuft wieder!',
    rueckblick: 'Im Café qualmte die Rechenmaschine, weil x − 4 für x = 4 null wird und niemand durch null teilen kann. Diese Zahl gehört nicht zur Definitionsmenge.',
  },
  'wurzelburg-herr-komma': {
    titel: 'Die goldene Gondel',
    einleitung: 'Wer in einer goldenen Gondel landet, fährt umsonst. Der Betreiber sagt: „Entweder ja oder nein, also fifty-fifty!“ Das kann ich so nicht stehen lassen.',
    schritte: [
      frag('npc-wb-riesenrad', 'Frag Betreiber Herrn Nabe nach den Gondeln.', '24 Gondeln drehen sich hier, 6 davon sind golden. Entweder man erwischt eine oder nicht. Zwei Möglichkeiten, also die Hälfte. Logisch!'),
      knobel('npc-wb-losbude', 'M09-WKT-02', 'Rechne mit Losverkäufer Herrn Glückspilz Chancen aus.', 'Bei mir hängt aus, wie viele Gewinne im Eimer sind. Ehrlich währt am längsten! Rechnest du zwei Chancen nach?'),
      rechne('M09-WKT-02 M08-HFK-01', 'Bestimme mit Herrn Komma Anteile.', 'Zwei Möglichkeiten sind nicht automatisch gleich wahrscheinlich! Erst eine Übung, dann rechnest du die Chance auf eine goldene Gondel aus.', ['wb-komma-gondel']),
    ],
    finale: ['6 von 24 Gondeln sind golden. Das ist ein Viertel, also 25 Prozent und nicht 50.', 'Herr Nabe hat das Schild geändert. Die Leute fahren trotzdem mit, wegen der Aussicht.'],
    abschluss: 'Die goldene Gondel: 25 Prozent, nicht fifty-fifty!',
    rueckblick: 'Am Riesenrad sollte die Chance auf eine goldene Gondel ein Halb sein. Weil nur 6 von 24 Gondeln golden sind, beträgt sie ein Viertel.',
  },
  'wurzelburg-frau-mass': {
    titel: 'Das doppelte Sonnensegel',
    einleitung: 'Unser Sonnensegel soll doppelt so lang und doppelt so breit werden. Also hat man doppelt so viel Stoff bestellt. Und jetzt sitzt das halbe Strandbad in der Sonne!',
    schritte: [
      frag('npc-wb-strandbad', 'Frag Bademeisterin Frau Bahn nach dem Segel.', 'Das alte Segel war 3 Meter lang und 2 Meter breit, also 6 Quadratmeter. Für das neue habe ich 12 bestellt. Das Doppelte! Trotzdem fehlt ganz viel.'),
      knobel('npc-wb-vermessungsamt', 'M09-FLA-01', 'Frag Vermesserin Frau Lot nach gestreckten Flächen.', 'Wird jede Länge mit k multipliziert, wird der Flächeninhalt mit k mal k multipliziert. Das vergessen fast alle. Rechne selbst!'),
      rechne('M09-FLA-01 M07-DET-01', 'Berechne mit Frau Maß Flächeninhalte.', 'Das Segel wächst in der Länge und in der Breite! Erst eine Übung, dann der Stoff für das neue Segel. Schnell, bevor noch jemand einen Sonnenbrand bekommt.', ['wb-mass-segel']),
    ],
    finale: ['Das neue Segel ist 6 Meter lang und 4 Meter breit. Das sind 24 Quadratmeter, also das Vierfache.', 'Doppelte Längen, vierfache Fläche. Es fehlen also noch 12 Quadratmeter. Der restliche Stoff kommt morgen, bis dahin gibt es Sonnenhüte.'],
    abschluss: 'Das doppelte Sonnensegel: Schatten für alle!',
    rueckblick: 'Ein Sonnensegel wurde in Länge und Breite verdoppelt, der Stoff aber nur verdoppelt statt vervierfacht. Statt 24 Quadratmetern waren es nur 12.',
  },
  'wurzelburg-herr-winkel': {
    titel: 'Das Boot im Lichtkegel',
    einleitung: 'Vom Leuchtturm aus sehe ich ein Boot treiben. Das Funkgerät ist kaputt. Wie weit ist es entfernt? Schwimmen möchte ich nicht, aber einen Winkel habe ich!',
    schritte: [
      frag('npc-wb-leuchtturm', 'Frag Leuchtturmwärterin Frau Blink nach ihren Messwerten.', 'Die Lampe ist 28 Meter über dem Felsen, und der Fels ragt 2 Meter aus dem Wasser. Von der Lampe aus sehe ich das Boot genau 45 Grad unter der Waagrechten. Hilft das?'),
      knobel('npc-wb-bootsbau', 'M09-TRI-01', 'Übe mit Bootsbauer Herrn Kiel Seitenverhältnisse.', 'Gegenkathete, Ankathete, Hypotenuse. Im Bootsbau lernt man das vor dem Schwimmen. Welche ist welche?'),
      rechne('M09-TRI-01 M08-DRE-01', 'Rechne mit Herrn Winkel am Dreieck.', 'Ein rechter Winkel, eine Seite, ein weiterer Winkel. Das genügt! Wärm dich kurz auf, dann berechnest du die Entfernung.', ['wb-winkel-boot']),
    ],
    finale: ['Die Lampe ist 28 plus 2, also 30 Meter über dem Wasser. Der Tangens von 45 Grad ist 1. Also ist das Boot auf dem Wasser genauso weit vom Turm entfernt: 30 Meter.', 'Frau Dolle hat es schnell zurückgeholt. Es war leer. Jemand hatte den Knoten nicht richtig gemacht.'],
    abschluss: 'Das Boot im Lichtkegel: 30 Meter vom Turm!',
    rueckblick: 'Aus der Höhe der Lampe und einem Winkel von 45 Grad berechnete Herr Winkel die Entfernung eines Bootes: 30 Meter.',
  },
  'wurzelburg-frau-kubik': {
    titel: 'Die Stange in der Kiste',
    einleitung: 'Eine dünne, 12,5 Dezimeter lange Stange muss per Kiste verschickt werden. Die längste Kiste ist aber nur 12 Dezimeter lang. Absägen kommt nicht infrage!',
    schritte: [
      frag('npc-wb-postamt', 'Frag Postbote Herrn Marke nach der größten Kiste.', 'Die größte Kiste ist innen 12 Dezimeter lang, 4 breit und 3 hoch. Deine Stange hat 12,5. Tut mir leid, passt nicht. Oder doch?'),
      knobel('npc-wb-steinmetz', 'M09-RAU-01', 'Rechne mit Steinmetzin Frau Kante Diagonalen aus.', 'Im Quader ist die Diagonale immer länger als jede Kante. Erst eine Fläche, dann der Raum. Schritt für Schritt! Übe einmal, dann nimm dir die kleine Seite der Kiste vor.', ['wb-kubik-stirnseite']),
      rechne('M09-RAU-01 M08-RAU-01', 'Prüfe mit Frau Kubik die Längen im Körper.', 'Schräg legen, natürlich! Quer durch den ganzen Raum. Nach einer Übung rechnest du aus, wie lang die Stange dafür höchstens sein darf.', ['wb-kubik-stange']),
    ],
    finale: ['Die kleine Seite: 4 zum Quadrat plus 3 zum Quadrat sind 25, die Diagonale misst also 5 Dezimeter.', 'Dann 12 zum Quadrat plus 5 zum Quadrat sind 169, und die Wurzel daraus ist 13. Bis 13 Dezimeter passt alles hinein, die Stange hat nur 12,5. Ab die Post!'],
    abschluss: 'Die Stange in der Kiste: Schräg passt sie hinein!',
    rueckblick: 'Eine 12,5 Dezimeter lange Stange sollte in eine Kiste mit 12, 4 und 3 Dezimetern Kantenlänge. Schräg ging es, denn die Raumdiagonale ist 13 Dezimeter lang.',
  },
  'wurzelburg-herr-unbekannt': {
    titel: 'Die leere Preistafel',
    einleitung: 'Der Regen hat die Preistafel vom Café abgewaschen! Zwei Preise sind weg, der für ein Stück Kuchen und der für einen Tee. Aber es gibt noch Kassenzettel. Suchen wir sie!',
    schritte: [
      frag('npc-wb-cafe', 'Frag Wirtin Frau Möhre nach dem ersten Kassenzettel.', 'Ein Zettel ist noch da: zwei Stück Kuchen und ein Tee für 8 Euro. Den zweiten hat der Bürgermeister mitgenommen.'),
      knobel('npc-wb-rathaus', 'M09-LGS-01', 'Hol dir im Rathaus den zweiten Kassenzettel.', 'Ein Stück Kuchen und ein Tee, 5 Euro. Köstlich! Aus zwei Gleichungen kann man beide Preise finden, sagt man. Kannst du so etwas?'),
      rechne('M09-LGS-01 M09-LGS-02', 'Löse mit Herrn Unbekannt Gleichungssysteme.', 'Zwei Zettel, zwei Gleichungen, zwei Unbekannte. Herrlich! Erst aufwärmen, dann holst du die beiden Preise zurück.', ['wb-unbekannt-preise']),
    ],
    finale: ['Zettel eins minus Zettel zwei: Ein Stück Kuchen kostet 8 minus 5, also 3 Euro.', 'Dann kostet der Tee 5 minus 3, also 2 Euro. Probe: zweimal 3 plus 2 sind 8. Stimmt!'],
    abschluss: 'Die leere Preistafel: Kuchen 3 Euro, Tee 2 Euro!',
    rueckblick: 'Der Regen hatte zwei Preise abgewaschen. Mit zwei Kassenzetteln und einem Gleichungssystem kamen sie zurück: 3 Euro und 2 Euro.',
  },
  'wurzelburg-frau-zufall': {
    titel: 'Der verdächtige Würfel',
    einleitung: 'Auf der Kirmes gewinnt eine Bude ständig mit der Sechs. Pech oder Betrug? Ein Wurf verrät nichts. Aber sehr viele Würfe verraten eine Menge!',
    schritte: [
      frag('npc-wb-geisterbahn', 'Frag Gespenst Frau Schauder, was es beobachtet hat.', 'Buuuh! Ich habe jeden Wurf gezählt, Gespenster haben Zeit. 600 Würfe, davon 200 Sechsen. Unheimlich, oder?'),
      knobel('npc-wb-losbude', 'M09-WKT-01', 'Berechne mit Herrn Glückspilz Wahrscheinlichkeiten.', 'Bei einem fairen Würfel ist jede Zahl gleich wahrscheinlich. Günstige durch mögliche Ergebnisse. Los geht es!'),
      rechne('M09-WKT-01 M08-DAT-01', 'Werte mit Frau Zufall die Würfe aus.', '200 von 600! Ist das viel? Eine Aufgabe zum Eingrooven, dann rechnest du aus, was man bei einem fairen Würfel erwarten würde.', ['wb-zufall-sechsen']),
    ],
    finale: ['Bei 600 Würfen erwartet man etwa 100 Sechsen. 200 sind doppelt so viele, das ist bei einem fairen Würfel praktisch ausgeschlossen.', 'Auf der Eins klebte Kaugummi! Sie lag deshalb oft unten, und gegenüber liegt die Sechs. Jetzt gibt es einen neuen Würfel und Freirunden für alle.'],
    abschluss: 'Der verdächtige Würfel: Kaugummi auf der Eins!',
    rueckblick: 'Bei 600 Würfen fielen 200 statt etwa 100 Sechsen. Die lange Versuchsreihe zeigte, dass der Würfel nicht fair war.',
  },
  'wurzelburg-frau-zirkel': {
    titel: 'Der gerechte Brunnen',
    einleitung: 'Burg, Torwache und Försterei wollen einen gemeinsamen Brunnen. Er soll von allen dreien gleich weit entfernt sein. Raten hilft nicht, konstruieren schon!',
    schritte: [
      frag('npc-wb-torwache', 'Frag Torwächter Herrn Hellebarde nach seinem Wunsch.', 'Direkt vor meiner Tür, natürlich! Der Förster will ihn vor seiner. Gleich weit von uns beiden? Davon gibt es doch unendlich viele Punkte!'),
      knobel('npc-wb-foersterei', 'M07-ORT-01 M07-ORT-02', 'Übe mit Förster Herrn Farn Ortslinien.', 'Ich finde die Mitte zwischen zwei Bäumen mit einer Schnur. Aber es gibt noch mehr Punkte, die gleich weit von Herrn Hellebarde und mir entfernt sind. Übe einmal, dann sag mir, wo sie liegen!', ['wb-zirkel-ortslinie']),
      rechne('M08-DRE-02 M07-ORT-02', 'Plane mit Frau Zirkel die Konstruktion.', 'Drei Orte, ein Dreieck, und irgendwo der gerechte Punkt. Ich habe alles auf einen Plan gezeichnet. Nach einer Übung bestimmst du, wo der Brunnen hinkommt.', ['wb-zirkel-brunnen']),
    ],
    finale: ['Alle Punkte, die von zwei Orten gleich weit entfernt sind, liegen auf der Mittelsenkrechten ihrer Verbindungsstrecke.', 'Wo sich die Mittelsenkrechten des Dreiecks schneiden, liegt der Umkreismittelpunkt, auf unserem Plan bei (5 | 4). Genau dort wird gegraben!'],
    abschluss: 'Der gerechte Brunnen: gleich weit für alle drei!',
    rueckblick: 'Ein Brunnen sollte von drei Orten gleich weit entfernt sein. Frau Zirkel fand ihn als Schnittpunkt der Mittelsenkrechten.',
  },
  'wurzelburg-herr-pfeil': {
    titel: 'Die sparsame Drohne',
    einleitung: 'Die Post testet eine Drohne. Ihr Akku reicht für 6 Kilometer. Auf der Karte liegt das Ziel 3 Kilometer weiter rechts und 4 Kilometer weiter oben. Schafft sie den Hinflug? Alle sagen Nein!',
    schritte: [
      frag('npc-wb-postamt', 'Frag Postbote Herrn Marke nach dem Flugplan.', '3 plus 4 sind 7 Kilometer, der Akku reicht für 6. Ich habe den Flug abgesagt. Mit dem Fahrrad fahre ich ja auch 7 Kilometer!'),
      knobel('npc-wb-vermessungsamt', 'M09-VEK-01', 'Berechne mit Vermesserin Frau Lot Beträge von Vektoren.', 'Eine Drohne muss nicht den Straßen folgen. Die Luftlinie ist der Betrag des Vektors. Das rechnen wir ständig.'),
      rechne('M09-VEK-01 M08-GER-01', 'Prüfe mit Herrn Pfeil den Flug.', 'Immer dem Pfeil nach, quer über die Dächer! Erst eine Übung, dann rechnest du den Flugweg aus. Vielleicht darf sie doch starten!', ['wb-pfeil-drohne']),
    ],
    finale: ['3 zum Quadrat plus 4 zum Quadrat sind 25, die Wurzel ist 5. Der Vektor ist 5 Kilometer lang.', 'Der Akku reicht! Für den Hinweg jedenfalls. Zurück nimmt Herr Marke sie auf dem Gepäckträger mit.'],
    abschluss: 'Die sparsame Drohne: nur 5 Kilometer Luftlinie!',
    rueckblick: 'Eine Drohne sollte auf der Karte 3 Kilometer nach rechts und 4 nach oben. Statt 7 Kilometern Straße waren es nur 5 Kilometer Luftlinie.',
  },
  'wurzelburg-herr-zins': {
    titel: 'Zwei Sparbücher',
    einleitung: 'In einer Frachtkiste lagen zwei alte Sparbücher. Der Finder darf sich eines aussuchen und bekommt die Zinsen für ein Jahr. Er will das mit dem höheren Zinssatz. Moment!',
    schritte: [
      frag('npc-wb-hafenkontor', 'Lies mit Kontorist Herrn Frachtbrief die Sparbücher.', 'Buch eins: 1000 Euro zu 2 Prozent. Buch zwei: 500 Euro zu 3 Prozent. Drei ist mehr als zwei, also Buch zwei. Oder?'),
      knobel('npc-wb-supermarkt', 'M07-PRO-01', 'Rechne mit Filialleiterin Frau Regal Prozente.', 'Zwanzig Prozent auf eine Gurke sind auch weniger als fünf Prozent auf einen Kühlschrank. Rechnen wir nach!'),
      rechne('M07-ZIN-01 M07-PRO-01', 'Vergleiche mit Herrn Zins die Angebote.', 'Nie nur auf den Prozentsatz schauen! Das Kapital zählt genauso. Eine Übung mit mir, dann berechnest du die Zinsen für beide Sparbücher.', ['wb-zins-sparbuecher']),
    ],
    finale: ['2 Prozent von 1000 Euro sind 20 Euro. 3 Prozent von 500 Euro sind nur 15 Euro.', 'Der kleinere Zinssatz bringt hier mehr Zinsen. Der Finder hat mich zum Fischbrötchen eingeladen.'],
    abschluss: 'Zwei Sparbücher: 2 Prozent schlagen 3 Prozent!',
    rueckblick: 'Ein Finder wollte das Sparbuch mit 3 Prozent. Die 2 Prozent auf das größere Kapital brachten aber 20 statt 15 Euro Zinsen.',
  },
  'wurzelburg-frau-kehrwert': {
    titel: 'Viele Hände',
    einleitung: 'Neun Windräder müssen vor dem Sturm geprüft werden. Vier Leute brauchen dafür 6 Stunden. Der Sturm kommt aber in 4 Stunden! Doppelt so viele Leute, doppelt so viel Zeit?',
    schritte: [
      frag('npc-wb-umspannwerk', 'Frag Technikerin Frau Volt nach dem Zeitplan.', 'Der Computer sagt: 8 Leute, 12 Stunden. Je mehr Leute, desto länger? Das kann doch gar nicht sein!'),
      knobel('npc-wb-bauernhof', 'M07-IND-02', 'Sprich mit Bäuerin Frau Knollinger über Helferinnen und Helfer.', 'Bei der Ernte gilt: Je mehr Hände, desto schneller sind wir fertig. Aber wie viel schneller genau? Rechnest du mir zwei Fälle vor?'),
      rechne('M08-FKT-01 M07-IND-01', 'Berechne mit Frau Kehrwert die Zeit.', 'Der Computer hat direkt statt indirekt gerechnet! Üben wir kurz, dann rechnest du aus, wie lange 8 Leute wirklich brauchen.', ['wb-kehrwert-windraeder']),
    ],
    finale: ['4 Leute mal 6 Stunden sind 24 Arbeitsstunden. Bei 8 Leuten sind das 24 geteilt durch 8, also 3 Stunden.', 'Eine Stunde vor dem Sturm fertig! Bei indirekter Proportionalität bleibt das Produkt gleich.'],
    abschluss: 'Viele Hände: Alle Windräder sind sturmfest!',
    rueckblick: 'Acht statt vier Leute prüften die Windräder. Weil Personen und Zeit indirekt proportional sind, brauchten sie nur 3 statt 6 Stunden.',
  },
  'wurzelburg-herr-gerade': {
    titel: 'Zwei Tarife für eine Brücke',
    einleitung: 'Für Führungen über die Schluchtbrücke gibt es zwei Tarife. Eine Schulklasse mit 25 Personen will den günstigeren und fragt mich, welcher das ist. Das kommt darauf an!',
    schritte: [
      frag('npc-wb-museum', 'Frag Kuratorin Frau Vitrine nach dem ersten Tarif.', 'Bei uns zahlt man 10 Euro Grundgebühr und dann 2 Euro pro Person. Bei wenigen Leuten klagen alle über die Grundgebühr.'),
      knobel('npc-wb-bahnhof', 'M09-LIN-01', 'Frag Bahnhofsvorsteherin Frau Weiche nach dem zweiten Tarif.', 'Bei uns gibt es keine Grundgebühr, dafür 4 Euro pro Person. Als Gerade sieht man das sofort! Übe einmal, dann rechne beide Preise für die Klasse mit 25 Personen aus.', ['wb-gerade-klasse']),
      rechne('M09-LIN-01 M09-LIN-02', 'Untersuche mit Herrn Gerade die Geraden.', 'Die Klasse geht also ins Museum. Aber gilt das für jede Gruppe? y gleich 2 · x plus 10 und y gleich 4 · x: zwei Geraden, ein Schnittpunkt! Erst eine Übung, dann findest du ihn.', ['wb-gerade-schnittpunkt']),
    ],
    finale: ['Bei 5 Personen kosten beide Tarife 20 Euro. Dort schneiden sich die Geraden.', 'Darunter ist der Bahnhof billiger, darüber das Museum. Die Klasse mit 25 Personen zahlt 60 statt 100 Euro. Schnurgerade gespart!'],
    abschluss: 'Zwei Tarife für eine Brücke: Ab 6 Personen ins Museum!',
    rueckblick: 'Ein Tarif hatte eine Grundgebühr, der andere nicht. Der Schnittpunkt der beiden Geraden bei 5 Personen zeigte, wann welcher günstiger ist.',
  },
  'wurzelburg-herr-binom': {
    titel: 'Der geschrumpfte Wald',
    einleitung: 'Ein quadratisches Waldstück, 10 Meter lang und 10 Meter breit, wird in Länge und Breite um 3 Meter kürzer, kürzer. Der Förster rechnet 100 minus 9, also 91 Quadratmeter. Da stimmt was nicht, nicht!',
    schritte: [
      frag('npc-wb-foersterei', 'Frag Förster Herrn Farn nach dem Waldstück.', '10 zum Quadrat minus 3 zum Quadrat, das sind 91 Quadratmeter. So viele junge Bäume habe ich gekauft, einen pro Quadratmeter. Aber ein ganzer Haufen bleibt übrig! Wo ist mein Wald?'),
      knobel('npc-wb-holzlager', 'M08-BIN-01', 'Übe mit Sägemeister Herrn Span das Ausmultiplizieren.', 'Schneide ich links einen Streifen ab und unten einen, dann ist die Ecke doppelt weg. Das muss man beachten! Rechne einmal selbst.'),
      rechne('M08-BIN-01 M08-BIN-02', 'Rechne mit Herrn Binom die Formel nach.', 'Zweite binomische Formel, Formel! Eine Übung, Übung, dann rechnest du das Waldstück für den Förster aus.', ['wb-binom-wald']),
    ],
    finale: ['Das Quadrat von 10 minus 3 ist 100 minus 2 mal 10 mal 3 plus 9. Das sind 100 minus 60 plus 9, also 49.', 'Probe: 10 minus 3 ist 7, und 7 mal 7 ist 49. Es passen also nur 49 Bäume hin. Es ist kein Wald verschwunden, der Förster hatte sich nur verrechnet, verrechnet.'],
    abschluss: 'Der geschrumpfte Wald: Platz für 49 Bäume!',
    rueckblick: 'Der Förster rechnete für ein verkleinertes Waldstück 100 minus 9. Mit der zweiten binomischen Formel kamen 49 Quadratmeter heraus.',
  },
  'wurzelburg-frau-scheitel': {
    titel: 'Der tiefste Punkt',
    einleitung: 'Der Trainer hat die Tauchbahn seines Teams als Term notiert: (x − 3)² + 2. Das ist der Abstand zum Seegrund in Metern. Wird das etwa gefährlich?',
    schritte: [
      frag('npc-wb-sprungturm', 'Frag Trainer Herrn Köpper nach der Tauchbahn.', 'x ist die Zeit in Sekunden. Am Anfang sind es 11 Meter bis zum Grund, nach einer Sekunde nur noch 6. Geht das so weiter? Dann rumst es!'),
      knobel('npc-wb-leuchtturm', 'M08-EXT-01', 'Lies mit Leuchtturmwärterin Frau Blink Extremwerte ab.', 'Bei mir geht es um den höchsten Punkt, bei euch um den tiefsten. In der Scheitelform stehen beide schon da. Man muss nur hinsehen!'),
      rechne('M08-EXT-01 M08-BIN-02', 'Bestimme mit Frau Scheitel den kleinsten Wert.', 'Ein Quadrat wird nie negativ! Das ist der ganze Trick. Eine Übung, dann suchst du den tiefsten Punkt der Tauchbahn. Hoffentlich können wir Entwarnung geben!', ['wb-scheitel-tauchbahn']),
    ],
    finale: ['Das Quadrat ist am kleinsten, wenn es null ist, also für x gleich 3. Dann bleibt der Wert 2.', 'Nach drei Sekunden ist der tiefste Punkt erreicht, immer noch 2 Meter über dem Grund. Danach geht es wieder hinauf!'],
    abschluss: 'Der tiefste Punkt: 2 Meter über dem Seegrund!',
    rueckblick: 'Ein Term beschrieb den Abstand einer Tauchbahn zum Seegrund. An der Scheitelform sah man den kleinsten Wert: 2 Meter nach 3 Sekunden.',
  },
  'wurzelburg-frau-raute': {
    titel: 'Das zerbrochene Fenster',
    einleitung: 'Im Kirchenfenster ist eine Raute zerbrochen! Nur die Maße der beiden Diagonalen sind bekannt: 6 und 8 Dezimeter. Reicht das für eine neue Scheibe?',
    schritte: [
      frag('npc-wb-kirche', 'Frag Organist Herrn Pfeife nach dem Fenster.', 'Ein sehr hohes C, dann hat es geklirrt. Der Rahmen hat vier gleich lange Seiten, aber keinen rechten Winkel an den Ecken.'),
      knobel('npc-wb-glaserei', 'M08-VIE-01', 'Erkenne mit Glaser Herrn Splitter Vierecke.', 'Drache, Raute, Trapez: Ich brauche genaue Eigenschaften, sonst schneide ich falsch. Übe einmal, dann hilf mir, die beiden Diagonalen richtig hinzulegen!', ['wb-raute-eigenschaft']),
      rechne('M08-VIE-01 M07-WIN-02', 'Beschreibe mit Frau Raute die neue Scheibe.', 'In einer Raute halbieren sich die Diagonalen und stehen senkrecht aufeinander. Wie schön! Eine Übung noch, dann bestimmst du, wo die vier Ecken hinkommen.', ['wb-raute-ecken']),
    ],
    finale: ['Die Diagonalen kreuzen sich genau in der Mitte im rechten Winkel. Von dort aus misst man 3, 4, 3 und 4 Dezimeter ab.', 'Vier Punkte verbinden, fertig ist die Raute! Zwei Diagonalen legen sie eindeutig fest. Diagonalen sind eben die besten Linien.'],
    abschluss: 'Das zerbrochene Fenster: Die Raute sitzt wieder!',
    rueckblick: 'Von einer zerbrochenen Raute kannte man nur die Diagonalen. Weil sie sich halbieren und senkrecht stehen, war die Scheibe eindeutig festgelegt.',
  },
  'wurzelburg-herr-kathete': {
    titel: 'Die Katze auf der Mauer',
    einleitung: 'Auf der Burgmauer sitzt eine Katze, genau 4 Meter hoch. Meine Leiter ist 5 Meter lang. Wohin mit dem Leiterfuß, damit sie oben genau ankommt?',
    schritte: [
      frag('npc-wb-burg-palas', 'Frag Kastellan Herrn Zugbrücke nach der Katze.', 'Die sitzt da seit dem Frühstück. Vorhin hat jemand die Leiter fast senkrecht hingestellt, da ist sie umgefallen. Rechnet bitte vorher!'),
      knobel('npc-wb-holzlager', 'M09-PYT-01', 'Übe mit Sägemeister Herrn Span am rechtwinkligen Dreieck.', 'Mauer, Boden, Leiter: ein rechtwinkliges Dreieck. Die längste Seite liegt immer dem rechten Winkel gegenüber. Los!'),
      rechne('M09-PYT-01 M09-PYT-02', 'Rechne mit Herrn Kathete den Abstand aus.', 'Die Leiter ist die Hypotenuse. Finger weg, ich halte sie fest! Du machst inzwischen eine Übung und berechnest dann, wo der Leiterfuß hinkommt.', ['wb-kathete-leiter']),
    ],
    finale: ['5 zum Quadrat minus 4 zum Quadrat sind 25 minus 16, also 9. Die Wurzel daraus ist 3.', 'Drei Meter Abstand zur Mauer, und die Leiter reicht genau. Die Katze ist übrigens selbst heruntergesprungen.'],
    abschluss: 'Die Katze auf der Mauer: 3 Meter Abstand passen genau!',
    rueckblick: 'Eine 5 Meter lange Leiter sollte 4 Meter hoch reichen. Mit dem Satz des Pythagoras ergab sich ein Abstand von 3 Metern zur Mauer.',
  },
  'wurzelburg-frau-wurzel': {
    titel: 'Der quadratische Schatz',
    einleitung: 'Auf einem Feld bei der Alten Wurzel soll eine Truhe vergraben sein. Auf dem Zettel steht: „Quadratisches Feld, 49 Quadratmeter. Start an der Südwestecke, Truhe an der Südostecke.“ Graben wir der Sache auf den Grund!',
    schritte: [
      frag('npc-wb-bauernhof', 'Frag Bäuerin Frau Knollinger nach dem Feld.', 'Der Zettel ist von meiner Urgroßmutter! Von der Südwestecke geht es am Südrand entlang nach Osten. Mein Knecht hat 49 durch 4 geteilt, ist über 12 Meter gelaufen und hat dort gegraben. Nichts, nur Kartoffeln vom Nachbarn!'),
      knobel('npc-wb-foersterei', 'M09-WUR-01', 'Übe mit Förster Herrn Farn Quadratwurzeln.', 'Bäume und Zahlen haben eines gemeinsam: Die Wurzel ist das Wichtigste. Welche Zahl mal sich selbst passt?'),
      rechne('M09-WUR-01 M09-WUR-02', 'Rechne mit Frau Wurzel den Weg zur Truhe aus.', 'Durch 4 teilt man den Umfang, nicht den Flächeninhalt! Eine Übung noch, dann berechnest du den Weg zur Truhe. Ich hole schon den Spaten.', ['wb-wurzel-truhe']),
    ],
    finale: ['Die Wurzel aus 49 ist 7. Auch (−7)² ergibt 49, aber eine Seitenlänge ist nie negativ. Jede Seite des Feldes ist also 7 Meter lang.', 'Von der Südwestecke 7 Meter nach Osten, an der Südostecke ein Spatenstich, und da ist die Truhe! Darin: ein Rezept für Karottenkuchen. Frau Bruchmann hat geweint vor Glück.'],
    abschluss: 'Der quadratische Schatz: 7 Meter bis zur Truhe!',
    rueckblick: 'Auf einem quadratischen Feld mit 49 Quadratmetern lag eine Truhe an der Südostecke. Von der Südwestecke war es genau eine Seitenlänge: Die Wurzel aus 49 ist 7, also 7 Meter.',
  },
  'wurzelburg-frau-kreisel': {
    titel: 'Der zu kurze Riemen',
    einleitung: 'Das höchste Windrad steht still! Um das große Rad im Getriebe muss ein neuer Riemen. Der bestellte ist zu kurz, ganz knapp. Mir ist schon ganz schwindelig!',
    schritte: [
      frag('npc-wb-umspannwerk', 'Frag Technikerin Frau Volt nach dem Riemen.', 'Das Rad hat 2 Meter Durchmesser. Einmal außen herum ist etwa dreimal der Durchmesser, also habe ich 6 Meter bestellt. Und jetzt klafft da eine Lücke!'),
      knobel('npc-wb-riesenrad', 'M09-KRE-01', 'Rechne mit Betreiber Herrn Nabe am Kreis.', 'Mit etwa drei komme ich bei 24 Gondeln auch nicht weit. Dafür gibt es Pi! Rechnest du zwei Kreise mit mir?'),
      rechne('M09-KRE-01 M09-KRE-02', 'Berechne mit Frau Kreisel Kreise und Kreisteile.', 'Pi ist etwas mehr als 3, und dieses Etwas fehlt uns! Noch eine Runde, dann berechnest du, wie lang der Riemen sein muss.', ['wb-kreisel-riemen']),
    ],
    finale: ['Der Umfang ist Pi mal Durchmesser: Pi mal 2 Meter, also rund 6,28 Meter.', 'Es fehlten rund 28 Zentimeter! Der neue Riemen sitzt, das Windrad dreht sich und ich drehe mich mit.'],
    abschluss: 'Der zu kurze Riemen: Pi hat gefehlt!',
    rueckblick: 'Für ein Rad mit 2 Metern Durchmesser wurde ein 6 Meter langer Riemen bestellt. Der Umfang ist aber Pi mal 2 Meter, rund 6,28 Meter.',
  },
  'wurzelburg-frau-strahl': {
    titel: 'Der Schatten der Alten Wurzel',
    einleitung: 'Das Vermessungsamt braucht die Höhe des ältesten Baums. Hinaufklettern ist streng verboten, die Eulen beschweren sich sonst. Zum Glück scheint die Sonne!',
    schritte: [
      frag('npc-wb-foersterei', 'Frag Förster Herrn Farn nach dem Schatten des Baums.', 'Den Schatten habe ich gerade mit dem Maßband gemessen: 60 Meter! Aber das ist der Schatten, nicht der Baum. Weiter weiß ich nicht.'),
      knobel('npc-wb-vermessungsamt', 'M09-STR-02', 'Übe mit Vermesserin Frau Lot die Strahlensätze.', 'Neben dem Baum habe ich einen Stab aufgestellt, 1 Meter hoch. Sein Schatten ist gerade 2 Meter lang. Die Sonnenstrahlen sind parallel, das ist der Schlüssel!'),
      rechne('M09-STR-01 M09-STR-02', 'Rechne mit Frau Strahl die Streckung nach.', 'Kleines Dreieck, großes Dreieck, gleiche Form! Erst eine Übung, dann berechnest du die Höhe des Baums.', ['wb-strahl-baum']),
    ],
    finale: ['Der Schatten des Baums ist 30-mal so lang wie der des Stabs. Also ist auch der Baum 30-mal so hoch wie der Stab.', '30-mal 1 Meter sind 30 Meter! Und keine einzige Eule wurde geweckt.'],
    abschluss: 'Der Schatten der Alten Wurzel: 30 Meter hoch!',
    rueckblick: 'Die Höhe der Alten Wurzel ließ sich aus zwei Schatten berechnen. Mit den Strahlensätzen ergaben sich 30 Meter, ganz ohne Klettern.',
  },
};

export const spezialmissionenWelten: readonly Spezialmission[] = Object.entries({ ...GESCHICHTEN_TERMSTADT, ...GESCHICHTEN }).map(([lehrkraft, g]) => {
  const name = lehrkraftName(lehrkraft);
  return {
    id: `spezial-${lehrkraft}`,
    lehrkraft: lehrkraft as TeacherId,
    titel: g.titel,
    einleitung: g.einleitung,
    abschluss: g.abschluss,
    rueckblick: g.rueckblick,
    offered: WELTEN34_ANGEBOTEN,
    schritte: g.schritte.map((s, i) => ({ id: `schritt-${i + 1}`, ...s(name) })),
    finale: g.finale.map((text) => ({ sprecher: name, text })),
  };
});
