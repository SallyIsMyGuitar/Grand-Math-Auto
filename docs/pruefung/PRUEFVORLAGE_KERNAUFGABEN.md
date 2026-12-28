# Prüfvorlage: Spezialmissionen und Geschichten mit Kernaufgaben (QM-D1)

**Status:** technisch geprüft, von KI-Agenten unabhängig nachgerechnet, **fachlich freigegeben** durch den Game Director am 28.12.2026 (Entscheidung QM-F1). Spätere Änderungen brauchen eine neue Freigabe.

Erzeugt mit `node scripts/geschichtenvorlage.mjs <zieldatei>`; maßgeblich ist der Code. 70 Missionen, 96 Kernaufgaben.

## Zahlenheim

### Herr Ziffer: „Inventurchaos“

**Einleitung:** Inventur im Materialraum! Laut meiner Liste müssten noch 6 Kartons Kreide da sein. Im Regal stehen aber viel mehr! Woher kommen die? Zahlen lügen nicht, also hat sich irgendwo ein Fehler versteckt. Hilfst du mir, ihn zu finden?

1. Zähl mit Hausmeister Herrn Besen in der Schule die Kreide nach. (Hausmeister in der Schule) – 1 Übungsaufgabe aus M05-INT-02
   Hausmeister Herr Besen: „Ich habe dreimal gezählt und dreimal etwas anderes herausbekommen! Vier Bretter, auf jedem gleich viele Kartons, und oben liegen auch noch welche. Erst eine Aufgabe zum Warmwerden, dann rechnest du das Regal aus.“
   - **Kernaufgabe `zh-inventur-regal`:** Im Regal stehen auf 4 Brettern je 7 Kartons Kreide. Ganz oben liegen noch 2 Kartons. Wie viele Kartons Kreide sind es insgesamt?
     - **Antwort:** 30
     - Hinweis 1: Schreibe zuerst einen Term auf: die Kartons auf den vier Brettern und dazu die Kartons ganz oben.
     - Hinweis 2: Beachte Punkt vor Strich: Berechne zuerst das Produkt aus 4 und 7.
     - Musterlösung: Stelle den Term auf und berechne zuerst das Produkt. $4 \cdot 7 + 2 = 28 + 2 = 30$ · Im Regal stehen 30 Kartons Kreide.
2. Frag Sekretärin Frau Liste, ob neue Kreide bestellt wurde. (Sekretariat der Schule)
   Sekretärin Frau Liste: „30 Kartons? Neue Kreide ist das nicht, seit dem Sommer ist keine bestellt worden. Aber warte: Frau Matte aus der Sporthalle hat sich für das Sportfest 12 Kartons ausgeliehen. Frag doch sie!“
3. Frag Hausmeisterin Frau Matte in der Sporthalle nach den 12 Kartons. (Herr Ziffer)
   Hausmeisterin Frau Matte: „Natürlich habe ich alle 12 Kartons zurückgebracht! Euer Inventurhelfer hat die Rückgabe gleich eingetragen. Hier ist meine Kopie der Liste. Bring sie Herrn Ziffer.“
   Herr Ziffer: „Zeig mal her … Ausleihe: minus 12. Rückgabe: minus 12?! Da ist er, der Fehler! Eine Rückgabe kommt dazu, das muss plus 12 heißen.“
4. Rechne mit Herrn Ziffer aus, wie groß der Fehler auf der Liste ist. (Herr Ziffer) – 1 Übungsaufgabe aus M05-INT-01, M05-INT-03
   Herr Ziffer: „Plus für alles, was dazukommt, minus für alles, was weggeht! Wir rechnen eine Aufgabe zum Warmwerden. Dann will ich es genau wissen: Erklärt dieses eine Vorzeichen alle Kartons, die zu viel im Regal stehen?“
   - **Kernaufgabe `zh-inventur-vorzeichen`:** Frau Matte hat 12 Kartons zurückgebracht. Auf der Inventurliste steht dafür −12, richtig ist +12. Um wie viele Kartons ist der Bestand auf der Liste dadurch zu klein?
     - **Antwort:** 24
     - Hinweis 1: Gesucht ist der Unterschied zwischen dem richtigen und dem falschen Eintrag. Stell dir beide Zahlen auf der Zahlengeraden vor.
     - Hinweis 2: Subtrahiere den falschen Eintrag vom richtigen. Eine negative Zahl subtrahierst du, indem du ihre Gegenzahl addierst. $12 - (-12) = \;?$
     - Musterlösung: Subtrahiere den falschen Eintrag vom richtigen. $12 - (-12) = 12 + 12 = 24$ · Der Bestand auf der Liste ist um 24 Kartons zu klein.

**Finale:** Die Liste war um 24 Kartons zu klein. 6 plus 24 sind 30, und genau so viele stehen im Regal! Die Gegenprobe: 30 minus 12 sind 18, und 18 plus 12 sind wieder 30. Kein Karton kam dazu, keiner ging verloren. Merk dir: Ein Vorzeichen an der falschen Stelle macht mehr Chaos als jeder Kreidedieb.

**Abschluss:** Inventurchaos gelöst: kein Kreidedieb, nur ein falsches Vorzeichen!

**Rückblick:** Im Materialraum standen 24 Kartons Kreide mehr, als die Inventurliste erlaubte. Die Spur führte über das Sekretariat in die Sporthalle: Frau Mattes Rückgabe war mit Minus statt mit Plus eingetragen worden.

### Frau Bruchmann: „Die perfekte Pizza“

**Einleitung:** Zum Stadtfest backe ich eine Riesenpizza für ganz Zahlenheim! Frau Stempel im Rathaus hat schon verteilt, wer welches Stück bekommt. Und jetzt streiten sich Sportverein und Wasserwacht. Eine Pizza, über die gestritten wird, ist keine perfekte Pizza. Kannst du das klären?

1. Frag Frau Stempel im Rathaus, wie sie die Pizza verteilt hat. (Frau Stempel im Rathaus)
   Frau Stempel: „Ach, der Pizzastreit! Laut meinem Plan bekommt der Sportverein drei Achtel der Pizza und die Wasserwacht sechs Sechzehntel. Ich habe mir das gut überlegt, aber beide beschweren sich. Hör sie dir an!“
2. Hör dir im Vereinsheim an, was Kassier Herr Tor vom Sportverein sagt. (Vereinsheim)
   Kassier Herr Tor: „Drei Achtel! Das sind gerade mal drei Stücke für unsere ganze Mannschaft. Die Wasserwacht bekommt sechs Stücke, doppelt so viele. Das ist ein klares Foul!“
3. Hör dir im Freibad an, was Bademeister Herr Welle von der Wasserwacht sagt. (Freibad)
   Bademeister Herr Welle: „Sechs Sechzehntel? Hast du gesehen, wie winzig Sechzehntel-Stücke sind? Der Sportverein bekommt viel größere Stücke. Da gehen wir ja glatt baden!“
4. Kläre mit Frau Bruchmann, wer recht hat. (Frau Bruchmann) – 1 Übungsaufgabe aus M06-FRAC-01
   Frau Bruchmann: „Drei große Stücke gegen sechs kleine. Wer hat recht? Wir üben erst am Blechkuchen aus der Bäckerei. Dann vergleichst du die beiden Anteile der Riesenpizza.“
   - **Kernaufgabe `zh-pizza-vergleich`:** Der Sportverein bekommt den ersten Anteil der Riesenpizza, die Wasserwacht den zweiten. Vergleiche die beiden Brüche. Welche Aussage stimmt? $\text{Sportverein: } \tfrac{3}{8} \qquad \text{Wasserwacht: } \tfrac{6}{16}$
     - Auswahl: Beide Vereine bekommen gleich viel Pizza. / Das kann man nicht vergleichen, weil die Nenner verschieden sind. / Der Sportverein bekommt mehr Pizza, weil Achtel größer als Sechzehntel sind. / Die Wasserwacht bekommt doppelt so viel Pizza, weil 6 das Doppelte von 3 ist.
     - **Antwort:** Beide Vereine bekommen gleich viel Pizza.
     - Hinweis 1: Vergleichen kannst du die Brüche, wenn sie denselben Nenner haben.
     - Hinweis 2: Erweitere den Anteil des Sportvereins auf den Nenner 16. Vergleiche dann die Zähler.
     - Musterlösung: Erweitere den Anteil des Sportvereins mit 2. $\tfrac{3}{8} = \tfrac{3 \cdot 2}{8 \cdot 2} = \tfrac{6}{16}$ · Beide Brüche haben denselben Wert. Beide Vereine bekommen gleich viel Pizza.
5. Rechne mit Frau Bruchmann aus, wie viel Pizza für alle anderen bleibt. (Frau Bruchmann) – 1 Übungsaufgabe aus M06-FRAC-02
   Frau Bruchmann: „Der Streit ist geklärt! Aber wie viel bleibt für alle anderen Gäste? Dafür addieren und subtrahieren wir Brüche: erst noch einmal am Blechkuchen, dann an der Riesenpizza.“
   - **Kernaufgabe `zh-pizza-rest`:** Von der Riesenpizza bekommt der Sportverein drei Achtel und die Wasserwacht sechs Sechzehntel. Welcher Anteil der Pizza bleibt für alle anderen Gäste? Gib den Anteil als Bruch an. $1 - \tfrac{3}{8} - \tfrac{6}{16} = \;?$
     - **Antwort:** 1/4
     - Hinweis 1: Die ganze Pizza ist 1. Bringe alle Anteile auf den Nenner 16.
     - Hinweis 2: Schreibe auch das Ganze und den Anteil des Sportvereins in Sechzehnteln. $1 = \tfrac{16}{16} \qquad \tfrac{3}{8} = \tfrac{6}{16}$
     - Musterlösung: Addiere die Anteile der beiden Vereine. $\tfrac{3}{8} + \tfrac{6}{16} = \tfrac{6}{16} + \tfrac{6}{16} = \tfrac{12}{16}$ · Subtrahiere vom Ganzen und kürze. $1 - \tfrac{12}{16} = \tfrac{4}{16} = \tfrac{1}{4}$

**Finale:** Erweitert man drei Achtel mit 2, erhält man sechs Sechzehntel. Beide Vereine bekommen also genau gleich viel Pizza, nur anders geschnitten! Zusammen sind das zwölf Sechzehntel, also drei Viertel. Ein Viertel bleibt für alle anderen. Damit niemand mehr Stücke zählt, schneide ich die ganze Pizza in Sechzehntel: sechs für jeden Verein. Perfekt!

**Abschluss:** Die perfekte Pizza: gleich viel für beide Vereine und Frieden beim Stadtfest!

**Rückblick:** Sportverein und Wasserwacht stritten um die Stadtfestpizza: drei Achtel gegen sechs Sechzehntel. Mit Erweitern und Kürzen zeigte sich, dass beide genau gleich viel bekommen.

### Herr Komma: „Schnäppchenjagd“

**Einleitung:** Siehst du das Plakat am Supermarkt? „Limo-Knaller: 6 Flaschen für 5,40 €. 25 % billiger als an der Tankstelle!“ Klingt gut. Zu gut? Ich vergleiche nie nur einen Preis. Hilf mir, das echte Schnäppchen von Zahlenheim zu finden!

1. Frag Kassiererin Frau Münz an der Tankstelle nach dem Limopreis. (Tankstelle) – 1 Übungsaufgabe aus M06-PROP-02
   Kassiererin Frau Münz: „Eine Flasche Zitronenlimo kostet bei mir 1,20 €. Ob die Großpackung vom Plakat wirklich billiger ist? Rechne es lieber selbst nach! Zum Üben habe ich noch eine andere Aufgabe für dich.“
   - **Kernaufgabe `zh-limo-tankstelle`:** An der Tankstelle kostet eine Flasche Zitronenlimo 1,20 €. Wie viel kosten dort 6 Flaschen? Gib das Ergebnis in € an.
     - **Antwort:** 36/5
     - Hinweis 1: Jede Flasche kostet gleich viel. Zur 6-fachen Anzahl gehört der 6-fache Preis.
     - Hinweis 2: Rechne 6 · 1 € und 6 · 0,20 € und addiere.
     - Musterlösung: Multipliziere den Preis einer Flasche mit 6. $6 \cdot 1{,}20\ \text{€} = 7{,}20\ \text{€}$ · An der Tankstelle kosten 6 Flaschen 7,20 €.
2. Frag Ladenbesitzerin Frau Groschen in ihrem kleinen Laden nach dem Preis. (Laden von Frau Groschen)
   Ladenbesitzerin Frau Groschen: „Bei mir gibt es keine Plakate und keine Prozente, nur einen ehrlichen Preis: Vier Flaschen Zitronenlimo kosten 3 €, und jede Flasche kostet gleich viel. Schreib dir das ruhig auf!“
3. Schau dich im Supermarkt um und frag Kassiererin Frau Bon. (Supermarkt)
   Kassiererin Frau Bon: „Psst, das hast du nicht von mir: Hinten im Regal stehen dieselben Flaschen auch einzeln, für 0,80 € das Stück. Das steht natürlich nicht auf dem Plakat.“
4. Vergleiche mit Herrn Komma die Preise für sechs Flaschen. (Herr Komma) – 1 Übungsaufgabe aus M06-PROP-01, M06-PROP-03
   Herr Komma: „Drei Läden, vier Preise, und jeder gilt für eine andere Menge. So kann man nicht vergleichen! Nach einer Aufgabe zum Warmwerden rechnen wir alles auf sechs Flaschen um.“
   - **Kernaufgabe `zh-limo-einzeln`:** Im Supermarkt kostet die Großpackung mit 6 Flaschen Zitronenlimo 5,40 €. Einzeln kostet dieselbe Flasche 0,80 €. Wie viel kosten 6 einzelne Flaschen? Gib das Ergebnis in € an.
     - **Antwort:** 24/5
     - Hinweis 1: Gesucht ist der Preis der einzelnen Flaschen. Den Preis der Großpackung brauchst du erst für den Vergleich.
     - Hinweis 2: Rechne in Cent: 0,80 € sind 80 ct. Multipliziere mit 6 und wandle wieder in Euro um.
     - Musterlösung: Multipliziere den Preis einer Flasche mit 6. $6 \cdot 0{,}80\ \text{€} = 4{,}80\ \text{€}$ · Sechs einzelne Flaschen kosten 4,80 €. Das ist weniger als die 5,40 € für die Großpackung.
   - **Kernaufgabe `zh-limo-laden`:** Bei Frau Groschen kosten 4 Flaschen Zitronenlimo 3 €. Jede Flasche kostet gleich viel. Wie viel kosten bei ihr 6 Flaschen? Gib das Ergebnis in € an.
     - **Antwort:** 9/2
     - Hinweis 1: Rechne mit dem Dreisatz. Suche eine Anzahl, von der du leicht auf 6 Flaschen kommst.
     - Hinweis 2: Bestimme zuerst den Preis für 2 Flaschen. 6 Flaschen sind dreimal so viele.
     - Musterlösung: Schreibe auf, was gegeben ist. $4\ \text{Flaschen} \;\widehat{=}\; 3\ \text{€}$ · Dividiere beide Seiten durch 2. $2\ \text{Flaschen} \;\widehat{=}\; 1{,}50\ \text{€}$ · Multipliziere beide Seiten mit 3. $6\ \text{Flaschen} \;\widehat{=}\; 4{,}50\ \text{€}$

**Finale:** Schauen wir auf sechs Flaschen: Tankstelle 7,20 €, Großpackung 5,40 €, sechs einzelne Flaschen aus dem Supermarkt 4,80 €, Frau Groschens Laden 4,50 €. Das Plakat hat nicht gelogen: 25 % von 7,20 € sind 1,80 €, und 7,20 € minus 1,80 € sind 5,40 €. Es hat nur mit dem teuersten Preis verglichen. Das echte Schnäppchen gibt es im kleinen Laden. Ein Angebot ist erst ein Schnäppchen, wenn du es mit allen Preisen verglichen hast!

**Abschluss:** Schnäppchen gefunden: Frau Groschens Laden schlägt jedes Plakat!

**Rückblick:** Ein Plakat versprach 25 % Ersparnis. Nach Besuchen an der Tankstelle, im Laden von Frau Groschen und im Supermarkt stand fest: Die Großpackung war teurer als sechs einzelne Flaschen, am günstigsten war der kleine Laden.

### Frau Maß: „Die falsche Lieferung“

**Einleitung:** Alarm auf dem Hof! Heute früh kam der neue Weidezaun, und der reicht hinten und vorne nicht. Durch die Lücke sind die Kühe ausgebüxt! Ich messe alles vor der Benutzung, aber diesmal hat mich keiner gefragt. Hilfst du mir, die Sache aufzuklären?

1. Frag Hofsohn Herrn Trecker im Bauernhaus, was er bestellt hat. (Bauernhaus)
   Hofsohn Herr Trecker: „Ich habe genau nach Plan bestellt! Auf dem Hofplan ist die neue Weideseite 8 cm lang, also habe ich 8 m Zaun gekauft. Hier, nimm den Plan mit. Aber such zuerst die Kühe, die sind Richtung Weiher gelaufen!“
2. Such die ausgebüxten Kühe am Weiher. (Weiher)
   Kuh Berta: „Muuuh! (Die Kühe grasen zufrieden am Weiher. Kuh Berta hat ihre Glocke verloren. Bis der Zaun steht, bleiben sie lieber hier.)“
3. Zeig Verkäufer Herrn Dübel im Baumarkt den Hofplan. (Baumarkt) – 1 Übungsaufgabe aus M05-GRO-02
   Verkäufer Herr Dübel: „8 m Zaun für eine ganze Weide? Das reicht ja kaum für einen Hasenstall! Zeig mal den Plan … Da steht doch: Maßstab 1 : 1000. Wir üben kurz das Umrechnen, dann bestimmst du die Zaunlänge und die Zahl der Rollen.“
   - **Kernaufgabe `zh-zaun-weideseite`:** Die Weideseite ist auf dem Hofplan 8 cm lang. Der Maßstab beträgt 1 : 1000. Wie viele Meter Zaun benötigt ihr für die gesamte Weideseite?
     - **Antwort:** 80
     - Hinweis 1: Beim Maßstab 1 : 1000 ist jede Strecke in Wirklichkeit 1000-mal so lang wie auf dem Plan.
     - Hinweis 2: Multipliziere 8 cm mit 1000. Rechne das Ergebnis dann in Meter um: 100 cm = 1 m.
     - Musterlösung: Multipliziere die Länge auf dem Plan mit 1000. $8\ \text{cm} \cdot 1000 = 8000\ \text{cm}$ · Rechne in Meter um. $8000\ \text{cm} = 80\ \text{m}$ · Für die gesamte Weideseite werden 80 m Zaun benötigt.
   - **Kernaufgabe `zh-zaun-rollen`:** Für die Weideseite werden 80 m Zaun benötigt. Die ursprüngliche Bestellung wird vollständig ersetzt. Eine Rolle enthält 20 m Weidezaun. Wie viele Rollen werden benötigt?
     - **Antwort:** 4
     - Hinweis 1: Überlege, wie oft die Länge einer Rolle in die gesamte Länge passt.
     - Hinweis 2: Dividiere die gesamte Länge durch die Länge einer Rolle. $80\ \text{m} : 20\ \text{m} = \;?$
     - Musterlösung: Dividiere die gesamte Länge durch die Länge einer Rolle. $80\ \text{m} : 20\ \text{m} = 4$ · Es werden 4 Rollen Weidezaun benötigt.
4. Hol den richtigen Zaun bei Lagerist Herrn Palette ab. (Frau Maß)
   Lagerist Herr Palette: „Herr Dübel hat angerufen: 80 m Weidezaun für Frau Maß. Hier sind die vier Rollen zu je 20 m, genau wie von dir ausgerechnet. Die alte 8-m-Bestellung nehme ich zurück.“
   Frau Maß: „Vier Rollen! Bevor hier auch nur ein Pfosten eingeschlagen wird, rechnen wir nach. Du kennst mich ja: erst eine Aufgabe zu Größen, dann die Probe am Hofplan.“
5. Mach mit Frau Maß die Probe am Hofplan. (Frau Maß) – 1 Übungsaufgabe aus M05-GRO-03
   - **Kernaufgabe `zh-zaun-probe`:** Frau Maß macht die Probe am Hofplan im Maßstab 1 : 1000. Der Zaun einer Rolle ist in Wirklichkeit 20 m lang. Wie viele Zentimeter lang ist er auf dem Hofplan?
     - **Antwort:** 2
     - Hinweis 1: Jetzt geht es umgekehrt: Auf dem Plan ist jede Strecke nur ein Tausendstel so lang wie in Wirklichkeit.
     - Hinweis 2: Rechne 20 m zuerst in Zentimeter um. Dividiere dann durch 1000.
     - Musterlösung: Rechne in Zentimeter um. $20\ \text{m} = 2000\ \text{cm}$ · Dividiere durch 1000. $2000\ \text{cm} : 1000 = 2\ \text{cm}$ · Probe: Alle Rollen zusammen ergeben genau die Weideseite auf dem Plan. $4 \cdot 2\ \text{cm} = 8\ \text{cm}$

**Finale:** 8 cm auf dem Plan sind im Maßstab 1 : 1000 in Wirklichkeit 8000 cm, also 80 m. Bestellt wurden 8 m. Die Lieferung war gar nicht falsch, die Bestellung war es! Die Probe stimmt auch: Jede Rolle ist auf dem Plan 2 cm lang, vier Rollen ergeben 8 cm. Der Zaun steht, und Kuh Berta ist wieder auf der Weide. Ab heute wird auf diesem Hof jeder Plan zweimal gemessen!

**Abschluss:** Die falsche Lieferung ist geklärt: 80 m Zaun, und alle Kühe sind zurück!

**Rückblick:** Der neue Weidezaun war viel zu kurz, und die Kühe büxten zum Weiher aus. Schuld war ein Hofplan im Maßstab 1 : 1000: Aus 8 cm auf dem Plan hätten 80 m Zaun werden müssen, nicht 8 m.

### Frau Kubik: „Platzprobleme“

**Einleitung:** Morgen kommen acht Paletten Winterreifen für die Werkstatt. Ich sage: Die passen auf unsere Lagerfläche. Frau Schraube sagt: Nie im Leben! Wir haben gewettet. Hilfst du mir, die Wette zu gewinnen?

1. Hör dir in der Autowerkstatt an, was Mechanikerin Frau Schraube sagt. (Autowerkstatt)
   Mechanikerin Frau Schraube: „Acht Paletten auf diese kleine Fläche? Nie im Leben! Außerdem liegt da hinten noch das riesige alte Blechschild von der Tankstelle herum. Schau dir das Chaos selbst an.“
2. Miss die Lagerfläche hinter der Werkstatt aus. (Lagerfläche) – 1 Übungsaufgabe aus M05-GEO-03
   Zettel von Frau Kubik: „Lagerfläche: 4 m lang, 3 m breit, teilweise mit quadratischen Steinplatten ausgelegt. Erst die Flächen berechnen, dann weitersehen!“
   - **Kernaufgabe `zh-paletten-flaeche`:** Die rechteckige Lagerfläche ist 4 m lang und 3 m breit. Berechne ihren Flächeninhalt. Gib das Ergebnis in Quadratmetern (m²) an.
     - **Antwort:** 12
     - Hinweis 1: Stell dir Quadrate mit der Seitenlänge 1 m vor. Wie viele davon liegen in einer Reihe, und wie viele Reihen sind es?
     - Hinweis 2: Der Flächeninhalt eines Rechtecks ist Länge mal Breite.
     - Musterlösung: Multipliziere Länge und Breite. $A = 4\ \text{m} \cdot 3\ \text{m} = 12\ \text{m}^{2}$
3. Schaff das alte Blechschild weg. Tüftler Herr Rost in der Alten Werkstatt kann es bestimmt gebrauchen. (Alte Werkstatt)
   Tüftler Herr Rost: „Ein dreieckiges Blechschild! Genau so eins habe ich gesucht. Daraus baue ich einen Spoiler für meine Seifenkiste. Aber reicht das Blech? Rechnest du mit mir nach?“
4. Berechne mit Herrn Rost, wie viel Blech das Schild hat. (Alte Werkstatt)
   - **Kernaufgabe `zh-paletten-blech`:** Das dreieckige Blechschild hat die Grundseite g = 14 dm und die Höhe h = 8 dm. Für den Spoiler braucht Herr Rost 50 dm² Blech. Berechne den Flächeninhalt des Schilds. Gib das Ergebnis in Quadratdezimetern (dm²) an.
     - **Antwort:** 56
     - Hinweis 1: Das Dreieck ist halb so groß wie ein Rechteck mit den Seitenlängen 14 dm und 8 dm.
     - Hinweis 2: Setze in die Flächenformel ein. $A = \tfrac{1}{2} \cdot g \cdot h$
     - Musterlösung: Setze g und h ein. $A = \tfrac{1}{2} \cdot 14\ \text{dm} \cdot 8\ \text{dm} = \tfrac{1}{2} \cdot 112\ \text{dm}^{2} = 56\ \text{dm}^{2}$ · Das sind mehr als 50 dm². Das Blech reicht für den Spoiler.
5. Rechne mit Frau Kubik aus, ob die Paletten passen. (Frau Kubik) – 1 Übungsaufgabe aus M05-GEO-01
   Frau Kubik: „Das Schild ist weg, und Herr Rost hat genug Blech für seinen Spoiler. 12 m² sind frei! Aber halbe Paletten gibt es nicht, der Flächeninhalt allein reicht also nicht. Nach einer Aufgabe zum Warmwerden kommt die entscheidende Frage: Wie viele Paletten passen darauf?“
   - **Kernaufgabe `zh-paletten-plaetze`:** Die Lagerfläche ist 4 m lang und 3 m breit. Jede Palette ist 1,2 m lang und 0,8 m breit. Alle Paletten stehen in geraden Reihen, die lange Seite jeweils entlang der 4 m langen Seite der Fläche. Gestapelt wird nicht. Wie viele Paletten passen so auf die Fläche?
     - **Antwort:** 9
     - Hinweis 1: Eine Skizze hilft. Überlege zuerst, wie viele Paletten in eine Reihe passen, und danach, wie viele Reihen es gibt. Halbe Paletten zählen nicht.
     - Hinweis 2: Rechne in Dezimetern. Wie oft passen 12 dm ganz in 40 dm? Wie oft passen 8 dm ganz in 30 dm?
     - Musterlösung: In eine Reihe passen 3 Paletten, für eine vierte ist zu wenig Platz. $3 \cdot 1{,}2\ \text{m} = 3{,}6\ \text{m} \qquad 4 \cdot 1{,}2\ \text{m} = 4{,}8\ \text{m}$ · Hintereinander passen 3 Reihen, für eine vierte ist zu wenig Platz. $3 \cdot 0{,}8\ \text{m} = 2{,}4\ \text{m} \qquad 4 \cdot 0{,}8\ \text{m} = 3{,}2\ \text{m}$ · Multipliziere. $3 \cdot 3 = 9$

**Finale:** Eine Palette ist 1,2 m lang und 0,8 m breit. Auf 4 m Länge passen drei Paletten nebeneinander, das sind 3,6 m. Auf 3 m Breite passen drei Reihen, das sind 2,4 m. Drei mal drei macht neun Plätze für acht Paletten. Wette gewonnen! Und der neunte Platz bleibt frei für Herrn Rosts nächsten Fund. Na gut, na gut, ich gebe einen Kuchen aus. Aber nur, weil so schön gerechnet wurde!

**Abschluss:** Platzprobleme gelöst: neun Plätze für acht Paletten!

**Rückblick:** Frau Kubik wettete, dass acht Paletten Winterreifen auf die Lagerfläche passen. Erst musste ein altes Blechschild zu Herrn Rost in die Alte Werkstatt, dann zeigte die Rechnung: Auf 4 m mal 3 m passen drei Reihen mit je drei Paletten, also neun.

### Herr Unbekannt: „Das Geheimlabor“

**Einleitung:** Psst. Vor langer Zeit habe ich ein Labor versteckt und den Weg dorthin als Rätsel auf einen Zettel geschrieben. Dummerweise habe ich den Zettel in der Bibliothek verloren. Und wo das Labor ist, habe ich … vergessen. Ganz bestimmt. Findest du es?

1. Such den Rätselzettel in der Stadtbibliothek. Frag in der Rätselecke nach. (Stadtbibliothek)
   Praktikant Herr Index: „Ein Zettel voller x und Gleichungen? Der lag zwischen den Rätselheften! Hinten drauf steht: „Der Eingang liegt hinter den Büchern. Öffnen kann ihn nur, wer x kennt: x = 7.““
2. Geh zum Laboreingang hinter der Bibliothek und knack das Zahlenschloss. (Laboreingang) – 1 Übungsaufgabe aus M06-ALG-01, M06-ALG-02
   Altes Zahlenschloss: „An der Tür hängt ein verrostetes Zahlenschloss. Darauf sind Terme eingraviert. Der letzte gehört zum x vom Rätselzettel. Nur wer richtig rechnet, bekommt die Tür auf.“
   - **Kernaufgabe `zh-labor-schloss`:** Auf dem Rätselzettel steht: „x = 7“. In das Zahlenschloss ist ein Term eingraviert. Der Termwert für x = 7 öffnet die Tür. Welche Zahl musst du einstellen? Die Grundmenge ist G = ℕ (natürliche Zahlen). $T(x) = 3 \cdot x + 4$
     - **Antwort:** 25
     - Hinweis 1: Setze für x die Zahl vom Rätselzettel ein.
     - Hinweis 2: Beachte Punkt vor Strich: Berechne zuerst 3 · 7 und addiere dann 4.
     - Musterlösung: Setze x = 7 ein und berechne. $T(7) = 3 \cdot 7 + 4 = 21 + 4 = 25$ · Die Zahl 25 öffnet das Schloss.
3. Schau nach, was hinter der Tür ist. (Laboreingang)
   Zettel hinter der Tür: „Klick! Bei 25 springt das Schloss auf, und die Tür knarrt. Dahinter: ein leerer, staubiger Raum und ein Zettel an der Wand: „Labor umgezogen! Wer mich sucht, frage den, der weiß, wo früher das Eis lag.““
4. Wo früher das Eis lag: Frag Heimatforscher Herrn Frost im Eiskeller am Südhang. (Eiskeller)
   Heimatforscher Herr Frost: „Herr Unbekannt? Natürlich kenne ich den! Vor Jahren hat er seine Geräte hier bei mir im Kühlen gelagert. Dann ist alles ins Labor in der Waldlichtung gezogen.“
   Heimatforscher Herr Frost: „Ein seltsamer Mann. Die Miete hat er mir nie in Euro bezahlt, sondern in Rätseln. Viel Glück an seiner Tür!“
5. Geh ins Labor in der Waldlichtung. (Labor in der Waldlichtung) – 1 Übungsaufgabe aus M06-ALG-03
   Laborantin Frau Pipette: „Halt! Hier kommt niemand weiter ohne Passwort. Und das Passwort ist die Lösung einer Gleichung. Eine zum Üben, dann die echte. Herr Unbekannt besteht darauf.“
   - **Kernaufgabe `zh-labor-passwort`:** Die letzte Gleichung stammt von Herrn Unbekannt selbst. Ihre Lösung ist das Passwort. Löse die Gleichung über der Grundmenge G = ℕ und gib die Lösung an. $6 \cdot x = 78$
     - **Antwort:** 13
     - Hinweis 1: Gesucht ist die Zahl, deren Sechsfaches 78 ist. Welche Umkehraufgabe passt dazu?
     - Hinweis 2: Dividiere beide Seiten durch 6. Zerlege dazu 78 in 60 und 18. $6 \cdot x = 78 \;|\; :6$
     - Musterlösung: Dividiere beide Seiten durch 6. $6 \cdot x = 78 \;|\; :6 \;\Leftrightarrow\; x = 13$ · Mache die Probe. $6 \cdot 13 = 78$ · Gib die Lösungsmenge an. $L = \{13\}$

**Finale:** 13, das Passwort stimmt! Willkommen im Geheimlabor. Oh, auf dem Labortisch liegt ein Brief. Er ist an dich gerichtet! Wenn du das liest, hast du mein Labor gefunden. Ich muss etwas gestehen: Vergessen hatte ich gar nichts. 13 Jahre habe ich gewartet, daher das Passwort. Ich wollte wissen, wer klug genug ist, meinen Rätseln zu folgen. Willkommen im Club der Rätsellöser! Gesucht war x. Gefunden habe ich: dich.

**Abschluss:** Das Geheimlabor ist gefunden, und Herr Unbekannt hat dich die ganze Zeit getestet!

**Rückblick:** Ein verlorener Rätselzettel führte zum Laboreingang hinter der Bibliothek. Der Raum war leer, doch Herr Frost im Eiskeller kannte den Weg zum echten Labor in der Waldlichtung. Dort wartete ein Brief: Herr Unbekannt hatte nichts vergessen.

### Herr Winkel: „Alles krumm!“

**Einleitung:** Hast du den Sturm heute Nacht gehört? Seitdem ist in Zahlenheim alles krumm und schief! Das halte ich nicht aus. Hilf mir, die Stadt mit Geometrie wieder geradezurücken. Fang im Rathaus an, da ist es am schlimmsten.

1. Geh ins Rathaus. Dort hat der Sturm am schlimmsten gewütet. (Rathaus) – 2 Übungsaufgaben aus M05-FIG-01, M05-FIG-02
   Frau Stempel: „Gut, dass du kommst! Der Sturm hat das Fenster aufgedrückt. Das Stadtwappen hängt schief, und der große Stadtplan ist ganz durcheinander. Welche Straßen waren parallel, welche senkrecht?“
2. Schau in der Kirche bei Mesner Herrn Glock vorbei. (Kirche) – 1 Übungsaufgabe aus M05-WIN-01, M05-WIN-02
   Mesner Herr Glock: „Psst! Der Sturm hat die Zeiger der Kirchturmuhr verbogen. Ich habe sie abmontiert, hier liegen sie. Lauter seltsame Winkel! Hilf mir, sie zu bestimmen, dann biege ich sie zurück. Danach stellen wir die Uhr auf 4 Uhr, denn um vier läute ich.“
   - **Kernaufgabe `zh-krumm-uhr`:** Herr Glock stellt die Zeiger der Kirchturmuhr auf genau 4 Uhr. Die 12 Stundenstriche teilen den Vollwinkel in 12 gleich große Winkel. Wie groß ist der kleinere Winkel zwischen Stundenzeiger und Minutenzeiger? Gib das Ergebnis in Grad an.
     - **Antwort:** 120
     - Hinweis 1: Der Vollwinkel hat 360°. Berechne zuerst den Winkel zwischen zwei benachbarten Stundenstrichen.
     - Hinweis 2: Um 4 Uhr steht der Minutenzeiger auf der 12 und der Stundenzeiger auf der 4. Dazwischen liegen 4 der kleinen Winkel.
     - Musterlösung: Berechne den Winkel zwischen zwei benachbarten Stundenstrichen. $360^\circ : 12 = 30^\circ$ · Multipliziere mit 4. $4 \cdot 30^\circ = 120^\circ$ · Die Zeiger schließen einen Winkel von 120° ein. Das ist ein stumpfer Winkel.
3. Geh zum Spielplatz an der alten Linde. (Alte Linde) – 1 Übungsaufgabe aus M06-SYM-02
   Kind am Spielplatz: „Der Sturm hat unser Klettergerüst verbogen! Früher sah es auf beiden Seiten gleich aus, wie gespiegelt. Jetzt fehlt rechts ein Haltegriff. Hilfst du uns, das wieder hinzubekommen?“
   Kind am Spielplatz: „Nur die alte Linde, die war schon immer schief. Die hat der Sturm nicht kleingekriegt.“
   - **Kernaufgabe `zh-krumm-griff`:** Auf dem Bauplan des Klettergerüsts ist die y-Achse die Symmetrieachse. Links sitzt ein Haltegriff im Punkt P(−4 | 3). Rechts fehlt der gespiegelte Griff. Gib die Koordinaten des Bildpunkts P′ an.
     - **Antwort:** 4; 3
     - Hinweis 1: P und P′ liegen auf gleicher Höhe und sind gleich weit von der y-Achse entfernt.
     - Hinweis 2: Bei der Spiegelung an der y-Achse bleibt die y-Koordinate gleich. Die x-Koordinate wechselt das Vorzeichen.
     - Musterlösung: Kehre das Vorzeichen der x-Koordinate um und behalte die y-Koordinate bei. $P(-4 \mid 3) \;\mapsto\; P'(4 \mid 3)$ · Der fehlende Griff gehört in den Punkt P′(4 | 3).
4. Erzähl Herrn Winkel auf dem Marktplatz, dass alles wieder gerade ist. (Herr Winkel)

**Finale:** Das Wappen hängt gerade. Um 4 Uhr standen die Zeiger der Kirchturmuhr genau im Winkel von 120° zueinander. Und der neue Haltegriff sitzt im Punkt P′(4 | 3), das Klettergerüst ist wieder symmetrisch. Wunderbar! Und die alte Linde? Schief seit dreihundert Jahren und trotzdem fester als alles andere. Hm. Vielleicht muss doch nicht alles ganz gerade sein. Aber das Stadtwappen schon!

**Abschluss:** Alles wieder gerade! Nur die alte Linde darf schief bleiben.

**Rückblick:** Nach einer Sturmnacht war Zahlenheim schief: das Stadtwappen im Rathaus, die Zeiger der Kirchturmuhr, das Klettergerüst am Spielplatz. Mit Geraden, Winkeln und Spiegelungen wurde alles gerichtet, und Herr Winkel lernte von der alten Linde, dass schief auch schön sein kann.

### Frau Zufall: „Der verschwundene Würfel“

**Einleitung:** Mein Glückswürfel ist weg! Seit zwanzig Jahren lose ich damit im Verein alles aus: wer anfängt, wer welches Trikot bekommt, wer den Kuchen anschneidet. Zufall? Bestimmt nicht, da steckt jemand dahinter! Hilfst du mir, den Fall zu lösen?

1. Frag Jugendtrainer Herrn Flanke im Vereinsheim nach dem Würfel. (Vereinsheim) – 1 Übungsaufgabe aus M05-KOM-01
   Jugendtrainer Herr Flanke: „Der Würfel? Den hatten wir gestern beim Training. Wir haben ausgelost, wer welche Hose und welches Trikot bekommt. Weißt du, wie viele Möglichkeiten es da gibt?“
2. Nach dem Training waren die Kinder im Freibad. Frag Bademeister Herrn Welle. (Freibad) – 2 Übungsaufgaben aus M05-DAT-01
   Bademeister Herr Welle: „Ein Würfel? Im Fundbüro liegt keiner. Gestern war hier viel los, schau dir nur mein Besucherdiagramm an! Hilf mir beim Auswerten, dann überlege ich, wer ihn haben könnte.“
3. Herr Welle hat einen Verdacht: Frag Kioskwirtin Frau Pommes. (Frau Zufall)
   Kioskwirtin Frau Pommes: „Oh, der gehört Frau Zufall? Den haben die Kinder hier liegen lassen. Ich habe damit Gratis-Eis ausgewürfelt: Bei einer Sechs gibt es eine Kugel umsonst.“
   Kioskwirtin Frau Pommes: „Und stell dir vor: Dreimal hintereinander kam die Sechs! Der Würfel ist verzaubert, sag ich dir. Bring ihn lieber schnell zurück.“
   Frau Zufall: „Mein Glückswürfel! Danke! Aber was höre ich da: dreimal hintereinander eine Sechs? Verzaubert? Das prüfen wir! Erst ein Diagramm zum Warmwerden, davon habe ich immer welche dabei. Dann zählen wir, was bei drei Würfen alles herauskommen kann.“
4. Prüfe mit Frau Zufall, ob der Würfel verzaubert ist. (Frau Zufall) – 1 Übungsaufgabe aus M05-DAT-02
   - **Kernaufgabe `zh-wuerfel-dreimal`:** Ein Würfel wird dreimal hintereinander geworfen. Die Augenzahlen werden der Reihe nach aufgeschrieben, zum Beispiel 6 – 6 – 6 oder 2 – 5 – 1. Wie viele verschiedene Ergebnisse sind möglich?
     - **Antwort:** 216
     - Hinweis 1: Stell dir ein Baumdiagramm mit drei Stufen vor. Wie viele Äste gehen bei jedem Wurf von einem Punkt aus?
     - Hinweis 2: Bei jedem Wurf gibt es 6 Möglichkeiten. Nach dem Zählprinzip multiplizierst du die Anzahlen aller drei Stufen.
     - Musterlösung: Multipliziere die Möglichkeiten der drei Würfe. $6 \cdot 6 \cdot 6 = 36 \cdot 6 = 216$ · Es gibt 216 mögliche Ergebnisse. Nur eines davon ist 6 – 6 – 6.

**Finale:** Bei drei Würfen gibt es 6 · 6 · 6 = 216 mögliche Ergebnisse, und nur eines davon ist dreimal die Sechs. Das ist selten, aber es kann passieren. Ganz ohne Zauberei! Mein Würfel hatte also einfach einen richtig guten Tag. Und ich auch: Ich habe ihn wieder! Den Namen Glückswürfel behält er trotzdem.

**Abschluss:** Der Würfel ist zurück, und verzaubert war er nicht: nur Zufall!

**Rückblick:** Frau Zufalls Glückswürfel wanderte vom Training ins Freibad und landete am Kiosk, wo er dreimal hintereinander eine Sechs zeigte. Verzaubert war er nicht: Bei 216 möglichen Ergebnissen ist dreimal Sechs selten, aber möglich.

## Termstadt

### Herr Ziffer: „Das schnellste Gerücht der Stadt“

**Einleitung:** Auf dem Pausenhof heißt es, morgen sei schulfrei. Das stimmt nicht! Heute früh wusste es erst ein einziges Kind. Wie viele Kinder haben es in der fünften Pause neu gehört?

1. Frag Hausmeister Herrn Schlüsselbund, wie sich das Gerücht verbreitet. (Hausmeister Herr Schlüsselbund (Schulzentrum))
   Hausmeister Herr Schlüsselbund: „Jedes Kind, das es neu hört, erzählt es in der nächsten Pause genau drei Kindern, die es noch nicht kennen. Fünf Pausen hatten wir heute. Dreimal fünf, also 15 Kinder. Halb so wild, oder?“
2. Übe mit Buchhändlerin Frau Umschlag das Rechnen mit Potenzen. (Buchhändlerin Frau Umschlag (Buchladen)) – 2 Übungsaufgaben aus M07-POT-01
   Buchhändlerin Frau Umschlag: „Bei mir haben heute schon viel mehr als 15 Kinder nach Ferienbüchern gefragt! So viele Ferien gibt es gar nicht. Rechnest du zwei Potenzen mit mir?“
3. Berechne mit Herrn Ziffer, wie schnell sich das Gerücht verbreitet. (Herr Ziffer) – 1 Übungsaufgabe aus M07-POT-01, M07-POT-02
   Herr Ziffer: „Dreimal fünf? Aber jede Pause erzählen doch mehr Kinder davon! Erst eine Aufgabe zum Aufwärmen, dann holen wir das Gerücht ein.“
   - **Kernaufgabe `ts-geruecht`:** Heute früh kennt ein einziges Kind das Gerücht. In der ersten Pause erzählt es das Gerücht drei Kindern, die es noch nicht kennen. Jedes Kind, das es neu gehört hat, erzählt es in der nächsten Pause wieder genau drei neuen Kindern. Wie viele Kinder hören das Gerücht in der fünften Pause neu?
     - **Antwort:** 243
     - Hinweis 1: Schreibe für jede Pause auf, wie viele Kinder es neu hören. Womit wird die Anzahl von Pause zu Pause multipliziert?
     - Hinweis 2: Der Faktor 3 kommt fünfmal vor. Schreibe das als Potenz: $3 \cdot 3 \cdot 3 \cdot 3 \cdot 3 = 3^{5}$
     - Musterlösung: In jeder Pause sind es dreimal so viele wie in der Pause davor: $3;\ 9;\ 27;\ 81;\ \ldots$ · In der fünften Pause: $3^{5} = 81 \cdot 3 = 243$ · In der fünften Pause hören 243 Kinder das Gerücht neu.

**Finale:** In jeder Pause sind es dreimal so viele wie in der Pause davor: 3, 9, 27, 81. In der fünften Pause hören es 3 hoch 5 Kinder neu. Das sind 243 und nicht 15! Dann drehe ich den Spieß um: Noch heute ruft jeder drei andere an und sagt, dass morgen doch Schule ist. Das wirkt genauso schnell.

**Abschluss:** Das schnellste Gerücht der Stadt: Mit Potenzen eingeholt!

**Rückblick:** In jeder Pause hörten dreimal so viele Kinder ein Gerücht neu wie in der Pause davor. In der fünften Pause hörten es 3 hoch 5, also 243 Kinder neu.

### Frau Maß: „Der Fleck auf dem Mond“

**Einleitung:** In der Sternwarte herrscht Aufregung: Auf dem Mond ist seit heute Nacht ein riesiger dunkler Fleck zu sehen! Ich glaube erst daran, wenn ich ihn gemessen habe.

1. Frag Astronom Herrn Komet nach seiner Entdeckung. (Astronom Herr Komet (Sternwarte))
   Astronom Herr Komet: „Ein Krater, so groß wie ein ganzes Land! Seltsam ist nur: Drehe ich das Fernrohr zu einem Stern, wandert der Fleck einfach mit.“
2. Vergleiche mit Turmwart Herrn Ausblick Vorsilben und Zehnerpotenzen. (Turmwart Herr Ausblick (Aussichtsturm)) – 2 Übungsaufgaben aus M07-ZEH-01
   Turmwart Herr Ausblick: „Durch mein Fernglas ist der Mond blitzsauber. Vielleicht ist der Fleck gar nicht dort oben? Für Riesiges und für Winziges brauchst du die passenden Vorsilben.“
3. Rechne mit Frau Maß die Größe des Flecks um. (Frau Maß) – 1 Übungsaufgabe aus M07-ZEH-01, M07-ZEH-02
   Frau Maß: „Der Fleck wandert mit? Dann sitzt er im Fernrohr! Auf der Linse am Okular habe ich einen Punkt gemessen. Was so klein ist, steht in meiner Liste in Mikrometern. Erst umrechnen, dann putzen!“
   - **Kernaufgabe `ts-fleck`:** Der Punkt auf der Linse hat einen Durchmesser von 0,05 mm. In der Liste von Frau Maß stehen alle kleinen Dinge in Mikrometern (µm). Rechne den Durchmesser in Mikrometer um.
     - **Antwort:** 50
     - Hinweis 1: „Milli“ steht für Tausendstel, „Mikro“ für Millionstel. Wie viele Mikrometer passen in einen Millimeter?
     - Hinweis 2: Rechne mit dem Faktor 1000: $1\text{ mm} = 1000\ \mu\text{m}$
     - Musterlösung: Von Milli zu Mikro ist es der Faktor 1000: $1\text{ mm} = 1000\ \mu\text{m}$ · Umrechnen: $0{,}05\text{ mm} = 0{,}05 \cdot 1000\ \mu\text{m} = 50\ \mu\text{m}$ · Der Punkt hat einen Durchmesser von 50 µm.

**Finale:** 0,05 Millimeter mal 1000, das sind 50 Mikrometer. In meiner Liste steht daneben: Staubkorn! Es klebte auf der Linse, nicht auf dem Mond. Der Mond ist rund 384 000 Kilometer entfernt, also 3,84 mal 10 hoch 5 Kilometer. Das Staubkorn war deutlich näher.

**Abschluss:** Der Fleck auf dem Mond: Einmal wischen, Rätsel gelöst!

**Rückblick:** Ein dunkler Fleck auf dem Mond war in Wirklichkeit ein Staubkorn von 50 Mikrometern auf der Linse des Fernrohrs.

### Herr Pfeil: „Das verirrte Klavier“

**Einleitung:** Ein Klavier sollte über den Speditionshof geschoben werden, vom Punkt (1 | 2) aus mit dem Vektor, der die Koordinaten 4 und 1 hat. Eine Einheit ist ein Meter. Jetzt steht es ganz woanders, und dort regnet es!

1. Frag Disponentin Frau Fracht nach dem Klavier. (Disponentin Frau Fracht (Spedition))
   Disponentin Frau Fracht: „Auf dem Zettel standen eine 4 und eine 1. Der Fahrer hat das Klavier 1 nach rechts und 4 nach oben geschoben. Oder war es andersherum gemeint?“
2. Bestimme mit Vorarbeiterin Frau Gabel, wohin das Klavier gehört. (Vorarbeiterin Frau Gabel (Güterhalle)) – 1 Übungsaufgabe aus M07-PAR-01
   Vorarbeiterin Frau Gabel: „Bei uns steht das Klavier auch nicht. Erst ein Beispiel zum Verschieben, dann rechnest du mir aus, wohin es eigentlich sollte. Dort räume ich schon einmal frei.“
   - **Kernaufgabe `ts-klavier-ziel`:** Das Klavier steht im Punkt K(1 | 2). Es soll mit dem Vektor verschoben werden, dessen x-Koordinate 4 und dessen y-Koordinate 1 ist. Gib die Koordinaten des Zielpunkts Z an. $\vec{v} = \begin{pmatrix} 4 \\ 1 \end{pmatrix}$
     - **Antwort:** (5 | 3)
     - Hinweis 1: Die obere Koordinate des Vektors verschiebt nach rechts oder links, die untere nach oben oder unten.
     - Hinweis 2: Addiere die Koordinaten des Vektors zu den Koordinaten von K.
     - Musterlösung: x-Koordinate: $1 + 4 = 5$ · y-Koordinate: $2 + 1 = 3$ · Zielpunkt: $Z(5 \mid 3)$
3. Finde mit Herrn Pfeil den Vektor, der das Klavier ans Ziel bringt. (Herr Pfeil) – 1 Übungsaufgabe aus M07-PAR-01, M07-VEK-01, M07-VEK-02
   Herr Pfeil: „Vertauschte Koordinaten! Das ist mir auch schon passiert, mit einem Schrank voller Teller. Jetzt brauchen wir nur noch einen Vektor: von der falschen Stelle zur richtigen.“
   - **Kernaufgabe `ts-klavier-rueck`:** Der Fahrer hat das Klavier vom Punkt K(1 | 2) aus um 1 nach rechts und um 4 nach oben geschoben. Es soll aber im Punkt Z(5 | 3) stehen. Gib den Vektor an, der das Klavier von der falschen Stelle F zum Punkt Z verschiebt.
     - **Antwort:** (3 | -3)
     - Hinweis 1: Bestimme zuerst die Koordinaten der falschen Stelle F.
     - Hinweis 2: Spitze minus Fuß: Subtrahiere die Koordinaten von F von den Koordinaten von Z. Achte auf das Vorzeichen.
     - Musterlösung: Falsche Stelle: $F(1 + 1 \mid 2 + 4) = F(2 \mid 6)$ · Spitze minus Fuß: $\overrightarrow{FZ} = \begin{pmatrix} 5 - 2 \\ 3 - 6 \end{pmatrix} = \begin{pmatrix} 3 \\ -3 \end{pmatrix}$ · Das Klavier muss um 3 nach rechts und um 3 nach unten.

**Finale:** Richtig wäre (1 + 4 | 2 + 1), also der Punkt (5 | 3). Der Fahrer landete bei (1 + 1 | 2 + 4), also (2 | 6). Von (2 | 6) nach (5 | 3) hilft der Vektor mit den Koordinaten 3 und −3: 3 nach rechts und 3 nach unten. Das Klavier steht im Trockenen!

**Abschluss:** Das verirrte Klavier: Es steht richtig und klingt fast richtig!

**Rückblick:** Beim Verschieben eines Klaviers wurden die Koordinaten des Vektors vertauscht. Der Vektor mit den Koordinaten 3 und −3 brachte es an die richtige Stelle.

### Frau Kubik: „Viel zu viel Segel“

**Einleitung:** Die Werft braucht ein dreieckiges Segel. Ich habe den Bauplan mit zwei Vektoren gezeichnet. Geliefert wurde so viel Stoff, dass man das Schiff darin einwickeln könnte!

1. Frag Schiffbauerin Frau Spant nach dem Segel. (Schiffbauerin Frau Spant (Werft))
   Schiffbauerin Frau Spant: „Im Plan stehen zwei Vektoren mit den Koordinaten 6 und 1 sowie 2 und 5, alles in Metern. Ich habe die Determinante berechnet und genau so viele Quadratmeter Stoff bestellt. Was ist daran falsch?“
2. Berechne mit Bootswart Herrn Riemen, wie viel Stoff bestellt wurde. (Bootswart Herr Riemen (Bootshaus)) – 1 Übungsaufgabe aus M07-DET-01
   Bootswart Herr Riemen: „Der Stoff liegt jetzt bei mir über allen Booten, und es schaut immer noch ein Zipfel heraus! Eine Aufgabe zur Probe, dann rechnen wir nach, wie viel Frau Spant bestellt hat.“
   - **Kernaufgabe `ts-segel-stoff`:** Im Bauplan legen zwei Vektoren das Segel fest, alle Angaben in Metern. Frau Spant hat so viele Quadratmeter Stoff bestellt, wie der Wert der Determinante aus den beiden Vektoren angibt. Berechne, wie viele Quadratmeter das sind. $\overrightarrow{AB} = \begin{pmatrix} 6 \\ 1 \end{pmatrix},\quad \overrightarrow{AC} = \begin{pmatrix} 2 \\ 5 \end{pmatrix}$
     - **Antwort:** 28
     - Hinweis 1: Schreibe die Vektoren als Spalten in die Determinante. Multipliziere dann über Kreuz und subtrahiere.
     - Hinweis 2: Ansatz: $\begin{vmatrix} 6 & 2 \\ 1 & 5 \end{vmatrix} = 6 \cdot 5 - 2 \cdot 1$
     - Musterlösung: Determinante berechnen: $\begin{vmatrix} 6 & 2 \\ 1 & 5 \end{vmatrix} = 6 \cdot 5 - 2 \cdot 1 = 30 - 2 = 28$ · Frau Spant hat 28 m² Stoff bestellt.
3. Berechne mit Frau Kubik, wie viel Stoff das Segel braucht. (Frau Kubik) – 1 Übungsaufgabe aus M07-DET-01
   Frau Kubik: „Die Determinante hat Frau Spant richtig berechnet. Aber das Segel ist ein Dreieck! Hat sie da etwas vergessen? Noch ein Dreieck zum Üben, dann kommt das Segel.“
   - **Kernaufgabe `ts-segel-dreieck`:** Das Segel ist das Dreieck ABC. Die beiden Vektoren aus dem Bauplan haben den gemeinsamen Fußpunkt A, alle Angaben in Metern. Berechne den Flächeninhalt des Segels in m². $\overrightarrow{AB} = \begin{pmatrix} 6 \\ 1 \end{pmatrix},\quad \overrightarrow{AC} = \begin{pmatrix} 2 \\ 5 \end{pmatrix}$
     - **Antwort:** 14
     - Hinweis 1: Wie heißt die Formel für den Flächeninhalt eines Dreiecks mit der Determinante? Vergleiche sie mit dem, was Frau Spant gerechnet hat.
     - Hinweis 2: Ansatz: $A = \tfrac{1}{2} \cdot \begin{vmatrix} 6 & 2 \\ 1 & 5 \end{vmatrix}\text{ m}^2$
     - Musterlösung: Determinante berechnen: $\begin{vmatrix} 6 & 2 \\ 1 & 5 \end{vmatrix} = 6 \cdot 5 - 2 \cdot 1 = 28$ · Für das Dreieck halbieren: $A = \tfrac{1}{2} \cdot 28\text{ m}^2 = 14\text{ m}^2$ · Das Segel braucht 14 m² Stoff.

**Finale:** Beim Dreieck kommt vor die Determinante der Faktor ein Halb: Die Hälfte von 28 ist 14. Das Segel braucht nur 14 Quadratmeter Stoff! Bestellt war genau doppelt so viel. Aus dem Rest nähen wir ein zweites Segel. Nichts wird verschwendet, jede Lücke wird genutzt!

**Abschluss:** Viel zu viel Segel: Jetzt hat das Schiff eines zum Wechseln!

**Rückblick:** Für ein Dreieckssegel wurden 28 statt 14 Quadratmeter Stoff bestellt. Der Faktor ein Halb vor der Determinante war vergessen worden.

### Herr Winkel: „Zwei Gleise, zwei Winkel“

**Einleitung:** Ein Zettel hängt am Bahnhof: „Gleise nicht parallel, bitte sperren!“ Jemand hat an beiden Gleisen einen Winkel gemessen, und die beiden sind verschieden groß. Das sehe ich mir genauer an.

1. Frag Fahrdienstleiter Herrn Takt nach der Messung. (Fahrdienstleiter Herr Takt (Bahnhof))
   Fahrdienstleiter Herr Takt: „Quer über beide Gleise liegt eine gerade Rohrleitung. Am ersten Gleis habe ich rechts von ihr gemessen. Am zweiten Gleis habe ich links von ihr gemessen, das waren 108 Grad, viel mehr als am ersten! Wieso, ist die Seite wichtig?“
2. Berechne mit Schlosserin Frau Kessel den fehlenden Winkel. (Schlosserin Frau Kessel (Lokschuppen)) – 1 Übungsaufgabe aus M07-WIN-01
   Schlosserin Frau Kessel: „Rechts und links, das ist bei Schienen nicht dasselbe! Erst ein Bild zum Üben. Dann rechnest du aus, wie groß der Winkel am zweiten Gleis rechts von der Leitung ist.“
   - **Kernaufgabe `ts-gleis-winkel`:** Die Rohrleitung k liegt gerade über dem zweiten Gleis h. Links von k misst der Winkel über dem Gleis 108°. Berechne das Maß des Winkels β, der rechts von k über dem Gleis liegt. *(mit Abbildung)*
     - **Antwort:** 72
     - Hinweis 1: Die beiden Winkel liegen nebeneinander am Gleis. Wie nennt man solche Winkel?
     - Hinweis 2: Nebenwinkel ergeben zusammen 180°.
     - Musterlösung: Die beiden Winkel sind Nebenwinkel, zusammen ergeben sie 180°. · Winkel rechts von k: $\beta = 180° - 108° = 72°$
3. Entscheide mit Herrn Winkel, ob der Zug fahren darf. (Herr Winkel) – 1 Übungsaufgabe aus M07-WIN-01, M07-WIN-02
   Herr Winkel: „Er hat also zwei Winkel verglichen, die gar nicht an der gleichen Stelle liegen. Noch eine Aufgabe, dann bekommst du beide Messwerte und entscheidest: sperren oder nicht?“
   - **Kernaufgabe `ts-gleis-urteil`:** Die gerade Rohrleitung k kreuzt beide Gleise. Am ersten Gleis misst der Winkel rechts von k über dem Gleis 72°. Am zweiten Gleis misst der Winkel links von k über dem Gleis 108°. Sind die beiden Gleise parallel? Wähle die richtige Antwort mit Begründung aus.
     - Auswahl: Ja, denn die Stufenwinkel an beiden Gleisen sind gleich groß. / Nein, denn die Stufenwinkel an beiden Gleisen sind verschieden groß. / Nein, denn 72° und 108° sind verschieden groß. / Ja, denn Gleise sind immer parallel.
     - **Antwort:** Ja, denn die Stufenwinkel an beiden Gleisen sind gleich groß.
     - Hinweis 1: Vergleiche nur Winkel, die an beiden Gleisen an der gleichen Stelle liegen, also auf derselben Seite von k.
     - Hinweis 2: Rechne den Winkel am zweiten Gleis zuerst auf die rechte Seite um. Sind Stufenwinkel gleich groß, dann sind die Geraden parallel.
     - Musterlösung: Winkel am zweiten Gleis rechts von k (Nebenwinkel): $180° - 108° = 72°$ · Am ersten Gleis misst der Winkel an derselben Stelle auch 72°. Die Stufenwinkel sind gleich groß, also sind die Gleise parallel.

**Finale:** Neben den 108 Grad liegt der Nebenwinkel: 180 Grad minus 108 Grad sind 72 Grad. Am ersten Gleis sind es an derselben Stelle auch 72 Grad! Die Stufenwinkel sind gleich groß, also sind die Gleise parallel. Der Zug darf fahren. Mit zwanzig Minuten Verspätung, wie immer.

**Abschluss:** Zwei Gleise, zwei Winkel: Freie Fahrt!

**Rückblick:** Zwei Gleise schienen nicht parallel zu sein. Am zweiten Gleis war aber statt des Stufenwinkels sein Nebenwinkel gemessen worden. Beide Stufenwinkel hatten 72 Grad, die Gleise sind parallel.

### Frau Zirkel: „Die Schatzkarte ohne Kreuz“

**Einleitung:** Auf dem Dachboden des Burggasthofs lag eine alte Schatzkarte. Wo der Schatz liegt, ist nicht eingezeichnet. Darauf steht nur ein Satz über zwei Eichen und die Burg. Das ist eine Aufgabe für meinen Zirkel!

1. Lass dir von Wirtin Frau Knödel den Satz vorlesen. (Wirtin Frau Knödel (Burggasthof))
   Wirtin Frau Knödel: „Da steht: „Gleich weit von beiden Eichen und genau 40 Schritte vom Burgtor.“ Mein Mann hat schon den halben Garten umgegraben. Falscher Garten.“
2. Suche mit Turmwart Herrn Ausblick nach Ortslinien. (Turmwart Herr Ausblick (Aussichtsturm)) – 2 Übungsaufgaben aus M07-ORT-01
   Turmwart Herr Ausblick: „Von hier oben sehe ich beide Eichen und das Burgtor, aber keinen Schatz. Welche Linie gehört zu „gleich weit“, und welche zu „genau 40 Schritte“?“
3. Finde mit Frau Zirkel heraus, wie viele Löcher ihr graben müsst. (Frau Zirkel) – 1 Übungsaufgabe aus M07-ORT-01, M07-ORT-02
   Frau Zirkel: „Zu jeder Bedingung gehört eine Ortslinie. Wo sich beide treffen, wird gegraben. Frau Knödel fragt schon, wie viele Schaufeln sie holen soll. Eine Aufgabe zum Üben, dann sagst du es ihr!“
   - **Kernaufgabe `ts-schatz`:** Alle Stellen, die von beiden Eichen gleich weit entfernt sind, liegen auf der Mittelsenkrechten g. Alle Stellen, die genau 40 Schritte vom Burgtor entfernt sind, liegen auf einem Kreis um das Burgtor. Das Burgtor hat von der Geraden g den Abstand 25 Schritte. An wie vielen Stellen kann der Schatz liegen, wenn beides gelten soll?
     - **Antwort:** 2
     - Hinweis 1: Gesucht sind die gemeinsamen Punkte von Gerade und Kreis. Vergleiche den Abstand der Geraden vom Mittelpunkt mit dem Radius.
     - Hinweis 2: Ist der Abstand kleiner als der Radius, dann ist g eine Sekante. Wie viele Punkte hat eine Sekante mit dem Kreis gemeinsam?
     - Musterlösung: Abstand d und Radius r vergleichen: $d = 25\text{ Schritte} < 40\text{ Schritte} = r$ · g ist eine Sekante und schneidet den Kreis in zwei Punkten. Der Schatz kann an 2 Stellen liegen.

**Finale:** Gleich weit von beiden Eichen: Das ist die Mittelsenkrechte. Genau 40 Schritte vom Burgtor: Das ist ein Kreis. Bis zur Geraden sind es vom Burgtor nur 25 Schritte, also schneidet sie den Kreis in zwei Punkten. Zwei Löcher also. Im ersten Loch war nichts. Im zweiten lag eine Kiste mit dem Rezept für die besten Knödel der Stadt!

**Abschluss:** Die Schatzkarte ohne Kreuz: Der zweite Schnittpunkt war es!

**Rückblick:** Eine Schatzkarte beschrieb eine Mittelsenkrechte und einen Kreis. Der Schatz lag an einem ihrer beiden Schnittpunkte.

### Herr Unbekannt: „Fach Nummer x“

**Einleitung:** Im Stadtarchiv ist ein Brief aufgetaucht, adressiert an „Fach Nummer x“. Das ist mein Lieblingsbuchstabe! Aber welches der vielen Fächer ist gemeint?

1. Lass dir von Archivarin Frau Register den Brief zeigen. (Archivarin Frau Register (Stadtarchiv))
   Archivarin Frau Register: „Auf der Rückseite steht ein Rätsel: „Nimm x mal drei und lege acht dazu, dann hast du fünfzig.“ Ich habe zwölftausend Schachteln. Ich mache bestimmt nicht alle auf!“
2. Löse mit Bürgermeister Herrn Klammer Gleichungen. (Bürgermeister Herr Klammer (Rathaus)) – 2 Übungsaufgaben aus M07-ALG-02
   Bürgermeister Herr Klammer: „Der Brief trägt das alte Siegel der Stadt. Damals wurden hier alle Geheimnisse als Gleichung aufgeschrieben. Kannst du so etwas lösen?“
3. Finde mit Herrn Unbekannt die Nummer des Fachs. (Herr Unbekannt) – 1 Übungsaufgabe aus M07-ALG-01, M07-ALG-02, M07-ALG-03
   Herr Unbekannt: „Ein Rätsel mit x, wunderbar! Man muss es nur in eine Gleichung übersetzen. Zum Aufwärmen nehmen wir etwas anderes, dann öffnest du das richtige Fach.“
   - **Kernaufgabe `ts-fach`:** Auf dem Brief an Fach Nummer x steht: „Nimm x mal drei und lege acht dazu, dann hast du fünfzig.“ Berechne die Nummer x des Fachs.
     - **Antwort:** 14
     - Hinweis 1: Übersetze das Rätsel Schritt für Schritt in eine Gleichung mit x.
     - Hinweis 2: Löse diese Gleichung: $3 \cdot x + 8 = 50$
     - Musterlösung: Gleichung aufstellen und auf beiden Seiten 8 subtrahieren: $3 \cdot x + 8 = 50 \;|\; -8$ · Auf beiden Seiten durch 3 dividieren: $3 \cdot x = 42 \;|\; :3$ · Lösung: $x = 14$ · Probe: $3 \cdot 14 + 8 = 42 + 8 = 50$

**Finale:** Aus dem Rätsel wird die Gleichung 3x + 8 = 50. Ich subtrahiere auf beiden Seiten 8: 3x = 42. Dann dividiere ich durch 3: x = 14. In Fach 14 lag ein Gutschein für zwei Stück Kuchen, gültig bis 1912. Das Café löst ihn trotzdem ein!

**Abschluss:** Fach Nummer x: x ist 14 und schmeckt nach Kuchen!

**Rückblick:** Ein alter Brief nannte die Fachnummer als Gleichung: 3x + 8 = 50. Im Fach 14 lag ein Gutschein für Kuchen.

### Frau Bruchmann: „Ein Viertel aller Tassen“

**Einleitung:** Im Café fehlen Tassen! Die Kellnerin sagt, ein Viertel sei verschwunden. Heute Nachmittag kommen 30 Gäste, und jeder braucht eine Tasse. Reichen die übrigen Tassen dafür?

1. Frag Kellnerin Frau Löffel nach den fehlenden Tassen. (Kellnerin Frau Löffel (Café an der Steinbrücke))
   Kellnerin Frau Löffel: „Neun Tassen sind weg. Das ist genau ein Viertel von allen, sagt meine Chefin. Wie viele es insgesamt waren, hat sie nicht gesagt. Typisch!“
2. Berechne mit Abteilungsleiter Herrn Rabatt, wie viele Tassen das Café hat. (Abteilungsleiter Herr Rabatt (Kaufhaus)) – 1 Übungsaufgabe aus M07-ALG-04
   Abteilungsleiter Herr Rabatt: „Äh, die neun Tassen? Die stehen bei mir im Schaufenster, nur geliehen! Das Café hat doch bestimmt genug. Eine Gleichung zum Üben, dann rechne mir vor, wie viele es sind. Nächste Woche bringe ich meine zurück!“
   - **Kernaufgabe `ts-tassen-alle`:** Im Café fehlen neun Tassen. Das ist genau ein Viertel aller Tassen des Cafés. Berechne, wie viele Tassen das Café insgesamt hat.
     - **Antwort:** 36
     - Hinweis 1: Nenne die Anzahl aller Tassen x. Was weißt du über ein Viertel von x?
     - Hinweis 2: Löse diese Gleichung: $\tfrac{1}{4} \cdot x = 9$
     - Musterlösung: Gleichung aufstellen und auf beiden Seiten mit 4 multiplizieren: $\tfrac{1}{4} \cdot x = 9 \;|\; \cdot 4$ · Lösung: $x = 36$ · Das Café hat insgesamt 36 Tassen.
3. Prüfe mit Frau Bruchmann, ob die Tassen für alle Gäste reichen. (Frau Bruchmann) – 1 Übungsaufgabe aus M07-ALG-04
   Frau Bruchmann: „Nächste Woche? Die Gäste kommen heute! Noch eine schnelle Gleichung, dann schauen wir, ob alle etwas zu trinken bekommen.“
   - **Kernaufgabe `ts-tassen-fehlen`:** Neun Tassen stehen bei Herrn Rabatt. Das ist ein Viertel aller Tassen des Cafés. Die übrigen Tassen sind noch im Café. Heute kommen 30 Gäste, und jeder braucht eine Tasse. Reichen die Tassen? Berechne den Unterschied zwischen der Anzahl der Gäste und der Anzahl der Tassen im Café.
     - **Antwort:** 3
     - Hinweis 1: Berechne zuerst, wie viele Tassen noch im Café stehen.
     - Hinweis 2: Neun Tassen sind ein Viertel. Im Café stehen noch drei Viertel aller Tassen. Vergleiche dann mit der Anzahl der Gäste.
     - Musterlösung: Alle Tassen: $9 \cdot 4 = 36$ · Tassen im Café: $36 - 9 = 27$ · Vergleich mit 30 Gästen: $30 - 27 = 3$ · Es fehlen 3 Tassen.

**Finale:** Ein Viertel von x ist 9. Ich multipliziere mit 4: x = 36. Es gibt also insgesamt 36 Tassen. 36 minus 9 sind 27 Tassen. Für 30 Gäste sind das 3 Tassen zu wenig! Herr Rabatt trägt seine neun Tassen jetzt persönlich zurück. Vorsichtig!

**Abschluss:** Ein Viertel aller Tassen: Alle 36 sind wieder da!

**Rückblick:** Neun fehlende Tassen waren ein Viertel des Bestands. Von 36 Tassen blieben nur 27, zu wenig für 30 Gäste.

### Herr Komma: „Zwanzig rauf, zwanzig runter“

**Einleitung:** Das Kaufhaus hat einen Rucksack erst um 20 Prozent teurer und dann um 20 Prozent billiger gemacht. „Kostet wieder dasselbe“, steht am Regal. Das prüfe ich nach!

1. Frag Abteilungsleiter Herrn Rabatt nach dem Rucksack. (Abteilungsleiter Herr Rabatt (Kaufhaus))
   Abteilungsleiter Herr Rabatt: „Vorher kostete er 50 Euro. Zwanzig Prozent rauf, zwanzig Prozent runter, das hebt sich auf! Nur die Kasse zeigt etwas anderes an. Die ist wohl kaputt.“
2. Berechne mit Kassiererin Frau Heller den Preis nach der Erhöhung. (Kassiererin Frau Heller (Bank)) – 1 Übungsaufgabe aus M07-PRO-01
   Kassiererin Frau Heller: „Kaputte Kassen gibt es selten. Meistens hat sich jemand verrechnet! Eine Aufgabe zur Probe, dann nehmen wir uns den Rucksack vor. Zuerst wurde er teurer.“
   - **Kernaufgabe `ts-rucksack-teurer`:** Ein Rucksack kostet 50 €. Der Preis wird um 20 % erhöht. Berechne den neuen Preis in €.
     - **Antwort:** 60
     - Hinweis 1: Der alte Preis ist der Grundwert, also 100 %. Wie viel Prozent sind es nach der Erhöhung?
     - Hinweis 2: Der neue Preis entspricht 120 % des alten Preises. Rechne zuerst 1 % aus.
     - Musterlösung: 1 % des alten Preises: $50\text{ €} : 100 = 0{,}50\text{ €}$ · 120 % des alten Preises: $0{,}50\text{ €} \cdot 120 = 60\text{ €}$ · Nach der Erhöhung kostet der Rucksack 60 €.
3. Berechne mit Herrn Komma, was der Rucksack jetzt kostet. (Herr Komma) – 1 Übungsaufgabe aus M07-PRO-01
   Herr Komma: „Zwanzig Prozent wovon? Das ist hier die Frage. Noch ein Preisschild zum Üben, dann rechnest du aus, was die Kasse anzeigen muss.“
   - **Kernaufgabe `ts-rucksack-ende`:** Der Rucksack hat am Anfang 50 € gekostet. Zuerst wurde der Preis um 20 % erhöht. Danach wurde der erhöhte Preis um 20 % gesenkt. Berechne, wie viel Euro der Rucksack jetzt kostet.
     - **Antwort:** 48
     - Hinweis 1: Rechne beide Änderungen nacheinander. Welcher Preis ist bei der zweiten Änderung der Grundwert?
     - Hinweis 2: Nach der Senkung bleiben 80 % des erhöhten Preises.
     - Musterlösung: Nach der Erhöhung (120 % von 50 €): $50\text{ €} : 100 \cdot 120 = 60\text{ €}$ · Nach der Senkung (80 % von 60 €): $60\text{ €} : 100 \cdot 80 = 48\text{ €}$ · Der Rucksack kostet jetzt 48 €.

**Finale:** 50 Euro plus 20 Prozent sind 60 Euro. Der zweite Schritt bezieht sich auf 60 Euro, und 20 Prozent davon sind 12 Euro. 60 minus 12 sind 48 Euro. Die Kasse hatte recht, und der Rucksack ist 2 Euro billiger als am Anfang!

**Abschluss:** Zwanzig rauf, zwanzig runter: 48 Euro und kein Cent mehr!

**Rückblick:** Ein Preis stieg um 20 Prozent und sank dann um 20 Prozent. Aus 50 Euro wurden 48 Euro, weil sich der Grundwert geändert hatte.

### Herr Zins: „Zu viel Geld auf dem Sparbuch“

**Einleitung:** Ein Hotelgast hat vor genau einem Jahr 500 Euro auf ein Sparbuch gelegt. Jetzt steht dort mehr, als er eingezahlt hat! Er vermutet einen Fehler und möchte das Geld unbedingt zurückgeben.

1. Frag Empfangschefin Frau Kissen nach dem ehrlichen Gast. (Empfangschefin Frau Kissen (Hotel))
   Empfangschefin Frau Kissen: „Der Herr hat die ganze Nacht nicht geschlafen, trotz drei Kissen. Dabei hat er das ganze Jahr nichts eingezahlt und nichts abgehoben. „Da ist zu viel Geld auf meinem Sparbuch, das gehört mir nicht!“, hat er gerufen.“
2. Berechne mit Kassiererin Frau Heller Zinsen. (Kassiererin Frau Heller (Bank)) – 2 Übungsaufgaben aus M07-ZIN-01
   Kassiererin Frau Heller: „Zu viel? Bei uns verschwindet nichts, und es kommt auch nichts einfach dazu. Auf dem Sparbuch steht ein Zinssatz von 2 Prozent. Rechnen wir zusammen!“
3. Berechne mit Herrn Zins, welcher Betrag auf dem Sparbuch stehen muss. (Herr Zins) – 1 Übungsaufgabe aus M07-ZIN-01
   Herr Zins: „Endlich einmal jemand, der Geld zurückgeben will! Eine Rechnung zum Aufwärmen, dann prüfst du sein Sparbuch. Steht dort wirklich zu viel?“
   - **Kernaufgabe `ts-sparbuch`:** Der Gast legt 500 € für ein Jahr zu 2 % an. In diesem Jahr zahlt er nichts ein und hebt nichts ab. Welcher Betrag muss nach einem Jahr auf dem Sparbuch stehen?
     - **Antwort:** 510
     - Hinweis 1: Nach einem Jahr kommen zum Kapital die Jahreszinsen dazu. Berechne sie zuerst.
     - Hinweis 2: Rechne zuerst 1 % des Kapitals aus, dann 2 %. Addiere die Zinsen zum Kapital.
     - Musterlösung: 1 % des Kapitals: $500\text{ €} : 100 = 5\text{ €}$ · Jahreszinsen (2 % des Kapitals): $5\text{ €} \cdot 2 = 10\text{ €}$ · Kapital und Zinsen zusammen: $500\text{ €} + 10\text{ €} = 510\text{ €}$ · Nach einem Jahr müssen 510 € auf dem Sparbuch stehen.

**Finale:** Das Kapital ist 500 Euro, der Zinssatz 2 Prozent. 2 Prozent davon sind 10 Euro Jahreszinsen. Zusammen müssen es 510 Euro sein, und genau das steht auf dem Sparbuch! Es ist kein Fehler: Mit den Zinsen bezahlt ihn die Sparkasse dafür, dass sie ein Jahr lang mit seinem Geld arbeiten durfte. Die 10 Euro gehören ihm! Er hat sich so gefreut, dass er allen im Hotel ein Frühstück ausgegeben hat. Das hat 40 Euro gekostet.

**Abschluss:** Zu viel Geld auf dem Sparbuch: Es waren die Zinsen!

**Rückblick:** Ein Gast hielt 10 Euro auf seinem Sparbuch für einen Fehler. Es waren die Jahreszinsen: 2 Prozent von 500 Euro. Zusammen sind das 510 Euro, und sie gehören ihm.

### Frau Kehrwert: „Ein Lastwagen fehlt“

**Einleitung:** Für die Baustelle sollten 4 Lastwagen je 6-mal fahren, dann wäre der ganze Sand da. Auf jeden Lastwagen passt gleich viel. Heute ist aber einer kaputt. Wie oft müssen die anderen drei nun fahren?

1. Frag Lagerchef Herrn Stapel nach dem neuen Fahrplan. (Lagerchef Herr Stapel (Containerlager))
   Lagerchef Herr Stapel: „Ein Lastwagen weniger, also auch weniger Fahrten! Ich habe jedem nur 4 bis 5 Fahrten aufgeschrieben. Seltsam ist nur, dass jetzt noch ein Berg Sand übrig ist.“
2. Ergänze mit Disponentin Frau Fracht Tabellen. (Disponentin Frau Fracht (Spedition)) – 2 Übungsaufgaben aus M07-IND-01
   Disponentin Frau Fracht: „Weniger Lastwagen und weniger Fahrten? Dann bleibt doch Sand liegen! Wir füllen erst einmal zwei Tabellen aus.“
3. Berechne mit Frau Kehrwert den neuen Fahrplan. (Frau Kehrwert) – 1 Übungsaufgabe aus M07-IND-01, M07-IND-02
   Frau Kehrwert: „Weniger Lastwagen, aber gleich viel Sand! Was heißt das für jeden einzelnen? Eine Aufgabe zum Üben, dann schreibst du den Plan neu.“
   - **Kernaufgabe `ts-lastwagen`:** Vier Lastwagen müssten je 6-mal fahren, um den ganzen Sand zur Baustelle zu bringen. Auf jeden Lastwagen passt gleich viel Sand. Heute fahren nur drei Lastwagen, und alle fahren gleich oft. Berechne, wie oft jeder von ihnen fahren muss.
     - **Antwort:** 8
     - Hinweis 1: Der Sandberg bleibt gleich groß. Wie viele Fahrten sind insgesamt nötig?
     - Hinweis 2: Das Produkt aus der Anzahl der Lastwagen und den Fahrten je Lastwagen bleibt gleich. Verteile alle Fahrten auf drei Lastwagen.
     - Musterlösung: Fahrten insgesamt: $4 \cdot 6 = 24$ · Auf drei Lastwagen verteilt: $24 : 3 = 8$ · Jeder Lastwagen muss 8-mal fahren.

**Finale:** 4 mal 6 sind 24 Fahrten insgesamt. Bei 3 Lastwagen muss jeder 24 durch 3, also 8-mal fahren. Der Sand ist da und die Baustelle läuft wieder. Und die Fahrer möchten heute bitte kein Schüttgut mehr sehen.

**Abschluss:** Ein Lastwagen fehlt: Acht Fahrten für jeden!

**Rückblick:** Drei statt vier Lastwagen sollten die gleiche Menge Sand fahren. Das Produkt blieb bei 24 Fahrten, also fuhr jeder 8-mal.

### Frau Zufall: „Hundert im Schnitt“

**Einleitung:** Am Stadion hängt ein Plakat: „Durchschnittlich 100 Zuschauer pro Spiel!“ Ich war aber schon oft dort und saß fast allein. Traue keinem Plakat, das du nicht nachgerechnet hast!

1. Frag Stadionwartin Frau Anpfiff nach den Zuschauerzahlen. (Stadionwartin Frau Anpfiff (Stadion))
   Stadionwartin Frau Anpfiff: „Fünf Spiele hatten wir: 40, 46, 40, 54 und 320 Zuschauer. Beim letzten Spiel gab es Limo umsonst. Der Schnitt stimmt, ehrlich!“
2. Untersuche mit Sportlehrerin Frau Reck die Zuschauerzahlen. (Sportlehrerin Frau Reck (Sporthalle)) – 1 Übungsaufgabe aus M07-DAT-01
   Sportlehrerin Frau Reck: „Ein einziger Riesensprung macht noch keinen guten Weitspringer. Erst eine Datenreihe zum Üben, dann schauen wir, wie weit die Zuschauerzahlen auseinanderliegen.“
   - **Kernaufgabe `ts-stadion-spannweite`:** Zu den fünf Spielen im Stadion kamen so viele Zuschauerinnen und Zuschauer: 40; 46; 40; 54; 320. Bestimme die Spannweite.
     - **Antwort:** 280
     - Hinweis 1: Suche den größten und den kleinsten Wert.
     - Hinweis 2: Die Spannweite ist der Unterschied zwischen dem größten und dem kleinsten Wert.
     - Musterlösung: Größter Wert: 320, kleinster Wert: 40. · Spannweite: $320 - 40 = 280$
3. Berechne mit Frau Zufall den Durchschnitt ohne das Limo-Spiel. (Frau Zufall) – 1 Übungsaufgabe aus M07-DAT-01, M07-DAT-02
   Frau Zufall: „Ein Ausreißer also! Das habe ich mir gedacht. Und wie viele kommen im Schnitt, wenn es keine Limo umsonst gibt? Noch eine Aufgabe, dann schreiben wir ein ehrliches Plakat.“
   - **Kernaufgabe `ts-stadion-schnitt`:** Beim fünften Spiel gab es Limo umsonst, deshalb zählt es jetzt nicht mit. Zu den vier anderen Spielen kamen so viele Zuschauerinnen und Zuschauer: 40; 46; 40; 54. Berechne das arithmetische Mittel (den Durchschnitt) dieser vier Werte.
     - **Antwort:** 45
     - Hinweis 1: Addiere zuerst die vier Werte.
     - Hinweis 2: Dividiere die Summe durch die Anzahl der Werte.
     - Musterlösung: Summe: $40 + 46 + 40 + 54 = 180$ · Durch die Anzahl dividieren: $180 : 4 = 45$ · Ohne das Limo-Spiel kommen im Durchschnitt 45 Personen.

**Finale:** Zwischen 40 und 320 liegen 280 Zuschauer! Alle fünf Spiele zusammen: 500 geteilt durch 5 sind 100. Gerechnet ist das Plakat richtig! Aber ohne das Limo-Spiel sind es 180 geteilt durch 4, also nur 45. Ein einziger Ausreißer hat den Durchschnitt mehr als verdoppelt. Auf dem neuen Plakat steht: „Bei uns findest du immer einen Platz!“

**Abschluss:** Hundert im Schnitt: Der Ausreißer ist enttarnt!

**Rückblick:** Ein Stadion warb mit durchschnittlich 100 Zuschauern. Ein einziges Spiel hatte 320, die vier anderen im Durchschnitt nur 45.

## Achsenburg

### Herr Ziffer: „Die geschrumpfte Hochzahl“

**Einleitung:** Für den Achsentag habe ich 10 hoch 4 Programmhefte bestellt. Geliefert wurde ein einziges dünnes Päckchen! Wo sind die anderen Hefte geblieben?

1. Frag in der Druckerei nach der Bestellung. (Druckerin Frau Raster (Druckerei))
   Druckerin Frau Raster: „Ich habe alles gedruckt! Auf dem Zettel stand eine 10 und daneben eine 4. Zehn mal vier, macht 40 Hefte. Stimmt etwas nicht?“
2. Übe mit Statistiker Herrn Balkendia das Rechnen mit Potenzen. (Statistiker Herr Balkendia (Messehalle III)) – 2 Übungsaufgaben aus M08-POT-01
   Statistiker Herr Balkendia: „Die kleine Zahl oben sagt, wie oft die Basis als Faktor vorkommt. Mal sehen, ob du Potenzen sicher multiplizierst.“
3. Prüfe mit Herrn Ziffer die neue Bestellung. (Herr Ziffer) – 1 Übungsaufgabe aus M08-POT-01, M07-POT-02
   Herr Ziffer: „Zehn mal vier statt zehn hoch vier! Erst eine Aufgabe zum Aufwärmen, dann rechnen wir aus, wie viele Hefte noch fehlen.“
   - **Kernaufgabe `ab-hefte`:** Herr Ziffer hat 10⁴ Programmhefte bestellt. Die Druckerei hat 10 · 4 gerechnet und nur 40 Hefte geliefert. Wie viele Hefte fehlen noch?
     - **Antwort:** 9960
     - Hinweis 1: Die Hochzahl gibt an, wie oft die Basis als Faktor vorkommt.
     - Hinweis 2: Berechne zuerst, wie viele Hefte bestellt waren: $10^4 = 10 \cdot 10 \cdot 10 \cdot 10$
     - Musterlösung: Bestellt waren: $10^4 = 10 \cdot 10 \cdot 10 \cdot 10 = 10\,000$ · Davon sind 40 Hefte schon da: $10\,000 - 40 = 9960$ · Es fehlen noch 9960 Hefte.

**Finale:** 10 hoch 4 heißt 10 mal 10 mal 10 mal 10. Das sind 10 000 Hefte, nicht 40! 10 000 minus 40: Es fehlen also noch 9960 Hefte. Die Druckerei wird heute Überstunden machen. Und ich schreibe Hochzahlen ab jetzt größer.

**Abschluss:** Die geschrumpfte Hochzahl: Aus 40 Heften werden doch noch 10 000!

**Rückblick:** Herr Ziffer bestellte 10 hoch 4 Programmhefte und bekam 40. Die Druckerei hatte die Hochzahl als normalen Faktor gelesen.

### Frau Bruchmann: „Ein Tisch für Null“

**Einleitung:** In meinem Buch steht eine Reservierung: „Torte aufteilen, Tisch für Null“. Durch null kann ich aber nicht teilen! Wer bestellt denn so etwas?

1. Frag Portier Herrn Schlüssel, wer angerufen hat. (Portier Herr Schlüssel (Hotel Nullstelle))
   Portier Herr Schlüssel: „Der Anruf kam über unser Telefon, aus dem Rathaus. Die Dame sagte nur: „Null, wie immer.“ Mehr weiß ich nicht.“
2. Sprich mit Bürgermeisterin Frau Null im Rathaus. (Bürgermeisterin Frau Null (Rathaus)) – 2 Übungsaufgaben aus M08-BRG-01
   Bürgermeisterin Frau Null: „Ein Tisch für Null? Das bin ich, so heiße ich! Wie viele wir sind? Die Torte hat 16 Stücke, und am Tisch bekommt jede Person genau zwei. Mehr weiß ich nicht. Aber zeig mir doch kurz, wann ein Nenner verboten ist.“
3. Teile mit Frau Bruchmann die Torte ein. (Frau Bruchmann) – 1 Übungsaufgabe aus M08-BRG-01, M07-ALG-04
   Frau Bruchmann: „Frau Null! Das ist ein Name und keine Anzahl! Dann können wir ja doch noch teilen. Eine Aufgabe zum Aufwärmen, dann finden wir heraus, wie viele Teller wir brauchen.“
   - **Kernaufgabe `ab-torte`:** Eine Torte ist in 16 gleich große Stücke geteilt. Jede Person am Tisch bekommt genau 2 Stücke, dann ist die Torte weg. Die Anzahl der Personen ist x. Wie viele Personen sitzen am Tisch? $\frac{16}{x} = 2$
     - **Antwort:** 8
     - Hinweis 1: Die Anzahl der Stücke geteilt durch die Anzahl der Personen ergibt die Stücke für eine Person. Dabei darf x nicht 0 sein.
     - Hinweis 2: Multipliziere beide Seiten der Gleichung mit x: $16 = 2 \cdot x$
     - Musterlösung: Definitionsmenge: $x \neq 0$ · Mit x multiplizieren: $16 = 2 \cdot x$ · Durch 2 teilen: $x = 8$ · Probe: $\tfrac{16}{8} = 2$ · Am Tisch sitzen 8 Personen. Jede bekommt ein Achtel der Torte.

**Finale:** 16 geteilt durch x ist 2, also sind es acht Personen. Zwei von 16 Stücken sind ein Achtel der Torte. Der Nenner ist 8 und alles ist erlaubt. Merk dir: Im Nenner darf nie null stehen. Am Tisch darf Frau Null aber gerne sitzen.

**Abschluss:** Ein Tisch für Null: Die Torte ist gerettet und gerecht geteilt!

**Rückblick:** Eine Reservierung für Null brachte Frau Bruchmann zur Verzweiflung. Gemeint war Bürgermeisterin Frau Null. Aus 16 Tortenstücken, zwei für jede Person, ergab sich: Sie kommen zu acht.

### Herr Komma: „Neun von zehn“

**Einleitung:** Am Kaufhaus hängt ein Plakat: „90 Prozent sind zufrieden, viel mehr als auf der Messe!“ Das klingt eindrucksvoll. Aber wie viele Leute wurden überhaupt gefragt?

1. Frag Verkäuferin Frau Etikett nach der Umfrage. (Verkäuferin Frau Etikett (Kaufhaus))
   Verkäuferin Frau Etikett: „Wir haben zehn Leute gefragt, neun waren zufrieden. Der zehnte war mein Bruder. Reicht das etwa nicht?“
2. Vergleiche mit Statistiker Herrn Balkendia die Umfragen. (Statistiker Herr Balkendia (Messehalle III)) – 1 Übungsaufgabe aus M08-HFK-01
   Statistiker Herr Balkendia: „Bei uns waren es 160 von 200. Für den Vergleich brauchen wir die relative Häufigkeit. Erst eine Übung, dann unsere Umfrage. Rechnest du mit?“
   - **Kernaufgabe `ab-messe`:** Auf der Messe wurden 200 Personen befragt. 160 davon waren zufrieden. Berechne die relative Häufigkeit in Prozent.
     - **Antwort:** 80
     - Hinweis 1: Teile die Anzahl der Zufriedenen durch die Anzahl aller Befragten.
     - Hinweis 2: Kürze den Bruch so, dass im Nenner 100 steht.
     - Musterlösung: Relative Häufigkeit: $\tfrac{160}{200} = \tfrac{80}{100} = 80\,\%$ · Auf der Messe waren 80 % der Befragten zufrieden.
3. Rechne mit Herrn Komma die Anteile nach. (Herr Komma) – 1 Übungsaufgabe aus M08-HFK-01
   Herr Komma: „Nur zehn Leute, und einer davon war der Bruder! Was wird aus dem Plakat, wenn bloß eine einzige Person anders antwortet? Nach einer Übung rechnen wir es aus.“
   - **Kernaufgabe `ab-umfrage`:** Im Kaufhaus waren 9 von 10 Befragten zufrieden, das sind 90 %. Angenommen, eine der zufriedenen Personen hätte anders geantwortet. Um wie viele Prozentpunkte wäre die relative Häufigkeit dann kleiner? (Prozentpunkte geben den Unterschied zwischen zwei Prozentsätzen an.)
     - **Antwort:** 10
     - Hinweis 1: Überlege zuerst, wie viele der Befragten dann noch zufrieden wären.
     - Hinweis 2: Berechne den neuen Anteil in Prozent und ziehe ihn von 90 % ab.
     - Musterlösung: Neue relative Häufigkeit: $\tfrac{8}{10} = 80\,\%$ · Unterschied in Prozentpunkten: $90 - 80 = 10$ · Eine einzige Antwort macht hier 10 Prozentpunkte aus. Dann hätte das Kaufhaus genau denselben Anteil wie die Messe mit 160 von 200.

**Finale:** 9 von 10 sind 90 Prozent, 160 von 200 sind 80 Prozent. Gerechnet ist beides richtig. Aber bei nur zehn Befragten ändert eine einzige Antwort das Ergebnis um 10 Prozentpunkte. Schon wären beide gleichauf! Erst viele Antworten machen das Ergebnis verlässlich.

**Abschluss:** Neun von zehn: Das Plakat bekommt eine Fußnote!

**Rückblick:** Das Kaufhaus warb mit 90 Prozent Zufriedenheit. Gefragt wurden nur zehn Personen, auf der Messe dagegen 200. Eine einzige andere Antwort hätte den Vorsprung von 10 Prozentpunkten ausgelöscht.

### Frau Maß: „Das schiefe Grundstück“

**Einleitung:** Die Stadt will mit der Gärtnerei Grundstücke tauschen: ein schiefes Parallelogramm gegen ein Rechteck. Jetzt streiten alle, welches größer ist. Hilfst du mir beim Messen?

1. Frag Gärtner Herrn Setzling nach seinem Rechteck. (Gärtner Herr Setzling (Gärtnerei))
   Gärtner Herr Setzling: „Mein Feld ist 60 Meter lang und 40 Meter breit. Das schiefe sieht viel kleiner aus. Ich lasse mich doch nicht hereinlegen!“
2. Lass dir von Herrn Fuge Parallelogramme zeigen. (Händler Herr Fuge (Fliesenhandel)) – 2 Übungsaufgaben aus M06-GEO-02
   Händler Herr Fuge: „Schneide links ein Dreieck ab und setze es rechts wieder an, schon ist es ein Rechteck. Probier es an zwei Fliesen aus.“
3. Berechne mit Frau Maß Flächeninhalte. (Frau Maß) – 1 Übungsaufgabe aus M06-GEO-02, M06-GEO-03, M06-GEO-04
   Frau Maß: „Ich habe das Parallelogramm vermessen: Grundseite, schräge Seite und Höhe. Eine Fläche zum Aufwärmen, dann ist das schiefe Grundstück dran.“
   - **Kernaufgabe `ab-grundstueck`:** Das schiefe Grundstück ist ein Parallelogramm. Seine Grundseite ist 60 m lang, die schräge Seite 50 m. Die Höhe zur Grundseite beträgt 40 m. Berechne den Flächeninhalt in Quadratmetern. *(mit Abbildung)*
     - **Antwort:** 2400
     - Hinweis 1: Schneide in Gedanken links ein Dreieck ab und setze es rechts an. So entsteht ein Rechteck. Welche beiden Längen hat es?
     - Hinweis 2: Du brauchst nicht jede Angabe. Für das Parallelogramm gilt: $A = g \cdot h$
     - Musterlösung: Flächeninhalt des Parallelogramms: $A = 60\ \text{m} \cdot 40\ \text{m} = 2400\ \text{m}^2$ · Die schräge Seite mit 50 m brauchst du nicht. · Rechteck der Gärtnerei zum Vergleich: $A = 60\ \text{m} \cdot 40\ \text{m} = 2400\ \text{m}^2$ · Beide Grundstücke sind gleich groß.

**Finale:** Rechteck: 60 mal 40, also 2400 Quadratmeter. Parallelogramm: Grundseite mal Höhe, wieder 60 mal 40. Genau gleich groß! Schief sieht nur kleiner aus. Entscheidend ist die Höhe und nicht die schräge Seite.

**Abschluss:** Das schiefe Grundstück: Der Tausch ist fair!

**Rückblick:** Ein Rechteck sollte gegen ein Parallelogramm getauscht werden. Beide hatten die gleiche Grundseite und Höhe und damit denselben Flächeninhalt.

### Herr Winkel: „Der Giebel, der nicht passt“

**Einleitung:** Der Burggiebel braucht ein neues Dreieck aus Holz. Ich habe dem Baumarkt alle drei Winkel genannt, und trotzdem passt das Teil nicht! Wie kann das sein?

1. Frag im Baumarkt nach dem Holzdreieck. (Beraterin Frau Schraubzwinge (Baumarkt))
   Beraterin Frau Schraubzwinge: „40, 40 und 100 Grad hat er genannt, und alle drei Winkel stimmen aufs Grad genau! Eine Länge stand nicht auf dem Zettel. Da habe ich eine handliche genommen.“
2. Prüfe mit Burgführerin Frau Zinne Dreiecke. (Burgführerin Frau Zinne (Burg Achsenburg)) – 2 Übungsaufgaben aus M08-DRE-01
   Burgführerin Frau Zinne: „Der alte Giebel ist riesig, das neue Teil passt in meine Handtasche. Wann sind zwei Dreiecke denn nun wirklich gleich?“
3. Untersuche mit Herrn Winkel die Dreiecke. (Herr Winkel) – 1 Übungsaufgabe aus M08-DRE-01, M07-WIN-02
   Herr Winkel: „Gleiche Winkel, andere Größe! Da habe ausgerechnet ich nur an Winkel gedacht. Eine Aufgabe zum Aufwärmen, dann schreiben wir einen besseren Zettel.“
   - **Kernaufgabe `ab-giebel`:** Der Burggiebel ist ein Dreieck ABC mit der Grundseite c = 6 m und den Winkeln α = 40°, β = 40° und γ = 100°. Dabei liegt γ der Seite c gegenüber. Welche Angaben auf dem Zettel legen Form und Größe des Dreiecks eindeutig fest?
     - Auswahl: α = 40°, β = 40° und γ = 100° / c = 6 m, α = 40° und β = 40° / c = 6 m und γ = 100° / c = 6 m und a = b
     - **Antwort:** c = 6 m, α = 40° und β = 40°
     - Hinweis 1: Prüfe bei jedem Zettel: Kannst du damit noch ein anderes Dreieck zeichnen, das nicht kongruent ist?
     - Hinweis 2: Ohne Länge bleibt die Größe offen. Mit nur zwei Angaben bleibt die Form offen.
     - Musterlösung: Drei Winkel: Ein vergrößertes Dreieck hat dieselben Winkel. Die Größe fehlt. · Nur c und γ oder nur c und a = b: Dazu gibt es viele verschiedene Dreiecke. · Mit c, α und β sind eine Seite und die beiden anliegenden Winkel bekannt. Nach dem Kongruenzsatz WSW ist das Dreieck eindeutig.

**Finale:** Die drei Winkel legen nur die Form fest, nicht die Größe. Für kongruente Dreiecke brauche ich mindestens eine Seite. Zum Beispiel eine Seite und die zwei anliegenden Winkel: 6 Meter, 40 Grad und 40 Grad. Das schreibe ich jetzt auf den Zettel. In Großbuchstaben.

**Abschluss:** Der Giebel, der nicht passt: Das neue Dreieck sitzt!

**Rückblick:** Herr Winkel bestellte ein Dreieck nur über seine drei Winkel und bekam ein viel zu kleines. Erst mit der Länge der Grundseite und den beiden anliegenden Winkeln war es eindeutig.

### Frau Kubik: „Die zu kurze Kiste“

**Einleitung:** Ich habe eine Kiste für die Bühne gezeichnet, schön im Schrägbild und in Originalgröße. Gebaut wurde sie viel zu kurz! Dabei war meine Zeichnung völlig richtig.

1. Sieh dir mit Regisseurin Frau Vorhang die Kiste an. (Regisseurin Frau Vorhang (Bühne))
   Regisseurin Frau Vorhang: „Unser Drache sollte darin schlafen. Jetzt schaut hinten der Schwanz heraus, und nicht nur die Spitze! Gebaut hat sie die Beraterin im Baumarkt.“
2. Sprich mit Frau Schraubzwinge über die Zeichnung. (Beraterin Frau Schraubzwinge (Baumarkt)) – 2 Übungsaufgaben aus M08-RAU-01
   Beraterin Frau Schraubzwinge: „Ich habe jede Linie abgemessen. Nach hinten waren es 40 Zentimeter, also habe ich 40 gesägt. War das falsch? Zeig mir, wie man ein Schrägbild liest.“
3. Berechne mit Frau Kubik wahre Längen und Oberflächen. (Frau Kubik) – 1 Übungsaufgabe aus M08-RAU-01, M06-GEO-06
   Frau Kubik: „Aha! Kanten nach hinten werden im Bild verkürzt gezeichnet. Eine Aufgabe zum Aufwärmen, dann berechnen wir, wie tief die Kiste wirklich werden muss.“
   - **Kernaufgabe `ab-kiste`:** Im Schrägbild der Kiste sind die Kanten, die nach hinten verlaufen, 40 cm lang gezeichnet. Die Vorderseite ist in Originalgröße gezeichnet. Der Verzerrungsmaßstab ist q, der Verzerrungswinkel ω. Wie tief muss die Kiste in Wirklichkeit sein? Gib die Tiefe in Zentimetern an. $q = \tfrac{1}{2}, \quad \omega = 45^\circ$
     - **Antwort:** 80
     - Hinweis 1: Im Schrägbild gilt: gezeichnete Länge = q · wahre Länge.
     - Hinweis 2: Kehre die Rechnung um: Teile die gezeichnete Länge durch q.
     - Musterlösung: Wahre Länge: $40\ \text{cm} : \tfrac{1}{2} = 40\ \text{cm} \cdot 2 = 80\ \text{cm}$ · Die Kiste muss 80 cm tief sein. Gebaut wurden nur 40 cm.

**Finale:** Mein Verzerrungsmaßstab war 0,5. Aus 40 Zentimetern im Bild werden in Wirklichkeit 80 Zentimeter. Die neue Kiste ist doppelt so tief und der Drache schläft wieder ganz. Er ist aus Pappe, aber trotzdem.

**Abschluss:** Die zu kurze Kiste: Der Drache passt hinein!

**Rückblick:** Eine Kiste wurde nach dem Schrägbild nur 40 statt 80 Zentimeter tief gebaut. Niemand hatte an den Verzerrungsmaßstab gedacht.

### Herr Unbekannt: „Der Sack ohne Etikett“

**Einleitung:** Vor dem Rathaus stehen zwei gleiche Säcke ohne Etikett. Niemand weiß, wie schwer sie sind. Unsere Waage ist kaputt, aber am Güterbahnhof wurden sie schon einmal gewogen. Den Rest finden wir selbst heraus!

1. Frag Lademeister Herrn Waggon nach den Säcken. (Lademeister Herr Waggon (Güterbahnhof))
   Lademeister Herr Waggon: „Die habe ich gewogen! Beide Säcke zusammen mit einem Gewicht von 3 Kilogramm waren genau 11 Kilogramm schwer. Einzeln? Das stand nicht auf meiner Liste.“
2. Räum mit Winzerin Frau Rebe Terme auf. (Winzerin Frau Rebe (Winzerhof)) – 2 Übungsaufgaben aus M08-ALG-01
   Winzerin Frau Rebe: „Säcke zu Säcken, Kilogramm zu Kilogramm! Nur Gleiches darf man zusammenfassen. Das ist bei Trauben genauso.“
3. Löse mit Herrn Unbekannt Gleichungen. (Herr Unbekannt) – 1 Übungsaufgabe aus M08-GLE-01
   Herr Unbekannt: „Zwei gleiche Säcke und ein Gewicht, das wird eine Gleichung! Auf beiden Seiten immer dasselbe tun, dann bleibt sie im Gleichgewicht. Einmal üben, dann sind die Säcke dran.“
   - **Kernaufgabe `ab-sack`:** Zwei gleich schwere Säcke und ein Gewicht von 3 kg wiegen zusammen 11 kg. Stelle eine Gleichung auf. Wie viele Kilogramm wiegt ein Sack?
     - **Antwort:** 4
     - Hinweis 1: Ein Sack wiegt x kg. Welcher Term beschreibt dann beide Säcke und das Gewicht zusammen?
     - Hinweis 2: Löse die Gleichung: $2 \cdot x + 3 = 11$
     - Musterlösung: Gleichung: $2 \cdot x + 3 = 11$ · 3 subtrahieren: $2 \cdot x = 8$ · Durch 2 teilen: $x = 4$ · Probe: $2 \cdot 4 + 3 = 11$ · Ein Sack wiegt 4 kg.

**Finale:** Zwei x plus 3 gleich 11. Zuerst 3 abziehen: Zwei Säcke wiegen 8 Kilogramm. Dann halbieren: Ein Sack wiegt 4 Kilogramm. Im Sack waren übrigens Rosinen. Nur deshalb war das x so klebrig.

**Abschluss:** Der Sack ohne Etikett: x wiegt 4 Kilogramm!

**Rückblick:** Zwei gleiche Säcke und 3 Kilogramm wogen zusammen 11 Kilogramm. Mit einer Gleichung fand Herr Unbekannt heraus, dass ein Sack 4 Kilogramm wiegt.

### Frau Zufall: „Das Rad ist dran“

**Einleitung:** Ein Junge will sein ganzes Taschengeld ans Glücksrad tragen. Zehnmal kam Blau, jetzt müsse einfach Rot kommen! Wir sollten ihn schnell aufklären.

1. Frag Losverkäuferin Frau Niete nach dem Glücksrad. (Losverkäuferin Frau Niete (Losbude))
   Losverkäuferin Frau Niete: „Vier Felder rot, vier Felder blau, alle gleich groß. Zehnmal Blau hintereinander ist selten, aber das Rad ist in Ordnung.“
2. Berechne mit Herrn Scheppert relative Häufigkeiten. (Budenbesitzer Herr Scheppert (Dosenwerfen)) – 2 Übungsaufgaben aus M08-HFK-01
   Budenbesitzer Herr Scheppert: „Meine Dosen fallen auch mal zehnmal nicht um. Lass uns lieber nachrechnen, wie oft etwas wirklich passiert ist.“
3. Werte mit Frau Zufall Beobachtungen aus. (Frau Zufall) – 1 Übungsaufgabe aus M08-DAT-01, M08-HFK-01
   Frau Zufall: „Ich habe jede Drehung aufgeschrieben. Nach einer Übung sehen wir nach, was nach einer langen Reihe Blau wirklich kam. Dann sieht man, was Zufall ist und was nur Hoffnung.“
   - **Kernaufgabe `ab-rad`:** Ein Glücksrad hat vier rote und vier blaue Felder, alle sind gleich groß. Frau Zufall hat 50 Fälle notiert, in denen mehrmals hintereinander Blau kam. Bei der nächsten Drehung kam dann 26-mal wieder Blau, sonst Rot. Berechne die relative Häufigkeit von Rot in Prozent.
     - **Antwort:** 48
     - Hinweis 1: Berechne zuerst, wie oft in diesen Fällen Rot kam.
     - Hinweis 2: Teile diese Anzahl durch die Anzahl aller Fälle und erweitere auf den Nenner 100.
     - Musterlösung: Anzahl Rot: $50 - 26 = 24$ · Relative Häufigkeit: $\tfrac{24}{50} = \tfrac{48}{100} = 48\,\%$ · Auch nach einer Reihe Blau kommt Rot nur etwa in der Hälfte der Fälle. Rot ist nicht „dran“.

**Finale:** Nach einer Reihe Blau kam in 48 Prozent der Fälle Rot, also etwa in der Hälfte. Kein Wunder: Vier von acht Feldern sind rot, egal, was vorher kam. Ein Glücksrad hat kein Gedächtnis. Der Junge hat sein Geld behalten und sich Zuckerwatte gekauft.

**Abschluss:** Das Rad ist dran: Taschengeld gerettet!

**Rückblick:** Nach zehnmal Blau glaubte ein Junge, nun müsse Rot kommen. Frau Zufalls Liste zeigte: Auch nach einer Reihe Blau kam nur in 48 Prozent der Fälle Rot. Ein Glücksrad hat kein Gedächtnis.

### Frau Zirkel: „Zwei Latten sind zu wenig“

**Einleitung:** Für mein Fernrohr brauche ich einen dreieckigen Rahmen. Der erste ist schief geworden. Der Baumarkt sagt, mein Zettel sei schuld. Kannst du nachforschen?

1. Frag Astronomin Frau Linse nach dem Rahmen. (Astronomin Frau Linse (Fernrohr))
   Astronomin Frau Linse: „Der Rahmen kippt! Zwei Latten sind richtig lang, aber der Winkel dazwischen ist viel zu spitz.“
2. Sieh dir im Baumarkt den Zettel an. (Beraterin Frau Schraubzwinge (Baumarkt)) – 2 Übungsaufgaben aus M08-DRE-02
   Beraterin Frau Schraubzwinge: „Hier steht: 3 Meter und 4 Meter. Sonst nichts! Wie weit soll ich die Latten denn aufklappen? Welche Angaben braucht man für ein Dreieck?“
3. Plane mit Frau Zirkel die Konstruktion. (Frau Zirkel) – 1 Übungsaufgabe aus M08-DRE-02
   Frau Zirkel: „Die dritte Angabe fehlt! Wie viele Rahmen passen denn zu meinem Zettel? Eine Aufgabe zum Aufwärmen, dann zählen wir nach.“
   - **Kernaufgabe `ab-rahmen`:** Auf dem Zettel für den dreieckigen Rahmen stehen nur zwei Seitenlängen: 3 m und 4 m. Die dritte Latte soll eine ganze Zahl von Metern lang sein. Wie viele verschiedene Längen sind für sie möglich?
     - **Antwort:** 5
     - Hinweis 1: In jedem Dreieck sind zwei Seiten zusammen länger als die dritte Seite.
     - Hinweis 2: Die dritte Seite ist kürzer als 3 m + 4 m und länger als 4 m − 3 m. Zähle die ganzen Zahlen dazwischen.
     - Musterlösung: Dreiecksungleichung für die dritte Seite c in Metern: $4 - 3 < c < 4 + 3$ · Also: $1 < c < 7$ · Möglich sind 2 m, 3 m, 4 m, 5 m und 6 m, also 5 verschiedene Längen. · Zwei Seitenlängen legen ein Dreieck nicht fest. Erst mit der dritten ist es eindeutig (SSS).

**Finale:** Schon mit ganzen Metern passen fünf verschiedene Rahmen zu meinem Zettel, mit Zentimetern noch viel mehr! Erst die dritte Seite macht das Dreieck eindeutig. Ich nehme 3, 4 und 5 Meter: Seite, Seite, Seite. Das gibt sogar einen rechten Winkel, das Fernrohr steht jetzt kerzengerade. Drei Seiten, ein Dreieck!

**Abschluss:** Zwei Latten sind zu wenig: Der Rahmen steht!

**Rückblick:** Auf Frau Zirkels Zettel standen nur zwei Seitenlängen. Erst mit der dritten Angabe wurde aus vielen möglichen Dreiecken genau eines.

### Herr Pfeil: „Der verirrte Waggon“

**Einleitung:** Ein Waggon voller Weintrauben sollte zum Punkt (3 | 5). Dort steht aber nichts, gar nichts! Und die Trauben werden nicht frischer.

1. Frag Zugchefin Frau Gleis nach dem Waggon. (Zugchefin Frau Gleis (Bahnhof))
   Zugchefin Frau Gleis: „Den habe ich selbst abgestellt. Fünf nach rechts, drei nach oben. So stand es doch auf dem Zettel, oder?“
2. Verschiebe mit Bibliothekar Herrn Band Punkte. (Bibliothekar Herr Band (Bibliothek)) – 2 Übungsaufgaben aus M07-VEK-02
   Bibliothekar Herr Band: „Zuerst nach rechts, dann nach oben. So finde ich jedes Buch, auch wenn es verschoben wurde. Wer das vertauscht, landet bei den Kochbüchern.“
3. Bestimme mit Herrn Pfeil Punkte und Pfeile. (Herr Pfeil) – 1 Übungsaufgabe aus M07-VEK-01, M07-VEK-02
   Herr Pfeil: „Vertauscht! Erst üben wir einmal, dann bestimmen wir den Pfeil, der den Waggon an den richtigen Platz bringt.“
   - **Kernaufgabe `ab-waggon`:** Der Waggon soll im Punkt Z stehen. Vom Ursprung aus wurde er aber 5 Einheiten nach rechts und 3 Einheiten nach oben abgestellt, dort liegt der Punkt W. Um welchen Vektor muss er von W nach Z verschoben werden? $Z(3 \mid 5)$
     - **Antwort:** (-2 | 2)
     - Hinweis 1: Bestimme zuerst die Koordinaten von W. Die x-Koordinate steht immer an erster Stelle.
     - Hinweis 2: Rechne Spitze minus Fuß: Koordinaten von Z minus Koordinaten von W.
     - Musterlösung: Der Waggon steht im Punkt: $W(5 \mid 3)$ · Spitze minus Fuß: $\overrightarrow{WZ} = \begin{pmatrix} 3 - 5 \\ 5 - 3 \end{pmatrix} = \begin{pmatrix} -2 \\ 2 \end{pmatrix}$ · Der Waggon muss 2 Einheiten nach links und 2 Einheiten nach oben.

**Finale:** (3 | 5) heißt 3 nach rechts und 5 nach oben. Der Waggon stand aber bei (5 | 3). Also ging es 2 nach links und 2 nach oben, schon war er da. Die Reihenfolge entscheidet! Die Trauben sind gerettet, ein paar habe ich zur Sicherheit probiert.

**Abschluss:** Der verirrte Waggon: Er stand bei (5 | 3)!

**Rückblick:** Ein Waggon sollte zum Punkt (3 | 5) und landete bei (5 | 3). Jemand hatte die x- und die y-Koordinate vertauscht. Eine Verschiebung um 2 nach links und 2 nach oben brachte ihn ans Ziel.

### Herr Zins: „Die geschenkte Kiste“

**Einleitung:** Am Winzerhof hängt ein Schild: „Nimm fünf Kisten Traubensaft, zahl nur vier! 25 Prozent gespart!“ Ich habe den Geldbeutel schon in der Hand. Aber stimmt das überhaupt?

1. Frag Winzerin Frau Rebe nach dem Angebot. (Winzerin Frau Rebe (Winzerhof))
   Winzerin Frau Rebe: „Eine Kiste kostet 8 Euro. Du zahlst vier und bekommst eine geschenkt. Eine von vier, das sind doch 25 Prozent! Oder habe ich zu viel Sonne abbekommen?“
2. Rechne mit Beraterin Frau Konto Prozente. (Beraterin Frau Konto (Bank)) – 2 Übungsaufgaben aus M07-PRO-01
   Beraterin Frau Konto: „Bei Prozenten frage ich immer zuerst: Prozent wovon? Ohne Grundwert unterschreibe ich gar nichts.“
3. Prüfe mit Herrn Zins das Angebot. (Herr Zins) – 1 Übungsaufgabe aus M07-PRO-01
   Herr Zins: „Prozent wovon? Von vier Kisten oder von fünf? Eine Aufgabe zum Aufwärmen, dann rechnen wir nach, bevor ich mein ganzes Geld in Saft anlege.“
   - **Kernaufgabe `ab-saft`:** Eine Kiste Traubensaft kostet 8 €. Im Angebot bekommst du fünf Kisten und bezahlst nur vier. Wie viel Prozent sparst du gegenüber dem normalen Preis für fünf Kisten?
     - **Antwort:** 20
     - Hinweis 1: Prozent wovon? Der Grundwert ist der normale Preis für alle Kisten, die du bekommst.
     - Hinweis 2: Berechne den Grundwert und den gesparten Betrag. Teile dann den gesparten Betrag durch den Grundwert.
     - Musterlösung: Grundwert: $5 \cdot 8\ \text{€} = 40\ \text{€}$ · Gespart wird eine Kiste, also 8 €: $\tfrac{8}{40} = \tfrac{1}{5} = 20\,\%$ · Du sparst 20 %. Auf 25 % kommt man nur, wenn man fälschlich mit vier Kisten als Grundwert rechnet.

**Finale:** Fünf Kisten kosten sonst 40 Euro, im Angebot 32 Euro. Gespart sind 8 Euro von 40 Euro, also 20 Prozent. Der Grundwert ist der Preis für alle fünf Kisten, nicht der für vier. Ein gutes Angebot ist es trotzdem. Jetzt brauche ich nur noch jemanden, der fünf Kisten trägt.

**Abschluss:** Die geschenkte Kiste: 20 Prozent gespart, nicht 25!

**Rückblick:** Fünf Kisten Saft gab es zum Preis von vier. Gespart waren 8 Euro von 40 Euro, also 20 Prozent und nicht 25.

### Frau Kehrwert: „Ein Gast, zwei Zimmer“

**Einleitung:** Im Hotel Nullstelle gibt es Ärger mit der Zimmerliste. Ein Gast hat zwei Zimmer, und keiner weiß, wohin mit seinem Koffer. Das ist ein Fall für Funktionen!

1. Lass dir von Portier Herrn Schlüssel die Liste zeigen. (Portier Herr Schlüssel (Hotel Nullstelle))
   Portier Herr Schlüssel: „Der erste Gast hat Zimmer 3, der zweite Zimmer 5, das geht nach einer festen Regel. Aber Frau Rot, unser vierter Gast, steht mit zwei verschiedenen Zimmern in der Liste! Wohin soll ich ihren Koffer bringen?“
2. Untersuche mit Frau Konto Zuordnungen. (Beraterin Frau Konto (Bank)) – 2 Übungsaufgaben aus M08-FKT-01
   Beraterin Frau Konto: „Bei uns gehört zu jeder Kontonummer genau ein Kontostand. Sonst wäre hier die Hölle los! Prüf einmal diese Zuordnungen.“
3. Bring mit Frau Kehrwert die Liste in Ordnung. (Frau Kehrwert) – 1 Übungsaufgabe aus M08-FKT-01
   Frau Kehrwert: „Zu jedem Gast genau ein Zimmer, dann ist die Zuordnung eindeutig. Genau das ist eine Funktion. Eine Übung noch, dann hilft uns die Regel des Hotels.“
   - **Kernaufgabe `ab-koffer`:** Das Hotel vergibt seine Zimmer mit einer Funktion: x gibt an, als wievielter Gast jemand ankommt, y ist die Zimmernummer. Frau Rot kam als vierter Gast an. In der Liste stehen für sie zwei verschiedene Zimmer, aber nur eines passt zur Funktion. Berechne die richtige Zimmernummer. $y = 2 \cdot x + 1$
     - **Antwort:** 9
     - Hinweis 1: Zu jedem x-Wert gehört bei einer Funktion genau ein y-Wert. Welcher x-Wert gehört zu Frau Rot?
     - Hinweis 2: Setze 4 für x in die Funktionsgleichung ein.
     - Musterlösung: Einsetzen: $y = 2 \cdot 4 + 1 = 9$ · Frau Rot wohnt in Zimmer 9. Dorthin gehört ihr Koffer.

**Finale:** Die Regel ist y = 2x + 1. Für den vierten Gast ergibt das 2 mal 4 plus 1, also Zimmer 9. Die 7 war verrutscht, dort wohnt der dritte Gast. Bei einer Funktion dürften sich übrigens zwei Gäste ein Zimmer teilen. Verboten ist nur, dass ein Gast zwei Zimmer hat.

**Abschluss:** Ein Gast, zwei Zimmer: Der Koffer ist angekommen!

**Rückblick:** In der Hotelliste gehörten zu einem Gast zwei Zimmer. Bei einer Funktion gehört aber zu jedem x-Wert genau ein y-Wert. Die Regel y = 2x + 1 führte zu Zimmer 9.

### Herr Gerade: „Die krumme Rebenreihe“

**Einleitung:** Am Winzerhof ist eine Rebenreihe krumm! Ich sehe es genau. Die Winzerin sagt, ich brauche eine Brille. Wir brauchen Messwerte, keine Brille!

1. Frag Winzerin Frau Rebe nach den Pfosten. (Winzerin Frau Rebe (Winzerhof))
   Winzerin Frau Rebe: „Die Pfosten stehen bei (2|1), (4|2) und (6|4). Die Reihe beginnt im Ursprung und ist gerade wie ein Lineal. Glaube ich.“
2. Übe mit Bahnwart Herrn Seil Steigungen. (Bahnwart Herr Seil (Standseilbahn)) – 2 Übungsaufgaben aus M08-GER-01
   Bahnwart Herr Seil: „Meine Bahn hat überall dieselbe Steigung, sonst würde das Seil springen. So prüft man auch Punkte: y geteilt durch x.“
3. Prüfe mit Herrn Gerade die Steigungen. (Herr Gerade) – 1 Übungsaufgabe aus M08-GER-01
   Herr Gerade: „Bei einer Ursprungsgeraden ist y geteilt durch x immer gleich. Erst eine Übung, dann die Pfosten!“
   - **Kernaufgabe `ab-pfosten`:** Die Pfosten P, Q und R einer Rebenreihe sollen auf einer Geraden durch den Ursprung stehen. Zwei Pfosten stehen richtig. Bei einem stimmt nur die x-Koordinate. Finde ihn und berechne seine richtige y-Koordinate. $P(2 \mid 1), \quad Q(4 \mid 2), \quad R(6 \mid 4)$
     - **Antwort:** 3
     - Hinweis 1: Berechne für jeden Pfosten den Quotienten aus y-Koordinate und x-Koordinate.
     - Hinweis 2: Zwei Quotienten sind gleich. Das ist die Steigung m. Setze die x-Koordinate des falschen Pfostens in y = m · x ein.
     - Musterlösung: Pfosten P: $1 : 2 = \tfrac{1}{2}$ · Pfosten Q: $2 : 4 = \tfrac{1}{2}$ · Pfosten R passt nicht: $4 : 6 = \tfrac{2}{3}$ · Richtige y-Koordinate von R: $y = \tfrac{1}{2} \cdot 6 = 3$ · Der Pfosten R muss im Punkt (6 | 3) stehen.

**Finale:** 1 geteilt durch 2 ist ein Halb, 2 geteilt durch 4 auch. Aber 4 geteilt durch 6 sind zwei Drittel! Der dritte Pfosten muss nach (6 | 3). Dann ist die Reihe schnurgerade und ich kann wieder schlafen.

**Abschluss:** Die krumme Rebenreihe: Der dritte Pfosten war schuld!

**Rückblick:** Drei Pfosten sollten auf einer Ursprungsgeraden stehen. Beim dritten passte die Steigung nicht, er musste von (6|4) nach (6 | 3).

### Herr Binom: „Die Lücke im Hof“

**Einleitung:** Mein quadratischer Hof bekommt neue Fliesen. Jede Seite ist 3 Meter plus 2 Meter lang. Also habe ich 3 zum Quadrat plus 2 zum Quadrat bestellt, 9 plus 4 Quadratmeter. Alles verlegt, und jetzt klafft da eine Lücke, eine Lücke!

1. Frag Fliesenhändler Herrn Fuge nach der Lieferung. (Händler Herr Fuge (Fliesenhandel))
   Händler Herr Fuge: „Bestellt waren 13 Quadratmeter, geliefert habe ich 13 Quadratmeter. Ein großes Quadrat und ein kleines, beide liegen schon. Daneben ist noch alles frei. An mir liegt es nicht!“
2. Übe mit Hausmeister Herrn Kreide das Ausmultiplizieren. (Hausmeister Herr Kreide (Schulzentrum)) – 2 Übungsaufgaben aus M08-BIN-01
   Hausmeister Herr Kreide: „Bei einer Klammer mal einer Klammer muss jeder mit jedem. Da vergisst man leicht zwei Produkte. Probier es!“
3. Berechne mit Herrn Binom, wie viel im Hof fehlt. (Herr Binom)
   Herr Binom: „Zwei Quadrate liegen, und trotzdem ist der Hof nicht voll? Komm, komm! Zuerst berechnen wir die fehlende Fläche, dann die Zahl der Fliesen.“
   - **Kernaufgabe `ab-hof-flaeche`:** Ein quadratischer Hof hat die Seitenlänge 3 m + 2 m. Gefliest sind nur die Quadrate Q₁ mit der Seitenlänge 3 m und Q₂ mit der Seitenlänge 2 m. Wie viele Quadratmeter des Hofs sind noch nicht gefliest? *(mit Abbildung)*
     - **Antwort:** 12
     - Hinweis 1: Welche Teile der Figur sind noch nicht gefliest? Du kannst auch den ganzen Hof mit den beiden Quadraten vergleichen.
     - Hinweis 2: Die Lücke besteht aus den Rechtecken R₁ und R₂. Beide sind 3 m lang und 2 m breit.
     - Musterlösung: Ganzer Hof: $(3 + 2)^2 = 5^2 = 25$ · Gefliest sind nur Q₁ und Q₂: $3^2 + 2^2 = 9 + 4 = 13$ · Es fehlen in Quadratmetern: $25 - 13 = 12$ · In der Figur sind das die zwei gleich großen Rechtecke R₁ und R₂: $2 \cdot 3 \cdot 2 = 12$ · Allgemein hat jedes dieser Rechtecke den Flächeninhalt a · b. Beide zusammen sind das Mittelglied 2ab: $(a + b)^2 = a^2 + 2ab + b^2$
   - **Kernaufgabe `ab-hof-fliesen`:** Im Hof fehlen noch zwei Rechtecke, jedes ist 3 m lang und 2 m breit. Die Fliesen sind quadratisch mit der Seitenlänge 50 cm und werden ohne Fugen und ohne Verschnitt verlegt. Wie viele Fliesen braucht man für beide Rechtecke zusammen?
     - **Antwort:** 48
     - Hinweis 1: Überlege zuerst, wie viele Fliesen nebeneinander auf einen Meter passen.
     - Hinweis 2: Berechne, wie viele Fliesen in ein Rechteck der Länge nach und der Breite nach passen.
     - Musterlösung: Auf 1 m passen 2 Fliesen, auf 3 m und 2 m also: $3 \cdot 2 = 6, \quad 2 \cdot 2 = 4$ · Fliesen für ein Rechteck: $6 \cdot 4 = 24$ · Fliesen für beide Rechtecke: $2 \cdot 24 = 48$ · Probe: Auf 1 m² liegen 4 Fliesen, es fehlen 12 m²: $12 \cdot 4 = 48$

**Finale:** Der ganze Hof hat 5 mal 5, also 25 Quadratmeter. Bestellt waren 9 plus 4, also 13. Es fehlen 12 Quadratmeter: zwei Rechtecke, je 3 mal 2 Meter. Diese zwei Rechtecke sind das Mittelglied, das Mittelglied! a Quadrat plus 2ab plus b Quadrat, und 2ab ist 2 mal 3 mal 2. Mit 48 Fliesen zu 50 mal 50 Zentimetern ist die Lücke zu. Nie die Mitte vergessen!

**Abschluss:** Die Lücke im Hof: Das Mittelglied ist gefunden!

**Rückblick:** Für einen Hof mit der Seitenlänge 3 plus 2 Meter wurden nur 13 statt 25 Quadratmeter Fliesen bestellt. Es fehlten 12 Quadratmeter: zwei Rechtecke mit je 3 mal 2 Metern, das Mittelglied 2ab der binomischen Formel.

### Frau Scheitel: „Zwanzig Meter Absperrband“

**Einleitung:** Für das Kinderturnier haben wir genau 20 Meter Absperrband. Damit soll das größtmögliche rechteckige Spielfeld entstehen. Aber welches ist das größte?

1. Frag Platzwartin Frau Eckfahne nach ihrem Vorschlag. (Platzwartin Frau Eckfahne (Sportheim))
   Platzwartin Frau Eckfahne: „Ich habe 8 mal 2 Meter abgesteckt. 16 Quadratmeter, schön lang! Der Torwart meint allerdings, er stehe im Abseits.“
2. Suche mit Astronomin Frau Linse Extremwerte. (Astronomin Frau Linse (Fernrohr)) – 2 Übungsaufgaben aus M08-EXT-01
   Astronomin Frau Linse: „Jede Wurfbahn hat einen höchsten Punkt. An der Scheitelform liest man ihn einfach ab. Versuch es!“
3. Finde mit Frau Scheitel den größten Wert. (Frau Scheitel) – 1 Übungsaufgabe aus M08-EXT-01, M08-BIN-02
   Frau Scheitel: „Ist eine Seite x lang, dann ist die andere 10 minus x lang. Gesucht ist der größte Flächeninhalt. Wärmen wir uns kurz auf, dann stecken wir das Feld ab!“
   - **Kernaufgabe `ab-spielfeld`:** Mit genau 20 m Absperrband wird ein rechteckiges Spielfeld abgesteckt. Eine Seite ist x m lang, die andere (10 − x) m. Wie groß kann der Flächeninhalt höchstens werden? Gib ihn in Quadratmetern an. $A(x) = x \cdot (10 - x)$
     - **Antwort:** 25
     - Hinweis 1: Setze nacheinander verschiedene Zahlen für x ein und vergleiche die Flächeninhalte.
     - Hinweis 2: Du kannst den Term auch in die Scheitelform umformen: $A(x) = -(x - 5)^2 + 25$
     - Musterlösung: Werte vergleichen: $7 \cdot 3 = 21, \quad 6 \cdot 4 = 24, \quad 5 \cdot 5 = 25, \quad 4 \cdot 6 = 24$ · Quadratische Ergänzung: $A(x) = -x^2 + 10 \cdot x = -(x - 5)^2 + 25$ · Das Quadrat der Klammer ist mindestens 0. Der größte Wert wird deshalb für x = 5 angenommen. · Der Flächeninhalt beträgt höchstens 25 m².

**Finale:** 7 mal 3 sind 21, 6 mal 4 sind 24 und 5 mal 5 sind 25 Quadratmeter. Danach wird es wieder weniger. Das Quadrat gewinnt! Der Scheitel liegt bei x gleich 5. Und der Torwart hat endlich Platz.

**Abschluss:** Zwanzig Meter Absperrband: 5 mal 5 ist das größte Feld!

**Rückblick:** Mit 20 Metern Absperrband sollte das größte rechteckige Feld entstehen. Es war das Quadrat mit 5 Metern Seitenlänge und 25 Quadratmetern.

### Frau Raute: „Vier gleiche Seiten“

**Einleitung:** Ich habe Quadrate bestellt: „vier gleich lange Seiten“. Gekommen sind lauter schiefe Fliesen! Der Händler behauptet, er habe genau geliefert, was ich wollte.

1. Frag Herrn Fuge nach der Bestellung. (Händler Herr Fuge (Fliesenhandel))
   Händler Herr Fuge: „Vier gleich lange Seiten, bitte sehr! Rauten, alle miteinander. Mehr stand nicht auf dem Zettel, und Gedanken lesen kann ich nicht.“
2. Erkenne mit Herrn Reflex Vierecke im Spiegel. (Schausteller Herr Reflex (Spiegelkabinett)) – 2 Übungsaufgaben aus M08-VIE-01
   Schausteller Herr Reflex: „In meinen Spiegeln sieht jedes Viereck anders aus. Man muss die Eigenschaften prüfen, nicht das Aussehen. Traust du dich?“
3. Beschreibe mit Frau Raute Vierecke genau. (Frau Raute) – 1 Übungsaufgabe aus M08-VIE-01
   Frau Raute: „Eine Raute hat auch vier gleiche Seiten. Wie peinlich, ausgerechnet ich! Eine Übung, dann schreiben wir eine Bestellung, bei der sicher Quadrate kommen.“
   - **Kernaufgabe `ab-bestellung`:** Frau Raute möchte nur quadratische Fliesen. Bei welcher Bestellung bekommt sie sicher Quadrate?
     - Auswahl: vier gleich lange Seiten und ein rechter Winkel / vier rechte Winkel / vier gleich lange Seiten und gegenüberliegende Seiten parallel / vier gleich lange Seiten und zueinander senkrechte Diagonalen
     - **Antwort:** vier gleich lange Seiten und ein rechter Winkel
     - Hinweis 1: Prüfe jede Bestellung: Gibt es ein Viereck, das dazu passt, aber kein Quadrat ist?
     - Hinweis 2: Welche der genannten Eigenschaften hat jede Raute ohnehin? Sie helfen nicht weiter. Denke auch an das Rechteck.
     - Musterlösung: In jeder Raute sind gegenüberliegende Seiten parallel und die Diagonalen stehen senkrecht aufeinander. Diese Angaben schließen schiefe Rauten nicht aus. · Vier rechte Winkel hat auch jedes Rechteck. · Eine Raute mit einem rechten Winkel hat vier rechte Winkel. Sie ist immer ein Quadrat.

**Finale:** Jedes Quadrat ist eine Raute, aber nicht jede Raute ist ein Quadrat. Es fehlte der rechte Winkel. Neue Bestellung: vier gleich lange Seiten und ein rechter Winkel. Die Rauten behalte ich natürlich trotzdem.

**Abschluss:** Vier gleiche Seiten: Ein rechter Winkel hat gefehlt!

**Rückblick:** Frau Raute wollte Quadrate und beschrieb nur vier gleich lange Seiten. Geliefert wurden Rauten, denn der rechte Winkel stand nicht dabei.

## Wurzelburg

### Herr Ziffer: „Die tausendste Stelle“

**Einleitung:** Jemand kauft in der ganzen Stadt das Papier auf und schreibt Ziffern darauf. 1,41421356 und so weiter! Finden wir heraus, was das soll, bevor uns das Papier ausgeht.

1. Frag Bibliothekarin Frau Rinde nach dem Papier. (Bibliothekarin Frau Rinde (Bibliothek))
   Bibliothekarin Frau Rinde: „Pst! Der Archivar will die Wurzel aus 2 vollständig aufschreiben. Er ist bei der tausendsten Stelle und glaubt, er sei gleich fertig.“
2. Ordne mit Kuratorin Frau Vitrine Zahlen. (Kuratorin Frau Vitrine (Museum)) – 2 Übungsaufgaben aus M09-ZAH-01
   Kuratorin Frau Vitrine: „In meinen Vitrinen hat jede Zahlenmenge ihr Fach. Natürlich, ganz, rational, reell. Sortierst du mir zwei Zahlen ein?“
3. Prüfe mit Herrn Ziffer die Zahlenmengen. (Herr Ziffer) – 1 Übungsaufgabe aus M09-ZAH-01, M08-POT-01
   Herr Ziffer: „Die Wurzel aus 2! Wird er damit jemals fertig? Erst eine Übung, dann klärst du das. Danach reden wir mit ihm.“
   - **Kernaufgabe `wb-ziffer-wurzel2`:** Der Archivar will die Wurzel aus 2 als Dezimalzahl vollständig aufschreiben. Bei der tausendsten Nachkommastelle ist er schon. Was gilt für die Nachkommastellen dieser Zahl? $\sqrt{2} = 1{,}41421356\ldots$
     - Auswahl: Sie hören nie auf, wiederholen sich aber ab einer Stelle periodisch. / Sie hören nach der achten Stelle auf. / Sie hören nie auf und wiederholen sich nie periodisch. / Sie hören nach sehr vielen Stellen auf.
     - **Antwort:** Sie hören nie auf und wiederholen sich nie periodisch.
     - Hinweis 1: Überlege zuerst: Gibt es einen Bruch aus ganzen Zahlen, dessen Quadrat genau 2 ist?
     - Hinweis 2: Nur rationale Zahlen haben eine abbrechende oder periodische Dezimaldarstellung. Die Wurzel aus 2 ist nicht rational.
     - Musterlösung: Kein Bruch aus ganzen Zahlen hat das Quadrat 2. Die Wurzel aus 2 ist also irrational. · Die Dezimaldarstellung einer irrationalen Zahl bricht nie ab und wird nie periodisch.

**Finale:** Die Wurzel aus 2 ist irrational. Ihre Nachkommastellen enden nie und wiederholen sich nie periodisch. Der Archivar wäre also nie fertig geworden. Er schreibt jetzt einfach √2. Zwei Zeichen statt tausend Stellen!

**Abschluss:** Die tausendste Stelle: Das Papier ist gerettet!

**Rückblick:** Ein Archivar wollte alle Nachkommastellen der Wurzel aus 2 aufschreiben. Weil die Zahl irrational ist, wäre er nie fertig geworden.

### Frau Bruchmann: „Der verbotene Gast“

**Einleitung:** 12 Stücke Karottenkuchen, gerecht verteilt! Im Rezeptbuch steht: Stücke pro Gast gleich 12 : (x − 4). Das x ist die Zahl der Leute im Haus. Heute kam die Rechenmaschine ins Stocken und qualmte. Was ist da nur passiert?

1. Frag Wirtin Frau Möhre nach der Rechenmaschine. (Wirtin Frau Möhre (Café Wurzelwerk))
   Wirtin Frau Möhre: „Vier von uns arbeiten hier und essen nichts, deshalb minus 4. Heute früh habe ich gezählt, wie viele Leute im Haus sind, und die Zahl eingetippt. Dann kam Rauch!“
2. Prüfe mit Kuratorin Frau Vitrine Bruchterme. (Kuratorin Frau Vitrine (Museum)) – 1 Übungsaufgabe aus M08-BRG-01
   Kuratorin Frau Vitrine: „Auch unser altes Rechenbrett verträgt nicht jede Zahl. Schau dir immer den Nenner an! Übe einmal, dann finde die Zahl, bei der es im Café geraucht hat.“
   - **Kernaufgabe `wb-bruchmann-verboten`:** Im Café werden 12 Stücke Kuchen verteilt. Von den x Leuten im Haus arbeiten 4 dort und essen nichts. Die Rechenmaschine berechnet die Anzahl der Stücke pro Gast mit diesem Term. Bei welcher Zahl für x qualmt sie, weil der Term nicht definiert ist? $\frac{12}{x - 4}$
     - **Antwort:** 4
     - Hinweis 1: Durch welche Zahl darf man nie teilen? Schau dir den Nenner an.
     - Hinweis 2: Setze den Nenner gleich 0 und löse nach x auf: $x - 4 = 0$
     - Musterlösung: Nenner gleich 0 setzen: $x - 4 = 0$ · Auf beiden Seiten 4 addieren: $x = 4$ · Sind nur die 4 Angestellten im Haus, gibt es keinen Gast. Durch 0 kann man nicht teilen.
3. Löse mit Frau Bruchmann Gleichungen mit Brüchen. (Frau Bruchmann) – 1 Übungsaufgabe aus M08-BRG-01, M07-ALG-04
   Frau Bruchmann: „Vier minus vier ist null, und durch null kann keine Maschine teilen. Kein Gast, kein Kuchen! Ich will aber zwei Stücke pro Gast. Wie voll muss das Haus dafür sein?“
   - **Kernaufgabe `wb-bruchmann-gaeste`:** Im Café werden 12 Stücke Kuchen verteilt. Von den x Leuten im Haus arbeiten 4 dort und essen nichts. Jeder Gast soll genau 2 Stücke bekommen. Wie viele Leute sind dann insgesamt im Haus? Löse die Bruchgleichung. $\frac{12}{x - 4} = 2, \quad D = \mathbb{Q} \setminus \{4\}$
     - **Antwort:** 10
     - Hinweis 1: Multipliziere beide Seiten mit dem Nenner. Setze ihn dabei in eine Klammer.
     - Hinweis 2: So geht es weiter: $12 = 2 \cdot (x - 4)$
     - Musterlösung: Mit dem Nenner multiplizieren: $12 = 2 \cdot (x - 4)$ · Beide Seiten durch 2 teilen: $6 = x - 4$ · Auf beiden Seiten 4 addieren: $x = 10$ · Es sind 10 Leute im Haus, davon 6 Gäste. Probe: 12 : 6 = 2.

**Finale:** Für x gleich 4 ist der Term nicht definiert. Es waren nur die vier Angestellten da, also gibt es auch keine Portion pro Gast. Mit zehn Leuten im Haus sind sechs davon Gäste. 12 geteilt durch 6, das macht zwei Stücke für jeden Gast. Kommt bitte alle!

**Abschluss:** Der verbotene Gast: Die Rechenmaschine läuft wieder!

**Rückblick:** Im Café qualmte die Rechenmaschine, weil x − 4 für x = 4 null wird und niemand durch null teilen kann. Diese Zahl gehört nicht zur Definitionsmenge.

### Herr Komma: „Die goldene Gondel“

**Einleitung:** Wer in einer goldenen Gondel landet, fährt umsonst. Der Betreiber sagt: „Entweder ja oder nein, also fifty-fifty!“ Das kann ich so nicht stehen lassen.

1. Frag Betreiber Herrn Nabe nach den Gondeln. (Betreiber Herr Nabe (Riesenrad))
   Betreiber Herr Nabe: „24 Gondeln drehen sich hier, 6 davon sind golden. Entweder man erwischt eine oder nicht. Zwei Möglichkeiten, also die Hälfte. Logisch!“
2. Rechne mit Losverkäufer Herrn Glückspilz Chancen aus. (Losverkäufer Herr Glückspilz (Losbude)) – 2 Übungsaufgaben aus M09-WKT-02
   Losverkäufer Herr Glückspilz: „Bei mir hängt aus, wie viele Gewinne im Eimer sind. Ehrlich währt am längsten! Rechnest du zwei Chancen nach?“
3. Bestimme mit Herrn Komma Anteile. (Herr Komma) – 1 Übungsaufgabe aus M09-WKT-02, M08-HFK-01
   Herr Komma: „Zwei Möglichkeiten sind nicht automatisch gleich wahrscheinlich! Erst eine Übung, dann rechnest du die Chance auf eine goldene Gondel aus.“
   - **Kernaufgabe `wb-komma-gondel`:** Das Riesenrad hat 24 Gondeln, 6 davon sind golden. Man landet in jeder Gondel mit derselben Wahrscheinlichkeit. Mit wie viel Prozent Wahrscheinlichkeit landet man in einer goldenen Gondel?
     - **Antwort:** 25
     - Hinweis 1: Es zählt nicht, dass es nur „ja“ oder „nein“ gibt. Welcher Anteil der Gondeln ist golden?
     - Hinweis 2: Teile die Zahl der goldenen Gondeln durch die Zahl aller Gondeln, kürze und wandle in Prozent um: $\tfrac{6}{24}$
     - Musterlösung: Anteil der goldenen Gondeln: $\tfrac{6}{24} = \tfrac{1}{4}$ · In Prozent: $\tfrac{1}{4} = \tfrac{25}{100} = 25\,\%$

**Finale:** 6 von 24 Gondeln sind golden. Das ist ein Viertel, also 25 Prozent und nicht 50. Herr Nabe hat das Schild geändert. Die Leute fahren trotzdem mit, wegen der Aussicht.

**Abschluss:** Die goldene Gondel: 25 Prozent, nicht fifty-fifty!

**Rückblick:** Am Riesenrad sollte die Chance auf eine goldene Gondel ein Halb sein. Weil nur 6 von 24 Gondeln golden sind, beträgt sie ein Viertel.

### Frau Maß: „Das doppelte Sonnensegel“

**Einleitung:** Unser Sonnensegel soll doppelt so lang und doppelt so breit werden. Also hat man doppelt so viel Stoff bestellt. Und jetzt sitzt das halbe Strandbad in der Sonne!

1. Frag Bademeisterin Frau Bahn nach dem Segel. (Bademeisterin Frau Bahn (Strandbad))
   Bademeisterin Frau Bahn: „Das alte Segel war 3 Meter lang und 2 Meter breit, also 6 Quadratmeter. Für das neue habe ich 12 bestellt. Das Doppelte! Trotzdem fehlt ganz viel.“
2. Frag Vermesserin Frau Lot nach gestreckten Flächen. (Vermesserin Frau Lot (Vermessungsamt)) – 2 Übungsaufgaben aus M09-FLA-01
   Vermesserin Frau Lot: „Wird jede Länge mit k multipliziert, wird der Flächeninhalt mit k mal k multipliziert. Das vergessen fast alle. Rechne selbst!“
3. Berechne mit Frau Maß Flächeninhalte. (Frau Maß) – 1 Übungsaufgabe aus M09-FLA-01, M07-DET-01
   Frau Maß: „Das Segel wächst in der Länge und in der Breite! Erst eine Übung, dann der Stoff für das neue Segel. Schnell, bevor noch jemand einen Sonnenbrand bekommt.“
   - **Kernaufgabe `wb-mass-segel`:** Das alte Sonnensegel ist ein Rechteck, 3 m lang und 2 m breit. Das neue soll doppelt so lang und doppelt so breit werden. Wie viele Quadratmeter Stoff braucht man für das neue Segel?
     - **Antwort:** 24
     - Hinweis 1: Bestimme zuerst die Länge und die Breite des neuen Segels.
     - Hinweis 2: Multipliziere die neue Länge mit der neuen Breite.
     - Musterlösung: Neue Länge: $2 \cdot 3\ \text{m} = 6\ \text{m}$ · Neue Breite: $2 \cdot 2\ \text{m} = 4\ \text{m}$ · Flächeninhalt: $A = 6\ \text{m} \cdot 4\ \text{m} = 24\ \text{m}^{2}$ · Kontrolle mit dem Streckungsfaktor k = 2: $2^2 \cdot 6\ \text{m}^{2} = 24\ \text{m}^{2}$

**Finale:** Das neue Segel ist 6 Meter lang und 4 Meter breit. Das sind 24 Quadratmeter, also das Vierfache. Doppelte Längen, vierfache Fläche. Es fehlen also noch 12 Quadratmeter. Der restliche Stoff kommt morgen, bis dahin gibt es Sonnenhüte.

**Abschluss:** Das doppelte Sonnensegel: Schatten für alle!

**Rückblick:** Ein Sonnensegel wurde in Länge und Breite verdoppelt, der Stoff aber nur verdoppelt statt vervierfacht. Statt 24 Quadratmetern waren es nur 12.

### Herr Winkel: „Das Boot im Lichtkegel“

**Einleitung:** Vom Leuchtturm aus sehe ich ein Boot treiben. Das Funkgerät ist kaputt. Wie weit ist es entfernt? Schwimmen möchte ich nicht, aber einen Winkel habe ich!

1. Frag Leuchtturmwärterin Frau Blink nach ihren Messwerten. (Leuchtturmwärterin Frau Blink (Leuchtturm))
   Leuchtturmwärterin Frau Blink: „Die Lampe ist 28 Meter über dem Felsen, und der Fels ragt 2 Meter aus dem Wasser. Von der Lampe aus sehe ich das Boot genau 45 Grad unter der Waagrechten. Hilft das?“
2. Übe mit Bootsbauer Herrn Kiel Seitenverhältnisse. (Bootsbauer Herr Kiel (Bootsbau)) – 2 Übungsaufgaben aus M09-TRI-01
   Bootsbauer Herr Kiel: „Gegenkathete, Ankathete, Hypotenuse. Im Bootsbau lernt man das vor dem Schwimmen. Welche ist welche?“
3. Rechne mit Herrn Winkel am Dreieck. (Herr Winkel) – 1 Übungsaufgabe aus M09-TRI-01, M08-DRE-01
   Herr Winkel: „Ein rechter Winkel, eine Seite, ein weiterer Winkel. Das genügt! Wärm dich kurz auf, dann berechnest du die Entfernung.“
   - **Kernaufgabe `wb-winkel-boot`:** Der Leuchtturm steht senkrecht auf einem Felsen. Der Fels ragt 2 m aus dem Wasser, die Lampe ist 28 m über dem Felsen. Von der Lampe aus sieht man das Boot 45° unter der Waagrechten. Wie viele Meter ist das Boot auf dem Wasser vom Punkt senkrecht unter der Lampe entfernt?
     - **Antwort:** 30
     - Hinweis 1: Bestimme zuerst, wie hoch die Lampe über dem Wasser ist. Zeichne dann das rechtwinklige Dreieck aus Lampe, Punkt darunter und Boot.
     - Hinweis 2: Auch beim Boot ist der Winkel 45° groß (Wechselwinkel). Die Höhe ist die Gegenkathete, die Entfernung die Ankathete: $\tan 45^\circ = 1$
     - Musterlösung: Höhe der Lampe über dem Wasser: $28\ \text{m} + 2\ \text{m} = 30\ \text{m}$ · Tangens beim Boot (Entfernung e): $\tan 45^\circ = \frac{30\ \text{m}}{e} = 1$ · Also sind Höhe und Entfernung gleich groß: $e = 30\ \text{m}$

**Finale:** Die Lampe ist 28 plus 2, also 30 Meter über dem Wasser. Der Tangens von 45 Grad ist 1. Also ist das Boot auf dem Wasser genauso weit vom Turm entfernt: 30 Meter. Frau Dolle hat es schnell zurückgeholt. Es war leer. Jemand hatte den Knoten nicht richtig gemacht.

**Abschluss:** Das Boot im Lichtkegel: 30 Meter vom Turm!

**Rückblick:** Aus der Höhe der Lampe und einem Winkel von 45 Grad berechnete Herr Winkel die Entfernung eines Bootes: 30 Meter.

### Frau Kubik: „Die Stange in der Kiste“

**Einleitung:** Eine dünne, 12,5 Dezimeter lange Stange muss per Kiste verschickt werden. Die längste Kiste ist aber nur 12 Dezimeter lang. Absägen kommt nicht infrage!

1. Frag Postbote Herrn Marke nach der größten Kiste. (Postbote Herr Marke (Post))
   Postbote Herr Marke: „Die größte Kiste ist innen 12 Dezimeter lang, 4 breit und 3 hoch. Deine Stange hat 12,5. Tut mir leid, passt nicht. Oder doch?“
2. Rechne mit Steinmetzin Frau Kante Diagonalen aus. (Steinmetzin Frau Kante (Steinmetz)) – 1 Übungsaufgabe aus M09-RAU-01
   Steinmetzin Frau Kante: „Im Quader ist die Diagonale immer länger als jede Kante. Erst eine Fläche, dann der Raum. Schritt für Schritt! Übe einmal, dann nimm dir die kleine Seite der Kiste vor.“
   - **Kernaufgabe `wb-kubik-stirnseite`:** Die Kiste ist innen 12 dm lang, 4 dm breit und 3 dm hoch. Berechne die Länge der Diagonalen der kleinsten Seitenfläche (4 dm breit und 3 dm hoch) in Dezimetern.
     - **Antwort:** 5
     - Hinweis 1: Die Diagonale teilt das Rechteck in zwei rechtwinklige Dreiecke.
     - Hinweis 2: Satz des Pythagoras mit der Diagonalen d: $d^2 = 4^2 + 3^2$
     - Musterlösung: Satz des Pythagoras: $d^2 = 4^2 + 3^2 = 16 + 9 = 25$ · Wurzel ziehen: $d = 5\ \text{dm}$
3. Prüfe mit Frau Kubik die Längen im Körper. (Frau Kubik) – 1 Übungsaufgabe aus M09-RAU-01, M08-RAU-01
   Frau Kubik: „Schräg legen, natürlich! Quer durch den ganzen Raum. Nach einer Übung rechnest du aus, wie lang die Stange dafür höchstens sein darf.“
   - **Kernaufgabe `wb-kubik-stange`:** Die Kiste ist innen 12 dm lang, 4 dm breit und 3 dm hoch. Eine dünne Stange soll schräg von einer Ecke unten zur gegenüberliegenden Ecke oben liegen. Wie viele Dezimeter lang darf sie höchstens sein? Berechne die Raumdiagonale.
     - **Antwort:** 13
     - Hinweis 1: Berechne zuerst die Diagonale der kleinen Seitenfläche (4 dm breit, 3 dm hoch).
     - Hinweis 2: Diese Diagonale und die 12 dm lange Kante stehen senkrecht aufeinander. Die Raumdiagonale e ist die Hypotenuse: $e^2 = 12^2 + d^2$
     - Musterlösung: Diagonale der kleinen Seitenfläche: $d^2 = 4^2 + 3^2 = 25 \;\Rightarrow\; d = 5\ \text{dm}$ · Raumdiagonale: $e^2 = 12^2 + 5^2 = 144 + 25 = 169$ · Wurzel ziehen: $e = 13\ \text{dm}$

**Finale:** Die kleine Seite: 4 zum Quadrat plus 3 zum Quadrat sind 25, die Diagonale misst also 5 Dezimeter. Dann 12 zum Quadrat plus 5 zum Quadrat sind 169, und die Wurzel daraus ist 13. Bis 13 Dezimeter passt alles hinein, die Stange hat nur 12,5. Ab die Post!

**Abschluss:** Die Stange in der Kiste: Schräg passt sie hinein!

**Rückblick:** Eine 12,5 Dezimeter lange Stange sollte in eine Kiste mit 12, 4 und 3 Dezimetern Kantenlänge. Schräg ging es, denn die Raumdiagonale ist 13 Dezimeter lang.

### Herr Unbekannt: „Die leere Preistafel“

**Einleitung:** Der Regen hat die Preistafel vom Café abgewaschen! Zwei Preise sind weg, der für ein Stück Kuchen und der für einen Tee. Aber es gibt noch Kassenzettel. Suchen wir sie!

1. Frag Wirtin Frau Möhre nach dem ersten Kassenzettel. (Wirtin Frau Möhre (Café Wurzelwerk))
   Wirtin Frau Möhre: „Ein Zettel ist noch da: zwei Stück Kuchen und ein Tee für 8 Euro. Den zweiten hat der Bürgermeister mitgenommen.“
2. Hol dir im Rathaus den zweiten Kassenzettel. (Bürgermeister Herr Moos (Rathaus)) – 2 Übungsaufgaben aus M09-LGS-01
   Bürgermeister Herr Moos: „Ein Stück Kuchen und ein Tee, 5 Euro. Köstlich! Aus zwei Gleichungen kann man beide Preise finden, sagt man. Kannst du so etwas?“
3. Löse mit Herrn Unbekannt Gleichungssysteme. (Herr Unbekannt) – 1 Übungsaufgabe aus M09-LGS-01, M09-LGS-02
   Herr Unbekannt: „Zwei Zettel, zwei Gleichungen, zwei Unbekannte. Herrlich! Erst aufwärmen, dann holst du die beiden Preise zurück.“
   - **Kernaufgabe `wb-unbekannt-preise`:** Kassenzettel eins: zwei Stück Kuchen und ein Tee kosten zusammen 8 €. Kassenzettel zwei: ein Stück Kuchen und ein Tee kosten zusammen 5 €. Bestimme beide Preise. Ein Stück Kuchen kostet x Euro, ein Tee y Euro. $\begin{aligned} \text{I}{:}&\ 2 \cdot x + y = 8 \\ \text{II}{:}&\ x + y = 5 \end{aligned}$
     - **Antwort:** 3; 2
     - Hinweis 1: Vergleiche die beiden Zettel: Was steht auf dem ersten mehr als auf dem zweiten?
     - Hinweis 2: Ziehe Gleichung II von Gleichung I ab. Dann fällt y weg: $(2 \cdot x + y) - (x + y) = 8 - 5$
     - Musterlösung: Gleichung I minus Gleichung II: $x = 8 - 5 = 3$ · In Gleichung II einsetzen: $3 + y = 5 \;\Rightarrow\; y = 2$ · Probe in Gleichung I: $2 \cdot 3 + 2 = 8$

**Finale:** Zettel eins minus Zettel zwei: Ein Stück Kuchen kostet 8 minus 5, also 3 Euro. Dann kostet der Tee 5 minus 3, also 2 Euro. Probe: zweimal 3 plus 2 sind 8. Stimmt!

**Abschluss:** Die leere Preistafel: Kuchen 3 Euro, Tee 2 Euro!

**Rückblick:** Der Regen hatte zwei Preise abgewaschen. Mit zwei Kassenzetteln und einem Gleichungssystem kamen sie zurück: 3 Euro und 2 Euro.

### Frau Zufall: „Der verdächtige Würfel“

**Einleitung:** Auf der Kirmes gewinnt eine Bude ständig mit der Sechs. Pech oder Betrug? Ein Wurf verrät nichts. Aber sehr viele Würfe verraten eine Menge!

1. Frag Gespenst Frau Schauder, was es beobachtet hat. (Gespenst Frau Schauder (Geisterbahn))
   Gespenst Frau Schauder: „Buuuh! Ich habe jeden Wurf gezählt, Gespenster haben Zeit. 600 Würfe, davon 200 Sechsen. Unheimlich, oder?“
2. Berechne mit Herrn Glückspilz Wahrscheinlichkeiten. (Losverkäufer Herr Glückspilz (Losbude)) – 2 Übungsaufgaben aus M09-WKT-01
   Losverkäufer Herr Glückspilz: „Bei einem fairen Würfel ist jede Zahl gleich wahrscheinlich. Günstige durch mögliche Ergebnisse. Los geht es!“
3. Werte mit Frau Zufall die Würfe aus. (Frau Zufall) – 1 Übungsaufgabe aus M09-WKT-01, M08-DAT-01
   Frau Zufall: „200 von 600! Ist das viel? Eine Aufgabe zum Eingrooven, dann rechnest du aus, was man bei einem fairen Würfel erwarten würde.“
   - **Kernaufgabe `wb-zufall-sechsen`:** Ein Würfel wurde 600-mal geworfen, dabei fielen 200 Sechsen. Wie viele Sechsen erwartet man bei 600 Würfen im Durchschnitt, wenn der Würfel fair ist?
     - **Antwort:** 100
     - Hinweis 1: Bei einem fairen Würfel sind alle sechs Augenzahlen gleich wahrscheinlich.
     - Hinweis 2: Die Wahrscheinlichkeit für eine Sechs ist ein Sechstel. Berechne diesen Anteil von 600: $\tfrac{1}{6} \cdot 600$
     - Musterlösung: Wahrscheinlichkeit für eine Sechs: $P = \tfrac{1}{6}$ · Erwartete Anzahl: $\tfrac{1}{6} \cdot 600 = 100$ · Gefallen sind 200 Sechsen, also doppelt so viele.

**Finale:** Bei 600 Würfen erwartet man etwa 100 Sechsen. 200 sind doppelt so viele, das ist bei einem fairen Würfel praktisch ausgeschlossen. Auf der Eins klebte Kaugummi! Sie lag deshalb oft unten, und gegenüber liegt die Sechs. Jetzt gibt es einen neuen Würfel und Freirunden für alle.

**Abschluss:** Der verdächtige Würfel: Kaugummi auf der Eins!

**Rückblick:** Bei 600 Würfen fielen 200 statt etwa 100 Sechsen. Die lange Versuchsreihe zeigte, dass der Würfel nicht fair war.

### Frau Zirkel: „Der gerechte Brunnen“

**Einleitung:** Burg, Torwache und Försterei wollen einen gemeinsamen Brunnen. Er soll von allen dreien gleich weit entfernt sein. Raten hilft nicht, konstruieren schon!

1. Frag Torwächter Herrn Hellebarde nach seinem Wunsch. (Torwächter Herr Hellebarde (Torwache))
   Torwächter Herr Hellebarde: „Direkt vor meiner Tür, natürlich! Der Förster will ihn vor seiner. Gleich weit von uns beiden? Davon gibt es doch unendlich viele Punkte!“
2. Übe mit Förster Herrn Farn Ortslinien. (Förster Herr Farn (Försterei)) – 1 Übungsaufgabe aus M07-ORT-01, M07-ORT-02
   Förster Herr Farn: „Ich finde die Mitte zwischen zwei Bäumen mit einer Schnur. Aber es gibt noch mehr Punkte, die gleich weit von Herrn Hellebarde und mir entfernt sind. Übe einmal, dann sag mir, wo sie liegen!“
   - **Kernaufgabe `wb-zirkel-ortslinie`:** Der Brunnen soll von der Torwache T und von der Försterei F gleich weit entfernt sein. Auf welcher Linie liegen alle Punkte, für die das gilt?
     - Auswahl: auf der Geraden TF / auf der Parallelen zur Geraden TF durch die Burg / auf dem Kreis um T durch F / auf der Mittelsenkrechten der Strecke TF
     - **Antwort:** auf der Mittelsenkrechten der Strecke TF
     - Hinweis 1: Ein Punkt ist leicht zu finden: Er liegt genau in der Mitte zwischen T und F. Wo liegen weitere?
     - Hinweis 2: Zeichne um T und um F zwei gleich große Kreise, die sich schneiden. Verbinde die beiden Schnittpunkte.
     - Musterlösung: Jeder Schnittpunkt zweier gleich großer Kreise um T und F ist von beiden Orten gleich weit entfernt. · Alle diese Punkte bilden die Mittelsenkrechte der Strecke TF.
3. Plane mit Frau Zirkel die Konstruktion. (Frau Zirkel) – 1 Übungsaufgabe aus M08-DRE-02, M07-ORT-02
   Frau Zirkel: „Drei Orte, ein Dreieck, und irgendwo der gerechte Punkt. Ich habe alles auf einen Plan gezeichnet. Nach einer Übung bestimmst du, wo der Brunnen hinkommt.“
   - **Kernaufgabe `wb-zirkel-brunnen`:** Auf dem Plan liegen die Burg bei B(1 | 1), die Torwache bei T(9 | 1) und die Försterei bei F(1 | 7). Der Brunnen W soll von allen drei Orten gleich weit entfernt sein. Bestimme die Koordinaten von W. *(mit Abbildung)*
     - **Antwort:** 5; 4
     - Hinweis 1: W liegt auf den Mittelsenkrechten der Dreiecksseiten. Beginne mit den Strecken BT und BF.
     - Hinweis 2: Die Strecke BT verläuft waagrecht, ihre Mittelsenkrechte also senkrecht durch ihren Mittelpunkt. Bei der Strecke BF ist es umgekehrt.
     - Musterlösung: Mittelsenkrechte der Strecke BT: $x = \tfrac{1 + 9}{2} = 5$ · Mittelsenkrechte der Strecke BF: $y = \tfrac{1 + 7}{2} = 4$ · Schnittpunkt der Mittelsenkrechten (Umkreismittelpunkt): $W(5 \mid 4)$

**Finale:** Alle Punkte, die von zwei Orten gleich weit entfernt sind, liegen auf der Mittelsenkrechten ihrer Verbindungsstrecke. Wo sich die Mittelsenkrechten des Dreiecks schneiden, liegt der Umkreismittelpunkt, auf unserem Plan bei (5 | 4). Genau dort wird gegraben!

**Abschluss:** Der gerechte Brunnen: gleich weit für alle drei!

**Rückblick:** Ein Brunnen sollte von drei Orten gleich weit entfernt sein. Frau Zirkel fand ihn als Schnittpunkt der Mittelsenkrechten.

### Herr Pfeil: „Die sparsame Drohne“

**Einleitung:** Die Post testet eine Drohne. Ihr Akku reicht für 6 Kilometer. Auf der Karte liegt das Ziel 3 Kilometer weiter rechts und 4 Kilometer weiter oben. Schafft sie den Hinflug? Alle sagen Nein!

1. Frag Postbote Herrn Marke nach dem Flugplan. (Postbote Herr Marke (Post))
   Postbote Herr Marke: „3 plus 4 sind 7 Kilometer, der Akku reicht für 6. Ich habe den Flug abgesagt. Mit dem Fahrrad fahre ich ja auch 7 Kilometer!“
2. Berechne mit Vermesserin Frau Lot Beträge von Vektoren. (Vermesserin Frau Lot (Vermessungsamt)) – 2 Übungsaufgaben aus M09-VEK-01
   Vermesserin Frau Lot: „Eine Drohne muss nicht den Straßen folgen. Die Luftlinie ist der Betrag des Vektors. Das rechnen wir ständig.“
3. Prüfe mit Herrn Pfeil den Flug. (Herr Pfeil) – 1 Übungsaufgabe aus M09-VEK-01, M08-GER-01
   Herr Pfeil: „Immer dem Pfeil nach, quer über die Dächer! Erst eine Übung, dann rechnest du den Flugweg aus. Vielleicht darf sie doch starten!“
   - **Kernaufgabe `wb-pfeil-drohne`:** Auf der Karte liegt das Ziel 3 km weiter rechts und 4 km weiter oben als die Post. Die Drohne fliegt auf geradem Weg. Wie viele Kilometer ist der Hinflug lang? Berechne den Betrag des Vektors. $\vec{v} = \begin{pmatrix} 3 \\ 4 \end{pmatrix}$
     - **Antwort:** 5
     - Hinweis 1: Die Koordinaten des Vektors sind die Kathetenlängen eines rechtwinkligen Dreiecks. Welche Seite ist der Flugweg?
     - Hinweis 2: Satz des Pythagoras: $\lvert \vec{v} \rvert = \sqrt{3^2 + 4^2}$
     - Musterlösung: Betrag des Vektors: $\lvert \vec{v} \rvert = \sqrt{3^2 + 4^2} = \sqrt{9 + 16} = \sqrt{25} = 5$ · Der Hinflug ist 5 km lang. Der Akku reicht für 6 km.

**Finale:** 3 zum Quadrat plus 4 zum Quadrat sind 25, die Wurzel ist 5. Der Vektor ist 5 Kilometer lang. Der Akku reicht! Für den Hinweg jedenfalls. Zurück nimmt Herr Marke sie auf dem Gepäckträger mit.

**Abschluss:** Die sparsame Drohne: nur 5 Kilometer Luftlinie!

**Rückblick:** Eine Drohne sollte auf der Karte 3 Kilometer nach rechts und 4 nach oben. Statt 7 Kilometern Straße waren es nur 5 Kilometer Luftlinie.

### Herr Zins: „Zwei Sparbücher“

**Einleitung:** In einer Frachtkiste lagen zwei alte Sparbücher. Der Finder darf sich eines aussuchen und bekommt die Zinsen für ein Jahr. Er will das mit dem höheren Zinssatz. Moment!

1. Lies mit Kontorist Herrn Frachtbrief die Sparbücher. (Kontorist Herr Frachtbrief (Hafenkontor))
   Kontorist Herr Frachtbrief: „Buch eins: 1000 Euro zu 2 Prozent. Buch zwei: 500 Euro zu 3 Prozent. Drei ist mehr als zwei, also Buch zwei. Oder?“
2. Rechne mit Filialleiterin Frau Regal Prozente. (Filialleiterin Frau Regal (Supermarkt)) – 2 Übungsaufgaben aus M07-PRO-01
   Filialleiterin Frau Regal: „Zwanzig Prozent auf eine Gurke sind auch weniger als fünf Prozent auf einen Kühlschrank. Rechnen wir nach!“
3. Vergleiche mit Herrn Zins die Angebote. (Herr Zins) – 1 Übungsaufgabe aus M07-ZIN-01, M07-PRO-01
   Herr Zins: „Nie nur auf den Prozentsatz schauen! Das Kapital zählt genauso. Eine Übung mit mir, dann berechnest du die Zinsen für beide Sparbücher.“
   - **Kernaufgabe `wb-zins-sparbuecher`:** Auf Sparbuch eins liegen 1000 € zu 2 % Zinsen im Jahr, auf Sparbuch zwei 500 € zu 3 % Zinsen im Jahr. Berechne für beide Sparbücher die Jahreszinsen.
     - **Antwort:** 20; 15
     - Hinweis 1: Das Kapital ist der Grundwert, die Zinsen sind der Prozentwert.
     - Hinweis 2: Berechne bei jedem Sparbuch zuerst 1 % des Kapitals.
     - Musterlösung: Sparbuch eins: $1000\ \text{€} \cdot \tfrac{2}{100} = 20\ \text{€}$ · Sparbuch zwei: $500\ \text{€} \cdot \tfrac{3}{100} = 15\ \text{€}$ · Sparbuch eins bringt 5 € mehr Zinsen.

**Finale:** 2 Prozent von 1000 Euro sind 20 Euro. 3 Prozent von 500 Euro sind nur 15 Euro. Der kleinere Zinssatz bringt hier mehr Zinsen. Der Finder hat mich zum Fischbrötchen eingeladen.

**Abschluss:** Zwei Sparbücher: 2 Prozent schlagen 3 Prozent!

**Rückblick:** Ein Finder wollte das Sparbuch mit 3 Prozent. Die 2 Prozent auf das größere Kapital brachten aber 20 statt 15 Euro Zinsen.

### Frau Kehrwert: „Viele Hände“

**Einleitung:** Neun Windräder müssen vor dem Sturm geprüft werden. Vier Leute brauchen dafür 6 Stunden. Der Sturm kommt aber in 4 Stunden! Doppelt so viele Leute, doppelt so viel Zeit?

1. Frag Technikerin Frau Volt nach dem Zeitplan. (Technikerin Frau Volt (Umspannwerk))
   Technikerin Frau Volt: „Der Computer sagt: 8 Leute, 12 Stunden. Je mehr Leute, desto länger? Das kann doch gar nicht sein!“
2. Sprich mit Bäuerin Frau Knollinger über Helferinnen und Helfer. (Bäuerin Frau Knollinger (Hof Knollinger)) – 2 Übungsaufgaben aus M07-IND-02
   Bäuerin Frau Knollinger: „Bei der Ernte gilt: Je mehr Hände, desto schneller sind wir fertig. Aber wie viel schneller genau? Rechnest du mir zwei Fälle vor?“
3. Berechne mit Frau Kehrwert die Zeit. (Frau Kehrwert) – 1 Übungsaufgabe aus M08-FKT-01, M07-IND-01
   Frau Kehrwert: „Der Computer hat direkt statt indirekt gerechnet! Üben wir kurz, dann rechnest du aus, wie lange 8 Leute wirklich brauchen.“
   - **Kernaufgabe `wb-kehrwert-windraeder`:** 4 Leute brauchen 6 Stunden, um alle Windräder zu prüfen. Alle arbeiten gleich schnell. Wie viele Stunden brauchen 8 Leute für dieselbe Arbeit?
     - **Antwort:** 3
     - Hinweis 1: Die Zuordnung ist indirekt proportional: Das Produkt aus Anzahl der Leute und Zeit bleibt gleich.
     - Hinweis 2: Berechne zuerst, wie viele Stunden eine Person allein brauchen würde: $4 \cdot 6$
     - Musterlösung: Eine Person allein (Stunden): $4 \cdot 6 = 24$ · 8 Leute zusammen (Stunden): $24 : 8 = 3$ · In 4 Stunden kommt der Sturm. Die Zeit reicht also.

**Finale:** 4 Leute mal 6 Stunden sind 24 Arbeitsstunden. Bei 8 Leuten sind das 24 geteilt durch 8, also 3 Stunden. Eine Stunde vor dem Sturm fertig! Bei indirekter Proportionalität bleibt das Produkt gleich.

**Abschluss:** Viele Hände: Alle Windräder sind sturmfest!

**Rückblick:** Acht statt vier Leute prüften die Windräder. Weil Personen und Zeit indirekt proportional sind, brauchten sie nur 3 statt 6 Stunden.

### Herr Gerade: „Zwei Tarife für eine Brücke“

**Einleitung:** Für Führungen über die Schluchtbrücke gibt es zwei Tarife. Eine Schulklasse mit 25 Personen will den günstigeren und fragt mich, welcher das ist. Das kommt darauf an!

1. Frag Kuratorin Frau Vitrine nach dem ersten Tarif. (Kuratorin Frau Vitrine (Museum))
   Kuratorin Frau Vitrine: „Bei uns zahlt man 10 Euro Grundgebühr und dann 2 Euro pro Person. Bei wenigen Leuten klagen alle über die Grundgebühr.“
2. Frag Bahnhofsvorsteherin Frau Weiche nach dem zweiten Tarif. (Bahnhofsvorsteherin Frau Weiche (Bahnhof)) – 1 Übungsaufgabe aus M09-LIN-01
   Bahnhofsvorsteherin Frau Weiche: „Bei uns gibt es keine Grundgebühr, dafür 4 Euro pro Person. Als Gerade sieht man das sofort! Übe einmal, dann rechne beide Preise für die Klasse mit 25 Personen aus.“
   - **Kernaufgabe `wb-gerade-klasse`:** Eine Klasse kommt mit 25 Personen. Im Museum zahlt sie 10 € Grundgebühr und dazu 2 € pro Person. Am Bahnhof zahlt sie 4 € pro Person ohne Grundgebühr. Berechne beide Gesamtpreise. $\text{Museum:}\ y = 2 \cdot x + 10, \quad \text{Bahnhof:}\ y = 4 \cdot x$
     - **Antwort:** 60; 100
     - Hinweis 1: x steht für die Anzahl der Personen, y für den Gesamtpreis in Euro.
     - Hinweis 2: Setze in beide Gleichungen x = 25 ein.
     - Musterlösung: Museum: $2 \cdot 25 + 10 = 60$ · Bahnhof: $4 \cdot 25 = 100$ · Für die Klasse ist das Museum um 40 € günstiger.
3. Untersuche mit Herrn Gerade die Geraden. (Herr Gerade) – 1 Übungsaufgabe aus M09-LIN-01, M09-LIN-02
   Herr Gerade: „Die Klasse geht also ins Museum. Aber gilt das für jede Gruppe? y gleich 2 · x plus 10 und y gleich 4 · x: zwei Geraden, ein Schnittpunkt! Erst eine Übung, dann findest du ihn.“
   - **Kernaufgabe `wb-gerade-schnittpunkt`:** Im Museum zahlt man 10 € Grundgebühr und dazu 2 € pro Person, am Bahnhof 4 € pro Person ohne Grundgebühr. Bei wie vielen Personen kosten beide Tarife gleich viel? $\text{Museum:}\ y = 2 \cdot x + 10, \quad \text{Bahnhof:}\ y = 4 \cdot x$
     - **Antwort:** 5
     - Hinweis 1: Gesucht ist die x-Koordinate des Punktes, in dem sich die beiden Geraden schneiden.
     - Hinweis 2: Setze die beiden Terme gleich: $4 \cdot x = 2 \cdot x + 10$
     - Musterlösung: Terme gleichsetzen: $4 \cdot x = 2 \cdot x + 10$ · Auf beiden Seiten 2 · x subtrahieren: $2 \cdot x = 10$ · Durch 2 teilen: $x = 5$ · Probe: $4 \cdot 5 = 20 \quad \text{und} \quad 2 \cdot 5 + 10 = 20$

**Finale:** Bei 5 Personen kosten beide Tarife 20 Euro. Dort schneiden sich die Geraden. Darunter ist der Bahnhof billiger, darüber das Museum. Die Klasse mit 25 Personen zahlt 60 statt 100 Euro. Schnurgerade gespart!

**Abschluss:** Zwei Tarife für eine Brücke: Ab 6 Personen ins Museum!

**Rückblick:** Ein Tarif hatte eine Grundgebühr, der andere nicht. Der Schnittpunkt der beiden Geraden bei 5 Personen zeigte, wann welcher günstiger ist.

### Herr Binom: „Der geschrumpfte Wald“

**Einleitung:** Ein quadratisches Waldstück, 10 Meter lang und 10 Meter breit, wird in Länge und Breite um 3 Meter kürzer, kürzer. Der Förster rechnet 100 minus 9, also 91 Quadratmeter. Da stimmt was nicht, nicht!

1. Frag Förster Herrn Farn nach dem Waldstück. (Förster Herr Farn (Försterei))
   Förster Herr Farn: „10 zum Quadrat minus 3 zum Quadrat, das sind 91 Quadratmeter. So viele junge Bäume habe ich gekauft, einen pro Quadratmeter. Aber ein ganzer Haufen bleibt übrig! Wo ist mein Wald?“
2. Übe mit Sägemeister Herrn Span das Ausmultiplizieren. (Sägemeister Herr Span (Holzlager)) – 2 Übungsaufgaben aus M08-BIN-01
   Sägemeister Herr Span: „Schneide ich links einen Streifen ab und unten einen, dann ist die Ecke doppelt weg. Das muss man beachten! Rechne einmal selbst.“
3. Rechne mit Herrn Binom die Formel nach. (Herr Binom) – 1 Übungsaufgabe aus M08-BIN-01, M08-BIN-02
   Herr Binom: „Zweite binomische Formel, Formel! Eine Übung, Übung, dann rechnest du das Waldstück für den Förster aus.“
   - **Kernaufgabe `wb-binom-wald`:** Ein quadratisches Waldstück hat 10 m lange Seiten. Länge und Breite werden jeweils um 3 m kürzer. Berechne den neuen Flächeninhalt in Quadratmetern mit der zweiten binomischen Formel. Ergänze die Zahlen.
     - **Antwort:** 60; 49
     - Hinweis 1: In der zweiten binomischen Formel stehen drei Glieder. Der Förster hat das mittlere vergessen.
     - Hinweis 2: Mit a = 10 und b = 3 gilt: $(a - b)^2 = a^2 - 2 \cdot a \cdot b + b^2$
     - Musterlösung: Mittleres Glied: $2 \cdot 10 \cdot 3 = 60$ · Einsetzen: $(10 - 3)^2 = 100 - 60 + 9 = 49$ · Probe: $7 \cdot 7 = 49$ · Der neue Flächeninhalt: $A = 49\ \text{m}^{2}$

**Finale:** Das Quadrat von 10 minus 3 ist 100 minus 2 mal 10 mal 3 plus 9. Das sind 100 minus 60 plus 9, also 49. Probe: 10 minus 3 ist 7, und 7 mal 7 ist 49. Es passen also nur 49 Bäume hin. Es ist kein Wald verschwunden, der Förster hatte sich nur verrechnet, verrechnet.

**Abschluss:** Der geschrumpfte Wald: Platz für 49 Bäume!

**Rückblick:** Der Förster rechnete für ein verkleinertes Waldstück 100 minus 9. Mit der zweiten binomischen Formel kamen 49 Quadratmeter heraus.

### Frau Scheitel: „Der tiefste Punkt“

**Einleitung:** Der Trainer hat die Tauchbahn seines Teams als Term notiert: (x − 3)² + 2. Das ist der Abstand zum Seegrund in Metern. Wird das etwa gefährlich?

1. Frag Trainer Herrn Köpper nach der Tauchbahn. (Trainer Herr Köpper (Sprungturm))
   Trainer Herr Köpper: „x ist die Zeit in Sekunden. Am Anfang sind es 11 Meter bis zum Grund, nach einer Sekunde nur noch 6. Geht das so weiter? Dann rumst es!“
2. Lies mit Leuchtturmwärterin Frau Blink Extremwerte ab. (Leuchtturmwärterin Frau Blink (Leuchtturm)) – 2 Übungsaufgaben aus M08-EXT-01
   Leuchtturmwärterin Frau Blink: „Bei mir geht es um den höchsten Punkt, bei euch um den tiefsten. In der Scheitelform stehen beide schon da. Man muss nur hinsehen!“
3. Bestimme mit Frau Scheitel den kleinsten Wert. (Frau Scheitel) – 1 Übungsaufgabe aus M08-EXT-01, M08-BIN-02
   Frau Scheitel: „Ein Quadrat wird nie negativ! Das ist der ganze Trick. Eine Übung, dann suchst du den tiefsten Punkt der Tauchbahn. Hoffentlich können wir Entwarnung geben!“
   - **Kernaufgabe `wb-scheitel-tauchbahn`:** Der Term gibt an, wie viele Meter das Tauchteam x Sekunden nach dem Start vom Seegrund entfernt ist. Wie klein wird der Abstand, und nach wie vielen Sekunden ist das der Fall? $T(x) = (x - 3)^2 + 2$
     - **Antwort:** 2; 3
     - Hinweis 1: Ein Quadrat ist nie negativ. Welchen Wert hat es, wenn es so klein wie möglich ist?
     - Hinweis 2: Für welche Zahl x wird die Klammer null? Was bleibt dann vom Term übrig?
     - Musterlösung: Die Klammer wird null: $x - 3 = 0 \;\Rightarrow\; x = 3$ · Kleinster Wert: $T(3) = 0^2 + 2 = 2$ · Nach 3 Sekunden ist der Abstand am kleinsten. Er beträgt 2 m.

**Finale:** Das Quadrat ist am kleinsten, wenn es null ist, also für x gleich 3. Dann bleibt der Wert 2. Nach drei Sekunden ist der tiefste Punkt erreicht, immer noch 2 Meter über dem Grund. Danach geht es wieder hinauf!

**Abschluss:** Der tiefste Punkt: 2 Meter über dem Seegrund!

**Rückblick:** Ein Term beschrieb den Abstand einer Tauchbahn zum Seegrund. An der Scheitelform sah man den kleinsten Wert: 2 Meter nach 3 Sekunden.

### Frau Raute: „Das zerbrochene Fenster“

**Einleitung:** Im Kirchenfenster ist eine Raute zerbrochen! Nur die Maße der beiden Diagonalen sind bekannt: 6 und 8 Dezimeter. Reicht das für eine neue Scheibe?

1. Frag Organist Herrn Pfeife nach dem Fenster. (Organist Herr Pfeife (Kirche))
   Organist Herr Pfeife: „Ein sehr hohes C, dann hat es geklirrt. Der Rahmen hat vier gleich lange Seiten, aber keinen rechten Winkel an den Ecken.“
2. Erkenne mit Glaser Herrn Splitter Vierecke. (Glaser Herr Splitter (Glaserei)) – 1 Übungsaufgabe aus M08-VIE-01
   Glaser Herr Splitter: „Drache, Raute, Trapez: Ich brauche genaue Eigenschaften, sonst schneide ich falsch. Übe einmal, dann hilf mir, die beiden Diagonalen richtig hinzulegen!“
   - **Kernaufgabe `wb-raute-eigenschaft`:** Glaser Herr Splitter legt zwei Leisten als Diagonalen übereinander, 6 dm und 8 dm lang. Ihre Enden sind die Ecken der Scheibe. Wie muss er die Leisten legen, damit sicher eine Raute entsteht?
     - Auswahl: Sie halbieren sich gegenseitig und stehen senkrecht aufeinander. / Sie treffen sich an einem Ende im rechten Winkel. / Sie stehen senkrecht aufeinander, aber nur die längere wird halbiert. / Sie halbieren sich gegenseitig, stehen aber nicht senkrecht aufeinander.
     - **Antwort:** Sie halbieren sich gegenseitig und stehen senkrecht aufeinander.
     - Hinweis 1: Alle vier Seiten müssen gleich lang werden. Zeichne eine Raute mit beiden Diagonalen.
     - Hinweis 2: Die Diagonalen einer Raute sind ihre Symmetrieachsen. Was folgt daraus für Schnittpunkt und Winkel?
     - Musterlösung: Beide Diagonalen einer Raute sind Symmetrieachsen. Deshalb halbieren sie sich und stehen senkrecht aufeinander. · Stehen sie senkrecht aufeinander und wird nur eine Diagonale halbiert, entsteht ein Drachenviereck. Fehlt der rechte Winkel, entsteht ein Parallelogramm.
3. Beschreibe mit Frau Raute die neue Scheibe. (Frau Raute) – 1 Übungsaufgabe aus M08-VIE-01, M07-WIN-02
   Frau Raute: „In einer Raute halbieren sich die Diagonalen und stehen senkrecht aufeinander. Wie schön! Eine Übung noch, dann bestimmst du, wo die vier Ecken hinkommen.“
   - **Kernaufgabe `wb-raute-ecken`:** Die Diagonalen der Raute sind 6 dm und 8 dm lang. Frau Raute zeichnet sie auf das Glas und beginnt beim Schnittpunkt der Diagonalen. Wie weit sind die Ecken von diesem Punkt entfernt?
     - **Antwort:** 3; 4
     - Hinweis 1: Wo schneiden sich die Diagonalen einer Raute?
     - Hinweis 2: Der Schnittpunkt ist der Mittelpunkt beider Diagonalen.
     - Musterlösung: In der Raute halbieren sich die Diagonalen. · Kurze Diagonale: $6\ \text{dm} : 2 = 3\ \text{dm}$ · Lange Diagonale: $8\ \text{dm} : 2 = 4\ \text{dm}$

**Finale:** Die Diagonalen kreuzen sich genau in der Mitte im rechten Winkel. Von dort aus misst man 3, 4, 3 und 4 Dezimeter ab. Vier Punkte verbinden, fertig ist die Raute! Zwei Diagonalen legen sie eindeutig fest. Diagonalen sind eben die besten Linien.

**Abschluss:** Das zerbrochene Fenster: Die Raute sitzt wieder!

**Rückblick:** Von einer zerbrochenen Raute kannte man nur die Diagonalen. Weil sie sich halbieren und senkrecht stehen, war die Scheibe eindeutig festgelegt.

### Herr Kathete: „Die Katze auf der Mauer“

**Einleitung:** Auf der Burgmauer sitzt eine Katze, genau 4 Meter hoch. Meine Leiter ist 5 Meter lang. Wohin mit dem Leiterfuß, damit sie oben genau ankommt?

1. Frag Kastellan Herrn Zugbrücke nach der Katze. (Kastellan Herr Zugbrücke (Wurzelburg))
   Kastellan Herr Zugbrücke: „Die sitzt da seit dem Frühstück. Vorhin hat jemand die Leiter fast senkrecht hingestellt, da ist sie umgefallen. Rechnet bitte vorher!“
2. Übe mit Sägemeister Herrn Span am rechtwinkligen Dreieck. (Sägemeister Herr Span (Holzlager)) – 2 Übungsaufgaben aus M09-PYT-01
   Sägemeister Herr Span: „Mauer, Boden, Leiter: ein rechtwinkliges Dreieck. Die längste Seite liegt immer dem rechten Winkel gegenüber. Los!“
3. Rechne mit Herrn Kathete den Abstand aus. (Herr Kathete) – 1 Übungsaufgabe aus M09-PYT-01, M09-PYT-02
   Herr Kathete: „Die Leiter ist die Hypotenuse. Finger weg, ich halte sie fest! Du machst inzwischen eine Übung und berechnest dann, wo der Leiterfuß hinkommt.“
   - **Kernaufgabe `wb-kathete-leiter`:** Die Leiter ist 5 m lang. Ihr oberes Ende soll genau 4 m hoch an der senkrechten Burgmauer liegen. Der Boden ist waagrecht. Wie viele Meter muss der Leiterfuß von der Mauer entfernt sein?
     - **Antwort:** 3
     - Hinweis 1: Mauer, Boden und Leiter bilden ein rechtwinkliges Dreieck. Welche Seite ist die Hypotenuse?
     - Hinweis 2: Für den gesuchten Abstand a gilt: $a^2 + 4^2 = 5^2$
     - Musterlösung: Satz des Pythagoras: $a^2 + 4^2 = 5^2$ · Nach dem Quadrat des Abstands auflösen: $a^2 = 25 - 16 = 9$ · Wurzel ziehen: $a = 3\ \text{m}$

**Finale:** 5 zum Quadrat minus 4 zum Quadrat sind 25 minus 16, also 9. Die Wurzel daraus ist 3. Drei Meter Abstand zur Mauer, und die Leiter reicht genau. Die Katze ist übrigens selbst heruntergesprungen.

**Abschluss:** Die Katze auf der Mauer: 3 Meter Abstand passen genau!

**Rückblick:** Eine 5 Meter lange Leiter sollte 4 Meter hoch reichen. Mit dem Satz des Pythagoras ergab sich ein Abstand von 3 Metern zur Mauer.

### Frau Wurzel: „Der quadratische Schatz“

**Einleitung:** Auf einem Feld bei der Alten Wurzel soll eine Truhe vergraben sein. Auf dem Zettel steht: „Quadratisches Feld, 49 Quadratmeter. Start an der Südwestecke, Truhe an der Südostecke.“ Graben wir der Sache auf den Grund!

1. Frag Bäuerin Frau Knollinger nach dem Feld. (Bäuerin Frau Knollinger (Hof Knollinger))
   Bäuerin Frau Knollinger: „Der Zettel ist von meiner Urgroßmutter! Von der Südwestecke geht es am Südrand entlang nach Osten. Mein Knecht hat 49 durch 4 geteilt, ist über 12 Meter gelaufen und hat dort gegraben. Nichts, nur Kartoffeln vom Nachbarn!“
2. Übe mit Förster Herrn Farn Quadratwurzeln. (Förster Herr Farn (Försterei)) – 2 Übungsaufgaben aus M09-WUR-01
   Förster Herr Farn: „Bäume und Zahlen haben eines gemeinsam: Die Wurzel ist das Wichtigste. Welche Zahl mal sich selbst passt?“
3. Rechne mit Frau Wurzel den Weg zur Truhe aus. (Frau Wurzel) – 1 Übungsaufgabe aus M09-WUR-01, M09-WUR-02
   Frau Wurzel: „Durch 4 teilt man den Umfang, nicht den Flächeninhalt! Eine Übung noch, dann berechnest du den Weg zur Truhe. Ich hole schon den Spaten.“
   - **Kernaufgabe `wb-wurzel-truhe`:** Das quadratische Feld hat einen Flächeninhalt von 49 m². Du stehst an der Südwestecke. Die Truhe liegt an der Südostecke. Du gehst auf dem kürzesten Weg, also nur an der Südseite entlang. Wie viele Meter musst du am Feldrand entlanggehen?
     - **Antwort:** 7
     - Hinweis 1: Dein Weg ist genau eine Seite des Quadrats. Wie hängen Seitenlänge und Flächeninhalt zusammen?
     - Hinweis 2: Gesucht ist die nicht negative Zahl, deren Quadrat 49 ist: $a = \sqrt{49}\ \text{m}$
     - Musterlösung: Flächeninhalt des Quadrats: $a^2 = 49\ \text{m}^{2}$ · Wurzel ziehen: $a = \sqrt{49}\ \text{m} = 7\ \text{m}$ · Der Weg von der Südwestecke zur Südostecke ist eine Seite lang, also 7 m.

**Finale:** Die Wurzel aus 49 ist 7. Auch (−7)² ergibt 49, aber eine Seitenlänge ist nie negativ. Jede Seite des Feldes ist also 7 Meter lang. Von der Südwestecke 7 Meter nach Osten, an der Südostecke ein Spatenstich, und da ist die Truhe! Darin: ein Rezept für Karottenkuchen. Frau Bruchmann hat geweint vor Glück.

**Abschluss:** Der quadratische Schatz: 7 Meter bis zur Truhe!

**Rückblick:** Auf einem quadratischen Feld mit 49 Quadratmetern lag eine Truhe an der Südostecke. Von der Südwestecke war es genau eine Seitenlänge: Die Wurzel aus 49 ist 7, also 7 Meter.

### Frau Kreisel: „Der zu kurze Riemen“

**Einleitung:** Das höchste Windrad steht still! Um das große Rad im Getriebe muss ein neuer Riemen. Der bestellte ist zu kurz, ganz knapp. Mir ist schon ganz schwindelig!

1. Frag Technikerin Frau Volt nach dem Riemen. (Technikerin Frau Volt (Umspannwerk))
   Technikerin Frau Volt: „Das Rad hat 2 Meter Durchmesser. Einmal außen herum ist etwa dreimal der Durchmesser, also habe ich 6 Meter bestellt. Und jetzt klafft da eine Lücke!“
2. Rechne mit Betreiber Herrn Nabe am Kreis. (Betreiber Herr Nabe (Riesenrad)) – 2 Übungsaufgaben aus M09-KRE-01
   Betreiber Herr Nabe: „Mit etwa drei komme ich bei 24 Gondeln auch nicht weit. Dafür gibt es Pi! Rechnest du zwei Kreise mit mir?“
3. Berechne mit Frau Kreisel Kreise und Kreisteile. (Frau Kreisel) – 1 Übungsaufgabe aus M09-KRE-01, M09-KRE-02
   Frau Kreisel: „Pi ist etwas mehr als 3, und dieses Etwas fehlt uns! Noch eine Runde, dann berechnest du, wie lang der Riemen sein muss.“
   - **Kernaufgabe `wb-kreisel-riemen`:** Das Rad hat 2 m Durchmesser. Der Riemen soll genau einmal außen herum reichen. Wie viele Meter lang muss er sein? Rechne mit dem Näherungswert 3,14 für π.
     - **Antwort:** 157/25
     - Hinweis 1: Gesucht ist der Umfang des Kreises. Achte darauf, ob Radius oder Durchmesser gegeben ist.
     - Hinweis 2: Umfang mit dem Durchmesser d: $u = \pi \cdot d$
     - Musterlösung: Umfang: $u = \pi \cdot 2\ \text{m} \approx 3{,}14 \cdot 2\ \text{m} = 6{,}28\ \text{m}$ · Zum bestellten Riemen fehlen: $6{,}28\ \text{m} - 6\ \text{m} = 0{,}28\ \text{m} = 28\ \text{cm}$

**Finale:** Der Umfang ist Pi mal Durchmesser: Pi mal 2 Meter, also rund 6,28 Meter. Es fehlten rund 28 Zentimeter! Der neue Riemen sitzt, das Windrad dreht sich und ich drehe mich mit.

**Abschluss:** Der zu kurze Riemen: Pi hat gefehlt!

**Rückblick:** Für ein Rad mit 2 Metern Durchmesser wurde ein 6 Meter langer Riemen bestellt. Der Umfang ist aber Pi mal 2 Meter, rund 6,28 Meter.

### Frau Strahl: „Der Schatten der Alten Wurzel“

**Einleitung:** Das Vermessungsamt braucht die Höhe des ältesten Baums. Hinaufklettern ist streng verboten, die Eulen beschweren sich sonst. Zum Glück scheint die Sonne!

1. Frag Förster Herrn Farn nach dem Schatten des Baums. (Förster Herr Farn (Försterei))
   Förster Herr Farn: „Den Schatten habe ich gerade mit dem Maßband gemessen: 60 Meter! Aber das ist der Schatten, nicht der Baum. Weiter weiß ich nicht.“
2. Übe mit Vermesserin Frau Lot die Strahlensätze. (Vermesserin Frau Lot (Vermessungsamt)) – 2 Übungsaufgaben aus M09-STR-02
   Vermesserin Frau Lot: „Neben dem Baum habe ich einen Stab aufgestellt, 1 Meter hoch. Sein Schatten ist gerade 2 Meter lang. Die Sonnenstrahlen sind parallel, das ist der Schlüssel!“
3. Rechne mit Frau Strahl die Streckung nach. (Frau Strahl) – 1 Übungsaufgabe aus M09-STR-01, M09-STR-02
   Frau Strahl: „Kleines Dreieck, großes Dreieck, gleiche Form! Erst eine Übung, dann berechnest du die Höhe des Baums.“
   - **Kernaufgabe `wb-strahl-baum`:** Ein 1 m hoher Stab wirft einen 2 m langen Schatten. Zur selben Zeit wirft die Alte Wurzel einen 60 m langen Schatten. Stab und Baum stehen senkrecht auf waagrechtem Boden, die Sonnenstrahlen sind parallel. Wie viele Meter hoch ist der Baum?
     - **Antwort:** 30
     - Hinweis 1: Stab und Baum bilden mit ihren Schatten zwei Dreiecke mit gleichen Winkeln. Vergleiche die beiden Schatten.
     - Hinweis 2: Die Höhen h und 1 m verhalten sich wie die Schatten: $\frac{h}{1\ \text{m}} = \frac{60\ \text{m}}{2\ \text{m}}$
     - Musterlösung: Verhältnis der Schatten: $60 : 2 = 30$ · Der Baum ist 30-mal so hoch wie der Stab: $h = 30 \cdot 1\ \text{m} = 30\ \text{m}$

**Finale:** Der Schatten des Baums ist 30-mal so lang wie der des Stabs. Also ist auch der Baum 30-mal so hoch wie der Stab. 30-mal 1 Meter sind 30 Meter! Und keine einzige Eule wurde geweckt.

**Abschluss:** Der Schatten der Alten Wurzel: 30 Meter hoch!

**Rückblick:** Die Höhe der Alten Wurzel ließ sich aus zwei Schatten berechnen. Mit den Strahlensätzen ergaben sich 30 Meter, ganz ohne Klettern.

## Zahlenheim – weitere Geschichten

### Herr Ziffer: „Der Hütchendieb“

**Einleitung:** Für den Sporttag stehen auf der 100-Meter-Bahn Hütchen, alle 10 Meter eins. Zehn Stück wurden bestellt, und jetzt reichen sie nicht! In der Sporthalle reden alle von einem Dieb. Zahlen lügen nicht. Gehst du der Sache nach?

1. Frag Hausmeisterin Frau Matte nach den Hütchen. (Hausmeisterin Frau Matte (Sporthalle))
   Hausmeisterin Frau Matte: „100 Meter, alle 10 Meter ein Hütchen: 100 geteilt durch 10 ist 10, also habe ich zehn bestellt. Beim Aufstellen haben sie nicht bis ans Ziel gereicht! Bestimmt war es der Jugendtrainer, der braucht ständig welche.“
2. Sprich im Vereinsheim mit Jugendtrainer Herrn Flanke. (Jugendtrainer Herr Flanke (Vereinsheim)) – 2 Übungsaufgaben aus M05-INT-02
   Jugendtrainer Herr Flanke: „Ich, ein Hütchendieb? Meine Hütchen sind blau, die vom Sporttag sind rot! Rechne lieber noch einmal nach. Beim Teilen kann man sich leicht vertun.“
3. Rechne mit Herrn Ziffer nach. (Herr Ziffer) – 1 Übungsaufgabe aus M05-INT-03
   Herr Ziffer: „Der Trainer ist unschuldig, und 100 geteilt durch 10 ist wirklich 10. Aber zehn was? Eine Aufgabe zum Warmwerden, dann nehmen wir uns die Bahn vor. Zeichne sie dir ruhig auf!“
   - **Kernaufgabe `zh-huetchen-bahn`:** Die Laufbahn ist 100 m lang. Am Start steht ein Hütchen, danach folgt alle 10 m ein weiteres, das letzte genau am Ziel. Wie viele Hütchen braucht man insgesamt?
     - **Antwort:** 11
     - Hinweis 1: Zeichne eine kürzere Bahn: 30 m lang, alle 10 m ein Hütchen. Zähle die Abschnitte und die Hütchen.
     - Hinweis 2: Berechne zuerst, wie viele Abschnitte es sind. Am Ende jedes Abschnitts steht ein Hütchen. Welches Hütchen fehlt dann noch?
     - Musterlösung: Berechne die Anzahl der Abschnitte. $100 : 10 = 10$ · Am Ende jedes Abschnitts steht ein Hütchen. Dazu kommt das Hütchen am Start. $10 + 1 = 11$ · Man braucht 11 Hütchen.

**Finale:** 100 geteilt durch 10 ist 10: Das sind zehn Abschnitte! Am Ende jedes Abschnitts steht ein Hütchen, und dazu kommt das am Start. Macht elf. Es wurde nie eins gestohlen, es war von Anfang an eins zu wenig. Frau Matte hat sich beim Trainer entschuldigt. Und er leiht ihr ein blaues.

**Abschluss:** Der Hütchendieb: Zehn Abschnitte, elf Hütchen!

**Rückblick:** Auf der 100-Meter-Bahn schien ein Hütchen gestohlen. Für zehn Abschnitte zu 10 Metern braucht man aber elf Hütchen, es war von Anfang an eins zu wenig.

### Frau Bruchmann: „Zwei Hälften und ein Rest“

**Einleitung:** In der Bäckerei stand gestern eine ganze Kirschtorte. Gestern wurde die Hälfte verkauft, heute wieder die Hälfte. Zwei Hälften sind ein Ganzes, also müsste sie weg sein. Aber im Kühlfach steht noch Torte! Wo kommt die her?

1. Frag Gesellen Herrn Teig nach der Kirschtorte. (Geselle Herr Teig (Bäckerei))
   Geselle Herr Teig: „Gestern habe ich die Hälfte der Torte verkauft. Heute habe ich von dem, was noch da war, wieder die Hälfte verkauft. Eine Hälfte und noch eine Hälfte. Der Rest ist mir unheimlich!“
2. Frag Frau Groschen in ihrem Laden, was sie gekauft hat. (Ladenbesitzerin Frau Groschen (Laden)) – 2 Übungsaufgaben aus M06-FRAC-01
   Ladenbesitzerin Frau Groschen: „Gestern habe ich Torte für meine Kundschaft geholt und heute wieder. Das Stück heute war kleiner, ganz bestimmt! Schauen wir uns einmal an, wann zwei Brüche gleich groß sind.“
3. Rechne mit Frau Bruchmann die Anteile zusammen. (Frau Bruchmann) – 1 Übungsaufgabe aus M06-FRAC-02
   Frau Bruchmann: „Heute war das Stück kleiner? Dann weiß ich, wo der Haken ist. Eine Aufgabe zum Aufwärmen, dann teilst du die Torte auf.“
   - **Kernaufgabe `zh-torte-rest`:** Von einer ganzen Kirschtorte wurde gestern die Hälfte verkauft. Heute wurde die Hälfte von dem verkauft, was noch da war. Welcher Anteil der ganzen Torte ist jetzt noch übrig? Gib den Anteil als Bruch an.
     - **Antwort:** 1/4
     - Hinweis 1: Zeichne die Torte als Kreis und halbiere sie. Welcher Teil war heute früh noch da?
     - Hinweis 2: Teile das übrige Stück noch einmal in zwei gleich große Teile. Wie viele solche Teile hätte die ganze Torte?
     - Musterlösung: Nach dem ersten Tag ist noch die Hälfte übrig. $1 - \tfrac{1}{2} = \tfrac{1}{2}$ · Heute wurde die Hälfte davon verkauft. $\tfrac{1}{2} \cdot \tfrac{1}{2} = \tfrac{1}{4}$ · Subtrahiere auch diesen Anteil. $\tfrac{1}{2} - \tfrac{1}{4} = \tfrac{1}{4}$

**Finale:** Gestern war es die Hälfte der ganzen Torte. Heute war es nur die Hälfte vom Rest, und die Hälfte von einem Halben ist ein Viertel. Ein Halb plus ein Viertel sind drei Viertel. Ein Viertel ist also übrig, ganz ohne Spuk. Frag bei Brüchen immer: ein Bruchteil wovon? Und jetzt hol zwei Gabeln!

**Abschluss:** Zwei Hälften und ein Rest: Ein Viertel ist noch da!

**Rückblick:** Von einer Torte wurde erst die Hälfte verkauft und dann die Hälfte vom Rest. Das sind zusammen drei Viertel, ein Viertel blieb übrig.

## Termstadt – weitere Geschichten

### Frau Kehrwert: „Der doppelte Chor“

**Einleitung:** Zum Stadtfest baut der Chor sein Podest auf und singt dann ein Lied. Zu zehnt dauert das zusammen 16 Minuten, im Programm sind aber nur 8 Minuten frei. Die Kirchenführerin hat deshalb zehn weitere Sängerinnen und Sänger eingeladen. Ob das hilft?

1. Frag Kirchenführerin Frau Gewölbe nach der Probe. (Kirchenführerin Frau Gewölbe (Stadtkirche))
   Kirchenführerin Frau Gewölbe: „12 Minuten Aufbau, 4 Minuten Lied. Mit zwanzig statt zehn Leuten geht alles doppelt so schnell, also sind wir nach 8 Minuten fertig. Das weiß doch jeder! Nur bei der Probe hat es länger gedauert. Haben die getrödelt?“
2. Frag Vorarbeiterin Frau Gabel, ob mehr Leute immer schneller sind. (Vorarbeiterin Frau Gabel (Güterhalle)) – 2 Übungsaufgaben aus M07-IND-01
   Vorarbeiterin Frau Gabel: „Bei uns klappt das! Zwei Leute laden einen Waggon in 6 Stunden aus, vier Leute in 3 Stunden, wenn alle gleich schnell arbeiten. Sie teilen sich ja die Kisten auf. Schau mit mir, wann eine Zuordnung indirekt proportional ist.“
3. Berechne mit Frau Kehrwert, wie lange der Auftritt dauert. (Frau Kehrwert) – 1 Übungsaufgabe aus M07-IND-01, M07-IND-02
   Frau Kehrwert: „Kisten kann man aufteilen. Ein Podest auch. Und ein Lied? Eine Aufgabe zum Üben, dann rechnest du den Auftritt durch, und ich spreche mit dem Chor.“
   - **Kernaufgabe `ts-chor-auftritt`:** Zu zehnt baut der Chor sein Podest in 12 Minuten auf. Danach singen alle zusammen ein Lied, das 4 Minuten dauert. Jetzt sind es 20 Leute. Beim Aufbau arbeiten alle gleich schnell und stehen sich nicht im Weg. Berechne, wie viele Minuten Aufbau und Lied jetzt zusammen dauern.
     - **Antwort:** 10
     - Hinweis 1: Betrachte Aufbau und Lied einzeln. Was können sich die Leute aufteilen und was nicht?
     - Hinweis 2: Beim Aufbau gilt: doppelt so viele Leute, halb so lange. Das Lied singen alle gleichzeitig.
     - Musterlösung: Der Aufbau ist indirekt proportional zur Anzahl der Leute: $12\text{ min} : 2 = 6\text{ min}$ · Das Lied wird nicht aufgeteilt, es dauert weiter 4 min. · Zusammen: $6\text{ min} + 4\text{ min} = 10\text{ min}$

**Finale:** Den Aufbau teilen sich alle: Doppelt so viele Leute brauchen halb so lange, also 6 Minuten. Das Lied singen aber alle gleichzeitig, es bleibt bei 4 Minuten. Zusammen sind das 10 Minuten. Das sind 2 Minuten zu viel. Jetzt singt der Chor nur die erste Hälfte. Dafür doppelt so laut!

**Abschluss:** Der doppelte Chor: Schneller aufgebaut, gleich lang gesungen!

**Rückblick:** Ein doppelt so großer Chor sollte seinen Auftritt in der halben Zeit schaffen. Aber nur der Aufbau ließ sich aufteilen, das Lied nicht: Aus 16 Minuten wurden 10 Minuten und nicht 8.

### Frau Zirkel: „Der braune Fleck im Stadion“

**Einleitung:** Mitten auf dem Rasen im Stadion ist ein brauner Fleck. Dabei laufen dort jeden Abend zwei Rasensprenger, und den Rest gießt die große Anlage am Rand! Die Stadionwartin verdächtigt einen Maulwurf. Ich verdächtige zwei Kreise.

1. Frag Stadionwartin Frau Anpfiff nach dem Fleck. (Stadionwartin Frau Anpfiff (Stadion))
   Stadionwartin Frau Anpfiff: „Jeder Sprenger spritzt 5 Meter weit, in alle Richtungen. Die beiden stehen 12 Meter auseinander. Zwei Sprenger, da muss doch alles nass werden! Nur genau in der Mitte wächst nichts mehr.“
2. Übe mit Bademeister Herrn Flosse Ortslinien. (Bademeister Herr Flosse (Strandbad)) – 2 Übungsaufgaben aus M07-ORT-01
   Bademeister Herr Flosse: „Mein Rettungsring hängt an einer 10 Meter langen Leine. Alles, was ich damit gerade noch erreiche, liegt auf einer ganz bestimmten Linie. Auf welcher? Sehen wir uns zwei Beispiele an.“
3. Finde mit Frau Zirkel die trockene Stelle. (Frau Zirkel) – 1 Übungsaufgabe aus M07-ORT-01, M07-ORT-02
   Frau Zirkel: „Jeder Sprenger schafft also eine Kreisfläche mit dem Radius 5 Meter. Eine Aufgabe zum Üben, dann zeichne ich beide Kreise in den Stadionplan, und du rechnest.“
   - **Kernaufgabe `ts-rasen-luecke`:** Zwei Rasensprenger stehen 12 m voneinander entfernt. Jeder erreicht alle Stellen, die höchstens 5 m von ihm entfernt sind. Auf der geraden Strecke zwischen den beiden Sprengern bleibt ein Stück trocken. Berechne die Länge dieses Stücks in Metern.
     - **Antwort:** 2
     - Hinweis 1: Zeichne die Strecke zwischen den Sprengern. Wie weit reicht der nasse Bereich von jedem Ende aus?
     - Hinweis 2: Ziehe von der ganzen Strecke beide Radien ab.
     - Musterlösung: Nass sind auf der Strecke zusammen: $5\text{ m} + 5\text{ m} = 10\text{ m}$ · Trocken bleiben: $12\text{ m} - 10\text{ m} = 2\text{ m}$

**Finale:** 5 Meter plus 5 Meter sind 10 Meter. Die Sprenger stehen aber 12 Meter auseinander. Die Kreise berühren sich nicht einmal, auf der Strecke dazwischen bleiben 2 Meter trocken! Jetzt stehen sie 8 Meter auseinander. Die Kreise überschneiden sich, und die Mitte wird nass. Der Maulwurf war unschuldig. Er sucht jetzt einen Regenschirm.

**Abschluss:** Der braune Fleck im Stadion: Zwei Kreise mit Lücke!

**Rückblick:** Zwei Rasensprenger mit 5 Metern Reichweite standen 12 Meter auseinander. Auf der Strecke zwischen ihnen blieben 2 Meter trocken, bis die Sprenger näher zusammenrückten.

### Herr Pfeil: „Die Schnitzeljagd ohne Schatz“

**Einleitung:** Ein Hotelgast macht eine Schnitzeljagd. Drei Pfeile soll er ablaufen, dann steht er beim Schatz. Er hat an der letzten Stelle stundenlang gesucht und nur nasse Füße bekommen. Jetzt glaubt er, jemand habe ihn hereingelegt!

1. Frag Empfangschefin Frau Kissen nach dem Zettel. (Empfangschefin Frau Kissen (Hotel))
   Empfangschefin Frau Kissen: „Los geht es hier bei mir, im Punkt (1 | 2). Dann kommen drei Vektoren mit den Koordinaten 3 und 2, −5 und 1, 2 und −3. „Folge allen Pfeilen, und du stehst beim Schatz.“ Die Minuszeichen hat er für Suppenflecken gehalten!“
2. Frag Turmwart Herrn Ausblick, ob der Gast richtig gelaufen ist. (Turmwart Herr Ausblick (Aussichtsturm)) – 2 Übungsaufgaben aus M07-PAR-01
   Turmwart Herr Ausblick: „Ich habe ihn von hier oben beobachtet. Er ist immer nur nach rechts und nach oben gelaufen, bis zum Punkt (11 | 8). Das ist der Ententeich! Übe mit mir das Verschieben, dann machst du es besser.“
3. Finde mit Herrn Pfeil die Stelle, an der der Schatz liegt. (Herr Pfeil) – 1 Übungsaufgabe aus M07-VEK-01, M07-VEK-02
   Herr Pfeil: „Suppenflecken! Ein Minuszeichen ändert die Richtung, und im Ententeich liegt höchstens eine Ente. Eine Aufgabe zum Üben, dann verschiebst du den Punkt dreimal nacheinander.“
   - **Kernaufgabe `ts-schatz-pfeile`:** Die Schnitzeljagd beginnt im Punkt A(1 | 2). Verschiebe den Punkt nacheinander mit den drei Vektoren. Gib die Koordinaten des Punkts S an, in dem der Schatz liegt. $\begin{pmatrix} 3 \\ 2 \end{pmatrix},\quad \begin{pmatrix} -5 \\ 1 \end{pmatrix},\quad \begin{pmatrix} 2 \\ -3 \end{pmatrix}$
     - **Antwort:** (1 | 2)
     - Hinweis 1: Verschiebe zuerst nur mit dem ersten Vektor und notiere den Bildpunkt. Von dort geht es weiter.
     - Hinweis 2: Addiere jeweils die Koordinaten des Vektors zu den Koordinaten des Punkts. Achte auf die Minuszeichen.
     - Musterlösung: Erster Vektor: $(1 + 3 \mid 2 + 2) = (4 \mid 4)$ · Zweiter Vektor: $(4 + (-5) \mid 4 + 1) = (-1 \mid 5)$ · Dritter Vektor: $(-1 + 2 \mid 5 + (-3)) = (1 \mid 2)$ · Der Schatz liegt im Punkt S(1 | 2), also genau dort, wo die Schnitzeljagd beginnt.

**Finale:** Von (1 | 2) geht es nach (4 | 4), dann nach (−1 | 5) und zuletzt wieder nach (1 | 2). Die drei Pfeile führen genau zum Startpunkt zurück! Der Schatz lag also die ganze Zeit am Start, unter der Fußmatte am Empfang: eine Dose Kekse. Frau Kissen steht seit drei Tagen darauf.

**Abschluss:** Die Schnitzeljagd ohne Schatz: Der Schatz lag am Start!

**Rückblick:** Ein Hotelgast hatte in drei Vektoren die Minuszeichen übersehen und suchte an der falschen Stelle. Richtig gerechnet führten sie zum Startpunkt zurück, und dort lag der Schatz.

### Herr Unbekannt: „Der Papagei, der Gedanken liest“

**Einleitung:** In der Fischhalle sitzt ein Papagei, der Gedanken lesen kann! Man denkt sich eine Zahl, rechnet ein bisschen, und er kräht das Ergebnis. Immer richtig! Ich mag Geheimnisse, aber dieses will ich lüften.

1. Lass dir von Marktfrau Frau Flunder den Trick zeigen. (Marktfrau Frau Flunder (Fischhalle))
   Marktfrau Frau Flunder: „Denk dir eine Zahl. Verdopple sie, addiere 10, halbiere das Ergebnis und subtrahiere deine gedachte Zahl. Und jetzt kräht er dein Ergebnis! Unheimlich, oder? Es stimmt jedes Mal.“
2. Frag Bootswart Herrn Riemen, welche Zahlen er versucht hat. (Bootswart Herr Riemen (Bootshaus)) – 2 Übungsaufgaben aus M07-ALG-01
   Bootswart Herr Riemen: „Ich habe es mit 3, mit 8 und mit 100 versucht. Jedes Mal hatte er recht! Mitgeschrieben habe ich leider nichts. Alle Zahlen schaffe ich aber nicht bis Feierabend. Fassen wir lieber zwei Terme zusammen, vielleicht hilft das.“
3. Lüfte mit Herrn Unbekannt das Geheimnis des Papageis. (Herr Unbekannt) – 1 Übungsaufgabe aus M07-ALG-01, M07-ALG-02
   Herr Unbekannt: „Nicht alle Zahlen probieren, sondern eine Variable nehmen! Eine Aufgabe zum Üben, dann nennen wir die gedachte Zahl x und rechnen den Trick nach.“
   - **Kernaufgabe `ts-papagei-trick`:** Denk dir eine Zahl x. Verdopple sie, addiere 10, halbiere das Ergebnis und subtrahiere deine gedachte Zahl x. Schreibe die Rechnung als Term, vereinfache ihn und gib das Ergebnis an.
     - **Antwort:** 5
     - Hinweis 1: Beginne mit x und schreibe nach jedem Schritt den neuen Term auf.
     - Hinweis 2: Nach dem Verdoppeln und Addieren steht da dieser Term. Halbiere beide Summanden: $2 \cdot x + 10$
     - Musterlösung: Verdoppeln und 10 addieren: $2 \cdot x + 10$ · Halbieren: $(2 \cdot x + 10) : 2 = x + 5$ · Die gedachte Zahl subtrahieren: $x + 5 - x = 5$ · Das x fällt weg. Es kommt immer 5 heraus, ganz gleich, welche Zahl man sich denkt.

**Finale:** Verdoppeln und 10 addieren: 2x + 10. Halbieren: x + 5. Jetzt x subtrahieren, und übrig bleibt 5. Das x fällt weg, ganz gleich, welche Zahl es war! Der Papagei kann nur ein einziges Wort, und das heißt „Fünf“. Bitte verrate ihn nicht. Er bekommt dafür jedes Mal eine Nuss.

**Abschluss:** Der Papagei, der Gedanken liest: Das x fällt weg!

**Rückblick:** Ein Papagei kannte bei einem Zahlentrick immer das Ergebnis. Mit einer Variablen zeigte sich, warum: Die gedachte Zahl fällt weg, es bleibt immer 5.

## Achsenburg – weitere Geschichten

### Herr Komma: „Wer bekommt den Teddy?“

**Einleitung:** Beim Dosenwerfen gibt es Streit. Der Riesenteddy geht an das Kind, das am besten trifft. Ida hat 12 Treffer, Ben hat 9. Klarer Fall, sagt der Budenbesitzer. Mir fehlt da noch eine Zahl. Dir auch?

1. Frag Budenbesitzer Herrn Scheppert nach den Würfen. (Budenbesitzer Herr Scheppert (Dosenwerfen))
   Budenbesitzer Herr Scheppert: „Ida hat 12-mal getroffen, Ben nur 9-mal. Zwölf ist mehr als neun, also bekommt Ida den Teddy! Gut, sie hat 20-mal geworfen und Ben 12-mal. Aber was spielt das für eine Rolle?“
2. Sprich mit Frau Fluff an der Zuckerwatte. (Verkäuferin Frau Fluff (Zuckerwatte)) – 2 Übungsaufgaben aus M08-HFK-01
   Verkäuferin Frau Fluff: „Ben hat mir gerade sein Leid geklagt. Wer öfter wirft, trifft auch öfter, das ist doch keine Kunst! Wie vergleicht man das gerecht? Rechnest du mit mir?“
3. Bestimme mit Herrn Komma Anteile. (Herr Komma) – 1 Übungsaufgabe aus M08-HFK-01
   Herr Komma: „Treffer allein sagen wenig. Treffer von wie vielen Würfen? Das ist die Frage! Eine Aufgabe zum Aufwärmen, dann vergleichen wir Ida und Ben.“
   - **Kernaufgabe `ab-teddy`:** Ida hat bei 20 Würfen 12-mal getroffen, Ben bei 12 Würfen 9-mal. Berechne für beide die relative Häufigkeit der Treffer in Prozent.
     - **Antwort:** 60; 75
     - Hinweis 1: Teile jeweils die Anzahl der Treffer durch die Anzahl der Würfe.
     - Hinweis 2: Kürze oder erweitere die Brüche so, dass im Nenner 100 steht. Bei Ben hilft es, zuerst mit 3 zu kürzen.
     - Musterlösung: Ida: $\tfrac{12}{20} = \tfrac{60}{100} = 60\,\%$ · Ben: $\tfrac{9}{12} = \tfrac{3}{4} = 75\,\%$ · Ben hat seltener getroffen, aber auch seltener geworfen. Seine relative Häufigkeit ist größer.

**Finale:** Ida: 12 von 20, das sind 60 Prozent. Ben: 9 von 12, das sind 75 Prozent. Bens relative Häufigkeit ist größer, also hat er besser getroffen! Ben hat den Teddy, und Ida hat Zuckerwatte. Herr Scheppert schreibt jetzt immer dazu, wie oft geworfen wurde. In sehr kleiner Schrift.

**Abschluss:** Wer bekommt den Teddy? Ben, mit 75 Prozent!

**Rückblick:** Ida traf 12-mal bei 20 Würfen, Ben 9-mal bei 12 Würfen. Erst die relative Häufigkeit zeigte, wer besser war: 60 Prozent gegen 75 Prozent.

### Frau Zufall: „Sechs Gäste zu viel“

**Einleitung:** Im Parkcafé spukt es, sagt der Kellner. 40 Gäste waren da, aber auf seinem Block kommt er auf 46. Sechs Gäste zu viel! Gespenster bestellen keine Suppe. Sehen wir nach?

1. Frag Kellner Herrn Tablett nach seinem Block. (Kellner Herr Tablett (Parkcafé))
   Kellner Herr Tablett: „25 Gäste hatten Suppe und 21 hatten Nachspeise, das sind 46. Es waren aber nur 40 da! Gut, 10 hatten beides. Aber das hat doch damit nichts zu tun, oder?“
2. Ordne mit Regisseurin Frau Vorhang Beobachtungen. (Regisseurin Frau Vorhang (Bühne)) – 2 Übungsaufgaben aus M08-DAT-01
   Regisseurin Frau Vorhang: „Bei mir singen manche, manche tanzen, und manche machen beides. Wer die Listen einfach addiert, bestellt zu viele Kostüme! Schau genau hin, was zusammengehört.“
3. Werte mit Frau Zufall Beobachtungen aus. (Frau Zufall) – 1 Übungsaufgabe aus M08-DAT-01
   Frau Zufall: „Suppe oder keine, Nachspeise oder keine: Das sind vier Felder! Eine Aufgabe zum Aufwärmen, dann füllen wir die Tafel für Herrn Tablett.“
   - **Kernaufgabe `ab-gaeste`:** Im Parkcafé waren 40 Gäste. 25 hatten Suppe, 21 hatten Nachspeise und 10 hatten beides. Diese 10 sind in beiden Zahlen mitgezählt. Ergänze die Vierfeldertafel. Wie viele Gäste hatten weder Suppe noch Nachspeise? *(mit Abbildung)*
     - **Antwort:** 4
     - Hinweis 1: Wer beides hatte, wird in beiden Listen gezählt. Berechne zuerst, wie viele Gäste keine Suppe hatten.
     - Hinweis 2: Berechne dann, wie viele Gäste nur Nachspeise hatten. Beide Zahlen stehen in der Zeile „keine Suppe“.
     - Musterlösung: Keine Suppe insgesamt: $40 - 25 = 15$ · Nur Nachspeise: $21 - 10 = 11$ · Weder Suppe noch Nachspeise: $15 - 11 = 4$ · Probe: nur Suppe, nur Nachspeise, beides, nichts davon: $15 + 11 + 10 + 4 = 40$

**Finale:** 10 Gäste hatten beides und wurden doppelt gezählt. Nur Suppe hatten 25 minus 10, also 15. Nur Nachspeise hatten 21 minus 10, also 11. 15 plus 11 plus 10 sind 36 Gäste. Die übrigen 4 hatten weder Suppe noch Nachspeise. Kein Spuk, nur Kaffee! Herr Tablett ist fast ein bisschen enttäuscht.

**Abschluss:** Sechs Gäste zu viel: Kein Spuk, nur doppelt gezählt!

**Rückblick:** Von 40 Gästen hatten 25 Suppe und 21 Nachspeise, zusammen 46. Die Vierfeldertafel zeigte: 10 hatten beides und wurden doppelt gezählt, 4 hatten nichts davon.

### Herr Binom: „Schneller als die Kasse“

**Einleitung:** In der Bäckerei ist die Kasse kaputt, und die Schlange reicht bis zur Apotheke! Der Bäcker muss wissen, wie viel 19 mal 21 ist. Das geht im Kopf, im Kopf! Hilfst du mir, es ihm zu zeigen?

1. Frag Bäcker Herrn Laib nach seinen Brezen. (Bäcker Herr Laib (Bäckerei))
   Bäcker Herr Laib: „19 Bleche, und auf jedem liegen 21 Brezen. Ich nehme einfach 20 mal 20, das sind 400. Eins weniger, eins mehr, das gleicht sich aus! Oder etwa nicht?“
2. Übe mit Apothekerin Frau Milli das Rechnen mit Klammern. (Apothekerin Frau Milli (Apotheke)) – 2 Übungsaufgaben aus M08-BIN-01
   Apothekerin Frau Milli: „Bei mir muss jede Tablette stimmen, ungefähr gibt es hier nicht! Beim Ausmultiplizieren darf man keinen Summanden vergessen. Üben wir das, bevor die Schlange noch länger wird?“
3. Rechne mit Herrn Binom mit den binomischen Formeln. (Herr Binom) – 1 Übungsaufgabe aus M08-BIN-02
   Herr Binom: „19 ist 20 minus 1, und 21 ist 20 plus 1. Siehst du es, siehst du es? Eine Aufgabe zum Aufwärmen, dann sind wir schneller als jede Kasse.“
   - **Kernaufgabe `ab-brezen`:** In der Bäckerei stehen 19 Bleche mit je 21 Brezen. Berechne mit einer binomischen Formel, wie viele Brezen das sind. $19 \cdot 21$
     - **Antwort:** 399
     - Hinweis 1: Beide Zahlen liegen gleich weit von 20 entfernt.
     - Hinweis 2: Nutze die dritte binomische Formel: $(a - b)(a + b) = a^2 - b^2$
     - Musterlösung: Umschreiben: $19 \cdot 21 = (20 - 1)(20 + 1)$ · Dritte binomische Formel: $20^2 - 1^2 = 400 - 1 = 399$ · Es sind 399 Brezen, eine weniger als bei 20 · 20.

**Finale:** (20 − 1) mal (20 + 1) ist 20 zum Quadrat minus 1 zum Quadrat, also 400 minus 1. Das sind 399 Brezen und nicht 400! Eins weniger, eins mehr gleicht sich also nicht ganz aus. Die Kasse geht wieder, aber Herr Laib fragt jetzt lieber mich. Bezahlt werde ich in Brezen, in Brezen!

**Abschluss:** Schneller als die Kasse: 19 mal 21 sind 399!

**Rückblick:** Der Bäcker rechnete für 19 mal 21 einfach 20 mal 20. Mit der dritten binomischen Formel sind es 400 minus 1, also 399 Brezen.

### Herr Unbekannt: „Kerzen für den Kellermeister“

**Einleitung:** Der Kellermeister hat heute Geburtstag, und auf die Torte sollen Kerzen. Aber wie viele? Sein Alter verrät er nur als Rätsel. Endlich jemand nach meinem Geschmack!

1. Lass dir von Kellermeister Herrn Fass das Rätsel sagen. (Kellermeister Herr Fass (Weinkeller))
   Kellermeister Herr Fass: „In 12 Jahren bin ich genau doppelt so alt, wie ich vor 18 Jahren war. Mehr verrate ich nicht! Frau Kerz aus der Kirche hat 36 geraten. Sehr nett von ihr.“
2. Frag Mesnerin Frau Kerz, wie sie auf 36 kommt. (Mesnerin Frau Kerz (Kirche)) – 2 Übungsaufgaben aus M08-ALG-01
   Mesnerin Frau Kerz: „Zweimal 18 sind 36, so habe ich es gerechnet. Die 12 blieb übrig, die habe ich weggelassen. War das falsch? Zeig mir lieber, wie man mit Klammern und Variablen umgeht.“
3. Löse mit Herrn Unbekannt Gleichungen. (Herr Unbekannt) – 1 Übungsaufgabe aus M08-GLE-01
   Herr Unbekannt: „Eine Zahl weglassen, das geht natürlich nicht! Nennen wir sein Alter x. Eine Gleichung zum Üben, dann lösen wir das Rätsel und zünden die Kerzen an.“
   - **Kernaufgabe `ab-kerzen`:** Der Kellermeister ist heute x Jahre alt. In 12 Jahren ist er genau doppelt so alt, wie er vor 18 Jahren war. Stelle eine Gleichung auf. Wie alt ist er heute?
     - **Antwort:** 48
     - Hinweis 1: Schreibe zwei Terme auf: sein Alter in 12 Jahren und sein Alter vor 18 Jahren.
     - Hinweis 2: Das Alter in 12 Jahren ist das Doppelte des Alters vor 18 Jahren: $x + 12 = 2 \cdot (x - 18)$
     - Musterlösung: Gleichung: $x + 12 = 2 \cdot (x - 18)$ · Klammer auflösen: $x + 12 = 2 \cdot x - 36$ · x subtrahieren und 36 addieren: $48 = x$ · Probe: $48 + 12 = 60, \quad 2 \cdot (48 - 18) = 2 \cdot 30 = 60$ · Er ist heute 48 Jahre alt.

**Finale:** In 12 Jahren ist er x + 12. Vor 18 Jahren war er x − 18, das Doppelte davon ist 2x − 36. Aus x + 12 = 2x − 36 folgt x = 48. Probe: In 12 Jahren ist er 60, vor 18 Jahren war er 30. Stimmt! 48 Kerzen brennen auf der Torte. So hell war es im Weinkeller noch nie.

**Abschluss:** Kerzen für den Kellermeister: Es sind 48!

**Rückblick:** Der Kellermeister nannte sein Alter nur als Rätsel. Mit der Gleichung x + 12 = 2(x − 18) kam heraus, dass er 48 Jahre alt wird.

## Wurzelburg – weitere Geschichten

### Herr Kathete: „Spuk in der Geisterbahn“

**Einleitung:** In der Geisterbahn klemmt die neue Tür in der Ecke. „Es spukt!“, ruft das Gespenst. Ich glaube nicht an Gespenster. Ich glaube an rechte Winkel. Schaust du dir die Sache an?

1. Frag Gespenst Frau Schauder nach der Tür. (Gespenst Frau Schauder (Geisterbahn))
   Gespenst Frau Schauder: „Huhuuu! Die beiden neuen Wände sind 6 und 8 Meter lang und sollten im rechten Winkel stehen. Von einem Ende zum anderen sind es 11 Meter. Und seitdem klemmt die Tür. Das war mein Fluch! Oder?“
2. Frag Sägemeister Herrn Span nach den Brettern. (Sägemeister Herr Span (Holzlager)) – 2 Übungsaufgaben aus M09-PYT-01
   Sägemeister Herr Span: „Die Bretter sind von mir, und die sind gerade! Ein rechter Winkel ist keine Gefühlssache, den kann man nachrechnen. Weißt du noch, welche Seite die Hypotenuse ist?“
3. Rechne mit Herrn Kathete mit dem Satz des Pythagoras. (Herr Kathete) – 1 Übungsaufgabe aus M09-PYT-01, M09-PYT-02
   Herr Kathete: „Zwei Wände und der Abstand ihrer Enden, das ist ein Dreieck! Eine Übung noch, dann rechnest du aus, wie weit die Enden auseinander sein müssten. So vertreiben wir den Spuk.“
   - **Kernaufgabe `wb-spuk-waende`:** Zwei Wände, 6 m und 8 m lang, stoßen in einer Ecke zusammen. Wie viele Meter müssten ihre freien Enden voneinander entfernt sein, wenn die Wände im rechten Winkel stehen?
     - **Antwort:** 10
     - Hinweis 1: Die Wände sind die Katheten. Welche Seite des Dreiecks ist gesucht?
     - Hinweis 2: Satz des Pythagoras für den Abstand c: $c^2 = 6^2 + 8^2$
     - Musterlösung: Satz des Pythagoras: $c^2 = 6^2 + 8^2 = 36 + 64 = 100$ · Wurzel ziehen: $c = 10\ \text{m}$ · Gemessen wurden 11 m. Der Winkel ist also größer als 90°.

**Finale:** 6 zum Quadrat plus 8 zum Quadrat sind 36 plus 64, also 100. Bei einem rechten Winkel wären die Enden genau 10 Meter voneinander entfernt. Es sind aber 11! Der Winkel ist also zu groß. Wir haben eine Wand gedreht, bis es 10 Meter waren, und die Tür geht auf. Frau Schauder ist enttäuscht. Sie übt jetzt wieder an ihrem Huhuuu.

**Abschluss:** Spuk in der Geisterbahn: Es war nur ein schiefer Winkel!

**Rückblick:** Zwei Wände mit 6 und 8 Metern sollten im rechten Winkel stehen, ihre Enden waren aber 11 statt 10 Meter voneinander entfernt. Mit dem Satz des Pythagoras war der Spuk vorbei.

### Frau Kreisel: „Zwei kleine für eine große“

**Einleitung:** Am Strandkiosk sind die großen Pizzen aus. Dafür gibt es zwei kleine zum gleichen Preis. „Genau gleich viel!“, sagt der Besitzer. Mir dreht sich schon wieder alles. Stimmt das denn?

1. Frag Kioskbesitzer Herrn Pommes nach den Pizzen. (Kioskbesitzer Herr Pommes (Strandkiosk))
   Kioskbesitzer Herr Pommes: „Die große Pizza hat 40 Zentimeter Durchmesser, die kleine 20. Zweimal 20 sind 40, also ist alles gerecht! Trotzdem knurrt allen der Magen. Das liegt bestimmt an der Seeluft.“
2. Rechne mit Bäckerin Frau Kruste am Kreis. (Bäckerin Frau Kruste (Bäckerei)) – 1 Übungsaufgabe aus M09-KRE-01
   Bäckerin Frau Kruste: „Bei runden Kuchen habe ich mich auch schon oft verschätzt. Ein Kreis wird ja nicht nur breiter, sondern auch länger! Üben wir einmal am Kreis, dann rechnest du die Flächeninhalte der beiden Pizzen aus.“
   - **Kernaufgabe `wb-pizza-flaechen`:** Die große Pizza hat 40 cm Durchmesser, die kleine 20 cm. Berechne beide Flächeninhalte. Welche Zahlen gehören vor π?
     - **Antwort:** 400; 100
     - Hinweis 1: Bestimme zuerst die beiden Radien. Der Radius ist halb so lang wie der Durchmesser.
     - Hinweis 2: Flächeninhalt des Kreises: $A = r^2 \cdot \pi$
     - Musterlösung: Große Pizza, Radius 20 cm: $20^2 \cdot \pi\ \text{cm}^{2} = 400 \cdot \pi\ \text{cm}^{2}$ · Kleine Pizza, Radius 10 cm: $10^2 \cdot \pi\ \text{cm}^{2} = 100 \cdot \pi\ \text{cm}^{2}$
3. Berechne mit Frau Kreisel Kreise und Kreisteile. (Frau Kreisel) – 1 Übungsaufgabe aus M09-KRE-01, M09-KRE-02
   Frau Kreisel: „Doppelter Durchmesser, also doppelt so viel Pizza? Da wird mir schwindelig. Eine Runde noch, dann vergleichst du die Flächeninhalte!“
   - **Kernaufgabe `wb-pizza-anzahl`:** Die große Pizza hat 40 cm Durchmesser, die kleine 20 cm. Beide sind gleich dick. Wie viele kleine Pizzen sind zusammen genauso viel wie eine große?
     - **Antwort:** 4
     - Hinweis 1: Vergleiche nicht die Durchmesser, sondern die Flächeninhalte.
     - Hinweis 2: Teile den Flächeninhalt der großen Pizza durch den der kleinen: $\frac{20^2 \cdot \pi}{10^2 \cdot \pi}$
     - Musterlösung: Flächeninhalte vergleichen: $\frac{20^2 \cdot \pi}{10^2 \cdot \pi} = \frac{400}{100} = 4$ · Beim doppelten Durchmesser ist der Flächeninhalt viermal so groß.

**Finale:** Die große Pizza hat den Radius 20 Zentimeter: 20 zum Quadrat mal Pi sind 400 Pi. Die kleine hat den Radius 10: 10 zum Quadrat mal Pi sind nur 100 Pi. Alles in Quadratzentimetern. 400 durch 100 ist 4. Eine große Pizza ist also so viel wie vier kleine und nicht wie zwei! Herr Pommes legt jetzt zwei drauf. Und ich drehe noch eine Runde, diesmal mit Pizza.

**Abschluss:** Zwei kleine für eine große: Vier wären gerecht!

**Rückblick:** Zwei Pizzen mit 20 Zentimetern Durchmesser sollten eine mit 40 Zentimetern ersetzen. Beim doppelten Durchmesser ist der Flächeninhalt aber viermal so groß.

### Frau Zufall: „Das Orakel vom Jahrmarkt“

**Einleitung:** An der Losbude hat ein Besucher fünf Münzwürfe hintereinander richtig vorhergesagt! Jetzt nennen ihn alle das Orakel und wollen ihre Zukunft wissen. Zufall? Ich frage lieber, wie viele es versucht haben.

1. Frag Losverkäufer Herrn Glückspilz nach dem Orakel. (Losverkäufer Herr Glückspilz (Losbude))
   Losverkäufer Herr Glückspilz: „Fünfmal richtig, vor meinen Augen! Das muss ein Hellseher sein. Versucht haben es heute 64 Leute, aber die anderen 63 lagen alle irgendwann daneben. Die zählen doch nicht!“
2. Zähle mit Verkäufer Herrn Krokant Ergebnisse. (Verkäufer Herr Krokant (Gebrannte Mandeln)) – 1 Übungsaufgabe aus M09-WKT-01
   Verkäufer Herr Krokant: „Mir hat das Orakel gesagt, dass ich heute Mandeln verkaufe. Unglaublich! Aber wie viele Ergebnisse gibt es eigentlich, wenn man fünfmal hintereinander wirft? Übe einmal, dann zähl sie mit mir.“
   - **Kernaufgabe `wb-orakel-ergebnisse`:** Eine Münze wird fünfmal nacheinander geworfen. Jedes Mal fällt Kopf oder Zahl, die Reihenfolge wird beachtet. Wie viele verschiedene Ergebnisse gibt es?
     - **Antwort:** 32
     - Hinweis 1: Beginne klein: Wie viele Ergebnisse gibt es bei zwei Würfen, wie viele bei drei?
     - Hinweis 2: Mit jedem weiteren Wurf verdoppelt sich die Anzahl der Ergebnisse.
     - Musterlösung: Bei jedem der fünf Würfe gibt es zwei Möglichkeiten: $2 \cdot 2 \cdot 2 \cdot 2 \cdot 2 = 2^5 = 32$
3. Bestimme mit Frau Zufall Wahrscheinlichkeiten. (Frau Zufall)
   Frau Zufall: „Kopf oder Zahl, bei jedem Wurf zwei Möglichkeiten. Wie wahrscheinlich ist es, alles richtig zu raten? Und ist das bei 64 Leuten wirklich ein Wunder? Rechne beides aus, dann rechnen wir mit dem Orakel ab.“
   - **Kernaufgabe `wb-orakel-chance`:** Eine faire Münze wird fünfmal nacheinander geworfen. Jemand rät vorher die ganze Reihe aus Kopf und Zahl. Wie groß ist die Wahrscheinlichkeit, dass alle fünf Würfe richtig geraten sind? Gib einen Bruch an.
     - **Antwort:** 1/32
     - Hinweis 1: Wie viele gleich wahrscheinliche Ergebnisse gibt es? Wie viele davon passen genau zur geratenen Reihe?
     - Hinweis 2: Nur ein einziges Ergebnis ist günstig. Teile durch die Anzahl aller Ergebnisse. Sie verdoppelt sich mit jedem Wurf.
     - Musterlösung: Anzahl aller Ergebnisse: $2^5 = 32$ · Genau ein Ergebnis ist günstig: $P = \tfrac{1}{32}$
   - **Kernaufgabe `wb-orakel-erwartung`:** 64 Leute raten beim Münzwurf. Jede Person sagt fünf Würfe voraus. Mit der Wahrscheinlichkeit aus der Formel rät eine Person alle fünf richtig. Wie viele Personen mit lauter richtigen Tipps erwartet man im Durchschnitt? $P = \tfrac{1}{32}$
     - **Antwort:** 2
     - Hinweis 1: Stelle dir vor, von je 32 Leuten schafft es im Durchschnitt eine Person.
     - Hinweis 2: Berechne den Anteil von 64: $\tfrac{1}{32} \cdot 64$
     - Musterlösung: Erwartete Anzahl: $\tfrac{1}{32} \cdot 64 = 2$ · Ein richtiger Rater unter 64 Leuten ist also kein Wunder.

**Finale:** Bei fünf Würfen gibt es 2 hoch 5, also 32 gleich wahrscheinliche Ergebnisse. Wer nur rät, hat mit der Wahrscheinlichkeit ein Zweiunddreißigstel alles richtig. Bei 64 Leuten sind im Durchschnitt zwei Leute dabei, denen das gelingt. Ganz ohne Hellsehen! Eigentlich fehlt uns also noch ein Orakel. Beim nächsten Wurf lag das Orakel übrigens daneben. Das hatte es nicht vorhergesehen.

**Abschluss:** Das Orakel vom Jahrmarkt: Alles nur geraten!

**Rückblick:** Ein Besucher sagte fünf Münzwürfe richtig voraus und galt als Hellseher. Bei 32 möglichen Ergebnissen und 64 Leuten ist aber zu erwarten, dass es etwa zweimal gelingt.

### Herr Unbekannt: „Zehn Köpfe, 28 Beine“

**Einleitung:** Auf Hof Knollinger leben Hühner und Kaninchen im selben Gehege. Der Knecht hat im Nebel nur Köpfe und Beine gezählt. Jetzt weiß niemand, wie viel Futter man braucht. Zwei Unbekannte auf einmal, herrlich!

1. Frag Bäuerin Frau Knollinger nach dem Futter. (Bäuerin Frau Knollinger (Hof Knollinger))
   Bäuerin Frau Knollinger: „10 Köpfe und 28 Beine hat er gezählt. Ich habe Futter für 5 Hühner und 5 Kaninchen gekauft, halbe-halbe eben. Aber die Körner reichen nicht, und Möhren bleiben übrig!“
2. Frag Knecht Herrn Garbe, ob er richtig gezählt hat. (Knecht Herr Garbe (Scheune)) – 2 Übungsaufgaben aus M09-LGS-01
   Knecht Herr Garbe: „Der Nebel war so dicht, da sah jedes Tier gleich aus. Aber gezählt habe ich richtig, zweimal! Zwei Zahlen, zwei Unbekannte. Dafür gibt es doch Gleichungssysteme, oder?“
3. Löse mit Herrn Unbekannt Gleichungssysteme. (Herr Unbekannt) – 1 Übungsaufgabe aus M09-LGS-01, M09-LGS-02
   Herr Unbekannt: „Eine Gleichung für die Köpfe, eine für die Beine. Mehr brauchen wir nicht! Eine Übung noch, dann findest du heraus, wie viele Hühner und Kaninchen es sind.“
   - **Kernaufgabe `wb-nebel-tiere`:** Im Gehege leben x Hühner und y Kaninchen. Zusammen haben sie 10 Köpfe und 28 Beine. Ein Huhn hat 2 Beine, ein Kaninchen hat 4. Wie viele Hühner und wie viele Kaninchen sind es? $\begin{aligned} \text{I}{:}&\ x + y = 10 \\ \text{II}{:}&\ 2 \cdot x + 4 \cdot y = 28 \end{aligned}$
     - **Antwort:** 6; 4
     - Hinweis 1: Löse die Gleichung für die Köpfe nach x auf.
     - Hinweis 2: Setze den Term für x in Gleichung II ein: $2 \cdot (10 - y) + 4 \cdot y = 28$
     - Musterlösung: Gleichung I nach x auflösen: $x = 10 - y$ · In Gleichung II einsetzen: $2 \cdot (10 - y) + 4 \cdot y = 28$ · Zusammenfassen: $20 + 2 \cdot y = 28 \;\Rightarrow\; y = 4$ · Hühner berechnen: $x = 10 - 4 = 6$ · Probe mit den Beinen: $2 \cdot 6 + 4 \cdot 4 = 28$

**Finale:** x Hühner und y Kaninchen: x + y = 10 und 2 · x + 4 · y = 28. Setze ich x = 10 − y ein, bleibt 20 + 2 · y = 28. Also ist y = 4 und x = 6. 6 Hühner und 4 Kaninchen! Probe: 12 Beine plus 16 Beine sind 28. Bei halbe-halbe wären es 30 gewesen. Der Knecht bekommt trotzdem eine Nebellampe.

**Abschluss:** Zehn Köpfe, 28 Beine: 6 Hühner und 4 Kaninchen!

**Rückblick:** Im Nebel waren nur 10 Köpfe und 28 Beine zu erkennen. Ein Gleichungssystem ergab 6 Hühner und 4 Kaninchen.
