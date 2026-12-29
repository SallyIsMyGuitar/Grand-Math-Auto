# Spielwelt Achsenburg (Welt 3) – Weltkonzept

**Stand:** 21.12.2026 · **Status:** Konzept (Paket W3-1), seit 22.12.2026 spielbar (W3-2 bis W3-7, W34-A3), Umsetzung **zur Abnahme**, Mathematik **nicht fachlich freigegeben**; vom Game Director am 21.12.2026 nach Empfehlung abgenommen (W34-F1) · **Grundlage:** `DECISIONS.md` „Welten 3 und 4 Achsenburg und Wurzelburg“ (WK-E1 bis WK-E3, AB-E1 bis AB-E4), N05–N09, N22, N33, N39 · **Game Director:** Stefan Späth

Dieses Dokument beschreibt die geplante Spielwelt Achsenburg. Umgesetzt sind Karte (`src/world/maps/achsenburg/`, Gesamtplan `docs/achsenburg/gesamtplan.png`), Lehrkräfte (`src/characters/welten34.ts`), Aufträge (`src/missions/welten34Recipes.ts`), Spezialmissionen (`src/missions/spezialWelten.ts`), Räume (`src/interiors/orteWelten.ts`) und Orte (`src/progress/orteWelten.ts`). Bei Abweichungen gilt der Code. Fachliche Inhalte stehen in `docs/mathe/CURRICULUM_ACHSENBURG.md`, weltübergreifende Regeln im `GDD.md`. Der Aufbau folgt `docs/welten/WORLD_TERMSTADT.md`.

**Lesart der Kennzeichen:** ohne Kennzeichen = Vorschlag zur Abnahme; **Richtwert** = Planungsgröße, keine technische Grenze; **Beispiel** = veranschaulichend, legt nichts fest; **offen** = wird beim Kartenentwurf (W3-2) oder später entschieden.

## 1. Stadtcharakter und Spielgefühl
- Achsenburg ist eine **fiktive Stadt am Burgberg, die wie ein Koordinatensystem gebaut ist** (AB-E1). Zwei Prachtstraßen kreuzen sich als x-Achse (West–Ost) und y-Achse (Süd–Nord) am Startplatz „Ursprung“. Kein Nachbau eines realen Orts (N05).
- **Koordinaten als Spielprinzip:** Straßenschilder und Hausnummern tragen Koordinaten (**Beispiel:** „Haus (3 | −2)“). Lehrkräfte und Gebäude-Personen nennen Orte so, die Minimap zeigt dazu ein dezentes Achsenkreuz (**offen**, W3-2). Die Spielerinnen und Spieler üben damit ganz nebenbei das Ablesen von Koordinaten in allen vier Quadranten.
- Achsenburg ist größer als Termstadt (N09) und gegliederter: Die Achsen teilen die Stadt in vier Quadranten, die Ringstraße fasst sie ein.
- Humor: trocken und mathematisch, **Beispiele:** ein Café „Zum Steigungsdreieck“, ein Wegweiser „Unendlich → nächste Kreuzung rechts“, ein Bürgermeister, der jede Rede mit „Im Ursprung beginnt alles“ eröffnet (konkrete Namen **offen**).
- Gleiche Spielregeln wie in Zahlenheim und Termstadt: gewaltfrei, keine Zeitlimits, keine Schnellreise (N58), konstante Tagesbeleuchtung (N19), Weltenwechsel über die Weltenauswahl (N22).

### 1.1 Was die Leute erzählen (EZ-3, 25.12.2026, Texte abgenommen, AW-F1)
- **Achsentag:** Die Stadt feiert den Achsenstein, den Klara Lot vor langer Zeit als Nullpunkt gesetzt hat (`docs/welten/ERZAEHLGERUEST.md`). Deshalb sind Jahrmarkt, Markt, Traubenfest, Theater und Fußballspiel am selben Tag.
- **Der Burgtorschlüssel** fehlt seit hundertundeinem Jahr. Die Leute am Jahrmarkt streiten darüber, im Park wird ein Stück dazu geprobt, am Achsenstein klappert etwas, in Kirche und Bibliothek gibt es Belege. Die Auflösung erzählt die Führung im Burghof: Die Burgvögtin ließ ihn in den Achsenstein mauern und das Schloss ausbauen.
- **Sechs Türen mit Aufgaben statt Schlüsseln** (die Rätselorte) stammen ebenfalls von der Burgvögtin.
- Nebenfäden: Zimmer null im Hotel, die falsch gelesene Hochzahl der Druckerei, der Geburtstag des Kellermeisters.
- Texte: `src/characters/gespraeche/achsenburg.ts`; Begrüßungen in `src/characters/welten34.ts` und `src/interiors/orteWelten.ts`.

## 2. Räumliche Gliederung
Neun Stadtbereiche um den Ursprung:

| Lage | Stadtbereich | Besondere Gebäude und Orte (Vorschlag) |
|---|---|---|
| Mitte | Altstadt am Ursprung | Ursprungsplatz mit Achsenstein, Rathaus, Kaufhaus, Café, Talstation der Standseilbahn |
| Norden | Burgberg | Burg mit Burghof, Aussichtspunkt, Bergstation der Standseilbahn, Wald |
| Nordosten | Weinberge | Terrassenhänge mit Serpentinen, Winzerhof, Weinkeller |
| Nordwesten | Bahnhofsviertel | Bahnhof, Güterbahnhof, Bank am Bahnhofplatz |
| Osten | Gitterviertel | Schachbrettstraßen, Schulzentrum, Druckerei, Wasserturm |
| Westen | Jahrmarkt und Messe | Jahrmarkt mit Losbude und Spiegelkabinett, Messehallen |
| Südwesten | Baggersee und Kieswerk | Baggersee mit Insel, Kieswerk mit Förderband, Gärtnerei |
| Süden | Stadtpark und Sportplatz | Stadtpark, Sportplatz, Freilichtbühne |
| Südosten | Gewerbegebiet | Fliesenhandel, Baumarkt, Lagerhallen |

**Schematische Übersicht** (konzeptionell, nicht maßstabsgetreu; Bild: `docs/achsenburg/stadtplan-skizze.png`):

```text
                                   Norden (y-Achse ↑)
   +--------------------+-------------------------+---------------------+
   |  BAHNHOFSVIERTEL   |  BURGBERG               |  WEINBERGE          |
   |  Güterbahnhof      |  Burg, Standseilbahn    |  Terrassen          |
   +--------------------+-----------+-------------+---------------------+
   |  JAHRMARKT         |  ALTSTADT | (Ursprung)  |  GITTERVIERTEL      |
   |  ==================|===========+=============|===========> x-Achse |
   |  Losbude           |  Rathaus, Café          |  Schulzentrum       |
   +--------------------+-------------------------+---------------------+
   |  BAGGERSEE,        |  STADTPARK UND          |  GEWERBEGEBIET      |
   |  KIESWERK          |  SPORTPLATZ             |  Fliesen, Baumarkt  |
   +--------------------+-------------------------+---------------------+
                                   Süden
```

Die genaue Straßenführung ist **offen** (W3-2). **Richtwert:** zwei Achsenstraßen, eine Ringstraße, das Gitterviertel als Schachbrett, Serpentinen in den Weinbergen.

## 3. Größenrichtwerte (AB-E4)
| Größe | Richtwert | Zum Vergleich Termstadt (Richtwert) |
|---|---|---|
| Weltgröße | 7300 × 5500 Weltpixel (etwa +30 % Fläche) | 6400 × 4800 |
| Gebäude | etwa 110 | etwa 90 |
| Betretbare Gebäude | etwa 24 mit Aufgaben-Person | etwa 20 |
| Durchquerung zu Fuß (80 px/s) | etwa 80–110 s | 70–95 s |
| Durchquerung mit dem Fahrzeug | etwa 25–40 s | 20–35 s |

Festgelegt wird die Größe erst nach dem offenen iPad-Test zum Grafikspeicher (TASKS.md) und nach den Messwerten von Termstadt (W2-3). Das Speicherbudget wird in W3-2 gemessen.

## 4. Straßennetz
- **x- und y-Achse** als breite Hauptstraßen, die sich am Ursprungsplatz kreuzen (Kreisverkehr oder Ampelkreuzung **offen**).
- **Ringstraße** um die Stadt; Ausfallstraßen an den Rändern gesperrt (N35).
- **Gitterviertel:** regelmäßiges Schachbrett (Wiederverwendung des Kreuzungs- und Ampelsystems).
- **Weinberge:** Serpentinen zu Fuß und mit dem Rad, Fahrweg zum Winzerhof.
- **Burgberg:** Fußweg und Standseilbahn, keine Autostraße bis zur Burg.
- Bahnübergang wie in Zahlenheim (BE-2) im Bahnhofsviertel.

## 5. Fahrzeuge und Standseilbahn (AB-E3)
- Wiederverwendet: Kleinwagen, Lieferwagen, Bus, Fahrrad (glatter Stil FZ-1); Traktor (fahrbar nur in den Weinbergen); aus Termstadt Motorroller, Taxi, Müllwagen.
- **Neu (FZ-2):** Cabrio und Quad (fahrbar), Kipplaster (nur Verkehr). 30 fahrbare Fahrzeuge, 40 im Verkehr.
- **Neu: Standseilbahn** vom Ursprungsplatz auf den Burgberg als feste Strecke, technisch wie der Zug aus BE-2. Die Spielfigur steigt an der Talstation zu und fährt sichtbar mit (keine Steuerung, keine Schnellreise). Die Steigung der Strecke ist ein Anlass für Aufgaben von Herrn Gerade (**Beispiel**).
- Wie in den anderen Welten: keine Fahrzeugentwendung, keine Schäden, kein Tanken (N54–N56).

## 6. Lehrkraftstandorte
| Lehrkraft | Spezialgebiet in Achsenburg | Fester Standort im Freien | Stadtbereich |
|---|---|---|---|
| Herr Pfeil | Vektoren, Punkte und Geraden | Güterbahnhof | Bahnhofsviertel |
| Herr Zins | Prozente und Zinsen | Bank | Bahnhofsviertel |
| Herr Winkel | Dreiecke: Existenz und Kongruenz | Burghof | Burgberg |
| Frau Zirkel | Konstruktionen an Dreieck und Kreis | Aussichtspunkt | Burgberg |
| Herr Gerade (neu) | Funktionen und Geraden | Weinbergterrassen | Weinberge |
| Frau Zufall | Zufallsexperimente, Vierfeldertafel, Baumdiagramm | Losbude | Jahrmarkt und Messe |
| Herr Unbekannt | Terme, Gleichungen mit Produkten | Rathaus | Altstadt |
| Herr Komma | Relative Häufigkeit und Prozente | Kaufhaus | Altstadt |
| Frau Bruchmann | Bruchterme und Bruchgleichungen | Café | Altstadt |
| Herr Ziffer | Potenzen in Produkten | Schulzentrum | Gitterviertel |
| Herr Binom (neu) | Ausmultiplizieren, Ausklammern, binomische Formeln | Druckerei | Gitterviertel |
| Frau Maß | Flächeninhalte von Vielecken | Kieswerk | Baggersee und Kieswerk |
| Frau Kehrwert | Funktionsbegriff | Gärtnerei | Baggersee und Kieswerk |
| Frau Scheitel (neu) | Extremwerte quadratischer Terme, binomische Formeln | Sportplatz | Stadtpark und Sportplatz |
| Frau Raute (neu) | Vierecke und Winkel | Fliesenhandel | Gewerbegebiet |
| Frau Kubik | Schrägbilder und Oberflächen von Prismen und Pyramiden | Baumarkt | Gewerbegebiet |

Verteilung: Altstadt 3, Bahnhofsviertel 2, Burgberg 2, Gitterviertel 2, Baggersee 2, Gewerbegebiet 2, Weinberge 1, Jahrmarkt 1, Stadtpark 1. Die Namen der vier neuen Lehrkräfte sind vorläufig (AB-E2), ebenso die der Termstadt-Neuen (W-E5). Fachliche Zuordnung: `docs/mathe/CURRICULUM_ACHSENBURG.md` Abschnitt 4.

**Wiederkehrende Lehrkräfte (N39):** Aussehen und Eigenart bleiben; Dialoge greifen das Wiedersehen auf. Fortschritt und Spezialmissionen werden je Welt getrennt geführt. Eigenarten der neuen Lehrkräfte (**Beispiele, offen bis W3-5**): Herr Gerade geht nur geradeaus und biegt im rechten Winkel ab, Herr Binom spricht in Zweierpaaren, Frau Scheitel sucht überall den höchsten oder tiefsten Punkt, Frau Raute sortiert alles nach Ecken.

## 7. Startpunkt und Grenzen
- Start beim ersten Betreten auf dem Ursprungsplatz (N52).
- Kartengrenzen: Wald hinter dem Burgberg, Hügel hinter den Weinbergen, Bahntunnel, gesperrte Ausfallstraßen der Achsen („Baustelle bis Unendlich“, **Beispiel**) (N35).

## 8. Entdeckungen (Richtwerte)
**Zwölf besondere Orte** (N33; Voraussetzung für das Meisterabzeichen von Achsenburg). **Beispiele, Festlegung beim Levelentwurf:**

| Ort (Beispiel) | Zugang |
|---|---|
| Achsenstein im Ursprung (Nullpunkt der Stadt) | Auffinden |
| Bergstation mit Fernrohr | Auffinden |
| Insel im Baggersee | Auffinden |
| Förderbandturm im Kieswerk | Auffinden |
| Alte Weinpresse in den Weinbergen | Auffinden |
| Spiegelkabinett auf dem Jahrmarkt | Auffinden |
| Burgverlies | Zugangsrätsel |
| Weinkeller unter dem Winzerhof | Zugangsrätsel |
| Wasserturm im Gitterviertel | Zugangsrätsel |
| Uhrwerk im Rathausturm | Zugangsrätsel |
| Fliesenmosaik-Hof im Gewerbegebiet | Zugangsrätsel |
| Requisitenkeller unter der Freilichtbühne | Zugangsrätsel |

Dazu etwa zehn freiwillige Entdeckungsorte (Richtwert, wie K-Q). Gleichartige Orte werden von Spezialmissionsschauplätzen abgegrenzt (N46 sinngemäß).

## 9. Was aus den früheren Welten übernommen wird
| Baustein | Wiederverwendung | Anpassung nötig |
|---|---|---|
| Kartenaufbau, Kollision, Analyse-Skripte | vollständig | neue Spec `src/world/maps/achsenburg/` (W3-2) |
| Mehrwelten-Technik (Kartenregister, Fortschritt je Welt, Code v4, Buch-Reiter, `?welt=<id>`) | vollständig aus W2-2 | keine; W2-2 ist für vier Welten ausgelegt |
| Verkehr, Ampeln, Fußgänger, Bahnübergang | vollständig | Achsenkreuzung, Ringstraße |
| Fahrzeuge (FZ-1), Zug (BE-2) | vollständig | Standseilbahn als feste Strecke (AB-E3) |
| Innenräume, Türen, Raumkatalog | vollständig | neue Räume (Druckerei, Fliesenhandel, Weinkeller, Spiegelkabinett) |
| Aufträge, Stufen 1–3, XP, Sterne, Ränge | vollständig | Rezepte je Lehrkraft und Welt (W3-5); Taschenrechner-Kennzeichnung ab Stufe 2 (WK-E3) |
| Spezialmissionen, Zugangsrätsel, Navi | vollständig | 16 neue Geschichten (W3-7) |
| Eingaben aus Termstadt (Hochzahl, Mengen- und Intervallschreibweise, Vektor) | vollständig aus W2-4 | neu: Term- und Definitionsmengen-Eingabe, Koordinatengitter (W3-3) |
| Generatorfamilien 5/6 und 7 | vollständig | Vernetzung auf Stufe 3 und Gebäude-Aufträge |
| Figuren-Baukasten, Porträts | vollständig | vier neue Lehrkräfte |
| Belohnungsspiele, Begebenheiten | Mechanik | sechs Begebenheiten umgesetzt (IM-4), eigene Strecken **offen** |

## 10. Pakete und Reihenfolge (WK-E2)
| Paket | Inhalt | Abnahme |
|---|---|---|
| W3-0 | Fachkatalog `docs/mathe/CURRICULUM_ACHSENBURG.md` | Zuordnung, Kandidaten EZ8 |
| W3-1 | Dieses Weltkonzept, Stadtplan-Skizze | vor dem Kartenbau |
| W3-2 | Karte Achsenburg ohne Mathematik; erst, wenn der Termstadt-Vertikalschnitt und W2-2 auf `main` sind | Speicherbudget, Durchquerung, nur über `?welt=achsenburg` |
| W3-3 | Aufgabenformen: Koordinatengitter (AF06/AF07), Term (T), Definitionsmenge (D), Vierfeldertafel und Baumdiagramm ergänzen (AF08/AF10) | Touch, Zeichenkatalog |
| W3-4 | Generatoren Jahrgangsstufe 8 in Blöcken (Terme, Bruchterme, Funktionen, Vierecke und Dreiecke, Zufall) | Prüfvorlagen |
| W3-5 | Lehrkräfte, Dialoge, Rezepte s1–s3 | `offered: false` bis Abnahme |
| W3-6 | Gebäude, Orte, Belebung, Standseilbahn | Prüfvorlage Gebäude-Aufträge |
| W3-7 | 16 Spezialmissionen als Geschichten | Prüfvorlage |
| W3-8 | Doku, iPad-Prüfliste, öffentliche Freischaltung | Abnahme Game Director |

Welt 4 (Wurzelburg) folgt nach Welt 3 (WK-E2).

## 11. Offene Punkte
- Kreisverkehr oder Ampelkreuzung im Ursprung; Koordinaten-Hausnummern auf Schildern und in der Minimap (W3-2).
- Trasse der Standseilbahn (W3-2, W3-6).
- Eigenarten der vier neuen Lehrkräfte (W3-5).
- Besondere Orte und Entdeckungsorte konkret (W3-6).
- Belohnungsspiele für Achsenburg.
- Speicherbudget nach dem iPad-Test.
