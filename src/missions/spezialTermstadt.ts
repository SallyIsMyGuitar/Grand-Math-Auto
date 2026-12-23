// Spezialmissionen in Termstadt (W2-8): zwölf kurze Geschichten, je eine pro Lehrkraft (Aufbau wie `spezialWelten.ts`).
// Aufgaben nur aus den Familien der Stufe 1 der jeweiligen Lehrkraft (S-E6). Texte und Mathematik sind ENTWURF und fachlich zu prüfen.
import { frag, knobel, rechne, type Geschichte } from './spezialBaukasten';

export const GESCHICHTEN_TERMSTADT: Readonly<Record<string, Geschichte>> = {
  'termstadt-herr-ziffer': {
    titel: 'Das schnellste Gerücht der Stadt',
    einleitung: 'Auf dem Pausenhof heißt es, morgen sei schulfrei. Das stimmt nicht! Heute früh wusste es erst ein einziges Kind. Wie viele Kinder haben es in der fünften Pause neu gehört?',
    schritte: [
      frag('npc-ts-schulzentrum', 'Frag Hausmeister Herrn Schlüsselbund, wie sich das Gerücht verbreitet.', 'Jeder, der es neu hört, erzählt es in der nächsten Pause genau drei anderen. Fünf Pausen hatten wir heute. Dreimal fünf, also 15 Kinder. Halb so wild, oder?'),
      knobel('npc-ts-buchladen', 'M07-POT-01', 'Übe mit Buchhändlerin Frau Umschlag das Rechnen mit Potenzen.', 'Bei mir haben heute schon viel mehr als 15 Kinder nach Ferienbüchern gefragt! Da steckt eine Potenz dahinter. Rechnest du zwei mit mir?'),
      rechne('M07-POT-01 M07-POT-02', 'Prüfe mit Herrn Ziffer die Potenzen.', 'Drei, dann neun, dann siebenundzwanzig. Das wächst ja in jeder Pause! Wir rechnen in Ruhe weiter.'),
    ],
    finale: ['In der fünften Pause hören es 3 hoch 5 Kinder neu. Das sind 243 und nicht 15!', 'Dann drehe ich den Spieß um: Ab morgen erzählt jeder drei anderen, dass doch Schule ist. Das wirkt genauso schnell.'],
    abschluss: 'Das schnellste Gerücht der Stadt: Mit Potenzen eingeholt!',
    rueckblick: 'Ein Gerücht verdreifachte sich in jeder Pause. In der fünften Pause hörten es 3 hoch 5, also 243 Kinder neu.',
  },
  'termstadt-frau-mass': {
    titel: 'Der Fleck auf dem Mond',
    einleitung: 'In der Sternwarte herrscht Aufregung: Auf dem Mond ist seit heute Nacht ein riesiger dunkler Fleck zu sehen! Ich glaube erst daran, wenn ich ihn gemessen habe.',
    schritte: [
      frag('npc-ts-sternwarte', 'Frag Astronom Herrn Komet nach seiner Entdeckung.', 'Ein Krater, so groß wie ein ganzes Land! Seltsam ist nur: Drehe ich das Fernrohr zu einem Stern, wandert der Fleck einfach mit.'),
      knobel('npc-ts-aussichtsturm', 'M07-ZEH-01', 'Vergleiche mit Turmwart Herrn Ausblick Vorsilben und Zehnerpotenzen.', 'Durch mein Fernglas ist der Mond blitzsauber. Vielleicht ist der Fleck nicht riesig, sondern winzig? Dafür brauchst du die passenden Vorsilben.'),
      rechne('M07-ZEH-01 M07-ZEH-02', 'Ordne mit Frau Maß große und kleine Größen.', 'Der Fleck wandert mit dem Fernrohr mit? Dann habe ich einen Verdacht. Erst rechnen, dann putzen!'),
    ],
    finale: ['Es war ein Staubkorn auf der Linse! Es ist 0,05 Millimeter groß, das sind 50 Mikrometer.', 'Der Mond ist rund 384 000 Kilometer entfernt, also 3,84 mal 10 hoch 5 Kilometer. Das Staubkorn war deutlich näher.'],
    abschluss: 'Der Fleck auf dem Mond: Einmal wischen, Rätsel gelöst!',
    rueckblick: 'Ein dunkler Fleck auf dem Mond war in Wirklichkeit ein Staubkorn von 50 Mikrometern auf der Linse des Fernrohrs.',
  },
  'termstadt-herr-pfeil': {
    titel: 'Das verirrte Klavier',
    einleitung: 'Ein Klavier sollte über den Speditionshof geschoben werden, vom Punkt (1 | 2) aus mit dem Vektor (4 | 1). Jetzt steht es ganz woanders, und dort regnet es!',
    schritte: [
      frag('npc-ts-spedition', 'Frag Disponentin Frau Fracht nach dem Klavier.', 'Auf dem Zettel standen eine 4 und eine 1. Der Fahrer hat das Klavier 1 nach rechts und 4 nach oben geschoben. Oder war es andersherum gemeint?'),
      knobel('npc-ts-gueterhalle', 'M07-PAR-01', 'Übe mit Vorarbeiterin Frau Gabel Verschiebungen.', 'Bei uns steht das Klavier auch nicht. Zeig mir an zwei Beispielen, wie ihr verschiebt, dann finden wir die richtige Stelle.'),
      rechne('M07-PAR-01 M07-VEK-01 M07-VEK-02', 'Rechne mit Herrn Pfeil die Vektoren nach.', 'Vertauschte Koordinaten! Das ist mir auch schon passiert, mit einem Schrank voller Teller. Rechnen wir nach.'),
    ],
    finale: ['Richtig wäre (1 + 4 | 2 + 1), also der Punkt (5 | 3). Der Fahrer landete bei (1 + 1 | 2 + 4), also (2 | 6).', 'Von (2 | 6) nach (5 | 3) hilft der Vektor (3 | −3): 3 nach rechts und 3 nach unten. Das Klavier steht im Trockenen!'],
    abschluss: 'Das verirrte Klavier: Es steht richtig und klingt fast richtig!',
    rueckblick: 'Beim Verschieben eines Klaviers wurden die Koordinaten des Vektors vertauscht. Der Vektor (3 | −3) brachte es an die richtige Stelle.',
  },
  'termstadt-frau-kubik': {
    titel: 'Doppelt so viel Segel',
    einleitung: 'Die Werft braucht ein dreieckiges Segel. Ich habe den Bauplan mit zwei Vektoren gezeichnet. Geliefert wurde so viel Stoff, dass man das Schiff darin einwickeln könnte!',
    schritte: [
      frag('npc-ts-werft', 'Frag Schiffbauerin Frau Spant nach dem Segel.', 'Im Plan stehen die Vektoren (6 | 1) und (2 | 5), alles in Metern. Die Determinante ist 28, also habe ich 28 Quadratmeter bestellt. Was ist daran falsch?'),
      knobel('npc-ts-bootshaus', 'M07-DET-01', 'Rechne mit Bootswart Herrn Riemen Determinanten.', 'Die Hälfte des Stoffs liegt jetzt bei mir über den Booten. Wie war das noch mit Determinante und Dreieck? Zeig es mir an zwei Beispielen.'),
      rechne('M07-DET-01', 'Berechne mit Frau Kubik Dreiecke mit der Determinante.', 'Die Determinante stimmt, 6 mal 5 minus 1 mal 2 ist 28. Aber zu welcher Figur gehört dieser Wert? Rechnen wir weiter.'),
    ],
    finale: ['28 Quadratmeter hat das Parallelogramm. Das Dreieck ist genau die Hälfte davon, also 14 Quadratmeter.', 'Und aus dem Rest nähen wir ein zweites Segel. Nichts wird verschwendet, jede Lücke wird genutzt!'],
    abschluss: 'Doppelt so viel Segel: Jetzt hat das Schiff eines zum Wechseln!',
    rueckblick: 'Für ein Dreieckssegel wurden 28 statt 14 Quadratmeter Stoff bestellt. Der Faktor ein Halb vor der Determinante war vergessen worden.',
  },
  'termstadt-herr-winkel': {
    titel: 'Zwei Gleise, zwei Winkel',
    einleitung: 'Ein Zettel hängt am Bahnhof: „Gleise nicht parallel, bitte sperren!“ Jemand hat am ersten Gleis 72 Grad gemessen und am zweiten 108 Grad. Das sehe ich mir genauer an.',
    schritte: [
      frag('npc-ts-bahnhof', 'Frag Fahrdienstleiter Herrn Takt nach der Messung.', 'Quer über beide Gleise liegt eine gerade Rohrleitung. Am ersten Gleis habe ich rechts von ihr gemessen, am zweiten links. Wieso, ist das wichtig?'),
      knobel('npc-ts-lokschuppen', 'M07-WIN-01', 'Übe mit Schlosserin Frau Kessel Winkel an Parallelen.', 'Rechts und links, das ist bei Schienen nicht dasselbe! Schau mit mir zwei Bilder an. Welche Winkel gehören wirklich zusammen?'),
      rechne('M07-WIN-01 M07-WIN-02', 'Prüfe mit Herrn Winkel weitere Winkel.', 'Er hat also zwei Winkel verglichen, die gar nicht an der gleichen Stelle liegen. Zwei Aufgaben noch, dann entscheiden wir.'),
    ],
    finale: ['Neben den 108 Grad liegt der Nebenwinkel: 180 Grad minus 108 Grad sind 72 Grad. Das ist der Stufenwinkel zum ersten Gleis!', 'Die Stufenwinkel sind gleich groß, also sind die Gleise parallel. Der Zug darf fahren. Mit zwanzig Minuten Verspätung, wie immer.'],
    abschluss: 'Zwei Gleise, zwei Winkel: Freie Fahrt!',
    rueckblick: 'Zwei Gleise schienen nicht parallel zu sein. Statt des Stufenwinkels war aber der Nebenwinkel gemessen worden, beide Stufenwinkel hatten 72 Grad.',
  },
  'termstadt-frau-zirkel': {
    titel: 'Zwei Kreuze auf der Karte',
    einleitung: 'Auf dem Dachboden des Burggasthofs lag eine alte Schatzkarte. Kein Kreuz ist darauf, nur ein Satz über zwei Eichen und die Burg. Das ist eine Aufgabe für meinen Zirkel!',
    schritte: [
      frag('npc-ts-burggasthof', 'Lass dir von Wirtin Frau Knödel den Satz vorlesen.', 'Da steht: „Gleich weit von beiden Eichen und genau 40 Schritte vom Burgtor.“ Mein Mann hat schon den halben Garten umgegraben. Falscher Garten.'),
      knobel('npc-ts-aussichtsturm', 'M07-ORT-01', 'Suche mit Turmwart Herrn Ausblick nach Ortslinien.', 'Von hier oben sehe ich beide Eichen und das Burgtor. Aber welche Linie gehört zu „gleich weit“, und welche zu „genau 40 Schritte“?'),
      rechne('M07-ORT-01 M07-ORT-02', 'Untersuche mit Frau Zirkel Ortslinien und Kreise.', 'Zwei Bedingungen, zwei Ortslinien. Wo sie sich schneiden, wird gegraben. Vorher üben wir noch.'),
    ],
    finale: ['Gleich weit von beiden Eichen: Das ist die Mittelsenkrechte. Genau 40 Schritte vom Burgtor: Das ist ein Kreis.', 'Die Gerade schneidet den Kreis in zwei Punkten. Im ersten Loch war nichts. Im zweiten lag eine Kiste mit dem Rezept für die besten Knödel der Stadt!'],
    abschluss: 'Zwei Kreuze auf der Karte: Der zweite Schnittpunkt war es!',
    rueckblick: 'Eine Schatzkarte beschrieb eine Mittelsenkrechte und einen Kreis. Der Schatz lag an einem ihrer beiden Schnittpunkte.',
  },
  'termstadt-herr-unbekannt': {
    titel: 'Fach Nummer x',
    einleitung: 'Im Stadtarchiv ist ein Brief aufgetaucht, adressiert an „Fach Nummer x“. Das ist mein Lieblingsbuchstabe! Aber welches der vielen Fächer ist gemeint?',
    schritte: [
      frag('npc-ts-archiv', 'Lass dir von Archivarin Frau Register den Brief zeigen.', 'Auf der Rückseite steht ein Rätsel: „Nimm x mal drei und lege acht dazu, dann hast du fünfzig.“ Ich habe zwölftausend Schachteln. Ich mache bestimmt nicht alle auf!'),
      knobel('npc-ts-rathaus', 'M07-ALG-02', 'Löse mit Bürgermeister Herrn Klammer Gleichungen.', 'Der Brief trägt das alte Siegel der Stadt. Damals wurden hier alle Geheimnisse als Gleichung aufgeschrieben. Kannst du so etwas lösen?'),
      rechne('M07-ALG-01 M07-ALG-02 M07-ALG-03', 'Rechne mit Herrn Unbekannt Terme und Gleichungen.', 'Drei x plus acht gleich fünfzig. Wunderbar! Zum Aufwärmen nehmen wir zwei andere, dann öffnen wir das Fach.'),
    ],
    finale: ['3x + 8 = 50. Ich subtrahiere auf beiden Seiten 8: 3x = 42. Dann dividiere ich durch 3: x = 14.', 'In Fach 14 lag ein Gutschein für zwei Stück Kuchen, gültig bis 1912. Das Café löst ihn trotzdem ein!'],
    abschluss: 'Fach Nummer x: x ist 14 und schmeckt nach Kuchen!',
    rueckblick: 'Ein alter Brief nannte die Fachnummer als Gleichung: 3x + 8 = 50. Im Fach 14 lag ein Gutschein für Kuchen.',
  },
  'termstadt-frau-bruchmann': {
    titel: 'Ein Viertel aller Tassen',
    einleitung: 'Im Café fehlen Tassen! Die Kellnerin sagt, ein Viertel sei verschwunden. Heute Nachmittag kommen 30 Gäste. Reichen die übrigen Tassen dafür?',
    schritte: [
      frag('npc-ts-cafe', 'Frag Kellnerin Frau Löffel nach den fehlenden Tassen.', 'Neun Tassen sind weg. Das ist genau ein Viertel von allen, sagt meine Chefin. Wie viele es insgesamt waren, hat sie nicht gesagt. Typisch!'),
      knobel('npc-ts-kaufhaus', 'M07-ALG-04', 'Sprich mit Abteilungsleiter Herrn Rabatt über die Tassen.', 'Äh, die neun Tassen? Die stehen bei mir im Schaufenster, nur geliehen! Hilf mir bei zwei Gleichungen mit Brüchen, dann bringe ich sie nächste Woche zurück.'),
      rechne('M07-ALG-04', 'Löse mit Frau Bruchmann Gleichungen mit Brüchen.', 'Nächste Woche? Die Gäste kommen heute! Rechnen wir schnell, wie viele Tassen im Café geblieben sind.'),
    ],
    finale: ['Ein Viertel von x ist 9. Ich multipliziere mit 4: x = 36. Es gibt also insgesamt 36 Tassen.', '36 minus 9 sind 27 Tassen, das reicht nicht für 30 Gäste. Herr Rabatt trägt seine neun Tassen jetzt persönlich zurück. Vorsichtig!'],
    abschluss: 'Ein Viertel aller Tassen: Alle 36 sind wieder da!',
    rueckblick: 'Neun fehlende Tassen waren ein Viertel des Bestands. Von 36 Tassen blieben nur 27, zu wenig für 30 Gäste.',
  },
  'termstadt-herr-komma': {
    titel: 'Zwanzig rauf, zwanzig runter',
    einleitung: 'Das Kaufhaus hat einen Rucksack erst um 20 Prozent teurer und dann um 20 Prozent billiger gemacht. „Kostet wieder dasselbe“, steht am Regal. Das prüfe ich nach!',
    schritte: [
      frag('npc-ts-kaufhaus', 'Frag Abteilungsleiter Herrn Rabatt nach dem Rucksack.', 'Vorher kostete er 50 Euro. Zwanzig Prozent rauf, zwanzig Prozent runter, das hebt sich auf! Nur die Kasse zeigt etwas anderes an. Die ist wohl kaputt.'),
      knobel('npc-ts-sparkasse', 'M07-PRO-01', 'Berechne mit Kassiererin Frau Heller neue Preise.', 'Kaputte Kassen gibt es selten. Meistens ist es der Grundwert! Rechne mit mir zwei Preisänderungen nach.'),
      rechne('M07-PRO-01', 'Prüfe mit Herrn Komma weitere Preisschilder.', 'Zwanzig Prozent wovon? Das ist hier die Frage. Zwei Preisschilder noch, dann weiß ich es genau.'),
    ],
    finale: ['50 Euro plus 20 Prozent sind 60 Euro. Der zweite Schritt bezieht sich auf 60 Euro, und 20 Prozent davon sind 12 Euro.', '60 minus 12 sind 48 Euro. Die Kasse hatte recht, und der Rucksack ist 2 Euro billiger als am Anfang!'],
    abschluss: 'Zwanzig rauf, zwanzig runter: 48 Euro und kein Cent mehr!',
    rueckblick: 'Ein Preis stieg um 20 Prozent und sank dann um 20 Prozent. Aus 50 Euro wurden 48 Euro, weil sich der Grundwert geändert hatte.',
  },
  'termstadt-herr-zins': {
    titel: 'Zehn Euro zu viel',
    einleitung: 'Ein Hotelgast hat vor genau einem Jahr 500 Euro auf ein Sparbuch gelegt. Jetzt stehen 510 Euro darauf. Er möchte die 10 Euro unbedingt zurückgeben!',
    schritte: [
      frag('npc-ts-hotel', 'Frag Empfangschefin Frau Kissen nach dem ehrlichen Gast.', 'Der Herr hat die ganze Nacht nicht geschlafen, trotz drei Kissen. „Zehn Euro zu viel, die gehören mir nicht!“, hat er gerufen.'),
      knobel('npc-ts-sparkasse', 'M07-ZIN-01', 'Berechne mit Kassiererin Frau Heller Zinsen.', 'Zu viel? Bei uns verschwindet nichts, und es kommt auch nichts einfach dazu. Auf dem Sparbuch steht ein Zinssatz von 2 Prozent. Rechnen wir zusammen!'),
      rechne('M07-ZIN-01', 'Rechne mit Herrn Zins weitere Sparbücher durch.', 'Endlich einmal jemand, der Geld zurückgeben will! Zwei Rechnungen noch, dann kann ich ihn beruhigen.'),
    ],
    finale: ['Das Kapital ist 500 Euro, der Zinssatz 2 Prozent. Die Jahreszinsen sind 2 Prozent von 500 Euro, also 10 Euro.', 'Die 10 Euro gehören ihm! Er hat sich so gefreut, dass er allen im Hotel ein Frühstück ausgegeben hat. Das hat 40 Euro gekostet.'],
    abschluss: 'Zehn Euro zu viel: Es waren die Zinsen!',
    rueckblick: 'Ein Gast hielt 10 Euro auf seinem Sparbuch für einen Fehler. Es waren die Jahreszinsen: 2 Prozent von 500 Euro.',
  },
  'termstadt-frau-kehrwert': {
    titel: 'Ein Lastwagen fehlt',
    einleitung: 'Für die Baustelle sollten 4 Lastwagen je 6-mal fahren, dann wäre der ganze Sand da. Heute ist aber einer kaputt. Wie oft müssen die anderen drei nun fahren?',
    schritte: [
      frag('npc-ts-containerlager', 'Frag Lagerchef Herrn Stapel nach dem neuen Fahrplan.', 'Ein Lastwagen weniger, also auch weniger Fahrten! Ich habe jedem nur 4 bis 5 Fahrten aufgeschrieben. Seltsam ist nur, dass jetzt noch ein Berg Sand übrig ist.'),
      knobel('npc-ts-spedition', 'M07-IND-01', 'Ergänze mit Disponentin Frau Fracht Tabellen.', 'Weniger Lastwagen und weniger Fahrten? Dann bleibt doch Sand liegen! Wir füllen erst einmal zwei Tabellen aus.'),
      rechne('M07-IND-01 M07-IND-02', 'Rechne mit Frau Kehrwert zur indirekten Proportionalität.', 'Je weniger Lastwagen, desto mehr Fahrten für jeden. Das Produkt bleibt gleich! Zwei Aufgaben, dann schreibe ich den Plan neu.'),
    ],
    finale: ['4 mal 6 sind 24 Fahrten insgesamt. Bei 3 Lastwagen muss jeder 24 durch 3, also 8-mal fahren.', 'Der Sand ist da und die Baustelle läuft wieder. Und die Fahrer möchten heute bitte kein Schüttgut mehr sehen.'],
    abschluss: 'Ein Lastwagen fehlt: Acht Fahrten für jeden!',
    rueckblick: 'Drei statt vier Lastwagen sollten die gleiche Menge Sand fahren. Das Produkt blieb bei 24 Fahrten, also fuhr jeder 8-mal.',
  },
  'termstadt-frau-zufall': {
    titel: 'Hundert im Schnitt',
    einleitung: 'Am Stadion hängt ein Plakat: „Durchschnittlich 100 Zuschauer pro Spiel!“ Ich war aber schon oft dort und saß fast allein. Traue keinem Plakat, das du nicht nachgerechnet hast!',
    schritte: [
      frag('npc-ts-stadion', 'Frag Stadionwartin Frau Anpfiff nach den Zuschauerzahlen.', 'Fünf Spiele hatten wir: 40, 40, 45, 50 und 325 Zuschauer. Beim letzten Spiel gab es Limo umsonst. Der Schnitt stimmt, ehrlich!'),
      knobel('npc-ts-sporthalle', 'M07-DAT-01', 'Untersuche mit Sportlehrerin Frau Reck Datenreihen.', 'Ein einziger Riesensprung macht noch keinen guten Weitspringer. Schau mit mir zwei Datenreihen an und bestimme die Kenngrößen.'),
      rechne('M07-DAT-01 M07-DAT-02', 'Werte mit Frau Zufall weitere Daten aus.', 'Ein Ausreißer also! Das habe ich mir gedacht. Zwei Aufgaben noch, dann schreiben wir ein ehrliches Plakat.'),
    ],
    finale: ['Die Summe ist 500, geteilt durch 5 sind das 100. Gerechnet ist es richtig! Aber der Modalwert ist 40 und die Spannweite beträgt 285.', 'Meistens kommen also etwa 40 Leute. Auf dem neuen Plakat steht: „Bei uns findest du immer einen Platz!“'],
    abschluss: 'Hundert im Schnitt: Der Ausreißer ist enttarnt!',
    rueckblick: 'Ein Stadion warb mit durchschnittlich 100 Zuschauern. Vier von fünf Spielen hatten höchstens 50, ein einziges dagegen 325.',
  },
};
