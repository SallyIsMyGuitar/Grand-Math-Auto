# Erzählgerüst der vier Welten (EZ-1)

**Status:** umgesetzt im Auftrag des Game Directors vom 25.12.2026 („eine stimmige Welt soll entstehen und stimmige Geschichten erzählt werden, jeder NPC soll ansprechbar sein“). Festlegungen von Claude entschieden, Texte abgenommen am 25.12.2026 (AW-F1).

Es gibt weiterhin **keine übergeordnete Handlung und keine Pflichtgeschichte** (N07, N34). Der rote Faden ist eine Stadtsage, von der die Leute erzählen. Er löst keinen Auftrag aus und verspricht keine Belohnung.

## 1. Roter Faden: Klara Lot und die lange Schnur

Vor langer Zeit zog die Landvermesserin **Klara Lot** (frei erfunden) mit einer Schnur, einem Notizbuch und viel Geduld durchs Land. Sie wollte wissen, wie lang der Weg durch alle vier Städte ist. In jeder Stadt hat sie etwas zurückgelassen. Jede Stadt kennt nur ihr eigenes Stück der Geschichte und erzählt es ein wenig anders.

| Welt | Was die Stadt gerade beschäftigt | Klaras Spur | Was man erfährt | Weiter geht es mit |
|---|---|---|---|---|
| Zahlenheim | Vorbereitung des Stadtfests | Alter Grenzstein am Südhang mit der Inschrift „17 89“ | Hier fing sie an. Sie zählte ihre Schritte und merkte: Zählen allein reicht nicht. | „Sie ist nach Termstadt gegangen.“ |
| Termstadt | Die Stadt wächst: Baustellen, Hafen, neue Siedlung | Ein Blatt aus ihrem Notizbuch im Stadtarchiv | Weil sie eine Strecke nicht messen konnte, schrieb sie einfach x hin und rechnete weiter. | „Sie wollte die Welt von oben sehen, also zur Burg nach Achsenburg.“ |
| Achsenburg | Jahrmarkt und Weinlese | Achsenstein in der Stadtmitte | Sie legte den Nullpunkt fest. Seitdem hat dort jeder Ort seine Koordinaten. | „Am Ende fehlte ihr nur noch der Weg zum Meer.“ |
| Wurzelburg | Kirmes und Seehafen | Der älteste Baum | Hier endete die Schnur. Sie band sie an einen jungen Baum, und der ist seitdem gewachsen. Wie lang der ganze Weg war, stand nie im Buch. Auf der letzten Seite steht nur: „Bitte nachmessen.“ | Pointe: Wer alle vier Städte erkundet, geht ihren Weg nach. |

- Höchstens **jede sechste bis achte** Figur erwähnt Klara Lot, jede mit einem anderen Bruchstück. Widersprüche sind erlaubt, wenn sie als Gerücht erkennbar sind („Meine Oma sagt …“).
- Keine weiteren Jahreszahlen, keine Verwandtschaft mit Lehrkräften, keine Schatzsuche.

## 2. Wer erzählt was

| Figur | Aufgabe im Gespräch |
|---|---|
| Lehrkräfte | Eigenart (N44) und ihr Ort. Sie sind miteinander bekannt und reisen durch alle vier Städte. In den Folgesätzen reden sie auch übereinander, immer freundlich. |
| Personen in Gebäuden und an Ständen | Ihr Beruf, was sie heute beschäftigt, eine Verbindung zu einer anderen Figur der Stadt. |
| Fußgänger | Alltag mit Augenzwinkern; dazwischen automatisch Hinweise auf noch nicht gefundene Lehrkräfte und Orte sowie etwas über das Viertel. |
| Gruppen und Personen mit festem Platz | Was sie an diesem Ort gerade tun. |
| Alle Fußgänger zusammen | Rund ein Viertel der Sätze erklärt eine Spielregel (Abschnitt 4). |

Kleine Geschichten entstehen über **mehrere Personen**: Einer vermisst etwas, eine andere hat es gesehen, ein Dritter hat die Auflösung. Drei bis fünf solcher Ketten je Welt, ohne Auftrag und ohne Belohnung.

## 3. Tonfall und Schreibregeln

- Ein bis drei kurze Sätze, **höchstens 170 Zeichen** je Satzblock (Lehrkräfte wie bisher höchstens 200). Duzen.
- Trockener, freundlicher Humor. Niemand wird bloßgestellt, niemand hat Angst, keine Gewalt, keine Marken, keine realen Personen oder Orte.
- Jede Figur hat **eine** Eigenheit und bleibt dabei. Der zweite Satz führt den ersten weiter, er wiederholt ihn nicht.
- Paarformen oder neutrale Wörter, keine Sonderzeichen. Fußgänger und Gruppen heißen neutral („Jemand mit Einkaufskorb“), weil das Aussehen ausgelost wird.
- Keine Rechenaufgaben im Gespräch. Kommen Zahlen vor, müssen sie stimmen.
- Kein Gedankenstrich, keine Ausrufezeichen in Serie.
- Ortsangaben müssen zur Karte passen. Niemand verspricht etwas, das es im Spiel nicht gibt.
- Für Lehrkräfte gilt zusätzlich der Test in `characters.test.ts`: Die Begrüßung enthält kein Wort wie „Aufgabe“ oder „Auftrag“.

## 4. Spielregeln, die man erzählen darf (am Code geprüft)

- Lehrkräfte erkennt man am gelben Pfeil. Personen mit gelbem Ausrufezeichen brauchen Hilfe, dafür gibt es XP.
- Einen Stern gibt es bei 2 von 3, 4 von 5 oder 8 von 10 geschafften Aufgaben. Hinweise sind erlaubt, die Musterlösung nicht. Ein Fehlversuch bei einer Eingabe ist in Ordnung, bei Auswahlaufgaben zählt die erste Antwort.
- Nach einem Stern auf Stufe 1 gibt es Stufe 2, danach Stufe 3. Mit dem ersten Stern hat die Lehrkraft eine Spezialmission, danach eventuell noch eine Geschichte.
- Wer ohne Hinweis im ersten Versuch richtig liegt, bekommt mehr XP. Minuspunkte und Zeitdruck gibt es nicht.
- XP bringen Ränge vom Neuling bis zur Legende. Neue Orte bringen ebenfalls XP.
- Im Abenteuerbuch stehen Karte, Lehrkräfte und Orte.
- Geparkte Fahrzeuge darf man benutzen; aussteigen geht nur im Stand. In viele Häuser kommt man, indem man gegen die Tür läuft.
- Der Fortschritt bleibt nur mit dem Code aus „Spielstand sichern“ erhalten.
- Das Meisterabzeichen gibt es für alle Lehrkräfte, Sterne, Spezialmissionen und besonderen Orte einer Stadt.

## 5. Zahlenheim: Geschichten über mehrere Personen (EZ-2)

| Geschichte | Wer erzählt | Auflösung |
|---|---|---|
| „Stadtfets“ | Druckerei, Laden, Radiosender, Rathaus, Herr Komma, Passanten | Neu gedruckt; die falschen Plakate sind Einpackpapier |
| Kater Kasimir | Nachbarin in der Scheune sucht ihn; Bäckerei, Bibliothek, Stall, Anglerhütte, Sporthalle, Feuerwehr, Pfarrhaus, Käsestand | Er isst überall und hat überall einen anderen Namen |
| Der gestreifte Schal | Fahrgast, Busfahrerin, Rathaus, Radiosender, Passant | Disponent Herr Takt trägt ihn |
| Klappern am Bahndamm | Passanten, Feuerwehr, Autowerkstatt, Tankstelle, Vogelkundler | Herr Rost baut in der Alten Werkstatt eine Seifenkiste |
| Derby gegen Termstadt | Fußballer, Vereinsheim, Getränkemarkt, Frau Zufall | Bleibt offen, es ist erst am Sonntag |
| Klara Lot | Heimatforscher Herr Frost weiß am meisten; Kirche, Bibliothek, Post, Stoffstand, Försterhütte | „Sie zog weiter nach Termstadt“ |

## 6. Technik

- `src/characters/gespraeche/typen.ts`: `Rolle { name, saetze }` und `WeltGespraeche`. **Je Welt eine Datendatei** (`zahlenheim.ts`, `termstadt.ts`, `achsenburg.ts`, `wurzelburg.ts`).
- `fussgaenger`: Fußgänger n erhält Rolle n. Bei jedem Ansprechen der Reihe nach: eigener Satz, Hinweis auf die nächste noch nicht gefundene Lehrkraft oder den nächsten unentdeckten Ort (`lehrkraefte`, `orte`), ein Satz über das Viertel (`viertel`), dann der nächste eigene Satz.
- `gruppen`: Personen, Statisten und Tierherden über `HerdenSpec.id`; Mitglied i erhält Rolle i. `feste`: Personen aus `STATISTEN` in Listenreihenfolge. Ohne Eintrag sprechen Personen wie Fußgänger, Tiere wie bisher.
- `weitere`: Folgesätze für alle mit eigener Begrüßung (Lehrkräfte, Personen in Gebäuden, Marktstände; bei Begebenheiten `beg:<id>`, erst nach dem Erledigen). Die Begrüßung selbst steht wie bisher bei der Figur.
- Mit Gruppen und Personen mit festem Platz spricht man auch über eine Theke hinweg; Lehrkräfte, Aufträge und Fahrzeuge haben bei ähnlichem Abstand Vorrang.
- Der Gesprächsstand gilt nur für die Sitzung, der Spielstandscode ist unverändert.
- `tests/unit/gespraeche.test.ts` prüft für jede Welt Kennungen, Länge, Dubletten und dass jeder Hinweis das Viertel, ein Gebäude oder einen Platz in der Nähe nennt. Eine Welt, deren Texte fertig sind, setzt `fertig: true` und wird dann auch auf Vollständigkeit geprüft.
