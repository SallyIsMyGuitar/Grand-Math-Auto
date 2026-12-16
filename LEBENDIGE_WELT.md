# Lebendige Spielwelt Zahlenheim (LW-0)

**Stand:** 16.12.2026 · **Status:** LW-1 (Verkehr) und LW-2 (Ampeln) umgesetzt als Draft-PRs, nicht abgenommen; LW-3 und LW-4 geplant. Teildokument zu `GDD.md` 4.3 und `WORLD_ZAHLENHEIM.md` Abschnitte 10, 11 und 14.

Auftrag des Game Directors vom 16.12.2026: „Die Spielwelt soll lebendig sein. Baue das.“ (DECISIONS.md L-E0). Gesonderter Auftrag nach D25; die Roadmap bleibt pausiert. Kein Mathematikinhalt wird geändert.

## 1. Ausgangslage (geprüft an `main` @ `f2b74d7`)
- **Zielkonzept, bereits entschieden:** automatischer Verkehr mit unterschiedlichen Routen, Ampeln an wichtigen Kreuzungen, vereinfachter Vorfahrt, Halten vor Hindernissen und Fußgängern, Dichte je Viertel, Kollisionen nur Abbremsen oder Anhalten (Z15–Z22); selbstständig umherlaufende Fußgänger mit Erscheinungsbildern, Laufwegen, kurzen Dialogen und Dichte je Viertel (Z23–Z29); kleine Animationen für Wasser, Vegetation, Figuren und Fahrzeuge (Z56); Umgebungsgeräusche (N19, Z60 ff.); keine Tagesabläufe, kein Wetter, kein Tag-Nacht-Wechsel (N19, Z58, Z59).
- **Offen laut Konzept:** Zahl der Fahrzeuge, Fahrspuren, Routenmodell, Kollisionsregeln, Ampelphasen (WORLD 10); Zahl, Laufwegmodell, Dichtewerte und Dialogtexte der Fußgänger (WORLD 11); K-H für das gesteuerte Fahrzeug gegenüber Fußgängern; K-K (Audio).
- **Ist-Stand vor LW-1:** kein Modul `traffic`, keine Fußgänger, keine Ampeln, kein Audio. Bewegt waren nur Spielfigur (Laufanimation), Lehrkräfte (Idle) und der Brunnen im Vertikalschnitt.

## 2. Pakete
| ID | Inhalt | Status |
|---|---|---|
| LW-0 | Dieses Dokument, Entscheidungen L-E… | in Arbeit |
| LW-1 | Automatischer Verkehr: Fahrspurgraph, Simulation, Darstellung, Kollision mit Spielfigur und gesteuertem Fahrzeug | **umgesetzt**, Draft-PR, nicht abgenommen |
| LW-2 | Ampeln an wichtigen Kreuzungen (Z16) | **umgesetzt**, Draft-PR, nicht abgenommen |
| LW-3 | Fußgänger ohne Dialoge (Z23–Z25, Z28, Z29), Fahrzeuge halten vor ihnen (Z18) | geplant, Entscheidungen offen |
| LW-4 | Kleinanimationen (Z56) | geplant, Abstimmung mit der statischen Weltdarstellung |
| später | Fußgängerdialoge (Z26, Z27), Umgebungsgeräusche (Z60 ff.) | gesonderte Entscheidung |

**Modellempfehlung:** LW-1 und LW-3 Claude Opus 5.5 (Claude Code, Denkaufwand Hoch: Simulation, Verklemmungsfreiheit); LW-2 und LW-4 Claude Sonnet 5.5 (Denkaufwand Mittel). Unabhängiges Review je Paket: GPT-6.2 Sol / Codex, Denkaufwand Mittel.

## 3. LW-1 Automatischer Verkehr (umgesetzt)
### 3.1 Modell
- **Fahrspurgraph** (`src/traffic/laneGraph.ts`) vollständig aus dem Straßennetz der Kartenquelle abgeleitet, keine zusätzlichen Koordinaten. Beteiligte Klassen: Hauptstraße, Gewerbestraße, Quartierstraße, Altstadtgasse. Fußgängergassen und Feldwege bleiben verkehrsfrei.
- **Rechtsverkehr:** je Richtung eine Spur, ein Viertel der Straßenbreite neben der Mittellinie (Hauptring 24 px, Gewerbe 20 px, Quartier und Altstadt 16 px).
- **Knoten:** Kreuzungen und Einmündungen aus den Schnittpunkten waagerechter und senkrechter Straßen; Sackgassenenden. Abbiegen über Bézierbögen, Wenden nur an Sackgassen in der vorhandenen Wendefläche.
- **Simulation** (`src/traffic/simulation.ts`): kinematisch entlang der Bahnen (keine Fahrphysik), Wunschgeschwindigkeit je Straßenklasse, Abstandsregelung über eine Vorausschau entlang der eigenen Route. Deterministisch über einen Seed.
- **Routen (Z15):** an jedem Knoten zufällige, nach Straßenklasse gewichtete Wahl; geradeaus leicht bevorzugt.
- **Dichte je Viertel (Z19):** Gewicht der Straßenklasse bei Startverteilung und Routenwahl (Hauptring 6, Gewerbe 3, Quartier 2, Altstadt 1). Ergebnis: Ring und Gewerbegebiet belebt, Wohnviertel mäßig, Altstadt ruhig.
- **Vereinfachte Vorfahrt (Z17):** Ein Kreuzungsbereich wird jeweils für eine Zufahrt freigegeben; nah beieinanderliegende Knoten bilden einen gemeinsamen Bereich. Wartende Zufahrten: Hauptstraße vor Nebenstraße, dann Wartezeit, dann Kennung. Einfahrt nur, wenn hinter der Kreuzung Platz ist. Reine Kurven brauchen keine Freigabe.
- **Halten (Z18):** vor anderen Verkehrsfahrzeugen, der Spielfigur, dem gesteuerten und abgestellten Fahrzeugen sowie Lehrkräften. Blockiert die Spielfigur oder ein abgestelltes Fahrzeug die Spur länger als 5 s, wendet das Fahrzeug auf der Strecke.
- **Kollision (Z20):** Verkehrsfahrzeuge sind für das gesteuerte Fahrzeug weiche Sperren wie die Lehrkräfte (H-1): anhalten ohne Rückprall und ohne Schaden. Die Spielfigur zu Fuß wird aus einem Verkehrsfahrzeug herausgeschoben, nie in ein festes Hindernis. Keine Verletzungen, keine Strafen (Z21).
- **Sicherheitsventil:** Nur bei echter gegenseitiger Blockade (Kreis in der Blockadekette, länger als 6 s) ignoriert ein Fahrzeug andere Verkehrsfahrzeuge für 1,5 s. In den Tests tritt der Fall nicht auf.
- **Einsteigen:** Verkehrsfahrzeuge sind nicht einsteigbar (Vorschlag L-E3; Begründung: gewaltfrei, kein Fahrzeugdiebstahl).
- **Pause:** Der Verkehr läuft im Simulationsschritt; Dialoge, Menü, Aufgabenoverlay und Weltenauswahl halten ihn mit an.
- **Darstellung:** vorhandene Kleinwagen-Grafiken (blau, creme) bzw. die Vektorgrafik; keine neuen Assets.

### 3.2 Vorläufige Werte (zur Abnahme, `src/traffic/config.ts`)
| Größe | Wert |
|---|---|
| Fahrzeuge in Zahlenheim | 20 (entschieden, L-E2) |
| Wunschgeschwindigkeit | Hauptring 150, Gewerbe 130, Quartier 110, Altstadt 70 px/s (Spielfigur 120, gesteuertes Auto bis 260) |
| Abbiegen | rechts 55, links 65, geradeaus durch Kreuzungen 110 px/s |
| Wenden nach Blockade | 5 s |

### 3.3 Technische Abgrenzung
- Nur Karten mit semantischer Quelle (WorldSpec v2, d. h. Zahlenheim). Die Diedorf-Testfixture bleibt ohne Verkehr.
- `GameCore` schaltet den Verkehr nur mit der Option `traffic: true` ein; das Spiel setzt sie in `createApp`. Im E2E-Build ist der Verkehr nur mit `?verkehr=an` aktiv, damit bestehende Fahr-, Kollisions- und Erreichbarkeitstests unverändert deterministisch bleiben.
- Kartendaten, Kollisionsgeometrie und Colliderzahlen unverändert.
- Rechenzeit: zehn Minuten Spielzeit mit 14 Fahrzeugen (Messung vor L-E2) etwa 0,5 s im Container (rund 14 µs je Simulationsschritt).

### 3.4 Akzeptanzkriterien
- AK-LW1-1: Alle Spuren, Abbiege- und Wendebögen sind für die Fahrzeugform frei von festen Hindernissen; das Netz ist stark zusammenhängend.
- AK-LW1-2: Zehn Minuten Simulation ohne Überlappung von Verkehrsfahrzeugen, jedes Fahrzeug kommt voran; auch bei 40 Fahrzeugen.
- AK-LW1-3: Fahrzeuge halten vor Spielfigur und Lehrkräften ohne Berührung und wenden nach längerer Blockade.
- AK-LW1-4: Das gesteuerte Fahrzeug durchdringt kein Verkehrsfahrzeug.
- AK-LW1-5: Hauptstraßen sind je Spurlänge deutlich belebter als die Altstadt.
- AK-LW1-6: Bestehende Unit- und E2E-Tests unverändert grün; Verkehr pausiert mit Menü und Dialogen.
- AK-LW1-7 (manuell, offen): Eindruck und Leistung auf dem Schüler-iPad.

## 4. LW-2 Ampeln (umgesetzt)
- **Wichtige Kreuzungen (Z16):** Knoten, an denen zwei Hauptstraßen zusammentreffen, aus dem Fahrspurgraphen abgeleitet (`src/traffic/signals.ts`). In Zahlenheim die vier Einmündungen der Ausfallstraßen in den Ring: Nordtangente, Südtangente, Brückenstraße, Bahnhofstraße.
- **Regelung:** Die Ampel regelt die Zufahrten der beiden Hauptstraßen in den Kreuzungsbereich; Einfahrt nur bei Grün. Nebenzufahrten im selben Kreuzungsbereich (Altstadtgassen, Handwerkerweg) bleiben ohne Ampel und fahren nach der Vorfahrtsregel aus LW-1, wenn der Bereich frei ist. Wer länger als 8 s an einer Haltelinie wartet, rückt in der Reihenfolge vor.
- **Phasen (vorläufig, L-E8):** Hauptrichtung (Ring) 10 s Grün, 2 s Gelb, 1 s alle Rot, Nebenrichtung 6 s Grün, 2 s Gelb, 1 s alle Rot; Umlauf 22 s, je Ampel um 7 s versetzt. Nie beide Richtungen zugleich frei.
- **Darstellung:** je geregelter Zufahrt ein Signalgeber am rechten Fahrbahnrand kurz vor der Haltelinie, drei Lampen entlang der Fahrtrichtung (Rot vorn), harter Wechsel ohne Überblendung (Stilregel), Farben aus Palette v2 (A1, A2, A3). Programmgesteuert, keine Asset-Datei, keine Kollision (GR-12). Vorläufige Grafik.
- **Nicht umgesetzt:** Fußgängerampeln, Haltelinien auf der Fahrbahn, Bedarfsampeln. Die Ampeln gelten nur für den automatischen Verkehr; die Spielfigur und ihr Fahrzeug sind nicht gebunden (keine Strafen, Z21).
- **Akzeptanzkriterien:** AK-LW2-1 vier Ampelkreuzungen mit zwölf Signalgebern am rechten Rand; AK-LW2-2 nie beide Richtungen frei, Gelb und Alles-Rot im Umlauf; AK-LW2-3 in zehn Minuten mit 20 Fahrzeugen keine Einfahrt bei Rot; AK-LW2-4 LW-1-Kriterien weiter erfüllt; AK-LW2-5 (manuell, offen) Erkennbarkeit auf dem iPad.

## 5. Offene Entscheidungen (einzeln beim Game Director)
| ID | Frage | Empfehlung |
|---|---|---|
| L-E1 | Reihenfolge der Pakete | **entschieden:** Verkehr, dann Fußgänger (16.12.2026, „mach 20 Autos und Fußgänger“) |
| L-E2 | Zahl der Verkehrsfahrzeuge und Geschwindigkeiten | **entschieden:** 20 Fahrzeuge (16.12.2026); Geschwindigkeiten weiter vorläufig |
| L-E3 | Dürfen Verkehrsfahrzeuge bestiegen werden? | Nein (gewaltfrei, kein Fahrzeugdiebstahl) |
| L-E4 | Gesteuertes Fahrzeug gegenüber Fußgängern (K-H) | wie H-1: anhalten vor dem Fußgänger, Fußgänger weicht nicht aus |
| L-E5 | Optik der Verkehrsfahrzeuge und Fußgänger | Verkehr: gedämpfte Farbvarianten der Kleinwagen; Fußgänger: Baukasten aus der Spielfigur mit Rampentausch, skriptgestützt |
| L-E6 | Fußgängerdialoge | später, Textentwürfe zur Freigabe |
| L-E7 | Umgebungsgeräusche | später, eigene Entscheidung zu Quellen und Lizenz |
| L-E8 | Ampelstandorte und Phasen | vier Einmündungen der Ausfallstraßen, Phasen wie Abschnitt 4 |
