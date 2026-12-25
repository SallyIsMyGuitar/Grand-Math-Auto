# Belohnungsspiele (BS-E1)

**Stand:** 19.12.2026 · **Status:** umgesetzt, Draft-PR, Abnahme durch den Game Director offen (Zeitmarken, Texte, iPad-Eindruck).

Freiwillige Fahrspiele außerhalb der Mathematik. Sie werden über den XP-Stand freigeschaltet, bringen selbst **keine XP** und sperren keine Bereiche der Welt. Es gibt Medaillen (Bronze, Silber, Gold); gespeichert wird je Spiel die beste Medaille im Spielstandscode.

## 1. Auftrag und Festlegung
- Auftrag des Game Directors vom 19.12.2026: Ideen für Spiele außerhalb der Mathematik als Belohnung bei bestimmten XP (Beispiel Zeitfahren). Aus der Skizze (Torwand, Zeitfahren, Geschicklichkeitsparcours) gewählt: **„2 und 3“**, also Zeitfahren und Geschicklichkeitsparcours.
- Abgrenzung zu geltenden Festlegungen (BS-E1, `DECISIONS.md`):
  - N25 „Ränge sperren nichts“ gilt weiter für die Spielwelt; die Belohnungsspiele sind zusätzliche Extras, kein Spielbereich.
  - N13/N71 „keine Zeitlimits“ gilt weiter für die Mathematik; Zeit zählt nur im Zeitfahren, nur gegen feste Zeitmarken und die eigene Bestzeit, ohne Ranglisten (N89).
  - N32 „keine aufwendigen Minispiele“: Die Spiele nutzen ausschließlich vorhandene Fahrphysik, Fahrzeuge, Straßen und Zielmarken; neue Grafik nur als einfache Zeichnung (Ringe, Hütchen, Flagge).

## 2. Spiele
| Spiel | Fahrzeug | Freischaltung | Start (Streckenposten) | Wertung |
|---|---|---|---|---|
| Zeitfahren: Ortsrunde | Auto | Rang 3 „Entdecker“ (400 XP) | Nordring, westlich der Nordtangente | Gold ≤ 29 s, Silber ≤ 37 s, Bronze ≤ 54 s |
| Zeitfahren: Parkrunde | Fahrrad | Rang 4 „Abenteurer“ (1 000 XP) | Freizeitstraße, östlich der Sportallee | Gold ≤ 30 s, Silber ≤ 38 s, Bronze ≤ 54 s |
| Zeitfahren: Feldwegrunde | Traktor | Rang 5 „Tüftler“ (2 200 XP) | Hofweg am Bauernhof | Gold ≤ 36 s, Silber ≤ 46 s, Bronze ≤ 66 s |
| Geschicklichkeitsparcours | Traktor | Rang 4 „Abenteurer“ (1 000 XP) | Acker Süd, am Wanderweg | Gold 0 Fehler, Silber ≤ 2, Bronze ≤ 5 |

- **Freischaltung:** seit SR-E2 (23.12.2026) je einen Rang früher als in BS-E1.
- Der Bus ist im Spiel nicht fahrbar (nur Verkehr); der Parcours nutzt deshalb den Traktor.
- **Zeitmarken:** Ein Testfahrer ohne Verkehr braucht 23,3 s (Ortsrunde), 23,5 s (Parkrunde) und 29,0 s (Feldwegrunde). Gold ≈ × 1,25, Silber ≈ × 1,6, Bronze ≈ × 2,3, wegen Verkehr, Ampeln und Touch-Steuerung. Vorläufig bis zum iPad-Test.

## 3. Ablauf
- **Start:** Streckenposten mit Zielflagge ansprechen (zu Fuß, „Sprechen“). Der Dialog zeigt Fahrzeug, Start, Medaillengrenzen, beste Medaille und die Bestzeit der Sitzung. Unter der XP-Grenze erscheint stattdessen der benötigte Rang. Nicht startbar während einer Spezialmission oder einer Aufgabenfolge.
- **Fahrzeug:** Das nächstgelegene Fahrzeug der passenden Art wird an die Startposition gestellt und die Spielfigur sitzt darin. Nach dem Lauf bleibt es dort, wo die Fahrt endet.
- **Zeitfahren:** Die Zeit läuft ab der ersten Bewegung. Neun Ringe in fester Reihenfolge (der letzte ist das Ziel, kariert). In der Welt pulsiert der nächste Ring, der übernächste ist blass; auf Minimap und Entdeckerkarte steht die Zielmarke am nächsten Ring. Gemessen wird in Simulationszeit (Pause und Menü halten die Uhr an).
- **Parcours:** Station 1 Slalom durch fünf Tore zwischen fünf Hütchen; Station 2 rückwärts in die Parklücke, Fahrzeugmitte höchstens 10 px von der Buchtmitte, Blick zur Öffnung (± 20°), eine Sekunde stehen; Station 3 an der Haltelinie halten. Fehler: jedes berührte Hütchen (fällt um), Halt mit Front 11–30 px vor der Linie 1 Fehler, weiter weg (bis 60 px) oder überfahren 2 Fehler. Zeit zählt nicht.
- **Anzeige:** oben mittig während des Laufs (Ring x von 9 und Zeit bzw. Station und Fehler). Einblendungen bei Start, Stationswechsel, Ziel und Abbruch.
- **Abbruch:** Aussteigen oder „Abbrechen“ im Menü. Keine Strafe, Neustart beim Posten jederzeit.
- **Ergebnis:** Medaille nach Zeit bzw. Fehlern; gespeichert wird nur eine bessere Medaille als bisher. Bestzeiten gelten nur für die Sitzung.
- **Freischaltung:** Einblendung „Freigeschaltet: …“ mit dem Ort des Streckenpostens, sobald die XP-Grenze erreicht ist.
- **Abenteuerbuch:** Reiter „Auszeichnungen“, Abschnitt „Belohnungsspiele“ mit bester Medaille bzw. Freischaltgrenze.

## 4. Spielstandscode Version 3
Version 3 hängt an die 84 Nutzbits der Version 2 einen Block „Begebenheiten“ (8 Bit: 6 Bit erledigte Begebenheiten aus BE-4, 2 reserviert) und 4 × 2 Bit Medaillen (0 keine, 1 Bronze, 2 Silber, 3 Gold) an: 100 Bit Nutzdaten, CRC-16, 4 Nullbits = 24 Zeichen (`GMA-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX`). Ohne Medaille und ohne erledigte Begebenheit wird weiterhin der kürzere Code der Version 2 geschrieben; Codes der Versionen 1 und 2 bleiben gültig. Keine personenbezogenen Daten (N89).

## 5. Technik
- `src/progress/belohnung.ts`: Kennungen, Freischaltgrenzen, Medaillen. `recordMedal` und Ereignisse `belohnung_frei`, `medaille` in `src/progress/model.ts`.
- `src/belohnung/katalog.ts` (Strecken, Parcours, Posten), `motor.ts` (Ablauf, rein), `steuerung.ts` (Start, Abbruch, Zielmarke, Medaille).
- `GameCore`: `belohnungsPosten` (Anbieterart `npc`, nicht in `providers`), `inFahrzeugSetzen`, `schrittHoerer`.
- Darstellung `src/scenes/belohnungAnsicht.ts`; HUD: Postenblock im Dialog, Anzeige, Menüabbruch; Minimap: Flaggen der Posten.
- Tests: `tests/unit/belohnung.test.ts` mit Testfahrer (`belohnung-fahrer.ts`) für alle vier Spiele auf der echten Karte, `progress-code.test.ts` (Version 3), E2E `cross/spielsystem-belohnung.spec.ts`.

## 6. Offen
- iPad-Test: Rückwärtseinparken mit Joystick und L-Taste, Zeitmarken mit Verkehr.
- Abnahme der Texte und Zeitmarken durch den Game Director.

## 7. Spiele der Welten 2 bis 4 (BS-2, 25.12.2026)
Gemeinsamer Unterbau für eigene Spielarten; die Spiele selbst stehen in den Abschnitten der Welten.
- **Eigenschaften wie in Zahlenheim:** freiwillig, ohne XP, Bronze/Silber/Gold, beste Medaille im Spielstandscode (Version 6, vier Plätze je Welt), Bestleistung nur für die Sitzung, Start beim Streckenposten, Abbruch im Menü.
- **Zu Fuß oder mit Fahrzeug:** `fahrzeug: null` ist ein Spiel zu Fuß; Einsteigen oder ein Gebäude betreten bricht es ab.
- **Schnittstelle:** `src/belohnung/spielart.ts` (`EigenesSpiel`, `EigenerLauf`). Ein Spiel liefert Regelzeilen, Starttext und mit `neuerLauf` den Ablauf: Ziele für Minimap und Entdeckerkarte, Anzeigezeile und Meldungen (Geräusch, Einblendung, Ende).
- **Ablage:** Daten und Ablauf unter `src/belohnung/<welt>/`, Darstellung unter `src/scenes/belohnung/<welt>.ts`. Eingetragen wird ein Spiel in der Liste seiner Welt (`<WELT>_SPIELE`, `<WELT>_ANSICHTEN`).
- **Freischaltung:** Eingeblendet werden nur Spiele der Welt, in der man gerade ist. Das Abenteuerbuch führt die Spiele je Welt.
- **Tests:** `tests/unit/belohnung-eigen.test.ts` prüft Schnittstelle, Posten und Startplätze aller eingetragenen Spiele.

## 8. Achsenburg (BS-2A, 25.12.2026)
| Spiel | Fortbewegung | Freischaltung | Start (Streckenposten) | Wertung |
|---|---|---|---|---|
| Ballonjagd auf dem Jahrmarkt | zu Fuß | 400 XP | Jahrmarkt, westlich des Karussells | Gold ab 22 Punkten, Silber ab 16, Bronze ab 9 |
| Traubenlese am Weinberg | Traktor | 1 000 XP | Alte Weinpresse in den Weinbergen | Gold ≤ 70 s, Silber ≤ 88 s, Bronze ≤ 120 s |
| Hütchenkurs am Baggersee | Quad | 2 200 XP | Kiesstrand am Baggersee, bei der Gärtnerei | Gold ≤ 26 s, Silber ≤ 33 s, Bronze ≤ 46 s, mit Strafsekunden |

- **Ballonjagd:** 60 Sekunden. Sieben Ballons treiben über freien Flächen des Jahrmarkts; für jeden gefangenen steigt woanders ein neuer auf. Alle 11 Sekunden kommt ein goldener dazu (3 Punkte, schnell, nach 9 Sekunden weg, blinkt am Ende). Der Verlauf ist bei jedem Versuch anders.
- **Traubenlese:** Zwölf Kisten an den Terrassen, Reihenfolge frei, danach zur Alten Weinpresse. Die Minimap zeigt die fünf nächsten Kisten. Die Zeit läuft ab der ersten Bewegung.
- **Hütchenkurs:** 16 Tore der Reihe nach und in Pfeilrichtung; ein verpasstes Tor kann man noch einmal anfahren. Jedes berührte Hütchen fällt um und kostet einmal 2 Sekunden.
- **Richtwerte:** Ein Testläufer holt im Mittel 28 Punkte (sechs Läufe, 24 bis 34), der Testfahrer braucht rund 57 s (Traubenlese) und rund 20 s (Hütchenkurs), ohne Verkehr und ohne Fehler.
- **Stand:** Medaillengrenzen und Texte abgenommen am 25.12.2026 (AW-F1).

## 9. Termstadt: Kurierfahrten (TK-1, 25.12.2026)
Status: umgesetzt; Fristen, Grenzen und Texte abgenommen am 25.12.2026 (AW-F2).

| Spiel | Fahrzeug | Freischaltung | Start | Lieferungen | Rempler | Gold / Silber / Bronze ab |
|---|---|---|---|---|---|---|
| Pizzablitz | Motorroller | 400 XP | Koeffizientengasse, westlich der Torgasse | 6, höchstens 3 an Bord | −1 € | 26 / 20 / 12 € |
| Blumenkurier | Fahrrad | 1 000 XP | Zweite Zeile, Neubausiedlung | 6, alle an Bord | −2 € | 26 / 20 / 12 € |
| Paketrunde | Auto | 2 200 XP | Südufer vor der Spedition | 8, höchstens 4 an Bord | −1 € | 35 / 27 / 16 € |

- **Ablauf:** Das Fahrzeug startet beladen am Lager. Alle offenen Adressen sind sichtbar, die Reihenfolge ist frei. Zum Ausliefern in der Zone anhalten (0,4 s). Ist das Fahrzeug leer, wird am Lager nachgeladen; Nachladen geht auch früher.
- **Fristen:** Jede Adresse hat ihre eigene Uhr, alle laufen ab der ersten Bewegung. Pünktlich 5 €, bis zum 1,5-fachen der Frist 3 €, danach 1 €. Eine Fahrt lässt sich immer zu Ende bringen.
- **Rempler:** Zählt bei einem neuen Aufprall ab 45 px/s, höchstens einmal in 1,5 s; das Trinkgeld fällt nie unter 0 €.
- **Anzeige:** Dringlichkeit in Farbe und Form (grün, orange mit „!“, rot mit „!!“); Pfeile am Fahrzeug, Marken auf Minimap und Entdeckerkarte. Das Lager ist blau.
- **Richtwerte:** Ein Testfahrer ohne Verkehr schafft jede Fahrt in guter Reihenfolge mit mindestens 20 % Zeitreserve vollständig pünktlich (rund 50, 39 und 106 s). Die im Test hinterlegte ungünstige Reihenfolge verfehlt Gold auch mit demselben Fahrer.
- **Technik:** `src/belohnung/termstadt/kurier.ts` (Regeln), `strecken.ts` (Daten), `src/scenes/belohnung/termstadt.ts` (Darstellung). Tests: `tests/unit/kurier.test.ts` mit Testfahrer `kurier-fahrer.ts`, E2E `cross/spielsystem-kurier.spec.ts`.

## 10. Wurzelburg: Rennen und Gespensterjagd (WR-1, WR-2)
Status: umgesetzt, abgenommen am 25.12.2026 (AW-F1).

| Spiel | Fahrzeug | Freischaltung | Start | Wertung |
|---|---|---|---|---|
| Rennen: Großer Altstadtring | Cabrio | 400 XP | Buchenweg, nördlich der Altstadt | Platz 1 / 2 / 3 |
| Rennen: Seerunde (2 Runden) | Motorroller | 1 000 XP | Uferstraße, westlich der Seeallee | Platz 1 / 2 / 3 |
| Rennen: Windpark-Rallye | Geländewagen | 2 200 XP | Waldstraße, unterhalb der Burg | Platz 1 / 2 / 3 |
| Fang Frau Schauder! | Motorroller | 1 000 XP | Neustadtring, am Kirmesplatz | Gold ≤ 26 s, Silber ≤ 45 s, Bronze ≤ 80 s |

- **Rennen:** Countdown von drei Sekunden, Start von Platz 4. Orangefarbene Ringe sind Kontrollpunkte in fester Reihenfolge, der letzte ist die Ziellinie; Abkürzen zählt nicht. Platz 4 bleibt ohne Medaille.
- **Turbofelder** (blaue Pfeile) bringen sofort das 1,45-Fache der Höchstgeschwindigkeit, danach rollt das Fahrzeug normal aus. **Windschatten:** 45 bis 130 px hinter einem Gegner bis zum 1,12-Fachen.
- **Gegner** folgen dem Rundkurs mit eigenem Tempo, bremsen vor Ecken und weichen aus. Ein mildes Gummiband (höchstens + 4 % bzw. − 5 %) hält das Feld zusammen.
- **Richtwerte:** Der Testfahrer braucht mit Vollgas 30,9 s, 58,2 s und 36,9 s; der schnellste Gegner ist nach etwa 36 s, 66 s und 40 s im Ziel. Mit höchstens 60 % des Tempos wird der Testfahrer Dritter, Zweiter und Vierter.
- **Gespensterjagd:** Im Umkreis von 150 px füllt sich die Anzeige (12 s bis voll, ganz dicht dran doppelt so schnell), außerhalb sinkt sie langsam. Das Gespenst biegt bei jedem Versuch anders ab, erschrickt mit einem kurzen Spurt, wartet auf Abgehängte und wird nach 20 s müde.
- **Verkehr:** `GameCore.verkehrAnhalten` lässt den Verkehr ruhen, solange das Spiel läuft. Fußgänger bleiben und warten am Überweg auf die Gegner.
- **Technik:** `src/belohnung/wurzelburg/` (`streckenweg.ts`, `rennen.ts`, `gespenst.ts`, `strecken.ts`, `index.ts`), Darstellung `src/scenes/belohnung/wurzelburg.ts`, Tests `tests/unit/belohnung-wurzelburg.test.ts` und `tests/e2e/cross/spielsystem-wurzelburg.spec.ts`.
