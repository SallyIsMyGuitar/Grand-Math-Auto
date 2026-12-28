// Spezialmissionen in Termstadt (W2-8): zwölf kurze Geschichten, je eine pro Lehrkraft (Aufbau wie `spezialWelten.ts`).
// Aufgaben nur aus den Familien der Stufe 1 der jeweiligen Lehrkraft (S-E6), dazu je Mission mindestens eine Kernaufgabe mit den
// Zahlen der Handlung (`kernaufgaben/termstadt.ts`). Texte und Mathematik sind ENTWURF und noch nicht fachlich freigegeben.
import { frag, knobel, rechne, type Geschichte } from './spezialBaukasten';

export const GESCHICHTEN_TERMSTADT: Readonly<Record<string, Geschichte>> = {
  'termstadt-herr-ziffer': {
    titel: 'Das schnellste Gerücht der Stadt',
    einleitung: 'Auf dem Pausenhof heißt es, morgen sei schulfrei. Das stimmt nicht! Heute früh wusste es erst ein einziges Kind. Wie viele Kinder haben es in der fünften Pause neu gehört?',
    schritte: [
      frag('npc-ts-schulzentrum', 'Frag Hausmeister Herrn Schlüsselbund, wie sich das Gerücht verbreitet.', 'Jedes Kind, das es neu hört, erzählt es in der nächsten Pause genau drei Kindern, die es noch nicht kennen. Fünf Pausen hatten wir heute. Dreimal fünf, also 15 Kinder. Halb so wild, oder?'),
      knobel('npc-ts-buchladen', 'M07-POT-01', 'Übe mit Buchhändlerin Frau Umschlag das Rechnen mit Potenzen.', 'Bei mir haben heute schon viel mehr als 15 Kinder nach Ferienbüchern gefragt! So viele Ferien gibt es gar nicht. Rechnest du zwei Potenzen mit mir?'),
      rechne('M07-POT-01 M07-POT-02', 'Berechne mit Herrn Ziffer, wie schnell sich das Gerücht verbreitet.', 'Dreimal fünf? Aber jede Pause erzählen doch mehr Kinder davon! Erst eine Aufgabe zum Aufwärmen, dann holen wir das Gerücht ein.', ['ts-geruecht']),
    ],
    finale: ['In jeder Pause sind es dreimal so viele wie in der Pause davor: 3, 9, 27, 81. In der fünften Pause hören es 3 hoch 5 Kinder neu. Das sind 243 und nicht 15!', 'Dann drehe ich den Spieß um: Noch heute ruft jeder drei andere an und sagt, dass morgen doch Schule ist. Das wirkt genauso schnell.'],
    abschluss: 'Das schnellste Gerücht der Stadt: Mit Potenzen eingeholt!',
    rueckblick: 'In jeder Pause hörten dreimal so viele Kinder ein Gerücht neu wie in der Pause davor. In der fünften Pause hörten es 3 hoch 5, also 243 Kinder neu.',
  },
  'termstadt-frau-mass': {
    titel: 'Der Fleck auf dem Mond',
    einleitung: 'In der Sternwarte herrscht Aufregung: Auf dem Mond ist seit heute Nacht ein riesiger dunkler Fleck zu sehen! Ich glaube erst daran, wenn ich ihn gemessen habe.',
    schritte: [
      frag('npc-ts-sternwarte', 'Frag Astronom Herrn Komet nach seiner Entdeckung.', 'Ein Krater, so groß wie ein ganzes Land! Seltsam ist nur: Drehe ich das Fernrohr zu einem Stern, wandert der Fleck einfach mit.'),
      knobel('npc-ts-aussichtsturm', 'M07-ZEH-01', 'Vergleiche mit Turmwart Herrn Ausblick Vorsilben und Zehnerpotenzen.', 'Durch mein Fernglas ist der Mond blitzsauber. Vielleicht ist der Fleck gar nicht dort oben? Für Riesiges und für Winziges brauchst du die passenden Vorsilben.'),
      rechne('M07-ZEH-01 M07-ZEH-02', 'Rechne mit Frau Maß die Größe des Flecks um.', 'Der Fleck wandert mit? Dann sitzt er im Fernrohr! Auf der Linse am Okular habe ich einen Punkt gemessen. Was so klein ist, steht in meiner Liste in Mikrometern. Erst umrechnen, dann putzen!', ['ts-fleck']),
    ],
    finale: ['0,05 Millimeter mal 1000, das sind 50 Mikrometer. In meiner Liste steht daneben: Staubkorn! Es klebte auf der Linse, nicht auf dem Mond.', 'Der Mond ist rund 384 000 Kilometer entfernt, also 3,84 mal 10 hoch 5 Kilometer. Das Staubkorn war deutlich näher.'],
    abschluss: 'Der Fleck auf dem Mond: Einmal wischen, Rätsel gelöst!',
    rueckblick: 'Ein dunkler Fleck auf dem Mond war in Wirklichkeit ein Staubkorn von 50 Mikrometern auf der Linse des Fernrohrs.',
  },
  'termstadt-herr-pfeil': {
    titel: 'Das verirrte Klavier',
    einleitung: 'Ein Klavier sollte über den Speditionshof geschoben werden, vom Punkt (1 | 2) aus mit dem Vektor, der die Koordinaten 4 und 1 hat. Eine Einheit ist ein Meter. Jetzt steht es ganz woanders, und dort regnet es!',
    schritte: [
      frag('npc-ts-spedition', 'Frag Disponentin Frau Fracht nach dem Klavier.', 'Auf dem Zettel standen eine 4 und eine 1. Der Fahrer hat das Klavier 1 nach rechts und 4 nach oben geschoben. Oder war es andersherum gemeint?'),
      knobel('npc-ts-gueterhalle', 'M07-PAR-01', 'Bestimme mit Vorarbeiterin Frau Gabel, wohin das Klavier gehört.', 'Bei uns steht das Klavier auch nicht. Erst ein Beispiel zum Verschieben, dann rechnest du mir aus, wohin es eigentlich sollte. Dort räume ich schon einmal frei.', ['ts-klavier-ziel']),
      rechne('M07-PAR-01 M07-VEK-01 M07-VEK-02', 'Finde mit Herrn Pfeil den Vektor, der das Klavier ans Ziel bringt.', 'Vertauschte Koordinaten! Das ist mir auch schon passiert, mit einem Schrank voller Teller. Jetzt brauchen wir nur noch einen Vektor: von der falschen Stelle zur richtigen.', ['ts-klavier-rueck']),
    ],
    finale: ['Richtig wäre (1 + 4 | 2 + 1), also der Punkt (5 | 3). Der Fahrer landete bei (1 + 1 | 2 + 4), also (2 | 6).', 'Von (2 | 6) nach (5 | 3) hilft der Vektor mit den Koordinaten 3 und −3: 3 nach rechts und 3 nach unten. Das Klavier steht im Trockenen!'],
    abschluss: 'Das verirrte Klavier: Es steht richtig und klingt fast richtig!',
    rueckblick: 'Beim Verschieben eines Klaviers wurden die Koordinaten des Vektors vertauscht. Der Vektor mit den Koordinaten 3 und −3 brachte es an die richtige Stelle.',
  },
  'termstadt-frau-kubik': {
    titel: 'Viel zu viel Segel',
    einleitung: 'Die Werft braucht ein dreieckiges Segel. Ich habe den Bauplan mit zwei Vektoren gezeichnet. Geliefert wurde so viel Stoff, dass man das Schiff darin einwickeln könnte!',
    schritte: [
      frag('npc-ts-werft', 'Frag Schiffbauerin Frau Spant nach dem Segel.', 'Im Plan stehen zwei Vektoren mit den Koordinaten 6 und 1 sowie 2 und 5, alles in Metern. Ich habe die Determinante berechnet und genau so viele Quadratmeter Stoff bestellt. Was ist daran falsch?'),
      knobel('npc-ts-bootshaus', 'M07-DET-01', 'Berechne mit Bootswart Herrn Riemen, wie viel Stoff bestellt wurde.', 'Der Stoff liegt jetzt bei mir über allen Booten, und es schaut immer noch ein Zipfel heraus! Eine Aufgabe zur Probe, dann rechnen wir nach, wie viel Frau Spant bestellt hat.', ['ts-segel-stoff']),
      rechne('M07-DET-01', 'Berechne mit Frau Kubik, wie viel Stoff das Segel braucht.', 'Die Determinante hat Frau Spant richtig berechnet. Aber das Segel ist ein Dreieck! Hat sie da etwas vergessen? Noch ein Dreieck zum Üben, dann kommt das Segel.', ['ts-segel-dreieck']),
    ],
    finale: ['Beim Dreieck kommt vor die Determinante der Faktor ein Halb: Die Hälfte von 28 ist 14. Das Segel braucht nur 14 Quadratmeter Stoff!', 'Bestellt war genau doppelt so viel. Aus dem Rest nähen wir ein zweites Segel. Nichts wird verschwendet, jede Lücke wird genutzt!'],
    abschluss: 'Viel zu viel Segel: Jetzt hat das Schiff eines zum Wechseln!',
    rueckblick: 'Für ein Dreieckssegel wurden 28 statt 14 Quadratmeter Stoff bestellt. Der Faktor ein Halb vor der Determinante war vergessen worden.',
  },
  'termstadt-herr-winkel': {
    titel: 'Zwei Gleise, zwei Winkel',
    einleitung: 'Ein Zettel hängt am Bahnhof: „Gleise nicht parallel, bitte sperren!“ Jemand hat an beiden Gleisen einen Winkel gemessen, und die beiden sind verschieden groß. Das sehe ich mir genauer an.',
    schritte: [
      frag('npc-ts-bahnhof', 'Frag Fahrdienstleiter Herrn Takt nach der Messung.', 'Quer über beide Gleise liegt eine gerade Rohrleitung. Am ersten Gleis habe ich rechts von ihr gemessen. Am zweiten Gleis habe ich links von ihr gemessen, das waren 108 Grad, viel mehr als am ersten! Wieso, ist die Seite wichtig?'),
      knobel('npc-ts-lokschuppen', 'M07-WIN-01', 'Berechne mit Schlosserin Frau Kessel den fehlenden Winkel.', 'Rechts und links, das ist bei Schienen nicht dasselbe! Erst ein Bild zum Üben. Dann rechnest du aus, wie groß der Winkel am zweiten Gleis rechts von der Leitung ist.', ['ts-gleis-winkel']),
      rechne('M07-WIN-01 M07-WIN-02', 'Entscheide mit Herrn Winkel, ob der Zug fahren darf.', 'Er hat also zwei Winkel verglichen, die gar nicht an der gleichen Stelle liegen. Noch eine Aufgabe, dann bekommst du beide Messwerte und entscheidest: sperren oder nicht?', ['ts-gleis-urteil']),
    ],
    finale: ['Neben den 108 Grad liegt der Nebenwinkel: 180 Grad minus 108 Grad sind 72 Grad. Am ersten Gleis sind es an derselben Stelle auch 72 Grad!', 'Die Stufenwinkel sind gleich groß, also sind die Gleise parallel. Der Zug darf fahren. Mit zwanzig Minuten Verspätung, wie immer.'],
    abschluss: 'Zwei Gleise, zwei Winkel: Freie Fahrt!',
    rueckblick: 'Zwei Gleise schienen nicht parallel zu sein. Am zweiten Gleis war aber statt des Stufenwinkels sein Nebenwinkel gemessen worden. Beide Stufenwinkel hatten 72 Grad, die Gleise sind parallel.',
  },
  'termstadt-frau-zirkel': {
    titel: 'Die Schatzkarte ohne Kreuz',
    einleitung: 'Auf dem Dachboden des Burggasthofs lag eine alte Schatzkarte. Wo der Schatz liegt, ist nicht eingezeichnet. Darauf steht nur ein Satz über zwei Eichen und die Burg. Das ist eine Aufgabe für meinen Zirkel!',
    schritte: [
      frag('npc-ts-burggasthof', 'Lass dir von Wirtin Frau Knödel den Satz vorlesen.', 'Da steht: „Gleich weit von beiden Eichen und genau 40 Schritte vom Burgtor.“ Mein Mann hat schon den halben Garten umgegraben. Falscher Garten.'),
      knobel('npc-ts-aussichtsturm', 'M07-ORT-01', 'Suche mit Turmwart Herrn Ausblick nach Ortslinien.', 'Von hier oben sehe ich beide Eichen und das Burgtor, aber keinen Schatz. Welche Linie gehört zu „gleich weit“, und welche zu „genau 40 Schritte“?'),
      rechne('M07-ORT-01 M07-ORT-02', 'Finde mit Frau Zirkel heraus, wie viele Löcher ihr graben müsst.', 'Zu jeder Bedingung gehört eine Ortslinie. Wo sich beide treffen, wird gegraben. Frau Knödel fragt schon, wie viele Schaufeln sie holen soll. Eine Aufgabe zum Üben, dann sagst du es ihr!', ['ts-schatz']),
    ],
    finale: ['Gleich weit von beiden Eichen: Das ist die Mittelsenkrechte. Genau 40 Schritte vom Burgtor: Das ist ein Kreis. Bis zur Geraden sind es vom Burgtor nur 25 Schritte, also schneidet sie den Kreis in zwei Punkten.', 'Zwei Löcher also. Im ersten Loch war nichts. Im zweiten lag eine Kiste mit dem Rezept für die besten Knödel der Stadt!'],
    abschluss: 'Die Schatzkarte ohne Kreuz: Der zweite Schnittpunkt war es!',
    rueckblick: 'Eine Schatzkarte beschrieb eine Mittelsenkrechte und einen Kreis. Der Schatz lag an einem ihrer beiden Schnittpunkte.',
  },
  'termstadt-herr-unbekannt': {
    titel: 'Fach Nummer x',
    einleitung: 'Im Stadtarchiv ist ein Brief aufgetaucht, adressiert an „Fach Nummer x“. Das ist mein Lieblingsbuchstabe! Aber welches der vielen Fächer ist gemeint?',
    schritte: [
      frag('npc-ts-archiv', 'Lass dir von Archivarin Frau Register den Brief zeigen.', 'Auf der Rückseite steht ein Rätsel: „Nimm x mal drei und lege acht dazu, dann hast du fünfzig.“ Ich habe zwölftausend Schachteln. Ich mache bestimmt nicht alle auf!'),
      knobel('npc-ts-rathaus', 'M07-ALG-02', 'Löse mit Bürgermeister Herrn Klammer Gleichungen.', 'Der Brief trägt das alte Siegel der Stadt. Damals wurden hier alle Geheimnisse als Gleichung aufgeschrieben. Kannst du so etwas lösen?'),
      rechne('M07-ALG-01 M07-ALG-02 M07-ALG-03', 'Finde mit Herrn Unbekannt die Nummer des Fachs.', 'Ein Rätsel mit x, wunderbar! Man muss es nur in eine Gleichung übersetzen. Zum Aufwärmen nehmen wir etwas anderes, dann öffnest du das richtige Fach.', ['ts-fach']),
    ],
    finale: ['Aus dem Rätsel wird die Gleichung 3x + 8 = 50. Ich subtrahiere auf beiden Seiten 8: 3x = 42. Dann dividiere ich durch 3: x = 14.', 'In Fach 14 lag ein Gutschein für zwei Stück Kuchen, gültig bis 1912. Das Café löst ihn trotzdem ein!'],
    abschluss: 'Fach Nummer x: x ist 14 und schmeckt nach Kuchen!',
    rueckblick: 'Ein alter Brief nannte die Fachnummer als Gleichung: 3x + 8 = 50. Im Fach 14 lag ein Gutschein für Kuchen.',
  },
  'termstadt-frau-bruchmann': {
    titel: 'Ein Viertel aller Tassen',
    einleitung: 'Im Café fehlen Tassen! Die Kellnerin sagt, ein Viertel sei verschwunden. Heute Nachmittag kommen 30 Gäste, und jeder braucht eine Tasse. Reichen die übrigen Tassen dafür?',
    schritte: [
      frag('npc-ts-cafe', 'Frag Kellnerin Frau Löffel nach den fehlenden Tassen.', 'Neun Tassen sind weg. Das ist genau ein Viertel von allen, sagt meine Chefin. Wie viele es insgesamt waren, hat sie nicht gesagt. Typisch!'),
      knobel('npc-ts-kaufhaus', 'M07-ALG-04', 'Berechne mit Abteilungsleiter Herrn Rabatt, wie viele Tassen das Café hat.', 'Äh, die neun Tassen? Die stehen bei mir im Schaufenster, nur geliehen! Das Café hat doch bestimmt genug. Eine Gleichung zum Üben, dann rechne mir vor, wie viele es sind. Nächste Woche bringe ich meine zurück!', ['ts-tassen-alle']),
      rechne('M07-ALG-04', 'Prüfe mit Frau Bruchmann, ob die Tassen für alle Gäste reichen.', 'Nächste Woche? Die Gäste kommen heute! Noch eine schnelle Gleichung, dann schauen wir, ob alle etwas zu trinken bekommen.', ['ts-tassen-fehlen']),
    ],
    finale: ['Ein Viertel von x ist 9. Ich multipliziere mit 4: x = 36. Es gibt also insgesamt 36 Tassen.', '36 minus 9 sind 27 Tassen. Für 30 Gäste sind das 3 Tassen zu wenig! Herr Rabatt trägt seine neun Tassen jetzt persönlich zurück. Vorsichtig!'],
    abschluss: 'Ein Viertel aller Tassen: Alle 36 sind wieder da!',
    rueckblick: 'Neun fehlende Tassen waren ein Viertel des Bestands. Von 36 Tassen blieben nur 27, zu wenig für 30 Gäste.',
  },
  'termstadt-herr-komma': {
    titel: 'Zwanzig rauf, zwanzig runter',
    einleitung: 'Das Kaufhaus hat einen Rucksack erst um 20 Prozent teurer und dann um 20 Prozent billiger gemacht. „Kostet wieder dasselbe“, steht am Regal. Das prüfe ich nach!',
    schritte: [
      frag('npc-ts-kaufhaus', 'Frag Abteilungsleiter Herrn Rabatt nach dem Rucksack.', 'Vorher kostete er 50 Euro. Zwanzig Prozent rauf, zwanzig Prozent runter, das hebt sich auf! Nur die Kasse zeigt etwas anderes an. Die ist wohl kaputt.'),
      knobel('npc-ts-sparkasse', 'M07-PRO-01', 'Berechne mit Kassiererin Frau Heller den Preis nach der Erhöhung.', 'Kaputte Kassen gibt es selten. Meistens hat sich jemand verrechnet! Eine Aufgabe zur Probe, dann nehmen wir uns den Rucksack vor. Zuerst wurde er teurer.', ['ts-rucksack-teurer']),
      rechne('M07-PRO-01', 'Berechne mit Herrn Komma, was der Rucksack jetzt kostet.', 'Zwanzig Prozent wovon? Das ist hier die Frage. Noch ein Preisschild zum Üben, dann rechnest du aus, was die Kasse anzeigen muss.', ['ts-rucksack-ende']),
    ],
    finale: ['50 Euro plus 20 Prozent sind 60 Euro. Der zweite Schritt bezieht sich auf 60 Euro, und 20 Prozent davon sind 12 Euro.', '60 minus 12 sind 48 Euro. Die Kasse hatte recht, und der Rucksack ist 2 Euro billiger als am Anfang!'],
    abschluss: 'Zwanzig rauf, zwanzig runter: 48 Euro und kein Cent mehr!',
    rueckblick: 'Ein Preis stieg um 20 Prozent und sank dann um 20 Prozent. Aus 50 Euro wurden 48 Euro, weil sich der Grundwert geändert hatte.',
  },
  'termstadt-herr-zins': {
    titel: 'Zu viel Geld auf dem Sparbuch',
    einleitung: 'Ein Hotelgast hat vor genau einem Jahr 500 Euro auf ein Sparbuch gelegt. Jetzt steht dort mehr, als er eingezahlt hat! Er vermutet einen Fehler und möchte das Geld unbedingt zurückgeben.',
    schritte: [
      frag('npc-ts-hotel', 'Frag Empfangschefin Frau Kissen nach dem ehrlichen Gast.', 'Der Herr hat die ganze Nacht nicht geschlafen, trotz drei Kissen. Dabei hat er das ganze Jahr nichts eingezahlt und nichts abgehoben. „Da ist zu viel Geld auf meinem Sparbuch, das gehört mir nicht!“, hat er gerufen.'),
      knobel('npc-ts-sparkasse', 'M07-ZIN-01', 'Berechne mit Kassiererin Frau Heller Zinsen.', 'Zu viel? Bei uns verschwindet nichts, und es kommt auch nichts einfach dazu. Auf dem Sparbuch steht ein Zinssatz von 2 Prozent. Rechnen wir zusammen!'),
      rechne('M07-ZIN-01', 'Berechne mit Herrn Zins, welcher Betrag auf dem Sparbuch stehen muss.', 'Endlich einmal jemand, der Geld zurückgeben will! Eine Rechnung zum Aufwärmen, dann prüfst du sein Sparbuch. Steht dort wirklich zu viel?', ['ts-sparbuch']),
    ],
    finale: ['Das Kapital ist 500 Euro, der Zinssatz 2 Prozent. 2 Prozent davon sind 10 Euro Jahreszinsen. Zusammen müssen es 510 Euro sein, und genau das steht auf dem Sparbuch!', 'Es ist kein Fehler: Mit den Zinsen bezahlt ihn die Sparkasse dafür, dass sie ein Jahr lang mit seinem Geld arbeiten durfte. Die 10 Euro gehören ihm! Er hat sich so gefreut, dass er allen im Hotel ein Frühstück ausgegeben hat. Das hat 40 Euro gekostet.'],
    abschluss: 'Zu viel Geld auf dem Sparbuch: Es waren die Zinsen!',
    rueckblick: 'Ein Gast hielt 10 Euro auf seinem Sparbuch für einen Fehler. Es waren die Jahreszinsen: 2 Prozent von 500 Euro. Zusammen sind das 510 Euro, und sie gehören ihm.',
  },
  'termstadt-frau-kehrwert': {
    titel: 'Ein Lastwagen fehlt',
    einleitung: 'Für die Baustelle sollten 4 Lastwagen je 6-mal fahren, dann wäre der ganze Sand da. Auf jeden Lastwagen passt gleich viel. Heute ist aber einer kaputt. Wie oft müssen die anderen drei nun fahren?',
    schritte: [
      frag('npc-ts-containerlager', 'Frag Lagerchef Herrn Stapel nach dem neuen Fahrplan.', 'Ein Lastwagen weniger, also auch weniger Fahrten! Ich habe jedem nur 4 bis 5 Fahrten aufgeschrieben. Seltsam ist nur, dass jetzt noch ein Berg Sand übrig ist.'),
      knobel('npc-ts-spedition', 'M07-IND-01', 'Ergänze mit Disponentin Frau Fracht Tabellen.', 'Weniger Lastwagen und weniger Fahrten? Dann bleibt doch Sand liegen! Wir füllen erst einmal zwei Tabellen aus.'),
      rechne('M07-IND-01 M07-IND-02', 'Berechne mit Frau Kehrwert den neuen Fahrplan.', 'Weniger Lastwagen, aber gleich viel Sand! Was heißt das für jeden einzelnen? Eine Aufgabe zum Üben, dann schreibst du den Plan neu.', ['ts-lastwagen']),
    ],
    finale: ['4 mal 6 sind 24 Fahrten insgesamt. Bei 3 Lastwagen muss jeder 24 durch 3, also 8-mal fahren.', 'Der Sand ist da und die Baustelle läuft wieder. Und die Fahrer möchten heute bitte kein Schüttgut mehr sehen.'],
    abschluss: 'Ein Lastwagen fehlt: Acht Fahrten für jeden!',
    rueckblick: 'Drei statt vier Lastwagen sollten die gleiche Menge Sand fahren. Das Produkt blieb bei 24 Fahrten, also fuhr jeder 8-mal.',
  },
  'termstadt-frau-zufall': {
    titel: 'Hundert im Schnitt',
    einleitung: 'Am Stadion hängt ein Plakat: „Durchschnittlich 100 Zuschauer pro Spiel!“ Ich war aber schon oft dort und saß fast allein. Traue keinem Plakat, das du nicht nachgerechnet hast!',
    schritte: [
      frag('npc-ts-stadion', 'Frag Stadionwartin Frau Anpfiff nach den Zuschauerzahlen.', 'Fünf Spiele hatten wir: 40, 46, 40, 54 und 320 Zuschauer. Beim letzten Spiel gab es Limo umsonst. Der Schnitt stimmt, ehrlich!'),
      knobel('npc-ts-sporthalle', 'M07-DAT-01', 'Untersuche mit Sportlehrerin Frau Reck die Zuschauerzahlen.', 'Ein einziger Riesensprung macht noch keinen guten Weitspringer. Erst eine Datenreihe zum Üben, dann schauen wir, wie weit die Zuschauerzahlen auseinanderliegen.', ['ts-stadion-spannweite']),
      rechne('M07-DAT-01 M07-DAT-02', 'Berechne mit Frau Zufall den Durchschnitt ohne das Limo-Spiel.', 'Ein Ausreißer also! Das habe ich mir gedacht. Und wie viele kommen im Schnitt, wenn es keine Limo umsonst gibt? Noch eine Aufgabe, dann schreiben wir ein ehrliches Plakat.', ['ts-stadion-schnitt']),
    ],
    finale: ['Zwischen 40 und 320 liegen 280 Zuschauer! Alle fünf Spiele zusammen: 500 geteilt durch 5 sind 100. Gerechnet ist das Plakat richtig! Aber ohne das Limo-Spiel sind es 180 geteilt durch 4, also nur 45.', 'Ein einziger Ausreißer hat den Durchschnitt mehr als verdoppelt. Auf dem neuen Plakat steht: „Bei uns findest du immer einen Platz!“'],
    abschluss: 'Hundert im Schnitt: Der Ausreißer ist enttarnt!',
    rueckblick: 'Ein Stadion warb mit durchschnittlich 100 Zuschauern. Ein einziges Spiel hatte 320, die vier anderen im Durchschnitt nur 45.',
  },
};
