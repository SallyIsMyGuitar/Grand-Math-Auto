# Changelog

## Unveröffentlicht – Klicks bei Antworten mit Formeln (KW-5, 30.12.2026)
- Bei Antworten mit Hochzahlen oder Brüchen konnte ein Tipp auf eine sehr schmale Stelle die benachbarte Antwort markieren, weil ein unsichtbarer Teil ihrer Formel darüber lag. Jetzt zählt immer die Schaltfläche, die man sieht. Das gilt auch für Bausteine und Schritte. Gefunden im Spieltest aller vier Welten.

## Unveröffentlicht – Dependabot auch für npm (RS-A1, 30.12.2026)
- Dependabot prüft neben den GitHub Actions jetzt auch die npm-Pakete, wöchentlich montags, höchstens fünf offene Update-PRs. Neue Versionen kommen nur als Pull Request, ohne Auto-Merge. Am Spiel ändert sich nichts.

## Unveröffentlicht – Denkanstöße, Strahlensatz-Skizzen, Musterlösung (KW-4, 30.12.2026)
Aus dem Spieltest Wurzelburg. Texte und Skizzen sind vom Game Director abgenommen (`DECISIONS.md` KW-4-F2).
- **Denkanstöße:** Genauere Meldungen, wenn das Minus vor einem Quadrat mitquadriert, eine negative Zahl falsch quadriert oder beim Potenzieren einer Potenz addiert statt multipliziert wurde, dazu bei „Der verbotene Gast“ zum Unterschied zwischen Gästen und allen Leuten im Haus. Auch eine falsche Auswahl kann jetzt eine genaue Meldung auslösen.
- **Strahlensatz:** Alle Skizzen sind maßstäblich nach den Angaben gezeichnet und bei 1180 × 820 ohne Scrollen ganz zu sehen.
- **Abbildungen:** Alle übrigen Abbildungen werden so weit verkleinert, dass sie möglichst ohne Scrollen ganz zu sehen sind; ihre Schrift bleibt mindestens 14 px groß. In einer Stichprobe bei 1180 × 820 sind noch 52 statt 171 von 486 Abbildungen teilweise verdeckt, dort hilft „Mehr anzeigen“.
- **Musterlösung bei Auswahlaufgaben:** Die richtige Antwort ist grün mit Haken hervorgehoben, die eigene falsche Wahl rot gestrichelt mit Kreuz; beides wird vorgelesen.

## Unveröffentlicht – Rangaufstieg und Namen auf der Karte (P5, 30.12.2026)
- **Rangaufstieg:** Ein neuer Rang erscheint in einem gelben Schild mit Rangabzeichen: in „Mission geschafft!“ als erste Zeile, sonst (zum Beispiel nach einer Entdeckung) als große Einblendung vor allen wartenden Meldungen, mindestens 5 s.
- **Große Karte:** Sie zeigt in allen vier Welten die Namen der Viertel und von 12 bis 15 wichtigen Gebäuden. Namen überdecken weder einander noch die Marken; das gilt jetzt auch für die Namen gefundener Lehrkräfte. Unentdeckte Orte bleiben verborgen. Straßennamen gibt es nicht.
- Die Karte wird feiner gezeichnet und ist auf dem iPad schärfer.

## Unveröffentlicht – Einstieg und Führung (P2, 30.12.2026)
- Termstadt, Achsenburg und Wurzelburg begrüßen neue Spielerinnen und Spieler mit zwei Sätzen und einem ersten Ziel. Das Fenster lässt sich sofort schließen und erscheint nur bei leerem Fortschritt der Welt; das Ziel bleibt in der Auftragsleiste und auf der Karte, bis eine Lehrkraft angesprochen ist. Zahlenheim behält Mia.
- Liegt das Ziel einer Spezialmission oder Geschichte in einem Gebäude, nennt der Auftrag das Gebäude, zum Beispiel „Ort: Umspannwerk.“ Die Zielmarke in der Welt ist eine violette Stecknadel und nicht mehr mit den Pfeilen über Lehrkräften zu verwechseln.
- Öffnet sich ein Gespräch beim Annähern, überspringt ein gleichzeitiger Druck auf E oder L den Text nicht mehr.
- Stern, freigeschaltete Spezialmission und neuer Rang stehen direkt in „Mission geschafft!“ statt erst danach.

## Unveröffentlicht – Weniger Wiederholungen bei Aufgaben (AM-1, 30.12.2026)
- **Im Auftrag:** Aufgaben werden nach Aufgabentyp (Familie und Variante) gemischt. Ein Typ kommt erst doppelt, wenn der Vorrat des Auftrags aufgebraucht ist, dann mit anderen Zahlen und nicht direkt nacheinander. Vorher war eine Dopplung bei Aufträgen mit fünf Aufgaben vermeidbar in 12,7 % (Termstadt), 21,0 % (Achsenburg), 18,4 % (Wurzelburg) und 16,1 % (Personen und Markt), jetzt in 0 % (Simulation, 40 Durchläufe je Auftrag).
- **Über Aufträge hinweg:** Das Spiel merkt sich die letzten 30 gestellten Aufgaben, auch aus Rätseln und Spezialmissionen, und stellt dieselbe Rechnung in dieser Zeit nicht noch einmal. In simulierten Sitzungen mit acht Aufträgen kam das vorher je nach Welt in 5 bis 15 % vor, jetzt in keiner von 2000. Der Spielstandscode ist unverändert; beim Wechsel der Welt beginnt das Gedächtnis neu.
- Auf Stufe 3 können mehr als die vorgeschriebene Hälfte der Aufgaben vernetzend sein, wenn sonst ein Typ doppelt käme.

## Unveröffentlicht – Figur gleitet an Hindernissen vorbei (P1, 30.12.2026)
- Die Spielfigur bleibt an Pollern, Bäumen, Bänken, Tischen, Ständen und Zelten nicht mehr hängen: Trifft sie seitlich versetzt auf, rückt sie zur näheren freien Seite und läuft vorbei. Genau frontal bleibt sie stehen. Das gilt in allen vier Welten, draußen und in Räumen, für Tastatur und Joystick.
- Hauswände, Zäune und Einrichtung über 80 px Breite halten die Figur auf wie bisher; Türen öffnen weiter beim Draufgehen. Sie wird durch das Ausweichen nicht schneller. Fahrzeuge sind nicht betroffen.

## Unveröffentlicht – Mathematische Qualitätssicherung und Missionen (QM-1, 28.12.2026)
Bericht mit Messwerten und offenen Punkten: `docs/pruefung/QUALITAETSBERICHT_2026-12-28.md`. Die neuen Inhalte sind geprüft und vom Game Director fachlich freigegeben (`DECISIONS.md` QM-F1, Auftragstexte QM-F2). Online seit 29.12.2026 als Version 2026.12.29.
- **Schätzaufgaben:** Gesuchte Anzahlen (Autos, Personen, Schritte …) verlangen eine ganze Zahl; 750,5 Autos ergeben eine Rückmeldung zur Form, 750,0 gilt. Die Annahmen stehen in Hinweis und Lösung, der akzeptierte Bereich folgt aus ihnen.
- **Abwechslung:** Ein Auftrag stellt dieselbe Rechnung nicht mehr mit anderem Namen noch einmal. Varianten wechseln stärker ab, viele Familien der Jahrgangsstufen 7 bis 9 haben mehr Zahlen.
- **Rückmeldungen:** Falsche Antworten bekommen einen Denkanstoß passend zur Aufgabe, eindeutig erkennbare Fehler eine genauere Meldung. Die Lösung wird nicht verraten.
- **Spezialmissionen und Geschichten:** Alle 70 stellen jetzt mindestens eine Kernaufgabe mit den Zahlen der Handlung (96 insgesamt); vorher verratene Ergebnisse stehen nicht mehr im Dialog. Sechs Missionen haben neue Titel, darunter „Die Lücke im Hof“ (vorher „Zwölf Fliesen fehlen“).
- **Aufträge:** Titel und Beschreibungen nennen, was tatsächlich drankommt; Herr Gerade in Achsenburg heißt „Funktionen und Geraden“.
- **Fehlersuche:** Die Aufgabenstellung setzt keinen Fehler mehr voraus, wenn „Alle Zeilen sind richtig“ zur Wahl steht.
- **Sachaufgaben:** fehlende Annahmen ergänzt, unrealistische Größen berichtigt (zum Beispiel Haustiere einer Jahrgangsstufe statt einer Klasse).
- **Behobene Aufgabenfehler:** zweite richtige Auswahlmöglichkeit in `M06-KON-01` und `M07-DET-01`, überzählige Malpunkte in `M09-ANW-01` und `M08-EXT-01`, fehlende Einschränkungen und Einheiten in mehreren Familien.
- **Lehrkräfte ansprechen:** Poller sperren kein Gespräch mehr (Herr Unbekannt und Herr Ziffer in Wurzelburg).

## Unveröffentlicht – Abnahme des Ausbaus eingetragen (AW-F1, AW-F2, 25.12.2026)
- Gesprächstexte, neue Gebäude, Geräusche, Belohnungsspiele in Termstadt, Achsenburg und Wurzelburg und das Symbol sind abgenommen; ältere Vermerke „Abnahme offen“ dazu in den Abschnitten darunter sind damit erledigt. Nur Dokumentation und Kommentare, im Spiel ändert sich nichts.

## Unveröffentlicht – Ton anfangs aus (TO-5, 25.12.2026)
- Musik und Geräusche sind beim ersten Öffnen aus. Beide lassen sich auf dem Startbildschirm und im Menü einzeln einschalten; die Wahl gilt wie bisher, bis der Tab geschlossen wird.

## Unveröffentlicht – Symbol für Browser-Tab und Homebildschirm (IC-1, 25.12.2026)
- Das Spiel hat ein eigenes Symbol: eine Comic-Collage aus Spielfigur mit Sonnenbrille, Stadt im Abendlicht mit π-Sonne und rotem Auto, darunter „GMA“ in Blockschrift. Es erscheint, wenn das Spiel am iPad zum Homebildschirm hinzugefügt wird.
- Im Browser-Tab steht eine vereinfachte Fassung mit „M“, auch auf den Seiten zu Datenschutz und Lizenzen.

## Unveröffentlicht – Neue Tastenbelegung am Rechner (TB-E7, 25.12.2026)
- Links bewegen, rechts handeln: WASD oder Pfeiltasten, dazu `L` Sprechen, Ein- und Aussteigen, `K` Bremsen, `O` Karte, `P` Abenteuerbuch, `Esc` oder `I` Menü. `E`, Leertaste, `M` und `B` gelten weiter.
- `L` blättert Gespräche weiter, in denen nichts zu wählen ist. Menü- und Buchknopf zeigen ihre Taste.
- Aktionsknöpfe, Steuerungszeile im Menü, Einführung und Ersthinweis nennen die neuen Tasten. Touch unverändert.

## Unveröffentlicht – Wurzelburg erzählt (EZ-4, 25.12.2026)
- Alle Leute in Wurzelburg sprechen jetzt über ihre eigene Stadt: 47 Fußgängerrollen, alle Gruppen (Kirmes, Markt, Burghof, Strand, Hafen, Bahnhof, Schulhof …), Kühe und Schafe, dazu Folgesätze aller Lehrkräfte, Personen in Gebäuden (auch in den neuen Betrieben und Wohnhäusern) und Leute an den Rennstrecken.
- 46 Personen und Paare, die bisher nur gemalt waren, sind ansprechbar: Marktstände, Kirmesbuden, Fischstände, Kioske, Eiswagen, Volleyball, Tischtennis, Drachen, Trampoline.
- Roter Faden ist das Waldfest zum 256. Jahresring der Alten Wurzel. Kleine Geschichten verbinden mehrere Personen: die Kurbel der Zugbrücke, das vierte Ruderboot, die letzte Karotte. Klara Lots Spur endet hier. Kein Auftrag, keine Belohnung; Textabnahme offen.

## Unveröffentlicht – 45 weitere Häuser in Zahlenheim und Termstadt begehbar (HB-1, 25.12.2026)
- Zahlenheim: 19 neue Häuser, darunter Apotheke, Gasthof, Redaktion, Friseur, Heimatmuseum, Tierarztpraxis, Kindergarten und Musikschule mit je einem Auftrag sowie elf Wohnhäuser mit Gesprächen.
- Termstadt: 26 neue Häuser, darunter alle neun Hallen im Gewerbehafen und acht Läden mit je einem Auftrag sowie neun Wohnhäuser.
- 32 neue Raumeinrichtungen mit 14 neuen Möbelarten, 103 neue Figuren. Sie geben Hinweise auf Lehrkräfte und besondere Orte, erklären Spielregeln und erzählen je Welt eine kleine Geschichte über mehrere Häuser.
- Die 25 neuen Aufträge nutzen vorhandene Aufgabenfamilien mit Sachtexten zum Ort, ohne Stern. Der Spielstandscode ist unverändert.

## Unveröffentlicht – Neue Geräusche und Ortsklänge (TO-4, 25.12.2026)
- Alle Geräusche neu berechnet, 58 kurze Klänge meist in mehreren Fassungen und 25 Schleifen: Schritte je Untergrund (Stein, Gras, Kies, Holz, Laub), Türen, Anlasser, Hupen, Reifen, 15 Tierstimmen, Erfolgsklänge mit Rangfolge.
- Sieben Motorarten mit Leerlauf, Last und Gängen; dazu Rollgeräusch, Quietschen und Fahrrad-Freilauf.
- Die Welt klingt nach Ort: Wind, Blätter, Fluss, Wellen, Brunnen, Menschenmenge, Zug, Verkehr, Glocken, Baustellen, Möwen. Quellen werden mit der Entfernung leiser und kommen von links oder rechts; Innenräume haben Nachhall.
- Die Musik tritt bei großen Erfolgsklängen kurz zurück. Neue Klänge für Belohnungsspiele über `core.klang(name)`. Weiterhin keine Klangdateien.

## Unveröffentlicht – Drei Belohnungsspiele in Achsenburg (BS-2A, 25.12.2026)
- **Ballonjagd auf dem Jahrmarkt** (zu Fuß, ab 400 XP): eine Minute lang entflogene Luftballons fangen; goldene sind schnell, bald wieder weg und zählen dreifach.
- **Traubenlese am Weinberg** (Traktor, ab 1 000 XP): zwölf Kisten in selbst gewählter Reihenfolge laden und zur Alten Weinpresse bringen. Eine gute Route spart Zeit.
- **Hütchenkurs am Baggersee** (Quad, ab 2 200 XP): 16 Tore über Strand, Damm, Insel und Kieswerk; jedes berührte Hütchen kostet 2 Sekunden.

## Unveröffentlicht – Unterbau für Belohnungsspiele in den Welten 2 bis 4 (BS-2, 25.12.2026)
- Belohnungsspiele gibt es jetzt je Welt, mit Fahrzeug oder zu Fuß. Neue Spielarten liegen in eigenen Dateien und melden Ziele, Anzeige, Geräusche und Ergebnis über eine gemeinsame Schnittstelle.
- Das Abenteuerbuch führt die Belohnungsspiele je Welt; eingeblendet wird eine Freischaltung nur für die Welt, in der man gerade ist.

## Unveröffentlicht – Kurierfahrten in Termstadt (TK-1, 25.12.2026)
- Drei neue Belohnungsspiele: „Pizzablitz“ (Motorroller, Altstadt, ab 400 XP), „Blumenkurier“ (Fahrrad, Neubausiedlung und Sportpark, ab 1 000 XP) und „Paketrunde“ (Auto, ganze Stadt, ab 2 200 XP).
- Ware laden, Adressen in selbst gewählter Reihenfolge anfahren und dort anhalten. Jede Adresse hat eine eigene Uhr: Pünktliche Lieferungen bringen mehr Trinkgeld, Rempler kosten etwas davon. Das Trinkgeld entscheidet über Bronze, Silber oder Gold.
- Pfeile am Fahrzeug, Minimap und Entdeckerkarte zeigen alle offenen Adressen. Wie alle Belohnungsspiele ohne XP.

## Unveröffentlicht – Rennen und Gespensterjagd in Wurzelburg (WR-1, WR-2, 25.12.2026)
- Drei Rennen gegen je drei Computergegner: Großer Altstadtring (Cabrio, ab 400 XP), Seerunde (Motorroller, zwei Runden, ab 1 000 XP) und Windpark-Rallye (Geländewagen, ab 2 200 XP). Platz 1 bis 3 bringt Gold, Silber oder Bronze. Turbofelder und Windschatten helfen beim Überholen.
- „Fang Frau Schauder!“ (Motorroller, ab 1 000 XP): dem Gespenst der Geisterbahn durch die Neustadt folgen, bis die Anzeige voll ist.
- Während dieser Spiele macht der Verkehr Pause. Wie in Zahlenheim gibt es Medaillen, aber keine XP.

## Unveröffentlicht – Mehr begehbare Gebäude in Achsenburg und Wurzelburg (GO-1, GO-2, 25.12.2026)
- 26 neue Betriebe mit eigener Einrichtung, zum Beispiel Kino, Stellwerk, Töpferei und Modellbahnclub in Achsenburg, Geigenbau, Weberei, Pilzzucht und Segelmacherei in Wurzelburg. In jedem gibt es eine Person mit Auftrag (XP, kein Stern) und einen Gast mit einem Hinweis oder einer Spielregel.
- 19 Wohnhäuser zum Besuchen. Die Leute erzählen vom Achsentag und vom Waldfest.
- Achsenburg hat damit 62 betretbare Räume (bisher 40), Wurzelburg 67 (bisher 44). Spielstandscodes ändern sich nicht. Texte und Aufträge sind noch nicht abgenommen.

## Unveröffentlicht – Achsenburg erzählt: alle Personen ansprechbar (EZ-3, 25.12.2026)
- In Achsenburg ist Achsentag. Personen auf Jahrmarkt, Messe, Markt, Burg, Traubenfest, im Park, am See, im Gitterviertel und im Gewerbegebiet haben eigene Namen und Sätze, ebenso 42 Fußgängerinnen und Fußgänger, die Fußballmannschaften und die sechs Burgschafe.
- Kleine Geschichten verteilen sich über mehrere Personen, vor allem die vom verschwundenen Burgtorschlüssel; die Auflösung kennt die Burgführung.
- Hinweise auf alle 16 Lehrkräfte und 22 Orte nennen deren Stadtkoordinate. Sie kommt aus der Karte und ist per Test geprüft.
- Lehrkräfte, Personen in Gebäuden und Personen der Begebenheiten haben weitere Sätze; vier Begrüßungen von Lehrkräften und die Texte vieler Gäste sind überarbeitet. Aufgaben und Spielstandscode sind unverändert.

## Unveröffentlicht – Sprechende Figuren in Termstadt (EZ-T, 25.12.2026)
- Neue Texte für alle Personen der Stadt: 37 Fußgänger, 185 Personen auf Plätzen, Volksfest, Bahnsteig, Strand, Baustelle, Hafen und Burg, dazu Fußballspiel und Folgesätze für Lehrkräfte, Personen in Gebäuden und Begebenheiten. Die bisherigen Begrüßungen bleiben.
- Auch die gemalten Leute in Buden, Kiosk, Imbiss, Eiswagen und auf dem Hochsitz sind ansprechbar.
- Kleine Geschichten über mehrere Personen: die dritte Strophe, die Kiste mit dem x, die Lampions, der linke Stiefel und Haus Nummer x. Spielstandscode und Aufgaben sind unverändert.

## Unveröffentlicht – Sprechende Figuren in Zahlenheim, Gespräche je Welt (EZ-1, EZ-2, 25.12.2026)
- Jede Person ist ansprechbar, auch Festbesuch, Marktleute und andere Personen mit festem Platz in den Welten 2 bis 4. Wer jemanden noch einmal anspricht, hört den nächsten Satz.
- Fußgänger haben eigene Rollen und geben Hinweise auf die nächste noch nicht gefundene Lehrkraft oder den nächsten unentdeckten Ort, erzählen vom Viertel oder erklären eine Spielregel. In den Welten 2 bis 4 spricht niemand mehr über Zahlenheimer Orte.
- Zahlenheim: neue Texte für alle 35 Fußgänger, Fußballer, Lehrkräfte, Marktstände und Personen in Gebäuden, mit kleinen Geschichten über mehrere Personen. Erzählgerüst für alle vier Welten in `docs/welten/ERZAEHLGERUEST.md`.
- Spielstandscode und Aufgaben sind unverändert.

## Unveröffentlicht – README neu aufgebaut (RM-1, 25.12.2026)
- `README.md` beginnt jetzt mit Spiellink und Bildern aus allen vier Welten; danach folgen Spiel, Welten, Mathematik, Unterricht und Datenschutz, Steuerung, Prüfstand, Entwicklung und Dokumentation.
- Zahlen und Freigabestand entsprechen dem Code und `DECISIONS.md` vom 25.12.2026 (150 Aufgabenfamilien, Räume, Orte und Lehrkräfte je Welt). Neue Bilder liegen in `docs/readme/`. Am Spiel ändert sich nichts.

## Unveröffentlicht – Neue Musik im Stil der 90er-Westküste (TO-3, 25.12.2026)
- Alle fünf Stücke neu geschrieben, jede Welt klingt wie ein eigener Radiosender: Startbildschirm G-Funk, Zahlenheim Country, Termstadt Funk, Achsenburg Hip-Hop mit Jazzharmonien, Wurzelburg langsamer G-Funk bei Nacht.
- Neue Klangerzeugung in Stereo: Synthesizer- und Slap-Bass, Kontrabass, E-Piano, Klavier, Vibraphon, Orgel, Gitarren, Bläser, Streicher und Schlagzeug, dazu Hall, Echo und Summenkompressor.
- Die Musik wird im Hintergrund berechnet, das Spiel läuft dabei weiter. Weiterhin keine Musikdateien.

## Unveröffentlicht – Einheitliche Lehrkraftporträts, auch auf der Startseite (LP-1, LP-2, 25.12.2026)
- Die acht Lehrkräfte aus Zahlenheim haben neue Porträts im Zeichenstil der Welten 2 bis 4, in Dialogen, Abenteuerbuch und Weltenauswahl. Gezeichnet per Skript; Bilder aus ChatGPT werden nicht mehr ausgeliefert, die Lizenzseite ist angepasst.
- Startseite: Alle vier Weltkarten zeigen ihre Lehrkräfte, gefundene farbig, noch unbekannte grau, dazu „x von y Lehrkräften gefunden“. Die Tasten „Spielen“ stehen in einer Zeile gleich hoch.
- Gestalterisch abgenommen am 25.12.2026 (LP-F1).

## Unveröffentlicht – Mehr Fahrzeuge in den Welten 2 bis 4 (FZ-2, 25.12.2026)
- Zehn neue Fahrzeugarten im glatten Stil. Termstadt: Motorroller, Taxi, Müllwagen. Achsenburg zusätzlich: Cabrio, Quad, Kipplaster. Wurzelburg zusätzlich: Geländewagen, Wohnmobil, Holztransporter, Postauto. Damit gibt es 5, 8, 11 und 15 Arten in den Welten 1 bis 4.
- Fahrbare Fahrzeuge: Termstadt 26 (bisher 16), Achsenburg 30 (bisher 8), Wurzelburg 34 (bisher 8), über die Stadtteile verteilt. Im Verkehr: 32, 40 und 48 (bisher 25, 29 und 32). Zahlenheim bleibt unverändert.
- Fahrbare Arten haben eigene Fahrwerte und einen eigenen Motorklang; auf Motorroller, Quad und im Cabrio ist die Spielfigur zu sehen.

## Unveröffentlicht – Versionen nach Datum (VB-1, 25.12.2026)
- Startbildschirm und Menü zeigen die Version als Datum der Veröffentlichung, z. B. `2026.12.25`, bei weiteren am selben Tag `2026.12.25-a`, `2026.12.25-b`. Der Pages-Workflow bestimmt sie selbst. Bisher stand dort fest `1.0.0-rc.1`. Spielstandscodes sind nicht betroffen.

## Unveröffentlicht – Aufgaben aus dem Buchabgleich, Paket 5 (BU-5, 25.12.2026)
- Neue Familien `M05-RUE-01` (rückwärts rechnen mit ganzen Zahlen, Herr Ziffer), `M05-ALT-01` (Fahrplan und Uhrzeit, Frau Maß), `M06-ALT-01` (Packungsvergleich und Rabatte, Herr Komma) und `M07-RUE-01` (Exponent gesucht, verwischte Zahl, Preis erst rauf, dann runter; Termstadt) mit 16 Varianten. Fachlich abgenommen am 25.12.2026 (BU-F1).
- Drei Tests über alle Familien haben eine höhere Zeitgrenze, weil ihr Umfang mit der Zahl der Familien wächst; geprüft wird unverändert alles.

## Unveröffentlicht – Aufgaben aus dem Buchabgleich, Paket 4 (BU-4, 25.12.2026)
- Neue Familie `M09-ANW-01` mit neun Anwendungen für Wurzelburg: Diagonale einer Öffnung, Steigung in Prozent, Gegenereignis zu „mindestens“ und „höchstens“, Gleichungssystem zum Text, Radumdrehungen, Umweg in Prozent, Chance und Wahrscheinlichkeit, Gewinnschwelle, „mindestens einmal“. Fachlich abgenommen am 25.12.2026 (BU-F1).

## Unveröffentlicht – Aufgaben aus dem Buchabgleich, Paket 3 (BU-3, 25.12.2026)
- Neue Familien `M06-FEH-01`, `M06-FEH-02`, `M07-FEH-01`, `M08-FEH-01` und `M09-FEH-01` mit 26 Varianten: In einer Rechnung die fehlerhafte Zeile finden oder unter vier Umformungen die falsche. Etwa jede fünfte Rechnung enthält keinen Fehler. Fachlich abgenommen am 25.12.2026 (BU-F1).
- Auswahlaufgaben können ihre Reihenfolge behalten, wenn die Antworten selbst benannt sind („Zeile 1“).

## Unveröffentlicht – Aufgaben aus dem Buchabgleich, Paket 2 (BU-2, 25.12.2026)
- Neue Familien `M06-MUS-01` (Zahlenheim) und `M07-MUS-01` (Termstadt) mit zwölf Varianten für Herrn Unbekannt: Figurenfolgen aus Stäbchen und Platten, Term zum Tarif, Vorteilskarte, Ungleichung zum Text, Umfangsterm, Zahlentricks. Fachlich abgenommen am 25.12.2026 (BU-F1).

## Unveröffentlicht – Aufgaben aus dem Buchabgleich, Paket 1 (BU-1, 25.12.2026)
- Neue Familie `M08-SAC-01` mit acht Varianten für Herrn Unbekannt und Frau Bruchmann in Achsenburg: Gleichung zum Text wählen, Zahlenrätsel, verändertes Quadrat, Mischung, Länge im Plan, Einholen, Begegnen, Rätsel mit Quadraten. Fachlich abgenommen am 25.12.2026 (BU-F1).
- `M05-INT-01` und `M05-INT-03`, Niveau 1: keine Null als Zahl, in `M05-INT-03` auch kein Faktor 1 oder −1.
- `M08-BRG-01` `loesung-ausgeschlossen`: kein Bruch mit dem Zähler 0 mehr.
- `node scripts/fachfreigabe.mjs <neuer-ordner> --buch` erzeugt die Prüfvorlage dieser Aufgaben.

## Unveröffentlicht – Ankleidezimmer für die Spielfigur (KS-1, 25.12.2026)
- Die Figurenauswahl ist jetzt ein Ankleidezimmer mit Kleiderschrank und Spiegel. Sieben Reiter zeigen jedes Teil direkt an der eigenen Figur; neu sind Kopfbedeckungen, Brillen, Muster, Schal und Co., Rückenteile, Hosenschnitte, zwölf fertige Looks und „Rückgängig“.
- Elf besondere Teile lassen sich freispielen, zum Beispiel der Zauberhut mit der ersten Spezialmission. Antippen zeigt sie kurz an der Figur und nennt die Bedingung; im Spiel meldet eine Einblendung neue Teile.
- Behoben: Beim Neubeginn ließ sich die Figurenauswahl nicht mit der Tastatur bedienen, weil die Weltenauswahl dahinter den Fokus zurückholte.
- Zubehör ist in der Welt, auf dem Fahrrad und im Spielstandscode dabei. Alte Codes bleiben gültig; mit Zubehör ist der Code mindestens 32 Zeichen lang.

## Unveröffentlicht – Aufräumen: Dokumentation nach docs/ (AU-3, 25.12.2026)
- 32 Markdown-Dateien liegen jetzt in thematischen Ordnern unter `docs/`, acht bleiben im Wurzelverzeichnis (Übersicht in `README.md`). Verweise in Doku und Code-Kommentaren sind angepasst; Einträge in Changelog und Entscheidungsregister nennen weiter die Namen ihrer Zeit.
- Entscheidungen und Changelog bis 14.12.2026 stehen unverändert in `docs/archiv/`.
- CI: Reine Textänderungen in den Doku-Ordnern laufen im schnellen Dokumentationsmodus. Am Spiel ändert sich nichts.

## Unveröffentlicht – Aufräumen: Zusammenlegen (AU-2, 24.12.2026)
- `PRUEFLISTE_IPAD.md` ersetzt die drei Listen zu Spielstand, Bedienung und Missionen; überholte Punkte entfallen.
- `PRUEFVORLAGE_BEGEBENHEITEN.md` enthält jetzt die Begebenheiten aller vier Welten, `PRUEFVORLAGE_BEGEBENHEITEN_WELTEN.md` entfällt.
- `GENERATOREN_WINKEL_ZUFALL.md` ist in `TASK_GENERATORS.md` aufgegangen.
- `scripts/abbildungen-visual-check.mjs` ersetzt die drei Skripte `geometry-`, `zuordnung-` und `prozentstreifen-visual-check.mjs`.
- `TASKS.md`: zwölf doppelte oder durch LA-F1 und GK-F1 erledigte Zeilen gestrichen.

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

## Ältere Einträge
Bis 14.12.2026: `docs/archiv/CHANGELOG_BIS_2026-12-14.md`.
