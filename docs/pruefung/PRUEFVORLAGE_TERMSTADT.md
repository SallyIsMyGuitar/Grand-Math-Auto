# Prüfvorlage: Gebäude, Orte und Spezialmissionen in Termstadt

> **Seit 28.12.2026 überholt (QM-1):** Dialoge, Titel und Aufgaben wurden überarbeitet. Die aktuelle Fassung mit Kernaufgaben steht in [`PRUEFVORLAGE_KERNAUFGABEN.md`](PRUEFVORLAGE_KERNAUFGABEN.md) und ist noch nicht fachlich freigegeben. Der Text unten zeigt den früher abgenommenen Stand.

**Status:** Aufträge und Spezialmissionen **abgenommen** (LA-F1, 23.12.2026); Räume, Orte und Begrüßungen sind davon nicht umfasst. Erzeugt aus `src/missions/spezialTermstadt.ts`, `src/interiors/orteTermstadt.ts` und `src/progress/orteWelten.ts`; maßgeblich ist der Code. Beispielaufgaben mit Lösungen: `node scripts/pruefvorlage.mjs <ordner> <rezept-id>`.

## Spezialmissionen

### Herr Ziffer: „Das schnellste Gerücht der Stadt“

**Einleitung:** Auf dem Pausenhof heißt es, morgen sei schulfrei. Das stimmt nicht! Heute früh wusste es erst ein einziges Kind. Wie viele Kinder haben es in der fünften Pause neu gehört?

1. Frag Hausmeister Herrn Schlüsselbund, wie sich das Gerücht verbreitet. (Hausmeister Herr Schlüsselbund (Schulzentrum))  
   „Jeder, der es neu hört, erzählt es in der nächsten Pause genau drei anderen. Fünf Pausen hatten wir heute. Dreimal fünf, also 15 Kinder. Halb so wild, oder?“
2. Übe mit Buchhändlerin Frau Umschlag das Rechnen mit Potenzen. (Buchhändlerin Frau Umschlag (Buchladen)) – 2 Aufgaben aus M07-POT-01  
   „Bei mir haben heute schon viel mehr als 15 Kinder nach Ferienbüchern gefragt! Da steckt eine Potenz dahinter. Rechnest du zwei mit mir?“
3. Prüfe mit Herrn Ziffer die Potenzen. (Herr Ziffer) – 2 Aufgaben aus M07-POT-01, M07-POT-02  
   „Drei, dann neun, dann siebenundzwanzig. Das wächst ja in jeder Pause! Wir rechnen in Ruhe weiter.“

**Finale:** In der fünften Pause hören es 3 hoch 5 Kinder neu. Das sind 243 und nicht 15! Dann drehe ich den Spieß um: Ab morgen erzählt jeder drei anderen, dass doch Schule ist. Das wirkt genauso schnell.

**Rückblick:** Ein Gerücht verdreifachte sich in jeder Pause. In der fünften Pause hörten es 3 hoch 5, also 243 Kinder neu.

### Frau Maß: „Der Fleck auf dem Mond“

**Einleitung:** In der Sternwarte herrscht Aufregung: Auf dem Mond ist seit heute Nacht ein riesiger dunkler Fleck zu sehen! Ich glaube erst daran, wenn ich ihn gemessen habe.

1. Frag Astronom Herrn Komet nach seiner Entdeckung. (Astronom Herr Komet (Sternwarte))  
   „Ein Krater, so groß wie ein ganzes Land! Seltsam ist nur: Drehe ich das Fernrohr zu einem Stern, wandert der Fleck einfach mit.“
2. Vergleiche mit Turmwart Herrn Ausblick Vorsilben und Zehnerpotenzen. (Turmwart Herr Ausblick (Aussichtsturm)) – 2 Aufgaben aus M07-ZEH-01  
   „Durch mein Fernglas ist der Mond blitzsauber. Vielleicht ist der Fleck nicht riesig, sondern winzig? Dafür brauchst du die passenden Vorsilben.“
3. Ordne mit Frau Maß große und kleine Größen. (Frau Maß) – 2 Aufgaben aus M07-ZEH-01, M07-ZEH-02  
   „Der Fleck wandert mit dem Fernrohr mit? Dann habe ich einen Verdacht. Erst rechnen, dann putzen!“

**Finale:** Es war ein Staubkorn auf der Linse! Es ist 0,05 Millimeter groß, das sind 50 Mikrometer. Der Mond ist rund 384 000 Kilometer entfernt, also 3,84 mal 10 hoch 5 Kilometer. Das Staubkorn war deutlich näher.

**Rückblick:** Ein dunkler Fleck auf dem Mond war in Wirklichkeit ein Staubkorn von 50 Mikrometern auf der Linse des Fernrohrs.

### Herr Pfeil: „Das verirrte Klavier“

**Einleitung:** Ein Klavier sollte über den Speditionshof geschoben werden, vom Punkt (1 | 2) aus mit dem Vektor (4 | 1). Jetzt steht es ganz woanders, und dort regnet es!

1. Frag Disponentin Frau Fracht nach dem Klavier. (Disponentin Frau Fracht (Spedition))  
   „Auf dem Zettel standen eine 4 und eine 1. Der Fahrer hat das Klavier 1 nach rechts und 4 nach oben geschoben. Oder war es andersherum gemeint?“
2. Übe mit Vorarbeiterin Frau Gabel Verschiebungen. (Vorarbeiterin Frau Gabel (Güterhalle)) – 2 Aufgaben aus M07-PAR-01  
   „Bei uns steht das Klavier auch nicht. Zeig mir an zwei Beispielen, wie ihr verschiebt, dann finden wir die richtige Stelle.“
3. Rechne mit Herrn Pfeil die Vektoren nach. (Herr Pfeil) – 2 Aufgaben aus M07-PAR-01, M07-VEK-01, M07-VEK-02  
   „Vertauschte Koordinaten! Das ist mir auch schon passiert, mit einem Schrank voller Teller. Rechnen wir nach.“

**Finale:** Richtig wäre (1 + 4 | 2 + 1), also der Punkt (5 | 3). Der Fahrer landete bei (1 + 1 | 2 + 4), also (2 | 6). Von (2 | 6) nach (5 | 3) hilft der Vektor (3 | −3): 3 nach rechts und 3 nach unten. Das Klavier steht im Trockenen!

**Rückblick:** Beim Verschieben eines Klaviers wurden die Koordinaten des Vektors vertauscht. Der Vektor (3 | −3) brachte es an die richtige Stelle.

### Frau Kubik: „Doppelt so viel Segel“

**Einleitung:** Die Werft braucht ein dreieckiges Segel. Ich habe den Bauplan mit zwei Vektoren gezeichnet. Geliefert wurde so viel Stoff, dass man das Schiff darin einwickeln könnte!

1. Frag Schiffbauerin Frau Spant nach dem Segel. (Schiffbauerin Frau Spant (Werft))  
   „Im Plan stehen die Vektoren (6 | 1) und (2 | 5), alles in Metern. Die Determinante ist 28, also habe ich 28 Quadratmeter bestellt. Was ist daran falsch?“
2. Rechne mit Bootswart Herrn Riemen Determinanten. (Bootswart Herr Riemen (Bootshaus)) – 2 Aufgaben aus M07-DET-01  
   „Die Hälfte des Stoffs liegt jetzt bei mir über den Booten. Wie war das noch mit Determinante und Dreieck? Zeig es mir an zwei Beispielen.“
3. Berechne mit Frau Kubik Dreiecke mit der Determinante. (Frau Kubik) – 2 Aufgaben aus M07-DET-01  
   „Die Determinante stimmt, 6 mal 5 minus 1 mal 2 ist 28. Aber zu welcher Figur gehört dieser Wert? Rechnen wir weiter.“

**Finale:** 28 Quadratmeter hat das Parallelogramm. Das Dreieck ist genau die Hälfte davon, also 14 Quadratmeter. Und aus dem Rest nähen wir ein zweites Segel. Nichts wird verschwendet, jede Lücke wird genutzt!

**Rückblick:** Für ein Dreieckssegel wurden 28 statt 14 Quadratmeter Stoff bestellt. Der Faktor ein Halb vor der Determinante war vergessen worden.

### Herr Winkel: „Zwei Gleise, zwei Winkel“

**Einleitung:** Ein Zettel hängt am Bahnhof: „Gleise nicht parallel, bitte sperren!“ Jemand hat am ersten Gleis 72 Grad gemessen und am zweiten 108 Grad. Das sehe ich mir genauer an.

1. Frag Fahrdienstleiter Herrn Takt nach der Messung. (Fahrdienstleiter Herr Takt (Bahnhof))  
   „Quer über beide Gleise liegt eine gerade Rohrleitung. Am ersten Gleis habe ich rechts von ihr gemessen, am zweiten links. Wieso, ist das wichtig?“
2. Übe mit Schlosserin Frau Kessel Winkel an Parallelen. (Schlosserin Frau Kessel (Lokschuppen)) – 2 Aufgaben aus M07-WIN-01  
   „Rechts und links, das ist bei Schienen nicht dasselbe! Schau mit mir zwei Bilder an. Welche Winkel gehören wirklich zusammen?“
3. Prüfe mit Herrn Winkel weitere Winkel. (Herr Winkel) – 2 Aufgaben aus M07-WIN-01, M07-WIN-02  
   „Er hat also zwei Winkel verglichen, die gar nicht an der gleichen Stelle liegen. Zwei Aufgaben noch, dann entscheiden wir.“

**Finale:** Neben den 108 Grad liegt der Nebenwinkel: 180 Grad minus 108 Grad sind 72 Grad. Das ist der Stufenwinkel zum ersten Gleis! Die Stufenwinkel sind gleich groß, also sind die Gleise parallel. Der Zug darf fahren. Mit zwanzig Minuten Verspätung, wie immer.

**Rückblick:** Zwei Gleise schienen nicht parallel zu sein. Statt des Stufenwinkels war aber der Nebenwinkel gemessen worden, beide Stufenwinkel hatten 72 Grad.

### Frau Zirkel: „Zwei Kreuze auf der Karte“

**Einleitung:** Auf dem Dachboden des Burggasthofs lag eine alte Schatzkarte. Kein Kreuz ist darauf, nur ein Satz über zwei Eichen und die Burg. Das ist eine Aufgabe für meinen Zirkel!

1. Lass dir von Wirtin Frau Knödel den Satz vorlesen. (Wirtin Frau Knödel (Burggasthof))  
   „Da steht: „Gleich weit von beiden Eichen und genau 40 Schritte vom Burgtor.“ Mein Mann hat schon den halben Garten umgegraben. Falscher Garten.“
2. Suche mit Turmwart Herrn Ausblick nach Ortslinien. (Turmwart Herr Ausblick (Aussichtsturm)) – 2 Aufgaben aus M07-ORT-01  
   „Von hier oben sehe ich beide Eichen und das Burgtor. Aber welche Linie gehört zu „gleich weit“, und welche zu „genau 40 Schritte“?“
3. Untersuche mit Frau Zirkel Ortslinien und Kreise. (Frau Zirkel) – 2 Aufgaben aus M07-ORT-01, M07-ORT-02  
   „Zwei Bedingungen, zwei Ortslinien. Wo sie sich schneiden, wird gegraben. Vorher üben wir noch.“

**Finale:** Gleich weit von beiden Eichen: Das ist die Mittelsenkrechte. Genau 40 Schritte vom Burgtor: Das ist ein Kreis. Die Gerade schneidet den Kreis in zwei Punkten. Im ersten Loch war nichts. Im zweiten lag eine Kiste mit dem Rezept für die besten Knödel der Stadt!

**Rückblick:** Eine Schatzkarte beschrieb eine Mittelsenkrechte und einen Kreis. Der Schatz lag an einem ihrer beiden Schnittpunkte.

### Herr Unbekannt: „Fach Nummer x“

**Einleitung:** Im Stadtarchiv ist ein Brief aufgetaucht, adressiert an „Fach Nummer x“. Das ist mein Lieblingsbuchstabe! Aber welches der vielen Fächer ist gemeint?

1. Lass dir von Archivarin Frau Register den Brief zeigen. (Archivarin Frau Register (Stadtarchiv))  
   „Auf der Rückseite steht ein Rätsel: „Nimm x mal drei und lege acht dazu, dann hast du fünfzig.“ Ich habe zwölftausend Schachteln. Ich mache bestimmt nicht alle auf!“
2. Löse mit Bürgermeister Herrn Klammer Gleichungen. (Bürgermeister Herr Klammer (Rathaus)) – 2 Aufgaben aus M07-ALG-02  
   „Der Brief trägt das alte Siegel der Stadt. Damals wurden hier alle Geheimnisse als Gleichung aufgeschrieben. Kannst du so etwas lösen?“
3. Rechne mit Herrn Unbekannt Terme und Gleichungen. (Herr Unbekannt) – 2 Aufgaben aus M07-ALG-01, M07-ALG-02, M07-ALG-03  
   „Drei x plus acht gleich fünfzig. Wunderbar! Zum Aufwärmen nehmen wir zwei andere, dann öffnen wir das Fach.“

**Finale:** 3x + 8 = 50. Ich subtrahiere auf beiden Seiten 8: 3x = 42. Dann dividiere ich durch 3: x = 14. In Fach 14 lag ein Gutschein für zwei Stück Kuchen, gültig bis 1912. Das Café löst ihn trotzdem ein!

**Rückblick:** Ein alter Brief nannte die Fachnummer als Gleichung: 3x + 8 = 50. Im Fach 14 lag ein Gutschein für Kuchen.

### Frau Bruchmann: „Ein Viertel aller Tassen“

**Einleitung:** Im Café fehlen Tassen! Die Kellnerin sagt, ein Viertel sei verschwunden. Heute Nachmittag kommen 30 Gäste. Reichen die übrigen Tassen dafür?

1. Frag Kellnerin Frau Löffel nach den fehlenden Tassen. (Kellnerin Frau Löffel (Café an der Steinbrücke))  
   „Neun Tassen sind weg. Das ist genau ein Viertel von allen, sagt meine Chefin. Wie viele es insgesamt waren, hat sie nicht gesagt. Typisch!“
2. Sprich mit Abteilungsleiter Herrn Rabatt über die Tassen. (Abteilungsleiter Herr Rabatt (Kaufhaus)) – 2 Aufgaben aus M07-ALG-04  
   „Äh, die neun Tassen? Die stehen bei mir im Schaufenster, nur geliehen! Hilf mir bei zwei Gleichungen mit Brüchen, dann bringe ich sie nächste Woche zurück.“
3. Löse mit Frau Bruchmann Gleichungen mit Brüchen. (Frau Bruchmann) – 2 Aufgaben aus M07-ALG-04  
   „Nächste Woche? Die Gäste kommen heute! Rechnen wir schnell, wie viele Tassen im Café geblieben sind.“

**Finale:** Ein Viertel von x ist 9. Ich multipliziere mit 4: x = 36. Es gibt also insgesamt 36 Tassen. 36 minus 9 sind 27 Tassen, das reicht nicht für 30 Gäste. Herr Rabatt trägt seine neun Tassen jetzt persönlich zurück. Vorsichtig!

**Rückblick:** Neun fehlende Tassen waren ein Viertel des Bestands. Von 36 Tassen blieben nur 27, zu wenig für 30 Gäste.

### Herr Komma: „Zwanzig rauf, zwanzig runter“

**Einleitung:** Das Kaufhaus hat einen Rucksack erst um 20 Prozent teurer und dann um 20 Prozent billiger gemacht. „Kostet wieder dasselbe“, steht am Regal. Das prüfe ich nach!

1. Frag Abteilungsleiter Herrn Rabatt nach dem Rucksack. (Abteilungsleiter Herr Rabatt (Kaufhaus))  
   „Vorher kostete er 50 Euro. Zwanzig Prozent rauf, zwanzig Prozent runter, das hebt sich auf! Nur die Kasse zeigt etwas anderes an. Die ist wohl kaputt.“
2. Berechne mit Kassiererin Frau Heller neue Preise. (Kassiererin Frau Heller (Bank)) – 2 Aufgaben aus M07-PRO-01  
   „Kaputte Kassen gibt es selten. Meistens ist es der Grundwert! Rechne mit mir zwei Preisänderungen nach.“
3. Prüfe mit Herrn Komma weitere Preisschilder. (Herr Komma) – 2 Aufgaben aus M07-PRO-01  
   „Zwanzig Prozent wovon? Das ist hier die Frage. Zwei Preisschilder noch, dann weiß ich es genau.“

**Finale:** 50 Euro plus 20 Prozent sind 60 Euro. Der zweite Schritt bezieht sich auf 60 Euro, und 20 Prozent davon sind 12 Euro. 60 minus 12 sind 48 Euro. Die Kasse hatte recht, und der Rucksack ist 2 Euro billiger als am Anfang!

**Rückblick:** Ein Preis stieg um 20 Prozent und sank dann um 20 Prozent. Aus 50 Euro wurden 48 Euro, weil sich der Grundwert geändert hatte.

### Herr Zins: „Zehn Euro zu viel“

**Einleitung:** Ein Hotelgast hat vor genau einem Jahr 500 Euro auf ein Sparbuch gelegt. Jetzt stehen 510 Euro darauf. Er möchte die 10 Euro unbedingt zurückgeben!

1. Frag Empfangschefin Frau Kissen nach dem ehrlichen Gast. (Empfangschefin Frau Kissen (Hotel))  
   „Der Herr hat die ganze Nacht nicht geschlafen, trotz drei Kissen. „Zehn Euro zu viel, die gehören mir nicht!“, hat er gerufen.“
2. Berechne mit Kassiererin Frau Heller Zinsen. (Kassiererin Frau Heller (Bank)) – 2 Aufgaben aus M07-ZIN-01  
   „Zu viel? Bei uns verschwindet nichts, und es kommt auch nichts einfach dazu. Auf dem Sparbuch steht ein Zinssatz von 2 Prozent. Rechnen wir zusammen!“
3. Rechne mit Herrn Zins weitere Sparbücher durch. (Herr Zins) – 2 Aufgaben aus M07-ZIN-01  
   „Endlich einmal jemand, der Geld zurückgeben will! Zwei Rechnungen noch, dann kann ich ihn beruhigen.“

**Finale:** Das Kapital ist 500 Euro, der Zinssatz 2 Prozent. Die Jahreszinsen sind 2 Prozent von 500 Euro, also 10 Euro. Die 10 Euro gehören ihm! Er hat sich so gefreut, dass er allen im Hotel ein Frühstück ausgegeben hat. Das hat 40 Euro gekostet.

**Rückblick:** Ein Gast hielt 10 Euro auf seinem Sparbuch für einen Fehler. Es waren die Jahreszinsen: 2 Prozent von 500 Euro.

### Frau Kehrwert: „Ein Lastwagen fehlt“

**Einleitung:** Für die Baustelle sollten 4 Lastwagen je 6-mal fahren, dann wäre der ganze Sand da. Heute ist aber einer kaputt. Wie oft müssen die anderen drei nun fahren?

1. Frag Lagerchef Herrn Stapel nach dem neuen Fahrplan. (Lagerchef Herr Stapel (Containerlager))  
   „Ein Lastwagen weniger, also auch weniger Fahrten! Ich habe jedem nur 4 bis 5 Fahrten aufgeschrieben. Seltsam ist nur, dass jetzt noch ein Berg Sand übrig ist.“
2. Ergänze mit Disponentin Frau Fracht Tabellen. (Disponentin Frau Fracht (Spedition)) – 2 Aufgaben aus M07-IND-01  
   „Weniger Lastwagen und weniger Fahrten? Dann bleibt doch Sand liegen! Wir füllen erst einmal zwei Tabellen aus.“
3. Rechne mit Frau Kehrwert zur indirekten Proportionalität. (Frau Kehrwert) – 2 Aufgaben aus M07-IND-01, M07-IND-02  
   „Je weniger Lastwagen, desto mehr Fahrten für jeden. Das Produkt bleibt gleich! Zwei Aufgaben, dann schreibe ich den Plan neu.“

**Finale:** 4 mal 6 sind 24 Fahrten insgesamt. Bei 3 Lastwagen muss jeder 24 durch 3, also 8-mal fahren. Der Sand ist da und die Baustelle läuft wieder. Und die Fahrer möchten heute bitte kein Schüttgut mehr sehen.

**Rückblick:** Drei statt vier Lastwagen sollten die gleiche Menge Sand fahren. Das Produkt blieb bei 24 Fahrten, also fuhr jeder 8-mal.

### Frau Zufall: „Hundert im Schnitt“

**Einleitung:** Am Stadion hängt ein Plakat: „Durchschnittlich 100 Zuschauer pro Spiel!“ Ich war aber schon oft dort und saß fast allein. Traue keinem Plakat, das du nicht nachgerechnet hast!

1. Frag Stadionwartin Frau Anpfiff nach den Zuschauerzahlen. (Stadionwartin Frau Anpfiff (Stadion))  
   „Fünf Spiele hatten wir: 40, 40, 45, 50 und 325 Zuschauer. Beim letzten Spiel gab es Limo umsonst. Der Schnitt stimmt, ehrlich!“
2. Untersuche mit Sportlehrerin Frau Reck Datenreihen. (Sportlehrerin Frau Reck (Sporthalle)) – 2 Aufgaben aus M07-DAT-01  
   „Ein einziger Riesensprung macht noch keinen guten Weitspringer. Schau mit mir zwei Datenreihen an und bestimme die Kenngrößen.“
3. Werte mit Frau Zufall weitere Daten aus. (Frau Zufall) – 2 Aufgaben aus M07-DAT-01, M07-DAT-02  
   „Ein Ausreißer also! Das habe ich mir gedacht. Zwei Aufgaben noch, dann schreiben wir ein ehrliches Plakat.“

**Finale:** Die Summe ist 500, geteilt durch 5 sind das 100. Gerechnet ist es richtig! Aber der Modalwert ist 40 und die Spannweite beträgt 285. Meistens kommen also etwa 40 Leute. Auf dem neuen Plakat steht: „Bei uns findest du immer einen Platz!“

**Rückblick:** Ein Stadion warb mit durchschnittlich 100 Zuschauern. Vier von fünf Spielen hatten höchstens 50, ein einziges dagegen 325.

## Betretbare Gebäude

Aufträge neu zusammengestellt am 24.12.2026 (AT-E5): je Person eine Aufgabenart aus 5/6 und eine aus Jahrgangsstufe 7. Abgenommen am 24.12.2026 (NG-F1).

| Gebäude | Person und Begrüßung | Gast | Auftrag (Familien, Niveau 1) |
| --- | --- | --- | --- |
| Rathaus | Bürgermeister Herr Klammer: Erst die Klammer, dann der Rest! So arbeitet diese Verwaltung seit hundert Jahren. | Bürgerin: Ich habe Wartenummer 87. Gerade wurde die 12 aufgerufen. | Der Haushalt der Stadt: Rechne mit ganzen Zahlen nach „Punkt vor Strich“. Löse Gleichungen in zwei Schritten. (M05-INT-03, M07-ALG-02) |
| Stadtarchiv | Archivarin Frau Register: Zwölftausend Schachteln, und jede hat ihre Nummer. Nur eine sucht seit Jahren ihr Regal. | Historiker: Im Jahr 1743 hat jemand auf den Rand geschrieben: „Rechnung stimmt nicht.“ Ich prüfe das gerade. | Akten und Platzhalter: Berechne Termwerte. Fasse gleichartige Terme zusammen. (M06-ALG-01, M07-ALG-01) |
| Kaufhaus | Abteilungsleiter Herr Rabatt: Drei Etagen voller Angebote! Rechne lieber nach, ob sie wirklich gut sind. | Kundin: Ich wollte nur Knöpfe kaufen. Das war vor zwei Stunden. | Angebote auf drei Etagen: Rechne mit Prozenten. Berechne Preise nach einer Erhöhung oder Senkung. (M06-PROP-03, M07-PRO-01) |
| Café an der Steinbrücke | Kellnerin Frau Löffel: Zwei Achtel vom Apfelkuchen oder ein Viertel? Die Gäste streiten jeden Tag darüber. | Gast: Ich nehme die Hälfte von der Hälfte. Und dann noch einmal. | Kuchen richtig teilen: Addiere und subtrahiere Brüche. Löse Gleichungen mit Brüchen und Dezimalzahlen. (M06-FRAC-02, M07-ALG-04) |
| Buchladen | Buchhändlerin Frau Umschlag: Krimis links, Sachbücher rechts und Mathebücher dort, wo es gemütlich ist. | Leser: Dieses Buch hat 312 Seiten. Ich bin auf Seite 311 und lese extra langsam. | Bücher im Paket: Rechne mit dem Dreisatz. Bestimme Modalwert und Spannweite. (M05-GRO-05, M07-DAT-01) |
| Stadtkirche | Kirchenführerin Frau Gewölbe: Der Turm lässt sich bei gutem Wetter vom Burgberg aus sehen. Bei Nebel muss man ihn sich vorstellen. | Besucher: Psst. Hier hallt jeder Schritt dreimal. | Maße der Stadtkirche: Arbeite mit dem Maßstab. Berechne Innenwinkel in Dreiecken und Vierecken. (M05-GRO-04, M07-WIN-02) |
| Sternwarte | Astronom Herr Komet: Heute Nacht wird es klar! Bis dahin zeichne ich Sterne in mein Gitter ein. | Schülerin: Der Große Wagen hat gar keine Räder. Ich bin enttäuscht. | Sterne und Zehnerpotenzen: Lies Koordinaten ab. Schreibe Zahlen mit Zehnerpotenzen. (M05-KOS-01, M07-ZEH-02) |
| Kuppel der Sternwarte | Technikerin Frau Okular: Du bist in der Kuppel! Das große Fernrohr dreht sich auf den Winkel genau. | Nachteule: Schuhu. (Die Eule hat hier eindeutig den besten Platz.) | Das große Fernrohr: Berechne Neben- und Scheitelwinkel. Bestimme Stufen- und Wechselwinkel. (M05-WIN-02, M07-WIN-01) |
| Aussichtsturm | Turmwart Herr Ausblick: Neunundneunzig Stufen! Die hundertste ist aus Kostengründen gestrichen worden. | Wanderer: Ich zähle meine Schritte. Ein Schritt ist etwa 75 Zentimeter lang. | Weitblick auf der Karte: Arbeite mit dem Maßstab. Verschiebe Punkte im Koordinatensystem. (M05-GRO-04, M07-PAR-01) |
| Burggasthof | Wirtin Frau Knödel: Vier Knödel brauchen acht Semmeln. Und heute kommen vierzig Gäste! | Stammgast: Mein Platz ist seit 1998 derselbe. Zwei Meter vom Ofen entfernt. | Knödel für alle: Rechne mit dem Dreisatz. Rechne mit indirekt proportionalen Zuordnungen. (M05-GRO-05, M07-IND-01) |
| Bahnhof | Fahrdienstleiter Herr Takt: Abfahrt, Ankunft, Umstieg. Auf meinem Plan ist jede Minute verplant. | Reisende: Mein Anschluss wartet nie. Heute bin ich zwanzig Minuten zu früh da. | Züge im Fahrplan: Rechne Größen in andere Einheiten um. Rechne mit indirekt proportionalen Zuordnungen. (M05-GRO-02, M07-IND-01) |
| Lokschuppen | Schlosserin Frau Kessel: Diese Dampflok fuhr zuletzt 1962. Die Räder sind trotzdem noch genau rund. | Eisenbahnfreund: Ich habe jede Schraube fotografiert. Es sind 4216 Bilder. | Schienen und Weichen: Rechne mit Größen. Bestimme Stufen- und Wechselwinkel. (M05-GRO-03, M07-WIN-01) |
| Güterhalle | Vorarbeiterin Frau Gabel: Kiste auf Kiste auf Kiste. Aber die Oberfläche muss noch beklebt werden! | Rangierer: Rückwärts fahren ist kein Problem. Man muss nur wissen, wo vorne ist. | Kisten und Schichtplan: Berechne den Oberflächeninhalt von Würfeln und Quadern. Rechne mit indirekt proportionalen Zuordnungen. (M06-GEO-06, M07-IND-01) |
| Bank | Kassiererin Frau Heller: Einzahlungen haben ein Plus, Auszahlungen ein Minus. Ordnung muss sein. | Kunde: Ich hebe zehn Euro ab. Und zahle sie gleich wieder ein. Ich mag den Automaten. | Kontostand und Zinsen: Addiere und subtrahiere ganze Zahlen. Berechne Jahreszinsen. (M05-INT-01, M07-ZIN-01) |
| Hotel | Empfangschefin Frau Kissen: Drei Kissenarten, vier Decken. Da kommen viele Möglichkeiten zusammen! | Gast: Ich suche Zimmer 24. Auf meinem Schlüssel steht aber „vier mal sechs“. | Kissen und Zimmerpreise: Bestimme die Anzahl der Möglichkeiten. Berechne Preise nach einer Erhöhung oder Senkung. (M05-KOM-01, M07-PRO-01) |
| Schulzentrum | Hausmeister Herr Schlüsselbund: Neue Böden für zwei Klassenzimmer. Miss lieber zweimal nach! | Schüler: In der Pause bin ich der Schnellste. Nach der Pause leider nicht. | Arbeiten im Schulzentrum: Berechne den Flächeninhalt von Rechtecken und Quadraten. Löse Sachaufgaben zur indirekten Proportionalität. (M05-GEO-02, M07-IND-02) |
| Stadion | Stadionwartin Frau Anpfiff: Tordifferenz plus sieben! Oder minus sieben? Die Tabelle hängt verkehrt herum. | Fan: Wir haben erst dreimal verloren. In diesem Monat. | Zahlen aus dem Stadion: Addiere und subtrahiere ganze Zahlen. Bestimme Modalwert und Spannweite. (M05-INT-01, M07-DAT-01) |
| Sporthalle | Sportlehrerin Frau Reck: Beim Weitsprung zählt jeder Zentimeter. Und jede gute Tabelle. | Turner: Der Handstand klappt. Nur das Aufhören noch nicht. | Ergebnisse vom Sportfest: Rechne Größen in andere Einheiten um. Bestimme Modalwert und Spannweite. (M05-GRO-02, M07-DAT-01) |
| Strandbad | Bademeister Herr Flosse: Das Wasser hat neunzehn Grad. Für Eisbären ist das zu warm. | Schwimmerin: Ich bin zwanzig Bahnen geschwommen. Danach habe ich zwanzig Pommes gegessen. | Grad und Abstände am See: Addiere und subtrahiere ganze Zahlen. Erkenne Ortslinien. (M05-INT-01, M07-ORT-01) |
| Bootshaus | Bootswart Herr Riemen: Ein Boot ist links wie rechts. Wenn nicht, fährt es im Kreis. | Ruderin: Eins und zwei und eins und zwei. Weiter muss ich nie zählen. | Boote und Kurse: Spiegle Punkte an einer Achse. Bestimme die Koordinaten von Vektoren. (M06-SYM-01, M07-VEK-01) |
| Spedition | Disponentin Frau Fracht: Fünf Pakete, drei Straßen, ein Fahrer. Das wird ein sportlicher Nachmittag. | Fahrer: Ich habe heute schon 180 Kilometer im Rückspiegel. | Touren und Lasten: Rechne mit Größen. Löse Sachaufgaben zur indirekten Proportionalität. (M05-GRO-03, M07-IND-02) |
| Containerlager | Lagerchef Herr Stapel: Jeder Container ist ein Quader. Ich träume schon in Quadern. | Kranfahrerin: Von oben sieht alles aus wie ein Farbkasten. | Container lackieren und versetzen: Berechne den Oberflächeninhalt von Würfeln und Quadern. Berechne Bildpunkte und Mittelpunkte. (M06-GEO-06, M07-VEK-02) |
| Wasserturm | Wasserwartin Frau Tropf: Oben im Tank ist Platz für viele Badewannen. Ich habe sie alle ausgerechnet. | Lehrling: Ich habe unten einen Hahn aufgedreht. War das falsch? | Wetter und Pumpen am Wasserturm: Lies Liniendiagramme ab. Löse Sachaufgaben zur indirekten Proportionalität. (M05-DAT-03, M07-IND-02) |
| Werft | Schiffbauerin Frau Spant: Der Rumpf besteht aus Dreiecken und Trapezen. Und aus sehr viel Farbe. | Matrose: Das Schiff heißt „Unsinkbar“. Wir testen das lieber im flachen Wasser. | Bleche für den Rumpf: Berechne den Flächeninhalt von Trapezen. Berechne Determinanten und Flächeninhalte von Dreiecken. (M06-GEO-03, M07-DET-01) |
| Fischhalle | Marktfrau Frau Flunder: Drei Kilo, vier Euro das Kilo. Die Möwen zahlen leider nie. | Koch: Heute gibt es Fischsuppe. Gestern gab es Fischsuppe. Morgen ist Überraschungstag. | Preise in der Fischhalle: Rechne mit dem Dreisatz. Berechne Preise nach einer Erhöhung oder Senkung. (M05-GRO-05, M07-PRO-01) |
| Geheimgang in der Stadtmauer | Mauerforscher Herr Fuge: Leise! Dieser Gang steht auf keinem Stadtplan. Ich zeichne ihn gerade erst. | Fledermaus: Fiep. (Sie hängt verkehrt herum und findet, dass du verkehrt herum stehst.) | Der Gang auf dem Papier: Arbeite mit dem Maßstab. Bestimme Stufen- und Wechselwinkel. (M05-GRO-04, M07-WIN-01) |
| Brückenkeller | Brückenmeisterin Frau Bogen: Über uns laufen die Leute zur Steinbrücke. Hier unten tragen fünf Pfeiler die ganze Last. | Kanalratte Rudi: Quiek. (Rudi bewacht einen halben Käse. Vorher war es ein ganzer.) | Lasten auf fünf Pfeilern: Multipliziere und dividiere ganze Zahlen. Löse Ungleichungen und lies Intervalle. (M05-INT-02, M07-ALG-03) |

## Besondere Orte und Entdeckungen

| Ort | Art | Text im Abenteuerbuch | Zugangsrätsel |
| --- | --- | --- | --- |
| Versunkene Mühle | besonderer Ort | Bei jedem Hochwasser stand sie ein Stück tiefer im Fluss. Jetzt mahlt hier nur noch die Strömung. | – |
| Burgruine | besonderer Ort | Von der Burg stehen noch fünf Mauerstücke. Die sechste Mauer ist heute vermutlich ein Gartenhaus. | – |
| Alter Lokschuppen | besonderer Ort | Hinter der Wand schläft eine alte Dampflok. Nachts soll man sie schnaufen hören. | – |
| Gestrandeter Lastkahn | besonderer Ort | Er hatte zu viel geladen und zu wenig gerechnet. Seitdem liegt er im Hafenbecken. | – |
| Geheimgang in der Stadtmauer | besonderer Ort | Ein schmaler Gang mitten in der Mauer. Wer ihn gebaut hat, war nicht sehr groß. | Die Tür im Westtor: Im Torturm klemmt ein Stein. Drei Aufgaben zeigen, welcher es ist. (M05-GEO-01, M05-GRO-04, M06-ALG-01) |
| Kuppel der Sternwarte | besonderer Ort | Das Dach öffnet sich mit einem Knopfdruck. Der Himmel ist zum Glück immer schon da. | Das Schloss der Kuppel: Die Kuppel ist verschlossen. Drei Aufgaben stellen das Zahlenschloss ein. (M05-WIN-01, M05-KOS-01, M05-GRO-02) |
| Brückenkeller | besonderer Ort | Kühl, feucht und sehr stabil. Rudi, die Kanalratte, zahlt hier keine Miete. | Die Luke am Brückentor: Eine schwere Luke führt unter das Tor zur Steinbrücke. Drei Aufgaben lösen die Riegel. (M05-INT-02, M06-FRAC-01, M05-GRO-03) |
| Wasserturm am Hafen | besonderer Ort | Oben gluckert der Tank, unten gluckert der Hafen. Dazwischen gluckert ein Lehrling. | Das Ventil am Wasserturm: Drei Ventile, eine richtige Reihenfolge. Drei Aufgaben verraten sie. (M05-GRO-02, M05-DAT-03, M06-PROP-01) |
| Brunnen am x-Platz | Entdeckung | Vier Wege, ein Brunnen, ein großes x. Was x bedeutet, muss hier jeder selbst herausfinden. | – |
| Nordtor | Entdeckung | Früher wurde das Tor um acht Uhr geschlossen. Wer zu spät kam, lernte die Uhr sehr schnell. | – |
| Mitte der Steinbrücke | Entdeckung | Genau in der Mitte der Brücke. Zu beiden Ufern ist es gleich weit. | – |
| Kirchhof | Entdeckung | Zwei Baumreihen, eine Bank und sehr viel Ruhe. Nur die Turmuhr redet dazwischen. | – |
| Nordende des Kais | Entdeckung | Hier riecht es nach Teer, Fisch und Fernweh. In dieser Reihenfolge. | – |
| Lichtung im Auwald | Entdeckung | Bäume in ordentlichen Reihen. Die Eichhörnchen haben sich trotzdem verlaufen. | – |
| Siedlungsspielplatz | Entdeckung | Schaukel, Rutsche, Sandkasten. Alles da, was man nach drei Aufgaben braucht. | – |
| Strand am Badesee | Entdeckung | Zwölf Liegen in einer Reihe. Dreizehn Handtücher. Hier beginnt der Streit. | – |
