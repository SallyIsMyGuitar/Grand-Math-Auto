# Spielwelt Wurzelburg (Welt 4) – Weltkonzept

**Stand:** 21.12.2026 · **Status:** Konzept (Paket W4-1), seit 22.12.2026 spielbar (W4-2 bis W4-7, W34-A3), Umsetzung **zur Abnahme**, Mathematik **nicht fachlich freigegeben**; vom Game Director am 21.12.2026 nach Empfehlung abgenommen (W34-F1) · **Grundlage:** `DECISIONS.md` „Welten 3 und 4 Achsenburg und Wurzelburg“ (WK-E1 bis WK-E3, WB-E1 bis WB-E4), N05–N09, N22, N33, N39, N51, N58 · **Game Director:** Stefan Späth

Dieses Dokument beschreibt die geplante Spielwelt Wurzelburg. Umgesetzt sind Karte (`src/world/maps/wurzelburg/`, Gesamtplan `docs/wurzelburg/gesamtplan.png`), Lehrkräfte (`src/characters/welten34.ts`), Aufträge (`src/missions/welten34Recipes.ts`), Spezialmissionen (`src/missions/spezialWelten.ts`), Räume (`src/interiors/orteWelten.ts`) und Orte (`src/progress/orteWelten.ts`). Bei Abweichungen gilt der Code. Fachliche Inhalte stehen in `docs/mathe/CURRICULUM_WURZELBURG.md`, weltübergreifende Regeln im `GDD.md`. Der Aufbau folgt `docs/welten/WORLD_TERMSTADT.md` und `docs/welten/WORLD_ACHSENBURG.md`.

**Lesart der Kennzeichen:** ohne Kennzeichen = Vorschlag zur Abnahme; **Richtwert** = Planungsgröße, keine technische Grenze; **Beispiel** = veranschaulichend, legt nichts fest; **offen** = wird beim Kartenentwurf (W4-2) oder später entschieden.

## 1. Stadtcharakter und Spielgefühl
- Wurzelburg ist die **größte Stadt der Reihe: eine fiktive Waldstadt um einen Burgfelsen an einem See** (WB-E1). Kein Nachbau eines realen Orts (N05).
- **Die Wurzelgänge:** Unter der Stadt liegen alte Gänge zwischen den Wurzeln eines riesigen Baums, der „Alten Wurzel“. Sie sind die geheimen Orte dieser Welt (GDD 4.2: versteckte Orte, geheime Zugänge) und als **Innenräume** gebaut (WB-E4, Abschnitt 5).
- Wurzelburg ist die geheimnisvollste der vier Städte, aber nicht düster: durchgehend Tagesbeleuchtung (N19); die Gänge haben Laternen als festen Raumstil.
- Der Stoff der Welt passt zu ihren Orten: Leuchtturm und Schluchtbrücke für Pythagoras und Trigonometrie, Windräder und Riesenrad für Kreise, das Vermessungsamt für Strahlensätze, die Kirmes für Wahrscheinlichkeiten.
- Humor: geheimnisvoll-verschroben, **Beispiele:** ein Brunnen mit der Inschrift „Hier ist die Wurzel allen Rechnens“, ein Förster, der Bäume nach ihrem Radius grüßt, eine Losbude, die ehrlich die Gewinnwahrscheinlichkeit aushängt (konkrete Namen **offen**).
- Gleiche Spielregeln wie in den anderen Welten: gewaltfrei, keine Zeitlimits, keine Schnellreise (N58), Weltenwechsel über die Weltenauswahl (N22).

## 2. Räumliche Gliederung
Neun Stadtbereiche um die Altstadt; der See begrenzt die Stadt im Süden.

| Lage | Stadtbereich | Besondere Gebäude und Orte (Vorschlag) |
|---|---|---|
| Mitte | Altstadt | Wurzelplatz mit Brunnen, Rathaus, Bibliothek, Café, Eingänge zu den Wurzelgängen |
| Nordwesten | Burgfelsen | Burg mit Burghof und Zugbrücke, Felsentreppe |
| Norden | Wurzelwald | Riesenbaum „Alte Wurzel“, Försterei, Tropfsteinhöhle |
| Nordosten | Schlucht und Steinbruch | Schluchtbrücke, Steinbruch mit Kran, Aussichtskanzel |
| Westen | Windpark | Windräder auf der Hochebene, Umspannwerk |
| Osten | Kirmesplatz | Riesenrad, Losbude, Karussell |
| Südwesten | Seehafen | Leuchtturm, Hafenkontor, Anleger |
| Süden | Seeufer und Strandbad | Strandbad mit Sprungturm, Bootsverleih |
| Südosten | Neustadt und Bahnhof | Bahnhof, Vermessungsamt, Glaserei, Wohnblöcke |

**Schematische Übersicht** (konzeptionell, nicht maßstabsgetreu; Bild: `docs/wurzelburg/stadtplan-skizze.png`):

```text
                                   Norden
   +--------------------+-------------------------+---------------------+
   |  BURGFELSEN        |  WURZELWALD             |  SCHLUCHT UND       |
   |  Burg, Zugbrücke   |  Alte Wurzel, Höhle     |  STEINBRUCH         |
   +--------------------+-------------------------+---------------------+
   |  WINDPARK          |  ALTSTADT               |  KIRMESPLATZ        |
   |  Windräder         |  Wurzelplatz, Rathaus   |  Riesenrad, Losbude |
   |                    |  ::: Wurzelgänge :::    |                     |
   +--------------------+-------------------------+---------------------+
   |  SEEHAFEN          |  SEEUFER UND STRANDBAD  |  NEUSTADT UND       |
   |  Leuchtturm        |  Sprungturm             |  BAHNHOF            |
   +~~~~~~~~~~~~~~~~ S E E ~~~~~~~~~~~~~~~~~~~~~~~+---------------------+
                                   Süden
```

## 3. Größenrichtwerte
| Größe | Richtwert | Zum Vergleich Achsenburg (Richtwert) |
|---|---|---|
| Weltgröße | 8200 × 6150 Weltpixel (etwa +25 % Fläche) | 7300 × 5500 |
| Gebäude | etwa 130 | etwa 110 |
| Betretbare Gebäude | etwa 28 mit Aufgaben-Person, dazu die Wurzelgänge | etwa 24 |
| Durchquerung zu Fuß (80 px/s) | etwa 90–120 s | 80–110 s |
| Durchquerung mit dem Fahrzeug | etwa 30–45 s | 25–40 s |

Wie bei Achsenburg erst nach dem iPad-Test zum Grafikspeicher und den Messwerten der früheren Welten festzulegen (WK-E2).

## 4. Straßennetz
- Kreuz aus zwei Hauptstraßen durch die Altstadt, Ringstraße um die Stadt.
- Uferstraße am See zwischen Seehafen und Neustadt.
- Burgfelsen: Felsentreppe zu Fuß, Fahrweg bis zur Zugbrücke.
- Wurzelwald: Waldwege zu Fuß und mit dem Rad.
- Schlucht: nur über die Schluchtbrücke zu queren.
- Bahnübergang wie in Zahlenheim (BE-2) in der Neustadt.

## 5. Wurzelgänge (WB-E4)
- Die Wurzelgänge sind **eigene Innenräume** mit Eingängen an mehreren Stellen (**Beispiele:** Brunnen auf dem Wurzelplatz, Kellertür der Bibliothek, Wurzelloch an der Alten Wurzel).
- **Jeder Gang hat nur einen Ausgang**, nämlich den Eingang, durch den man gekommen ist. Damit bleibt N51 (Rückkehr zum ursprünglichen Eingang) erhalten, und die Gänge werden nicht zur Abkürzung, die wie Schnellreise wirkt (N58).
- In den Gängen liegen besondere Orte, Zugangsrätsel und Schauplätze von Spezialmissionen (Abschnitt 8).
- Die gestrichelten Linien der Stadtplan-Skizze zeigen nur, wo die Gänge unter der Stadt gedacht sind; sie verbinden keine Ausgänge.

## 6. Fahrzeuge
- Wiederverwendet: Kleinwagen, Lieferwagen, Bus, Traktor, Fahrrad (glatter Stil FZ-1) und alle Arten aus Termstadt und Achsenburg.
- **Neu (FZ-2):** Geländewagen und Wohnmobil (fahrbar und im Verkehr), Holztransporter und Postauto (nur Verkehr). 34 fahrbare Fahrzeuge, 48 im Verkehr.
- Kein neues Fahrzeugsystem (WB-E1); die neuen Arten nutzen Fahrphysik und Verkehr der anderen Welten. Ein Ausflugsboot auf dem See als feste Strecke wie die Fähre in Termstadt ist denkbar (**offen**, W4-6).
- Wie in den anderen Welten: keine Fahrzeugentwendung, keine Schäden, kein Tanken (N54–N56).

## 7. Lehrkraftstandorte
| Lehrkraft | Spezialgebiet in Wurzelburg | Fester Standort im Freien | Stadtbereich |
|---|---|---|---|
| Frau Zirkel | Vertiefung Ortslinien und Konstruktionen | Burghof | Burgfelsen |
| Herr Kathete (neu) | Satz des Pythagoras | Zugbrücke | Burgfelsen |
| Frau Wurzel (neu) | Quadratwurzeln | Alte Wurzel | Wurzelwald |
| Herr Binom | Vertiefung binomische Formeln | Försterei | Wurzelwald |
| Frau Kubik | Pythagoras in Körpern | Steinbruch | Schlucht und Steinbruch |
| Herr Gerade | Lineare Funktionen | Schluchtbrücke | Schlucht und Steinbruch |
| Frau Kreisel (neu) | Kreis und Kreisteile | Windrad | Windpark |
| Frau Kehrwert | Vertiefung Zuordnungen | Umspannwerk | Windpark |
| Herr Unbekannt | Lineare Gleichungssysteme | Rathaus | Altstadt |
| Herr Ziffer | Zahlenmengen | Bibliothek | Altstadt |
| Frau Bruchmann | Vertiefung Bruchterme | Café | Altstadt |
| Frau Zufall | Wahrscheinlichkeit | Losbude | Kirmesplatz |
| Herr Komma | Wahrscheinlichkeit bei Anteilen | Riesenrad | Kirmesplatz |
| Herr Winkel | Sinus, Kosinus, Tangens | Leuchtturm | Seehafen |
| Herr Zins | Vertiefung Zinsrechnung | Hafenkontor | Seehafen |
| Frau Scheitel | Vertiefung Extremwerte | Sprungturm | Seeufer und Strandbad |
| Frau Maß | Flächen gestreckter Figuren | Bootsverleih | Seeufer und Strandbad |
| Frau Strahl (neu) | Zentrische Streckung, Strahlensätze | Vermessungsamt | Neustadt und Bahnhof |
| Herr Pfeil | Vektorbetrag, Parallelenscharen | Bahnhof | Neustadt und Bahnhof |
| Frau Raute | Vertiefung Vierecke | Glaserei | Neustadt und Bahnhof |

Verteilung: Altstadt 3, Neustadt 3, alle übrigen Bereiche je 2. Die Namen der vier neuen Lehrkräfte sind vorläufig (WB-E2). Fachliche Zuordnung: `docs/mathe/CURRICULUM_WURZELBURG.md` Abschnitt 4. Eigenarten der neuen Lehrkräfte (**Beispiele, offen bis W4-5**): Frau Wurzel gräbt jeder Frage auf den Grund, Herr Kathete lehnt Leitern immer im rechten Winkel an, Frau Strahl sieht alles durch eine Lupe, Frau Kreisel dreht sich beim Nachdenken im Kreis.

## 8. Startpunkt, Grenzen und Entdeckungen
- Start beim ersten Betreten auf dem Wurzelplatz (N52).
- Kartengrenzen: See im Süden, dichter Wald und Felswände im Norden, Bahntunnel, gesperrte Ausfallstraßen (N35).

**15 besondere Orte** (N33; Voraussetzung für das Meisterabzeichen von Wurzelburg). **Beispiele, Festlegung beim Levelentwurf:**

| Ort (Beispiel) | Zugang |
|---|---|
| Krone der Alten Wurzel | Auffinden |
| Aussichtskanzel über der Schlucht | Auffinden |
| Laternenraum des Leuchtturms | Auffinden |
| Gondel ganz oben im Riesenrad | Auffinden |
| Höchstes Windrad mit Wartungsplattform | Auffinden |
| Verlassener Anleger am Seeufer | Auffinden |
| Felsentreppe mit Inschrift | Auffinden |
| Tropfsteinhöhle | Zugangsrätsel |
| Brunnengang unter dem Wurzelplatz | Zugangsrätsel |
| Wurzelkammer unter der Alten Wurzel | Zugangsrätsel |
| Bibliothekskeller | Zugangsrätsel |
| Burgverlies mit Wurzelwerk | Zugangsrätsel |
| Kartenraum im Vermessungsamt | Zugangsrätsel |
| Stollen im Steinbruch | Zugangsrätsel |
| Bootshaus unter dem Strandbad | Zugangsrätsel |

Dazu etwa zwölf freiwillige Entdeckungsorte (Richtwert, wie K-Q).

## 9. Was aus den früheren Welten übernommen wird
Wie bei Achsenburg (`docs/welten/WORLD_ACHSENBURG.md` Abschnitt 9). Zusätzlich:

| Baustein | Wiederverwendung | Anpassung nötig |
|---|---|---|
| Innenräume, Türen | vollständig | Wurzelgänge als Innenräume mit Laternenstil, ein Ausgang je Gang (WB-E4) |
| Eingaben aus Termstadt und Achsenburg | vollständig | neu: Wurzel (W), Zahlenpaar eines Gleichungssystems (P), Rundung auf vorgegebene Stelle (W4-3) |
| Schulrechner-Tastatur (BR-E2) | vollständig | Wurzeltaste, π (W4-3) |
| Lehrkräfte aus Achsenburg | 16 Figuren | vier neue Lehrkräfte |

## 10. Pakete und Reihenfolge (WK-E2)
| Paket | Inhalt | Abnahme |
|---|---|---|
| W4-0 | Fachkatalog `docs/mathe/CURRICULUM_WURZELBURG.md` | Zuordnung, Kandidaten EZ9 |
| W4-1 | Dieses Weltkonzept, Stadtplan-Skizze | vor dem Kartenbau |
| W4-2 | Karte Wurzelburg mit Wurzelgängen ohne Mathematik; nach Welt 3 | Speicherbudget, Durchquerung, nur über `?welt=wurzelburg` |
| W4-3 | Aufgabenformen: Wurzel (W), Zahlenpaar (P), Rundung (Zr, AF11), Strahlensatzfiguren als Abbildung (AF16) | Touch, Zeichenkatalog |
| W4-4 | Generatoren Jahrgangsstufe 9 in Blöcken (Wurzeln, Streckung, Pythagoras und Trigonometrie, Kreis, lineare Funktionen, Gleichungssysteme, Wahrscheinlichkeit) | Prüfvorlagen |
| W4-5 | Lehrkräfte, Dialoge, Rezepte s1–s3 | `offered: false` bis Abnahme |
| W4-6 | Gebäude, Orte, Belebung | Prüfvorlage Gebäude-Aufträge |
| W4-7 | 20 Spezialmissionen als Geschichten | Prüfvorlage |
| W4-8 | Doku, iPad-Prüfliste, öffentliche Freischaltung | Abnahme Game Director |

## 11. Offene Punkte
- Lage und Anzahl der Wurzelgänge, Eingänge (W4-2).
- Ausflugsboot ja oder nein (W4-6).
- Eigenarten der vier neuen Lehrkräfte (W4-5).
- Besondere Orte und Entdeckungsorte konkret (W4-6).
- Belohnungsspiele für Wurzelburg.
- Speicherbudget nach dem iPad-Test.
