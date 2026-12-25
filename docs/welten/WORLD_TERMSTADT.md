# Spielwelt Termstadt (Welt 2) – Weltkonzept

**Stand:** 22.12.2026 · **Status:** Konzept vom Game Director abgenommen (W2-F1, 21.12.2026); die **Karte ist gebaut und begehbar** (W2-3, W2-A2), die zwölf Lehrkräfte stehen an ihren Standorten; ihre 36 Aufträge sind vorläufig angeboten (W2-E8); 27 Innenräume, 16 Orte und zwölf Spezialmissionen sind gebaut (W2-7, W2-8), ebenfalls vorläufig und nicht abgenommen (W2-E10) · **Grundlage:** `DECISIONS.md` „Welt 2 Termstadt“ (W-E1 bis W-E10), N05–N09, N22, N33, N39 · **Game Director:** Stefan Späth

Dieses Dokument beschreibt die Spielwelt Termstadt. Umgesetzt sind die Karte (Abschnitt 2.1), die Lehrkraft-Aufträge, Innenräume, Orte (Abschnitt 8) und Spezialmissionen (Texte in `docs/pruefung/PRUEFVORLAGE_TERMSTADT.md`), alles Übrige ist Planung. Fachliche Inhalte stehen in `docs/mathe/CURRICULUM_TERMSTADT.md`, weltübergreifende Regeln im `GDD.md`. Der Aufbau folgt `docs/welten/WORLD_ZAHLENHEIM.md`.

**Lesart der Kennzeichen:** ohne Kennzeichen = abgenommene Planung (W2-F1); **Richtwert** = Planungsgröße, keine technische Grenze; **Beispiel** = veranschaulichend, legt nichts fest; **offen** = wird beim Kartenentwurf (W2-3) oder später entschieden.

## 1. Stadtcharakter und Spielgefühl
- Termstadt ist eine **mittelgroße, fiktive Flussstadt** in Bayern: historische Altstadt mit Stadtmauer am Nordufer, Bahnhof, Burgberg mit Sternwarte, Neubausiedlung und Gewerbehafen am Südufer (W-E6). Kein Nachbau eines realen Orts (N05); reale Bauwerke dürfen gestalterische Vorlage sein (AGENTS.md).
- Termstadt ist größer und städtischer als Zahlenheim (N09): mehr Verkehr, ein Fluss, der die Stadt teilt, Brücken als Engstellen.
- Humor: leicht skurril und mit Bezug zu Termen und Zahlen, **Beispiele:** der „x-Platz“ in der Altstadt, ein Brunnen, der nur an geraden Tagen sprudelt, Straßennamen wie „Koeffizientengasse“ oder „Am Gleichheitszeichen“ (konkrete Namen **offen**).
- Gleiche Spielregeln wie in Zahlenheim: gewaltfrei, keine Zeitlimits, keine Schnellreise innerhalb der Stadt (N58), Weltenwechsel über die Weltenauswahl (N22).

## 2. Räumliche Gliederung
Sechs Stadtbereiche, durch den Fluss in Nord- und Südufer geteilt:

| Lage | Stadtbereich | Besondere Gebäude und Orte (Vorschlag) |
|---|---|---|
| Mitte, Nordufer | Altstadt | Marktplatz („x-Platz“) mit Brunnen, Rathaus mit Turm und Stadtarchiv, Kaufhaus, Café an der Steinbrücke, Stadttor, Stadtmauer |
| Nordwesten | Burgberg | Burgruine, Sternwarte, Aussichtsturm mit Funkantenne, Wald |
| Nordosten | Bahnhofsviertel | Bahnhof mit Gleisanlage, Bank am Bahnhofplatz, Hotel, Lokschuppen |
| Südwesten | Neubausiedlung | Schachbrett-Straßen, Schulzentrum, Wohnblöcke, Neubau-Baustelle, Spielplätze |
| Südosten | Gewerbehafen | Hafenbecken, Containerlager, Umzugs- und Speditionsfirma, Kräne, Wasserturm |
| Süden | Sportpark und Badesee | Stadion, Sporthalle, Badesee mit Strand, Auwald |

**Schematische Übersicht** (konzeptionell, nicht maßstabsgetreu; Bild: `docs/termstadt/stadtplan-skizze.png`):

```text
                                   Norden
   +--------------------+-------------------------+---------------------+
   |  BURGBERG          |  ALTSTADT               |  BAHNHOFSVIERTEL    |
   |  Sternwarte,       |  x-Platz, Rathaus,      |  Bahnhof, Bank      |
   |  Aussichtsturm     |  Kaufhaus, Stadtmauer   |  Gleise ===========>|
   +====Brücke=====~~~~~~~~~~~~ F L U S S ~~~~~Brücke~~~~~~~~ Fähre ~~~~~+
   |  NEUBAUSIEDLUNG    |  SPORTPARK UND          |  GEWERBEHAFEN       |
   |  Schulzentrum,     |  BADESEE                |  Containerlager,    |
   |  Baustelle         |  Stadion, Strand        |  Spedition          |
   +--------------------+-------------------------+---------------------+
                                   Süden
```

Der Fluss läuft von West nach Ost. **Richtwert:** zwei Straßenbrücken (West, Ost), eine Fußgängerbrücke an der Altstadt (Steinbrücke) und eine Fähre im Osten. Die Fähre fährt seit IM-2 (`docs/welten/LEBENDIGE_WELT.md` 13.2).

### 2.1 Gebaute Karte (W2-3)
Kartenquelle `src/world/maps/termstadt/`, Gesamtplan `docs/termstadt/gesamtplan.png`.
- **Fluss:** Westbrücke und Ostbrücke für Fahrzeuge, dazwischen die Steinbrücke nur zu Fuß (Poller). Andere Querungen gibt es nicht.
- **Altstadt:** x-Platz mit Brunnen (Start), Rathaus, Stadtarchiv, Kaufhaus, Café, Buchladen, Stadtkirche; Stadtmauer mit drei befahrbaren Toren und dem Stadttor zur Steinbrücke.
- **Burgberg:** Serpentinenweg zu Ruine, Aussichtsturm und Sternwarte, Parkplatz am Fuß des Bergs, Burggasthof.
- **Bahnhofsviertel:** Bahnhof mit Bahnsteig, Lokschuppen, Güterhalle, Bahnhofplatz, Bank, Hotel; die Gleise begrenzen die Karte im Osten.
- **Neubausiedlung:** Schachbrett mit Wohnblöcken, Schulzentrum, Spielplatz und Bauplatz.
- **Sportpark und Badesee:** Stadion mit Fußballspiel, Sporthalle, Auwaldpark, See mit Strand, Strandbad, Bootshaus.
- **Gewerbehafen:** Hafenbecken mit Kai, Containerlager, Spedition, Werft, Fischhalle, Wasserturm.
- **Innenräume (W2-7):** Alle beschrifteten Gebäude sind betretbar: 24 aus W2-7 und 26 weitere Häuser aus HB-1 (`docs/welten/GEBAEUDE_INNENRAEUME.md`), dazu die Kuppel der Sternwarte und zwei Türme der Stadtmauer (Geheimgang, Brückenkeller). Je Raum eine Person mit Auftrag aus einer Familie der Jahrgangsstufen 5/6 und einer der Jahrgangsstufe 7 (AT-E5, Niveau 1, ohne Stern) und ein Gast. Quelle: `src/interiors/orteTermstadt.ts`, `src/interiors/roomsWelten.ts`.
- **Gespräche (EZ-T):** Jede Person ist ansprechbar und hat mehrere Sätze, auch die Leute in Buden und Wagen. Motiv der Stadt sind die zwei gleich behandelten Ufer und Klara Lots x (`ERZAEHLGERUEST.md`). Quelle: `src/characters/gespraeche/termstadt.ts`.
- **Noch nicht enthalten:** Unterführung, Funkantenne, eigene Belohnungsspiele.

## 3. Größenrichtwerte (W-E6)
| Größe | Richtwert | Zum Vergleich Zahlenheim |
|---|---|---|
| Weltgröße | 6400 × 4800 Weltpixel (+56 % Fläche) | 5120 × 3840 |
| Gebäude | etwa 90 (gebaut: 130 einschließlich Mauerstücken und Tortürmen) | etwa 60 |
| Betretbare Gebäude | etwa 20 mit Aufgaben-Person | 17 + 16 + Spezialräume |
| Durchquerung zu Fuß (80 px/s) | etwa 70–95 s | 55–75 s |
| Durchquerung mit dem Fahrzeug | etwa 20–35 s | 15–30 s |

Größer als dieser Richtwert wird die Karte erst, wenn der offene iPad-Test zum Grafikspeicher (TASKS.md) bestanden ist (W-E6). Das Speicherbudget für Termstadt wird in W2-3 gemessen und darf das von Zahlenheim nur in dem Maß überschreiten, das der iPad-Test erlaubt.

## 4. Straßennetz
- Umlaufende Hauptstraße auf beiden Ufern, verbunden über die zwei Straßenbrücken.
- Altstadt: verwinkelte Gassen innerhalb der Stadtmauer, Zufahrt durch das Stadttor.
- Neubausiedlung: regelmäßiges Schachbrett (Wiederverwendung des Kreuzungs- und Ampelsystems).
- Bahnhofsviertel: Bahnübergang wie in Zahlenheim (BE-2), Gleise parallel; Unterführung für Fußgänger **offen**.
- Burgberg: Serpentinenweg zu Fuß und mit dem Rad, Fahrstraße bis zum Parkplatz.
- Fußwege am Ufer und versteckte Abkürzungen (Stadtmauergang, Treppen am Burgberg).

## 5. Fahrzeuge
- Wiederverwendet aus Zahlenheim: Kleinwagen, Lieferwagen, Bus, Fahrrad, Traktor (glatter Stil FZ-1).
- **Neu (FZ-2):** Motorroller (fahrbar), Taxi und Müllwagen (nur Verkehr). 26 fahrbare Fahrzeuge, 32 im Verkehr.
- **Umgesetzt (IM-2):** Fähre über den Fluss als feste Route. Die Spielfigur steigt an einem Anleger zu und wird automatisch übergesetzt (keine Steuerung, keine Schnellreise, weil sichtbar gefahren wird).
- Wie in Zahlenheim: keine Fahrzeugentwendung, keine Schäden, kein Tanken (N54–N56).

## 6. Lehrkraftstandorte
| Lehrkraft | Spezialgebiet in Termstadt | Fester Standort im Freien | Stadtbereich |
|---|---|---|---|
| Herr Ziffer | Potenzen und Potenzgesetze | Schulzentrum | Neubausiedlung |
| Frau Maß | Zehnerpotenzen und Vorsilben | Sternwarte | Burgberg |
| Herr Pfeil (neu) | Parallelverschiebung, Vektoren | Speditionshof am Hafen | Gewerbehafen |
| Frau Kubik | Flächeninhalte mit Determinanten | Containerlager | Gewerbehafen |
| Herr Winkel | Winkel an parallelen Geraden | Bahnhof (Gleisvorplatz) | Bahnhofsviertel |
| Frau Zirkel (neu) | Ortslinien und Ortsbereiche | Aussichtsturm mit Funkantenne | Burgberg |
| Herr Unbekannt | Terme, Gleichungen, Ungleichungen | Rathausturm mit Stadtarchiv | Altstadt |
| Frau Bruchmann | Brüche in Gleichungen | Café an der Steinbrücke | Altstadt |
| Herr Komma | Prozente im Alltag | Kaufhaus | Altstadt |
| Herr Zins (neu) | Zinsrechnung | Bank am Bahnhofplatz | Bahnhofsviertel |
| Frau Kehrwert (neu) | Indirekte Proportionalität | Neubau-Baustelle | Neubausiedlung |
| Frau Zufall | Statistische Kenngrößen | Stadion | Sportpark und Badesee |

Verteilung: Altstadt 3, Burgberg 2, Bahnhofsviertel 2, Neubausiedlung 2, Gewerbehafen 2, Sportpark 1. Die Namen der vier neuen Lehrkräfte sind vorläufig (W-E5). Fachliche Zuordnung: `docs/mathe/CURRICULUM_TERMSTADT.md` Abschnitt 4.

**Wiederkehrende Lehrkräfte (N39, W-E4):** Aussehen und Eigenart bleiben wie in Zahlenheim; Dialoge greifen das Wiedersehen auf (**Beispiel:** Herr Ziffer zählt jetzt in Zehnerpotenzen). Fortschritt und Spezialmissionen werden je Welt getrennt geführt (N39). Eigenarten der neuen Lehrkräfte (**Beispiele, offen bis W2-6**): Frau Zirkel zieht um alles einen Kreis, Herr Pfeil schiebt Möbel nur geradeaus, Herr Zins rechnet jede Wartezeit in Zinsen um, Frau Kehrwert verteilt jede Arbeit auf möglichst viele Hände.

## 7. Startpunkt und Grenzen
- Start beim ersten Betreten auf dem x-Platz in der Altstadt (N52).
- Kartengrenzen: Wald hinter dem Burgberg, Flussein- und -auslauf mit Wehr und Schilf, Bahntunnel, gesperrte Ausfallstraßen (N35).

## 8. Entdeckungen
**Acht besondere Orte** (N33; Voraussetzung für das Meisterabzeichen von Termstadt). Gebaut in W2-7 (`src/progress/orteWelten.ts`):

| Ort | Zugang |
|---|---|
| Versunkene Mühle am Fluss | Auffinden |
| Burgruine (statt der Flussinsel, W2-E9) | Auffinden |
| Alter Lokschuppen | Auffinden |
| Gestrandeter Lastkahn im Hafenbecken | Auffinden |
| Geheimgang in der Stadtmauer | Zugangsrätsel |
| Kuppel der Sternwarte | Zugangsrätsel |
| Brückenkeller im Stadttor an der Steinbrücke | Zugangsrätsel |
| Wasserturm am Hafen | Zugangsrätsel |

Dazu acht freiwillige Entdeckungsorte: Brunnen am x-Platz, Nordtor, Mitte der Steinbrücke, Kirchhof, Nordende des Kais, Lichtung im Auwald, Siedlungsspielplatz, Strand am Badesee. Gleichartige Orte werden von Spezialmissionsschauplätzen abgegrenzt (N46 sinngemäß).

## 9. Was aus Zahlenheim übernommen wird
| Baustein | Wiederverwendung | Anpassung nötig |
|---|---|---|
| Kartenaufbau (Spec, `loadWorld`, Kollision, Analyse-Skripte) | vollständig | neue Spec `src/world/maps/termstadt/` (W2-3) |
| Verkehr, Ampeln, Fußgänger, Bahnübergang | vollständig | Fluss und Brücken als Hindernis; Dichte je Viertel |
| Fahrzeuge (FZ-1) | vollständig | Fähre (IM-2) |
| Innenräume, Türen, Raumkatalog | vollständig | neue Räume, umgesetzt (W2-7) |
| Aufträge, Stufen 1–3, XP, Sterne, Ränge | vollständig | Rezepte je Lehrkraft und Welt (W2-6) |
| Spezialmissionen (Schrittmotor, Zugangsrätsel, Navi) | vollständig | zwölf neue Geschichten, umgesetzt (W2-8) |
| Abenteuerbuch, Entdeckerkarte | vollständig | Reiter je Welt, ein Eintrag je Person (W-E8, W2-2) |
| Spielstandscode | Format | Version 5 mit Weltenblöcken (W2-E3) |
| Generatorfamilien 5/6 (41) | vollständig | Vernetzung auf Stufe 3 und Gebäude-Aufträge (W-E3) |
| Figuren-Baukasten, Porträts | vollständig | vier neue Lehrkräfte |
| Belohnungsspiele, Begebenheiten | Mechanik | sechs Begebenheiten umgesetzt (IM-4), eigene Strecken **offen** |
| Tutorial | bleibt in Zahlenheim | – |

## 10. Pakete und Reihenfolge (W-E10)
| Paket | Inhalt | Abnahme |
|---|---|---|
| W2-0 | Fachkatalog `docs/mathe/CURRICULUM_TERMSTADT.md` | Zuordnung und Kandidaten EZ7 |
| W2-1 | Dieses Weltkonzept, Stadtplan-Skizze | vor dem Kartenbau |
| W2-2 | Mehrwelten-Technik: Kartenregister, Fortschritt je Welt, Code v4, Buch-Reiter; ausgelegt für alle vier Welten | alte Codes laden weiter |
| W2-3 | Karte Termstadt ohne Mathematik (Vertikalschnitt: Grundkarte) | Speicherbudget, Durchquerung |
| W2-4 | Eingaben H, I, V | Touch, Zeichenkatalog |
| W2-5 | Generatoren Jahrgangsstufe 7 in Blöcken | Prüfvorlagen |
| W2-6 | Lehrkräfte, Dialoge, Rezepte s1–s3; erst Herr Unbekannt Stufe 1 (Vertikalschnitt) | `offered: false` bis Abnahme |
| W2-7 | Gebäude, Orte, Belebung | Prüfvorlage Gebäude-Aufträge |
| W2-8 | Zwölf Spezialmissionen | Prüfvorlage |
| W2-9 | Doku, iPad-Prüfliste, öffentliche Freischaltung | Abnahme Game Director |

Termstadt ist über die Weltenauswahl spielbar (W2-E1, ersetzt insoweit W-E10). W2-2 bis W2-8 sind umgesetzt; Aufträge und Spezialmissionen sind vorläufig angeboten und nicht abgenommen (W2-E8, W2-E10). Fortschritt je Welt, Spielstandscode Version 5 und Buch-Reiter sind umgesetzt (W2-E3, W2-E4).

## 11. Offene Punkte
- Eigenarten der vier neuen Lehrkräfte (W2-6).
- Abnahme der Texte und Aufträge aus W2-7 und W2-8 (`docs/pruefung/PRUEFVORLAGE_TERMSTADT.md`).
- Belohnungsspiele für Termstadt.
- Speicherbudget nach dem iPad-Test.
