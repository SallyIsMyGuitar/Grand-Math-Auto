# Changelog

## Unveröffentlicht – Aufgaben aus dem Buchabgleich, Paket 5 (BU-5, 25.12.2026)
- Neue Familien `M05-RUE-01` (rückwärts rechnen mit ganzen Zahlen, Herr Ziffer), `M05-ALT-01` (Fahrplan und Uhrzeit, Frau Maß), `M06-ALT-01` (Packungsvergleich und Rabatte, Herr Komma) und `M07-RUE-01` (Exponent gesucht, verwischte Zahl, Preis erst rauf, dann runter; Termstadt) mit 16 Varianten. Fachliche Abnahme offen.
- Drei Tests über alle Familien haben eine höhere Zeitgrenze, weil ihr Umfang mit der Zahl der Familien wächst; geprüft wird unverändert alles.

## Unveröffentlicht – Aufgaben aus dem Buchabgleich, Paket 4 (BU-4, 25.12.2026)
- Neue Familie `M09-ANW-01` mit neun Anwendungen für Wurzelburg: Diagonale einer Öffnung, Steigung in Prozent, Gegenereignis zu „mindestens“ und „höchstens“, Gleichungssystem zum Text, Radumdrehungen, Umweg in Prozent, Chance und Wahrscheinlichkeit, Gewinnschwelle, „mindestens einmal“. Fachliche Abnahme offen.

## Unveröffentlicht – Aufgaben aus dem Buchabgleich, Paket 3 (BU-3, 25.12.2026)
- Neue Familien `M06-FEH-01`, `M06-FEH-02`, `M07-FEH-01`, `M08-FEH-01` und `M09-FEH-01` mit 26 Varianten: In einer Rechnung die fehlerhafte Zeile finden oder unter vier Umformungen die falsche. Etwa jede fünfte Rechnung enthält keinen Fehler. Fachliche Abnahme offen.
- Auswahlaufgaben können ihre Reihenfolge behalten, wenn die Antworten selbst benannt sind („Zeile 1“).

## Unveröffentlicht – Aufgaben aus dem Buchabgleich, Paket 2 (BU-2, 25.12.2026)
- Neue Familien `M06-MUS-01` (Zahlenheim) und `M07-MUS-01` (Termstadt) mit zwölf Varianten für Herrn Unbekannt: Figurenfolgen aus Stäbchen und Platten, Term zum Tarif, Vorteilskarte, Ungleichung zum Text, Umfangsterm, Zahlentricks. Fachliche Abnahme offen.

## Unveröffentlicht – Aufgaben aus dem Buchabgleich, Paket 1 (BU-1, 25.12.2026)
- Neue Familie `M08-SAC-01` mit acht Varianten für Herrn Unbekannt und Frau Bruchmann in Achsenburg: Gleichung zum Text wählen, Zahlenrätsel, verändertes Quadrat, Mischung, Länge im Plan, Einholen, Begegnen, Rätsel mit Quadraten. Fachliche Abnahme offen.
- `M05-INT-01` und `M05-INT-03`, Niveau 1: keine Null als Zahl, in `M05-INT-03` auch kein Faktor 1 oder −1.
- `M08-BRG-01` `loesung-ausgeschlossen`: kein Bruch mit dem Zähler 0 mehr.
- `node scripts/fachfreigabe.mjs <neuer-ordner> --buch` erzeugt die Prüfvorlage dieser Aufgaben.

## Unveröffentlicht – Musik (TO-2, 25.12.2026)
- Neu: Titelstück auf dem Startbildschirm und je ein Musikstück in Zahlenheim, Termstadt, Achsenburg und Wurzelburg, eigens für das Spiel geschrieben.
- Schalter „Musik: an/aus“ neben „Geräusche“. Während der Aufgaben schweigt die Musik.
- Der Browser berechnet die Musik selbst: keine Musikdateien, keine Ladezeit.
- Lizenzseite nennt die Herkunft der Musik und der Geräusche.
## Unveröffentlicht – Aufräumen: alte Bilder, Konzept und Hilfsskripte (AU-1, 24.12.2026)
- Gelöscht (abrufbar über die Git-Historie, Stand `38014c2`): 104 Zwischenstand-Bilder unter `docs/zahlenheim/` (11,6 MB), das umgesetzte Konzept `INTEGRATION_LEHRKRAEFTE.md` und die Hilfsskripte `overlay-review-screenshots`, `zahlenheim-screenshots` und `zahlenheim-fahrt` samt `scripts/lib/fahrt-statistik.mjs` und dessen Unit-Test. Ältere Einträge nennen diese Dateien weiterhin.
- Gültige Regeln aus dem Konzept stehen jetzt in `WORLD_ZAHLENHEIM.md` 6. Am Spiel ändert sich nichts.

## Unveröffentlicht – Geräusche (TO-1, 25.12.2026)
- Neu: Schritte draußen und drinnen, Türen, Ein- und Aussteigen, Fahrradklingel, Motor nach Fahrzeugart und Tempo, Zusammenstoß, gelegentliche Vogelrufe, Tippen auf Schaltflächen, Ansprechen, richtige Lösung, Fund und Etappe, neuer Ort, Stern, geschaffter Auftrag, Rang und Abzeichen.
- Schalter „Geräusche: an/aus“ auf dem Startbildschirm und im Menü; die Einstellung gilt für den Tab.
- Die Klänge werden im Browser berechnet: keine Klangdateien, keine zusätzliche Ladezeit. Der Ton beginnt nach der ersten Berührung und ruht, wenn die Seite im Hintergrund ist.
- E2E-Build: Ton nur mit `?ton=an`.

## Unveröffentlicht – Code aufgeräumt (EF-3, 25.12.2026)
- Die Zeichenfunktionen der Kulissen, Tiere, Wahrzeichen und Fahrzeuge nutzen gemeinsame Grundformen statt eigener Kopien; das Aussehen ist unverändert.
- 18 Aufgabenszenen entfernt, die nur Wurzelburg verwendet hatte und die seit `katalogWurzelburg.ts` niemand mehr nutzt. Aufgaben im Spiel ändern sich nicht.

## Unveröffentlicht – Phaser als eigene Datei (EF-2, 25.12.2026)
- Die Spiel-Engine Phaser (rund 0,3 MB komprimiert) liegt im Build in einer eigenen Datei. Geräte mit dem Spiel im Browser-Cache laden sie nach einem Update nicht neu. Alles wird weiterhin vor dem Start geladen.

## Unveröffentlicht – CI in parallelen Teilen (EF-1, 25.12.2026)
- Unit-Tests, Chromium- und WebKit-Tests laufen auf mehr parallele Jobs verteilt, damit ein Lauf schneller fertig ist. Umfang der Tests, Zeitlimits, Pflicht-Jobs und Deployment-Gate sind unverändert.

## Unveröffentlicht – Sammelrunde Welten, Niveau, Geschichten, Ladebildschirm (24.12.2026)
- Führt die PRs #163, #165 bis #190 zusammen (Einzelheiten in den Abschnitten darunter).
- Beim Zusammenführen angepasst: Szenentexte in Wurzelburg für `M08-HFK-01` und `M08-DAT-01` passen zu den neuen Varianten aus NA-1; Beispiele der Familien `M08` für Welt 4 in `PRUEFVORLAGE_ORTSAUFGABEN.md` neu erzeugt.
- Die neuen und geänderten Aufgaben (AT, NA, NW, GE) sind am 24.12.2026 fachlich abgenommen (NG-F1); ältere Vermerke „Abnahme steht aus“ in den Abschnitten darunter sind damit erledigt.
- Der Test über alle Auswahlen von Geschichten läuft in acht Teilen, damit er im Zeitlimit bleibt.

## Unveröffentlicht – Wurzelburg lebhafter (WL-1 bis WL-6, 24.12.2026)
- WL-1 Kirmesplatz: Kettenkarussell, Autoscooter, Schiffschaukel, Hau den Lukas, Entenangeln, Festzelt mit Biertischen, bunte Buden und ein Eingangstor.
- WL-2 Altstadt: Wochenmarkt mit gefüllten Ständen, Cafétische, Straßenmusik, Wimpel, Wasserspiel im Brunnen, Biergarten, Eisgarten und Wäscheleinen in den Gassen.
- WL-3 Burg und Wurzelwald: Ritterlager mit Schmiede, Zugbrücke mit Fackeln, Enten im Burggraben, Zeltplatz mit Lagerfeuer, Glühwürmchen, Fledermäuse, Leuchtpilze, Rauch aus Schornsteinen.
- WL-4 Schlucht, Steinbruch, Windpark: Wasserfall, Lorenbahn, Bagger, Abbauwände, Aussichtspunkt mit Fernrohren, Drachen, Schafe, Sonnenblumen- und Kürbisfeld.
- WL-5 See: Kutter und Segler am Kai, Fischmarkt, Räucherofen, Strandkörbe, Sonnenschirme, Volleyball, Stehpaddeln, Ausflugsdampfer.
- WL-6 Neustadt und Höfe: Bahnhofsplatz mit Denkmal, Kiosk und Wartehäusern, Schulhof mit Tischtennis und Kästchenhüpfen, Hühner auf dem Hof, Pools, Trampoline und Grills in den Gärten.
- WL-1 Technik: Ruhende Kulissen stecken in den Kartenkacheln, bewegte Szenen entstehen erst, wenn sie ins Bild kommen.

## Unveröffentlicht – Termstadt: Flüssigkeit an belebten Orten (TB-7, 24.12.2026)
- Volksfest, Kirmes, Strand und x-Platz laufen am Desktop wieder so schnell wie vor der Belebung: einfacherer Shader, kleinere Bilder, Zeichnen nur im Ausschnitt.

## Unveröffentlicht – Termstadt: Gewerbehafen und Burgberg (TB-6, 24.12.2026)
- Fischmarkt, Gabelstapler, Lastwagen und Hafenarbeiter im Gewerbehafen; Ritterlager mit Zelten, Lagerfeuer und Musik in der Burgruine.

## Unveröffentlicht – Termstadt: Neubausiedlung (TB-5, 24.12.2026)
- Baustelle mit drehendem Kran, Rohbau, Bagger, Betonmischer und Bauleuten; Tischtennis, Hüpfkästchen und Schülergruppen auf dem Pausenhof; Kinder auf dem Spielplatz.

## Unveröffentlicht – Termstadt: Badesee und Stadion (TB-4, 24.12.2026)
- Sonnenschirme, Strandtücher, Sandburgen, Wasserwacht, Eiswagen und Volleyball am Badesee; Tribünen mit Publikum, Fahnen und Imbiss am Stadion.

## Unveröffentlicht – Termstadt: Bahnhofsviertel belebt (TB-3, 24.12.2026)
- Reisende mit Gepäck auf dem Bahnsteig, Kiosk und Blumenbeete am Bahnhofplatz, Taxistand, Gartenschach und Picknick im Bahnhofsgarten.

## Unveröffentlicht – Termstadt: Volksfest im Auwaldpark (TB-2, 24.12.2026)
- Riesenrad, Karussell, Kettenkarussell, Schiffschaukel, vier Buden, Festzelt, Lichterketten und Gäste im Ostteil des Parks.

## Unveröffentlicht – Termstadt: x-Platz und Altstadt belebt (TB-1, 24.12.2026)
- Wochenmarkt, Caféterrasse, Straßenmusik, Wimpelketten und Wasserspiel auf dem x-Platz, Trödelmarkt am Kirchhof, Hofcafé im Hinterhof. Keine Aufgaben, keine Änderung an Spielständen.
- Neuer Baustein „Kulissen“ (`src/leben/kulissen.ts`) für feste Szenen in der Welt.

## Unveröffentlicht – Aufgabenniveau in Wurzelburg (NW-1, 24.12.2026)
- Die 44 Personen und acht Rätselorte stellen jetzt Aufgaben der Jahrgangsstufen 7 bis 9 statt 5 und 6, mit neuen Sachtexten zum Ort.
- Sechs Lehrkräfte (Bruchmann, Maß, Zirkel, Zins, Kehrwert, Raute) üben in Aufträgen und Spezialmissionen keinen Stoff der Jahrgangsstufen 5 und 6 mehr.
- Sechs neue Varianten in `M09-PYT-01`, `M09-TRI-01`, `M09-KRE-01` und `M09-LIN-01`; Zahlen ohne Taschenrechner überschaubar, Leitern und Bretter in glaubhaften Längen.
- Tests: `anforderungsniveau-wurzelburg.test.ts`. Fachliche Abnahme steht aus.

## Unveröffentlicht – Anforderungsniveau Termstadt, Personen in den Gebäuden (AT-E5, 24.12.2026)
- Je Person kommt eine der beiden Aufgabenarten jetzt aus der Jahrgangsstufe 7 (zum Beispiel Jahreszinsen in der Bank, Ungleichungen im Brückenkeller), die andere bleibt Grundwissen 5/6. Alle Aufgaben sind zum Ort eingekleidet.
- Fachliche Abnahme steht aus.

## Unveröffentlicht – Weitere Geschichten (GE-1, 24.12.2026)
- Nach ihrer Spezialmission erzählen manche Lehrkräfte noch eine Geschichte in der Art von „Die geschenkte Kiste“ (einmalig 50 XP, ohne Einfluss auf das Meisterabzeichen). Texte und Aufgaben vom Game Director abgenommen (GE-F2).
- Zahlenheim: „Der Hütchendieb“ (Herr Ziffer) und „Zwei Hälften und ein Rest“ (Frau Bruchmann).
- Termstadt: „Der doppelte Chor“ (Frau Kehrwert), „Der braune Fleck im Stadion“ (Frau Zirkel), „Die Schnitzeljagd im Kreis“ (Herr Pfeil) und „Der Papagei, der Gedanken liest“ (Herr Unbekannt).
- Achsenburg: „Wer bekommt den Teddy?“ (Herr Komma), „Sechs Gäste zu viel“ (Frau Zufall), „Schneller als die Kasse“ (Herr Binom) und „Kerzen für den Kellermeister“ (Herr Unbekannt).
- Wurzelburg: „Spuk in der Geisterbahn“ (Herr Kathete), „Zwei kleine für eine große“ (Frau Kreisel), „Das Orakel vom Jahrmarkt“ (Frau Zufall) und „Zehn Köpfe, 28 Beine“ (Herr Unbekannt).
- Der Spielstandscode merkt sich abgeschlossene Geschichten (Version 5, Zusatzblock nur, wenn es welche gibt). Bisherige Codes bleiben gültig.

## Unveröffentlicht – Personenaufträge in Achsenburg mit Stoff der Jgst. 7 und 8 (NA-E6, 24.12.2026)
- 40 Personen in Gebäuden mischen eine Familie der Jahrgangsstufen 5/6 mit einer der Jahrgangsstufen 7/8, mit Sachtexten zum Ort. Sechs Rätselorte enthalten je eine Aufgabe der Jahrgangsstufen 7/8. Noch nicht fachlich freigegeben.

## Unveröffentlicht – Aufgabenniveau in Achsenburg (NA-1, 24.12.2026)
- 47 Aufgabenformen der Jahrgangsstufe 8 auf das Niveau der „Grundlegenden Inhalte 8“ gehoben, davon zwei neu (`negativer-exponent`, `hohe-potenzen`). Noch nicht fachlich freigegeben.
- Zwölf Lehrkräfte: Familien der Jahrgangsstufen 5 und 6 durch Stoff der Jahrgangsstufen 7 und 8 ersetzt oder ergänzt, Auftragstexte und zwei Dialoge der Spezialmissionen angepasst.
- Baumdiagramme: Äste bleiben bei langen Beschriftungen sichtbar. Malpunkt vor y in Stufe 1 auch im Klartext der Auswahl.
- Tests: `anforderungsniveau-achsenburg.test.ts`.

## Unveröffentlicht – Anforderungsniveau Termstadt, Aufgaben der Lehrkräfte (AT-E1 bis AT-E4, 24.12.2026)
- Neu: Gleichungen, bei denen beide Seiten zuerst zusammengefasst werden (`M07-ALG-02`), und gleichartige Terme erkennen (`M07-ALG-01`).
- Zu leichte Varianten verlangen jetzt einen Rechenschritt (`M07-PAR-01`, `M07-ORT-01`, `M07-ERG-01`, `M07-ALG-01`, `M07-IND-02`); ein sperriger Fall ohne Taschenrechner entfällt (`M07-ZIN-01`); Kontexte passen zu Jugendlichen.
- Fachliche Abnahme der geänderten Varianten steht aus. Test: `anforderungsniveau-termstadt.test.ts`.

## Unveröffentlicht – Ladebildschirm mit Fortschritt (LB-1, 24.12.2026)
- Beim Öffnen der Seite steht statt eines leeren Bildschirms ein Ladebildschirm. Der Balken füllt sich nach den empfangenen Bytes des Programms (rund 1 MB Übertragung).
- Beim Betreten und Wechseln einer Welt zeigt er „… wird geladen“ mit den erreichten Schritten (Karte, Bilder, erstes Bild). Keine künstliche Wartezeit; die Rückkehr in dieselbe Welt bleibt ohne Ladebildschirm.
- Ist das Programm nicht erreichbar, erscheint eine Meldung mit „Neu laden“.

## Unveröffentlicht – Neue Geschichte für Herrn Zins (DP-E1, 23.12.2026)
- Spezialmission in Achsenburg: „Die geschenkte Kiste“ ersetzt „Rauf und runter“, das dieselbe Geschichte wie eine Mission in Termstadt erzählte. Neuer erster Schauplatz ist der Winzerhof, die Aufgabenfamilien bleiben. Vom Game Director abgenommen.

Die Abschnitte „Unveröffentlicht“ gehören zusammen zur Version 1.0.0. Beim Release werden sie darunter zusammengefasst (`RELEASE_CHECKLISTE.md`).

## Unveröffentlicht – Zahlenheim: Weiher, Bauernhof und Grenzstein (ZB-3, 24.12.2026)
- Weiher mit Schilf, Seerosen und springendem Frosch, Hühner und Strohballen auf dem Hofplatz, Einkaufswagen am Supermarkt, Fernrohr am Geheimen Aussichtspunkt. Der Alte Grenzstein ist jetzt auch zu sehen.
- Reine Darstellung, Kollision unverändert.

## Unveröffentlicht – Zahlenheim: Stadtparkteich und Sprungturm (ZB-2, 24.12.2026)
- Zwei Entdeckungsorte sind jetzt auch zu sehen: der Stadtparkteich mit Enten, Seerosen und Steg und der Sprungturm im Freibad, von dem alle zehn Sekunden jemand ins Becken springt. Dazu zwei Sonnenschirme an den Liegen und Hüpfkästchen von 1 bis 10 auf dem Schulhof.
- Der Teich ist fest wie jedes Gewässer und ersetzt drei Bäume (Fahrzeugkanal 497 auf 495, Fußgängerkanal 479 auf 477 harte Collider).
- `pedestrians.test.ts`: Schranke für die Entfernung vom Startpunkt um eine Viertelkante erweitert. Sie galt nur für den bisherigen Zufallsverlauf; mit anderen Seeds wurde sie schon ohne diese Änderung überschritten.

## Unveröffentlicht – Zahlenheim: Altstadt mit Marktwaren und Maibaum (ZB-1, 24.12.2026)
- Marktplatz: Neben jedem Stand liegt die passende Ware, der Brunnen sprudelt, Wimpelketten rahmen den Platz, die Eisdiele hat zwei Sonnenschirme. Kirchplatz: Maibaum mit Blumenbeet.
- Reine Darstellung: Kollision, Wege und Personenzahl unverändert.
- Tests: `akzente.test.ts`.

## Unveröffentlicht – Achsenburg: Gitterviertel und Gewerbe belebt (AL-5, 24.12.2026)
- Pausenhof mit Hüpfspiel von −3 bis 3 und Tischtennis, Freischach am Wasserturm, Vorgärten und Wäscheleinen im Gitterviertel.
- Fliesenhandel mit Mosaik, Paletten und Gabelstapler, Baumarkt mit Pflanzentischen, Einkaufswagen und Imbiss, Ladegut an den Lagerhallen.

## Unveröffentlicht – Achsenburg: Park, Sportplatz und Baggersee belebt (AL-4, 24.12.2026)
- Stadtpark mit Enten und Seerosen, Picknick, Eiswagen und Kindern am Spielplatz, Freilichtbühne mit Theaterprobe und Publikum.
- Sportplatz mit Toren, zwei Tribünen und Spielstandtafel.
- Baggersee mit Sonnenschirmen, Badenden, Volleyball, Sandburg, Wachturm und Zeltplatz auf der Insel.
- Kieswerk mit echten Kieshaufen, schwenkendem Bagger und Kipper.

## Unveröffentlicht – Achsenburg: Burgberg und Weinberge belebt (AL-3, 24.12.2026)
- Burghof mit Ritterlager, Schmiede, Ziehbrunnen, Lagerfeuer und Führung, Fahnen am Burgweg.
- Aussichtspunkt mit Münzfernrohren, Picknickwiese und Papierdrachen.
- Traubenfest am Winzerhof mit Festtischen und Saftstand, Traubenwagen und Vogelscheuchen in den Weinbergen.

## Unveröffentlicht – Achsenburg: Altstadt und Bahnhof belebt (AL-2, 24.12.2026)
- Ursprungsplatz mit sichtbarem Achsenstein, Wochenmarkt aus acht Ständen, Straßenmusik und Wegweiser „x → ∞“.
- Terrassen vor Café und Bäckerei, Wimpelketten über Zirkel- und Linealgasse.
- Bahnhofplatz mit Reisenden und Koffern, Kiosk, Bahnhofsuhr, Wasserspiel, Beeten und Taxistand.

## Unveröffentlicht – Achsenburg: Jahrmarkt und Messe belebt (AL-1, 24.12.2026)
- Jahrmarkt mit Riesenrad, Kettenkarussell, Schiffschaukel und Autoscooter, dazu Kassen mit Schlangen, Imbisswagen, Stehtische, Luftballons und ein Torbogen.
- Messevorplatz mit Pavillons, Drehbühne, Fahnen und Publikum statt leerem Asphalt.

## Unveröffentlicht – iPad-Test der Vorabfassung bestanden (IP-F1, 24.12.2026)
- Der Game Director hat `1.0.0-rc.1` auf dem iPad getestet, Rückmeldung: gut. Nur Dokumentation.

## Unveröffentlicht – Porträts der Welten 2 bis 4 freigegeben (PP-F1, 23.12.2026)
- Die zwölf Porträts der neuen Lehrkräfte sind für Version 1.0 freigegeben. Nur Dokumentation, keine Änderung am Spiel.

## Unveröffentlicht – Belebung nur im Bildausschnitt zeichnen (IM-6, 23.12.2026)
- Fähranleger, Lichterketten, Boote, Badezonen und Marken der Begebenheiten kosten außerhalb des Bildausschnitts keine Zeichenzeit mehr; ihre Texturen halten keine zweite Bildkopie im Speicher.
- Die Lampen der Lichterketten sind Bilder statt Vektorkreise. Skriptzeit je Bild im Desktop-Chromium: Achsenburg 9,9 auf 3,7 ms, Wurzelburg 12,1 auf 3,9 ms.

## Unveröffentlicht – Sternregel und Freischaltungen motivierender (SR-E1, SR-E2, 23.12.2026)
- Stern: Hinweise, Formkorrekturen und ein zweiter Versuch sind erlaubt, die Musterlösung nicht; nötig sind 2 von 3, 4 von 5 bzw. 8 von 10 Aufgaben. Bei Auswahlaufgaben zählt nur die erste Antwort (`countsForStar`). XP unverändert.
- Ergebnisübersicht: Ohne Stern steht dort, wie viele Aufgaben zählen, wie viele nötig sind und was erlaubt ist. Mias Tipp zum Stern nennt die Hinweise.
- Belohnungsspiele je einen Rang früher: Ortsrunde ab 400, Parkrunde und Parcours ab 1 000, Feldwegrunde ab 2 200 XP.

## Unveröffentlicht – Bedienung, Einführung und Barrierearmut (BA, 23.12.2026)
- BA-1: „Annehmen“ und „Schließen“ sind im Dialog der Lehrkräfte immer sichtbar. Bisher lagen sie auf einem iPad im Querformat mit Safari-Leisten (1080 × 700, 1180 × 750) unterhalb des Bildrands. Das Menü beginnt mit den Schaltflächen; der Spielstandscode erscheint direkt unter „Spielstand sichern“. Neu ist eine Zeile zur Steuerung mit dem Finger.
- BA-2: Schrift im HUD und in den Dialogen mindestens 14 px (Pixelschrift ab 11 px ausgenommen), blasse Texte kräftiger, Klappe der Auftragsleiste 44 px breit. Gebäude auf Minimap und Karte dunkler und mit Kontur.
- BA-3: Meldungen beim Laden eines Codes nennen die gezählten Zeichen und leicht verwechselbare Zeichen und tragen Symbol und Rahmen. „=“ oder Enter ohne vollständige Antwort zeigt einen Hinweis statt nichts; das zählt nicht als Versuch.
- BA-4: Längere Einblendungen bleiben bis zu 8 Sekunden stehen (bisher immer 3 Sekunden).
- BA-5: Bei „Bewegung reduzieren“ erscheinen Ortsteilname und XP-Zuwachs ohne Bewegung.
- BA-6: Mia nennt bei der Begrüßung die Steuerung; zwei neue Tipps zu Hilfe und Karte (Texte am 23.12.2026 abgenommen, BA-F1).
- BA-7: Einführung nur mit Joystick und Tippen durchgespielt. Hervorgehoben werden „Sprechen“ und „Annehmen“ nur noch bei Frau Bruchmann (vorher auch bei Marktständen auf dem Weg); solange Mia spricht, stehen Einblendungen unten statt hinter der Sprechblase; die Sprechblase lässt Menü- und Buchknopf frei.
- BA-8: Reicht eine Abbildung oder ein Hinweis im Aufgabenfenster unter das Antwortfeld, erscheint die Taste „Mehr anzeigen ▼“ (vorher war auf dem iPad nicht zu sehen, dass es unten weitergeht).
- Tests: `barrierearmut.test.ts`, `touch/barrierearmut.spec.ts`, `overlay/eingabe-fehlt.spec.ts`.

## Unveröffentlicht – Lehrplanabgleich 7 bis 9 und Begründungsaufgaben (LA-1 bis LA-6, 23.12.2026)
- Neue Eingabe: Bausteine in die Lücken einer Begründung setzen, per Tippen oder mit den Tasten A bis H (AF19c).
- Acht neue Familien mit 44 Varianten (`M06-BEG-01`, `M06-BEG-02`, `M07-`, `M08-`, `M09-BEG-01`, `M07-`, `M08-`, `M09-ERG-01`). Fachlich abgenommen und in den Aufträgen der passenden Lehrkräfte enthalten (LA-F1).
- Grundlegende Inhalte und Fachlehrpläne 7 bis 9 einschließlich Formeln und Abbildungen abgeglichen; Kataloge und Statusangaben nachgeführt.
- `M07-ALG-02` `zahlenraetsel`: „zur Zahl selbst“ statt „zum Einfachen der Zahl“.
- Spezialmissionen: Rechnungen aller 56 Geschichten nachgeprüft, drei Sätze präzisiert, vierstellige Zahlen ohne Lücke (LA-5).
- Fachsprache und Verfahren 7 bis 9 stichprobenartig mit den Schulbüchern verglichen; `M07-BEG-01` schreibt den Außenwinkel als γ′ (LA-6).
- Alle Kompetenzen der Jahrgangsstufen 5 bis 9, Auftragstexte, Personenaufträge und Spezialmissionen sind fachlich abgenommen (LA-F1).

## Unveröffentlicht – Durchspielprüfung aller Welten (DP-1, OA-1, 23.12.2026)
- Navi in Räumen: Beim Verlassen eines Raums führt der Pfeil jetzt um die Einrichtung herum zum Ausgang (bisher Luftlinie, die Figur blieb zum Beispiel an Schulbänken hängen). In engen Lücken pendelt er nicht mehr zwischen Umweg und Luftlinie (Burggasthof).
- Ortsbezogene Aufgaben: 62 Aufträge von Personen in Termstadt, Achsenburg und Wurzelburg stellen Aufgaben zu ihrem Ort (50 neue Szenen, `katalogWelten.ts`). Vier Aufträge haben eine andere Familie statt `M06-PROP-01`. Vom Game Director abgenommen (OA-F1), Prüfvorlage `PRUEFVORLAGE_ORTSAUFGABEN.md`.
- Raumschilder: Lange Namen wie „Uhrwerk im Rathausturm“ stehen zweizeilig und verschwinden nicht mehr unter der Rang-Anzeige.
- Spezialmissionen: Drei Geschichten in Wurzelburg schreiben Terme mit Klammern statt mehrdeutig in Worten, zum Beispiel (x − 3)² + 2.
- Menü: Bei laufender Spezialmission steht dort, dass sie nach einem Weltwechsel oder Neuladen von vorn beginnt.
- Tests: `navi.test.ts` prüft alle Räume aller vier Welten auf dem Weg zur Person und zum Ausgang; `missions-szenen.test.ts` verlangt für jede Person der Welten 2 bis 4 eine Szene; die Eingabehilfe `antworten` tippt auch Intervalle mit ∞.

## Unveröffentlicht – Begebenheiten in den Welten 2 bis 4 (IM-4, 23.12.2026)
- Je sechs kleine Erlebnisse ohne Mathematik in Termstadt, Achsenburg und Wurzelburg, je einmalig 20 XP. Texte abgenommen (`PRUEFVORLAGE_BEGEBENHEITEN_WELTEN.md`).
- Neue Fundstücke: Hut, Schlüssel, Krone, Fernglas, Laterne und Eimer.
- Abenteuerbuch: Begebenheiten aller begonnenen Welten mit Angabe der Welt.
- Spielstandscode Version 5: Zusatzblock mit 18 Bit, nur wenn eine solche Begebenheit erledigt ist. Ältere Codes laden unverändert.
- Tests: `begebenheiten-welten.test.ts`.

## Unveröffentlicht – Achsenburg und Wurzelburg beleben (IM-3, 23.12.2026)
- Jahrmarkt und Kirmes: Besucherinnen und Besucher, umlagerte Stände, blinkende Lichterketten.
- Achsenburg: Weinlese mit sechs Personen und Lesekörben, Schafe am Burgberg, Nebel am Westhang, Ruderboote auf dem Baggersee.
- Wurzelburg: acht scheue Rehe, fallendes Laub und Nebel im Wurzelwald, Kühe auf der Hochebene, pflügender Traktor, Segelboote, Möwen am Leuchtturm, Badezone am Strand.
- 44 Häuser in den gleichförmigen Blöcken weichen Bauerngärten, Spielhöfen, Obstwiesen und Innenhöfen.
- Tests: `stimmung.test.ts`.

## Unveröffentlicht – Termstadt: Fähre, Hafen, Badesee (IM-2, 23.12.2026)
- Fähre im Osten über den Fluss: An den Anlegern bei Nord- und Südufer durch Draufgehen einsteigen und sichtbar übersetzen. Wer drüben wartet, wird abgeholt.
- Frachtkahn und Ausflugsboot fahren unter den drei Brücken hindurch und lassen der Fähre die Vorfahrt.
- Hafen: Frachter unter den Kränen, sechs kreisende Möwen, ein Vogelschwarm am Kai. Vogelschwärme auch auf x-Platz, Bahnhofplatz und im Siedlungspark.
- Badesee: drei Ruderboote, Badezone mit Bojen und drei Badegästen; die Enten bleiben im Nordwesten.
- Tests: `fluss.test.ts`.

## Unveröffentlicht – Bewegte Wahrzeichen in den Welten 2 bis 4 (IM-1, 23.12.2026)
- Termstadt: Das Mühlrad dreht sich, zwei Hafenkräne schwenken Kisten zwischen Kai und Becken.
- Achsenburg: Karussell mit acht Pferden dreht sich, das Förderband trägt Kies vom Förderturm zur Halde.
- Wurzelburg: Riesenrad mit zwölf Gondeln, Karussell, neun Windräder, Steinbruchkran und umlaufender Lichtkegel am Leuchtturm.
- Reine Darstellung aus den Simulationsschritten: Kollision, Wege, Aufträge und Spielstand unverändert. Bei „Bewegung reduzieren“ stehen die Wahrzeichen still.
- Bildprompts für die zwölf endgültigen Porträts (IM-5): `docs/portraets/im5-portraet-prompts.md`.
- Tests: `wahrzeichen.test.ts`.

## Unveröffentlicht – Tests und Statusangaben nach dem Codex-Review (T01, D01 bis D03, 22.12.2026)
- T01: Die Asset-Regression berichtet Pixelvergleich und Bytegleichheit getrennt und nennt die ImageMagick-Version. Referenz ist 6.9.12-98 unter Ubuntu 24.04; dort ist der Bestand bytegleich.
- D01: README, TASKS, TASK_GENERATORS und Codekommentare weisen den Stand von Aufgabenfamilien, Kompetenzen und Aufträgen getrennt aus. Keine neue fachliche Freigabe.
- D02: Neuer Browsertest `spielsystem-durchlauf.spec.ts` (Fehlversuch, Hinweis, Weltenwechsel, Code in neuem Tab). Aussagegrenzen der Durchspieltests in `TESTING.md`.
- D03: Die Overlay-Tests leiten die Familien aus der Registry ab und prüfen jetzt 129 statt 25; `eingeben.ts` beherrscht alle Antwortformen.
- Dabei gefunden und behoben: Beim Antippgitter (`M05-GW-11`, `M06-GW-15`) blieb in WebKit der erste Tipp auf „Hilfe“ wirkungslos, solange das Gitter den Fokus hatte (`overlay.ts`).

## Unveröffentlicht – Stabilität und Vorbereitung der Version 1.0 (ST-1 bis ST-5, 23.12.2026)
- ST-1: Innenräume, Schilder, Türen, Ampeln, Pfeile, Tiere, Zug und Seilbahn werden nur noch gezeichnet, wenn sie im Bildausschnitt liegen. Die Rechenzeit je Bild sinkt auf dem Entwicklungsrechner in Wurzelburg von 35 auf 1,3 ms, in Zahlenheim von 17 auf 1,9 ms. Das Bild ist unverändert (84 Vergleichsbilder pixelgleich).
- ST-1: Fertige Texturen behalten keine zweite und dritte Kopie im Arbeitsspeicher mehr (berechnet rund 200 → 32 MB nach einer Runde durch alle Welten).
- ST-2: Bleibt das Spiel stehen oder kommt die Grafikausgabe nicht zurück, erscheint ein Hinweis mit Spielstandscode und „Neu laden“. Kehrt das Bild von selbst zurück, verschwindet der Hinweis.
- ST-3: Kann der Browser den Stand im Tab nicht ablegen, sagt der Hinweis im Menü, dass der Fortschritt schon beim Neuladen verloren geht.
- ST-4: Seitenlängen stehen in Dreiecken und Vielecken immer außen. Vorher konnte eine Länge in einem schmalen Dreieck auf der falschen Seite stehen und einen Winkel überdecken (`M05-FIG-04`); betroffen sind nur Beschriftungsplätze, auch in `M09-PYT-01` und `M09-TRI-01`.
- ST-5: Version `1.0.0-rc.1`, sichtbar auf dem Startbildschirm und im Menü. Der Seitentitel heißt „Grand Math Auto“. Neu: `RELEASE_CHECKLISTE.md`.
- Der Dauertest läuft jetzt im glatten Stil, also in der ausgelieferten Darstellung, und misst den Texturspeicher. 45 Minuten mit 42 Runden durch alle Welten bestanden.
- Tests: `stabilitaet.test.ts`, `spielsystem-stabilitaet.spec.ts`, Ergänzungen in `svg-beschriftungen.test.ts` und `rechtsseiten.test.ts`.

## Unveröffentlicht – Mathematikbefunde des Abschlussreviews (M01 bis M05, 22.12.2026)
- M01, `M06-GW-08` `kleinste-zahl`: Die Musterlösung geht um ein Zehntel zurück (3,0 − 0,1 = 2,9) und stimmt damit auch beim Übertrag.
- M02, `M05-GW-08` Schrägbilder: Halbiert wird die Länge der Tiefenkanten auf der Kästchendiagonalen (Grundlegende Inhalte 5, S. 12), nicht die Anzahl der Diagonalen. Jede falsche Abbildung hat genau einen Fehler. `tiefe-im-schraegbild` fragt nach der gezeichneten Länge.
- M03, `M06-GW-17` `grundmenge-waehlen`: Bei der Kindergruppe ist die Null im Text ausgeschlossen.
- M04: Zahlfelder nennen vorab die Schreibweise „ganze Zahl oder Dezimalzahl“, die Meldung bei einem Bruch ebenso. Die Auswertung ist unverändert.
- M05: Der Satz über eine schon gezeichnete Vorderfläche entfällt.
- Tests: `codex-review-mathe.test.ts`. Die geänderten Aufgaben hat der Game Director am 22.12.2026 fachlich abgenommen (CR-F1).

## Unveröffentlicht – Verdeckte und angeschnittene Beschriftungen (Abschlussreview B01, B02, 22.12.2026)
- Koordinatensystem: Namen von Punkten und Geraden weichen beiden Achsenpfeilen aus. Punkte direkt neben einer Pfeilspitze bekommen ihren Namen quer zur Achse versetzt (`svgZusatz.ts`).
- Säulen-, Balken-, Linien-, Kreis- und Baumdiagramme haben oben drei Einheiten mehr Rand, damit die Überschrift auch bei höheren Systemschriften vollständig im Bild liegt.
- Geometrieskizzen: Eckpunktnamen weichen der ganzen Breite einer Seitenlänge aus (Trapeze mit kurzer Oberseite, M06-GW-14).
- Tests: `svg-beschriftungen.test.ts`.

## Unveröffentlicht – Veröffentlichung auf Pages repariert (22.12.2026)
- `pages.yml` stellt im Build ImageMagick 6 bereit, auf derselben Runner-Version und mit denselben Testvariablen wie der Job `checks`. Ohne das Werkzeug scheiterte der Porträt-Test mit „PNG nicht lesbar“, obwohl die Bilder in Ordnung sind.
- `Img.read` nennt jetzt zusätzlich die eigentliche Fehlerursache.
- Tests: `ci-gate.test.ts` vergleicht die Testumgebung beider Workflows.

## Unveröffentlicht – Grundwissensaufgaben freigeschaltet (GK-F1, 22.12.2026)
- Die 32 Familien `M05-GW-…` und `M06-GW-…` sind fachlich abgenommen und gehören jetzt zu den Aufträgen der Stufen 1 bis 3 aller acht Lehrkräfte in Zahlenheim.
- Die Auftragsbeschreibungen nennen die neuen Inhalte. Die gesperrten Rezepte `-gw-s1` bis `-gw-s3` entfallen.
- Tests: gemeinsame Eingabehilfe `tests/e2e/overlay/eingeben.ts` für alle Antwortformen.

## Unveröffentlicht – Spielstandswechsel ohne Altzustand (AR-S01, AR-S02, 22.12.2026)
- Befunde S01 und S02 des Codex-Abschlussreviews behoben. Nach dem Laden eines Codes läuft keine Spezialmission und keine begonnene Einführung des alten Stands weiter; auch dieselbe Welt beginnt neu mit dem geladenen Stand.
- Die Bestätigung zum Ersetzen ungesicherten Fortschritts gilt nur für den Code und den Stand, zu denen die Warnung erschien.
- Tests: vier Fälle in `spielsystem-spielstand.spec.ts`.

## Unveröffentlicht – Rechtsseiten ohne persönliche Angaben (RT-E4, 22.12.2026)
- Neue allgemeine Datenschutzseite, verlinkt auf dem Startbildschirm und im Menü. Das vorbereitete Impressum entfällt, die Lizenzseite nennt keinen Namen mehr. Die Texte sind nicht rechtlich geprüft.
- Tests: `rechtsseiten.test.ts`, `auslieferung.test.ts`, E2E `prod.spec.ts` und `weltenauswahl.spec.ts` angepasst.

## Unveröffentlicht – Q01–Q18 und Aufgabenbestand fachlich abgenommen (22.12.2026, nur Doku)
- Der Game Director hat die Qualitätsbefunde Q01–Q18 abgenommen, bei Q15 nur das Literzeichen (FF-F3). Ebenso freigegeben sind die Aufgaben, Hinweise, Lösungen und Abbildungen der 97 bisherigen Familien (FF-F4), nicht aber die 32 neuen Familien des Grundwissenskatalogs (diese folgten am selben Tag mit GK-F1). Die 97 Familien verteilen sich auf alle vier Welten; freigegeben sind die Aufgaben, nicht die Auftragstexte und die Vernetzungseinstufung der Welten 2 bis 4.

## Unveröffentlicht – Grundwissenskatalog vervollständigt (GK-0 bis GK-6, 22.12.2026)
- Abgleich der 108 vorgesehenen Kompetenzen am Code: vorher 43 voll, 43 teilweise, 22 fehlend; jetzt gibt es zu allen 108 eine Aufgabenfamilie (sieben davon nur im eingeschränkten Zielumfang).
- Neue Eingaben: gemischte Zahl in drei Feldern, Lösungsmenge mit leerer Menge, Punkte im Koordinatensystem antippen, mehrere Felder, Karten ordnen, Abbildungen als Antworten; dazu Schätzbereich und selbst gefundenes Gegenbeispiel.
- 32 neue Aufgabenfamilien `M05-GW-01` bis `-13` und `M06-GW-01` bis `-19` für die acht Lehrkräfte in Zahlenheim.
- 24 neue Aufträge (`src/missions/grundwissenRecipes.ts`), im Spiel **gesperrt** bis zur Abnahme der Prüfvorlagen.
- Neue Abbildungen: Zahlengerade und geometrische Körper.
- Tests: `math-generators-gw.test.ts`, `eingaben-gk1.test.ts`, E2E `eingaben-gk1.spec.ts`.
- **Nicht fachlich freigegeben.**

## Unveröffentlicht – Antwortmöglichkeiten der Jahrgangsstufen 8 und 9 als Formel (FA-2, 22.12.2026)
- Auswahlaufgaben in Achsenburg und Wurzelburg zeigen Terme, Mengen und Brüche in Mathematikschrift statt als Klartext („D = Q ohne {0}“, „36√(7)“). Texte der Aufgaben und richtige Antworten unverändert.

## Unveröffentlicht – Mathematik für die Fachfreigabe (FA-1, 22.12.2026)
- Schreibweisen in allen vier Welten vereinheitlicht: kein „1x“, richtiges Minuszeichen, keine überflüssigen Klammern, Geldbeträge als „8 €“ bzw. „2,50 €“, Einzahl nach 1, „in Sekunden (s)“ (`src/math/generators/schreibweise.ts`, Regeln in `MATH_STYLE_GUIDE.md`).
- Texte, Hinweise und Musterlösungen aller 97 Familien durchgesehen und korrigiert; 142 von 646 Varianten geändert, Liste der geänderten Zahlenbereiche in DECISIONS FF-E2.
- Abbildungen korrigiert: Giebelwand steht nicht mehr auf dem Kopf, Flussbreite mit rechten Winkeln, Kreissegment mit Sehne, Beschriftungen überdecken sich seltener.
- Neu: `scripts/fachfreigabe.mjs` erzeugt je Welt eine Prüfvorlage mit jeder Aufgabenvariante und eine Abnahmevorlage für Q01–Q18.
- Neu: `tests/unit/schreibweisen.test.ts` prüft jede Generatorfamilie auf die Schreibregeln.
- **Nicht fachlich freigegeben;** die Abnahme durch den Game Director steht aus.

## Unveröffentlicht – Spielstandssicherung zuverlässig (SV-1 bis SV-5, 22.12.2026)
- Ein Spielstand gilt erst als gesichert, wenn „Code kopieren“ gelungen ist oder „Ich habe den Code notiert“ angetippt wurde. Vorher genügte das Anzeigen des Codes.
- Der Bereich „Dein Spielstandscode“ zeigt, ob der Stand schon gesichert ist. Kopieren in der Abfrage „Neu beginnen“ zählt ebenfalls.
- Behoben: Wurde bei offenem Code die Figur geändert, blieb der alte Code stehen und ließ sich kopieren. Der Code wird jetzt sofort erneuert.
- Tests: Unit `spielstand-dauer.test.ts` (6000 Schritte mit Sichern, Neuladen, Laden), E2E `spielsystem-spielstand.spec.ts` erweitert, Dauertest `npm run test:dauer` (nur auf Anforderung).
- `PRUEFLISTE_SPIELSTAND_IPAD.md`: Protokolle für Speichern/Wiederherstellen und Belastungstest auf einem echten iPad, **noch nicht durchgeführt**.

## Unveröffentlicht – Rechtsseiten, Lizenztexte und „Bank“ (RT-1, 22.12.2026)
- Startbildschirm und Menü verlinken eine Seite „Lizenzen“. Impressum und Datenschutzhinweise sind vorbereitet, werden aber erst gebaut und verlinkt, wenn alle Angaben in `src/rechtliches/angaben.ts` stehen. **Derzeit fehlen Anschrift, Kontakt und Hosting.** Die Texte sind nicht rechtlich geprüft.
- Der Build liefert die vollständigen Lizenztexte von Phaser (samt enthaltenen Bibliotheken), KaTeX, KaTeX-Schriften und Press Start 2P unter `lizenzen/` aus. `verify-prod-build.mjs` bricht ab, wenn einer fehlt oder eine Rechtsseite einen Platzhalter enthält.
- Das Gebäude „Sparkasse“ in Termstadt und Achsenburg heißt jetzt „Bank“. Interne Kennungen und Spielstände bleiben unverändert.
- Doku: Vergleiche mit einem anderen Spiel aus README, GDD, Styleguide, Welt- und Assetdokument entfernt (RT-E3); keine inhaltliche Änderung am Spiel.
- Tests: neu `rechtsseiten.test.ts`; ergänzt `auslieferung.test.ts`, E2E `prod.spec.ts`, `weltenauswahl.spec.ts`.

## Unveröffentlicht – Meisterabzeichen aller vier Welten und Durchspieltest (MB-1, 22.12.2026)
- Meisterabzeichen auch für Termstadt, Achsenburg und Wurzelburg, nach denselben vier Bedingungen wie in Zahlenheim (N41). Zielwerte entstehen aus den Listen der Welt. Das vierte Abzeichen bringt die Gesamtauszeichnung (N26) mit eigener Einblendung.
- Abenteuerbuch, Reiter „Auszeichnungen“: ein Block je bekannter Welt; unbekannte Welten bleiben verborgen (N36). Der Spielstandscode ist unverändert, weil Abzeichen abgeleitet werden.
- Spezialmissionen: Wer die Aufgaben eines Schritts abbricht, bekommt jetzt gesagt, wie sie neu starten (ein Stück weggehen und zurückkommen). Vorher blieb die Figur ohne Hinweis am Ziel stehen.
- Abenteuerbuch: Die Nummer „10.“ in der Rangliste war links abgeschnitten.
- Technik: Verdrahtung von Missionen, Spezialmissionen und Fortschritt aus `app.ts` nach `src/spielverdrahtung.ts` ausgelagert (ohne Phaser, Verhalten unverändert).
- Tests: neu `durchspielbar.test.ts` (jede Welt vom Start bis zum Meisterabzeichen mit echter Bewegung und Antwortprüfung), E2E in `spielsystem-buch.spec.ts`.

## Unveröffentlicht – Termstadt: Gebäude, Orte und Spezialmissionen (W2-7, W2-8, 22.12.2026)
- 27 betretbare Räume: alle 24 beschrifteten Gebäude, dazu Kuppel der Sternwarte, Geheimgang und Brückenkeller; 15 neue Raumgestaltungen, je Raum eine Person mit Auftrag und ein Gast.
- Acht besondere Orte (vier hinter Zugangsrätseln) und acht Entdeckungen; versunkene Mühle und gestrandeter Lastkahn sind auf der Karte sichtbar.
- Zwölf Spezialmissionen, je Lehrkraft eine Geschichte (`src/missions/spezialTermstadt.ts`, `PRUEFVORLAGE_TERMSTADT.md`). **Vorläufig** angeboten (W2-E10), nicht abgenommen und nicht fachlich freigegeben.
- Technik: Räume, Orte und Spezialmissionen der Welten 2 bis 4 laufen über gemeinsame Dateien (`orteWelten.ts`, `roomsWelten.ts`, `spezialWelten.ts`, vorher `…Welten34.ts`).

## Unveröffentlicht – Platzhalter-Porträts der neuen Lehrkräfte (PP-1, 22.12.2026)
- Die zwölf neuen Lehrkräfte aus Termstadt, Achsenburg und Wurzelburg zeigen im Dialog und im Abenteuerbuch ein eigenes Platzhalter-Porträt (Pixel-Art, 128 × 128, Palette v2) mit Haar, Jacke und Kennzeichen ihrer Spielfigur.
- Gezeichnet von `scripts/portraet-platzhalter.mjs` ohne KI-Bildquelle; Dateien `zh_por_<id>_v0.png`, Übersicht `docs/portraets/pp1-platzhalter-uebersicht.png`. Nicht gestalterisch abgenommen.
- Tests: `auslieferung.test.ts` (jede Lehrkraft jeder Welt hat ein Porträt), `assets-serie.test.ts` (Bestand 432), E2E `welten34.spec.ts`.

## Unveröffentlicht – Q16-Prüfung je Generatorfamilie (22.12.2026, nur Tests)
- `tests/unit/q16-ggt.test.ts` prüft jede Generatorfamilie in einem eigenen Test statt alle in einem. Die Sammelprüfung überschritt mit 97 Familien in der CI das Zeitlimit von 5 s. Prüfumfang unverändert (200 Seeds × 3 Niveaus je Familie).

## Unveröffentlicht – Achsenburg und Wurzelburg spielbar (W3-2 bis W3-7, W4-2 bis W4-7, 21./22.12.2026, 0.9.0-prototype unverändert)
- Welt 3 Achsenburg (7296 × 5504) und Welt 4 Wurzelburg (8192 × 6144) sind in der Weltenauswahl spielbar: je neun Stadtbereiche, Verkehr, Fußgänger und Zug.
- Eigene Optik: Achsenburg mit Blech- und Schieferdächern in Blau und Grau, hellem Stein, Achsenkreuz und Koordinaten als Hausnummern; Wurzelburg mit bemoosten Dächern, Fachwerk, Laubfarben und Wurzeln im Pflaster.
- 16 Lehrkräfte in Achsenburg und 20 in Wurzelburg, acht davon neu (Gerade, Binom, Scheitel, Raute, Kathete, Wurzel, Kreisel, Strahl; noch ohne Porträt).
- 34 neue Generatorfamilien `M08-…` und `M09-…` und 108 Aufträge (Stufen 1 bis 3 je Lehrkraft). **Vorläufig** angeboten (W34-E1), nicht abgenommen und nicht fachlich freigegeben.
- 36 Spezialmissionen als kurze Geschichten über mindestens drei Schauplätze (`src/missions/spezialWelten34.ts`, `PRUEFVORLAGE_WELTEN34.md`).
- 82 betretbare Räume mit Personen und Aufträgen, 27 besondere Orte (14 davon hinter Zugangsrätseln), 22 weitere Entdeckungen, fahrende Standseilbahn in Achsenburg, unterirdische Wurzelgänge in Wurzelburg.
- Abenteuerbuch: Orte, Sterne und Spezialmissionen je Welt; Ortsnamen auch für Welten, die gerade nicht geladen sind.
- Noch nicht enthalten: Porträts der neuen Lehrkräfte, Meisterabzeichen für die Welten 2 bis 4, Zeichnen von Graphen und Konstruktionen.
- Technik: Baukasten `src/world/maps/stadtbau.ts`; `Grade` umfasst 5 bis 9; Zug an einer Bahn am Westrand.
- Tests: neu `welten34.test.ts`, `math-generators-welten34.test.ts`, `spezialmissionen-welten34.test.ts`, E2E `welten34.spec.ts`; Weltenauswahl angepasst (kein Platzhalter mehr, geprüft im Unit-Test).

## Unveröffentlicht – Termstadt begehbar mit Matheaufträgen (W2-2 bis W2-6, 21.12.2026, 0.9.0-prototype unverändert)
- Welt 2 ist in der Weltenauswahl spielbar. Neue Karte mit 6400 × 4800 Weltpixeln: Fluss mit zwei Straßenbrücken und der Steinbrücke, Altstadt mit Stadtmauer und x-Platz, Burgberg, Bahnhofsviertel, Neubausiedlung, Sportpark mit Badesee, Gewerbehafen; mit Verkehr, Fußgängern, Zug und Fußballspiel.
- Weltstart für mehrere Welten: Die Weltenauswahl folgt dem Kartenregister; beim Wechsel läuft immer nur eine Spielinstanz. Weltenkarten zeigen „Grundwissen 5–7“, „5–8“ und „5–9“.
- Zwölf Lehrkräfte stehen in Termstadt (acht bekannte, dazu Frau Zirkel, Herr Pfeil, Herr Zins, Frau Kehrwert) und lassen sich ansprechen. Begrüßungen und Hinweise sind Entwürfe, die vier neuen haben noch kein Porträt.
- Fortschritt je Welt: Sterne zählen getrennt, XP gemeinsam. Das Abenteuerbuch zeigt eine Person einmal, mit Reitern je Welt.
- Spielstandscode Version 5 (40 bis 48 Zeichen mit Termstadt) nur bei Fortschritt außerhalb Zahlenheims; ältere Codes bleiben gültig.
- Jede Lehrkraft bietet drei Stufen an (36 Aufträge, `src/missions/termstadtRecipes.ts`). Die Aufträge sind **vorläufig** angeboten (W2-E8), nicht abgenommen und nicht fachlich freigegeben.
- 22 neue Generatorfamilien `M07-…` für Jahrgangsstufe 7 (`src/math/generators/termstadt/`): Potenzen, Zehnerpotenzen, Vektoren, Determinanten, Winkel, Ortslinien, Terme, Gleichungen und Ungleichungen, Prozent, Zinsen, indirekte Proportionalität, Daten.
- Neue Eingaben im Aufgabenfenster: Hochzahl, Koordinaten (Vektor, Punkt) und Intervall mit wählbaren Klammern und ∞.
- Abbildungen: Hyperbelast und Verschiebungspfeile; Beschriftungen in Geometrieskizzen meiden jetzt auch Vielecksseiten (gilt für alle Skizzen).
- Noch nicht enthalten: besondere Orte, betretbare Gebäude, Spezialmissionen, Fähre.
- Tests: neu `tests/unit/math-generators-w2.test.ts`, `tests/unit/eingaben-w2.test.ts`, `tests/e2e/overlay/eingaben-w2.spec.ts`, `tests/unit/progress-welten.test.ts`, `tests/unit/world/termstadt.test.ts` und `tests/e2e/cross/termstadt.spec.ts`; `weltenauswahl.test.ts` und `map-registry.test.ts` angepasst.

## Unveröffentlicht – Einführung mit Mia (TU-A2, TU-E5 bis TU-E9, 21.12.2026, 0.9.0-prototype unverändert)
- Das Tutorial ist jetzt Teil der Spielwelt: Mia, ein Kind aus Zahlenheim, winkt am Brunnen, läuft zu Frau Bruchmann voraus, freut sich über die XP, schenkt das Abenteuerbuch und erklärt den Spielstandscode. Sprechblase über ihrem Kopf statt Kasten „Schritt n von 7“.
- Erster Auftrag ohne Auswahl (3 Aufgaben, Stufe 1), eine Eingabezeile im Aufgabenfenster bis zur ersten richtigen Antwort.
- Nach der Einführung steht Mia am Brunnen und gibt Tipps. „Einführung überspringen“ und Menüpunkt „Einführung ansehen“.
- Der XP-Balken füllt sich nach jedem Auftrag erst bei der Rückkehr in die Stadt.
- Behoben: Ausgeblendete Stufenwahl im Dialog blieb wegen fehlender CSS-Regel sichtbar, sobald sie Einträge hatte.
- Tests: `tests/unit/tutorial.test.ts` und E2E `spielsystem-tutorial.spec.ts` neu gefasst, `spielsystem-neubeginn.spec.ts` angepasst.

## Unveröffentlicht – Anforderungsniveau Zahlenheim (AN-1, 21.12.2026, 0.9.0-prototype unverändert)
- Alle 41 Generatorfamilien gegen LehrplanPLUS Realschule 5/6 und die Zielgruppe Jahrgangsstufe 7 geprüft. Themen passen; zu leichte, triviale oder unnötig sperrige Aufgaben angepasst (AN-E1 bis AN-E6), abgenommen AN-F1.
- Ganze Zahlen verlangen negative Zahlen, neue Sachaufgaben Quiz, Konto, Tauchboot und Kühlraum; Brüche mit Hauptnenner höchstens 60; Größen in Kommaschreibweise und mit Einheiten derselben Größenart; Flächen aus Kästchen mit 2 bis 5 cm Kantenlänge; Diagrammvergleich mit drei Werten; Radien und Preise mit Komma.
- Behoben: M05-GRO-05 Niveau 1 fragte manchmal nach derselben Anzahl wie gegeben (Befund aus NS-1).
- Ortstexte angepasst (Blumenstand, Post, Pfarrfest, Supermarkt, Laden, Obststand, Kästchenaufgaben); Klassen 7a bis 7c statt 5a bis 6b.
- Tests: neu `tests/unit/anforderungsniveau.test.ts`. Vergleichs-Fingerprints der geänderten Familien neu berechnet; ein Vergleich aller Familien mit 200 Seeds je Niveau zeigt Abweichungen nur bei den genannten Familien.

## Unveröffentlicht – Erfolgsanimation nach Missionen (EA-1, 21.12.2026, 0.9.0-prototype unverändert)
- Nach jedem abgeschlossenen Auftrag und jeder Spezialmission erscheint nach der Rückkehr in die Welt groß „MISSION GESCHAFFT!“ mit Missionstitel und hochzählenden XP (etwa 4 s, ohne Pause, ohne Bedienung). Kein Ton.
- Einblendungen (Stern, Rang, Freischaltung) warten, bis die Animation vorbei ist. Die Einblendung „Spezialmission geschafft: … · +100 XP“ entfällt; der Hinweis „Spielstand im Menü sichern“ steht jetzt beim Abschlusssatz der Spezialmission.
- Bei reduzierter Bewegung (Systemeinstellung) ohne Aufschlag und ohne Hochzählen.
- Tests: neu `tests/unit/mission-erfolg.test.ts`, E2E `spielsystem-erfolg.spec.ts`; `spielsystem-spezial.spec.ts` ergänzt.

## Unveröffentlicht – Figurenauswahl (FA-E1 bis FA-E6, 21.12.2026, 0.9.0-prototype unverändert)
- Neu „Wer bist du?“ beim Neubeginn von Welt 1 (vor dem Tutorial) und „Figur ändern“ im Menü: männlich/weiblich, 8 Frisuren (neu „Stacheln“), 4 Hauttöne, 6 Haarfarben, je 8 Farben für Oberteil, Hose und Schuhe, „Zufall“. Große Vorschau, die sich dreht und läuft; Touchziele ≥ 44 px.
- Die Spielfigur hat jetzt Schuhe; weibliche Körperform mit schmaleren Schultern und Wimpern. Fahrrad mit Fahrer im gewählten Aussehen.
- Spielstandscode Version 4 (28 Zeichen) nur bei eigener Figur; alte Codes bleiben gültig und laden die Standardfigur. Löst N24 (feste Spielfigur) für das Aussehen ab.
- Tests: neu `tests/unit/figurenauswahl.test.ts`, E2E `spielsystem-figur.spec.ts`; Testschnittstelle `spielerTexturen()`.

## Unveröffentlicht – Welten 3 und 4: Fachkataloge und Weltkonzepte (W3-0, W3-1, W4-0, W4-1, 21.12.2026, 0.9.0-prototype unverändert)
- Neu `CURRICULUM_ACHSENBURG.md` (28 Kompetenzen GW8-01 bis GW8-28) und `CURRICULUM_WURZELBURG.md` (34 Kompetenzen GW9-01 bis GW9-34): gemeinsame Schnittmenge der Wahlpflichtfächergruppen nach der kumulativen Regel WK-E1, mit Quelle und Seite, Zuordnung zu 16 bzw. 20 Lehrkräften, ausgeschlossene Inhalte, Kandidaten für Ergänzungen (Aufnahme offen). Nicht fachlich freigegeben.
- Neu `WORLD_ACHSENBURG.md` (Koordinatenstadt am Burgberg, Standseilbahn) und `WORLD_WURZELBURG.md` (Waldstadt mit Wurzelgängen) mit Stadtplan-Skizzen in `docs/achsenburg/` und `docs/wurzelburg/`.
- DECISIONS „Welten 3 und 4 Achsenburg und Wurzelburg“ (W34-A1, WK-E1 bis WK-E3, AB-E1 bis AB-E4, WB-E1 bis WB-E4, W34-S1). Quellen in `CURRICULUM_SOURCES.md`, offene Punkte in `TASKS.md`, Verweise in `GDD.md` und `CURRICULUM.md`.
- Weltkonzepte und Zuordnungen vom Game Director nach Empfehlung abgenommen, Ergänzungen außer EZ9-02 aufgenommen (W34-F1); Mathematik weiterhin fachlich zu prüfen.
- Kein Code geändert; Achsenburg und Wurzelburg sind nicht spielbar.

## Unveröffentlicht – Welt 2 Termstadt: Fachkatalog und Weltkonzept (W2-0, W2-1, 21.12.2026, 0.9.0-prototype unverändert)
- Neu `CURRICULUM_TERMSTADT.md`: Grundwissen der Jahrgangsstufe 7 als gemeinsame Schnittmenge der Wahlpflichtfächergruppen I und II/III (40 Kompetenzen GW7-01 bis GW7-40 mit Quelle und Seite), Zuordnung zu zwölf Lehrkräften, Inhalte nur der Gruppe I, sechs Kandidaten für Ergänzungen (Aufnahme offen). Nicht fachlich freigegeben.
- Neu `WORLD_TERMSTADT.md` und `docs/termstadt/stadtplan-skizze.png`: Flussstadt mit sechs Stadtbereichen, Lehrkraftstandorte, Größenrichtwert 6400 × 4800, besondere Orte als Beispiele, Wiederverwendung aus Zahlenheim, Paketfolge W2-0 bis W2-9.
- DECISIONS „Welt 2 Termstadt“ (W2-A1, W-E1 bis W-E10, W2-Q1, W2-S1); K-I durch W-E8 entschieden. Quellen in `CURRICULUM_SOURCES.md`, offene Punkte in `TASKS.md`, Verweise in `GDD.md` und `CURRICULUM.md`.
- Abnahme als Planungsgrundlage (W2-F1): alle sechs Ergänzungen EZ7 aufgenommen, Zielumfang neu in Jgst. 7: 46; nicht fachlich freigegeben.
- Kein Code geändert; Termstadt ist nicht spielbar.

## Unveröffentlicht – Tastenbelegung am Rechner (TB-E1 bis TB-E6, 21.12.2026, 0.9.0-prototype unverändert)
- Moderne Belegung: zu Fuß `E` für Sprechen, Einsteigen und Öffnen; im Fahrzeug `W`/↑ Gas, `S`/↓ Bremsen und gehalten rückwärts, Leertaste Bremsen ohne Rückwärtsgang, `E` Aussteigen. `L` und `P` sind nicht mehr belegt.
- `M` öffnet das Abenteuerbuch direkt auf der Karte; im Zwischendialog einer Spezialmission geht es auch mit `E` weiter.
- In Eingabefeldern und mit Strg/Cmd/Alt lösen Buchstaben keine Spielaktion aus; die Leertaste löst keinen zuletzt angeklickten HUD-Knopf aus und bleibt im Menü den Schaltflächen.
- Anzeigen angepasst: Tastenbuchstaben auf den Aktionsknöpfen (E/W/S), Steuerungszeile im Menü, Tutorialtexte, Fahrzeug-Ersthinweis, Tooltips. Touch unverändert.
- Tests: Unit-Tests der Tastenzuordnung neu, E2E von `L`/`P` auf `E`/`W`/`S` umgestellt, neu `spielsystem-tastenbelegung.spec.ts`.

## Unveröffentlicht – Neu beginnen im Menü (NB-1, 21.12.2026, 0.9.0-prototype unverändert)
- Im Menü steht ganz unten „Neu beginnen“. Die Sicherheitsabfrage zeigt den aktuellen Spielstandscode zum Notieren, warnt bei ungesichertem Fortschritt und hat den Fokus auf „Abbrechen“.
- „Ja, alles löschen“ setzt den gesamten Fortschritt zurück und löscht Tab-Sicherung und Tutorial-Merker. Danach lädt die Seite neu, es folgt die Weltenauswahl, und Welt 1 beginnt mit dem Tutorial (DECISIONS NB-E1 bis NB-E4).
- Tests: `tests/unit/neu-beginnen.test.ts`, `tests/e2e/cross/spielsystem-neubeginn.spec.ts`.

## Unveröffentlicht – Szenen für neue Gebäude und Spezialmissionen (NS-2, 21.12.2026, 0.9.0-prototype unverändert)
- Die 35 Aufträge der neuen Gebäude stellen ihre Aufgaben in der Sprache ihres Ortes: Wassertiefen im Weiher, Pfandkasse im Getränkemarkt, Beetreihen in der Gärtnerei, Fahrgäste im Bus, Briefe und Pakete in der Post, Löscheimer bei der Feuerwehr.
- Die Aufgaben der Spezialmissionen passen jetzt zum Schauplatz im Dialog (18 Schritte, z. B. Kreidekartons im Materialraum, Pizza beim Stadtfest, Zahlenschloss im Labor); Dialoge unverändert.
- Neue Bausteine: Rahmensatz, passende Diagramm-Kontexte, Wortersatz, Anzahl der Möglichkeiten mit eigenem Baumdiagramm; Einkleidung kann die Abbildung ersetzen.
- Fünf GZ-Zuordnungen getauscht (DECISIONS NS-E4). Texte nicht fachlich freigegeben; Prüfvorlage im Projektordner `ns2/`.
- Tests: `missions-szenen.test.ts` deckt alle Orts-Aufträge und Spezialschritte ab (192 Tests).

## Unveröffentlicht – NPC-Aufgaben passend zur Umgebung (NS-1, 21.12.2026, 0.9.0-prototype unverändert)
- Gebäude-NPCs und Marktverkäufer stellen ihre Aufgaben jetzt in der Sprache ihres Ortes: Brötchen und Mehl in der Bäckerei, Liter und Scheibenreiniger an der Tankstelle, Wassertemperatur und Becken in Metern am Freibad, Stoffbahnen in Dezimetern am Stoffstand. 23 Szenen in `src/missions/szenen/`, angebunden über `RecipeEntry.szene` (DECISIONS NS-E1).
- Plausible Werte je Ort (Größenbereiche, Seitengrenzen, Preis je Stück); unpassende Ziehungen werden neu gezogen. Zahlen, Antworten und Auswertung unverändert; Generatoren und Lehrkraft-Aufträge unverändert.
- Fünf Zuordnungen getauscht, wo eine Familie nicht zum Ort passt (M06-PROP-01 bei Supermarkt, Tankstelle, Kiosk, Gewürzstand; M06-GEO-06 am Freibad), DECISIONS NS-E2.
- Prüfvorlage aller 40 Orts-Aufträge im Projektordner `ns/`; Texte nicht fachlich freigegeben (NS-E3).
- Tests: neu `tests/unit/missions-szenen.test.ts` (94 Tests: Abdeckung, Mathematik unverändert, Fingerprint, fremde Kontextwörter, Einheiten, Plausibilität, Determinismus); Modulgrenzen-Test in `missions.test.ts` prüft auch Unterordner.

## Unveröffentlicht – Spezialmissionen als Geschichten (SG-E1 bis SG-E6, 20.12.2026, 0.9.0-prototype unverändert)
- Alle acht Spezialmissionen neu erzählt: Ausgangsproblem, Spur über mindestens drei Schauplätze mit Hinweisen und Wendung, Mathematik als Schlüssel, Auflösung im Finale. Titel und Eigenarten bleiben. Neue Schauplätze u. a. Sekretariat, Freibad mit Kiosk, Laden, Weiher, Alte Werkstatt und Eiskeller.
- Schrittmotor: mehrzeilige Szenen (`Szene`), Finale nach dem letzten Schritt (`finale`, erst danach Abschluss und 100 XP), `imFinale` ohne Zielmarken. HUD: Kopfzeile „Spezialmission geschafft: …“ im Finale. Abenteuerbuch: Rückblick nach dem Abschluss.
- Aufgaben weiter aus den freigegebenen Stufe-1-Familien, je Schritt passend zur Szene; 4 oder 5 Aufgaben je Mission.
- Texte als Entwurf in `PRUEFVORLAGE_SPEZIALMISSIONEN.md` (mit Kontrolle der Zahlen in den Dialogen).
- Tests: `spezialmissionen.test.ts` (Finale, Rückblick, Titel, Schauplätze, Durchlauf mit Finale), E2E `spielsystem-spezial.spec.ts` (zweizeilige Szene, Finale vor dem Abschluss), `spielsystem-navi.spec.ts` angepasst.

## Unveröffentlicht – Gebäude mit Zweck (GZ-E1 bis GZ-E4, 20.12.2026, 0.9.0-prototype unverändert)
- 16 Gebäude, die vorher keinen Zweck hatten, tragen ihre Nutzung als Beschriftung und sind betretbar: Pfarrhaus, Post, Druckerei, Getränkemarkt, Schreinerei, Fahrradladen, Gärtnerei, Feuerwehr, Kletterhalle, Spielzeugfabrik, Busdepot, Solarfirma, Radiosender, Stall, Anglerhütte, Försterhütte. Je eigener Raum, Haupt-NPC und Kollegin bzw. Kollege mit Auftrag, Besuch zum Plaudern.
- Alte Werkstatt, Labor und Eiskeller: nach der Entdeckung je eine zusätzliche Person mit Auftrag.
- 35 neue Aufträge aus vorhandenen Generatorfamilien (Niveau 1, kein Stern), angeboten, Texte nicht abgenommen (`vorlaeufig`).
- Neue Einrichtung: Feuerwehrauto, Bus, Fahrrad, Pflanzentisch, Mischpult, Druckmaschine, Solarmodul, Getränkekisten, Postfächer, Angelständer, Förderband, Kletterwand, „On Air“-Leuchte.
- Tests: `interiors.test.ts` (36 Räume, 37 Türen, Aufträge in den Spezialräumen, Türsperre vor dem letzten Durchgang lösen), E2E `zahlenheim-gebaeude.spec.ts`.

## Unveröffentlicht – Fahrzeuge im Stil des Spiels (FZ-1, 20.12.2026, 0.9.0-prototype unverändert)
- Im glatten Stil sind alle Fahrzeuge neu gezeichnet: runde Formen, Verläufe, dünne Kontur und weicher Schatten wie Gebäude und Figuren, statt Pixel-Sprites mit schwarzer Treppenkontur. Kleinwagen in sechs Lacken, Lieferwagen, Bus, Traktor (auch auf dem Feld), Fahrrad mit und ohne Fahrerin bzw. Fahrer.
- Fahrzeuge drehen sich stufenlos statt in 32 Stufen; der Schatten fällt immer nach Südosten.
- Pixel-Stil (`?stil=pixel`), Atlas, Fahrphysik und Verkehr unverändert (DECISIONS FZ-E1, FZ-E2).
- Tests: neu `tests/unit/fahrzeuge-glatt.test.ts`; E2E `zahlenheim-stil.spec.ts` um den glatten Stil mit Verkehr ergänzt.

## Unveröffentlicht – Spielfigur läuft langsamer (LG-E1, 20.12.2026, 0.9.0-prototype unverändert)
- Gehtempo zu Fuß 80 statt 120 px/s (`PLAYER.speed`, `src/config.ts`), im HUD-Maßstab 14 statt 22 km/h. Gilt für Tastatur und Joystick gleichermaßen; die Figur bleibt schneller als die Fußgänger, Fahrzeuge lohnen sich deutlicher.
- West–Ost-Querung zu Fuß jetzt ≈ 65 s; Planungsrichtwert 55–75 s (`DECISIONS.md` LG-E1, ändert F5; `WORLD_ZAHLENHEIM.md`, `GDD.md`).
- Tests: Durchquerungstest in `tests/unit/world/zahlenheim.test.ts` auf 55–75 s und `PLAYER.speed` umgestellt.

## Unveröffentlicht – Touch-Timeouts in der CI behoben (Fehlerbehebung, 20.12.2026, 0.9.0-prototype unverändert)
- Ursache: Auf dem CI-Runner zeichnet Chromium WebGL in Software, und der Hauptthread wartet jedes Bild ab. Die Kamera malte zusätzlich zur Löschfarbe eine eigene Hintergrundfläche in derselben Farbe, die Diedorf-Testkarte Rand und Rasenstreifen übereinander. Ein Bild kostete bei 1366 × 1024 rund 36 ms (Zahlenheim) bzw. 84 ms (Diedorf), ein Tipp im Test 0,5 bis 0,9 s.
- Jetzt: kein Kamerahintergrund mehr (`GameScene.ts`), Rand als Streifen und Rasenstreifen deckend vorgemischt nebeneinander (`worldRenderer.ts`). Darstellung pixelgleich, ein Bild kostet rund 17 ms bzw. 40 ms.
- Tests: `test.slow()` in `hud-layout.spec.ts`, `zoom.spec.ts` und `zahlenheim-leben.spec.ts` (BE-2) entfernt. Hintergrund und Messweg in `TESTING.md` „Bildkosten auf dem CI-Runner“.

## Unveröffentlicht – Doku auf Ist-Stand, „x“ statt „1x“ in M06-ALG-02 (20.12.2026, 0.9.0-prototype unverändert)
- M06-ALG-02, Variante `summanden-umformen`: Ist der zweite Koeffizient 1, steht in Aufgabe und Lösungsweg „x“ statt „1x“ (z. B. `3x + 5 + x - 2`). Zahlen, Optionen und Auswertung unverändert. Kein neuer Freigabestatus.
- Tests: `math-generators-alg.test.ts` prüft, dass kein „1x“ mehr erscheint; Prüfsumme K07 in `prop-korrekturen.test.ts` neu gesetzt, nachgewiesen ist, dass sich nur die 13 betroffenen Aufgaben (a2 = 1) unterscheiden.
- Texte und Namen der Begebenheiten abgenommen (DECISIONS BE-F1), Vermerk in `PRUEFVORLAGE_BEGEBENHEITEN.md` und `LEBENDIGE_WELT.md` 12.3.
- `TASKS.md`: Spezialmissionen (SM-F1), „1x“, K-H (H-1, L-E4) und die Textabnahme der Begebenheiten gestrichen; iPad-Blick für die Pakete seit dem 17.12.2026 und Abnahme der Belohnungsspiele (BS-E1) ergänzt.
- `LEBENDIGE_WELT.md`: Kopf, Pakettabelle und Akzeptanzkriterien auf Ist-Stand (alle Pakete gemergt, iPad-Test QS-F1, L-E1 bis L-E9 entschieden, LW-4 in BE-3 aufgegangen); Modellempfehlung entfernt. `WORLD_ZAHLENHEIM.md` 10, 11, 16, `GDD.md` 16 und Kopf von `SPIELSYSTEM.md` entsprechend.

## Unveröffentlicht – Tutorial am Spielanfang (TU-E1 bis TU-E4, 20.12.2026, 0.9.0-prototype unverändert)
- Ein neues Spiel in Zahlenheim beginnt mit einem Mitmach-Tutorial in sieben Schritten: Laufen, Lehrkraft finden (Navi-Pfeil zu Frau Bruchmann), Auftrag annehmen, Aufgabe lösen, Belohnung, Abenteuerbuch, Spielstand sichern. Jeder Schritt wartet auf die eigene Handlung.
- Sprechblase im HUD-Stil mit „Ausblenden“ und „Tutorial überspringen“, Texte getrennt für iPad und Tastatur, Hervorhebung des gerade gebrauchten Bedienelements. Menüpunkt „Tutorial ansehen“.
- Kein Tutorial nach dem Laden eines Spielstandscodes. Merker nur im `sessionStorage` des Tabs (`DATENSCHUTZ.md`), Spielstandscode unverändert.
- Einmalige Ersthinweise beim ersten Fahrzeug und beim ersten Innenraum.
- Präzisiert N29/Z10, ändert N28 nur für den Tutorialschritt „Lehrkraft finden“ (DECISIONS TU-E1 bis TU-E4).
- Tests: neu `tests/unit/tutorial.test.ts`, E2E `spielsystem-tutorial.spec.ts` (Durchlauf, Überspringen, erneut ansehen, Weltenauswahl, geladener Spielstand).

## Unveröffentlicht – HUD modernisiert (HUD-1 bis HUD-5, 20.12.2026, 0.9.0-prototype unverändert)
- Statusblock oben links: „Zahlenheim · Ortsteil“, Rangabzeichen, Rangtitel, XP-Balken und „+n XP“; beim Wechsel des Ortsteils kurze große Einblendung.
- Minimap folgt der Spielfigur (Ausschnitt statt ganzer Karte), Ziele außerhalb als Randpfeil, Tippen öffnet die Karte im Buch.
- Menü und Buch als Symbolknöpfe neben der Minimap.
- Touch: schwebender Joystick im Stil der übrigen Bedienelemente, Daumentasten im Bogen mit Symbolen (ohne Tastenbuchstaben), Pedale und Tacho im Fahrzeug. Am Rechner bleiben die Tastenbuchstaben.
- Auftragsleiste kompakter mit Entfernung zum Ziel, einklappbar; Einblendungen auf schmalen Bildschirmen unter den Leisten.
- Tests: neu `tests/unit/hud-modern.test.ts`, E2E `spielsystem-hud.spec.ts`, `touch/hud-joystick.spec.ts`; Joystick-Test in `input.test.ts`; Minimap-Pixeltests auf den Ausschnitt umgestellt (`providers`, `spielsystem-karte`, `zahlenheim-lehrkraefte`), Tastenanordnung in `touch/tap.spec.ts`, Teilelemente je Taste in `touch/zoom.spec.ts`.

## Unveröffentlicht – Navi im Raum um die Einrichtung herum (Fehlerbehebung, 20.12.2026, 0.9.0-prototype unverändert)
- Befund: Im Zielraum zeigte der Navi-Pfeil in Luftlinie zur Person, auch wenn Einrichtung dazwischen stand (z. B. Schulbänke vor dem Hausmeister). Wer dem Pfeil folgte, blieb hängen. Der Browser-Test `spielsystem-navi.spec.ts` scheiterte deshalb je nach Zeitverhalten auf main, das Pages-Gate blieb rot.
- Jetzt: Bei freier Sicht weiter Luftlinie; sonst Route im Raster des Raums (Wände und Einrichtung, Spielfigurradius) und Pfeil zum fernsten frei erreichbaren Routenpunkt wie im Freien (`src/game/navi.ts`, Raumdaten aus `naviWelt.ts`).
- Tests: `navi.test.ts` prüft für alle 20 Räume von jedem freien Startpunkt aus, dass Tastatursteuerung entlang des Pfeils die Person erreicht (ohne die Behebung in allen Räumen rot).

## Unveröffentlicht – Gebäude in Schrägansicht, bayerische Fassaden (TG-E2, TG-E3, 19.12.2026, 0.9.0-prototype unverändert)
- Jedes Gebäude zeigt vorn (Süden) eine Fassade im Grundriss, darüber das Dach mit kräftiger Kontur und Traufe (`src/world/spec/fassaden.ts`, `buildingPaint.ts`).
- Fassaden je Gebäudeart: Wohn- und Bürgerhäuser mit Sprossenfenstern, Fensterläden und Geranien (Reihenhäuser mit Brandmauern und eigener Ladenfarbe), Läden mit Schaufenstern und Markise an der Fassade, Bäckerei mit Brezel-, Eisdiele mit Eistüten-Ausleger, Rathaus mit rot-weißen Läden und weiß-blauem Rautenwappen, Kirche mit Rundbogenfenstern und grüner Zwiebelhaube, Schule und Bibliothek mit großen Fensterreihen, Hallen mit Trapezblech, Lichtband und Rolltoren, Scheune und Stall als Holzstadel mit Tor, Bauernhaus und Vereinsheim mit Holzbalkon voller Geranien, Eiskeller aus Naturstein, Labor mit Glasband.
- Putzfarben der Wohnhäuser in hellen bayerischen Tönen (Weiß, Creme, Ocker, Apricot, Hellblau). Beschriftungen mittig auf dem Dach.
- Türen bleiben, wo sie sind (TG-E3). Kollision, Wege und Kamera unverändert.
- Tests: neu `fassaden.test.ts`.

## Unveröffentlicht – Auffällige Gebäudetüren im Handheld-Stil (TG-E1, 19.12.2026, 0.9.0-prototype unverändert)
- Außentüren: helles Fassadenfeld mit rot-weißem Vordach in der Gebäudekante, dunkler Rahmen, zweiflügeliges Türblatt mit Fenstern, helle Stufe und rote Fußmatte vor dem Gebäude (`src/scenes/tuerOptik.ts`, Zeichnung in `interiorView.ts`). Dieselbe Form für alle Türseiten, gedreht nach der Seite (IR-2).
- Fußmatte leuchtet weiß und ruhig auf, wenn die Spielfigur zu Fuß draußen in der Nähe ist (112 px); verschlossene besondere Räume leuchten nicht.
- Innenausgänge mit dunklem Türrahmen und gleicher Fußmatte.
- Eiskeller-Tür 10 px nach unten verschoben (Versatz −30 statt −40), damit das Fassadenfeld ganz auf der Wand liegt.
- Tests: neu `tuerOptik.test.ts` (Palette, Lage aller 21 Türen, Drehung, Leuchten).

## Unveröffentlicht – Navi für Spezialmissionen (ZW-E1, 19.12.2026, 0.9.0-prototype unverändert)
- Auftragsleiste oben links, solange eine Spezialmission läuft (Titel, Schritt, Auftrag); Tippen öffnet die Karte im Abenteuerbuch. Veraltete Schritt-Einblendungen werden ersetzt.
- Route zum Ziel als orange Linie auf Minimap und Entdeckerkarte; Zielmarke größer und obenauf.
- Navi-Pfeil um die Spielfigur zeigt entlang begehbarer Wege (um Zäune, Stände und Häuser), führt in Gebäude hinein und aus falschen Räumen hinaus; Marke über der Zieltür.
- Bei Gebäuden mit zwei Türen wird die mit Platz davor markiert (Rathaus: Osttür statt Westtür hinter dem Obststand).
- Tests: neu `tests/unit/navi.test.ts` (Wegnetz, Türwahl, alle acht Missionen nur mit dem Pfeil durchgespielt), E2E `spielsystem-navi.spec.ts`. Testschnittstelle: `spezial().navi`.

## Unveröffentlicht – Weltenauswahl im Stil des Spiels (WA-1, 19.12.2026, 0.9.0-prototype unverändert)
- Startbildschirm: Hintergrund und Kartenbilder aus dem Spiel im glatten Stil (Marktplatz, Schulhof, Freibad, Bauernhof) statt der Pixel-Weltschicht; aufgenommen mit `scripts/startbilder.mjs`, Quellen `art/start/`, Auslieferung als Byte-Kopie nach `art/atlas/` (Sollbestand 420 Dateien), Assetregister ergänzt.
- Welt 1 zeigt die Porträtreihe der acht Lehrkräfte (O-5). „Spielen“ als gelbe Taste wie „Weiterspielen“, „Spielstand laden“ und „Laden“ als Panel-Tasten wie „Zur Weltenauswahl“, Eingabefeld als eingelassene Fläche wie im Anbieterdialog.
- Testkennungen, Ablauf, Fokusfalle und Spielstandscode unverändert. Tests: `auslieferung.test.ts` und `assets-serie.test.ts` (Sollbestand), E2E Weltenauswahl um die Porträtreihe ergänzt.

## Unveröffentlicht – Bruch-Eingabe wie am Schultaschenrechner (BR-E1, 19.12.2026, 0.9.0-prototype unverändert)
- Bruchaufgaben: eine Eingabezeile statt zweier fester Felder. Ziffern ergeben eine ganze Zahl (Ergebnis 0 oder 1 ohne „über 1“); die Bruchtaste (Symbol mit zwei Kästchen, auf der Tastatur „/“) legt die Bruchvorlage an, bereits getippte Ziffern werden zum Zähler, der Cursor springt in den Nenner.
- Taste (−) bzw. „-“ schaltet das Vorzeichen um; es steht vor der Zahl bzw. vor dem Bruch, nie im Zähler oder Nenner. Gilt auch für Zahlaufgaben (Minus an beliebiger Stelle getippt schaltet das Vorzeichen am Anfang).
- Tastenfeld im Aufbau des Schultaschenrechners (BR-E2, Kernbereich): Steuerkreuz ▲◀▶▼, Bruchtaste und (−) jeweils links in den Funktionsreihen, Zahlenblock 5 × 4 (7 8 9 DEL AC / 4 5 6 × ÷ / 1 2 3 + − / 0 , ×10ˣ Ans =). Tasten ohne Funktion im Spiel (Rechenzeichen, ×10ˣ, Ans, √, x², °′″, x⁻¹; Komma bei Brüchen) sind sichtbar, aber ausgegraut; „=“ prüft die Antwort. DEL in einem leeren Nenner löst die Bruchvorlage auf. Hinweiszeile unter dem Antwortfeld.
- Antwortfeld im Stil des Rechner-Displays (BR-E3): graugrüne Anzeige, Bruch in natürlicher Schreibweise, leere Stellen der Bruchvorlage als gestrichelte Platzhalterkästchen, blinkender Cursor (ohne Blinken bei reduzierter Bewegung). Gilt auch für Zahlaufgaben.
- Validierung unverändert in der Wertung: `0/1`, `1/1`, `5/1` gelten weiter, ungekürzte Brüche (`6/6`, `0/5`) bleiben Formfehler; feste Zielnenner verlangen weiter einen Bruch. Neue Meldung „Zähler fehlt.“ bzw. „Nenner fehlt.“ bei unvollständiger Vorlage (ungültige Eingabe, kein Fehlversuch).
- Tests: `overlay-answer.test.ts` (Rechner-Eingabe, Screenshot-Fälle 0, 1, −1/17), E2E `overlay/input.spec.ts` (neu: Rechner-Eingabe, Screenshot-Fälle), neu: Tastenanordnung, ausgegraute Tasten, Steuerkreuz, „=“, Mindestgröße 44 px auch bei Bruchaufgaben; angepasste Eingabehilfen in Overlay-, Touch- und Lebenszyklus-Tests; `pinch-cdp.spec.ts` scrollt die Taste vor der Geste frei (höheres Tastenfeld bei 850 × 375).

## Unveröffentlicht – BE-4 Kleine Begebenheiten (BE-A5, 19.12.2026, 0.9.0-prototype unverändert)
- Sechs kleine Begebenheiten ohne Mathematik: Person mit gelbem „!“ ansprechen, Ziel in Welt, Minimap und Entdeckerkarte, hingehen, bei Suchaufträgen zurück (`src/leben/begebenheiten.ts`, `src/scenes/leben/begebenheitenView.ts`).
- Einmalig 20 XP je Begebenheit, Einblendung, Abschnitt „Begebenheiten“ im Abenteuerbuch; Spielstandscode Version 3 speichert erledigte Begebenheiten (Bits 84–89).
- Minimap und Entdeckerkarte zeigen Ziele aus mehreren Quellen (`zieleVereinen`).
- Tests: neu `tests/unit/begebenheiten.test.ts` (11), E2E `zahlenheim-leben.spec.ts` (+1). Enthält den Stand von PR #104 (Belohnungsspiele, Spielstandscode v3).

## Unveröffentlicht – BE-3 Reaktionen der Welt (BE-A4, 19.12.2026, 0.9.0-prototype unverändert)
- Vogelschwärme fliegen auf, wenn man ihnen nahe kommt, und landen später woanders (`src/leben/voegel.ts`).
- Springende Fische im Weiher, Glitzern auf dem Wasser, wehende Fahnen am Rathaus, schaukelnde Kinder, Schwimmende im Freibad (`src/scenes/leben/reaktionenView.ts`).
- Kleinanimationen LW-4 damit umgesetzt. Tests: `leben.test.ts` (+2), E2E (+1).

## Unveröffentlicht – BE-2 Zug an der Ostseite (BE-A3, 19.12.2026, 0.9.0-prototype unverändert)
- Regionalzug fährt alle 90 s über den Bahndamm, abwechselnd nach Süden und Norden (`src/leben/zug.ts`, `src/scenes/leben/zugView.ts`).
- Andreaskreuze mit blinkenden Warnlichtern am Bahnübergang Bahnhofstraße.
- Tests: `tests/unit/leben.test.ts` (+2), E2E `zahlenheim-leben.spec.ts` (+1); Testschnittstelle `leben().zug`.

## Unveröffentlicht – BE-1 Leben am Ortsrand (BE-A1, BE-A2, 19.12.2026, 0.9.0-prototype unverändert)
- Ein Traktor pflügt den Acker Ost Bahn für Bahn, wendet am Feldende, hinterlässt Furchen und hält vor der Spielfigur (`src/leben/traktor.ts`).
- Kühe am Aussichtshügel, Schafe auf der Streuobstwiese, Enten auf dem Weiher und ein Hund am Spielplatz (`src/leben/tiere.ts`); Kühe, Schafe und Hund sind ansprechbar.
- Darstellung programmgesteuert ohne neue Asset-Dateien (`src/scenes/leben/`). Im E2E-Build nur mit `?verkehr=an`.
- Tests: neu `tests/unit/leben.test.ts` (8), E2E `tests/e2e/cross/zahlenheim-leben.spec.ts` (3); Testschnittstelle `leben()`.

## Unveröffentlicht – Belohnungsspiele: Zeitfahren und Geschicklichkeitsparcours (BS-E1, 19.12.2026, 0.9.0-prototype unverändert)
- Drei Zeitfahrstrecken (Ortsrunde mit dem Auto, Parkrunde mit dem Fahrrad, Feldwegrunde mit dem Traktor) und ein Geschicklichkeitsparcours mit dem Traktor auf dem Acker Süd (Slalom, rückwärts einparken, Haltelinie).
- Freischaltung über XP (1 000 / 2 200 / 4 000 XP), Start an Streckenposten mit Zielflagge, Ringe und Hütchen in der Welt, Anzeige oben mittig, Abbruch durch Aussteigen oder im Menü. Keine XP, nur Medaillen.
- Spielstandscode Version 3 (24 Zeichen) nur mit Medaillen; reservierter Block „Begebenheiten“ für BE-4. Versionen 1 und 2 bleiben gültig.
- Abenteuerbuch: Abschnitt „Belohnungsspiele“; Minimap: Flaggen der Streckenposten.
- Tests: `belohnung.test.ts` (Testfahrer auf der echten Karte), `progress-code.test.ts` (+4), E2E `spielsystem-belohnung.spec.ts`.

## Unveröffentlicht – Abnahme der Spezialmissionen (SM-F1, 18.12.2026, 0.9.0-prototype unverändert)
- Prüfvorlage `PRUEFVORLAGE_SPEZIALMISSIONEN.md` vom Game Director abgenommen; Vermerk in DECISIONS (SM-F1), SPIELSYSTEM 7.7 und Prüfvorlage. Kein Spielcode.

## Unveröffentlicht – CI: Zeitreserve für zwei iPad-Touch-Tests (18.12.2026, 0.9.0-prototype unverändert)
- `touch/hud-layout.spec.ts` (nur 1366 × 1024) und `touch/zoom.spec.ts` „schnelles wiederholtes Betätigen“ laufen mit `test.slow()` (90 statt 30 s). Beide lagen auf dem Software-WebGL-Runner bei 19–21 s und rissen die 30 s seit 17.12. in jedem zweiten `main`-Lauf; dadurch blockierte das Deployment-Gate die Veröffentlichung. Prüfinhalt unverändert, kein Spielcode.

## Unveröffentlicht – IR-1/IR-2 erkennbare Innenräume und Türrichtung, LK-1/LK-2 Markierung der Lehrkräfte (IR-E1, IR-E2, LK-E1, 17.12.2026, 0.9.0-prototype unverändert)
- Jeder der 17 Innenräume mit eigener Einrichtung, eigenem Boden, eigener Wandfarbe, Wandschmuck und Namensschild (`src/interiors/rooms.ts`, neue Zeichnung in `src/scenes/interiorView.ts`).
- Innentür auf derselben Seite wie die Außentür; Raumaufteilung gespiegelt bzw. gedreht (Räume mit Tür im Osten oder Westen hochkant). Wer nach unten durch eine Tür geht, läuft im Raum weiter nach unten.
- Pfeil über jeder Lehrkraft: unentdeckt blinkend und wippend, gefunden ruhig (`src/scenes/lehrkraftPfeil.ts`). Gefundene Lehrkräfte auf Minimap und Entdeckerkarte als größere Raute mit Anfangsbuchstaben, auf der Entdeckerkarte mit Namen.
- Tests: `interiors.test.ts` erweitert (Designs, Türseite, Erreichbarkeit aller Personen, gehaltene Richtung), neu `lehrkraft-markierung.test.ts`; E2E Eisdiele (Tür im Norden). Testschnittstelle: `gebaeude().interiors[].exitSide`, `snapshot().arrows`.

## Unveröffentlicht – Ausbau der Spezialmissionen (SM-E1 bis SM-E4, 17.12.2026, 0.9.0-prototype unverändert)
- Alle acht Spezialmissionen führen in Gebäude: Ziele bei Personen im Raum (`{ npc }`), Marke vor der Tür, Zielpfeil im Raum; Schrittmotor läuft auch im Innenraum.
- Alte Werkstatt, Eiskeller und Labor sind betretbar, sobald ihr Ort entdeckt ist (20 Innenräume, 21 Türen); „Das Geheimlabor“ endet im Labor.
- Zwischendialoge (`gespraech`, `abholGespraech`) als eigenes Fenster mit „Weiter“; Abzeichen über Lehrkräften mit startbarer Spezialmission.
- Texte und Abläufe als Entwurf: `PRUEFVORLAGE_SPEZIALMISSIONEN.md`. Mathematik unverändert.
- Tests: `spezial.test.ts` (+2), `spezialmissionen.test.ts` (+2, angepasst), `interiors.test.ts` (+2, angepasst), E2E `spielsystem-spezial.spec.ts` (+1), `zahlenheim-gebaeude.spec.ts` (Türzahl).

## Unveröffentlicht – Lehrkräfte verteilt und Freiflächen gefüllt (VL-E1, VL-E2, 17.12.2026, 0.9.0-prototype unverändert)
- Frau Maß steht auf dem Bauernhof statt am Baumarkt neben Herrn Komma; jedes Viertel hat jetzt mindestens eine Lehrkraft. Ihre Spezialmission beginnt am Hof.
- Neue Ausstattung auf bisher leeren Flächen: Streuobstwiese, Spielplatz am Vereinsheim, Baumreihe im Gewerbegebiet, Wertstoffhof am Bahndamm, Pfarrgarten, Feldrandhecken (46 Objekte mehr, 479 Collider im Kanal „beide“).
- Tests: Collider-Zahlen 452 → 497, Container 4 → 9, Z08-Verteilung, H-1-Messreihe 230 → 215 Anfahrten (Hof enger).

## Unveröffentlicht – Tor beim Fußballspiel (FB-E1, 17.12.2026, 0.9.0-prototype unverändert)
- Schießt die Spielfigur beim Fußballspiel ein Tor (sie hat den Ball zuletzt berührt), gibt es beim ersten Mal einmalig 30 XP und die Auszeichnung „Volltreffer“, danach bei jedem Tor die Einblendung „Tor!“ ohne XP.
- `FootballSim.spielfigurTore`, `scoreGoal` im Fortschrittsmodell, Ereignis `tor`; Abenteuerbuch zeigt „Volltreffer“ unter den Auszeichnungen.
- Spielstandscode Version 2 (weiterhin 20 Zeichen) mit Auszeichnungsbit; Codes der Version 1 bleiben gültig.
- Tests: Unit-Tests für Tor-Zuordnung, Belohnung und Code (auch Version 1); E2E `spielsystem-tor.spec.ts`; Testschnittstelle `__gma.setzeBall()`.

## Unveröffentlicht – Dokumentation auf Ist-Stand (DOK-E0, DOK-E1, 17.12.2026, 0.9.0-prototype unverändert)
- Entfernt: `ROADMAP.md`, `DESIGN_SYSTEM.md`, Phasen- und Pakethistorie aus `TASKS.md`, `TESTING.md`, `AGENTS.md`, `CURRICULUM.md`, Bestandsaufnahme des alten Prototyps aus `WORLD_ZAHLENHEIM.md`.
- Neu gefasst: `README.md` (was im Spiel steckt), `TASKS.md` (offene Punkte), `AGENTS.md` (Arbeitsweise), `ARCHITECTURE.md` (Module), `TESTING.md` (Strategie, CI, iPad-Prüfliste), `GDD.md` (Kopf, Auftraggeber, Abschnitt 16).
- Teildokumente: Hinweise „Roadmap pausiert (D25)“ entfernt.
- Spiel: Menü ohne „Technischer Prototyp“; Zahlenheim heißt im Kartenregister „Zahlenheim“ und ist nicht mehr als provisorische Karte markiert (`placeholder: false`).

## Unveröffentlicht – F-1 Neue Fahrzeuge (F-E1, 16.12.2026, 0.9.0-prototype unverändert)
- Verkehr: 2 Busse, 3 Lieferwagen und 1 Traktor unter den 20 Verkehrsfahrzeugen; Simulation mit Länge und Breite je Fahrzeug, Höchstgeschwindigkeit je Art.
- Fahrbar: Fahrrad an der Schule, Traktor am Bauernhof, je mit eigenen Fahrwerten (`VEHICLE_PARAMS`). Kartendaten: `VehicleSpec.kind`, 16 statt 14 Fahrzeugspawns.
- Grafik: 160 neue Fahrzeugbilder (5 Sätze × 32 Richtungen) über die Serienpipeline, Sprite-Atlas 512 × 2048; Sollbestand 415 Dateien. Testschnittstelle `__gma.verkehr()` liefert die Fahrzeugart.
- Tests: neue `tests/unit/fahrzeuge.test.ts` (5); Fahrzeugzahl in den Abnahmetests 14 → 16; Asset-Zahlen angepasst.

## Unveröffentlicht – W-1 Weltdichte „deutlich ruhiger“ (W-E1, 16.12.2026, 0.9.0-prototype unverändert)
- 35 statt 54 Fußgänger (23 Gehweg, 6 Platz, 6 Markt statt 20); löst L-E9 ab.
- Gehwegfußgänger nach festen Anteilen je Viertel und mit Ortsbindung um ihren Startpunkt (`HOME_RADIUS` 560 px); Platzfußgänger reihum je Platz, Markt nur mit Marktbesuchern.
- Tests: zwei neue Unit-Tests in `pedestrians.test.ts`; E2E-Fußgängerzahl 54 → 35.

## Unveröffentlicht – T-1 Türen öffnen beim Draufgehen (T-E1, 16.12.2026, 0.9.0-prototype unverändert)
- Gebäude in Zahlenheim werden durch Hineinlaufen in die Außentür betreten und durch Hineinlaufen in die Türöffnung des Raums verlassen, ohne Aktionstaste (`GameCore.autoDoor`). „Betreten“ und „Verlassen“ entfallen als Aktionen.
- Sperre nach jedem Durchgang, bis die Steuerung losgelassen oder deutlich anders gelenkt wird. Testschnittstelle `__gma.gebaeude()` liefert je Tür die Laufrichtung hinein.
- Tests: `tests/unit/interiors.test.ts` (17, angepasst und erweitert), `zahlenheim-gebaeude.spec.ts` läuft per Pfeiltaste hinein und hinaus.

## Unveröffentlicht – Abnahme und Freischaltung der Stufen 2 und 3 (M-F6, 17.12.2026, 0.9.0-prototype unverändert)
- Game Director: Prüfvorlagen der Stufen 2 und 3 (alle acht Lehrkräfte, M06-FRAC-03) und Einstufung der vernetzenden Aufgaben abgenommen („alles abgenommen“).
- Alle 16 Rezepte `<lehrkraft>-s2/-s3` auf `offered: true`. Der bisherige Annahmedialog zeigt weiterhin das erste Angebot (Stufe 1); Stufe 2 und 3 werden erreichbar, sobald die Stufenwahl des Spielsystems gemergt ist.
- Tests: Angebotslisten je Lehrkraft `[s1, s2, s3]`; Zeitlimit des Q15-Tests wegen 41 Familien auf 30 s.

## Unveröffentlicht – MS-6 Stufen 2 und 3 für Frau Zufall und Herrn Winkel (M-E11, M-E15, 17.12.2026, 0.9.0-prototype unverändert)
- Rezepte `frau-zufall-s2/-s3` und `herr-winkel-s2/-s3` (`src/missions/stufenRecipes.ts`) mit den Familien aus ZW-1 bis ZW-3, `offered: false` bis zur Abnahme.
- Einstufung der Niveau-3-Varianten als vernetzend (Vorschlag, M-E15) in `VERNETZUNG` und `MISSIONEN_ZAHLENHEIM.md` 6.3.

## Unveröffentlicht – MS-5 Frau Bruchmann Stufen 2 und 3 mit neuer Familie M06-FRAC-03 (M-E14, 16.12.2026, 0.9.0-prototype unverändert)
- Neue Generatorfamilie M06-FRAC-03 Multiplikation und Division von Brüchen (`src/math/generators/frac03.ts`), positive gekürzte Operanden, Ergebnis vollständig gekürzt (≤ 200): Niveau 1 `bruch-mal-zahl`, `bruch-mal-bruch`; Niveau 2 `division-bruch`, `division-zahl`, `vorkuerzen`, `anteil-vom-anteil`; Niveau 3 `punkt-vor-strich`, `klammer-produkt`, `klammer-quotient` (alle vernetzend). Gemischte Zahlen bleiben offen (AF18). Nicht fachlich abgenommen.
- Registry mit 26 Familien (FRAC-03 am Ende); Diedorf-Terminal-Fixture und Prüfsumme K07 bleiben bei den bisherigen Familien.
- Rezepte `frau-bruchmann-s2/-s3` mit M06-FRAC-01, -02, -03 (`offered: false`).
- CURRICULUM: GW6-06/GW6-07 nur Generatorspalte ergänzt, Status unverändert.
- Tests: `tests/unit/math-generators-frac03.test.ts` (unabhängige BigInt-Referenz, Gleichheitsketten der Musterlösung, Grenzen, Varianten, Determinismus).

## Unveröffentlicht – MS-4 Rezepte der Stufen 2 und 3 für fünf Lehrkräfte (M-E11, M-E15, 16.12.2026, 0.9.0-prototype unverändert)
- Neue Rezepte `herr-ziffer-s2/-s3`, `frau-mass-s2/-s3`, `frau-kubik-s2/-s3`, `herr-komma-s2/-s3`, `herr-unbekannt-s2/-s3` (`src/missions/stufenRecipes.ts`), alle `offered: false` bis zur Abnahme der Prüfvorlagen durch den Game Director.
- Stufe 2: Pool der Familien auf Niveau 2. Stufe 3: vernetzende Varianten nach Abschnitt 6.3 als eigene Einträge (`vernetzend: true`), übrige Niveau-3-Varianten als Ergänzung; die Einstufung „vernetzend“ ist ein Vorschlag (M-E15).
- Stufenwahl und Freischaltung im Annahmedialog liefert der Spielsystem-Thread; dieses Paket ändert den Dialog nicht.
- Tests: `tests/unit/missions-stufen-rezepte.test.ts`; `tests/unit/missions.test.ts` auf angebotene Stufe-1-Rezepte eingegrenzt.

## Unveröffentlicht – MS-3 Qualitätsbefunde der Generatorniveaus 2 und 3 (M-E13, 16.12.2026, 0.9.0-prototype unverändert)
- Q01: keine Doppelklammern mehr (M05-INT-03 `klammern-produkt`, M06-ALG-01 `T((−4))`).
- Q02: Spaltenbezeichnung in M05-GRO-03 `tabelle` großgeschrieben.
- Q03: Tausendergliederung ab fünf Stellen in der Anzeige (`src/math/generators/tausender.ts`; Aufgabenoverlay, Prüfvorlage, Abbildungsmaße); Aufgabendaten, Fingerprints und Eingabe unverändert.
- Q04: Streckenlängen in Betragsstrichen (M05-GEO-01, M05-GEO-03, M06-GEO-04; Abbildungsmaße mit zwei Großbuchstaben).
- Q05: Rautenseite a statt s (M06-GEO-04, auch Abbildung). Q06: eine Bezeichnung je Gegenstand (M06-GEO-06).
- Q07: Grundmenge bei allen Termwertaufgaben der Niveaus 2/3 von M06-ALG-01; Q09: Zahlvariable ohne Einheit; Tippfehler „Ufangsterm“.
- Q10: „Rechne rückwärts …“; Q12: „war 1 Gewinn“, Frage unabhängig von der Lösung, Leihhelm statt Kaution.
- Q13/Q14: M06-PROP-03 Niveau 2 mit Wertebereichen je Kontext (Klasse, Verein/Betrieb, Geld 200–1200 €); Trikots statt Gemeinde-Sportplatz, Anzahlung statt Lieferanteil, Ferienlager statt Vereinsbeitrag.
- Q17: Hinweise und Musterlösung zu `loesen-dezimal` nach Aufgabenzweig, Kommaverschiebung beim Dezimaldivisor (1,2 : 1,5 = 12 : 15 = 0,8), Vorzeichenregel; negative Divisoren in der Umformungszeile geklammert.
- Q18: fünf Teelöffel statt Schnapsglas.
- Tests: neue `tests/unit/q-befunde-stufen23.test.ts` (16); Referenzen und Fingerprint-Stichproben nachgezogen; Abnahmeberichte `docs/abnahme/` neu erzeugt.

## Unveröffentlicht – MS-1 Variantenfilter, Vernetzungsquote, Malpunkt Stufen 2/3 (M-E11, M-E15, 16.12.2026, 0.9.0-prototype unverändert)
- `RecipeEntry` um `variants?` (Variantenfilter E-01a, AF02) und `vernetzend?` (E-01b, AF03) erweitert; neue Hilfsfunktionen `entryMatches`, `minVernetzend` (`src/missions/pool.ts`).
- `generateMissionTasks`: Neuerzeugung bis zur gefilterten Variante (bis 200 Versuche je Aufgabe, nur bei Filter); auf Rezepten mit vernetzenden Einträgen genau ⌈n/2⌉ vernetzende Aufgaben, übrige ausgeglichen, Reihenfolge seedbasiert gemischt. Rezepte ohne Vernetzung bleiben seedgleich (alle Rezepte, 3/5/10, je 200 Seeds verglichen mit `main`).
- `checkTaskSequence` prüft Variantenfilter und Quote.
- Q08 Stufen 2/3 (E-03d, AF04): `malpunktStufe23` lässt den Malpunkt zwischen Koeffizient und Variable sowie vor Klammern mit Variable weg; Zahl · Zahl bleibt; dadurch leer gewordene Teilgleichungen („3x = 3x“) entfallen.
- Prüfvorlage: Variantenfilter, Kennzeichnung „vernetzend“, Hinweis auf die Quote im Kopf.
- Tests: neue `tests/unit/missions-stufen.test.ts` (9), `review-sheet.test.ts` (+1).

## Unveröffentlicht – MS-0 Spezifikation Stufen 2 und 3 (M-E11 bis M-E15, 16.12.2026, 0.9.0-prototype unverändert)
- Nur Dokumentation: `MISSIONEN_ZAHLENHEIM.md` Abschnitt 6 (Pools je Lehrkraft und Stufe, vernetzende Varianten, Variantenfilter, Pakete MS-1 bis MS-6), Entscheidungen M-E11 bis M-E15 in `DECISIONS.md`.

## Unveröffentlicht – S-F1 Abnahme Spielsystem (17.12.2026, 0.9.0-prototype unverändert)
- Prüfvorlage `PRUEFVORLAGE_SPIELSYSTEM.md` vom Game Director abgenommen: alle acht Spezialmissionen werden angeboten (`offered: true`), Zugangsrätsel und Buchtexte unverändert.
- Bestätigt: Zugangsrätsel und Spezialmissionen geben nur ihre feste Belohnung (50 bzw. 100 XP), keine Aufgaben-XP.
- Doku: DECISIONS S-F1, `SPIELSYSTEM.md` 7.5, 7.6, 8, 10.

## Unveröffentlicht – SP-7 Paket B: Spezialmissionen Winkel und Zufall (S-E6, 17.12.2026, 0.9.0-prototype unverändert)
- `src/missions/spezialKatalog.ts`: Entwürfe „Alles krumm!“ (Herr Winkel) und „Der verschwundene Würfel“ (Frau Zufall) mit den freigegebenen Stufe-1-Familien (ZW-F1). **Ohne Angebot bis zur Abnahme.** Damit sind alle acht Spezialmissionen angelegt.
- Prüfvorlage um A7 und A8 ergänzt; `spezialmissionen.test.ts` prüft jetzt alle acht Lehrkräfte.
- `playwright.config.ts`: Muster `spielsystem-*` mit dem neuen `zahlenheim-stil` aus main zusammengeführt.

## Unveröffentlicht – SP-8 Meisterabzeichen (16.12.2026, 0.9.0-prototype unverändert)
- Abenteuerbuch, Reiter „Auszeichnungen“: die vier Bedingungen des Meisterabzeichens einzeln mit Stand; neue Funktion `meisterFortschritt`.
- Hinweis in `SPIELSYSTEM.md` 8: erreichbar erst mit allen acht Spezialmissionen und den Stufen 2 und 3 im Angebot.
- Tests: `progress.test.ts` (Stand der Bedingungen), E2E „Meisterabzeichen“ in `spielsystem-buch.spec.ts`.

## Unveröffentlicht – SP-7 Spezialmissionen Paket A (S-E6, 16.12.2026, 0.9.0-prototype unverändert)
- `src/missions/spezialKatalog.ts`: Entwürfe „Inventurchaos“ (Herr Ziffer), „Die perfekte Pizza“ (Frau Bruchmann), „Schnäppchenjagd“ (Herr Komma), „Die falsche Lieferung“ (Frau Maß), „Platzprobleme“ (Frau Kubik), „Das Geheimlabor“ (Herr Unbekannt). Nur freigegebene Stufe-1-Familien der jeweiligen Lehrkraft. **Ohne Angebot bis zur Abnahme durch den Game Director.**
- Neue Prüfvorlage `PRUEFVORLAGE_SPIELSYSTEM.md` (Spezialmissionen, Zugangsrätsel, Texte des Abenteuerbuchs, offene XP-Annahme).
- Tests: neue `tests/unit/spezialmissionen.test.ts` (Daten, Erreichbarkeit der Ziele, vollständiger Durchlauf je Mission).

## Unveröffentlicht – SP-6 Schrittmotor und Zugangsrätsel (S-E5, S-E6, 16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/missions/spezial.ts`: Schrittmotor für Spezialmissionen mit den Schrittarten Liefern, Suchen, Erkunden, Rätsel und Mathematik; Ziele als Marken auf Minimap und Entdeckerkarte, gesuchte Gegenstände sichtbar in der Welt, Aufgabenschritte öffnen sich am Ziel. Abschluss bucht 100 XP und die Spezialmission. Start und Abbruch im Dialog der Lehrkraft, Abbruch auch im Menü.
- Neu `src/missions/zugang.ts`: Zugangsrätsel an Eiskeller und Labor (drei Aufgaben, keine Größenwahl, kein Stern); gelöst ist der Ort entdeckt (+50 XP) und die Tür nicht mehr ansprechbar. Neue Anbieterart `raetsel` („Untersuchen“).
- `MissionController.startPrepared`, Rezeptfelder `zweck` und `fixedSize`; Aufgaben mit Zweck bringen keine Aufgaben-XP (Annahme, SPIELSYSTEM.md 7.6). Abschlussübersicht mit eigenem Text für Rätsel und Schritte.
- `src/missions/spezialKatalog.ts` (noch leer, SP-7). Testspezialmission nur im E2E-Build; Testschnittstelle `__gma.spezial()`, `__gma.orte()`.
- Tests: neue `tests/unit/spezial.test.ts`, `tests/e2e/cross/spielsystem-spezial.spec.ts`.

## Unveröffentlicht – SP-5 Entdeckerkarte und Zielmarken (S-E7, 16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/ui/entdeckerkarte.ts`: Karte im Reiter „Karte“ des Abenteuerbuchs mit Straßen, Gebäuden, eigener Position, gefundenen Lehrkräften (Raute), entdeckten besonderen Orten (Quadrat) und weiteren Entdeckungen (Punkt); Unentdecktes erscheint nicht. Legende in Worten.
- Neu `src/missions/ziele.ts` (`Missionsziele`): aktive Zielmarken des laufenden Auftrags, nicht gespeichert. Die Minimap bleibt (S-E7) und zeigt Ziele als orangen Ring mit Kreuz, Suchbereiche als gestrichelten Kreis (`src/ui/zielmarken.ts`); die Entdeckerkarte ebenso. Gesetzt werden die Ziele ab SP-6 von der Missionsmechanik.
- Testschnittstelle `__gma.setzeZiele()`. Tests: neue `tests/unit/progress-karte.test.ts`, `tests/e2e/cross/spielsystem-karte.spec.ts`.

## Unveröffentlicht – SP-4 Abenteuerbuch (16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/ui/abenteuerbuch.ts`: Abenteuerbuch mit den Reitern Übersicht (Rang, XP bis zum nächsten Rang, Zahlen zu Zahlenheim), Lehrkräfte (gefundene mit Porträt, Spezialgebiet, Sternen, Spezialmission; ungefundene als Silhouette mit Rätselhinweis), Orte (Unentdecktes als „???“), Karte (Platzhalter bis SP-5) und Auszeichnungen (Ränge, Meisterabzeichen).
- Öffnen über den neuen Knopf „Buch“ unter „Menü“ oder Taste B; pausiert die Welt wie das Menü (gleiche Fokusfalle und Eingabesperre), Esc oder B schließt. Menü und Buch stehen untereinander, damit die obere Leiste im Querformat nicht breiter wird.
- Neu `src/progress/texte.ts`: Rätselhinweise, Spezialgebiete, Titel der Spezialmissionen und Ortsbeschreibungen. **Entwurf, Abnahme durch den Game Director offen.**
- HUD: Der Menüknopf wird über `data-testid` statt über die Klasse gefunden.
- Tests: neue `tests/e2e/cross/spielsystem-buch.spec.ts`; `app.spec.ts` erwartet drei Overlays (Menü, Anbieterdialog, Buch).

## Unveröffentlicht – SP-3 Entdeckungen und Einblendungen (S-E1, S-E5, 16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/progress/entdeckung.ts`: Orte gelten als entdeckt, sobald die Figur (zu Fuß oder im Auto) auf 72 px herankommt; besondere Orte +50 XP, Entdeckungsorte +20 XP, jeweils einmal. Eiskeller und Labor sind Rätselorte und öffnen sich erst über das Zugangsrätsel (SP-6). Der Marktbrunnen liegt am Startpunkt und gilt sofort als entdeckt.
- Neu `src/ui/einblendungen.ts`: kurze Einblendungen oben mittig (Ort entdeckt, Stern, Rang, Spezialmission, Meisterabzeichen) mit Warteschlange, ohne Bedienung, ruhen während Menü und Dialogen; nach Stern und Rang der Zusatz „Spielstand im Menü sichern“.
- Weltdarstellung: besondere Orte und Entdeckungsorte tragen keine eingebackene Markierung mehr (sie sollen gefunden werden); Missionsorte unverändert.
- Tests: neue `tests/unit/progress-entdeckung.test.ts`, `tests/e2e/cross/spielsystem-entdeckung.spec.ts`; Erwartungen in `spielsystem-stufen` und `spielsystem-spielstand` um den Marktbrunnen ergänzt.

## Unveröffentlicht – SP-2 Spielstandscode und Tab-Sicherung (S-E2, S-E3, 16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/progress/code.ts`: Spielstandscode Version 1 (100 Bit, `GMA-XXXX-XXXX-XXXX-XXXX-XXXX`, Crockford-Base32, CRC-16 erkennt jeden Einzelzeichenfehler und jede Vertauschung benachbarter Zeichen), tolerante Eingabe, verständliche Fehlermeldungen.
- Spielmenü: „Spielstand sichern“ zeigt den Code mit „Code kopieren“ (Rückfall: Markieren) und Ablagehinweis ohne Namen (S-E4); Hinweis auf ungesicherten Fortschritt.
- Startbildschirm: „Spielstand laden“ mit Eingabefeld; ungesicherter Fortschritt wird erst nach Bestätigung ersetzt.
- Neu `src/progress/sitzung.ts`: Tab-Sicherung im `sessionStorage` (nur der Code), Wiederherstellung beim Neuladen, Rückfrage beim Verlassen mit ungesichertem Fortschritt (nicht im E2E-Build).
- Neue Stildatei `src/ui/spielsystem.css`.
- Tests: neue `tests/unit/progress-code.test.ts`, `tests/e2e/cross/spielsystem-spielstand.spec.ts`; `weltenauswahl.spec.ts` (Fokusfalle mit „Spielstand laden“) und `app.spec.ts` (ausgeblendete Menüelemente) angepasst.

## Unveröffentlicht – SP-1 Fortschrittskern (S-E1, 16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/progress/`: Fortschrittsmodell (globales XP-Konto, je Lehrkraft entdeckt, drei Sterne, Spezialmission; entdeckte Orte), zehn Ränge mit den Grenzen aus S-E1, Freischaltung Stufe n + 1 durch Stern auf Stufe n, Spezialmission nach dem ersten Stern, Meisterabzeichen abgeleitet; `ProgressStore` für die Sitzung (in `main.ts`, übersteht Neustarts der Instanz).
- `balancing.ts`: XP endgültig (S-E1), neue Belohnungen `XP_REWARD` (Spezialmission 100, besonderer Ort 50, Entdeckungsort 20).
- `MissionController.onCompleted`: genau ein Ereignis beim Übergang zu `completed`; `createApp` bucht XP und Stern. Lehrkräfte gelten beim ersten Gespräch dauerhaft als entdeckt.
- Annahmedialog: Stufenwahl (Zeile über der Größenwahl, nur bei mehr als einer angebotenen Stufe, gesperrte Stufen sichtbar mit Hinweis) und Sternzeile „Deine Sterne“ bei Lehrkräften.
- Tests: neue `tests/unit/progress.test.ts`, `tests/e2e/cross/spielsystem-stufen.spec.ts` (mit Stufe-2-Testrezept nur im E2E-Build); Testschnittstelle `__gma.fortschritt()`, `__gma.setzeFortschritt()`.

## Unveröffentlicht – SP-0 Spezifikation Spielsystem (S-E0 bis S-E7, 16.12.2026, 0.9.0-prototype unverändert)
- Nur Dokumentation: neues Teildokument `SPIELSYSTEM.md` (XP, Ränge, Sterne, Spielstandscode, Abenteuerbuch, Entdeckerkarte, Spezialmissionen, besondere Orte, Meisterabzeichen; Pakete SP-1 bis SP-8), Datenschutzbewertung `DATENSCHUTZ.md` (K-G), Entscheidungen S-E0 bis S-E7 in `DECISIONS.md`, Verweise im GDD. Kein Code geändert.

## Unveröffentlicht – ZW-0 bis ZW-3 Generatorfamilien Herr Winkel und Frau Zufall (ZW-A1, Z-E1, ZW-F1, 16.12.2026, 0.9.0-prototype unverändert)
- Neue Abbildungsarten `diagramm` (Säulen, Balken, Linie), `kreisdiagramm`, `baumdiagramm` und `geo-skizze` (`src/geometry/svgZusatz.ts`).
- 15 neue Generatorfamilien mit Niveau 1 bis 3, nur Zahl, Bruch und Auswahl: Frau Zufall M05-DAT-01 bis 04, M05-KOM-01; Herr Winkel M05-FIG-01 bis 04, M05-WIN-01/02, M05-KOS-01, M06-SYM-01/02, M06-KON-01 (insgesamt 40 Familien).
- Rezepte `frau-zufall-s1` und `herr-winkel-s1` (Stufe 1, Niveau 1); nach Abnahme durch den Game Director angeboten (ZW-F1). Damit bieten alle acht Lehrkräfte einen Auftrag an.
- Tests: neue `tests/unit/math-generators-zw.test.ts` (45, je 400 Seeds), `tests/unit/missions-zw.test.ts` (8); Zählungen in drei bestehenden Tests angepasst, Fingerprint-Prüfsumme K07 auf die bisherigen 22 Familien beschränkt (Prüfsumme unverändert).

## Unveröffentlicht – Optik glatter und moderner (OV-E0, OV-E1 = Vorschlag A, 16.12.2026, 0.9.0-prototype unverändert)
- OV-1 Straßen (alle Stile, nur Darstellungsmodell): Mittellinien enden mit Abstand vor Einmündungen und Kreuzungen, Kreuzungsflächen sind vollständig asphaltiert (an Knicken blieb die Außenecke als Rasenloch), Gehwege laufen an Knicken und Einmündungen bis zur Gegenkante durch, Sackgassen bekommen einen Gehwegabschluss. Kollision und Kartendaten unverändert.
- OV-2 Figuren (`src/scenes/glatt/`): Spielfigur, 16 Fußgängervarianten, Fußballer und acht Lehrkräfte in Schrägansicht mit Gesicht, vier Richtungen, vier Lauf- und zwei Ruhebilder, Lehrkräfte mit Kennzeichen; zur Laufzeit in vierfacher Auflösung gezeichnet.
- OV-3 Chunks im Stil `glatt` (`glattPainter.ts`, `glattTiles.ts`): ruhige Bodenmaterialien, Dächer mit Lichtverlauf, weiche Gebäudeschatten, Bäume mit Verlauf, Marktstände mit Streifenmarkise, runde Poller, abgerundete Schilder; Chunks 512 px in doppelter Auflösung (höchstens 16).
- Standard auf Zahlenheim ist der glatte Stil; `?stil=pixel` zeigt den bisherigen Pixel-Stil. Der E2E-Build bleibt standardmäßig im Pixel-Stil.
- Tests: `tests/unit/world/strassen-darstellung.test.ts` (3), `tests/unit/glatt-stil.test.ts` (6), `tests/e2e/cross/zahlenheim-stil.spec.ts` (2).

## Unveröffentlicht – iPad-Test bestanden, Review-Verzicht für LW, O und GB (QS-F1, QS-E1, 16.12.2026, 0.9.0-prototype unverändert)
- Nur Dokumentation, kein Code geändert.
- `DECISIONS.md`: neuer Abschnitt „iPad-Test und Review-Verzicht“ mit QS-F1 (physischer iPad-Test durch den Game Director bestanden, Geräteprofil nicht erfasst) und QS-E1 (kein nachträgliches Codex-Review für die gemergten Pakete LW, O und GB; erweitert L-E10, O-F2, G-F2). Veralteter Offen-Hinweis zu O-5 korrigiert.
- `TASKS.md`: LW-0 bis LW-3, LW-5 bis LW-7, O-1 bis O-5 und GB-0 bis GB-4 von „Draft-PR“/„in Arbeit“ auf „erledigt, gemergt“ mit PR-Nummern; iPad-Test bei MA-4, MA-5 und den genannten Paketen als bestanden vermerkt; doppelte O-5-Zeile im GB-Abschnitt entfernt.
- `CURRICULUM.md`: Bearbeitungsstand von Q11 (MB-4) und Q15 (Literzeichen, MB-2; dℓ, cℓ, Jahr offen) in der Spalte „Q-Befunde“ vermerkt, Nachtrag zu Q11, Q15 und Q16. Katalogstatus und Zählung unverändert (keine neue fachliche Freigabe).

## Unveröffentlicht – Entscheidungen L-E3 bis L-E9 (L-E15, 16.12.2026, 0.9.0-prototype unverändert)
- Nur Dokumentation: Entscheidungen des Game Directors zu Verkehr, Fußgängern, Ampeln und Geräuschen in `DECISIONS.md` und `LEBENDIGE_WELT.md` festgehalten. Kein Code geändert.

## Unveröffentlicht – LW-7 Wochenmarkt (L-E11, L-E12, L-E14, 16.12.2026, 0.9.0-prototype unverändert)
- Sechs fiktive Marktverkäuferinnen und -verkäufer an den Marktständen (`src/markt/verkaeufer.ts`), ansprechbar (Anbieterart `npc`), feste Hindernisse, nicht auf der Minimap.
- Sechs Marktaufträge der Stufe 1 aus vorhandenen Generatoren (`src/missions/marktRecipes.ts`), ohne Stern; nach Abnahme der Prüfvorlage freigeschaltet (L-F1).
- 20 zusätzliche Marktbesucher auf dem Marktplatz (`MARKET_VISITORS`), die die Verkäufer meiden. Testschnittstelle `__gma.markt()`.
- Tests: neue `tests/unit/markt.test.ts` (5), `missions.test.ts` angepasst, ein E2E-Test; Fußgängerzahl im E2E-Test 34 → 54.

## Unveröffentlicht – GB-1 bis GB-3 Betretbare Gebäude mit Aufgaben-NPCs (G-E0 bis G-E4, 16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/interiors/`: 17 beschriftete Gebäude Zahlenheims sind über eine Tür betretbar (Aktionstaste „Betreten“), Innenräume als begehbare Raumkarten außerhalb der Kartenfläche (fünf Vorlagen), „Verlassen“ an der Innentür. Alte Werkstatt, Labor und Eiskeller bleiben geschlossen (G-E3).
- Je Innenraum ein Aufgaben-NPC (Anbieterart `npc`, fiktive Personen) mit Charakterdialog; Darstellung als Passantengrafik.
- Neu `src/missions/npcRecipes.ts`: ein Auftrag je NPC aus vorhandenen Generatorfamilien (G-E1), ohne Stern (G-E4, `awardsStar: false`); nach Abnahme der Texte freigeschaltet (G-F1).
- `GameCore`: Interaktionsziele Tür und Ausgang, Kollision im Innenraum, Minimap zeigt im Innenraum den Türpunkt. `src/scenes/interiorView.ts`: Türblätter und Räume in Palette v2. Testschnittstelle `__gma.gebaeude()`, `snapshot().interiorId`.
- G-E5: je Raum zwei weitere Personen (Kollegin oder Kollege mit eigenem Auftrag, freigeschaltet G-F2; Besuch nur mit Gespräch).
- Tests: `tests/unit/interiors.test.ts` (15), `tests/e2e/cross/zahlenheim-gebaeude.spec.ts`; angepasster Katalogtest in `missions.test.ts`.

## Unveröffentlicht – LW-6 Ansprechbare Fußgänger und Fußballer (L-E13, 16.12.2026, 0.9.0-prototype unverändert)
- Alle Fußgänger und Fußballer sind zu Fuß ansprechbar („Sprechen“): Charakterdialog mit einem festen Satz je Person aus den 40 freigegebenen Sätzen (`src/characters/passantenSaetze.ts`), ohne Porträt und ohne Auftrag.
- Neue Anbieterart `passant` (nur zur Laufzeit, nie in Kartendaten); angesprochene Personen bleiben 2,5 s stehen und schauen zur Spielfigur (`talkTo` in Fußgänger- und Fußballsimulation).
- Tests: neue `tests/unit/passanten-ansprechen.test.ts` (5), ein E2E-Test in `zahlenheim-verkehr.spec.ts`.

## Unveröffentlicht – LW-5 Fußball in Zahlenheim (L-E11, L-E12, 16.12.2026, 0.9.0-prototype unverändert)
- Karte: Trainingsfeld (`bolzplatz`) mit Zaun, Toren, Bank, Markierung und Poller-Tor entfernt (harte Fahrzeugcollider 452, Fußgängerkanal 434, 18 Fußgängertore). Betroffene Messwerte in `zahlenheim-h1*.test.ts` und `zahlenheim-abnahme.test.ts` angepasst und begründet.
- Neu `src/traffic/football.ts`: Fußballspiel mit zwei Mannschaften zu je fünf, Ball, Toren und Anstoß; `GameCore`-Option `football` (Standard wie `traffic`), Spielfigur kann den Ball anstoßen.
- Fußgänger meiden Sportfelder. Darstellung der Fußballer in Mannschaftsfarben (Palette v2) und des Balls (programmgesteuert). Testschnittstelle `__gma.fussball()`.
- Tests: neue `tests/unit/football.test.ts` (7), ein E2E-Test in `zahlenheim-verkehr.spec.ts`.

## Unveröffentlicht – GB-1 bis GB-3 Betretbare Gebäude mit Aufgaben-NPCs (G-E0 bis G-E4, 16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/interiors/`: 17 beschriftete Gebäude Zahlenheims sind über eine Tür betretbar (Aktionstaste „Betreten“), Innenräume als begehbare Raumkarten außerhalb der Kartenfläche (fünf Vorlagen), „Verlassen“ an der Innentür. Alte Werkstatt, Labor und Eiskeller bleiben geschlossen (G-E3).
- Je Innenraum ein Aufgaben-NPC (Anbieterart `npc`, fiktive Personen) mit Charakterdialog; Darstellung als Passantengrafik.
- Neu `src/missions/npcRecipes.ts`: ein Auftrag je NPC aus vorhandenen Generatorfamilien (G-E1), ohne Stern (G-E4, `awardsStar: false`); nach Abnahme der Texte freigeschaltet (G-F1).
- `GameCore`: Interaktionsziele Tür und Ausgang, Kollision im Innenraum, Minimap zeigt im Innenraum den Türpunkt. `src/scenes/interiorView.ts`: Türblätter und Räume in Palette v2. Testschnittstelle `__gma.gebaeude()`, `snapshot().interiorId`.
- Tests: `tests/unit/interiors.test.ts` (14), `tests/e2e/cross/zahlenheim-gebaeude.spec.ts`; angepasster Katalogtest in `missions.test.ts`.

## Unveröffentlicht – O-5 Porträts aller Lehrkräfte (O-E2, 16.12.2026, 0.9.0-prototype unverändert)
- Sieben neue Porträts (128 × 128, Palette v2) vom Game Director; im Dialog haben jetzt alle acht Lehrkräfte ein Porträt.
- Auslieferung über `AUSLIEFERUNG_KOPIEN` (Sollbestand 255 Dateien), Assetregister ergänzt, Tests angepasst.

## Unveröffentlicht – O-5 Porträt-Prompts (16.12.2026, 0.9.0-prototype unverändert)
- `docs/zahlenheim/optik/o5-portraet-prompts.md`: Bildgenerierungsprompts für Herr Ziffer, Herr Komma, Frau Maß, Frau Kubik, Herr Unbekannt und Frau Zufall nach dem Muster R-08/B-02, abgestimmt auf die Weltfiguren aus O-3. Keine Bilder erzeugt; Ausführung nach Entscheidung O-E2.

## Unveröffentlicht – O-4 HUD-Titel und Dialog-UI (O-E3, 16.12.2026, 0.9.0-prototype unverändert)
- HUD zeigt in Zahlenheim nur „Zahlenheim“ in der Pixelschrift, ohne Prototyp-Hinweis; Kartenname und Entwicklungsstand stehen im Menü. Neues optionales Kartenfeld `hudTitle`; Diedorf unverändert.
- Anbieterdialog und Menü an die Pixel-UI angeglichen: eingelassener Angebotsblock, eckige Größenwahl, Nebenaktionen („Schließen“, „Zur Weltenauswahl“) im Panelrahmen. Maße und Trefferflächen unverändert.
- Tests: zwei neue Fälle in `tests/unit/world/worldspec.test.ts`.

## Unveröffentlicht – O-3 Pixel-Sprites der übrigen sechs Lehrkräfte (O-E0, 16.12.2026, 0.9.0-prototype unverändert)
- Herr Ziffer, Herr Komma, Frau Maß, Frau Kubik, Herr Unbekannt und Frau Zufall als 16 × 24-Pixel-Figuren mit vier Idle-Bildern und Kennzeichen (`scripts/assets/serie/figuren.mjs`); 24 neue Serienassets, Atlas, Kontaktbogen, Rahmen und Assetregister ergänzt; übrige Serienassets bytegleich (strikte Regression bestanden).
- Im Spiel erscheinen alle acht Lehrkräfte als Pixel-Sprites (`PIXEL_LEHRKRAEFTE`).
- Tests: Sollbestand 248 Dateien und 206 Serienassets in `assets-serie.test.ts`; Atlasrahmen aller Lehrkräfte in `pixel-art.test.ts`.

## Unveröffentlicht – O-2 Ausstattung und Schilder als Pixel-Art (O-E0, 16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/scenes/chunks/pixelDeko.ts`: Bäume (Laub, Nadel), Sträucher, Laternen ohne Leuchthof, Bänke, Blumenkübel und Hecken als Pixel-Art; Gebäudeschilder als Pixelplakette in „Press Start 2P“.
- Darstellungshinweis `RenderItem.deko` für Ausstattungsobjekte und Kartenbäume (additiv, keine Wirkung auf Kollision oder Spiel).
- Tests: drei neue Fälle in `tests/unit/pixel-stil.test.ts`.

## Unveröffentlicht – LW-3 Fußgänger in Zahlenheim (L-E1, 16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/traffic/walkGraph.ts` (Gehwegnetz mit Überwegen aus dem Fahrspurgraphen) und `src/traffic/pedestrians.ts` (24 Gehweg- und 10 Platzfußgänger, Dichte je Viertel, Warten vor Überwegen, Halten vor der Spielfigur).
- `GameCore`: Option `pedestrians` (Standard wie `traffic`); Fußgänger auf Überwegen halten den Verkehr auf, das gesteuerte Fahrzeug hält vor Fußgängern (weiche Sperre, Vorschlag L-E4), die Spielfigur wird herausgeschoben.
- `TrafficSim`: Haltelinie 24 px vor dem Kreuzungsrand; Freigabe endet, sobald das Heck die Kreuzung verlassen hat; Einfahrt nur mit Platz bis zur nächsten Haltelinie und in nicht volle Sackgassenstiche; gegenseitige Blockaden über Kreuzungsfreigaben werden zuerst durch Wenden gelöst. Spuren über Parkplätzen am Fahrbahnrand (fünf Altstadtgassen) gesperrt.
- Darstellung: Fußgänger als umgefärbte Spielfigur (16 Varianten aus Palette v2, nie rote Jacke; `src/scenes/pixelArt/passanten.ts`, Vorschlag L-E5), keine neuen Grafikdateien. Testschnittstelle `__gma.fussgaenger()`.
- Tests: `tests/unit/pedestrians.test.ts` (11), angepasster Dichtetest in `traffic.test.ts`, ein E2E-Test in `zahlenheim-verkehr.spec.ts`.

## Unveröffentlicht – O-1 Pixel-Art-Darstellung der ganzen Karte Zahlenheim (O-E0, O-E1, 16.12.2026, 0.9.0-prototype unverändert)
- Chunk-Painter mit Stil `pixel` (nur Karte `zahlenheim`): Bodenmuster als Pixel-Art im Stil der Referenzkacheln R-01 bis R-07 (`src/scenes/chunks/pixelTiles.ts`), alle Farben aus der Palette v2 (`src/scenes/chunks/palette.ts`), Kreise und Vielecke ohne Kantenglättung, Uferkanten an Gewässern, Schlagschatten der Gebäude nach Südosten (4 px, N0, 35 %).
- Unverändert: Kartendaten, Kollision, Vertikalschnitt am Marktplatz, Testfixtures (Stil `klassisch`).
- Neu `OPTIK_ZAHLENHEIM.md` (Teildokument), `DECISIONS.md` O-E0, O-E1, O-E3; Vorher-nachher-Bilder unter `docs/zahlenheim/optik/`.
- Tests: neue `tests/unit/pixel-stil.test.ts`; Poller-Prüfung (GRAFIK-05.2) im Pixel-Stil.

## Unveröffentlicht – LW-2 Ampeln in Zahlenheim (L-E0, 16.12.2026, 0.9.0-prototype unverändert)
- Neu `src/traffic/signals.ts`: Ampelkreuzungen aus dem Fahrspurgraphen (zwei Hauptstraßen; in Zahlenheim vier), feste Phasen mit Gelb und Alles-Rot, je Ampel versetzt (vorläufig).
- `TrafficSim`: Einfahrt geregelter Zufahrten nur bei Grün; lange Wartende rücken vor; `signalHeads()` für die Darstellung.
- Neu `src/scenes/signalHead.ts`: programmgesteuerte Signalgeber (drei Lampen, Palette v2), keine Kollision, keine Asset-Datei.
- Testschnittstelle `__gma.ampeln()`. Tests: vier neue Unit-Tests in `tests/unit/traffic.test.ts`, ein E2E-Test in `zahlenheim-verkehr.spec.ts`.

## Unveröffentlicht – LW-1 Automatischer Verkehr in Zahlenheim (L-E0, 16.12.2026, 0.9.0-prototype unverändert)
- Neues Modul `src/traffic/`: Fahrspurgraph aus dem Straßennetz (`laneGraph.ts`, Rechtsverkehr, Kreuzungen, Wendebögen an Sackgassen), Simulation (`simulation.ts`, Abstandsregelung, vereinfachte Vorfahrt über Kreuzungsfreigaben, Halten vor Spielfigur, Fahrzeugen und Lehrkräften, Wenden nach Blockade), Parameter (`config.ts`, 20 Fahrzeuge nach L-E2, übrige Werte vorläufig).
- `GameCore`: Option `traffic` (Standard aus); Verkehrsfahrzeuge sind weiche Sperren für das gesteuerte Fahrzeug, die Spielfigur zu Fuß wird herausgeschoben. `createApp` schaltet den Verkehr ein; im E2E-Build nur mit `?verkehr=an`. Testschnittstelle `__gma.verkehr()`.
- `GameScene`: Verkehrsfahrzeuge mit den vorhandenen Kleinwagen-Grafiken; keine neuen Assets.
- Neu `LEBENDIGE_WELT.md` (Teildokument), `DECISIONS.md` L-E0 mit offenen Vorschlägen L-E1 bis L-E7.
- Tests: neue `tests/unit/traffic.test.ts` (13 Tests), neue `tests/e2e/cross/zahlenheim-verkehr.spec.ts`. Karte, Kollisionsgeometrie und bestehende Tests unverändert.

## Unveröffentlicht – Freischaltung der Aufträge der weiteren Lehrkräfte (M-F5, 16.12.2026, 0.9.0-prototype unverändert)
- Herr Ziffer („Ganze Zahlen“), Frau Maß („Größen und Maßstab“), Frau Kubik („Flächen und Körper“), Herr Komma („Zuordnungen, Dreisatz und Prozent“) und Herr Unbekannt („Terme und Gleichungen“) bieten ihren Auftrag der Stufe 1 an (`offered: true`). Herr Winkel und Frau Zufall bleiben ohne Angebot.
- Tests: Katalog-, Rezept- und Dialogtests (`missions.test.ts`, `missions-mb.test.ts`, `zahlenheim-lehrkraefte.spec.ts`) auf die angebotenen Rezepte umgestellt.

## Unveröffentlicht – MB-5 Q07, Q08 und Auftrag Herr Unbekannt, Stufe 1 (M-E10, E-03d, 16.12.2026, 0.9.0-prototype unverändert)
- Q08: Darstellung nach Missionsstufe. `GeneratorRequest.stage` (optional), `generateTask(…, stage?)`, Missionsgenerierung und Prüfvorlage übergeben die Rezeptstufe; `buildTask` setzt bei Stufe 1 den Malpunkt zwischen Koeffizient und Variable sowie vor Klammern (`src/math/generators/malpunkt.ts`). Ohne Stufe unverändert; betroffen sind nur M06-ALG-01/02/03.
- Q07 (Niveau 1): Termwertaufgaben von M06-ALG-01 nennen die Grundmenge (ℕ bzw. ℤ); die Musterlösung zeigt die Zugehörigkeit des Einsetzwerts. Beim Erzeugen der Prüfvorlage gefunden und auf Niveau 1 korrigiert: Doppelklammer „T((−9))“ → „T(−9)“ (Q01-Regel).
- Prüfvorlage: Abbildungen auf 190 px Höhe begrenzt.
- Neues Rezept `herr-unbekannt-s1` „Terme und Gleichungen“ (M06-ALG-01/02/03 auf Generatorniveau 1), `offered: false`; Titel und Beschreibung sind Entwürfe.
- Tests: neue `tests/unit/q07-q08-unbekannt.test.ts`; Kettenprüfung der Termfamilien prüft den Grundmengenschritt; eingefrorene Fingerprints (Basis-Seed M06-ALG-01, K07-Prüfsumme) mit Begründung neu gesetzt.

## Unveröffentlicht – MB-4 Q11, Q12, Q13 und Auftrag Herr Komma, Stufe 1 (M-E10, E-10, 16.12.2026, 0.9.0-prototype unverändert)
- Q11: „umgekehrt proportional“ entfernt, in der Begründung zu „30 : x“ und als Distraktor „Umgekehrt proportional.“ in `tabelle-pruefen` (bisher übersehen); Ersatz-Distraktor „Direkt proportional mit k = …“ mit halbem Faktor. Nebenbei „mit dem konstanten Quotienten“.
- Q12 (Niveau 1): `dreisatz-einheit` fragt konkret nach einem Stück („Wie viel kostet ein Heft?“); neues Feld `artikel` je Ware.
- Q13 (Niveau 1): Personenzahlen je Kontext (Klasse 20–32, Schule 300–800, Verein 40–300); Prozentsatz passend zur Klassengröße; „In einer Klasse sind …“ statt „sind es“.
- Neues Rezept `herr-komma-s1` „Zuordnungen, Dreisatz und Prozent“ (M06-PROP-01/02/03, M05-GRO-05 auf Generatorniveau 1), `offered: false`; Titel und Beschreibung sind Entwürfe.
- Tests: neue `tests/unit/q11-q13-komma.test.ts`; Abnahmeberichte `docs/abnahme/P2.2.5-*` neu erzeugt.

## Unveröffentlicht – MB-3 Auftrag Frau Kubik, Stufe 1 (M-E10, 16.12.2026, 0.9.0-prototype unverändert)
- Neues Rezept `frau-kubik-s1` „Flächen und Körper“ (M05-GEO-01 bis 03, M06-GEO-01 bis 06 auf Generatorniveau 1), `offered: false`; Titel und Beschreibung sind Entwürfe. Im Pool tritt kein offener Qualitätsbefund auf (Q03 bis Q06 betreffen Niveau 2 und 3). Die Prüfvorlage zeigt alle Abbildungen und dient zugleich der Sichtprüfung nach O14 für diesen Pool.
- Tests: `tests/unit/missions-mb.test.ts` um das Rezept und die Abbildungsprüfung erweitert.

## Unveröffentlicht – MB-2 Q15 Literzeichen und Auftrag Frau Maß, Stufe 1 (M-E10, E-03f, 16.12.2026, 0.9.0-prototype unverändert)
- Q15, Teil Literzeichen: Einheitentabelle mit mℓ, ℓ, hℓ; neue Hilfsfunktion `unitTex` (KaTeX `\ell`, Vorsätze aufrecht); alle Literangaben der Familien M05-GRO-01/02/03/05, M06-ALG-03, M06-PROP-01/02/03 umgestellt. 1007 von 15 000 Vergleichsaufgaben ändern sich, ausschließlich im Literzeichen; deren Fingerprints ändern sich ebenfalls. dℓ, cℓ und Jahr bleiben offen.
- Neues Rezept `frau-mass-s1` „Größen und Maßstab“ (M05-GRO-01 bis M05-GRO-04 auf Generatorniveau 1), `offered: false`; Titel und Beschreibung sind Entwürfe.
- Prüfvorlage nutzt die KaTeX-Strenge des Aufgabenoverlays (Euro-Zeichen zulässig; `strictMode` exportiert).
- Tests: neue `tests/unit/q15-literzeichen.test.ts`; unabhängige Referenzen (`mathReference.ts`, `propReference.ts`) und Einheitentests auf ℓ umgestellt; eingefrorene Fingerprints (zwei Basis-Seeds, K07-Prüfsumme) mit Begründung neu gesetzt; Abnahmeberichte `docs/abnahme/P2.2.5-*` neu erzeugt.

## Unveröffentlicht – MB-1 Auftrag Herr Ziffer, Stufe 1 (M-E10, 16.12.2026, 0.9.0-prototype unverändert)
- Neues Rezept `herr-ziffer-s1` „Ganze Zahlen“ (M05-INT-01, M05-INT-02, M05-INT-03 auf Generatorniveau 1), `offered: false`; Titel und Beschreibung sind Entwürfe. Im Pool tritt kein offener Qualitätsbefund auf (Q01 nur Niveau 3).
- Tests: neue `tests/unit/missions-mb.test.ts` (Pool, nicht angeboten, alle Größen über 200 Missionsseeds ohne Fehler und Dublette, Varianten auf Niveau 1, Prüfvorlage mit 30 Aufgaben).

## Unveröffentlicht – MB-0 Aufträge der weiteren Lehrkräfte: Spezifikation und Prüfvorlage (M-E10, 16.12.2026, 0.9.0-prototype unverändert)
- `MISSIONEN_ZAHLENHEIM.md` Abschnitt 5: Muster, Rezepte und Befunde je Lehrkraft (Herr Ziffer, Frau Maß, Frau Kubik, Herr Komma, Herr Unbekannt), Pakete MB-0 bis MB-5; `DECISIONS.md` M-E10 und offene Vorschläge.
- Prüfvorlage (`src/testing/reviewSheet.ts`): 30 Aufgaben je Rezept gleichmäßig auf beliebig viele Pooleinträge verteilt (`reviewCounts`; Frau Bruchmann unverändert 15/15), Abbildungen wie im Aufgabenoverlay (`figureHtml`: SVG-Renderer, Tabelle, Teilflächen-Raster), Dialogtext im Kopf. `gridSvg` aus `src/ui/taskOverlay/figure.ts` exportiert.
- Tests: `tests/unit/review-sheet.test.ts` erweitert. Kein Spielverhalten geändert.

## Unveröffentlicht – Fachliche Abnahme Frau Bruchmann Stufe 1 (M-F1 bis M-F4, 16.12.2026, 0.9.0-prototype unverändert)
- Der Game Director hat die Prüfvorlage des Rezepts `frau-bruchmann-s1` (30 Aufgaben) und die Dialogtexte abgenommen; das Rezept gilt als fachlich freigegeben. Q16 in `REQUIREMENTS.md` als für dieses Rezept fachlich abgenommen vermerkt.
- `CURRICULUM.md`: GW6-04 und GW6-05 „Fachlich freigegeben“ (M-F4); Zählung angepasst (2 freigegeben).
- Offen bleiben der physische iPad-Test (`PRUEFLISTE_MISSIONEN_IPAD.md`) und die vorläufigen XP- und Sternwerte. Nur Dokumentation und Code-Kommentare geändert.

## Unveröffentlicht – MA-5 Prüfvorlage und iPad-Prüfliste (M-E7, 15.12.2026, 0.9.0-prototype unverändert)
- Neu `src/testing/reviewSheet.ts` (`selectReviewTasks`: je Pooleintrag 15 verschiedene Aufgaben, reihum über alle Varianten, feste Seeds `pruefvorlage#<Rezept>#<Eintrag>#<i>`; `renderReviewSheet`: druckbares HTML mit KaTeX, Spalten Aufgabe, erwartete Antwort mit Formforderung, Hinweis 1, Hinweis 2, Musterlösung, Befund).
- Neu `scripts/pruefvorlage.mjs <neuer-ordner> [rezept-id …] [--pdf]`: schreibt nur in einen neu angelegten Ordner außerhalb von `src/`, kopiert KaTeX-CSS und Schriften, optional PDF über Playwright.
- Neu `PRUEFLISTE_MISSIONEN_IPAD.md`: manuelle Prüfung auf dem iPad (fachliche Abnahme, Dialog, Ablauf je Größe, Ergebnis, Abbruch, System).
- Tests: `tests/unit/review-sheet.test.ts`. Kein Spielcode geändert.

## Unveröffentlicht – MA-4 Auftrag bei Frau Bruchmann mit Größenwahl (M-E2, M-E5, M-E6, 15.12.2026, 0.9.0-prototype unverändert)
- Frau Bruchmann bietet in Zahlenheim „Bruchrechnung – Stufe 1“ an (`frau-bruchmann-s1`, `offered: true`); alle übrigen Lehrkräfte bleiben reine Charakterdialoge (G9 je Lehrkraft).
- Anbieterdialog: Größenwahl als Radiogruppe „Kurzauftrag · 3 Aufgaben“, „Standardauftrag · 5 Aufgaben“, „Großauftrag · 10 Aufgaben“; Vorauswahl Standard bei jedem Öffnen; Pfeiltasten wechseln, Tab erreicht nur die gewählte Größe; Auswahl über ●/○ und Rahmen, nicht nur Farbe; Touchziele mindestens 48 px hoch.
- Produktiver Rezeptkatalog enthält nur noch Frau Bruchmann. Die Diedorf-Missionen (Lehrkraft, Terminal) liegen in `src/testing/fixtureMissions.ts` und werden nur im E2E-Build übergeben (`createApp(…, recipes)`); `verify-prod-build.mjs` prüft, dass sie nicht im Produktionsbundle landen. Die Terminal-Mission gehört damit nicht mehr zum Spiel (N20).
- Menütext: „Mathematikaufträge gibt es bei den Lehrkräften.“
- Fokusfalle im Dialog berücksichtigt nur Tab-Ziele (`tabIndex ≥ 0`).
- Tests: neue `tests/e2e/cross/zahlenheim-mission.spec.ts` (Dialog, Tastatur, Touchziel, Annahme je Größe, Abbruch, vollständiger Kurzauftrag mit Ergebnis, Wiederholung); bestehende Anbieter-, Lehrkraft- und Missionstests angepasst.

## Unveröffentlicht – MA-3 Auswertung nach XP und Stern (M-E3, 15.12.2026, 0.9.0-prototype unverändert)
- Neu `src/missions/balancing.ts` (vorläufige Werte: XP-Faktoren 10/5/2 je Stufe, Sternschwelle 80 % aufgerundet → 3/3, 4/5, 8/10) und `src/missions/evaluation.ts` (`rateTask`, `evaluateMission`), reine Funktionen ohne Speicherung.
- Ergebnisübersicht des Aufgabenoverlays: oberhalb der Statistik „Richtig im ersten Versuch: x von n“, „Erhaltene XP: …“ und „★ Stern erreicht!“ bzw. „Für einen Stern brauchst du k von n richtige Erstversuche ohne Hilfe.“ (`data-ov="result"`).
- Tests: `tests/unit/missions-evaluation.test.ts` (Schwellen, XP je Kategorie und Stufe, `needs_form`, Hinweis 1, Musterlösung, ungültige Eingaben, Abbruch); E2E-Lebenszyklus prüft die Ergebniszeilen.

## Unveröffentlicht – MA-2 Missionskern: Rezepte, Größe bei Annahme, Stufe entkoppelt (M-E2, M-E3, E-01, 15.12.2026, 0.9.0-prototype unverändert)
- `src/missions`: `MissionDefinition` (feste Anzahl, `level`, `generatorIds`) ersetzt durch `MissionRecipe` (Stufe 1–3, Aufgabenpool aus `{ generatorId, generatorLevel }`, `offered`) plus Größe bei der Annahme (`missionDefinition(recipe, taskCount)`). Größen 3/5/10, Vorauswahl 5 (`MISSION_SIZES`, `DEFAULT_MISSION_SIZE`).
- Generierung erzeugt jede Aufgabe auf dem Generatorniveau ihres Pooleintrags; die Missionsstufe ist davon unabhängig. `checkTaskSequence` prüft Familie und Niveau gegen den Pool statt Niveau = Stufe. Ausgewogene Verteilung bei zwei Einträgen: 2:1, 3:2, 5:5.
- Aufgabenseed jetzt `<Missionsseed>#<Rezept-ID>#<Größe>#<Position>#<Versuch>`; `maxMissionSeedLength` hängt von ID und Größe ab (Diedorf-Missionen: 197 bei 5, 196 bei 10 Aufgaben). Aufgabenfolgen bei gleichem Seed unterscheiden sich deshalb vom bisherigen Stand.
- `MissionController`: `getOffers(providerId)`, `accept(providerId, { recipeId?, size? })` mit neuem Grund `invalid_choice`; nur Rezepte mit `offered: true` werden angeboten. `ActiveMission` trägt `stage`.
- Rezept `frau-bruchmann-s1` (FRAC-01/02, Niveau 1) angelegt, aber nicht angeboten (bis MA-4 und fachliche Freigabe). Diedorf-Fixture unverändert lauffähig; Angebotstext ohne Zahlwort („Aufgaben zu Brüchen.“), die Anzahl zeigt der Dialog separat.
- Tests: neue `tests/unit/missions-ma2.test.ts`; P2.3-Tests an das Rezeptmodell angepasst; E2E-Testseed der Terminal-Zeigerprüfung an das neue Seedformat angepasst. Kein UI-, Speicher- oder Weltcode geändert.

## Unveröffentlicht – MA-1 Q16: kein sichtbares „ggT“ in der Bruchrechnung (15.12.2026, 0.9.0-prototype unverändert)
- M06-FRAC-01: Hinweise zum Kürzen und zu „Kürzen und Erweitern“ erklären das Kürzen über die gemeinsame Teilbarkeit; kein „ggT“ und kein „größter gemeinsamer Teiler“ mehr (K-O).
- `simplifySteps` (M06-FRAC-01, M06-FRAC-02): Kürzungsfaktor mit „Zähler n und Nenner d sind beide durch g teilbar“ und den Divisionen begründet; teilerfremde Brüche ohne ggT-Formel.
- Tests: neue Volltextprüfung `tests/unit/q16-ggt.test.ts`; unabhängige Prüfung der Musterlösungsbehauptungen rechnet den Kürzungsfaktor selbst nach. Aufgaben, Antworten und Fingerprints aller Familien unverändert.

## Unveröffentlicht – GRAFIK-04.1.18 Pfadbestandteile im Bestandsabgleich und gemeinsame Pfadgrenze (GR-58, 15.12.2026, 0.9.0-prototype unverändert)
- `pruefen.mjs`: Der Bestandsabgleich prüft vor der Begehung jeden Pfadbestandteil über `zugang()` (jetzt auch für Ordner); ein Symlink an `art` wird gemeldet und nicht verfolgt (Referenz- und Serienmanifest).
- Berichtsgrenze: gemeinsame Hilfsfunktion `liegtIn()` (`lib/pfade.mjs`) nach ganzen Pfadbestandteilen; `<ausgabe>/..bericht.md` wird abgelehnt.
- 4 neue Gegenproben. Keine Pixeländerung, kein Spielcode.

## Unveröffentlicht – GRAFIK-05.3 Auslieferungsdateien nach dem Ausgabeordnerverfahren (GR-57, 14.12.2026, 0.9.0-prototype unverändert, Branch claude/grafik-05-integration)
- #38 (GRAFIK-04.2.3) per Merge nachgezogen. `art/atlas/` wird nur noch über `neueDatei()` im neuen Ausgabeordner erzeugt (keine `writeFileSync`/`copyFileSync` mehr); Sollbestand der Serie 224 Dateien einschließlich `art/atlas/`. Auslieferungsdateien bytegleich, kein Anwendungscode geändert.

## Unveröffentlicht – GRAFIK-04.2.3 Serienproduktion nach dem Ausgabeordnerverfahren (GR-57, 14.12.2026, 0.9.0-prototype unverändert)
- PR #38 auf den Stand GR-56 von #37 nachgezogen (Merge, keine History-Rewrites).
- `serie/erzeugen.mjs`: Erzeugung nur in einen neuen Ausgabeordner, vollständige Ausgabevalidierung, keine Übernahme ins Repository, keine Löschung; `serie/produktion.mjs` als Modul ohne Direktaufruf, GIFs ohne temporäre Dateien.
- Neu `scripts/assets/serie/sollbestand.mjs` (210 Dateien); `pruefen.mjs --manifest serie --ausgabe` mit Struktur- vor Inhaltsprüfung und GIF-Signaturen.
- `serie/regression.mjs`: keine Löschung, getrennte Statuszeilen, ehrlicher Abschlusssatz bei `--nur-pixel`.
- Wartungsbefehle `serie/kartenmodell.mjs --schreiben <neue datei>` und `serie/rahmen-einfrieren.mjs --ausgabe <neue datei>` schreiben nur neue Dateien außerhalb des Repositorys; Testhaken `GMA_KARTENMODELL_SCHREIBEN` entfernt. Übernahme von Hand.
- Neue Gegenproben in `tests/unit/assets-serie.test.ts`. Seriengrafiken bytegleich, kein Spielcode.

## Unveröffentlicht – GRAFIK-04.1.17 Struktur vor Inhalt in der Ausgabevalidierung (GR-56, 14.12.2026, 0.9.0-prototype unverändert)
- `pruefen.mjs --ausgabe`: zwei Phasen. Zuerst vollständige Strukturprüfung nur mit `lstat` und Begehung echter Ordner (fehlende, unerwartete Einträge, Symlinks, FIFOs, Sockets, Gerätedateien, Ordner statt Datei mit Pfad und Typ); bei einem Strukturfehler Exit 1 ohne Inhaltsprüfung. Inhaltsprüfung (PNG-Signaturen, Assets, Paletten) erst danach. Eine FIFO blockiert die Validierung nicht mehr.
- Manifestprüfung: liest Dateien nur, wenn kein Symlink im Pfad liegt und die Datei regulär ist; Bestandsabgleich `art/src/` folgt keinen Symlinks.
- `--bericht` innerhalb des geprüften Ausgabeordners wird mit `--ausgabe` vorab abgelehnt.
- `regression.mjs`: getrennte Statuszeilen für Lauf A/B und Lauf A/Bestand; der Abschlusssatz behauptet keine Bytegleichheit mehr, wo Bytes abweichen (`--nur-pixel`).
- 20 neue Gegenproben. Keine Pixeländerung, kein Spielcode.

## Unveröffentlicht – GRAFIK-04.1.16 Präzisierung des Ausgabeordnerverfahrens (GR-55, 14.12.2026, 0.9.0-prototype unverändert)
- `vorher-nachher.mjs`: keine leere Reservierung mehr; ImageMagick liest von stdin und gibt über stdout aus, Dateien nur über `neueDatei()`. `im()` lehnt ImageMagick-Dateiziele und `-write` ab.
- Ausgabegrenzen: Repositoryprüfung nach Pfadbestandteilen, auch für das Standardziel (`TMPDIR`) und Symlinks; `neueDatei()` legt Unterordner einzeln an und lehnt Symlinks und Nicht-Ordner im Ausgabepfad ab.
- Vollständiger Sollbestand (52 Dateien, `scripts/assets/sollbestand.mjs`) und vollständige Ausgabevalidierung `pruefen.mjs --ausgabe` (verbindlich in `erzeugen.mjs` und `regression.mjs`); GPL-Palette exakt geprüft.
- Werkzeugprüfung vor dem Anlegen von Ordnern; Reproduzierbarkeitsprüfung als verbindlicher Schritt dokumentiert. 20 neue Gegenproben. Keine Pixeländerung.

## Unveröffentlicht – GRAFIK-04.1.15 Ausgabeordnerverfahren (GR-54, 14.12.2026, 0.9.0-prototype unverändert)
- Asset-Erzeugung nur noch in einen neu angelegten Ausgabeordner (`--ziel` oder neuer Ordner im temporären Verzeichnis); vorhandene Pfade und Pfade im Repository werden abgelehnt, Dateien nur neu angelegt, nie überschrieben.
- Keine automatische Übernahme ins Repository, keine Sicherung, Rücksicherung, Sperre oder Bereinigung; Ausgaben bleiben erhalten und werden gemeldet. Übernahme freigegebener Dateien manuell (`ASSET_PRODUCTION.md` 12.12).
- Entfernt: `scripts/assets/lib/uebernahme.mjs`, `scripts/assets/lib/arbeitsordner.mjs`, `tests/unit/assets-uebernahme.test.ts`; neu: `scripts/assets/lib/ausgabe.mjs`. 17 neue Gegenproben. Keine Pixeländerung.

## Unveröffentlicht – GRAFIK-04.1.14 Fehler- und Bereinigungsstrategie (14.12.2026, 0.9.0-prototype unverändert)
- Datenerhalt vor automatischer Bereinigung: keine rekursive Löschung mehr im Produktionspfad; entfernt wird nur Selbstangelegtes, das über einen offenen Deskriptor nachgewiesen ist, Ordner einzeln per `rmdir`.
- `scripts/assets/lib/uebernahme.mjs`: zentrale Erfassung aller Ressourcen, ein Fehlerblock und eine Abschlussstelle, getrennte Datei-, Verzeichnis- und Bereinigungsprobleme, Status erst nach allen Schritten; `vollSchreiben()` für vollständige Schreibvorgänge.
- Neu `scripts/assets/lib/arbeitsordner.mjs` für `erzeugen.mjs`, `regression.mjs` und `vorher-nachher.mjs`; Primär- und Bereinigungsfehler werden getrennt ausgegeben.
- 16 neue Gegenproben (11 Übernahme, 5 CLI). Keine Pixeländerung.

## Unveröffentlicht – GRAFIK-04.1.13 Fehlerbehandlung der Zielübernahme (14.12.2026, 0.9.0-prototype unverändert)
- `scripts/assets/lib/uebernahme.mjs`: jede angelegte Sperre wird kontrolliert abgeschlossen und nur als nachgewiesen eigene entfernt; Rücksicherung, Journaleintrag und Bereinigungsschritte einzeln abgesichert.
- Meldung nennt ursprünglichen Fehler, Rücksicherungs-, Journal- und Bereinigungsfehler; bei unvollständiger Rücksicherung immer Sicherungspfad; Fehler vor dem Staging korrekt als „Ziel unverändert“.
- 8 neue E/A-Fehlerproben (27 Übernahmetests). Keine Pixeländerung.

## Unveröffentlicht – GRAFIK-06.1 Lebenszyklus, Fokusfalle, Messbefehl (13.12.2026, 0.9.0-prototype unverändert, Branch claude/grafik-06-startbildschirm)
- Beenden einer schlafenden Spielinstanz (Weltenauswahl) entfernt Canvas, Renderer und Phaser-Listener sofort; Neustart mit genau einem Canvas.
- Modale Weltenauswahl mit Fokusfalle (Tab, Shift+Tab), Spielwelt und HUD währenddessen gesperrt; nach dem Fortsetzen Fokus wie bei „Weiterspielen“.
- Messskript wählt Welt 1 über den Startbildschirm und wartet auf Spielbereitschaft.
- Drei neue E2E-Tests; Zählung der Pausenwechsel in der Testschnittstelle nur einfach umhüllt.

## Unveröffentlicht – GRAFIK-05.2 Rasterphase, Laufanimation, Poller (13.12.2026, 0.9.0-prototype unverändert, Branch claude/grafik-05-integration)
- E2-Nachweis über die gemeinsame Rasterphase beider Achsen im gesamten Zeichenpuffer, ohne Toleranz (`src/testing/raster.ts`); E2E-Matrix DPR 1/2 × vier Viewports × drei Kartenpositionen in Chromium WebGL, Canvas und WebKit.
- Ursache der WebKit-Verschiebung behoben: Auf der Pixel-Art-Karte übersetzt die Standard-Pipeline ihren Vertex-Shader mit `highp` statt `mediump` (`src/scenes/pixelArt/shaderPraezision.ts`).
- Laufanimation als reine Funktion der Simulationsschrittfolge (Bewegungsachse der Schritte statt Positionsvergleich zwischen Renderbildern).
- Vektorpoller unter der eingebackenen Weltschicht nicht mehr gezeichnet; pixelgenaue Prüfung der Chunk-Texturen. Kollision unverändert.
- Messbericht neu gemessen (fünf Profile, darunter WebKit mit DPR 1).

## Unveröffentlicht – GRAFIK-04.2.2 Kartenmodell-Prüfung und GIF-Regression (13.12.2026, 0.9.0-prototype unverändert, Branch claude/grafik-04-2-serienproduktion)
- Serienerzeugung prüft vor jeder Ausgabe, dass `kartenmodell.json` dem kompilierten RenderModel entspricht (`serie/kartenmodell.mjs`).
- Serienregression unterscheidet bei GIFs Pixel-, Verzögerungs- und reine Byteabweichungen (`serie/vergleich.mjs`); Determinismus weiter bytegenau.
- Fünf neue Tests. Seriengrafiken und Geometrie unverändert.

## Unveröffentlicht – GRAFIK-04.1.12 Transaktionale Zielübernahme (13.12.2026, 0.9.0-prototype unverändert)
- `scripts/assets/lib/uebernahme.mjs` neu als Transaktion: Vorprüfung mit Symlink-Ablehnung, Sperrdatei, Staging im Ziel, Sicherung per `rename`, Installation und Wiederherstellung nur exklusiv, Quarantäne mit Eigentumsnachweis (Inode der verlinkten Staging-Datei plus SHA-256), Transaktionsprotokoll.
- Rücksicherung überschreibt und löscht keine fremden Dateien oder Verzeichnisse; unvollständige Rücksicherung erhält Transaktionsordner mit Sicherung und Protokoll.
- Neue Testdatei `tests/unit/assets-uebernahme.test.ts` (19 Tests, systematische Fehler- und Konkurrenzsimulation). Keine Pixeländerung.

## Unveröffentlicht – GRAFIK-06 Startbildschirm mit Weltenauswahl (13.12.2026, 0.9.0-prototype unverändert, Branch claude/grafik-06-startbildschirm)
- Startbildschirm „Grand Math Auto“ mit vier Weltkarten; Welt 1 (Grundwissen 5/6) startet Zahlenheim, Welten 2–4 als deaktivierte Platzhalter „In Arbeit“.
- Pausemenü „Zur Weltenauswahl“: Welt pausiert, Bildschleife schläft, Spielstand bleibt; erneute Wahl setzt dieselbe Instanz fort.
- `#start` steht im DOM vor Spiel und HUD (Tab-Reihenfolge unverändert für das Spiel).
- E2E-Tests für Startbildschirm, Weltwahl, Platzhalter, Rückkehr und erneuten Start; alle E2E-Tests starten über den Startbildschirm. Nicht veröffentlicht.

## Unveröffentlicht – GRAFIK-05.1 Korrekturen Spielintegration (13.12.2026, 0.9.0-prototype unverändert, Branch claude/grafik-05-integration)
- Weltschicht übernimmt Zaun, Stellplätze und Poller aus dem Kartenmodell (GR-45).
- E2: Zoom aus der Höhe des Zeichenpuffers; im Canvas-Renderer Einrasten auf ganze Weltpixel statt Phasers `roundPixels`; Rasternachweis im Zeichenpuffer per E2E (DPR 1/2, WebGL, Canvas). E1 unverändert Standard.
- Auslieferung nur aus `art/atlas/` (C1); vollständiger OFL-Lizenztext im Build, im Menü verlinkt, Buildprüfung.
- Laufanimation nur bei neuem Simulationsschritt (60 Hz Simulation bei 120 Hz Rendering geprüft); Messbericht neu gemessen, frühere E2-Angabe als Messfehler gekennzeichnet.
- Lebenszyklus: Eine vor dem Phaser-Boot beendete Instanz führt kein spätes `create()` mehr aus (doppelte Escape-Registrierung, Commit `5990a8a`). Nicht veröffentlicht.

## Unveröffentlicht – GRAFIK-04.2.1 Geometrie aus dem RenderModel (13.12.2026, 0.9.0-prototype unverändert, Branch claude/grafik-04-2-serienproduktion)
- `scripts/assets/serie/kartenmodell.json`: Auszug des kompilierten RenderModels, deckungsgleich geprüft; Komposition leitet Zäune, Stellplätze und Poller daraus ab.
- Zaun am Kirchplatztor exakt beschnitten, Eckteil neu; Stellplatzmarkierung 32 × 16 je Teil, lückenloser Umriss wie im Modell.
- Neue Tests `assets-serie-geometrie.test.ts`, `assets-kartenmodell.test.ts`; Fahrzeug-Gegentest prüft die konkrete Rahmenabweichung. Nicht freigegeben.

## Unveröffentlicht – GRAFIK-04.1.11 Rücksicherung mit Eigentümerschaft (13.12.2026, 0.9.0-prototype unverändert)
- `scripts/assets/lib/uebernahme.mjs`: Rollback fasst nur nachweislich eigene Dateien an; neue Zieldateien exklusiv per `link()`, vorhandene nur bei unverändertem Zustand ersetzt; konkurrierende Schreiber erkannt.
- Fehler beim Entfernen angelegter Verzeichnisse werden gemeldet (unvollständige Wiederherstellung, Sicherung erhalten, Pfad ausgegeben).
- 60 Asset-Tests (vier neue Gegenproben). Ist-Stand im Styleguide korrigiert. Keine Pixeländerung.

## Unveröffentlicht – GRAFIK-05 Spielintegration Vertikalschnitt (13.12.2026, 0.9.0-prototype unverändert, Branch claude/grafik-05-integration)
- Pixel-Art des westlichen Marktplatzes im Spiel: Weltschicht in den Chunk-Texturen, Sprites für Spielfigur, Herrn Winkel, Frau Bruchmann, Kleinwagen (32 Richtungen) und Brunnen, Porträt von Herrn Winkel im Dialog, Pixel-UI und Titelschrift.
- Auslieferung über Vite-Asset-Importe aus `art/`; Erprobungen T-V32, T-L4/8, E1/E2 nur im Testbuild; Mess- und Screenshotskript `scripts/grafik-05/messen.mjs`; Anleitung MacBook-Vorschau, iPad-Prüfliste, Vorbereitung GRAFIK-06/07.
- Karte, Kollision, Physik, Steuerung, Mathematik und Lesekontexte unverändert. Nicht veröffentlicht.

## Unveröffentlicht – GRAFIK-04.2 Serienproduktion Grundpaket (13.12.2026, 0.9.0-prototype unverändert, Branch claude/grafik-04-2-serienproduktion)
- 182 neue Einzelbilder unter `art/serie/` (Boden, Dächer, Rathaus, Ausstattung, Figuren mit Animationen, 32 Fahrzeugrichtungen in zwei Farben, Frau Bruchmann, UI), Pixelschrift Press Start 2P (OFL) unter `art/schrift/`.
- Serienpipeline `scripts/assets/serie/` (Erzeugung, Regression), `pruefen.mjs --manifest serie`; Kontaktbögen, Animationsvorschauen und Referenzkomposition unter `docs/zahlenheim/grafik-04-2/`.
- Tests `tests/unit/assets-serie.test.ts`. Referenzassets und Palette unverändert. Nicht freigegeben; B-02 offen (Prompt bereitgestellt).

## Unveröffentlicht – GRAFIK-04.1.9 Restbefunde Asset-Pipeline (13.12.2026, 0.9.0-prototype unverändert)
- Dachkantenausnahmen nur für ausdrücklich freigegebene Kompositionen (`freigabe` je Komposition), keine Vererbung; alle zwölf Katalogeinträge weiter exakt nachgemessen.
- Zielübernahme in `scripts/assets/lib/uebernahme.mjs`: exklusive eindeutige temporäre Dateien, nur eigene bereinigt, Rücksicherung unabhängig von Bereinigungsfehlern, Sicherung bei unvollständiger Rücksicherung erhalten und gemeldet; CLI-Testhaken `GMA_ASSET_TEST_UEBERNAHME_FEHLER` entfernt.
- 56 Asset-Tests (neue Gegenproben zu Kompositionen und Übernahme). Keine Pixeländerung.

## Unveröffentlicht – GRAFIK-04.1.7 Asset-Pipeline-Tests verbindlich in der CI (13.12.2026, 0.9.0-prototype unverändert)
- Job `checks` auf `ubuntu-24.04`; Schritt „ImageMagick 6 bereitstellen und prüfen“ (Hauptversion 6, Versionsprotokoll).
- `npm test` mit `GMA_ASSET_TESTS_PFLICHT: '1'`: Asset-Tests werden in der CI nie übersprungen, Pflichttest scheitert ohne ImageMagick 6; lokal ausgewiesener Skip.
- Gate, Ergebnislogik, Schnellpfad, Pages, Browser-Matrix, Zeitlimits und Retries unverändert.

## Unveröffentlicht – GRAFIK-04.1.6 Abschließende technische Nachbesserung Asset-Pipeline (13.12.2026, 0.9.0-prototype unverändert)
- Dachnachbarschaften aus den freigegebenen Kompositionen abgeleitet (`dachBelegung()`, 53 gerichtete Typen des Bäckereidachs); Ausnahmekatalog exakt nach Zellpaar, Achse, Position und Farbpaar, jeder Eintrag pixelgenau nachgemessen, keine automatische Erweiterung.
- `erzeugen.mjs`: Asset-Prüfung im Arbeitsordner vor der Übernahme, Konfliktprüfung der Zielpfade, Übernahme mit Rücksicherung, zuverlässiges Aufräumen; Testhaken für den Übernahmefehler.
- Schattenprüfung mit vollständiger Maske außerhalb des Rahmens; Beschnitt bei Figuren zulässig und ausgewiesen, bei Fahrzeugen und Gebäuden ein Fehler (GR-39).
- Randlinienregel vereinheitlicht: unzulässig ab 8 px und länger als die innere Maximallänge derselben Farbe (0 ohne inneres Vorkommen).
- Prüfregeln in `scripts/assets/lib/regeln.mjs`; `tests/unit/assets-pipeline.test.ts` mit 47 Tests (Gegenproben N01–N04, Porträtgrenzen 15/16/24/25).
- Keine Pixeländerung, keine Änderung unter `.github/`; CI-Integration folgt mit GRAFIK-04.1.7.

## Unveröffentlicht – GRAFIK-04.1.4 Korrekturen Asset-Pipeline nach Codex-Review (13.12.2026, 0.9.0-prototype unverändert)
- R-08 endgültig freigegeben (GR-38).
- Erzeugung nur über `scripts/assets/erzeugen.mjs`: Vorprüfung, isolierter Arbeitsordner, Übernahme erst nach vollständigem Erfolg; `regression.mjs` mit zwei Läufen aus leeren Zielordnern, Vergleich mit dem freigegebenen Bestand, ohne Veränderung eingecheckter Dateien.
- Asset-Prüfung: innere und äußere Grenzen der Kachelgruppen getrennt, Randlinien, Leerzellen Alpha 0, exakte Schattengeometrie, Porträt 16–24 Farben, Bestandsabgleich `art/src/`, Anker mit Begrenzungsrahmen, Nachbarkanten im Dach-Kachelsatz, beschädigte Dateien mit Pfad.
- `tests/unit/assets-pipeline.test.ts`: Regression und 20 Gegenproben als dauerhafte Tests (ohne ImageMagick übersprungen).
- `vorher-nachher.mjs`, `lib/pfade.mjs`; Abgleichbild umbenannt in `r08_abgleich-weltfigur.png`.
- Nicht beauftragte CI-Änderung aus `64bbbdb` zurückgenommen. Alle 22 Produktionsassets bytegleich.

## Unveröffentlicht – GRAFIK-04.1.2 Freigabe Referenzassets (13.12.2026, 0.9.0-prototype unverändert)
- R-01 bis R-07 gestalterisch freigegeben (GR-35); überarbeiteter Stil als Produktionsstandard (GR-36); Assetregister `freigabe` gesetzt.
- R-08 Porträt Herr Winkel fertiggestellt (GR-37): KI-Ausgangsbild abgelegt, skriptgestützt auf 128 × 128 und Palette v2 (18 Farben) gebracht, Vorschauen 1× und 4×, Abgleich mit der Weltfigur; Prüfskript um Farbobergrenze und Einzelpixelprüfung für Porträts erweitert (22 von 22 bestanden).

## Unveröffentlicht – GRAFIK-04.1.1 Nachbesserung Referenzassets (13.12.2026, 0.9.0-prototype unverändert)
- Referenzassets überarbeitet: Ziegeldach (natürliche Ziegelreihen, Verwitterung, Rinne, First; Kachelsatz 80 × 80 mit Flächenvarianten), Asphalt ruhiger, Kleinpflaster unregelmäßig, Marktplatzpflaster kontrastarm, Kleinwagen runder mit glaubwürdigen Radpartien, Spielfigur mit natürlicherer Silhouette, Herr Winkel mit deutlichem Geodreieck.
- Bodenmaterialien je vier Varianten als Kachelgruppe 2 × 2 (vorläufig); Prüfskript um Gruppennaht und Zellregel für Kachelsätze erweitert (21 von 21 bestanden).
- Vorher-nachher-Vergleich, aktualisierter Assetbogen und Referenzkomposition; Nutzungsrechte nach externer Prüfung (OpenAI EU Terms of Use, Fassung 16.01.2026) im Assetregister.
- R-08 Porträt blockiert: Ausgangsdatei nicht übermittelt.
- Keine Spielintegration, kein Anwendungscode geändert.

## Unveröffentlicht – GRAFIK-04.1 Referenzassets (13.12.2026, 0.9.0-prototype unverändert)
Branch `claude/friendly-davinci-neimal`; keine Spielintegration, keine Änderung an Spielcode, Karte, Physik oder Steuerung, keine npm-Abhängigkeit, kein Merge, kein Deployment.
- **Neu:** Asset-Skripte `scripts/assets/` (Erzeugung `grafik-04-1.mjs`, Prüfung `pruefen.mjs`, Palette und Rasterbild in `lib/`; Node.js mit ImageMagick).
- **Neu:** Referenzassets R-01 bis R-07 unter `art/src/` (Satteldach-Kachelsatz, Bäckereidach mit Schornstein und Schatten, Asphalt, Kleinpflaster, Gehweg, Bordstein, Marktpflaster, Kleinwagen r00, Spielfigur, Herr Winkel), Palettendateien `art/palette/`.
- **Neu:** `docs/zahlenheim/grafik-04/` mit 4×-Vorschauen, Referenzkomposition und Assetbogen (R-09), Prüfbericht, Prompt für das Porträt R-08; Assetregister `docs/assets/asset-register.csv`.
- **Dokumentation:** GR-27 bis GR-31 (`DECISIONS.md`); Palette v2 freigegeben, Altstadtgassen in Asphalt, Herkunft des Styleframes; ältere Paletten- und Belagsangaben als historisch gekennzeichnet (`ASSET_PRODUCTION.md`, `STYLE_GUIDE_ZAHLENHEIM.md`, `TASKS.md`, `AGENTS.md`).

## Unveröffentlicht – GRAFIK-03.2 Bildabgleich Styleframe C (13.12.2026, 0.9.0-prototype unverändert)
Branch `claude/friendly-davinci-neimal`; nur Dokumentation und Referenzbilder, keine Produktionsassets, kein Code, kein Merge, kein Deployment.
- **Neu:** `docs/zahlenheim/grafik-02/styleframe-c.png` (Referenz Variante C), `palette-v2-vorschau.png`, `palette-v2-abgleich.png`.
- `ASSET_PRODUCTION.md`: Palette v2 (45 Farben, Ziegel fünfstufig, dunklerer Asphalt, rosa-graubraunes Pflaster, kräftigeres Grün, Akzentblau) mit Messbefunden, Bildbeobachtungen, Festlegungen zu GRAFIK-04.1 und GRAFIK-05.
- `DECISIONS.md` GR-22 bis GR-26; `TASKS.md`, `AGENTS.md`, `STYLE_GUIDE_ZAHLENHEIM.md` angepasst.

## Unveröffentlicht – GRAFIK-03.1 Freigabe der Asset-Produktionsregeln (12.12.2026, 0.9.0-prototype unverändert)
Branch `claude/friendly-davinci-neimal`; nur Dokumentation, keine Assets, kein Code, kein Merge, kein Deployment.
- `ASSET_PRODUCTION.md` freigegeben: AP-E01 bis AP-E10 eingearbeitet, Workflow auf Agenten, Skripte und ChatGPT-Bildgenerierung umgestellt (Registerspalten für Nutzungsrechte), Ziegelrampe vorläufig kräftiger, GRAFIK-04 in 04.1/04.2 geteilt, GRAFIK-05 beschrieben.
- `DECISIONS.md`: AP-E01 bis AP-E10, GR-18 bis GR-21; `TASKS.md`, `AGENTS.md`, `STYLE_GUIDE_ZAHLENHEIM.md` angepasst.
- **Nicht erledigt:** Styleframe C lag nicht vor; Ablage unter `docs/zahlenheim/grafik-02/` und Bildabgleich der Palette ausstehend.

## Unveröffentlicht – GRAFIK-03 Asset-Produktionsregeln (12.12.2026, 0.9.0-prototype unverändert)
Branch `claude/friendly-davinci-neimal`; nur Dokumentation, keine Assets, kein Code, kein Merge, kein Deployment.
- **Neu:** `ASSET_PRODUCTION.md` – Palette (44 Farben + 4 Reserve, HEX-Werte, Rollen), Viertelvarianten per Rampentausch, Raster, Kontur/Licht/Schatten, Materialregeln, Asset-Kategorien mit Maßen, Varianten und Ankern, technische Standards (PNG, Atlas, Phaser, pixelgenaue Darstellung, Budgets, Erprobungen), Workflow mit KI-gestützter Erstellung und Pflicht-Nachbearbeitung, Assetregister, Prüfliste, Assetliste GRAFIK-04.
- **Entscheidungen:** GR-15 (reale Schulgebäude als stilisierte Vorlage), GR-16 (hybride Erstellung), GR-17 (Variante C Zielbild); Vorlage AP-E01 bis AP-E10.
- **Aktualisiert:** `STYLE_GUIDE_ZAHLENHEIM.md`, `DECISIONS.md`, `TASKS.md`, `AGENTS.md`, `DESIGN_SYSTEM.md`, `WORLD_ZAHLENHEIM.md`.

## Unveröffentlicht – GRAFIK-01 Stilkonzept Zahlenheim und Dokumentation Paket 4 (12.12.2026, 0.9.0-prototype unverändert)
Branch `claude/friendly-davinci-neimal`; nur Dokumentation, keine Grafik, kein Code, kein Merge, kein Deployment.
- **Neu:** `STYLE_GUIDE_ZAHLENHEIM.md` – vom Game Director freigegebenes Stilkonzept (GR-01 bis GR-14 in `DECISIONS.md`) und Vorbereitung von GRAFIK-02 (drei Styleframes desselben Kartenausschnitts).
- **Paket 4 dokumentiert:** ZH-24.4 APPROVED, sechs Freigaben des Game Directors, Merge `c4a714c`, Veröffentlichung (Pages-Lauf 49023256099); physische iPad-Abnahme offen (`DECISIONS.md` P4-01 bis P4-10). Merge und Veröffentlichung der Pakete 1–3 (PR #34, `d8f50fe`) nachgetragen.
- **Aktualisiert:** `AGENTS.md`, `DECISIONS.md`, `TASKS.md`, `DESIGN_SYSTEM.md`, `WORLD_ZAHLENHEIM.md`.

## Unveröffentlicht – Nachbesserung nach ZH-24.3, ZH-R26 und ZH-R27 (12.12.2026, 0.9.0-prototype unverändert)
Branch `feature/zahlenheim-characters`, Draft-PR #36; Review ZH-24.3 (Codex): CHANGES REQUESTED zu HEAD `8220379`. Nicht gemergt, nicht deployed; gezieltes Nachreview (ZH-24.4) ausstehend. Festlegungen: `DECISIONS.md` ZD-41, ZD-42. Keine Änderung an Fahrzeugphysik, Steuerung, Kartengeometrie, Charaktergrafiken, CI oder Konzepten.
- **ZH-R26 (P2):** Die Regel `#hud button { touch-action: none }` sperrte Pinch und Scrollen auch ab Schaltflächen in Menü, Charakterdialog und Aufgabenoverlay. Die Sperre gilt jetzt nur für Menüknopf, Fahrzeug-/Aktionstasten und Joystick. Nachweis mit echten CDP-Gesten (Pinch ab „Weiterspielen“, „Schließen“ und Tastaturtaste, Scrollen ab Aufgabentaste bei 850 × 375 px) und Negativkontrollen mit dem alten CSS.
- **ZH-R27 (P3):** iPad-Checkliste berichtigt (Pinch in Lesekontexten erwünscht), ältere WebKit-Angaben in der PR-Beschreibung als historisch gekennzeichnet, Overlay-Test prüft die Sperre der Spielwelt nach dem Schließen (CDP-Rücksetzung nur im Test, keine Aussage über Safari).
- **Tests und Nachweise:** `TESTING.md`, Abschnitt „ZH-24.3 Nachbesserung“.

## Unveröffentlicht – Nachbesserung nach ZH-24.2, ZH-R23 bis ZH-R25 (12.12.2026, 0.9.0-prototype unverändert)
Branch `feature/zahlenheim-characters`, Draft-PR #36; Review ZH-24.2 (Codex): CHANGES REQUESTED zu HEAD `7e8194f`. Nicht gemergt, nicht deployed; gezieltes Nachreview (ZH-24.3) ausstehend. Festlegungen: `DECISIONS.md` ZD-38 bis ZD-40. Keine Änderung an Fahrzeugphysik, Steuerung, Kartengeometrie, Charaktergrafiken oder CI.
- **ZH-R23 (P2):** Pinch ist in Menü, Charakterdialogen und Aufgabenoverlay möglich; die Zoom-Sperre gilt nur noch für Spielwelt und Spielsteuerung. Ursache: `touch-action: none` auf `html`/`body`, `maximum-scale`/`user-scalable=no` im Viewport-Meta und `pan-y` an den Lesekontexten. Das Viewport-Meta lautet jetzt `width=device-width, initial-scale=1.0, viewport-fit=cover`. Nachweis mit echten Zweifingergesten im Chromium-Mobilkontext (`pinch-cdp.spec.ts`), mit Positivkontrollen und Negativkontrollen; Wirkung auf iPadOS nur physisch prüfbar.
- **ZH-R24 (P3):** Der Doppeltipp-Schutz prüft den Abstand Start→Ende auch ohne `touchmove` (Reviewfall 150 px); der CDP-Zweifingertest bestätigt die erwartete Zahl beendeter Berührungen.
- **ZH-R25 (P3):** Widerspruch zur lokalen WebKit-Ausführung in `TESTING.md` berichtigt; CI-Nachweis des aktuellen Heads steht in der PR-Beschreibung, nicht in einem zusätzlichen Dokumentationscommit.
- **Tests und Nachweise:** `TESTING.md`, Abschnitt „ZH-24.2 Nachbesserung“.

## Unveröffentlicht – Nachbesserung nach ZH-24.1, ZH-R18 bis ZH-R22 (12.12.2026, 0.9.0-prototype unverändert)
Branch `feature/zahlenheim-characters`, Draft-PR #36; Review ZH-24.1 (Codex): CHANGES REQUESTED zu HEAD `d09c60f`. Nicht gemergt, nicht deployed; gezieltes Nachreview ausstehend. Festlegungen: `DECISIONS.md` ZD-33 bis ZD-37. Tastenbelegung, Haltezeit (0,3 s), Rückwärtsgeschwindigkeit, Fahrzeugphysik, Kartengeometrie und Charaktergrafiken unverändert.
- **ZH-R18 (P2):** Die Rückwärts-Haltezeit beginnt nach jeder vollständigen Freigabe von L neu, auch bei Loslassen und Neudrücken zwischen zwei Schritten, Pause und Reset (`GameCore.lastBrakeReleaseCount`).
- **ZH-R19 (P2):** Bei geringer Höhe (≤ 520 px) stehen Menü und Minimap nebeneinander und die Aktionstasten sind 44 px hoch; bei 568 × 320 traf ein Tipp auf „Menü“ vorher E (Aussteigen). E2E über neun Querformatgrößen mit Rechtecken, Hit-Tests und Tippen.
- **ZH-R20 (P3):** Der Doppeltipp-Abbruch greift nur bei zusammengehörigen Einfingertipps auf demselben Bedienelement (Position, Bewegung, Dauer, weitere Finger); das HUD beschriftet die Aktionstasten um, statt ihre Teilelemente zu ersetzen (sonst erreichte `touchend` den Schutz nicht).
- **ZH-R21 (P3):** Die Viewport-Rückstellung erhält alle Direktiven (`viewport-fit=cover`), prüft die Anfangsskalierung, ist auf drei erfolglose Versuche begrenzt und ruht in Lesekontexten; Pinch-Gesten werden dort nicht mehr unterdrückt. Die Wirkung auf einem echten iPad bleibt **nicht nachgewiesen** (physischer iPad-Test erforderlich).
- **ZH-R22 (P3):** Dokumentationsberichtigungen (Snapshot-Feld, Diedorf = 33 Collider, Implementierungsstatus, negative Geschwindigkeit in ZD-30, Testkommentar, CI-Nachweise).
- **Tests und Nachweise:** `TESTING.md`, Abschnitt „ZH-24.1 Nachbesserung“.

## Unveröffentlicht – EXT-01 Rückwärtsgang (ZH-R15) und Korrekturen zu den Issues #26 und #35 (12.12.2026, 0.9.0-prototype unverändert)
Branch `feature/zahlenheim-characters`, Draft-PR #36 (Basis HEAD `9252bb6`). Nicht gemergt, nicht deployed; gezieltes Nachreview (ZH-24.1, Codex) ausstehend. Festlegungen: `DECISIONS.md` ZD-30 bis ZD-32.
- **EXT-01 (ZH-R15, Beschluss Game Director):** Fahrzeugsteuerung mit drei Aktionstasten: **P** beschleunigt, **L** bremst und fährt nach dem Stillstand bei weiterem Halten (0,3 s) rückwärts (begrenzt auf `maxReverse` 90 px/s, vorhandene Physik, keine neuen Parameter), **E** steigt aus (nur bei Stillstand und freiem Ausstieg). Joystick lenkt wie bisher; zu Fuß unverändert. Bremse hat Vorrang vor Vorwärtsgas. Schutz vor alten Eingabezuständen: beim Einsteigen gehaltenes L bleibt gesperrt, bis es einmal losgelassen wurde; E nur als Flanke und nie im Einsteigeschritt; Pause und Reset lösen alle Tasten. Touch (dritte Aktionstaste im HUD, Reihenfolge E, P, L; kompaktere Tasten bei geringer Höhe) und Tastatur (`E`). Messreihe mit 223 Anfahrten wiederholt: alle 203 Sperrenkontakte (darunter die 16 bisher blockierten) mit realen Spielinputs lösbar. Ändert die Steuerung des Prototyps im Fahrzeug (L steigt nicht mehr aus).
- **Issue #26:** Der Abbruchdialog der Mission lag auf dem iPad hinter dem Antwortbereich (haftender Bereich mit `z-index: 1` gegen den Dialog ohne `z-index`). Behoben durch `isolation: isolate` am Panel und `z-index: 2` am Dialog; Regressionstest messen die tatsächliche Stapelreihenfolge (Chromium und WebKit).
- **Issue #35:** Schutzmaßnahmen gegen ungewollten Zoom (`src/ui/zoomGuard.ts`: Pinch-Gesten und Doppeltipp auf der Spielsteuerung abbrechen, Viewport bei bleibender Vergrößerung zurücksetzen; `touch-action: manipulation` im Aufgabenoverlay). Die Wirkung auf einem echten iPad ist **nicht nachgewiesen**, der physische iPad-Test ist erforderlich.
- **Tests und Nachweise:** `TESTING.md`, Abschnitt „EXT-01 und Issues #26/#35“.

## Unveröffentlicht – Lehrkraft-Integration Zahlenheim: Nachbesserung nach ZH-24, ZH-R13 bis ZH-R17 (12.12.2026, 0.9.0-prototype unverändert)
Branch `feature/zahlenheim-characters`, Draft-PR #36; Review ZH-24 (Codex): CHANGES REQUESTED zu HEAD `8c902ba`. Nicht gemergt, nicht deployed; gezieltes Nachreview ausstehend. Festlegungen: `DECISIONS.md` ZD-26 bis ZD-29.
- **Behoben (ZH-R13, P1):** Die weiche Auflösung konnte das Fahrzeug in einen harten Collider drücken (Fall Frau Kubik). Neu: Endposenprüfung gegen harte Collider und Sperren (`settleAfterSoft`, `vehiclePenetrates`, `POSE_EPSILON`), Rückfall auf die gültige Pose vor dem Schritt. Harte Physik bei reinem Hartkontakt bitgleich.
- **Behoben (ZH-R14, P2, nur Tests):** Abnahmetests laufen auf der Registerkarte mit acht aktiven Sperren; Korridorwände und Negativkontrollen in den wirksamen Mengen (`tests/unit/world/zahlenheimKarten.ts`); geprüft: Straßenüberlappung, 14 Ausfahrten, genau neun Wendeflächen.
- **Befund (ZH-R15, P2; am Stand `9252bb6`, inzwischen behoben, siehe oben „EXT-01“):** Mit realen Spielinputs blieben 16 von 203 Sperrenkontakten blockiert (13 in Engstellen, 3 bei Anfahrt auf eine Sperrenecke); kein Rückwärtsgang.
- **Behoben (ZH-R16, P3):** `validateCharacterCatalog` meldet Lücken in dünn besetzten Listen mit Index.
- **Berichtigt (ZH-R17, P3):** Rückwärtsfahrt als Eigenschaft der Physik-API (nicht der Spielinputs) dokumentiert, „AK-23-2 unverändert grün“ auf die Registerkarte bezogen, Implementierungsstatus und Testzahlen berichtigt; ältere Hinweise „Bekannt, nicht umgesetzt“ als historisch gekennzeichnet.
- **Unverändert:** Grafik, Kartengeometrie, Spielmechanik, Abhängigkeiten, CI.
- **Tests:** Ergebnisse, Negativkontrollen und Nachweise am HEAD `8c902ba`: `TESTING.md`, Abschnitt „ZH-24-Nachbesserung“.

## Unveröffentlicht – Lehrkraft-Integration Zahlenheim: ZH-23 H-1 Fahrzeuge stoppen vor Lehrkräften (12.12.2026, 0.9.0-prototype unverändert)
Branch `feature/zahlenheim-characters`; Draft-PR, nicht gemergt, nicht deployed, unabhängiges Gesamtreview (ZH-24) ausstehend. Konzept: `INTEGRATION_LEHRKRAEFTE.md`, Abschnitt 12; Entscheidungen: `DECISIONS.md` ZD-22 bis ZD-25.
- **Neu:** weiche Sperren (16 × 16 px) an den acht Lehrkraftpositionen, nur im Fahrzeugkanal, abgeleitet aus den Anbieterpositionen (`src/world/softBarrier.ts`, `deriveTeacherBarriers`); `stepVehicle` erhält den optionalen Parameter `soft`: Herausschieben ohne Durchdringung, Stopp bei Fahrt gegen die Sperre, kein Rückprall (Grenzwert 0 px/s), keine Drehung, kein Schaden, keine Bestrafung. `WorldMap.vehicleHard`, `vehicleSoft`, `figureBarriers`; Hilfsfunktionen `vehicleHardColliders`, `vehicleSoftColliders`.
- **Unverändert:** harte Kollisionsantwort bei statischen Hindernissen (Rückprall, bitgleich getestet), Fußgängerkanal (441 Collider), Interaktion, Minimap, vorläufige Figuren, Kartengeometrie, Diedorf (keine Sperren), CI.
- **Kollisionsmengen:** Fahrzeugkanal 460 harte + 8 weiche (Gesamtsatz 468 für Analysen), Fußgängerkanal 441.
- **Tests:** `tests/unit/world/zahlenheim-h1.test.ts` (20), E2E-Ergänzung in `tests/e2e/cross/zahlenheim-lehrkraefte.spec.ts` (4 je Projekt); Ergebnisse und Negativkontrollen: `TESTING.md`.
- **Nicht umgesetzt:** Wiederverwendung für Fußgänger nur vorbereitet (Kanalliste), nicht verdrahtet; kein automatischer Verkehr.

## Unveröffentlicht – Lehrkraft-Integration Zahlenheim: ZH-22 Lehrkraftfiguren und Idle-Animation (12.12.2026, 0.9.0-prototype unverändert)
Branch `feature/zahlenheim-characters`; nicht gemergt, nicht deployed, nicht unabhängig geprüft; gestalterische Abnahme ausstehend. Konzept: `INTEGRATION_LEHRKRAEFTE.md`, Abschnitt 11.
- **Neu:** acht individuelle Lehrkraftfiguren (vorläufige Vektorgrafik nach G8 aus dem Charakterkatalog: Form des Kennzeichens je Lehrkraft, Farbe zusätzlich; keine Assets, Z50 bleibt Ziel) als Szenenobjekte in Tiefe 4 mit deterministischer Idle-Animation (Atmung, Pendeln, Lidschlag) aus den Simulationsschritten; sie steht bei Pause, Dialog und Overlay still. Neu: `src/characters/figure.ts`, `src/characters/figureSvg.ts`, `src/scenes/teacherFigure.ts`; Abnahme-Übersicht `docs/zahlenheim/zh22-lehrkraefte-uebersicht.{png,svg}`.
- **Geändert:** Die gebackenen Lehrkraftmarker sind aus dem Darstellungsmodell entfernt (Markerelemente 63 → 39); der Entwickler-Planexport (`planSvg`) zeigt die Lehrkraftorte weiter (Option `teacherPlaces`). Snapshot-Feld `figures` im Testbuild.
- **Unverändert:** Kartengeometrie, Kollision, Rendering-Architektur (Chunk-Renderer, Cache-Budgets), Diedorf, Minimap-Regeln (ZH-21), Dialoge, keine neuen Abhängigkeiten.
- **Tests:** `tests/unit/characters-figure.test.ts` (15, davon 1 übersprungen: optionale Übersichtsausgabe), Ergänzungen in `tests/unit/world/zahlenheim-lehrkraefte.test.ts` und `zahlenheim-bebauung.test.ts`, E2E-Ergänzung in `tests/e2e/cross/zahlenheim-lehrkraefte.spec.ts`; Ergebnisse und Negativkontrollen: `TESTING.md`.
- **Bekannt, nicht umgesetzt (historischer Stand zu ZH-22; H-1 ist inzwischen mit ZH-23 umgesetzt):** H-1 und E2E-Gesamtprüfung (ZH-23). Zwischenstand weiterhin nicht deploybar.

## Unveröffentlicht – Lehrkraft-Integration Zahlenheim: ZH-21 Minimap-Sichtbarkeit (12.12.2026, 0.9.0-prototype unverändert)
Branch `feature/zahlenheim-characters`; nicht gemergt, nicht deployed, nicht unabhängig geprüft. Konzept: `INTEGRATION_LEHRKRAEFTE.md`, Abschnitt 10.
- **Neu:** `GameCore.isRevealed(provider)` (reiner Lesezustand: `!concealed` oder erstes Gespräch geführt); Minimap zeichnet nur aufgedeckte Anbieter, die acht Lehrkräfte von Zahlenheim erscheinen erst nach dem ersten Gespräch mit der jeweiligen Lehrkraft; E2E-Snapshot-Feld `revealedProviderIds` (nur Testbuild).
- **Unverändert:** Ansprechbarkeit, Interaktionsziel und Aktionstasten (unabhängig von der Sichtbarkeit), reine Charakterdialoge (G9), Figuren in der Welt, Diedorf (Fixture ohne `concealed` bleibt von Beginn an sichtbar), Kollision und Chunk-Renderer.
- **Tests:** `tests/unit/lehrkraft-sichtbarkeit.test.ts` (11), E2E-Ergänzung in `tests/e2e/cross/zahlenheim-lehrkraefte.spec.ts` (2 je Projekt); Ergebnisse und Negativkontrollen: `TESTING.md`.
- **Bekannt, nicht umgesetzt (historischer Stand zu ZH-21; ZH-22 und ZH-23 sind inzwischen umgesetzt):** gebackene Lehrkraftmarker und Figurdarstellung (ZH-22), H-1 (ZH-23). Zwischenstand weiterhin nicht deploybar.

## Unveröffentlicht – Lehrkraft-Integration Zahlenheim: ZH-19 Konzept, ZH-20 Charakterkatalog und Provider-Ableitung (11.12.2026, 0.9.0-prototype unverändert)
Branch `feature/zahlenheim-characters`; nicht gemergt, nicht deployed, nicht unabhängig geprüft. Entscheidungen G1–G11: `DECISIONS.md`; Konzept: `INTEGRATION_LEHRKRAEFTE.md`.
- **Neu (ZH-20):** weltunabhängiger Charakterkatalog `src/characters/` (acht Lehrkräfte von Zahlenheim: Kennung, Name, Begrüßung, Eigenart, Platzhalter-Aussehen; **keine Koordinaten, keine Spezialgebiete**) mit Strukturprüfung; Ableitung der Anbieter aus den Orten der Art `lehrkraft` im Weltcompiler (`compileWorldSpec`, `analyzeWorldSpec`, `validateWorldSpec`, `loadWorld` mit optionalem Katalog; `src/world/spec/teachers.ts`). Der Standort bleibt allein in `places`; die Spec trägt keine eigenen Anbieter. Zahlenheim lädt mit dem Katalog; die acht Lehrkräfte sind ansprechbar (Dialog mit Name und Begrüßung, „Neu entdeckt!“ bei der ersten Begegnung).
- **Geändert:** `Provider.offer` ist optional (Anbieter ohne Angebot, G9); neu `Provider.concealed` (für ZH-21). Das HUD blendet den Angebotsblock aus, wenn es weder Missionsdefinition noch Vorschau gibt. Strukturprüfung: Angebot nur noch prüfpflichtig, wenn vorhanden (dann unverändert streng).
- **Validierung:** fehlender, unbekannter oder doppelter Verweis `ref`, ungültiger Katalog und ID-Kollisionen mit manuellen Anbietern ergeben kontrollierte Fehlermeldungen; abgeleitete Anbieter durchlaufen die Anbieterprüfungen (Weltgrenzen, Kollision, eindeutige IDs).
- **Tests:** `tests/unit/characters.test.ts`, `tests/unit/world/zahlenheim-lehrkraefte.test.ts`, E2E `tests/e2e/cross/zahlenheim-lehrkraefte.spec.ts`; Anpassungen in `providers.test.ts` (optionales Angebot) und `worldspec.test.ts` (Testname). Ergebnisse: `TESTING.md`.
- **Dokumentation:** `INTEGRATION_LEHRKRAEFTE.md` (neu), `DECISIONS.md` (G1–G11, ZD-18 bis ZD-21), `TASKS.md` (ZH-19 bis ZH-24), `ARCHITECTURE.md`, `TESTING.md`, `AGENTS.md` (Ist-Stand).
- **Bekannt, nicht umgesetzt (historischer Stand zu ZH-20; ZH-21 bis ZH-23 sind inzwischen umgesetzt):** Die Lehrkräfte erscheinen nach ZH-20 noch als Standardanbieter in Minimap und Szene (Sichtbarkeitsregeln ZH-21, Figuren ZH-22, Fahrzeugverhalten H-1 ZH-23); die gebackenen Lehrkraftmarker bleiben bis ZH-22 bestehen. Begrüßungen und Kennzeichen sind Entwürfe (G2). Der Zwischenstand ist nicht deploybar.

## Unveröffentlicht – Zahlenheim Paket 3: Letzter Restbefund ZH-R06 (11.12.2026, 0.9.0-prototype unverändert)
- **ZH-R06 (Poller-Grundrisse):** Die Vorabprüfung `budget.ts` prüft jetzt den vollständigen geplanten Grundriss jeder Poller-Linie gegen die Weltgrenzen, bevor `deriveGeometry` läuft: Sperrlinie mit tatsächlicher Dicke sowie erster und letzter Poller samt halber Kantenlänge (sie bestimmen die Ausdehnung der gesamten Reihe). Die Formeln stehen einmalig in `derive.ts` (`barrierPostRect`, `barrierLineRect`) und werden von Ableitung und Vorabprüfung gemeinsam genutzt. Fehler nennen Objekt-ID und Feldpfad, z. B. `rep liegt nicht vollständig innerhalb der Karte (barriers[0] (Sperrlinie): …)`. Mengen- und Indexbudgets unverändert. Keine Änderung an Kartendaten, Physik, Spatial Index, Rendering, Abhängigkeiten, CI.

## Unveröffentlicht – Zahlenheim Paket 3: Abschließende Korrekturen ZH-R01, ZH-R06, ZH-R12 (11.12.2026, 0.9.0-prototype unverändert)
Nachreview (Codex, CHANGES REQUESTED, geprüfter HEAD `8a668be`): nur diese drei Restbefunde; Kartengeometrie, Spielphysik, Spatial Index, Abhängigkeiten und CI unverändert.
- **ZH-R01:** Der Wendekorridor-Nachweis arbeitet ohne den zusätzlichen 24-px-Saum: zulässig ist exakt Straße ∪ Wendefläche. Die Fahrt beginnt 96 px vor dem Straßenende (Plan bei R = 28, Tempo 40 px/s); nach jedem Physikschritt prüft eine unabhängige Geometrieprüfung alle drei Fahrzeug-Kollisionskreise gegen das Komplement der zulässigen Fläche. Alle neun Wenden bestehen; Einfahrt, Kursumkehr, kontaktfreie Rückfahrt, Endkurs und Blockade-Negativkontrollen bleiben. Neu: je Fläche eine Negativkontrolle „kollisionsfreie, aber außerhalb der Fahrfläche verlaufende Spur wird erkannt“.
- **ZH-R06:** Neue Vorabprüfung `src/world/spec/budget.ts` vor jeder Ableitung (Reihenfolge: Struktur → Werte/Weltgrenzen/Mengen/Indexaufwand → Ableitung → Index → Semantik). Poller: `postSize` 1–64 px, `gap` ≥ 1 px, Endpunkte in der Karte, tatsächliche Lücke ≥ 20 px (arithmetisch über `planBarrier`, ohne Erzeugung), Obergrenzen 20 000 Poller je Karte und je Linie aus Weltmaß und Mindestlücke; alle Rechtecke (Gebäude, Gelände, Hindernisse, Ausstattung samt Collider, Straßen, Plätze, Grundstücke, Wendeflächen) müssen vor dem Indexaufbau in der Karte liegen; Indexaufwand ≤ 1 Mio. Zelleneinträge. Beide reproduzierten Fälle (`postSize = gap = 1e-300`; Gebäude 1.000.000 × 1.000.000 px) liefern in Millisekunden kontrollierte Fehler mit Objekt-ID und Feldpfad; `deriveGeometry`, Indexaufbau und Darstellungsmodell werden nachweislich nicht aufgerufen.
- **ZH-R12:** Fahrtstatistik in `scripts/lib/fahrt-statistik.mjs`: Vorprobe, Nachprobe und Endprobe laufen über eine Probenliste (keine Doppelzählung); Höchstgeschwindigkeit und Weg ergeben sich aus allen Proben. Reproduzierbarer Test für das Ende der Zeitschleife direkt nach der Aufnahme. Fahrtprotokoll und Fahrtaufnahme unter `docs/zahlenheim/` neu erzeugt.

## Unveröffentlicht – Zahlenheim Paket 3: Korrekturen ZH-R01 bis ZH-R11 (11.12.2026, 0.9.0-prototype unverändert)
Auftrag: Korrekturliste ZH-R01 bis ZH-R11 (P2: R01–R08, P3: R09–R11). Der Volltext des zugrunde liegenden Reviews lag nicht vor; die Punkte wurden aus Code, Tests und Screenshots abgeleitet (Annahmen in DECISIONS.md ZD-13). Ergänzungsauftrag (Integration in PR #34, Entscheidungen des Game Directors siehe DECISIONS.md ZD-17): zusätzliche Abnahmenachweise, Audio-Deaktivierung, Brückenstraßen-Geometrie, Messwerte und Fahrtaufnahme. Nicht freigegeben: kein unabhängiges Review dieser Korrekturen, keine fachliche Abnahme, kein physischer iPad-Test, WebKit lokal nicht ausgeführt, nicht deployed.
- **ZH-R01:** Wendeflächen-Tests waren wirkungslos (der „Ausgang“ lag vor dem Start; schon Geradeausfahrt bestand). Neu: Start 64 px vor dem Straßenende, Ausgang 204 px dahinter, geplante Wende (`planEscape`, Radien 28 und 32 px) mit Replay in der echten Fahrphysik, Kollisionsfreiheit und geforderter Kursumkehr; ausdrückliche Tabelle Wendefläche ↔ Straße (9 Zeilen, Vollständigkeitsprüfung). Zusätzlich je Wendefläche ein **Wendekorridor-Replay** (Straße ∪ Wendefläche + 24 px Saum, alles andere gesperrt): tatsächliche Einfahrt, Kursumkehr in der Fläche, entgegengesetzter Endkurs, Gesamtkursänderung > 3,0 rad, null Kollisionsschritte, **Negativkontrolle** mit 80×80-Blocker je Fläche. **Brückenstraße (Entscheidung des Game Directors: Verkleinerung des Nachbargrundstücks erlaubt):** Grundstück `lot-nw-sued-west` von 352/1584/416×160 auf 480/1584/288×160 verkleinert, Wendefläche auf 128 × 224 (y 1648–1872) vergrößert, `sperre-west` bleibt 48 px dick, reicht aber über die Wendeflächenhöhe (304/1648/48×224), Nordabschluss `sperre-west-nord` (352/1632/128×16). Die zeitweise erwogene 16-px-Westsperre ist **verworfen** (sie öffnete das Ufer für Fahrzeuge). Nachweis der Sperrwirkung: Anfahrten bei Höchsttempo (260 px/s) aus 5 Startpunkten × 5 Kursen, Eindringtiefe < 0,01 px, Fahrzeug und Spielfigur bleiben östlich/südlich der Sperre; Stabilitätstest über 16 Start-/Radiusvarianten (≥ 14 sauber, R = 36 geplant); Negativkontrolle mit der früheren Geometrie (kein Plan bei R = 32). Der einfache Verfolgungsregler wendet im Wendekorridor in allen neun Flächen bei R = 28 sauber.
- **ZH-R02:** Der Spielerstart (2720, 2040) lag im Marktstand. Südreihe der Marktstände neu angeordnet (6 Stände), 48-px-Freihaltebereich um den Spielerstart (Validator `PLAYER_START_CLEARANCE`). Massive Ausstattung kollidiert jetzt über passende Collider (neues Feld `decorations[].collider`; Kanal `beide` für Bäume [Stamm], Sträucher, Laternen, Bänke, Marktstände, Brunnen, Blumenkübel, Container, Paletten, Hecken, Schaukel, Rutsche, Wippe, Klettergerüst, Zapfsäulen; durchgehbar bleiben Tore, Liegen, Fahrradständer, Sandkasten, Tankdach). Collider insgesamt 440 (vorher 175).
- **ZH-R03:** Das Freibadbecken war nur Darstellung. Jetzt physisches Objekt `freibad-becken` (Prop `water`, Kanal `beide`, 448 × 228 px); Rand und Bahnen werden daraus abgeleitet; Validator verlangt für Plätze mit Oberfläche `bad` ein vollständig enthaltenes Becken.
- **ZH-R04:** Die Spielfeldmarkierungen lagen in der Schicht `marking` unter dem Rasen (unsichtbar) und fehlten auf dem Trainingsfeld ganz. Jetzt Schicht `plaza` nach der Rasenfläche, auch für das Trainingsfeld (vereinfacht); Test prüft die Reihenfolge. **Nachtrag:** Der Mittelkreis wurde in Spielansicht (`chunkPainter`: `fill()` trotz `noFill`) und Plan-Export (`planSvg`: Füllfarbe trotz `noFill`) trotzdem gefüllt gezeichnet; beides korrigiert. Tests prüfen Darstellungsmodell, Painter-Aufrufe (nur `stroke()`, nie `fill()` für den Kreis) und SVG (`fill="none"`) – Negativkontrolle belegt, dass sie ohne die Korrektur scheitern.
- **ZH-R05:** Eigener Ort `Laboreingang` (neue Ortsart `missionsort`, Ref `laboreingang-geheimlabor`) im Bibliotheksgarten hinter der Stadtbibliothek (1992, 744), getrennt vom besonderen Ort „Geheimes Forschungslabor“ in der Waldlichtung; erreichbar, mit Türmarkierung. Zielkonzept (K-S): Interaktion/Rätsel bleiben **nicht implementiert**. Zahl der Orte jetzt 21.
- **ZH-R06:** WorldSpec-Validator abgesichert: unbekannte Top-Level-Felder, Weltgröße ≤ 20 000, ganzzahliges Raster, Randdicke, Dekorations-Collider, Ausstattung nicht auf festen Flächen/Props/Poller-Linien, Straßen/Plätze/Grundstücke/Gebäude/Wendeflächen nicht auf festen Flächen, Parkplatzposen kollisionsfrei, Wasser-Kanal, Bad ohne Becken, Orte im Fußgänger-Collider, doppelte Referenzen; `analyzeWorldSpec` wirft nie. **Nachtrag:** `providers: [null]` scheiterte erst spät in der Ableitung (jetzt Strukturprüfung der Anbieter); zwei Gebäude mit verschiedenen IDs und identischem Grundriss (oder teilweise überlappend) wurden nicht erkannt (neu: Gebäude-Überlappungsprüfung, Angrenzen bleibt zulässig); extreme Größenwerte wie 1e300 brauchten bis zu 12 s (neu: Koordinaten und Maße höchstens ±1 000 000 px). Alle fünf ursprünglichen Negativfälle liefern jetzt kontrollierte Kartenfehler (`validator-negativfaelle.test.ts`).
- **ZH-R07:** `diedorf-test.json` liegt jetzt unter `src/testing/fixtures/` und wird nur noch vom E2E-Build eingebunden; das Produktionsregister enthält nur `zahlenheim`. `verify-prod-build.mjs` und `prod.spec.ts` prüfen „Diedorf“/„diedorf“ als verbotene Marker; im Produktions-Bundle kommt es nicht mehr vor.
- **ZH-R08:** Phaser-Audio ist vorläufig vollständig deaktiviert (`audio: { noAudio: true }` in `src/app.ts`; das Spiel hat keine Audiofunktion, Wiedereinführung mit der späteren Audioimplementierung). Die frühere Fehlerduldung für WebKit ist **entfernt**; der Teardown-Test (`worlds.spec.ts`) verlangt in jedem Browser eine leere Fehlerliste, prüft **0 erzeugte AudioContexts** (Proxy-Sonde, Kontrolltest zählt einen absichtlich erzeugten Kontext) und misst nach Neustart und Zerstören am **alten Texture-Manager** und an den alten Canvas-Rückseiten: 12 → 0 Chunk-Texturen, 12 → 0 belegte Canvas. Negativkontrolle: mit `noAudio: false` schlägt der Test fehl (AudioContext = 1). Die ursprüngliche Herkunft des WebKit-Audiofehlers wurde nicht nachgewiesen; mit deaktivierter Audioinitialisierung tritt die Fehlerquelle nicht mehr auf. WebKit lokal nicht ausgeführt (nur CI mit `GMA_WEBKIT=1`).
- **ZH-R09:** Die Karten-Rückfallmeldung nannte fest „Diedorf (Testkarte)“; sie nennt jetzt die tatsächlich geladene Welt (`MapEntry.label`).
- **ZH-R10:** `peakResident` war durch die Obergrenze gedeckelt. Neu `peakWanted`, `peakVisible`, `peakBeforeEviction`; Scan über die ganze Karte für sechs Darstellungsgrößen (bis 5120 × 2880) belegt: Bedarf bleibt unter der Obergrenze von 12; E2E und `measure-zahlenheim.mjs` melden die Werte. **Nachtrag:** Gegenprobe für voller Cache + Kamerasprung + Vorladebereich über dem Limit (`chunks.test.ts`, Zählung über Bake-/Evict-Rückrufe) sowie im Browser: neu `peakLiveTextures` (höchste Zahl gleichzeitig vorhandener Chunk-Texturen einschließlich der vorübergehenden Allokation vor der Verdrängung). Gemessen: **13 gleichzeitige Texturen bei Obergrenze 12** (≈ 52,2 MiB berechnet statt 48,2 MiB).
- **ZH-R11:** Spielplatz (Schaukel, Rutsche, Wippe, Klettergerüst, Sandkasten, Bänke) und Tankstelle (Shop, Asphaltvorfeld, Tankdach, zwei Zapfsäulen) grafisch vervollständigt; Grundstück Tankstelle 672 × 176 mit Shop 224 × 80 (einzige Ausnahme von „Grundriss = Grundstück“).
- **Abnahmenachweise (R02/R03):** `zahlenheim-abnahme.test.ts` – Spielerstart in acht Richtungen frei; Brunnen und vier Container von allen Seiten mit Spielfigur (Vollgeschwindigkeit) und Fahrzeug (Vollgas) nicht durchquerbar (gegen die Kollisionsfläche `collider`); Freibadbecken von allen vier Seiten nicht begehbar, Umgang begehbar; 21 Orte exakt (8- und 4-px-Raster) erreichbar; 14 Fahrzeugspawns mit kontaktfreier Ausfahrt (Plan + Replay); 19 Fußgängertore passierbar (beide Richtungen), Fahrzeuge bei Höchsttempo an jeder Sperrlinie aufgehalten; die bestehenden Tests zu den drei Altstadtrouten und zu den autofreien Bereichen (Rammtests) laufen unverändert.
- **Performance und Fahrtaufnahme:** `zahlenheim-messung.test.ts` (Kompilierzeit, Collider je Kanal, Kollisionsabfragen; Ausgabe mit `GMA_MEASURE=1`), Gehzeit in der Spielerphysik und Fahrzeit in der Fahrphysik (West–Ost), `scripts/zahlenheim-fahrt.mjs` und Aufnahme `docs/zahlenheim/paket3-24-fahrt.png` mit Messprotokoll `paket3-24-fahrt.json` (Fahrzeugmodus aktiv, Fahrzeug aus dem Stand beschleunigt, Geschwindigkeit protokolliert). Alle Screenshots und der Gesamtplan wurden vom finalen Kartenstand neu erzeugt. Messwerte: TESTING.md.
- **Tests:** 1063 Unit-Tests bestanden (2 übersprungen), Typecheck, Produktions- und E2E-Build, `verify-prod-build`; Chromium-E2E `worlds`/`prod` 50 von 50 (Desktop, iPad-Emulation). Ausstattung jetzt 279 Objekte (156 Laternen, 66 Bäume, 12 Bänke, 6 Marktstände u. a.). Die Aussagen „306 Ausstattungsobjekte“, „reine Darstellung“ und „175 Collider“ in den älteren Einträgen gelten für den Stand vor diesen Korrekturen.

## Unveröffentlicht – Zahlenheim Paket 3: Bebauung, Landmarken, Orte (11.12.2026, 0.9.0-prototype unverändert)
- **Neu:** vollständige Bebauung Zahlenheims. Alle 73 Grundstücke tragen ein Gebäude aus 26 wiederverwendbaren Gebäudemodulen; Landmarken sind individuell erkennbar und beschriftet (Rathaus mit Walmdach, Turm, Uhr und Fahne; Kirche mit Turm, Uhr und Kreuz; Schule, Stadtbibliothek, Supermarkt, Baumarkt, Tankstelle, Autowerkstatt, Alte Werkstatt, Vereinsheim, Sporthalle, Freibad, Bauernhof mit Scheune und Stall, Eiskeller, Forschungslabor). Dachformen Sattel, Walm, Pult, Flach und Zelt mit Firsten, Graten, Schornsteinen, Gauben, Lichtkuppeln, Markisen, Vordächern, Schildern und Rolltoren; Gliederung in Gebäudeteile als Reihenhauszeilen.
- **Neu:** grafische Ausstattung (306 Objekte, rein darstellend): 171 Straßenlaternen, 76 Bäume, 21 Bänke, 6 Marktstände, Marktbrunnen, Blumenkübel, Fahrradständer, Hecken, Liegen, Sporttore, Container und Paletten; dazu Spielfeldmarkierungen für Fußballplatz und Trainingsfeld sowie Becken und Liegeflächen des Freibads.
- **Neu:** acht reservierte Lehrkraftstandorte nach Z08, fünf besondere Orte und sieben zusätzliche Entdeckungsorte als markierte Ortsangaben (keine neue Spielmechanik, keine Interaktion, kein Abenteuerbuch).
- **Unverändert:** Kollisionsgeometrie und Kanäle (weiterhin 175 Collider), Spatial Index, Chunk-Renderer, Spielphysik, Diedorf-Testfixture, Mathematik, Standard-URL und CI/CD-Architektur. Die Gebäude füllen ihre Grundstücke, damit Ramm-, Wende-, Routen- und Erreichbarkeitstests unverändert gelten.
- **Darstellung:** `RenderModel` um die Schichten `detail` und `marker`, Rauten (`poly`) und Beschriftungen (`label`) erweitert; Chunk-Painter und `planSvg` zeichnen beides. WorldSpec v2 um `buildings[].style`, `decorations` und `places` erweitert und validiert.
- **Tests:** neue Suite `zahlenheim-bebauung.test.ts` (15 Tests: Vollständigkeit der Bebauung, Module, Landmarken, Dachvielfalt, Verteilung der Lehrkräfte, besondere Orte, Erreichbarkeit aller 20 Orte, Ausstattung, Markierungen). Gesamtstand lokal: 1033 Unit-Tests bestanden, 2 übersprungen; Typecheck, Build und `verify-prod-build` bestanden. Screenshots und Messwerte in TESTING.md, Aufnahmen in `docs/zahlenheim/paket3-*.png`. Nicht freigegeben: kein unabhängiges Review, keine fachliche Abnahme, kein physischer iPad-Test, nicht deployed.

## Unveröffentlicht – Zahlenheim Paket 2: Straßen, Gelände, Standardwelt (11.12.2026, Meilenstein A, 0.9.0-prototype unverändert)
- **Neu:** begehbare und befahrbare Karte Zahlenheim (5120 × 3840 px): Hauptring, vier Ausfallstraßen mit Sperren, Quartier-, Gewerbe- und Altstadtstraßen, Fußgängergassen, Feldwege, Gelände und Weltgrenzen, Marktplatz und weitere autofreie Bereiche mit Poller-Toren, rund 70 Baugrundstücke mit provisorischen Gebäuden, Parkplätze mit 14 Fahrzeugen, neun Wendeflächen. Räumliche Festlegungen als Entscheidungen im Rahmen der Delegation (DECISIONS.md ZD-01 bis ZD-09).
- **Geändert:** `DEFAULT_MAP_KEY` ist `zahlenheim` (F1-neu); Diedorf bleibt interne Testfixture; E2E-`openGame` lädt standardmäßig `?welt=diedorf`; `zahlenheim.json` entfällt zugunsten der Quelle `src/world/maps/zahlenheim/`. WorldSpec v2 erweitert (Grundstücke, Oberflächen, Platzoberflächen, neue Validatorregeln); Chunk-Renderer zeichnet Muster, Markierungen und Gleise; Gesamtplan aus Kartendaten (`planSvg`).
- **Tests:** `zahlenheim.test.ts` (Zusammenhang, Wendeflächen, Rammtests, Altstadtrouten per Physik-Replay, Erreichbarkeit, Durchquerungszeiten), angepasste Register-, Welten- und Produktions-Tests. Keine Änderung an Workflows, Ruleset, Abhängigkeiten, Diedorf-Karte, Spielphysik oder Mathematik. Nicht freigegeben: kein unabhängiges Review, kein physischer iPad-Test, nicht deployed.

## Unveröffentlicht – Technisches Kartenfundament Zahlenheim (11.12.2026, ZH-01 bis ZH-08, Paket 1, 0.9.0-prototype unverändert)
- **Neu:** WorldSpec v2 (eine semantische Quelle je Karte) mit Compiler, Validator und V1-kompatibler Sicht; Kartenregister und kontrollierte Kartenwahl: **kein öffentlicher URL-Parameter**; der öffentliche Build lädt stets die Standardwelt (in Paket 1 weiterhin Diedorf, Umstellung auf Zahlenheim erst mit dem freigegebenen Prototyp aus Paket 2, F1-neu); `?welt=` nur im E2E-Build für interne Tests; `zahlenheim` nur als technischer Kartenrahmen (5120 × 3840 px, Start (2720, 2040)).
- **Neu:** getrennte Kollisionskanäle (Fußgänger/Fahrzeug) mit Pollern und Fahrzeug-Sperrlinie; Spatial Index mit zur linearen Auflösung exakt äquivalenter Semantik; begrenzter Chunk-Renderer-Prototyp (Canvas-2D-gebackene Texturen, Sichtbarkeitsbegrenzung, LRU-Cache, Canvas-Fallback, Ressourcenfreigabe).
- **Neu:** Analysemodule (`src/world/analysis`, nicht im Spielbundle): Fußgänger-Erreichbarkeit, Rammtests, Replays, Wendeflächenprüfung (Planung + Physik-Replay), begrenzter Fahrzeug-Zustandsgraph.
- **Tests:** zusätzliche Unit-Tests (Äquivalenz, Kanäle, Spec, Register, Chunks, Analyse, Diedorf-Regression) und Browser-Tests `worlds.spec.ts` (Kartenwahl, Chunk-Cache, Neustart, Kanäle) sowie zwei Produktions-Build-Tests; synthetische Testwelt `fixture-kanaele` ausschließlich im E2E-Build.
- **Geändert (minimal):** `GameCore`, `GameScene`, `app.ts`, `main.ts`, `hud.ts` (Kartenhinweis), Kollisions-Typen; `scripts/verify-prod-build.mjs` prüft zusätzlich auf Testwelt-Marker; `playwright.config.ts` nimmt `worlds.spec.ts` auf. Messskript `scripts/measure-zahlenheim.mjs`. Keine Änderung an Workflows, Ruleset, Deployment-Gate, Abhängigkeiten, Diedorf-Karte, Spielmechanik oder Mathematik.
- **Dokumentation:** Klarstellung zu Z03 in GDD.md und WORLD_ZAHLENHEIM.md; Entscheidungen F1–F6 in DECISIONS.md; ARCHITECTURE.md, TESTING.md, TASKS.md. Nicht freigegeben: kein unabhängiges Review, keine fachliche Abnahme, kein physischer iPad-Test, nicht deployed.

## Unveröffentlicht – Abschluss der CI/CD-Optimierung, Endstand (11.12.2026, reine Dokumentationsänderung, 0.9.0-prototype unverändert)
- **Betriebliche Freigabe** der CI/CD-Optimierung durch den Game Director nach der unabhängigen technischen Gesamtabnahme durch Codex: **APPROVED WITH LIMITATIONS** für `main` @ `2c7bfcece89b5926d9bcc202d779280942c965f2` (Merge von PR #30). Die ursprünglichen Abnahmekriterien wurden nicht abgeschwächt; AK-CI-3 und AK-CI-4 bleiben teilweise erfüllt; AK-CI-8 ist für den freigegebenen Implementierungsstand erfüllt, die abschließende Fortschreibung erfolgt mit diesem Dokumentations-PR, die vollständige Abschlussfreigabe steht bis zum erfolgreichen unabhängigen Review aus.
- **Integrationstests, Endstand:** IT-01 bis IT-05 bestanden und unabhängig bestätigt; IT-06, IT-07a, IT-07c und IT-08a bestanden; IT-07b: Ersetzung des wartenden Laufs E belegt, Auslöser des Abbruchs von D nicht eindeutig; **IT-08b offen** (keine Jobüberlappung von PR-CI und Pages, keine Wiederholung auf Entscheidung des Game Directors; AK-CI-3 bleibt teilweise erfüllt). Die Beweissicherung der Abschlussrunde (PR #31/#32, Läufe, Zeitstempel) ist in TESTING.md und DECISIONS.md zusammengefasst; die Rohdaten liegen in einem Nachweisarchiv außerhalb des Repositorys.
- **Deployment:** vollständige `main`-CI Lauf 48742011908 (zehn von zehn Jobs, sechs Gate-Pflichtjobs erfolgreich); reguläres Pages-Deployment Lauf 48763464237, Deployment-ID 8468575424, veröffentlichter SHA `2c7bfce`; archivierter Vergleich von `index.html`, JavaScript- und CSS-Asset. Grenzen: kein unabhängiger Live-Abruf und kein unabhängiger Build durch Codex; keine physische iPad-Abnahme.
- **Akzeptierte Nachweisgrenzen und Befunde F1 bis F4** dokumentiert (keine neuen technischen Gegenmaßnahmen). **Betriebsempfehlung:** ausschließlich den aktuellen PR-Head erneut prüfen lassen; ein altes grünes Ergebnis nie für einen anderen SHA verwenden. Der Notausstieg (`GMA_CI_DOCS_FAST` auf `'false'`) bleibt unverändert.
- Test-PRs #28, #29, #31, #32 geschlossen, nicht gemergt; die Branches `ci-it/pr-a`, `ci-it/pr-b`, `ci-it-final/concurrency`, `ci-it-final/isolation` sind vom Game Director zu löschen. Keine Änderung an Workflows, Skripten, Tests, Anwendungscode, Ruleset oder Spielkonzeption.

## Unveröffentlicht – Kontrollierte GitHub-Integrationstests AK-CI-3 (10.12.2026, reine Dokumentationsänderung, 0.9.0-prototype unverändert; *historischer Stand, durch den Eintrag oben überholt*)
- Ergebnisse der Integrationstests mit den temporären Draft-PRs #28 und #29 auf `main` @ `ae7cfb5` dokumentiert und nach dem unabhängigen Review von PR #30 korrigiert: IT-01 bis IT-05 bestanden und unabhängig bestätigt, **IT-06 und IT-07 teilweise belegt, IT-08 offen**. Zeitlinien (A6/A7, A8, A9) an die archivierten Laufdaten angepasst; nicht belegte Aussagen (konkreter `pending`-Zustand, historischer PR-Status `blocked`, Wechsel `blocked` → `clean`) zurückgezogen.
- Befunde F1 bis F4 ohne unbelegte Ursachen dokumentiert (F3 mit Betriebsempfehlung); AK-CI-2 (finaler HEAD `ada4f6b`, Lauf 48640670978), AK-CI-3, AK-CI-5, AK-CI-6, AK-CI-7 (PR #25/#27 APPROVED außerhalb der GitHub-Review-Funktion, PR #30 offen) und AK-CI-8 aktualisiert; Restnachweise der späteren Integrationsrunde (IT-06, IT-07, IT-08a, IT-08b) beschrieben, nicht durchgeführt.
- Keine Änderung an Workflows, Skripten, Tests, Anwendungscode. Test-PRs geschlossen, nicht gemergt; die Branches `ci-it/pr-a` und `ci-it/pr-b` sind vom Game Director zu löschen. Kein Deployment.

## Unveröffentlicht – Aktivierung des CI-Dokumentations-Schnellpfads (10.12.2026, reine Infrastrukturänderung, 0.9.0-prototype unverändert)
Zweite Stufe der freigegebenen CI/CD-Migration; Ausgangsstand `main` @ `3288e0f` (Merge PR #25), CI-Lauf [48620506795](https://github.com/SallyIsMyGuitar/Grand-Math-Auto/actions/runs/48620506795) mit zehn erfolgreichen Jobs. **Keine Änderung an Anwendungscode, Generatoren, Spielmechanik, Karten, Assets, Abhängigkeiten, Version, `pages.yml`, Klassifizierungslogik, Ergebnisjob, Concurrency oder Deployment-Gate; D26–D28 unverändert; Ruleset nicht geändert.**
- Ruleset „Protect main“ (ID 28647805) vor der Aktivierung per API verifiziert (siehe DECISIONS.md, „Aktivierung des Schnellpfads“).
- `.github/workflows/ci.yml`: ausschließlich `GMA_CI_DOCS_FAST: 'false'` → `'true'` (Kommentar angepasst).
- `tests/unit/ci-gate.test.ts`: die beiden migrationsbedingten Bootstrap-Tests auf den aktivierten Schalter umgestellt; die Sicherheitstests für abweichende Schalterwerte (`'false'`, leer, Groß-/Kleinschreibung, fehlend) sind erhalten und erweitert; alle übrigen Tests unverändert.
- Dokumentation: TESTING.md (P3-Restbefund: Integrationsfälle als ausstehend; Abnahmekriterien AK-CI-1 bis AK-CI-8), DECISIONS.md, TASKS.md, README.md, ARCHITECTURE.md, AGENTS.md.
- **Review-Korrekturen (Codex-Review zu HEAD `dde45b0`, CHANGES REQUESTED, nur Dokumentation P3; Technik, Invarianten und Tests bestätigt):** AK-CI-1 bis AK-CI-8 in TESTING.md konsistent geführt (AK-CI-2 mit Lauf-IDs erfüllt; alle acht Integrationsszenarien von AK-CI-3 verbindlich und offen; AK-CI-4 teilweise, da historischer Vorher-Nachher-Vergleich wegen HTTP 403 offen; AK-CI-6 erfüllt; AK-CI-7 für PR #27 offen); neunstufige Rückfallanleitung in TESTING.md und DECISIONS.md vereinheitlicht. Keine technischen Dateien geändert.
- *Historischer Stand zum Zeitpunkt des PRs:* Ausstehend waren Codex-Nachreview, Merge, Integrationstests, Deployment und Gesamtabnahme. **Aktuell:** PR #27 ist nach Codex-APPROVED (finaler HEAD `ada4f6b`) als `ae7cfb5` gemergt; Integrationstests teilweise durchgeführt (siehe oben); ausstehend blieben damals IT-06/IT-07/IT-08, reguläres Deployment und technische Gesamtabnahme (*historisch; Endstand siehe ersten Eintrag dieser Datei*).

## Unveröffentlicht – CI/CD-Optimierung (10.12.2026, CI-01 bis CI-12, reine Infrastrukturänderung, 0.9.0-prototype unverändert)
Freigabe der Entscheidungen CI-01 bis CI-12 durch den Game Director (10.12.2026); Ausgangsstand `main` @ `6f4af88`. **Keine Änderung an Anwendungscode, Generatoren, Spielmechanik, Kartendaten, Assets, Abhängigkeiten, `pages.yml` oder Version; D26–D28 und fachliche Dokumente unverändert.** Nicht gemergt, nicht deployed; GitHub-Einstellungen (Ruleset) nicht geändert.
- `.github/workflows/ci.yml`: Job `classify` („Änderungsklassifizierung“), `if`-Bedingungen an den fünf technischen Jobs, Job `result` („CI-Ergebnis“), Concurrency (`ci-pr-<Nummer>` mit Abbruch, `ci-push-<SHA>` ohne Abbruch), Notschalter `GMA_CI_DOCS_FAST`; veralteter WebKit-Kommentar entfernt. Auslöser, Berechtigungen (`contents: read`), Action-Pins und Jobnamen der Pflicht-Jobs unverändert.
- `scripts/ci-classify.mjs` (neu): Änderungsklassifizierung (docs nur für Wurzel-`*.md`, sonst full; jede Unsicherheit full). `scripts/ci-result.mjs` (neu): Bewertung für `CI-Ergebnis`.
- `scripts/ci-gate.mjs`: `REQUIRED_JOBS` um `CI-Ergebnis` ergänzt (sechs Pflicht-Jobs); Gate-Logik unverändert.
- Tests: neu `tests/unit/ci-classify.test.ts` (Klassifizierung, Ergebnisjob, Schutztest); `tests/unit/ci-gate.test.ts` angepasst (sechs Pflicht-Jobs, `needs: [classify, e2e-shard]` beim Sammeljob) und um statische Strukturtests erweitert; alle bisherigen Sicherheitsregressionstests erhalten.
- Dokumentation: DECISIONS.md (CI-01–CI-12, Invarianten), TESTING.md (Ablauf, Nachweise, offene GitHub-Prüfungen, erforderliche Einstellungen mit Reihenfolge und Rückfall), TASKS.md, README.md, ARCHITECTURE.md, AGENTS.md.
- **Review-Korrekturen B01–B04** (Codex-Review zu PR #25, HEAD `657f148`, CHANGES REQUESTED; Entscheidungen des Game Directors 10.12.2026):
  - **B01:** `GMA_CI_DOCS_FAST: 'false'` – Schnellpfad implementiert und getestet, aber deaktiviert (Migrationsschutz); verbindliche zehnstufige Migrations- und Rückfallstrategie in DECISIONS.md/TESTING.md. **CI-10 verbindlich:** Check `CI-Ergebnis` im Ruleset an GitHub Actions binden (authentifiziert nur die meldende App, kein Schutz gegen manipulierte Workflows). Ruleset nicht geändert.
  - **B02:** `docs` nur bei vollständig vorhandenen, gültigen, widerspruchsfreien Metadaten (Ereignis, Notschalter, PR-Nummer, `GITHUB_REF == refs/pull/<Nummer>/merge`, `GITHUB_SHA`, PR-Head-SHA, `HEAD`, zwei Eltern, zweiter Elternteil, Basisrevision); neue Umgebungsvariable `GMA_PR_NUMBER` (nur über `env`).
  - **B03:** Raw-Diff-Parser nur mit vollständigen Objekt-IDs nach Git-Objektformat (SHA-1/SHA-256), keine abgekürzten IDs mehr; strikte A/M/D-Kombinationen aus Modus und Objekt-ID (Null-ID-Regeln); neue reale Git-Tests (`tests/unit/ci-classify-git.test.ts`).
  - **B04:** Rollback-Aussage korrigiert (Gate verlangt sechs Jobs; historische Workflow-/Gate-Stände; regulärer Rollback über neuen, vollständig geprüften `main`-Commit).
  - Ergänzend dokumentiert: Grenzen des Root-Markdown-Schutztests, genehmigte Abweichung „`main` setzt unmittelbar `full`“, Plattformannahmen V1–V7 (Status), geplante Integrationstests. Unverändert: `pages.yml`, Deployment-Gate-Logik, Anwendungscode, Abhängigkeiten, Version.
- Ergebnisse: siehe TESTING.md bzw. PR-Beschreibung. *Historischer Stand zum Zeitpunkt des PRs #25; inzwischen erledigt:* Merge als `3288e0f`, Ruleset-Umstellung, Aktivierungs-PR #27 (gemergt als `ae7cfb5`); kontrollierte GitHub-Läufe teilweise durchgeführt (siehe oben).

## Unveröffentlicht – Spielweltkonzeption Zahlenheim (09.12.2026, D28, reine Dokumentationsänderung, 0.9.0-prototype unverändert)
Entscheidungen Z01–Z67 des Game Directors vom 09.12.2026 (Z01–Z14 einzeln bestätigt, Z15–Z67 delegiert). Ausgangsstand `main` @ `751052c`. **Keine Änderung an Anwendungscode, Kartendaten, Assets, Tests, CI/CD oder Abhängigkeiten; kein Versionssprung; keine neue Roadmap.** Getrennt von der fachlichen Konsolidierung (D27, PR #23).
- `DECISIONS.md`: D28 mit Z01–Z67 (Stadt und Struktur, Straßenverkehr, Fußgänger, Stadtgestaltung, Entdeckungen, Spezialmissionen, Grafikstil, Audio), Kennzeichnung von Richtwerten, illustrativen Beispielen und offenen Details; Tabelle „Vorrang und abgelöste Angaben“ (N48 ersetzt, Aufenthaltsorte aus N43 ersetzt, N49 teilweise ersetzt, N17/N50/N51 für die erste Ausbaustufe zurückgestellt, K-H und K-K teilweise präzisiert); Vermerke an den betroffenen N-Einträgen; Überschneidungen mit D27; neue offene Punkte K-Q (Entdeckungsorte und besondere Orte), K-R (Eigenarten und Spezialmissionen an neuen Standorten), K-S (erste Ausbaustufe ohne Innenräume).
- `WORLD_ZAHLENHEIM.md` (neu): Spielweltbeschreibung mit Zuständigkeiten, schematischer Übersicht der fünf Stadtbereiche, Lehrkraftstandorten, Fahrzeugen, Verkehr, Fußgängern, Entdeckungen, Spezialmissionsgrundsätzen, Grafik, Audio, offenen Fragen und lesendem Abgleich mit dem Prototyp (`main` @ `751052c`).
- `GDD.md`: Verweise auf D28 und `WORLD_ZAHLENHEIM.md`; Abschnitt 14.1 neu gefasst (alter Stand als historisch gekennzeichnet); Standorte nach Z08 unter 14.2; Hinweise in 4.3, 4.4, 8.5, 10, 13, 14.3, 14.4, 15 und 16.
- `DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `README.md`, `ROADMAP.md` (nur Status), `TASKS.md`: Hinweise auf D28.
- **Nachtrag K-Q bis K-S** (Entscheidungen des Game Directors vom 09.12.2026, jeweils Variante A): K-Q fünf besondere Orte als Voraussetzung für das Meisterabzeichen und etwa sieben zusätzliche freiwillige Entdeckungsorte; K-R Persönlichkeiten und Spezialmissionstitel unverändert, Schauplätze an Z08 angepasst; K-S Außeninteraktionen statt betretbarer Innenräume in der ersten vollständigen Erprobungsversion. Dokumentiert in `DECISIONS.md` (neuer Abschnitt „Entscheidungen zu K-Q bis K-S“, Vorrangtabelle, Vermerke an N17, N33, N45, N46, N50, N51, Z34, Z36), `WORLD_ZAHLENHEIM.md` (Abschnitte 5, 6, 12, 13, 16–18), `GDD.md` (4.4, 4.5, 8.4, 8.5, 9, 14.2–14.4, 16), `README.md`, `TASKS.md`. K-C bleibt offen.
- **Review-Korrekturen** (Codex-Review zu `946a9b3`, Befunde vom Game Director bestätigt): B01 Z14 präzisiert (keine Rücksetzung benutzter oder missionsgebundener Fahrzeuge, auch außerhalb des sichtbaren Ausschnitts); B02 technische Bestandsaufnahme zu Fahrzeugen anhand der Codepfade korrigiert (`WORLD_ZAHLENHEIM.md` 17); B03 Z36 eindeutig gefasst (fünf besondere Orte, etwa sieben freiwillige, insgesamt etwa zwölf); R05 Umfang der ersten vollständigen Erprobungsversion eindeutig formuliert; Verweis auf N38; C01/D01 als ausstehendes Zusammenführungspaket dokumentiert. R06 unverändert.
- **Zusammenführung mit D27 (C01/D01):** `main` @ `8e80c92` (Merge PR #23) per regulärem Merge übernommen; Konflikte in `DECISIONS.md`, `TASKS.md` und `CHANGELOG.md` durch Übernahme beider Blöcke aufgelöst (in `DECISIONS.md` und `TASKS.md` D27 vor D28; im `CHANGELOG.md` rückwärts chronologisch D28 vor D27); `GDD.md` 14.2 mit einer gemeinsamen Lehrkräftetabelle (Spezialgebiet E-08, Standort Z08, Kompetenzen nach D27, Eigenart N44/K-R; Aufenthaltsorte nach N43 historisch); `GDD.md` 16 K-L bis K-P vor K-Q bis K-S; Vermerke an N43 und N44; `WORLD_ZAHLENHEIM.md` Abschnitt 6 mit direktem Verweis auf D27/E-08; `AGENTS.md`, `README.md`, `ROADMAP.md`, `ARCHITECTURE.md`, `TESTING.md` Ist-Stand. Fachliche Dokumente aus D27 unverändert.

## Unveröffentlicht – Fachliche Konsolidierung Zahlenheim (09.12.2026, D27, reine Dokumentationsänderung, 0.9.0-prototype unverändert; gemergt mit PR #23 als `8e80c92`)
Entscheidungen E-01 bis E-10 des Game Directors vom 09.12.2026 auf Grundlage der Zahlenheim-Grundwissensanalyse. Ausgangsstand `main` @ `751052c`. **Keine Änderung an Anwendungscode, Generatoren, Tests, CI/CD oder Abhängigkeiten; kein Versionssprung; keine neue Roadmap.**
- `DECISIONS.md`: D27 mit E-01 bis E-10 und allen Teilentscheidungen; Tabelle „Vorrang und abgelöste Angaben“ (T62 teilweise, T64, O13, O14 teilweise, T84, N23, N37, N43, N75, K-J); Ablösungsvermerke an den historischen Einträgen; neue offene Punkte K-L bis K-P.
- `CURRICULUM.md`: neuer Grundwissenskatalog mit allen 105 amtlichen Referenzkompetenzen (GW5-01–GW5-50, GW6-01–GW6-55), Dimensionen amtliche Grundlage, GMA-Zielumfang, technische Abdeckung, fachliche Freigabe und Hauptzuständigkeit; Zählungen; drei Ausschlüsse (E-05h); sieben eingeschränkte Kompetenzen; Kandidaten für Ergänzungen EZ-01–EZ-06. Bisheriger Inhalt als historischer Stand erhalten.
- `REQUIREMENTS.md` (neu): Akzeptanzkriterien AK1–AK8, Qualitätsbefunde Q01–Q15, Styleguide-Befunde MSG-01–MSG-04, Anforderungen AF01–AF17; ausdrücklich keine Implementierungsplanung.
- `MATH_STYLE_GUIDE.md`: Abschnitt „Verbindliche Notation und Fachsprache (D27)“; Korrekturen ~ statt ∝, ↦/≙, ≟, Strecke/Streckenlänge; Konflikt zum Formelzeichen O als geklärt gekennzeichnet; Quellenhinweis zum Druckfehler GI 6 S. 23.
- `CURRICULUM_SOURCES.md`: Abschnitt „Quellenabgleich 09.12.2026“ (GI 5, GI 6, Zeichenkatalog S. 1–5 visuell geprüft); GI-6-Seitenverweis auf S. 13–14 korrigiert; Status O14 nach Prüfkategorien.
- `GDD.md`: fachlicher Umfang, Hybridmodell der Schwierigkeitsstufen, Aufgabenformen, Taschenrechnerregel (neuer Abschnitt 7.6), verbindliche Spezialgebiete der Lehrkräfte, offene Punkte K-L bis K-P.
- `TASK_GENERATORS.md`, `MATH_VALIDATION.md`, `ARCHITECTURE.md`, `TESTING.md`: Hinweise auf D27 (Zielkonzept, nicht implementiert).
- **Ergänzung K-L bis K-P (09.12.2026, gleicher PR):** Entscheidungen des Game Directors zu K-L (Zuordnungen bestätigt), K-M (EZ-01 bis EZ-06 im Zielumfang, gesamt 108), K-N (Eingabe gemischter Zahlen in drei Feldern, neue Anforderung AF18), K-O (kein sichtbares „ggT“, neuer Korrekturbedarf Q16 für M06-FRAC-01/02; GW6-04 und GW6-05 dadurch „Korrekturbedarf“) und K-P (Tausendergliederung ab fünf Stellen) in `DECISIONS.md`, `CURRICULUM.md`, `REQUIREMENTS.md`, `MATH_STYLE_GUIDE.md`, `GDD.md` und Querverweisen nachgeführt. Abgrenzung zu D28 (PR #24) dokumentiert.
- **Review-Korrekturen (09.12.2026, gleicher PR):** nach dem unabhängigen Codex-Review des Stands `7efb99d` (CHANGES REQUESTED; vom Game Director bestätigt). A01: Abdeckung GW6-38 und GW6-44 VOLL → TEILWEISE, GW6-19 mit Codebeleg begründet, EZ-01 VOLL → TEILWEISE (Präzisierung: eigenständiges Schätzen gehört dazu; neue Anforderung AF20); A02: EZ-01 und EZ-03 „Korrekturbedarf“ wegen Q15 (Gesamtzielumfang 29/79); A03: neue Anforderung AF19 (Begründungen); A04 und R02–R04: AF18, K-N und Styleguide präzisiert; A05: Tausendergliederung in allen aktuellen Beispielen mit U+202F; A06: AK4 mit Akzeptanzregel statt „genau eine Lösung“; A07: Q11 als Musterlösungsbegründung präzisiert; A08: K-J-Vermerk in `TASK_GENERATORS.md` historisch gekennzeichnet; Quellenübersicht für das Nachreview in `CURRICULUM_SOURCES.md`. Änderungstabelle in `CURRICULUM.md` Abschnitt 3a.
- **Abschließendes Korrekturpaket (09.12.2026, gleicher PR):** nach dem unabhängigen Codex-Nachreview des Stands `862a31d` mit unabhängiger amtlicher Quellenprüfung durch Codex (vom Game Director bestätigt). Abdeckung: GW6-39 FEHLT → TEILWEISE (N01), GW5-43 PRÜFUNG OFFEN → TEILWEISE (N04), GW6-49 und EZ-06 VOLL → TEILWEISE (N05, N06), GW5-46 Generatorbeleg korrigiert (N10). Neue Qualitätsbefunde Q17 (Hinweis zur Division durch Dezimalzahlen, M06-ALG-03; GW6-19 → Korrekturbedarf) und Q18 (altersgerechte Vergleichsgrößen, M05-GRO-01). AF19-Rückverweise (A03), U+202F in der Quellenübersicht (A05), Q11/E-10 harmonisiert (A07). Quellenprotokoll: vollständige SHA-256-Prüfsummen, GI-5-Hash korrigiert, Seitenbelege des Zeichenkatalogs (N11), bestätigte Druckfehler GI 6 S. 19 und S. 23 (N12). Styleguide: waagrechter Bruchstrich und gültiges KaTeX-Beispiel (N08), Raute als Projektentscheidung (N15), Notationsbelege. Referenzzeilen GW5-24/25, GW6-05/10/21/32/42/45 und AF12 präzisiert (N13–N17). Statistik: 108 = 27 VOLL / 36 TEILWEISE / 45 FEHLT; 30 Korrekturbedarf / 78 offen; keine fachliche Freigabe; O14 offen.
- `AGENTS.md`, `README.md`, `ROADMAP.md`, `TASKS.md`: Ist-Stand auf GitHub geprüft: `main` @ `751052c` (CI-Lauf 48335213521 erfolgreich), veröffentlicht über Pages-Lauf 48339398961; ROADMAP nur Status- und Referenzpräzisierung.

## Dokumentationsbereinigung nach der Konsistenzprüfung (09.12.2026, D26, reine Dokumentationsänderung, 0.9.0-prototype unverändert; gemergt mit PR #22 als `751052c`, veröffentlicht am 09.12.2026)
Auftrag und Entscheidungen des Game Directors vom 09.12.2026. Ausgangsstand `main` @ `47dd31d`. **Keine Änderung an Anwendungscode, Tests, CI/CD oder Abhängigkeiten; kein Versionssprung; keine neue Roadmap.**
- `DECISIONS.md`: D26 mit den bestätigten Entscheidungen B01 (wiederholbare Missionen nur als Aufgabenserien bei der Lehrkraft, übrige Typen nur in Spezialmissionen), B05 (zwei gestufte Hinweise, dann Musterlösung), B06 (Wertung des Erstversuchs nach Validierungszustand), B11 (N50–N100 gesammelt verbindlich) und B09 (technische Freigabe P2.3 durch Nachreview 6228945233); Präzisierungsvermerke an N02, N13, N26, N32, N37, N67, N69, N70, N82, N-XP und D08; Verbindlichkeitsregel im Abschnitt „Nummernraum und Kennzeichnung“; offene Punkte K-A bis K-E präzisiert, K-F bis K-K neu erfasst (nicht entschieden).
- `GDD.md`: Missionstypen, Hilfen, Wertung von Lösungsversuchen, XP-Kategorien, Stufenbegriff, Gesamtauszeichnung, Benachrichtigungen, Spielende und Klärungsbedarf präzisiert; Verweise [N-XP], [N-RANG], [D26].
- Abgelöste Anforderungen gekennzeichnet: `CURRICULUM.md` (verbindlicher Umfang mit Profilinhalten, Profilfilter), `TASK_GENERATORS.md` (Adaptivität, Profil als Auswahlkriterium, Begriff Generatorniveau), `TESTING.md` (Ebenenliste der Konzeptbaseline, Speicherfehlermeldung; Geltung der Qualitätsstandards), `DESIGN_SYSTEM.md` (Status „Stil bestätigt“, offene Detailvorgaben K-K); Verweis auf die Wertungsregeln in `MATH_VALIDATION.md`.
- Korrekturen nach Review 6262642972 (PR #22): K01 Kennzahlen `solvedIndependently` und Teilmenge `solvedFirstAttempt` in D26 und ARCHITECTURE.md getrennt, Sternwertung der Teilmenge zugeordnet; K02 überholter Offenvermerk in `MATH_VALIDATION.md` historisch gekennzeichnet, Verweise auf verbindliche Wertungsregeln sowie vorläufige Sternschwelle (GDD 7.4) und vorläufiges XP-Balancing (GDD 8.1); K03 Prämisse in K-A auf den regulären Spielstand begrenzt; K04 Zeitpunkt von K-J präzisiert (früh in der fachlichen Ausarbeitung).
- Ist-Stand in `AGENTS.md`, `README.md`, `ROADMAP.md`, `ARCHITECTURE.md`, `TASKS.md`, `TESTING.md` nach Prüfkategorien aktualisiert und auf GitHub verifiziert: `main` @ `47dd31d` (CI erfolgreich, Lauf 48268725033); P2.3 technisch freigegeben; fachliche Abnahme und physischer iPad-Test von P2.3 offen; veröffentlicht `458c347` (Pages-Lauf 48264989452, 09.12.2026), Unterschied zu `main` nur zehn Markdown-Dokumente. Frühere Statusangaben sind als historisch gekennzeichnet; Rolle „konzeptioneller Berater“ in `AGENTS.md` beschrieben.
- `CHANGELOG.md`: Eintrag zu PR #21 nachgetragen, Einträge P2.3.3-B und P2.3.3-C chronologisch einsortiert. **Veröffentlichungsstand:** `0.9.0-prototype` ist über den manuellen Pages-Workflow veröffentlicht (`f8782e8` am 07.12.2026, Lauf 47912441424; `458c347` am 09.12.2026, Lauf 48264989452). Die Überschriften „Unveröffentlicht“ der P2.3-Einträge beschreiben den Stand zum Zeitpunkt ihrer Erstellung und bleiben als historischer Nachweis unverändert.

## Unveröffentlicht – Konzeptionelle Neuausrichtung (08.12.2026, reine Dokumentationsänderung, 0.9.0-prototype unverändert)
Auftrag des Game Directors. Ausgangsstand `main` @ `f8782e8`. **Keine Änderung an Anwendungscode, Tests, CI/CD oder Abhängigkeiten; kein Versionssprung; keine neuen implementierten Funktionen.**
- `GDD.md` vollständig konsolidiert: neues verbindliches Zielkonzept (vier fiktive Städte Zahlenheim, Termstadt, Achsenburg, Wurzelburg mit kumulativem Grundwissen; ausschließlich Lehrkräfte als Auftraggeber; drei Missionsgrößen, drei Schwierigkeitsstufen, Spezialmissionen; Abenteuerbuch mit Entdeckerkarte; globale XP, zehn Ränge, Sterne, Meisterabzeichen; Spielstandscode; Konzeption von Zahlenheim).
- `DECISIONS.md`: D25 und die Entscheidungen N01–N100 (einschließlich N-XP und N-RANG) mit Herkunft (gemeinsam/delegiert), vorläufigen und fachlich zu prüfenden Festlegungen; Ablösungsvermerke an D01–D03, D05–D07, D09–D13, D16; offene Punkte und Klärungsbedarf K-A bis K-E.
- `README.md` neu gefasst (Zielkonzept vs. tatsächlich implementierter Stand); `ROADMAP.md` und zukünftige Aufgaben in `TASKS.md` als pausiert gekennzeichnet; `ARCHITECTURE.md` um die Abgrenzung von Fundament und Zielkonzept ergänzt; `AGENTS.md` mit Verweis auf das neue Zielkonzept; Statushinweise in `CURRICULUM.md` und `DESIGN_SYSTEM.md`.
- Historische Entscheidungen, Implementierungsstände, Reviewbefunde und Abnahmeergebnisse bleiben unverändert erhalten.

## CI-Korrektur Chromium-Browsertests (09.12.2026, PR #21, 0.9.0-prototype unverändert; veröffentlicht mit `458c347`; Eintrag nachgetragen am 09.12.2026)
Claude Opus 5.5, Claude Code. Ausgangscommit `f8782e8`, gemergt als `458c347`. Kein Spielcode, keine Abhängigkeit, keine Version geändert. Details: `TESTING.md`, Abschnitt „CI-Korrektur Chromium-Browsertests“.
- Dateilimit 90 s für `tests/e2e/cross/mission-lifecycle.spec.ts` (Zeigertests weiterhin 150 s); Testinhalt und Retries unverändert.
- Pflicht-Job „Browser-Tests (Playwright, Chromium)“ als Sammeljob über drei parallele Teiljobs (`--shard=n/3`); Job-Name und erforderliche Statusprüfungen unverändert, statischer Test in `tests/unit/ci-gate.test.ts`.
- Veröffentlicht über den Pages-Lauf 48264989452 am 09.12.2026 (Anwendungscode identisch mit `f8782e8`).

## Unveröffentlicht – P2.3.3.2: Testlücken aus dem Nachreview zu PR #16 (07.12.2026, 0.9.0-prototype unverändert)
Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. Ausgangscommit `de409b9`. Review 6227134913. **Bereit zum unabhängigen Nachreview, nicht technisch freigegeben.** T161–T162 bestätigt, Zeitlimit 150 s genehmigt. Geändert sind nur Tests, Doku und zwei Begrüßungstexte; keine Änderung an Spielmechanik, Generatoren, Abhängigkeiten oder Version.
- P2 Wiederholungstest wieder vierstufig (Lehrkraft → Terminal → Lehrkraft → Terminal) mit vier verschiedenen Seeds; eigenes Testlimit statt gekürzter Abdeckung.
- P2 Neue Tests mit echten Zeigerklicks je Auftraggeber über den vollständigen Missionsablauf (Bildschirmtasten, Feldwechsel, Auswahl, Hinweis, Prüfen, Weiter, Weiterspielen); Gegenprobe mit `pointer-events: none` dokumentiert (TESTING.md).
- P3 Querverweis in DECISIONS.md präzisiert; Begrüßungstexte in `diedorf-test.json` neutral formuliert (T163), sodass sie im regulären Spiel und im Vorschaufallback zutreffen.
- Nachreview 6228053077: K01 Terminal-Zeigertest mit festem Seed `00000000000000000000000000000003` und expliziter Abdeckung von Zahl, Bruch und Auswahl; K02 Wirkungsprüfung des Rückwechsels zum Zähler; K03 Tabellenfehler bei T163 behoben. Beide Gegenproben dokumentiert (TESTING.md). Kein produktiver Code geändert.
- Neuer Prüfpunkt für den physischen iPad-Test: schneller Tipp auf „Hinweis 1“ direkt nach „Weiter“ (Doppelklickschutz verwirft ihn); keine Änderung.
- Offen: unabhängiges Nachreview, fachliche Abnahme, physischer iPad-Test.

## Unveröffentlicht – P2.3.3.1: Reviewkorrekturen K01–K09 zu PR #16 (07.12.2026, 0.9.0-prototype unverändert)
Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. Ausgangscommit `f48a207`. **Bereit zum unabhängigen Nachreview, nicht technisch freigegeben.**
- K01 Seed-Erzeugung im Fehlerpfad von `MissionController.accept`; K03 Pointer-Capture wird beim Reset von Joystick und Aktionstasten freigegeben; K04 Fokusfalle berücksichtigt nur sichtbare Elemente; K05 Modalität (Inert) nach fehlgeschlagenem Overlay-Aufbau wiederhergestellt.
- K06 Pausentest vergleicht `simSteps` unmittelbar nach dem Overlay-Übergang; K09 Doppelklick-Test wartet auf den geöffneten Dialog; die Missionsabläufe in `mission-lifecycle.spec.ts` überschritten in der CI das Testlimit von 30 s und laufen nun über Tastatureingabe und direkte Aktivierung (Limits, Retries unverändert).
- K02 Dieser Changelog wurde wiederhergestellt: Der Commit `f48a207` hatte ihn durch einen Schreibfehler in der Dokumentation geleert; die Historie stammt unverändert aus `a5f77a8` (Basis `2e637d3` plus Einträge A–C).
- K07 Live-Spieltexte (Menü, Begrüßungen) an den spielbaren Stand angepasst; K08 Bestätigungsstand T117–T160 und Ablösungen (T149 → T151, T155 → T156) dokumentiert.
- Offen: unabhängiges Nachreview, fachliche Abnahme, physischer iPad-Test.

## Unveröffentlicht – P2.3.3-D: Gesamttests, Dokumentation, Version 0.9.0-prototype (07.12.2026)
Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. **Implementierungsstand von P2.3 / GAME-04; bereit zur unabhängigen Gesamtprüfung, nicht freigegeben.** Version 0.8.3-prototype → **0.9.0-prototype** (`package.json`, `package-lock.json`; keine Abhängigkeitsänderung).
- Spielablauf vollständig: Lehrkraft/Terminal → freiwillige Annahme → fünf Aufgaben mit Hinweisen/Musterlösung → Abschluss oder Abbruch → Rückkehr → beliebig viele weitere Missionen (P2.3.3-A bis D).
- Restpunkte aus dem Overlay-Review (PR #13): K09 Rückfallregel von `choiceMode` dokumentarisch präzisiert (Verhalten unverändert); K10 Prozenttest prüft nun Anzahl und beide Seiten der sichtbaren Prozentformeln.
- Ergänzte Browsertests: Pause bei Hinweisen/Musterlösung, doppeltes „Weiter“, Touch-Tastatur im Spiel.
- Bekannt/offen: physischer iPad-Test, ASCII-Minuszeichen in älteren Generatorfamilien, Fokusziel nach Rückkehr.

## Unveröffentlicht – P2.3.3-C: Missionsabschluss, Abbruch und Rückkehr (07.12.2026, 0.8.3-prototype unverändert)
Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. **Implementierter Zwischenstand, nicht freigegeben.**
- Beide Missionen sind vollständig spielbar, abschließbar (Statistik aus `missionStatistics`), abbrechbar (Sicherheitsabfrage) und unbegrenzt wiederholbar (neuer Seed je Annahme). Gemeinsame, einmalige Rückkehr in die Spielwelt (T156–T158); keine Änderung an Missionskern, Generatoren, Steuerung, Fahrphysik.
- Neue Browsertests `mission-lifecycle.spec.ts` und ein Touchtest.

## Unveröffentlicht – P2.3.3-B: Overlay-Anbindung, Spielpause, Eingabe-Reset (07.12.2026, 0.8.3-prototype unverändert)
Claude Sonnet 5.5, Claude Code, Denkaufwand Hoch. **Implementierter Zwischenstand, nicht gemergt, nicht freigegeben.**
- Annahme einer Mission öffnet das Aufgabenoverlay (Lehrkraft und Terminal) mit der Missionsdefinition und den fünf vorab erzeugten Aufgaben; der Anbieterdialog wird ersetzt, die Spielwelt bleibt durchgehend pausiert, Eingaben werden zurückgesetzt und gesperrt (T151–T155).
- Nur E2E-Build: `snapshot().mission`, `failGeneration()`. Neue Browsertests `mission-overlay.spec.ts`, `mission-touch.spec.ts`.
- Noch nicht enthalten: vollständige Abschluss-/Abbruch-/Rückkehrintegration (Paket C).

## Unveröffentlicht – P2.3.3-A: Missionsangebot, Annahme und Seed-Vergabe (07.12.2026, 0.8.3-prototype unverändert)
Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. **Implementierter Zwischenstand, nicht gemergt, nicht freigegeben.**
- Neu: `src/missions/controller.ts` (`MissionController`, `createMissionSeed`, `findMissionForProvider`); Missionskern, Generatoren, Validierung unverändert.
- Anbieterdialog zeigt die echte Missionsdefinition (Titel, Beschreibung, Aufgabenanzahl) mit „Annehmen“ und „Schließen“; Annahme atomar, bei Fehler verständliche Meldung und erneute Annahme möglich (T146–T150).
- Noch nicht enthalten: Aufgabenoverlay, Pause-Übergabe, Abschluss/Abbruch (Paket B).
- T142–T145 als bestätigt vermerkt.

## Unveröffentlicht – CI-Hotfix Pages-Deployment Vitest-Worker (07.12.2026, 0.8.3-prototype unverändert)
DeepSeek V4.1 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch). Branch `fix/pages-vitest-workers`, Ausgangsstand `a09fe33` (Merge von PR #14). **Reine CI-Korrektur, keine Versionsanhebung, keine neue Abhängigkeit.**
- Der Hotfix aus PR #14 begrenzte Vitest nur im CI-Job `checks`; das manuelle Pages-Deployment führte `npm test` ohne Begrenzung aus. Deployment-Lauf 47696243140 zu Commit `a09fe33` scheiterte an `tests/unit/math-generators-prop.test.ts`, M06-PROP-02 Stufe 2 (1000 Instanzen): 5086 ms bei 5000 ms Zeitlimit.
- `.github/workflows/pages.yml`: der Schritt `npm test` im Job `build` erhält `env: VITEST_MAX_WORKERS: '1'`; Begründung als YAML-Kommentar.
- Alle Workflows geprüft (nur `ci.yml` und `pages.yml`; keine weiteren direkten oder indirekten Vitest-Aufrufe außer den beiden `npm test`-Schritten) – beide nun konsistent auf einen Worker begrenzt.
- Unverändert: Testcode, Testzeitlimits, Retries, Generatoren, Spielmechanik, Abhängigkeiten, Version, die erneute Unit-Test-Ausführung im Pages-Deployment, das Deployment-Gate (`scripts/ci-gate.mjs`) und die fünf CI-Pflichtjobs samt Namen.
- Dokumentation: TESTING.md (neuer Abschnitt CI-Hotfix Pages-Deployment Vitest-Worker), AGENTS.md.
- Ergebnisse (lokal): `VITEST_MAX_WORKERS=1 npm run check` – Typprüfung, 798 Unit-Tests in 30 Dateien, Produktionsbuild mit Markerprüfung bestanden; `git diff --check` sauber; YAML-Syntax beider Workflows geprüft. Neuer Pages-Deployment-Lauf, GitHub-CI und unabhängige Prüfung stehen aus.

## Unveröffentlicht – CI-Hotfix Vitest-Worker (07.12.2026, 0.8.3-prototype unverändert)
DeepSeek V4.1 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch). Branch `fix/ci-vitest-workers`, Ausgangsstand `f60bb92` (Merge von PR #13). **Reine CI-Korrektur, keine Versionsanhebung, keine neue Abhängigkeit.**
- Ressourcenabhängige Vitest-Zeitüberschreitungen in der GitHub-CI (`tests/unit/prop-korrekturen.test.ts` K03 Zeile 136, `tests/unit/math-generators-prop.test.ts` M06-PROP-02 Stufe 2 Zeile 31) ohne Testfehler.
- `.github/workflows/ci.yml`: nur der Schritt `npm test` im Job `checks` erhält `env: VITEST_MAX_WORKERS: '1'`; Begründung als YAML-Kommentar. Vitest 5.1.2 wertet die Variable nativ aus.
- Unverändert: Testcode, Testzeitlimits, Retries, Generatoren, Spielmechanik, Abhängigkeiten, Version, die fünf CI-Pflichtjobs samt Namen und das Deployment-Gate.
- Dokumentation: TESTING.md (neuer Abschnitt CI-Hotfix Vitest-Worker), AGENTS.md.
- Ergebnisse (lokal): `VITEST_MAX_WORKERS=1 npm run check` – Typprüfung, 798 Unit-Tests in 30 Dateien, Produktionsbuild mit Markerprüfung bestanden; `git diff --check` sauber; YAML-Syntax geprüft. GitHub-CI und unabhängige Prüfung stehen aus.

## Unveröffentlicht – P2.3.2.1: Reviewkorrekturen K01–K08 (07.12.2026, 0.8.3-prototype unverändert)
Review 6212182450 auf PR #13. Claude Sonnet 5.5, Claude Code Cloud-Sitzung, Denkaufwand Hoch. **Bereit zur unabhängigen Nachprüfung, nicht freigegeben.**
- K01: Auswahlantworten nach Generator-ID und Variante statt Wortheuristik (T141(b)).
- K02: Musterlösungen M06-ALG-03 und M06-PROP-01 mit gesetzten Formeln (T142).
- K03: Zieleinheit bei Sachgleichungen als „Maßzahl in …“, Grundmenge getrennt (T143).
- K04: Enter-Autorepeat zentral verworfen. K05: haftender Antwortbereich mit Rückmeldung. K06: Fokusziel im Abschluss. K07: Pfeiltasten ab fokussierter Option (T144).
- K08: Prozentzeichen im TeX-Datenvertrag an der Quelle (`\text{\%}`), Renderer-Normalisierung entfernt (T141(a)).
- Typografie: doppelte Maßstabsangabe (M05-GRO-04) und Minuszeichen im Klartext (M06-ALG-02).
- Aufgabenparameter, Antworten, Fingerprints, Hinweise und Validierung unverändert (11.250 Aufgaben gegen d9201d5 verglichen). Abnahmebericht P2.2.5 (erzeugtes Artefakt) neu erzeugt.

## Unveröffentlicht – P2.3.2-A bis D: Aufgabenoverlay (07.12.2026, 0.8.3-prototype unverändert)
Branch `feature/p2-3-task-overlay` (Ausgangscommit `e90fb15`). Claude Sonnet 5.5, Claude Code Cloud-Sitzung, Denkaufwand Mittel. **Implementiert, bereit für das unabhängige Review; nicht unabhängig freigegeben, nicht in das Spiel integriert.** Keine Versionsanhebung; einzige neue Abhängigkeit: KaTeX 0.19.1.
- A: Overlay-Grundstruktur, Layout, KaTeX, Lebenszyklus, Testansicht (nur E2E-Build/Dev).
- B: alle sechs Abbildungsarten (bestehender SVG-Renderer).
- C: eigene Eingabetastatur, Antworttypen number/fraction/single_choice, physische Tastatur, Einheiten-/Maßstab-/Mengen-/Grundmengenanzeigen.
- D: Rückmeldungen, Hilfekette, Sperre, „Weiter“, Abschlussübersicht, Abbruch mit Bestätigung; Tests für 25 Familien × 3 Stufen und beide Missionen.
- Entscheidungen T134–T140 (bestätigt); T141 durch T141(a)/(b) ersetzt.

## Unveröffentlicht – P2.3.1.1: Reviewkorrekturen K01–K05 (06.12.2026, 0.8.3-prototype unverändert)
Review 6211616228 auf PR #12. Claude Sonnet 5.5, Claude Code, Denkaufwand Mittel. **Bereit zur unabhängigen Nachprüfung, nicht freigegeben.**
- K01: `completeMission` nicht mehr öffentlich; Abschluss nur über `nextTask`.
- K02: Missionsseeds über 199 Zeichen (`maxMissionSeedLength`) werden als `MissionGenerationError` (`invalid_seed`) abgelehnt; gültige Seeds unverändert.
- K03/K04: Tests mit festem Sollwert 20 Versuche und Verteilung `[2, 3]` (Gegenproben durchgeführt, danach rückgängig gemacht).
- K05: Dokumentationsstand (T117–T130 bestätigt, Architekturstand) bereinigt.

## Unveröffentlicht – P2.3.1-D/E/F: Missionskern fertiggestellt (06.12.2026, 0.8.3-prototype unverändert)
Branch `feature/p2-3-missions`. **Keine Versionsanhebung, keine Spielintegration, keine neue Abhängigkeit. Bereit für das unabhängige Review, nicht freigegeben.**
- D: `requestHelp` (Hilfestufen 1–3), `skipTask` (nur nach Musterlösung), Antwortsperre nach Musterlösung (T127, T128).
- E: `nextTask` (nur vorwärts, nur nach solved/skipped; nach der letzten Aufgabe `completed`), Sperren im Zustand `completed`, Abbruch jederzeit (T129).
- F: Integrationstest `tests/unit/missions-integration.test.ts` (T130); T124–T126 bestätigt.

## Unveröffentlicht – P2.3.1-C: Antwortverarbeitung und Statistik (06.12.2026, 0.8.3-prototype unverändert)
Branch `feature/p2-3-missions`. **Keine Versionsanhebung, keine Spielintegration, keine neue Abhängigkeit. Review und Abnahme stehen aus.**
- `src/missions/state.ts`: `submitAnswer` (Bewertung ausschließlich über die vorhandene Validierung; Zähler für Fehlversuche und Formkorrekturen; ungültige Eingaben ohne Wirkung; nur aktuelle offene Aufgabe in aktiver Mission) und `missionStatistics` (abgeleitet, überschneidungsfrei).
- T121–T123 bestätigt; T124–T126 neu. 12 neue Testfälle (673 → 685 Unit-Tests).

## Unveröffentlicht – P2.3.1-B: Aufgabenauswahl und Generierung (06.12.2026, 0.8.3-prototype unverändert)
Branch `feature/p2-3-missions`. **Keine Versionsanhebung, keine Spielintegration, keine neue Abhängigkeit. Review und Abnahme stehen aus.**
- Neu `src/missions/generation.ts`: `generateMissionTasks(definition, missionSeed)` erzeugt alle fünf Aufgaben vor Missionsbeginn (Stufe 1, Familienauswahl nach geringster Nutzung, Seed `<Missionsseed>#<Missions-ID>#<Position>#<Versuch>`, Fingerprint-Deduplizierung mit höchstens 20 Versuchen je Aufgabe, `MissionGenerationError` statt Teilfolge).
- T117–T120 bestätigt, O17 entschieden (feste Reihenfolge); T121–T123 neu. Neue Tests in `tests/unit/missions.test.ts`.

## Unveröffentlicht – P2.3.1-A: Missionsdaten und Zustandsmodell (06.12.2026, 0.8.3-prototype unverändert)
Branch `feature/p2-3-missions`. **Keine Versionsanhebung, keine Spielintegration, keine neue Abhängigkeit. Review und Abnahme stehen aus.**
- Neues Modul `src/missions/` (Phaser- und DOM-unabhängig): typisierte Missionsdefinitionen, Zustandsmodell `idle`/`active`/`completed` mit reinen Übergängen, Datenstrukturen für aktive Mission, Aufgabenfolge, Bearbeitungszustand und Abschlussstatistik (nur Typ).
- Zwei Mathematik-Challenges: Lehrkraft `lehrkraft-01` (Bruchrechnung, M06-FRAC-01/02) und Terminal `terminal-01` (gemischt, 25 Familien, fünf verschiedene); je fünf Aufgaben, Stufe 1.
- 21 neue Unit-Tests (`tests/unit/missions.test.ts`). Dokumentation: ARCHITECTURE.md, DECISIONS.md T117–T120 und O17, TASKS.md.

## 0.8.3-prototype – Infrastrukturwartung P2.2.6: GitHub Actions auf Node.js 24 (06.12.2026)
GLM 5.3 Flash (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch). Branch `vibe/p2-2-6-github-actions-25cdf8`. **Reine Infrastrukturwartung: keine Versionsanhebung, kein Spielcode, keine npm-Abhängigkeit, keine Änderung an Jobs, Auslösern, Rechten oder Gate-Logik.**
- Alle Actions auf stabile Versionen mit Node.js-24-Laufzeit angehoben, weiterhin mit vollständigem Commit-SHA und Versionskommentar gepinnt: checkout v4.4.0 → **v7.0.1** (`3d3c42e5aac5ba805825da76410c181273ba90b1`), setup-node v4.4.0 → **v7.2.0** (`8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`), upload-artifact v4.6.2 → **v7.0.2** (`cf430e030ddbb5b0abf93d22962f4752f3646cd9`), upload-pages-artifact v3.0.1 → **v5.0.0** (`fc324d3547104276b827a68afc52ff2a11cc49c9`), deploy-pages v4.0.5 → **v5.0.1** (`368f82528645a54fb793d4d04e342629a3f51346`).
- Transitive Abhängigkeit berücksichtigt: upload-pages-artifact ist eine Composite-Action ohne eigene Node.js-Laufzeit und verwies in v3.0.1 **beweglich** auf `actions/upload-artifact@v4` (Hauptversions-Tag, kein SHA; zuletzt v4.6.2, Node 20). v5.0.0 schreibt intern `actions/upload-artifact@bbbca2ddaa5d8feaa63e36b76fdaad77386f024f` fest (v7.0.0, Node 24).
- Versteckte Dateien im Pages-Artefakt: ab upload-pages-artifact v4.0.0/v5.0.0 werden Punktdateien standardmäßig ausgeschlossen (bisher nur `.git`/`.github`). Geprüft für den regulären Produktionsbuild: `dist/` enthält genau `index.html` und `assets/` ohne versteckte Dateien – keine Auswirkung, `include-hidden-files` bleibt ungesetzt. CI-Artefakte unverändert (`include-hidden-files` Standard `false` in upload-artifact v4.6.2 und v7.0.2).
- Neu `.github/dependabot.yml`: nur Paketökosystem `github-actions`, wöchentlich montags, Zeitzone Europe/Berlin, höchstens fünf offene Update-PRs; kein Auto-Merge, keine automatische Freigabe, keine npm-Updates.
- Keine Unterdrückung der Warnungen per Umgebungsvariable. Unverändert: fünf CI-Pflichtjobs und Namen, CI-Auslöser, manuelles Pages-Deployment, Gate für exakt `github.sha`, `permissions`, Produktions-Build/Build-Trennung, Node-Version des Projekts (`.nvmrc` = 22), Playwright-Konfiguration, npm-Abhängigkeiten.
- Dokumentation: TESTING.md „GitHub Actions – Versionsstand (P2.2.6)“ (alte/neue Version, SHA, Laufzeit, transitive Abhängigkeiten, Quelle je Action), DECISIONS.md T114–T116, TASKS.md P2.2.6, AGENTS.md.
- **Offen:** Der Pages-Workflow (`workflow_dispatch`, nur `refs/heads/main`) ist noch nicht mit den neuen Versionen gelaufen; nach dem Merge zu beobachten. P2.2.1–P2.2.5 bleiben abgeschlossen, O14 bleibt offen.

## 0.8.3-prototype – 2026-12-06 – P2.2.5.3: Letzte Restkorrekturen (K05b, K09 nach Review 6210144087, PR #9)
Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, bestehende Cloud-Sitzung). Branch `vibe/p2-2-5-proportionalitaet-25f40c`. **Lokal geprüft – Nachprüfung und fachliche Abnahme stehen aus; P2.2.5 ist nicht freigegeben.** Alle übrigen Befunde waren bestanden.
- **K05b** Verhältnisgleichungsauswahl symmetrisch neu konstruiert (`prop02.ts`): vier Optionen `a : b = c : x`, je Position zwei verschiedene Zahlen je genau zweimal (a ∈ {n1, a'}, b ∈ {g1, b'}, c ∈ {n2, c'}; Optionen (n1,g1,n2), (n1,b',c'), (a',g1,c'), (a',b',n2)). Keine Sonderzahl, vier verschiedene Lösungswerte, alle sechs Zahlen verschieden. Auswahl aus endlichen, zwischengespeicherten Kandidatenlisten; Zielrang des richtigen Lösungswerts zufällig vorgegeben (Verteilung Rang 0–3: 77/91/72/101 von 341). Keine Zufallsschleife.
- **K05b-Tests** `gleichungsSymmetrieBefunde` (`propChecks.ts`, damit Teil der vollständigen Prüfung aller Instanzen) und vier gezielte Tests in `prop-korrekturen.test.ts`; Symmetrie- und Rangtest scheitern am Produktionscode von 4a932e9.
- **K09** ROADMAP.md: Widerspruch zu P2.2.4 beseitigt (abgeschlossen, freigegeben, gemergt, deployed; Prüfung/Abnahme ausstehend nur noch für P2.2.3 und P2.2.5). Übrige Dokumente einmalig geprüft: historische Einträge sind als solche gekennzeichnet.
- Abnahmebericht und versionsabhängige Vorschauen neu erzeugt. **Offen:** O14 und amtliche PDF-Sichtprüfung; O15/O16 bleiben abgeschlossen.

## 0.8.2-prototype – 2026-12-06 – P2.2.5.2: Gezielte Restkorrekturen (K01, K05b, K08, K09 nach Review 6209976531, PR #9)
Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, bestehende Cloud-Sitzung). Branch `vibe/p2-2-5-proportionalitaet-25f40c`. **Lokal geprüft – Nachprüfung und fachliche Abnahme stehen aus; P2.2.5 ist nicht freigegeben.** K02, K03, K04, K05a, K06, K07 unverändert.
- **K01** Diskrete Ablesegraphen (`verbindung: 'keine'`) zeichnen jetzt auch den gesuchten Stützpunkt (Seed abnahme-M06-PROP-01-L2-0: Punkt (2|2)); keine Verbindung der Punkte, Hilfslinie vom Punkt zur x-Achse, der y-Wert steht nur in der regulären Achsenbeschriftung. Bei stetigen Graphen bleibt die gesuchte Stelle unmarkiert (Ablesen an der Linie). SVG-Beschreibung unterscheidet beide Fälle.
- **K05b** Verhältnisgleichungsauswahl neu konstruiert (`prop02.ts`): x bleibt im rechten Nenner; drei Optionen verwenden dieselben drei Zahlen in unterschiedlicher Anordnung (richtige Klasse, zwei Zuordnungsfehler), die vierte ersetzt eine Zahl durch eine typische Fehlgröße (Unterschied oder Summe der Anzahlen), weil drei Zahlen bei fester x-Stelle nur drei verschiedene Lösungswerte liefern. Endliche Kandidatenliste statt Zufallsschleife; paarweise nicht gleichwertige Optionen. Häufigkeitsheuristik: bisher 298 von 341 Aufgaben (87 %) richtig erraten, jetzt 33 von 341 (ca. 10 %; bei eindeutigem Tipp 33 von 149).
- **K08** Regressionstests (`prop-korrekturen.test.ts`): sichtbarer, positionsrichtiger Ablesepunkt samt Gegenprobe (Punkt entfernt), Häufigkeitsmuster mit Kontrollbeispiel, unabhängige Auswertung aller Optionen (Doppelantworten ausgeschlossen). Beide neuen Tests scheitern gegen den Vorgängercode 4311a34.
- **K09** Statusangaben vereinheitlicht: P2.2.4 abgeschlossen, freigegeben, gemergt und deployed; O15/O16 (Browser-Sichtprüfung) abgeschlossen, historische Einträge verweisen auf den Abschluss.
- **Offen:** O14 (Quellenabgleich P2.2.3) und amtliche PDF-Sichtprüfung weiterhin offen.

## 0.8.1-prototype – 2026-12-06 – P2.2.5.1: Proportionalitätskorrekturen (K01–K09 nach Review 6209480030, PR #9)
Claude Sonnet 5.5, Denkaufwand Mittel (Claude Code, Cloud-Sitzung). Branch `vibe/p2-2-5-proportionalitaet-25f40c`. **Lokal geprüft – Nachprüfung und fachliche Abnahme stehen aus; P2.2.5 ist nicht freigegeben.** Keine neue Abhängigkeit; Prozentberechnungen, Prozentstreifenvertrag, Antwortvalidator und Architektur unverändert.
- **K01** Flaschenanzahlen im Ablesegraphen sind diskret: nur ganzzahlige Stützpunkte (`verbindung: 'keine'`), gesuchte Stelle ist eine zulässige Anzahl; Masse/Preis bleibt Ursprungshalbgerade. Abbildungsvertrag unverändert.
- **K02** Dreisatz: gegebene und gesuchte Anzahl stets verschieden (endliche Kandidatenlisten), gesuchte Menge nie gleich einer sichtbaren Angabe gleicher Größenart; alle Dreisatz- und Verhältnisvarianten geprüft.
- **K03** Hinweise zu Verhältnisgleichungen erklären Kürzen/Erweitern anhand der bekannten entsprechenden Größen (Zähler bzw. Nenner), kein Verweis auf die Unbekannte, kein Kürzen bei nicht kürzbarem Bruch (Losaufgabe).
- **K04** Strichmuster hängen nur von der Position A–D ab, nicht von der Richtigkeit; SVG-Beschreibung nennt neutral Linie/Punkte mit Koordinaten (keine Einordnung als Ursprungshalbgerade); `data-art` der Linien neutral (`graphlinie`).
- **K05a** Mengenablenker liegt oberhalb oder unterhalb des richtigen Werts (positiv, typische Abweichungen ± k, ± 2k, ± 1, ± 2). **K05b** Alle vier Verhältnisgleichungen mit x im rechten Nenner; Ablenker aus Zuordnungsfehlern, paarweise nicht gleichwertig.
- **K06** KaTeX-Operator `\cdot` in drei Formeln von M06-PROP-03 korrigiert (`48cdot 100`); Rechnungen unverändert.
- **K07** Fingerprint normalisiert bei schematischen Prozentstreifen die nicht sichtbaren Anteile (`fingerprint.ts`, 1/n je Abschnitt). Fingerprints der 22 früheren Familien unverändert (Prüfsummentest).
- **K08** Referenzprüfung: Ablesen von Achsenbeschriftungen gegen Koordinaten und Skala am gezeichneten SVG, Sachtexte (Zahlen, Einheiten) gegen Rechenmodell und Erwartungswert, KaTeX-Maskierung, Hinweisprüfung, Optionsstruktur. Beide Review-Mutationen werden erkannt (Test `prop-mutation.test.ts`, auch gegen den Vorgängercode belegt).
- **K09** Dokumentation, Abnahmebericht und Vorschauen neu erzeugt; P2.2.4 als abgeschlossen/freigegeben/gemergt/deployed vermerkt; PROP-03 hat 13 Varianten; Graphenauswahl-Vorschau mit zwei verschiedenen Seeds.
- **Offen:** O14 (Quellenabgleich P2.2.3) und amtliche PDF-Sichtprüfung weiterhin offen. O15/O16: erfolgreiche Chromium-Sichtprüfung im unabhängigen Review dokumentiert; die geänderten Graphen wurden in dieser Sitzung gezielt erneut in Chromium geprüft (`scripts/zuordnung-visual-check.mjs`, `scripts/prozentstreifen-visual-check.mjs`: keine Auffälligkeiten).

## 0.8.0-prototype – 2026-12-06 – P2.2.5 Teil B: Prozentrechnung und Gesamtabschluss (Teile A und B) (Datumsbereinigung: Commit a050ce0 vom 06.12.2026; frühere Angabe 2026-12-07 war ein Datumsfehler)
DeepSeek V4.1 Flash, Denkaufwand automatisch (Mistral Hosted in Mistral Vibe Cloud). Branch `vibe/p2-2-5-proportionalitaet-25f40c`.
**Lokal geprüft – nicht unabhängig nachgeprüft, nicht fachlich abgenommen, nicht freigegeben.** Keine Änderung an Spielwelt, Fahrphysik,
Touchsteuerung, Missionssystem, HUD, XP, Rang oder Spielstand; keine neue Abhängigkeit; PROP-01/02 unverändert.
- **M06-PROP-03 Prozentrechnung** (RS-M6-LB6, Jahrgangsstufe 6, Profil alle, ohne Taschenrechner): 13 Varianten in drei Stufen (4 + 4 + 5) –
  einfache Prozentsätze und Erkennen der drei Grundgrößen, allgemeine Prozentwert-, Grundwert- und Prozentsatzaufgaben mit Dezimalkomma,
  Ablesen am Prozentstreifen, einstufige Rabatte und Preissteigerungen, Sportstatistik, Anteile von Personengruppen, Füllstände mit
  Einheitenumrechnung (hl → l). Genau eine gesuchte Größe je Aufgabe, exakte rationale Arithmetik, keine Rundung, ganzzahlige Anzahlen,
  centgenaue Geldbeträge, Grundwert positiv.
- **Antwortvertrag:** Bei gesuchtem Prozentsatz wird der Prozentzahlenwert eingegeben (15 bei vorgegebenem Prozentzeichen),
  `requiredForm = 'integer'`; kein neuer Antworttyp und kein neuer Parser.
- **Neue Abbildungsart `prozentstreifen`** (deklarativ, JSON-kompatibel): Gesamtstreifen entspricht 100 %, Teilflächen proportional zu den
  Anteilen, Beschriftung der bekannten Größen, gesuchte Größen mit „?“. Ist der Prozentsatz gesucht, wird schematisch gezeichnet (gleiche
  Breiten, sichtbar „nicht maßstäblich“), damit die Abbildung die Lösung nicht verrät. Datenprüfung in `src/math/prozent.ts`, Zeichnung im
  bestehenden SVG-Renderer. Geometrie-, Algebra- und Teil-A-Abbildungen sowie alle bisherigen Fingerprints bleiben unverändert.
- **Tests:** 3000 neue Generatorinstanzen (1 Familie × 3 Stufen × 1000 Seeds), damit **75 000** insgesamt bei 25 Familien; 594 Unit-Tests
  (19 neu), unabhängige Nachrechnung aus den sichtbaren Inhalten, zwölf Gegenproben (u. a. vertauschter Grundwert, Faktor 100, falsche
  Bezugsgröße beim Preisnachlass, Division durch null, verräterischer Prozentstreifen); `npm ci`, `npm run check`, `npm audit` (0
  Schwachstellen) und `git diff --check` erfolgreich.
- **Quellen:** Fachlehrplan RS 6 LB6 (4. Kompetenzerwartung) und Grundlegende Inhalte 6, S. 22–24, in dieser Sitzung tatsächlich abgerufen
  und ausgewertet; Prozentstreifen ist eine Projektentscheidung (im amtlichen Material nicht abgebildet). Einschränkungen in CURRICULUM_SOURCES.md.
- **Abnahme:** `docs/abnahme/P2.2.5-proportionalitaet.md` um drei reguläre und acht Spezialbeispiele ergänzt, neue Vorschau
  `docs/abnahme/P2.2.5-prozentstreifen-vorschau.html`; Browser-Sichtprüfung in dieser Umgebung nicht möglich (O16; inzwischen abgeschlossen, siehe 0.8.1/0.8.2), rechnerische
  Beschriftungsprüfung ersatzweise in der Testsuite. Versionsabhängige Berichte neu erzeugt.
- **Korrektur:** Die P2.2.4-Statusangabe „Teil B folgt auf demselben Branch“ ist überholt und wurde in TASK_GENERATORS.md richtiggestellt
  (Teil B ist seit 0.7.0-prototype umgesetzt; historischer Stand – P2.2.4 ist inzwischen abgeschlossen, freigegeben, gemergt und deployed).
- P2.2.5 ist **nicht freigegeben**; unabhängige Prüfung (GPT-6.2 Sol / Codex) und fachliche Abnahme stehen aus.

## 0.7.3-prototype + P2.2.5 Teil A (Direkte Proportionalität) – Branch `vibe/p2-2-5-proportionalitaet-25f40c`
Ohne Versionsanhebung; Teil B hat die Version anschließend auf 0.8.0-prototype angehoben.
- **M06-PROP-01 Direkte Proportionalität erkennen und darstellen** (RS-M6-LB6, Jahrgangsstufe 6, Profil alle, ohne Taschenrechner):
  neun Varianten in drei Stufen – Zuordnungsvorschriften beurteilen, Tabellen prüfen, Gegenbeispiele unterscheiden, Proportionalitätsfaktor
  bestimmen, Tabellenwerte ergänzen, Werte am Graphen ablesen, Ursprungshalbgerade unter vier Teilgraphen erkennen, fehlerhafte Tabellenzeilen
  finden, Aussagen beurteilen.
- **M06-PROP-02 Dreisatz und Verhältnisgleichungen**: neun Varianten – Dreisatz über die Einheit (Stückpreise, Mengen, gleichmäßige
  Leistungen), Verhältnisgleichungen durch Kürzen und Erweitern lösen (auch als Single Choice), Dreisatz mit Einheitenumrechnung,
  Angaben aus einer Tabelle, Verhältnisgleichung in einem Sachkontext.
- **Neue Abbildungsart `zuordnungsgraph`** (deklarativ, JSON-kompatibel) mit Achsen, Teilstrichen, Ursprung O, Punkten und den
  Verbindungsarten Ursprungshalbgerade, Gerade und einzelne Punkte; Datenprüfung in `src/math/zuordnung.ts`, Zeichnung im bestehenden
  SVG-Renderer (`src/geometry/svgRenderer.ts`). Geometrie- und Algebra-Abbildungen sowie alle bisherigen Fingerprints bleiben unverändert.
- Tests: 6000 neue Generatorinstanzen (2 Familien × 3 Stufen × 1000 Seeds), damit 72 000 insgesamt; unabhängige Nachrechnung aus den
  sichtbaren Inhalten, 12 Gegenproben, 20 Regressionstests, Graphvorschau unter `docs/abnahme/P2.2.5-graphen-vorschau.html`.
- P2.2.5 ist nicht freigegeben: unabhängige Prüfung und fachliche Abnahme stehen aus.

## 0.7.3-prototype – 2026-12-05 – P2.2.4.3: Letzte Restkorrekturen nach Review 6206657030 (PR #8)
Claude Sonnet 5.5, Denkaufwand Mittel. Nur K04, K05, K06. **Nicht unabhängig nachgeprüft, nicht fachlich abgenommen, nicht freigegeben.**
- **K04:** kontextspezifische Begriffe (Buchungsgebühr, Gewicht der leeren Kiste, im Fass verbleibende Wassermenge) in Hinweisen, Lösungsweg und Antwort.
- **K05:** Fehlwert aus G bei nicht leerer Lösungsmenge ober- oder unterhalb der Lösung (seedabhängig, Grenze von ℕ beachtet).
- **K06:** Regressionstests für Sachbegriffe und Rangverteilung mit Gegenproben.

## 0.7.2-prototype – 2026-12-05 – P2.2.4.2: Algebra-Restkorrekturen nach Review 6205397146 (PR #8)
Entwicklermodell: Claude Sonnet 5.5, Denkaufwand Mittel. Behebt ausschließlich K01, K02, K04, K05, K06; K03 und K07 waren bestanden. **Nicht unabhängig nachgeprüft, nicht fachlich abgenommen, nicht freigegeben.**
- **K01:** Referenzprüfer wertet Funktionsköpfe (`T(9)`, `T(x)`) mit der Termdefinition aus den Parametern aus; vier verbindliche Gegenproben.
- **K02:** Gegenbeispieloptionen aus strukturierten Aussagen, Klartext und KaTeX identisch; Referenz prüft beide Darstellungen (Gegenproben: vertauschte Formeln, veränderter Zahlenwert).
- **K04:** „Eintrittskarte“ einheitlich, Fass mit gleich großen, vollständig gefüllten Eimern; gezielte Sachtexttests.
- **K05:** Grundmengenoptionen mit zwei Werten aus G und einem außerhalb (feste Kandidatenliste, deterministisch); unabhängige Ablenkerqualitätsprüfung.
- **K06:** Aussagekraft über die Gegenproben aus K01, K02, K04, K05. 541 Unit-Tests; Abnahmebericht und Geometrievorschau neu erzeugt.

## 0.7.0-prototype – 2026-12-05 – P2.2.4: Terme und Gleichungen (Teile A und B)
Entwicklermodell: GLM 5.3 (Mistral Hosted in Mistral Vibe Cloud, Denkaufwand automatisch). Branch `vibe/p2-2-4-terme-gleichungen-fc3636`. **Lokal geprüft – nicht unabhängig nachgeprüft, nicht fachlich abgenommen, nicht freigegeben.** Keine Änderung an Spielwelt, Fahrphysik, Touchsteuerung, Missionssystem, HUD, XP, Rang oder Spielstand; keine neue Abhängigkeit; bestehende Generatoren unverändert.
- **Drei neue Familien (Thema `RS-M6-LB5`, Jg. 6, Profil „alle“, ohne Taschenrechner; je drei Stufen):** M06-ALG-01 Terme und Termwerte (inkl. Wertetabellen nach dem `tabelle`-Vertrag), M06-ALG-02 Termumformungen und Termäquivalenz (ausschließlich Single Choice, strukturelle Normalformprüfung, Gegenbeispiele), M06-ALG-03 Gleichungen und Sachaufgaben (x + b = c und a · x = c mit Umformungsstrich; Zahlrätsel und Sachaufgaben rückwärts; Grundmengen ℕ/ℤ/ℚ, leere Lösungsmengen als Single Choice).
- **Interne Termdarstellung:** kleine strukturierte Linearform { a, b } exakt rational (`src/math/generators/linTerm.ts`); kein eval, kein new Function, keine allgemeine Algebraengine, kein Mengen- oder Gleichungsparser.
- **Datenvertrag:** `AnswerChoice.formula` (optional, rückwärtskompatibel; Renderer-Vertrag für P2.3 in `src/math/types.ts` dokumentiert); mathematische Antwortoptionen gehen in den Fingerprint, sobald vorhanden – **alle bisherigen Fingerprints unverändert** (Regressionstests mit 12 Basis-Seeds und Teil-A-/Teil-B-Seeds).
- **Abnahmebericht:** `docs/abnahme/P2.2.4-terme-gleichungen.md` (9 reguläre Beispiele aus Teil A und B sowie Spezialbeispiele zu Grundmengenprüfung, leerer Lösungsmenge, Bruchlösung, Rückwärtsrechnen und Sachaufgaben), erzeugt aus dem tatsächlichen Code.
- **Quellen:** Fachlehrplan RS 6 (LB 5) tatsächlich abgerufen; ISB-Übersicht „Gleichungen“ (l311733) Landingpage abgerufen, PDF nicht heruntergeladen; Grundlegende Inhalte 6 und Zeichenkatalog als PDF nicht heruntergeladen (siehe CURRICULUM_SOURCES.md).
- **Tests:** 30 neue Unit-Tests (524 insgesamt), 9 000 neue Generatorinstanzen (insgesamt 66 000), unabhängige BigInt-Referenz mit eigenem Ausdruckauswerter, 12 Gegenproben; `npm ci`, `npm run check`, `npm audit`, `git diff --check` erfolgreich.
- **Dokumentation:** AGENTS, ARCHITECTURE, CURRICULUM(_SOURCES), MATH_STYLE_GUIDE, TASK_GENERATORS, MATH_VALIDATION, DECISIONS (T89–T99), TESTING, TASKS, ROADMAP; überholte P2.2.3-Statusangaben wahrheitsgemäß korrigiert. Kein Merge, kein Deployment, keine Freigabe.

## 0.6.1-prototype – 2026-12-05 – P2.2.3.1: Geometriekorrekturen nach unabhängigem Review (PR #7, Review 6199370225)
Entwicklermodell: Claude Sonnet 5.5, Denkaufwand Mittel. Behebt ausschließlich die Befunde K01–K06; Rechenwerte, Generatorfamilien und Architektur unverändert. **Nicht unabhängig nachgeprüft, nicht fachlich abgenommen, nicht freigegeben.**
- **K01:** „Alle Winkel … sind rechte Winkel“ (L-Figuren, Ergänzung, Grundstück) ersetzt durch „Alle benachbarten Seiten (der abgebildeten Figur) stehen senkrecht aufeinander.“ (`geo01.ts`, `geo03.ts`); L-Figuren tragen keine Markierung am 270°-Winkel.
- **K02:** Renderer zeichnet das Einheitsraster nach den Flächenfüllungen und vor Aussparungen und Rändern; Zuschnitt auf die Figur ohne Aussparungen (even-odd).
- **K03:** `pruefeNetz` prüft die Zuordnung ab/ac/bc gegen die gefaltete Lage (gegenüberliegende Flächen gleich, je Zuordnung genau ein Flächenpaar, Abmessung der Normalenachse passt zur Maßangabe); gleichwertige Zuordnungen bei a = b oder b = c und Würfel bleiben gültig.
- **K04:** Richtungsangaben (links/rechts/oben/unten/waagerecht) in `geo08.ts` und `geo03.ts` durch Streckenbezeichnungen und Teilflächen A₁–A₃ ersetzt.
- **K05:** Testprüfung `pruefeSvg` leitet den Bogenmittelpunkt aus dem Sweep-Flag ab und verlangt, dass er auf der Figur liegt und die Bogenenden auf den Schenkeln liegen; umgekehrte Bogenrichtung wird erkannt. Produktionsdarstellung unverändert.
- **K06:** `isSimplePolygon` erkennt Berührungen nicht benachbarter Ränder; Aussparungen: Kantenmitten innen, keine gemeinsamen Punkte mit dem Außenrand, keine Außenecke in der Aussparung.
- **K07:** `tests/unit/geo-review-regression.test.ts` (20 Tests, 494 insgesamt); Abnahmebericht neu erzeugt (27 Beispiele + 15 Spezialbeispiele, darunter die Review-Seeds).

## 0.6.0-prototype – 2026-12-05 – P2.2.3: Neun Generatorfamilien zu Geometrie mit SVG-Abbildungen (Jahrgangsstufen 5 und 6)
Neues Entwicklungspaket auf der Basisengine (Ausgang `5bf70a4`, 0.5.2-prototype). Entwicklermodell: Claude Sonnet 5.5, Denkaufwand Hoch. **Lokal geprüft – nicht unabhängig geprüft, nicht fachlich abgenommen, nicht freigegeben.** Keine Änderung an Spielwelt, Fahrphysik, Touchsteuerung, Missionssystem, HUD, XP, Rang oder Spielstand; keine neue Abhängigkeit; bestehende Generatoren unverändert.
- **Neun Familien (je drei Stufen, Profil „alle“):** M05-GEO-01 Umfang, M05-GEO-02 Rechteck/Quadrat, M05-GEO-03 zusammengesetzte Figuren und Flächeneinheiten (Thema `RS-M5-LB5`); M06-GEO-01 Dreieck, M06-GEO-02 Parallelogramm, M06-GEO-03 Trapez, M06-GEO-04 Drachenviereck und Raute, M06-GEO-05 zusammengesetzte Flächen, M06-GEO-06 Oberfläche von Würfel und Quader (Thema `RS-M6-LB3`).
- **Flächeneinheiten:** mm², cm², dm², m², a, ha, km² in `units.ts` (exakt, BigInt über gekürzte Faktorquotienten); bestehende Umrechnungen unverändert.
- **Datenvertrag:** `TaskFigure` um deklarative, JSON-kompatible Figuren erweitert (`ebene-figur`, `schraegbild`); Prüfung der Figurdaten und der Netzfaltbarkeit in `src/math/geometry.ts`.
- **SVG-Renderer** `src/geometry/svgRenderer.ts` (eigenständig, keine neue Bibliothek, **nicht** in Spiel und Produktionsbuild eingebunden); rechte Winkel ausschließlich als 90°-Winkelbogen mit Punkt auf der Winkelhalbierenden.
- **Abnahmebericht:** `docs/abnahme/P2.2.3-geometrie-vorschau.html` (27 Beispielaufgaben mit festen Seeds, 11 Spezialbeispiele), erzeugt aus dem Code, nicht Teil des Produktionsbuilds.
- **Tests:** 55 + 2 neue Unit-Tests (474 insgesamt), 27 000 Generatorinstanzen mit unabhängiger Referenz aus der Abbildung, 12 Gegenproben; visuelle Chromium-Prüfung (38 Abbildungen × 3 Breiten).
- **Quellen:** Fachlehrpläne und Zeichenkatalog waren in dieser Sitzung nicht abrufbar; keine neue Quellenprüfung (siehe CURRICULUM_SOURCES.md).
- **Dokumentation:** MATH_STYLE_GUIDE, TASK_GENERATORS, MATH_VALIDATION, CURRICULUM(_SOURCES), ARCHITECTURE, DECISIONS (T74–T87), TESTING, TASKS, ROADMAP, AGENTS. Kein Merge, kein Deployment, keine Freigabe.

## 0.5.2-prototype – 2026-12-04 – P2.2.2.2: Gezielte Restkorrekturen nach Review `pullrequestreview-6197936882`
Korrekturrunde zu `541bce5518a266290c101b5a1db4bbdeb72bbde3` (0.5.1-prototype; Review CHANGES REQUESTED, nur R01/R02/R09 offen). Entwicklermodell: Mistral Large 4 (Mistral Hosted, Denkaufwand automatisch). **Lokal geprüft – nicht unabhängig nachgeprüft, nicht fachlich abgenommen.** Nur R01, R02 und R09 bearbeitet; R03–R08 unverändert. Keine neuen Abhängigkeiten, keine Änderung an Spielcode, Missionen, UI oder der freigegebenen Basisengine.
- **R01 GRO-01:** Die Optionsliste („Zur Auswahl stehen: …“, richtige Antwort stets an erster Stelle) wurde vollständig aus Hinweis 2 der Plausibilitätsvorlagen entfernt; die Hinweise führen nur noch mit Vergleichsgrößen und Denkstrategien zur Lösung (Beispiel Trinkglas: „Ein Glas fasst viel mehr als ein Teelöffel (etwa 5 ml), aber deutlich weniger als eine Milchpackung (1 l).“). Alle betroffenen GRO-01-Vorlagen geprüft.
- **R02 GRO-02:** Die unzulässige Gleichsetzung von Maßzahl und Größe im Hinweis („350 m sind 350 : 1000 = 0,35 km“) durch die korrekte Größengleichung ersetzt: „350 m = (350 : 1000) km = 0,35 km. Addiere dazu 2 km.“ Alle Vorlagen des Umrechnungsmusters geprüft (Hinweise und Musterlösungen); Umrechnungsarithmetik unverändert.
- **R09 Tests:** 5 neue gezielte Regressionstests in `tests/unit/math-generators-gro-review.test.ts` (insgesamt 417 Unit-Tests), inkl. Gegenproben, die die ursprünglichen Fehler am alten Wortlaut erkennen, und Geldvalidierung über den öffentlichen Validator `validateAnswer` (erwartet 22,50: „22,5“ und „22,50“ correct, „22,51“/„22,49“ incorrect); bestehende 30 000 Generatorprüfungen unverändert.
- **Dokumentation:** TASKS.md, TESTING.md, TASK_GENERATORS.md, MATH_STYLE_GUIDE.md (Hinweise verraten keine Antwort; Gleichungen in Hinweisen einheitenkorrekt), AGENTS.md. Version 0.5.2-prototype. Kein Merge, kein Deployment, keine Freigabe.

## 0.5.1-prototype – 2026-12-04 – P2.2.2.1: Korrekturen der Größen-Generatoren nach Review `pullrequestreview-6197312672`
Korrekturrunde zu `3631269b329935cc36990ca67fa36000921c5992` (0.5.0-prototype; Review CHANGES REQUESTED, CI 5/5 grün). Entwicklermodell: Claude Sonnet 5.5 (Denkaufwand mittel). **Lokal geprüft – nicht unabhängig nachgeprüft, nicht fachlich abgenommen.** Keine neuen Abhängigkeiten, keine Änderung an Spielcode, Missionen, UI oder der freigegebenen Basisengine.
- **R01 GRO-01:** sämtliche statischen Größenvorstellungen fachlich überarbeitet (u. a. „einfaches neues Kinderfahrrad“ 200 €, Linienbus, Hühnerei, reguläre Fußballspielzeit 90 min ohne Pause, Trinkglas 250 ml mit korrekten Teelöffel-/Milchpackungs-Vergleichen, Schokolade statt Briefmarke); Optionen unterscheiden sich um mindestens eine Größenordnung; Hinweis 1 mit Alltagsankern der Größenart, Hinweis 2 gegenstandsbezogen; Zeitvergleich nennt die tatsächlichen Faktoren (60, 3600, 24).
- **R02 GRO-02 Stufe 3:** Zweig `sachkontext` verlangt jetzt gemischte Einheiten, die in der größeren Einheit mit Komma zusammenzuführen sind (2 km 350 m = 2,35 km); Hinweise nennen die tatsächlichen Schritte; keine Operation „durch 1“; realistische Zeitkontexte (Film statt Unterrichtsstunde).
- **R03 GRO-03:** Sachtexte mit eindeutiger Frage (Film „ohne Pause insgesamt … Wie lang ist der Teil, der danach noch zu sehen ist?“), gegenstandsbezogene mehrschrittige Aufgaben (Kabel: Länge statt Masse, Beutel Äpfel, Flaschen Saft), Tabellen mit passender Spaltenüberschrift; Parameter `kisten`/`jeKiste`/`verpackung` zu `anzahl`/`jeStueck`/`zusatz` umbenannt.
- **R04 GRO-05:** Proportionalität steht im Aufgabentext (gleich lange Stangen, gleich schwere Beutel usw.), Kommawerte je Gegenstand realistisch; Tabelle mit verschiedenen Zeilen und von beiden Zeilen verschiedener Zielanzahl; Plausibilitätskontrolle mit richtiger Richtung (mehr bzw. weniger Schrauben); große Industrieschrauben.
- **R05:** Einheitennamen im Dativ („in Kilometern“, „in Sekunden“) über die Tabelle in `units.ts`; Geldbeträge in Dreisatz-Sachtexten mit zwei Nachkommastellen (reine Darstellung, wertgleiche Eingaben bleiben richtig).
- **R06 `convertQuantity`:** gekürzter Faktorquotient statt großer Zwischenwerte (2 t → 2000 kg, 5000 kg → 5 t, 6000 kg → 6 t); Wertebereichsgrenzen der Rationalarithmetik unverändert.
- **R07:** der Fingerprint-Schlüssel `choices: null` ändert einmalig alle bisherigen numerischen Fingerprints (T63); wegen fehlendem Spielstandssystem akzeptiert, keine Migration, Hashalgorithmus unverändert (DECISIONS.md T73).
- **R08:** neue Variante `massstab-vergroesserung` (Stufe 3, Antwortform `? : 1`); strukturierte Antwortform `params.antwortform` (`'1:?'` bzw. `'?:1'`); Zugriff auf Zieleinheiten für P2.3 dokumentiert (TASK_GENERATORS.md).
- **R09 Tests:** 29 neue gezielte Tests in `tests/unit/math-generators-gro-review.test.ts` (insgesamt 412 Unit-Tests; die bestehenden 30 000 Generatorprüfungen laufen unverändert in den Projekttests).
- **Dokumentation:** vier Qualitätskriterien für Sachaufgabengeneratoren (TASK_GENERATORS.md, MATH_STYLE_GUIDE.md), DECISIONS.md T69–T73, TASKS.md, TESTING.md, AGENTS.md. Version 0.5.1-prototype. Kein Merge, kein Deployment, keine Freigabe.

## 0.5.0-prototype – 2026-12-04 – P2.2.2: Fünf Generatorfamilien zum Lernbereich 4 „Größen“ (Jahrgangsstufe 5)
Neues Entwicklungspaket auf der freigegebenen Basisengine (`5524e46`, 0.4.4-prototype). **Lokal geprüft – nicht
unabhängig nachgeprüft, nicht fachlich abgenommen.** Keine Änderung bestehender Spielmechanik, keine Missions-,
UI- oder Renderer-Integration, keine neuen Abhängigkeiten, kein Mutationsskript (D23).
- **M05-GRO-01 Größenvorstellungen und Einheiten:** Maßzahl/Maßeinheit unterscheiden, passende Maßeinheit wählen,
  plausible Größenordnungen (Geld, Masse, Länge, Zeit, Hohlmaß), Vergleiche „am größten/am kleinsten“ über
  verschiedene Einheiten. Neu: Antworttyp `single_choice` mit vier Optionen, stabilen IDs A–D, deterministischer
  Reihenfolge und Validierung ausschließlich über die Antwort-ID.
- **M05-GRO-02 Einheitenumrechnungen:** ganzzahlige Umrechnungen in beide Richtungen, Kommaschreibweise,
  Alltagsbrüche, gemischte Einheiten (z. B. 2 h 35 min) und Sachkontexte; alle fünf Größenarten.
- **M05-GRO-03 Rechnen mit Größen:** Summe, Differenz, Vervielfachen, Teilen; Rechnen über verschiedene Einheiten;
  mehrschrittige Sachaufgaben und eine deklarative Tabelle.
- **M05-GRO-04 Maßstab:** wirkliche Länge, Zeichnungslänge, Maßstabsbestimmung („1 : ?“), Verkleinerungen 1 : n und
  Vergrößerungen n : 1 mit Einheitenumrechnung; keine Flächen-/Volumenmaßstäbe, keine Zeichenaufgaben (UI offen).
- **M05-GRO-05 Dreisatz:** Vermehrfachen/Teilen, klassischer Dreisatz mit Kommawerten, mehrschrittige Aufgaben mit
  Umrechnung und Tabellenangaben; Musterlösung in der schulüblichen Dreizeilenform mit ≙ (amtliches Zeichen
  „entspricht“); keine indirekte Proportionalität, keine Prozentrechnung.
- **Technik:** neue zentrale Umrechnungstabelle `src/math/units.ts` (ganzzahlige Faktoren, exakte rationale
  Arithmetik, keine Gleitkommavergleiche); Aufgabenvertrag minimal erweitert (`single_choice`, `choices`,
  `expectedChoiceId`, Tabellen-Abbildung); Fingerprint berücksichtigt die präsentierten Antwortmöglichkeiten, nicht
  die ID der richtigen Antwort; alle Antworten exakt, ohne Rundung und ohne Toleranz (O13).
- **Tests:** 383 Unit-Tests (davon 39 neue), **30 000 Generatorprüfungen** (15 000 neue), unabhängige Einheitentabelle
  und ein eigener Größenparser in `tests/unit/mathReference.ts`, Vergleich mit den amtlichen Umrechnungszahlen und
  Beispielen; `npm audit` 0 Schwachstellen; `git diff --check` sauber. Browser-Tests nicht lokal wiederholt
  (Spielcode unverändert); GitHub-CI siehe PR.
- **Dokumentation:** CURRICULUM.md, CURRICULUM_SOURCES.md, TASK_GENERATORS.md (inkl. Korrektur der veralteten
  Fingerprint-Beschreibung nach T51), MATH_VALIDATION.md, MATH_STYLE_GUIDE.md, DECISIONS.md (T59–T68), TESTING.md,
  TASKS.md, ARCHITECTURE.md, AGENTS.md. Version 0.5.0-prototype. Kein Merge, kein Deployment, keine Freigabe.

## 0.4.4-prototype – 2026-12-04 – P2.2.1.4: Bewusste Umfangsänderung – automatisches Mutationsskript entfernt (Game-Director-Entscheidung)
Nach Review `pullrequestreview-6194847897` (neun von zehn Befunde bestätigt; R10 offen, betraf ausschließlich die Zuverlässigkeit des eigenentwickelten Mutations-Hilfsskripts). **Entscheidung des Game Directors:** kein eigenes Mutationstest-Framework weiterentwickeln; das automatische Mutationsskript wird aus dem Projektumfang entfernt. **R10 wird nicht als technisch erfolgreich repariert dargestellt** – das beanstandete Hilfsskript (`scripts/mutation-checks.mjs`, npm-Befehl `test:mutations`) wurde aufgrund dieser Entscheidung entfernt und die entsprechende Anforderung aufgehoben. Gezielte manuelle Gegenproben bleiben bei zukünftigen kritischen Implementierungen möglich, sind aber kein verpflichtender automatischer Prüfungsbestandteil. Historische Reviewberichte und Testergebnisse bleiben erhalten.
- Entfernt: `scripts/mutation-checks.mjs`, npm-Skript `test:mutations`. Keine weiteren Referenzen auf das Skript in CI oder Doku.
- Unverändert: alle 344 Unit-Tests (inkl. mathematischer Regressionstests), alle 15 000 Generatorprüfungen, die unabhängige BigInt-Referenzimplementierung (`tests/unit/mathReference.ts`), alle fünf CI-Pflichtjobs, Mathematikengine und Spielcode. Keine neuen Abhängigkeiten, kein Ersatzframework.
- **Prüfungen:** `npm run check` (344/344 Unit-Tests, 15 000 Generatorinstanzen, Build ok), `npm audit` (0 Schwachstellen), `git diff --check` sauber; GitHub-CI siehe PR #5. Version 0.4.4-prototype. Kein Merge, kein Deployment, keine Freigabe.

## 0.4.3-prototype – 2026-12-04 – P2.2.1.3: Zwei Restkorrekturen nach Review `pullrequestreview-6193382988` (zur Nachprüfung bereit)
Korrekturrunde zu `8f5fc252c3bd9d217dc7f60e1cea0bafbe503675` (0.4.2-prototype; Review CHANGES REQUESTED, acht von zehn Befunden unabhängig bestätigt, CI 5/5 grün). Entwicklermodell: Mistral Large 4 (Mistral Vibe Cloud). **Nicht unabhängig nachgeprüft, nicht fachlich abgenommen.** Keine neuen Abhängigkeiten, keine Änderung der bestätigten Engine.
- **R06 (INT-03 Stufe 3, `klammern-produkt`):** Die Nachzieh-`while`-Schleife wurde entfernt. Der Summand `d` wird direkt per deterministischem `rand.pick` aus allen zulässigen Werten in [−10, 10] außer dem Wert mit `b·(−c)+d = 0` gewählt – garantierte Terminierung, Klammerwert ≠ 0, Operandengrenzen und Determinismus unverändert. `review/493` und `review/721` erneut geprüft (Klammerwerte −1 bzw. 1).
- **R10 (Mutationsskript):** Jede Mutation G1–G10 hat eine ausdrückliche Zuständigkeitsliste (Testdatei + Namteil); es werden nur die zugeordneten Tests ausgeführt (`-t`). Eine Mutation gilt nur als erkannt, wenn im Vitest-JSON-Bericht ein zuständiger Test tatsächlich lief und mit `AssertionError` oder einem aus `src/math/` geworfenen Produktcode-Fehler fehlschlug. Hook-Fehler, sachfremde Tests, defekte Konfiguration, fehlende/ungültige Berichte und null ausgeführte Tests sind Infrastrukturfehler (Exit 2). Gegenproben 1–7 im Skript verankert und bestanden; 10/10 Mutationen erkannt, Exit 0.
- **Prüfungen:** `npm run check` (344/344 Unit-Tests, 15 000 Generatorinstanzen bestanden, Build ok), `npm run test:mutations` (10/10 + Gegenproben, Exit 0), `npm audit` (0), `git diff --check` sauber. Browser-Tests nicht lokal wiederholt – GitHub-CI von PR #5.
- **Dokumentation:** DECISIONS.md, TESTING.md, TASKS.md, AGENTS.md (Modell P2.2.1.3). Version 0.4.3-prototype.

## 0.4.2-prototype – 2026-12-04 – P2.2.1.2: Gezielte Restkorrekturen nach Abschlussreview von PR #5 (zur Nachprüfung bereit)
Korrekturrunde zu `fbcdb934e38c50f9a4af1dbaf8efe3747d0c6066` (0.4.1-prototype; Abschlussreview `pullrequestreview-6191331351`: CHANGES REQUESTED, vier verbleibende Abnahmeblocker R06/R07/R08/R10; die übrigen sechs Reviewpunkte unabhängig bestätigt). Entwicklermodell: Mistral Large 4 (Mistral Vibe Cloud). **Nicht unabhängig nachgeprüft, nicht fachlich abgenommen.** Keine Änderung an Spielmechanik, UI, CI oder Abhängigkeiten; keine Architekturänderung.
- **R06 Generatorgrenzen INT-03:** Stufe 3, Muster `klammern-produkt` – der Klammerwert wird beim Ziehen des letzten Summanden ungleich null sichergestellt (`review/493`: 20 − [5 · (−2) + 10] und `review/721` verletzten die dokumentierte Grenze T53). Rechenlogik unverändert; Regressionstests für beide Seeds plus systematische Klammerwert-Prüfung aller drei Stufe-3-Muster in den bestehenden 15 000 Generatorprüfungen.
- **R07 Öffentliche Fingerprint-Funktion:** `taskFingerprint`/`canonicalContentJson` wählen an der gemeinsamen Serialisierungsstelle ausdrücklich nur `prompt`, `promptFormula`, `figure`, `answerType`, `requiredForm`, `targetDenominator` aus; Seed, Generator-ID, Stufe, interne Variante, Hinweise, Musterlösung und weitere Laufzeiteigenschaften gehen nicht ein. Hash-Technik unverändert. `taskFingerprint(task)` = gespeicherter `task.fingerprint`; `review/41`/`review/54` (3/2 − 4/2) öffentlich identisch. Regressionstests zu allen genannten Fällen.
- **R08 Hinweise bei Gegenzahlen:** INT-01 erkennt bei Addition unterschiedlicher Vorzeichen zuerst gleiche Beträge („Die beiden Zahlen sind Gegenzahlen. Ihre Summe ist null.“); bei unterschiedlichen Beträgen bleibt die bestehende Regel. Wirksam in allen drei Stufen und Teilschritten (`review/48`, `review/131`, `review/110` als Regressionstests). Keine allgemeine Hint-Engine eingeführt.
- **R10 Mutations-Gegenproben:** Eine Mutation gilt nur als erkannt, wenn der maschinenlesbare Vitest-JSON-Bericht mindestens einen fehlgeschlagenen Test bei > 0 ausgeführten Tests ausweist. Konfigurations-/Startfehler, Timeouts, fehlende oder ungültige Berichte und null Tests sind Infrastrukturfehler → eindeutige Fehlermeldung, Exit-Code 2 (Baseline fehlgeschlagen: Exit 1). Eingebaute Kontrollprobe gegen den ursprünglichen Falsch-positiv-Fall (defekte Konfiguration nach bestandener Baseline). Alle 10 produktiven Mutationen weiterhin erkannt (jeweils mit fehlgeschlagenen Tests). G7 verankert neu an der Feldauswahl in `fingerprint.ts`.
- **Prüfungen:** `npm ci`, `npm run check` (344/344 Unit-Tests, davon 104 Mathematik-Tests; 15 000 Generatorinstanzen bestanden), `npm run test:mutations` (10/10 erkannt, Kontrollprobe bestanden, Exit 0), Kontrollprobe Infrastrukturfehler (Exit 2 verifiziert), `npm audit` (0 Schwachstellen), `git diff --check` sauber. Playwright-Browser-Tests lokal nicht startbar – GitHub-CI von PR #5 ausstehend.
- **Dokumentation:** DECISIONS.md (Abschnitt P2.2.1.2, T57/T58, Präzisierungen T52/T53), TESTING.md, TASKS.md, AGENTS.md (Regel zur Modellauswahl; tatsächlich eingesetzte Modelle P2.2.1: GLM 5.3, Claude Sonnet 5.5 mittel, Mistral Large 4). Version 0.4.2-prototype; keine neuen Abhängigkeiten.

## 0.4.1-prototype – 2026-12-04 – P2.2.1.1: Mathematikengine, gezielte Nachbesserung nach Codex-Review von PR #5 (zur Nachprüfung bereit)
Korrekturrunde zu `80291b3e4cd15b5f0f2d113c73dee1468ce1e91c` (0.4.0-prototype; Review: CHANGES REQUESTED). **Nicht unabhängig freigegeben, nicht fachlich abgenommen.** Keine Änderung an Spielmechanik, UI, CI oder Abhängigkeiten.
- **R01 (P1) Exakte Arithmetik:** rationale Operationen rechnen intern mit BigInt, kürzen zuerst und prüfen die Grenzen (|n|, d ≤ 10^9) am gekürzten Ergebnis; öffentlicher Typ bleibt `{n, d}` mit JSON-Numbers. `valueEq`, `add`, `sub`, `mul`, `div`, `lcm`, `expandTo` ohne Rundung oberhalb 2^53; kontrollierte Fehler statt falscher Werte; −0 wird zu 0 normalisiert.
- **R02 (P1) Darstellungsform:** Eingabeart und ursprüngliches Nennervorzeichen bleiben erhalten; Formregeln für `integer`, `fraction_reduced`, `fraction_denominator`, `any` (siehe MATH_VALIDATION.md); `-2/-3` und `2/-3` gelten bei gekürzter Form nicht mehr als korrekt, `integer` lehnt Dezimal- und Bruchform ab.
- **R03 (P1) Musterlösungen:** „bereits vollständig gekürzt“ nur noch bei belegtem ggT = 1; gemeinsamer Helfer `simplifySteps` (21/11 − 10/11 = 11/11 = 1 usw.).
- **R04 (P2) Dezimalparser:** Komma und Punkt gleichwertig (keine Sonderregel für drei Nachkommastellen), exakte BigInt-Umwandlung, Kürzen, dann Grenzprüfung; Rohlänge 40 vor `trim()`; führende Nullen dokumentiert.
- **R05 (P2) FRAC-01 Stufe 2:** neue Variante „Bruchteile erkennen und kürzen“ mit deklarativer Abbildung (`figure`, Teilflächenraster).
- **R06 (P2) Generatorgrenzen:** FRAC-02 nie Zähler = Nenner (auch Fallbacks); FRAC-01 Stufe 3 Ausgangsform ≠ Zielform; INT-02 Stufe 3 ohne Nullfaktoren und ±1-Divisoren; INT-03 Stufe 3 ohne Nullklammern. Zusätzlich behoben: Operatorfehler in FRAC-02 Stufe 2 (Varianten „zero/negative/integer“ lieferten Summen statt der benannten Ergebnisse).
- **R07 (P2) Fingerprint:** inhaltsbasiert über Aufgabentext, Formel, Abbildung, Antworttyp, Antwortform und Zielnenner; unabhängig von Seed, Generator, Stufe und Variante.
- **R08 Hinweise:** aufgabenabhängig (INT-01 nach erster Rechnung, INT-02 mit Nullregeln); keine pauschale Vorzeichenregel ohne Kontext.
- **R09 Sprache/Darstellung:** `prompt` (Anweisung/Kontext) und `promptFormula` (KaTeX) getrennt; „Zielnenner“, „Nenner“, „Rechne schrittweise“, „kleinster gemeinsamer Nenner“ statt „kgN“; keine Schrägstrich-Brüche; Tippfehler „verteiltst“ behoben. „Zähhler“ war im geprüften Stand nicht vorhanden – keine Quellcodekorrektur behauptet.
- **R10 Tests:** strengere unabhängige BigInt-Referenz (jedes Formelsegment der Musterlösung, Behauptungsprüfung, Variantenabdeckung, Formmatrix); Gegenproben als Mutationen gegen den Produktcode (`npm run test:mutations`, 10 Mutationen in Kopie des Projekts).
- **Dokumentation:** DECISIONS.md T49–T56 (ältere Einträge T43/T45/T46/T48 als historischer Stand markiert), TASKS.md, TESTING.md, MATH_VALIDATION.md, TASK_GENERATORS.md, MATH_STYLE_GUIDE.md, ARCHITECTURE.md. O (Oberflächeninhalt) bleibt offen, O12/O13 bleiben reserviert.
- Version 0.4.1-prototype; neues npm-Skript `test:mutations`; keine neuen Abhängigkeiten.

## 0.4.0-prototype – 2026-12-04 – P2.2.1 / EDU-03+EDU-04 (teilweise): Mathematische Basisengine und erste Aufgabengeneratoren (zur Prüfung bereit)
Baut auf `main` (`242819e`, Version 0.3.1-prototype) auf. **Nicht unabhängig geprüft, nicht fachlich abgenommen, nicht freigegeben.** Keine Änderungen an Spielmechanik, Fahrzeugphysik, Steuerung, HUD oder Karteninhalten; kein Spielcode importiert das neue Modul.
- **Mathematische Basisengine `src/math/`** (Phaser-unabhängig, TypeScript strict, reine deterministische Funktionen, kein eval, keine Laufzeit-KI, keine neuen Abhängigkeiten): gemeinsame Datentypen und Generatorvertrag; deterministische Seed-Zufallserzeugung (xmur3 + mulberry32); exakte rationale Arithmetik (kanonische Brüche, keine Fließkommarentoleranz, dokumentierte Grenzen); mathematische Formatierung nach dem offiziellen Zeichenkatalog (typografisches Minus, Multiplikationspunkt, Divisionsdoppelpunkt, senkrechte Bruchdarstellung als KaTeX-Strings, deutsches Dezimalkomma); kanonischer seedunabhängiger Aufgabenfingerprint; Antwortvalidierung mit correct/needs_form/incorrect/invalid_input und dokumentierten Parsergrenzen; Registry mit stabilen Generator-/Themen-IDs.
- **Fünf Generatorfamilien mit je drei didaktischen Schwierigkeitsstufen** (alle ohne Taschenrechner, alle Profile, Hinweise und dynamische Musterlösungen aus denselben Parametern): M05-INT-01 Addition/Subtraktion ganzer Zahlen (inkl. Sachkontexte), M05-INT-02 Multiplikation/Division ganzer Zahlen (Divisionen rückwärts konstruiert, Divisor nie null, null als Faktor/Dividend), M05-INT-03 verbundene Rechenoperationen (Punkt vor Strich, Klammern, ganzzahlige Divisionen), M06-FRAC-01 Kürzen und Erweitern (Ausgangsnenner 2–20, Zielnenner ≤ 120, Formregeln für Kürzung und Zielform getrennt), M06-FRAC-02 Addition und Subtraktion von Brüchen (kgN ≤ 120, vollständig gekürzte Endbrüche, konstruierte Sonderfälle null/negativ/ganzzahlig/unechte).
- **Validierung:** verbindliche Referenzfälle aus dem Auftrag als Unit-Tests; „Richtig gerechnet – kürze vollständig!“ bei wertgleichen ungekürzten Endbrüchen; negative Nenner kanonisch normalisiert; Tausendertrennzeichen, Ausdrücke, Exponentialschreibweise und Übergrößen abgelehnt.
- **Quellenprüfung (04.12.2026):** Zeichenkatalog (Stand 12.07.2022), Grundlegende Inhalte 5 (23.04.2025) und 6 (19.04.2024), Fachlehrpläne Mathematik 5/6 direkt abgerufen; Notationen (u, A, V, G, L, O, T(x), GW, PW, p, k, P(x|y), ⊥, ∥, ∝, ≙, ⇔) mit Seitenangaben dokumentiert; Konflikt „O = Oberflächeninhalt vs. Koordinatenursprung“ dokumentiert. ISB-Gleichungen-Übersicht für P2.2.4 offen; EDU-01/EDU-02 insgesamt weiter offen.
- **Tests:** 15 000 Generatorinstanzen (5 Familien × 3 Stufen × 1000) automatisch geprüft (Determinismus, unabhängige BigInt-Referenz, Grenzen, Formregeln, Fingerprint-Konsistenz, Musterlösungs-Korrektheit); Gegenproben erkennen absichtliche Fehler; 299 Unit-Tests bestanden; Build und `npm audit` ohne Befund. Playwright-Browser-Tests in der Sandbox nicht ausführbar (fehlende Systembibliotheken) – GitHub-CI ausstehend.
- **Dokumentation:** Modellzuordnung Phase 2 (D22), technische Entscheidungen T42–T48, offene Punkte O12/O13; AGENTS.md, ARCHITECTURE.md, CURRICULUM.md, CURRICULUM_SOURCES.md, MATH_STYLE_GUIDE.md, MATH_VALIDATION.md, TASK_GENERATORS.md, TASKS.md, TESTING.md aktualisiert. Keine Änderungen am Spielverhalten.

## 0.3.1-prototype – 2026-12-03 – P2.1.1: Korrekturen nach Codex-Review von PR #4 (zur gezielten Nachprüfung bereit)
Korrekturrunde zu `b96403b` (0.3.0-prototype; Review: A CHANGES REQUESTED, B APPROVED). **Nicht unabhängig freigegeben, nicht auf einem physischen iPad getestet.** Keine Funktionserweiterung, keine neuen Abhängigkeiten, Fahrzeugsteuerung und -physik unverändert.
- **R01 (P2):** Gehaltenes Enter/Leertaste löst nach dem Schließen des Anbieterdialogs kein Pausenmenü mehr aus; Wiederholungsimpulse aktivieren keine HUD-Schaltfläche (ereignisbasiert, ohne Zeitsperre). Maus und Touch unverändert.
- **R02 (P2):** Fahrzeugauswahl deterministisch: ein gemeinsamer Kandidatenvergleich (Abstand, Fahrzeug vor Lehrkraft vor Terminal, kleinere ID) für Beschriftung und Auslösung; unabhängig von der Kartenreihenfolge.
- **R03 (P3):** Der Schrittzähler zählt nur ausgeführte Schritte (nach einer ausgelösten Interaktion keine weiteren Schritte, keine angesammelte Zeit); die Kamera wird bei Pausenbeginn auf das Ziel gesetzt (kein Nachlauf). Schritt 1/60 s unverändert.
- **R04 (P3):** Modale Dialoge scrollen bei geringer Höhe (568 × 320 geprüft); „Schließen“ vollständig erreichbar, Spielwelt scrollt nicht.
- **R05 (P3):** Pflichttexte der Karte und Anbieter, die nur aus Whitespace bestehen, werden abgewiesen.
- **Dokumentation:** Unabhängige Nachprüfung von P1.5.1 (APPROVED, PR #4) und Phase-1-Abschluss in TASKS.md/DECISIONS.md (D21); TECH-01 bleibt offen; GDD.md um die Beschriftungen „Sprechen“/„Öffnen“ ergänzt; DECISIONS.md T41.

## 0.3.0-prototype – 2026-12-03 – Phase 2 / P2.1 (GAME-03): Erste Lehrkraft und erstes Auftragsterminal (zur Prüfung bereit)
Baut auf `main` (`e71e808`, Version 0.2.5-prototype) auf. **Noch nicht unabhängig geprüft, noch nicht auf einem physischen iPad getestet, nicht abgenommen.**
- **Abnahme Phase 1 dokumentiert:** Der Game Director hat `0.2.5-prototype` nach dem physischen iPad-Praxistest abgenommen und Phase 2 freigegeben. Reviewstatus mit den vorliegenden Prüfergebnissen abgeglichen (CI inkl. WebKit zu `e71e808` grün, Pages-Workflow gelaufen; eine Codex-Nachprüfung der P1.5.1-Korrekturen ist nicht belegt und bleibt offen) – siehe TASKS.md.
- **Rückwärtsfahren** als offener technischer Erweiterungspunkt festgehalten (EXT-01, O11/D20); nicht Teil von P2.1, Fahrzeugsteuerung unverändert.
- **Lehrkraft:** genau eine stationäre Platzhalter-Lehrkraft `lehrkraft-01` (Kartendaten, neutrale programmgesteuerte Figur, keine externen Grafiken, keine Personendaten) an einem erreichbaren Standort zwischen Start und Kreuzung.
- **Auftragsterminal:** genau ein Terminal `terminal-01` am Gehweg, visuell von der Lehrkraft unterscheidbar (blauer Kasten mit Bildschirm statt goldener Figur), auf der Minimap gekennzeichnet (Dreieck; Lehrkraft: Raute).
- **Steuerung:** Die untere Taste L zeigt zu Fuß in Reichweite „Sprechen“ (Lehrkraft) bzw. „Öffnen“ (Terminal). Reichweite 48 px, keine Interaktion durch Hindernisse, nicht im Fahrzeug, kein automatisches Öffnen. Bei mehreren Möglichkeiten gewinnt das nächste Ziel (Gleichstand: Fahrzeug, Lehrkraft, Terminal, ID). Keine dritte Taste; L/P unverändert.
- **Dialogfenster** (HTML/CSS) über den gemeinsamen Pausemechanismus: Welt pausiert, Eingabe gesperrt und beim Schließen zurückgesetzt, Fokusführung, Schließen per Schaltfläche (Touch/Maus/Tastatur) oder Esc, Schaltfläche mindestens 44 px.
- **Missionsvorbereitung:** Lehrkraft und Terminal zeigen eine klar als „Vorschau – noch keine Mission“ gekennzeichnete Angebotsvorschau (`offer` mit stabiler ID und `preview: true`); keine Aufgaben, keine Annahme. Erste Begegnung mit der Lehrkraft wird in der laufenden Sitzung erfasst („Neu entdeckt!“), ohne XP und ohne Speicherung.
- Keine neuen Abhängigkeiten, keine Änderung an Fahrzeugphysik, Kollision oder Eingabeabstraktion.

## 0.2.5-prototype – 2026-12-03 – Phase 1.5 / GAME-02: Optimierung der Spielsteuerung (zur Nachprüfung bereit)
**Phase 1.5.1 (Korrekturen nach Codex-Review, Commit `889996d`, CHANGES REQUESTED).** Version bleibt `0.2.5-prototype` (noch nicht freigegeben oder veröffentlicht). Noch nicht erneut unabhängig geprüft.
- **R01 (P1):** Aussteigen und die Beschriftung „Aussteigen“ gelten nur bei exaktem Stillstand (`speed === 0`); bei jeder Restgeschwindigkeit bleibt „Bremsen“. Die Schwelle `EXIT_MAX_SPEED` (60 px/s) entfällt.
- **R02 (P2):** Die Touch-Lenkung wird aus dem horizontalen Versatz allein berechnet (eigene Totzone, proportional, begrenzt); der vertikale Versatz hat keinen Einfluss. Fußbewegung unverändert radial.
- **R03 (P2):** Die ursprüngliche Vornormalisierung der Tastaturachse für die Fußbewegung ist wiederhergestellt; die Fahrzeuglenkung erhält den rohen horizontalen Tastaturwert separat.
- **R04 (P2):** Ein beim Einsteigen bereits gehaltenes P beschleunigt das Fahrzeug nicht; erst nach vollständigem Loslassen aller Quellen und neuem Druck. Das gilt auch zwischen Simulationsschritten.
- **R05 (P2):** Der Touch-Pausentest setzt Geschwindigkeit und Berührung bei angehaltener Simulation, erfasst den ersten Schritt und prüft Pause, Eingabereset und Wiederaufnahme bis zum Stillstand.
- Kartenrand-/Ecken-Regressionstests prüfen wieder die tatsächliche Positionsänderung.
- Keine neuen Abhängigkeiten, keine Fahrzeugparameter geändert, kein Rückwärtsgang.

**Ursprüngliche Änderungen 0.2.5-prototype:**
Baut auf `main` (`d5e89fc`) auf. **Abnahme der neuen Steuerung offen bis zum erneuten physischen iPad-Test.**
- Aktionstasten **L** (unten) und **P** (oben) ersetzen E und F vollständig.
- Fahrzeug: Joystick/A/D lenken ausschließlich horizontal (proportional); **P** beschleunigt, **L** bremst (Vorrang vor Gas); W/S, Pfeil hoch/runter und vertikaler Joystick wirken im Fahrzeug nicht mehr; kein Rückwärtsgang. Zu Fuß unverändert.
- Untere Taste: „Einsteigen“ → im Fahrzeug „Bremsen“ → im Stillstand „Aussteigen“ (Ausstieg nur per neuer Betätigung, nie durch Halten oder Tastatur-Wiederholung). Obere Taste „Beschleunigen“ nur im Fahrzeug.
- Rückmeldung: Der bisherige technische Prototyp wurde vom Game Director auf einem physischen iPad getestet; alle bisherigen Funktionen funktionieren laut Abnahmebericht. Optimierungswunsch: getrennte Lenkung/Gas/Bremse.
- Keine neuen Abhängigkeiten, keine Änderung der Fahrzeugparameter.

## 0.2.4-prototype – 2026-12-03 – Phase 1.4: zwei gezielte Fehlerkorrekturen (zur Nachprüfung bereit)
Baut auf Commit `5b09226` (Branch `claude/cool-heisenberg-u95iq7`, Draft-PR #1) auf. **Noch nicht unabhängig freigegeben.**
- **R01:** `InputState` merkt Aktionsflanken nur noch für einmalige Aktionen (`EDGE_ACTIONS`, derzeit `action1`). Die kontinuierliche Handbremse (`action2`) wird ausschließlich über den gehaltenen Zustand gelesen; pro Tipp bleibt kein Eintrag mehr zurück.
- **R02:** Deployment-Gate verlangt für jeden Pflicht-Job gleichzeitig `status === 'completed'` und `conclusion === 'success'`; fehlende oder widersprüchliche Angaben blockieren.
- Keine Änderung am Spielverhalten, keine neuen Abhängigkeiten, kein Phaser-Upgrade.

## 0.2.3-prototype – 2026-12-03 – Phase 1.3: letzte gezielte Korrekturen (zur Nachprüfung bereit)
Baut auf Commit `fca3df4` (Branch `claude/tender-maxwell-muhkig`) auf. **Noch nicht unabhängig freigegeben.**
- **R01:** Aktionstaste vergibt je Berührung einen eigenen Quellschlüssel; ein abgebrochener Tipp (`pointercancel`, `lostpointercapture`) löscht nicht mehr die Flanke eines zuvor gültig beendeten Tipps.
- **R02:** Deployment-Gate liest die Jobs über den versuchsspezifischen Endpunkt (mit Pagination), verlangt gültige `run_attempt`-Werte, ordnet Jobs Lauf, Versuch und SHA eindeutig zu und blockiert bei fehlenden, widersprüchlichen oder unvollständigen Daten.
- **CI:** ein Playwright-Worker je Job; ein Test mit fehlender Wartebedingung korrigiert; 90-s-Budget und Stabilitätszahlen in Kommentar/Doku berichtigt.
- Keine Änderung am Spielverhalten, keine neuen Abhängigkeiten, keine Änderung an Actions/Phaser.

## 0.2.2-prototype – 2026-12-03 – Phase 1.2: Restbefunde R01–R03 (zur gezielten Nachprüfung bereit)
Baut auf Branch `claude/admiring-wright-83a31e`, Commit `cdc04c3` auf (fast-forward, Entwicklungsbranch `claude/tender-maxwell-muhkig`). **Noch nicht unabhängig freigegeben.**
- **R01 (GMA-P1-01):** Abgebrochener Touch (`pointercancel`, unerwarteter `lostpointercapture`) verwirft die noch nicht konsumierte Aktionsflanke genau dieser Quelle (`InputState.cancelAction`); regulärer Tipp (`pointerup`) bleibt zwischen zwei Schritten erhalten.
- **R02 (GMA-P1-07):** Deployment-Gate bestimmt zuerst den jüngsten CI-Push-Lauf (alle Status, Re-Runs über `run_started_at`), dann dessen Ergebnis; WebKit und Audit sind Pflicht-Jobs; nicht eindeutig bestimmbar → blockiert.
- **R03 (GMA-P1-05):** Touch-E2E-Tests warten zustandsbasiert (Sichtbarkeit vor Bounding-Box, Geschwindigkeit und Wegstrecke gemeinsam), Zeitbudget begründet.
- **SHA-Pins:** Alle fünf Actions auf geprüfte Commit-SHAs (Versionstag als Kommentar).
- Keine Änderung am Spielverhalten, keine neuen Abhängigkeiten.

## 0.2.1-prototype – 2026-12-03 – Phase 1.1: Nachbesserungen nach Code-Review (zur Nachprüfung bereit)
Behebt die neun Befunde GMA-P1-01 … GMA-P1-09 des unabhängigen Reviews (Codex, geprüfter Commit 9c155dd). Implementiert, **noch nicht unabhängig freigegeben**.
- **GMA-P1-01 (P1):** Einheitlicher Eingabe-Reset (Tastatur, Joystick, Aktionstasten, Flanken); Pause sperrt Eingaben; Reset auch bei Rückkehr aus dem Hintergrund.
- **GMA-P1-02:** Kartenvalidierung: Pflichtfelder, Zahlen, Randdicken; Spawnprüfung mit derselben Fahrzeuggeometrie wie die Physik.
- **GMA-P1-03:** Einsteigen/Aussteigen berücksichtigt Hindernisse (Zäune, Gebäude, Kartenrand); Ausweichseite beim Aussteigen.
- **GMA-P1-04:** E2E-Tests in browserübergreifende und Chromium-spezifische (CDP) aufgeteilt; WebKit-Projekt führt nur kompatible Tests aus.
- **GMA-P1-05:** Zustandsbasierte statt zeitbasierter E2E-Tests (Spielzeit), sichere Freigabe gehaltener Eingaben, Kartenrand-/Brems-/Pointer-/Pausen-Tests, Unit-Tests für festen Simulationsschritt, Framezeit-Kappung, Flankenkonsum, hohe Geschwindigkeit, enge Ecken, Mehrfachkontakte; Canvas-Fallback-Projekt; Produktionsstart ohne Testparameter.
- **GMA-P1-06:** Testschnittstelle nur im getrennten E2E-Build (`--mode e2e`, `dist-e2e/`); `?e2e` wirkt im regulären Build nicht; Build-Prüfskript.
- **GMA-P1-07:** Pages-Workflow mit Gate (nur `main`, exakter Commit, erfolgreiche CI inkl. E2E), minimalen Rechten; CI um Canvas-Fallback-, WebKit- und Audit-Job erweitert. Actions noch nicht auf SHA gepinnt (offen).
- **GMA-P1-08:** Menü mit Fokusführung (Fokus auf „Weiterspielen“, Fokusfalle, `inert`-Hintergrund, Fokusrückgabe, Dialog-Semantik).
- **GMA-P1-09:** Lebenszyklus: `createApp()/destroy()`, Listener- und HUD-Abbau, keine doppelten Listener nach Neustart.
- Version `0.2.1-prototype`. Keine neuen Spielfunktionen, keine neuen Abhängigkeiten.

## 0.2.0-prototype – 2026-12-03 – Technischer Prototyp (Phase 1), zur Prüfung bereit
- Projektgrundlage: Vite, TypeScript (strict), Phaser 3.90, Vitest, Playwright, Lockdatei, CI-Workflow, manueller Pages-Workflow.
- Testkarte „Diedorf (Testkarte)“ (Platzhalter, JSON-datengetrieben) mit Straßen, Gehwegen, Grünflächen, Gebäuden, Kollisionsobjekten und Kartenbegrenzung.
- Spielfigur, Folgekamera mit festem Zoom, gemeinsame Eingabeabstraktion für Tastatur und Touch (Joystick, zwei Aktionstasten).
- Testfahrzeuge mit Arcade-Physik, Ein-/Aussteigen und harmlosen Kollisionen.
- HUD: Weltanzeige, Minimap, Menü (Pause), kontextabhängige Aktionstasten.
- Unit-Tests (Vitest) und Browser-Tests (Playwright/Chromium). Nicht enthalten: Mathematik, Missionen, XP, Speicherstand, Sound, finale Assets.
- Nicht geprüft: echtes iPad, WebKit/Safari, Leistung auf Zielgeräten, GitHub-Actions-Lauf.

## 0.1.0 – 2026-12-02 – Konzeptbaseline
- GDD mit 20 Kapiteln und 13 begleitende Markdown-Dokumente aus der abgeschlossenen Konzeptphase erstellt.
- Bestätigte Regeln, Vorschläge und offene Arbeitsschritte getrennt gekennzeichnet.
- Quellenlinks übernommen, jedoch nicht erneut verifiziert oder vollständig ausgewertet.
- Noch kein Spielcode, keine Tests, keine fertigen Assets, keine Repository-Einrichtung und keine Veröffentlichungsfreigabe.

Diese Versionsnummer ist ein vorgeschlagener Dokumentationsstand, keine veröffentlichte Spielversion.
