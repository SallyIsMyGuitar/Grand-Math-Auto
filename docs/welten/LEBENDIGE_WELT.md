# Lebendige Spielwelt Zahlenheim (LW-0)

**Stand:** 20.12.2026 · **Status:** LW-1 bis LW-3, LW-5 bis LW-7, W-1, F-1 und BE-1 bis BE-4 umgesetzt und gemergt; LW-4 ist in BE-3 aufgegangen (BE-A4). iPad-Test für LW-1 bis LW-3 und LW-5 bis LW-7 bestanden (QS-F1); für W-1, F-1 und BE-1 bis BE-4 steht er aus (`TASKS.md`). Teildokument zu `GDD.md` 4.3 und `docs/welten/WORLD_ZAHLENHEIM.md` Abschnitte 10, 11 und 14.

Auftrag des Game Directors vom 16.12.2026: „Die Spielwelt soll lebendig sein. Baue das.“ (DECISIONS.md L-E0). Kein Mathematikinhalt wird geändert.

## 1. Ausgangslage (geprüft an `main` @ `f2b74d7`)
- **Zielkonzept, bereits entschieden:** automatischer Verkehr mit unterschiedlichen Routen, Ampeln an wichtigen Kreuzungen, vereinfachter Vorfahrt, Halten vor Hindernissen und Fußgängern, Dichte je Viertel, Kollisionen nur Abbremsen oder Anhalten (Z15–Z22); selbstständig umherlaufende Fußgänger mit Erscheinungsbildern, Laufwegen, kurzen Dialogen und Dichte je Viertel (Z23–Z29); kleine Animationen für Wasser, Vegetation, Figuren und Fahrzeuge (Z56); Umgebungsgeräusche (N19, Z60 ff.); keine Tagesabläufe, kein Wetter, kein Tag-Nacht-Wechsel (N19, Z58, Z59).
- **Offen laut Konzept:** Zahl der Fahrzeuge, Fahrspuren, Routenmodell, Kollisionsregeln, Ampelphasen (WORLD 10); Zahl, Laufwegmodell, Dichtewerte und Dialogtexte der Fußgänger (WORLD 11); K-H für das gesteuerte Fahrzeug gegenüber Fußgängern; K-K (Audio).
- **Ist-Stand vor LW-1:** kein Modul `traffic`, keine Fußgänger, keine Ampeln, kein Audio. Bewegt waren nur Spielfigur (Laufanimation), Lehrkräfte (Idle) und der Brunnen im Vertikalschnitt.

## 2. Pakete
| ID | Inhalt | Status |
|---|---|---|
| LW-0 | Dieses Dokument, Entscheidungen L-E… | fertig |
| LW-1 | Automatischer Verkehr: Fahrspurgraph, Simulation, Darstellung, Kollision mit Spielfigur und gesteuertem Fahrzeug | **gemergt** (#55), iPad-Test bestanden (QS-F1); Geschwindigkeiten vorläufig (L-E2) |
| LW-2 | Ampeln an wichtigen Kreuzungen (Z16) | **gemergt** (#56), iPad-Test bestanden (QS-F1); Standorte und Phasen entschieden (L-E8) |
| LW-3 | Fußgänger (Z23–Z25, Z28, Z29), Fahrzeuge halten vor ihnen (Z18) | **gemergt** (#57), iPad-Test bestanden (QS-F1); L-E4/L-E5 entschieden (L-E15), Zahl seit W-E1 35 |
| LW-4 | Kleinanimationen (Z56) | in BE-3 aufgegangen (BE-A4), Abschnitt 12.2 |
| LW-5 | Fußballspiel auf dem Fußballplatz, Trainingsfeld entfernt, keine Fußgänger auf Sportfeldern (L-E11) | **gemergt** (#64), abgenommen (L-E13), iPad-Test bestanden (QS-F1) |
| LW-6 | Alle NPCs ansprechbar (Fußgänger, Fußballer), 40 freigegebene Sätze (L-E13) | **gemergt** (#66), iPad-Test bestanden (QS-F1) |
| LW-7 | Markt am Marktplatz: Verkäufer an den sechs Ständen mit Aufträgen, zusätzliche Besucher (L-E11) | **gemergt** (#67), freigeschaltet (L-F1), iPad-Test bestanden (QS-F1) |
| W-1, F-1 | Weltdichte (W-E1), neue Fahrzeuge (F-E1) | **gemergt**, Abschnitte 10 und 11; iPad-Test offen |
| BE-1 bis BE-4 | Ortsrand, Zug, Reaktionen der Welt, Begebenheiten (BE-A1) | **gemergt** (#102, #103, #105, #109), Abschnitt 12; iPad-Test offen |
| teilweise | Geräusche der Spielfigur, Fahrzeuge und Vogelrufe (TO-1); Ortsgeräusche offen (Z60) | L-E7, TO-A1 |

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
- **Sicherheitsventil:** Nur bei echter gegenseitiger Blockade (Kreis in der Blockadekette, länger als 6 s) ignoriert ein Fahrzeug andere Verkehrsfahrzeuge für 1,5 s. In den Tests für Zahlenheim tritt der Fall nicht auf; in Termstadt gelegentlich an der Tunnelstraße und an der Ostbrücke, dabei fahren zwei Fahrzeuge kurz ineinander.
- **Einsteigen:** Verkehrsfahrzeuge sind nicht einsteigbar (entschieden, L-E3; Begründung: gewaltfrei, kein Fahrzeugdiebstahl).
- **Pause:** Der Verkehr läuft im Simulationsschritt; Dialoge, Menü, Aufgabenoverlay und Weltenauswahl halten ihn mit an.
- **Darstellung:** glatter Stil zur Laufzeit gezeichnet (FZ-1, FZ-2); im Pixel-Stil zeigen die Arten aus FZ-2 das ähnlichste Atlasbild.

### 3.2 Vorläufige Werte (zur Abnahme, `src/traffic/config.ts`)
| Größe | Wert |
|---|---|
| Fahrzeuge in Zahlenheim | 20 (entschieden, L-E2) |
| Fahrzeuge in Termstadt, Achsenburg, Wurzelburg | 32, 40, 48 (FZ-E3, `VERKEHR_ANZAHL`) |
| Arten je Welt | `VERKEHRSMISCHUNG`: fest nach Fahrzeugnummer, je Welt mehr Arten (FZ-2) |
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
- AK-LW1-7 (manuell): Eindruck und Leistung auf dem Schüler-iPad; erfüllt (QS-F1).

## 4. LW-2 Ampeln (umgesetzt)
- **Wichtige Kreuzungen (Z16):** Knoten, an denen zwei Hauptstraßen zusammentreffen, aus dem Fahrspurgraphen abgeleitet (`src/traffic/signals.ts`). In Zahlenheim die vier Einmündungen der Ausfallstraßen in den Ring: Nordtangente, Südtangente, Brückenstraße, Bahnhofstraße.
- **Regelung:** Die Ampel regelt die Zufahrten der beiden Hauptstraßen in den Kreuzungsbereich; Einfahrt nur bei Grün. Nebenzufahrten im selben Kreuzungsbereich (Altstadtgassen, Handwerkerweg) bleiben ohne Ampel und fahren nach der Vorfahrtsregel aus LW-1, wenn der Bereich frei ist. Wer länger als 8 s an einer Haltelinie wartet, rückt in der Reihenfolge vor.
- **Phasen (entschieden, L-E8):** Hauptrichtung (Ring) 10 s Grün, 2 s Gelb, 1 s alle Rot, Nebenrichtung 6 s Grün, 2 s Gelb, 1 s alle Rot; Umlauf 22 s, je Ampel um 7 s versetzt. Nie beide Richtungen zugleich frei.
- **Darstellung:** je geregelter Zufahrt ein Signalgeber am rechten Fahrbahnrand kurz vor der Haltelinie, drei Lampen entlang der Fahrtrichtung (Rot vorn), harter Wechsel ohne Überblendung (Stilregel), Farben aus Palette v2 (A1, A2, A3). Programmgesteuert, keine Asset-Datei, keine Kollision (GR-12). Vorläufige Grafik.
- **Nicht umgesetzt:** Fußgängerampeln, Haltelinien auf der Fahrbahn, Bedarfsampeln. Die Ampeln gelten nur für den automatischen Verkehr; die Spielfigur und ihr Fahrzeug sind nicht gebunden (keine Strafen, Z21).
- **Akzeptanzkriterien:** AK-LW2-1 vier Ampelkreuzungen mit zwölf Signalgebern am rechten Rand; AK-LW2-2 nie beide Richtungen frei, Gelb und Alles-Rot im Umlauf; AK-LW2-3 in zehn Minuten mit 20 Fahrzeugen keine Einfahrt bei Rot; AK-LW2-4 LW-1-Kriterien weiter erfüllt; AK-LW2-5 (manuell) Erkennbarkeit auf dem iPad, erfüllt (QS-F1).

## 5. LW-3 Fußgänger (umgesetzt)
### 5.1 Modell
- **Gehwegnetz** (`src/traffic/walkGraph.ts`): aus dem Fahrspurgraphen abgeleitet. Rechts jeder Spur einer Straße mit Gehweg verläuft ein Laufweg 5 px außerhalb der Gehwegmitte (Laternen bleiben frei), verbunden über Ecken, Einmündungen und **Überwege** quer über die Fahrbahn, jeweils 13 px vor dem Kreuzungsrand. Gehwegenden, die in eine Fahrbahn ragen (Gassen ohne Gehweg), werden zurückgenommen. Keine neuen Kartenkoordinaten.
- **Zwei Verhaltensweisen** (`src/traffic/pedestrians.ts`): 24 Fußgänger gehen zufällige Wege über das Gehwegnetz (Überwege seltener als Gehwege), 10 bummeln auf autofreien Plätzen (Ziel wählen, hingehen, 1–4 s stehen). Gehtempo 32–48 px/s (Spielfigur 120). Dichte je Viertel (Z29) über Gewichte: Altstadt 4, Schul- und Wohnviertel 2, Freizeit 2, Gewerbe 1, grüner Ortsrand 0,5.
- **Überwege (Z18):** Ein Fußgänger betritt den Überweg nur, wenn im Umkreis von 110 px kein Fahrzeug ist; sonst wartet er an der Bordsteinkante oder geht gelegentlich anders weiter. Verkehrsfahrzeuge halten für Fußgänger, die auf dem Überweg gehen. Wartende an der Bordsteinkante halten keinen Verkehr auf (sonst gegenseitiges Warten). Steht doch ein Fahrzeug im Weg, bleibt der Fußgänger stehen und kehrt nach 2 s um; er geht nie durch ein Fahrzeug.
- **Haltelinie:** Verkehrsfahrzeuge halten an Kreuzungen 24 px vor dem Kreuzungsrand, damit der Überweg frei bleibt (gilt auch für die Ampeln aus LW-2).
- **Spielfigur:** Fußgänger bleiben vor der Spielfigur zu Fuß stehen und kehren nach 2 s um; die Spielfigur wird aus Fußgängern herausgeschoben wie aus Verkehrsfahrzeugen. Das gesteuerte Fahrzeug hält vor Fußgängern wie vor Lehrkräften (weiche Sperre H-1, entschieden L-E4); keine Verletzungen, keine Strafen.
- **Darstellung (entschieden, L-E5):** die Spielfigur in anderen Farben. Aus den vorhandenen Spielerbildern entstehen beim Start 16 Varianten durch Tausch der Farbrampen für Jacke, Haare, Haut und Hose gegen andere Rampen der Palette v2 (`src/scenes/pixelArt/passanten.ts`). Nie die rote Jacke, keine Akzentfarben; keine neuen Grafikdateien. Tiefe wie Lehrkräfte (unter Fahrzeugen und Spielfigur). Ohne Pixel-Art ein schlichter Kreis.
- **Nicht umgesetzt:** Tagesabläufe, Fußgängerampeln, eigene Fußgängergrafiken, Geräusche. Dialoge (Z26, Z27) kamen mit LW-6 (Abschnitt 7).

### 5.2 Nebenbefund, mit LW-3 behoben (betrifft LW-1)
- **Parkplätze am Fahrbahnrand in der Altstadt:** In fünf Altstadtgassen (Nordgasse, Südgasse, Westgasse 1, Westgassen-Versatz, Westgasse 2) überdeckten Parkplätze am Fahrbahnrand je eine Fahrtrichtung; Verkehrsfahrzeuge blieben dort dauerhaft stehen. Spuren und Bögen, deren Fahrzeugform einen Parkplatz schneidet, sind jetzt gesperrt; das übrige Netz bleibt stark zusammenhängend (größte Zusammenhangskomponente).
- **Rückstau in Kreuzungen:** Die Freigabe einer Kreuzung endet, sobald das Heck den Kreuzungsbereich verlassen hat; eingefahren wird nur, wenn hinter der Kreuzung Platz bis zur nächsten Haltelinie ist (Platzbilanz einschließlich Fahrzeugen mit Freigabe im selben Schritt) und ein Sackgassenstich nicht schon voll ist. Gegenseitige Blockaden über Kreuzungsfreigaben werden erkannt und zuerst durch Wenden eines wartenden Fahrzeugs aufgelöst; nur wenn keines wenden kann, greift das Sicherheitsventil (kurzes Durchfahren).

### 5.3 Messwerte (Container, vorläufig)
- Mit 20 Autos und 34 Fußgängern: Durchschnittstempo der Autos rund 85 px/s (wie ohne Fußgänger), Fußgänger rund 33 px/s, in 9 Läufen zu je 15 min kein Fußgänger in einem Auto und mit 20 Autos kein Sicherheitsventil (40 Autos: wenige Einsätze je 5 min).
- Rechenzeit des Spielkerns mit Verkehr und Fußgängern rund 180 µs je Simulationsschritt (ohne rund 3 µs); auf dem iPad zu prüfen.

### 5.4 Akzeptanzkriterien
- AK-LW3-1: Gehwegnetz zusammenhängend, frei von festen Hindernissen, Knoten nicht auf der Fahrbahn.
- AK-LW3-2: 24 Gehweg- und 10 Platzfußgänger, deterministisch; Altstadt je Weglänge belebter als das Gewerbegebiet.
- AK-LW3-3: Zehn Minuten mit 20 Autos: kein Fußgänger in einem Auto oder Hindernis, kein Sicherheitsventil, Verkehr im Mittel über 70 px/s.
- AK-LW3-4: Fußgänger berühren die Spielfigur nicht und kehren um; das gesteuerte Fahrzeug fährt nicht in Fußgänger.
- AK-LW3-5: Erscheinungsbilder nur aus Palette v2, nie rote Jacke, keine Akzente.
- AK-LW3-6 (manuell): Eindruck, Erkennbarkeit der Spielfigur in der Menge und Leistung auf dem Schüler-iPad; erfüllt (QS-F1).

## 6. LW-5 Fußball (umgesetzt)
- **Auftrag (L-E11):** „Am Fußballfeld keine Fußgänger. Dort wird Fußball gespielt. Und das zweite lange sehr schmale Fußballfeld muß aus der Karte entfernt werden.“
- **Karte:** Das Trainingsfeld (`bolzplatz`, 800 × 128 px) ist samt Zaun, Toren, Bank, Markierung und Poller-Tor entfernt; an seiner Stelle liegt Wiese. Harte Fahrzeugcollider 460 → 452, Fußgängerkanal 441 → 434, Fußgängertore 19 → 18. Die Messreihe der Lehrkraft-Sperren (ZH-R15) ändert sich dadurch bei Frau Zufall: 230 statt 223 Anfahrten, 210 statt 203 Kontakte, 15 statt 16 früher blockierte Szenarien; alle Kontakte bleiben lösbar.
- **Keine Fußgänger auf Sportfeldern:** Platzfußgänger bummeln nur auf autofreien Plätzen ohne Sportbelag.
- **Spiel** (`src/traffic/football.ts`): zwei Mannschaften zu je fünf (Torwart und vier Feldspieler), Mannschaft West in Wasserblau (W1–W3), Mannschaft Ost in Hell (N6–N8), Torhüter Dunkelgrau; Figuren wie die Fußgänger aus der umgefärbten Spielfigur. Der ballnächste Feldspieler läuft zum Ball, die übrigen halten ihre Position und rücken mit; am Ball Pass nach vorn oder Torschuss; Torwart auf der Torlinie; Tor nur zwischen den Pfosten, danach 2,5 s Pause und Anstoß. Der Ball prallt an der Bande ab. Spieler weichen einander aus.
- **Spielfigur:** kann den Ball anstoßen; ein Tor der Spielfigur bringt beim ersten Mal 30 XP und die Auszeichnung „Volltreffer“ (FB-E1, `docs/spiel/SPIELSYSTEM.md` 6), wird aus den Spielern herausgeschoben; die Spieler laufen nicht in sie hinein. Kein Spielstand im HUD.
- **Messwerte:** in 10 min je Seed 2–15 Tore, Ball nie länger als die Torpause still, keine Überlappung.
- **Akzeptanzkriterien:** AK-LW5-1 Trainingsfeld entfernt, Karte und Kollision sonst unverändert; AK-LW5-2 keine Fußgänger auf dem Fußballplatz; AK-LW5-3 zehn Minuten Spiel ohne Stillstand, ohne Überlappung, im Feld, mit Toren, deterministisch; AK-LW5-4 Tore nur zwischen den Pfosten; AK-LW5-5 Spielfigur stößt den Ball an, wird nicht überlaufen; AK-LW5-6 (manuell) Eindruck auf dem iPad, erfüllt (QS-F1).

## 7. LW-6 Ansprechbare Fußgänger und Fußballer (umgesetzt)
- **Auftrag (L-E11):** „Außerdem will ich, dass alle NPC ansprechbar sind.“ Lehrkräfte waren es schon; neu waren damals alle 34 Fußgänger (seit W-E1 35) und die zehn Fußballer. Aufgaben-NPCs in Gebäuden (`docs/welten/GEBAEUDE_INNENRAEUME.md`) und Marktverkäufer (Abschnitt 8) sind ebenfalls ansprechbar.
- **Texte (L-E13):** 40 von Stefan freigegebene Sätze in `src/characters/passantenSaetze.ts`: A Alltag (12), B Mathe mit Augenzwinkern (6), C Ortshinweise (14), D Lehrkräfte (3), E Fußballer (5). Jede Person sagt immer denselben Satz; die Wahl hängt nur von ihrer ID ab. Von zwölf Personen geben vier einen Ortshinweis, eine einen Lehrkrafthinweis, sieben einen Satz aus A oder B. Fußballer sagen nur Sätze aus E.
- **Bedienung:** wie bei den Lehrkräften: zu Fuß in Reichweite (48 px, freier Blick) zeigt die untere Aktionstaste „Sprechen“; L oder Tippen öffnet den Charakterdialog ohne Porträt und ohne Auftrag. Titel „Jemand aus Zahlenheim“ bzw. „Team Blau“, „Team Hell“, „Torwart, Team …“ (neutral, keine Namen). Bei gleichem Abstand gehen Fahrzeug, Lehrkraft und Terminal vor.
- **Verhalten:** Die angesprochene Person bleibt nach dem Gespräch 2,5 s stehen und schaut zur Spielfigur, dann geht sie weiter. Ein angesprochener Fußballer jagt in dieser Zeit nicht den Ball; das Spiel läuft weiter.
- **Technik:** neue Anbieterart `passant`; die Einträge entstehen bei jeder Abfrage aus den Simulationen und stehen nie in den Kartendaten, in der Minimap oder in Missionsrezepten.
- **Akzeptanzkriterien:** AK-LW6-1 jede Person ansprechbar, Dialog mit ihrem festen Satz, kein Angebot; AK-LW6-2 Person bleibt stehen und schaut zur Spielfigur, geht danach weiter; AK-LW6-3 im Fahrzeug niemand ansprechbar; AK-LW6-4 genau die 40 freigegebenen Sätze; AK-LW6-5 (manuell) Eindruck auf dem iPad, erfüllt (QS-F1).

## 8. LW-7 Wochenmarkt (umgesetzt, freigeschaltet)
- **Auftrag (L-E11):** „Am Marktplatz/Stadtplatz soll ein kleiner Markt sein, d.h. dort sind viel mehr NPCs. Die Verkäufer des Markts haben auch aufgaben!“ Verkäufer als Auftraggeber sind eine bewusste Abweichung von N20 (L-E11).
- **Verkäuferinnen und Verkäufer** (`src/markt/verkaeufer.ts`): sechs fiktive Personen an den sechs vorhandenen Marktständen: Obsthändlerin Frau Birne, Käsehändler Herr Laib, Blumenhändlerin Frau Tulpe, Imker Herr Wabe, Gewürzhändlerin Frau Prise, Stoffhändler Herr Elle. Platz bevorzugt mittig vor dem Stand zur Platzmitte, sonst seitlich; mindestens 48 px Abstand zu Lehrkräften und untereinander (Käsestand: seitlich, wegen Herrn Winkel). Anbieterart `npc` (Schnittstelle aus „Gebäude betretbar“), Darstellung als stehende Passantenfigur mit Blick zur Platzmitte; feste Hindernisse für Spielfigur und Besucher. Nicht auf der Minimap.
- **Aufträge** (`src/missions/marktRecipes.ts`): je Verkäufer ein Rezept der Stufe 1 aus vorhandenen Generatorfamilien auf Niveau 1, Größen 3/5/10, ohne Stern. Obst: Rechnen mit Größen, Dreisatz (M05-GRO-03, M06-PROP-02); Käse: Kürzen/Erweitern, Addieren/Subtrahieren von Brüchen (M06-FRAC-01/02); Blumen: Multiplizieren/Dividieren, Punkt vor Strich (M05-INT-02/03); Honig: Einheiten umrechnen, Dreisatz (M05-GRO-02/05); Gewürze: Dreisatz, Prozent (M06-PROP-02/03, bis 20.12.2026 PROP-01/03; NS-E2); Stoffe: Umfang und Flächeninhalt (M05-GEO-01/02). Seit NS-1 (21.12.2026) passen Texte und Größen zum jeweiligen Stand (`docs/welten/GEBAEUDE_INNENRAEUME.md` NS-1). **Freigeschaltet (L-F1, 16.12.2026):** Der Dialog zeigt Begrüßung und Auftrag mit Größenwahl. Prüfvorlage: `pruefvorlage-markt-alle.pdf` im Projektordner `lw/pruefvorlage-markt/`.
- **Marktbesucher:** damals 20 zusätzliche Platzfußgänger nur auf dem Marktplatz (`MARKET_VISITORS`), zusammen 54 Fußgänger; seit W-E1 6 Marktbesucher (Abschnitt 10). Sie meiden die Verkäufer.
- **Akzeptanzkriterien:** AK-LW7-1 sechs Verkäufer, frei, mit Abstand zu Lehrkräften und Spielerstart; AK-LW7-2 ansprechbar mit Begrüßung und Auftrag; AK-LW7-3 Spielfigur und Besucher laufen nicht durch Verkäufer; AK-LW7-4 20 Besucher bleiben auf dem Markt; AK-LW7-5 fachliche Freigabe der sechs Aufträge, Texte und Namen (erfüllt, L-F1); AK-LW7-6 (manuell) Eindruck auf dem iPad, erfüllt (QS-F1).

## 9. Entscheidungen L-E1 bis L-E9 (alle entschieden)
| ID | Frage | Entscheidung |
|---|---|---|
| L-E1 | Reihenfolge der Pakete | **entschieden:** Verkehr, dann Fußgänger (16.12.2026, „mach 20 Autos und Fußgänger“) |
| L-E2 | Zahl der Verkehrsfahrzeuge und Geschwindigkeiten | **entschieden:** 20 Fahrzeuge (16.12.2026); Geschwindigkeiten weiter vorläufig |
| L-E3 | Dürfen Verkehrsfahrzeuge bestiegen werden? | **entschieden (16.12.2026):** Nein, nur die eigenen Spielfahrzeuge (gewaltfrei, kein Fahrzeugdiebstahl) |
| L-E4 | Gesteuertes Fahrzeug gegenüber Fußgängern (K-H) | **entschieden (16.12.2026):** Das Auto hält vor Fußgängern weich an; Fußgänger weichen nicht aus |
| L-E5 | Optik der Verkehrsfahrzeuge und Fußgänger | **entschieden (16.12.2026):** bleibt wie umgesetzt (Farbvarianten der Kleinwagen, umgefärbte Spielfigur) |
| L-E6 | Fußgängerdialoge | **entschieden:** 40 Sätze freigegeben (L-E13, 16.12.2026), umgesetzt in LW-6 |
| L-E7 | Umgebungsgeräusche | **entschieden (16.12.2026):** zurückgestellt; mit TO-A1 aufgehoben (24.12.2026) |
| L-E8 | Ampelstandorte und Phasen | **entschieden (16.12.2026):** bleibt wie umgesetzt (vier Einmündungen der Ausfallstraßen, Phasen wie Abschnitt 4) |
| L-E9 | Zahl der Fußgänger | **entschieden (16.12.2026):** 54 (24 Gehwege, 10 Plätze, 20 Markt); **abgelöst durch W-E1:** 35 (23/6/6), siehe Abschnitt 10 |

## 10. W-1 Weltdichte „deutlich ruhiger“ (W-E1, 16.12.2026)
- **Anlass:** Messung an `main`: Auf einem Bildschirm (480 × 360 Weltpixel) am Markt standen 23 bewegte Personen und 6 Verkäufer, gut 60 % aller Bildschirme waren leer. Vorbild des Game Directors: Dichte klassischer Pokémon-Städte.
- **Zahl:** 35 Personen statt 54: 23 Gehwegfußgänger, 6 Platzfußgänger, 6 Marktbesucher (`PEDESTRIAN_COUNT`, `MARKET_VISITORS`). Verkehr (20 Autos) und Fußball unverändert.
- **Verteilung Gehweg:** feste Anteile je Viertel (`PEDESTRIAN_AREA_SHARE`: Altstadt 7, Schule/Wohnen 6, Freizeit 4, Gewerbe 3, Ortsrand 3); innerhalb des Viertels nach Weglänge.
- **Ortsbindung:** Jeder Gehwegfußgänger bummelt um seinen Startpunkt. Ist er an einer Ecke weiter als 560 px (`HOME_RADIUS`) entfernt, nimmt er den Weg Richtung Startpunkt, bis er wieder näher als 280 px ist. So bleibt die Verteilung auch nach langer Spielzeit stabil.
- **Plätze:** je ein Platzfußgänger reihum auf den übrigen autofreien Plätzen (größte zuerst), der Markt erhält nur seine 6 Marktbesucher.
- **Messwerte (Container):** nach 0, 1, 5 und 15 min höchstens 6 Fußgänger auf einem Bildschirm (Markt), alle fünf Viertel belebt; Altstadt rund 12–18, Schule/Wohnen 8–10, Freizeit 6, Gewerbe 1–5, Ortsrand 0–4 Personen.
- **Akzeptanzkriterien:** AK-W1-1 35 Personen nach Anteilen (Unit-Test); AK-W1-2 über 5 min (Stichprobe alle 30 s) höchstens 9 Personen je Bildschirm, Altstadt, Wohnen, Freizeit und Gewerbe belebt, im Mittel mindestens 50 % der Gehwegfußgänger innerhalb 560 px ihres Startpunkts (gemessen 58 %, Unit-Test); AK-W1-3 (manuell, offen) Eindruck auf dem iPad.

## 11. F-1 Neue Fahrzeuge (F-E1, 16.12.2026, vorläufig)
- **Verkehr:** Von den 20 Verkehrsfahrzeugen (L-E2) sind 2 Busse (72 × 24 px, höchstens 110 px/s), 3 Lieferwagen (48 × 22, 130 px/s) und 1 Traktor (34 × 20, 70 px/s), der Rest Kleinwagen. Die Simulation rechnet Abstände, Haltelinie und Platz hinter Kreuzungen und in Sackgassen mit der Länge des jeweiligen Fahrzeugs. Messung (3 Seeds × 10 min): Mittel 82–84 px/s (nur Kleinwagen 83–87), Sicherheitsventil 0–2 Einsätze (gleich), längster Stillstand 21–34 s (17–33 s).
- **Fahrbar:** Fahrrad auf dem Schulparkplatz (`fahrrad-schule`, höchstens 190 px/s, sehr wendig) und Traktor auf dem Hofweg vor dem Bauernhof (`traktor-bauernhof`, höchstens 110 px/s, träge). Einsteigen und Aussteigen wie beim Auto; Fahrwerte vorläufig (`src/entities/vehicle.ts`).
- **Grafik:** Serienpipeline wie V-01 (`scripts/assets/serie/fahrzeuge2.mjs`), je Art 32 Richtungen, Palette v2, Kontur und Schatten wie R-05; Fahrrad mit Figur während der Fahrt, abgestellt ohne. Nicht gestalterisch freigegeben. Sprite-Atlas wächst von 512 × 1024 auf 512 × 2048 (rund 4 MB Texturspeicher).
- **Akzeptanzkriterien:** AK-F1-1 Mischung 2/3/1/14, Maße aus der Art (Unit-Test); AK-F1-2 Höchstgeschwindigkeit je Art eingehalten, keine Durchdringung (Unit-Test, 2 min); AK-F1-3 Fahrrad und Traktor frei abgestellt, fahrbar mit eigenen Fahrwerten, kontaktfreie Ausfahrt (Unit-Tests); AK-F1-4 alle Bilder im Atlas (Unit-Test); AK-F1-5 (manuell, offen) Eindruck und Leistung auf dem iPad.

## 12. BE-1 Leben am Ortsrand (Game Director 19.12.2026)
Auftrag: „Lass die Spielwelt in der Größe. Dann muss sie aber etwas belebter sein. z. B. Traktor, der auf dem Feld fährt … Die Schüler müssen bei der Erkundung was erleben können!“ (DECISIONS BE-A1). Pakete BE-1 bis BE-4, Go am 19.12.2026.
- **Traktor auf dem Acker Ost** (`src/leben/traktor.ts`): pflügt Acker Ost 1 und Ost 2 als eine Fläche in Nord-Süd-Bahnen (Abstand 24 px, 38 px/s), wendet im Halbkreis in die nächste Bahn und hinterlässt dunkle Furchen. Ist der Acker fertig, steht er 6 s, die Furchen verblassen über 40 s und er pflügt von der anderen Seite zurück. Er hält vor der Spielfigur, den Fahrzeugen der Spielfigur und Tieren; für das gesteuerte Fahrzeug ist er eine weiche Sperre, die Spielfigur wird aus ihm herausgeschoben. Kein Zufall.
- **Tiere** (`src/leben/tiere.ts`): 4 Kühe auf dem Aussichtshügel, 6 Schafe auf der Streuobstwiese südlich der Parkstraße (Mitte), 5 Enten auf dem Weiher, 1 Hund auf dem Spielplatz. Jedes Tier bleibt in seinem Gebiet, ruht bzw. grast und geht dann zu einem erreichbaren Punkt. Schafe und Enten weichen der Spielfigur aus, der Hund läuft ihr entgegen und bleibt vor ihr stehen. Tiere zählen nicht als Personen (W-E1 bleibt). Kühe, Schafe und Hund sind ansprechbar (Name und kurzer Satz, ohne Auftrag; Texte in `src/leben/index.ts`).
- **Darstellung** (`src/scenes/leben/`): Traktor mit dem vorhandenen Traktorsprite, Furchen als Fläche über dem Boden, Tiere als programmgesteuerte Canvas-Bilder (vierfache Auflösung, Seitenansicht, gespiegelt), in beiden Stilen gleich. Keine neuen Asset-Dateien.
- **Abgrenzung:** im Spiel immer an, im E2E-Build wie der Verkehr nur mit `?verkehr=an`. Feste Kollision, Collider-Budget und Kartenquelle unverändert. Acker Süd bleibt frei (Geschicklichkeitsparcours im Thread Belohnungsspiele).
- **Akzeptanzkriterien:** AK-BE1-1 Traktor bleibt im Acker, bewegt sich stetig, pflügt wiederholt (Unit-Test); AK-BE1-2 Traktor hält vor Hindernis und Spielfigur (Unit-Test); AK-BE1-3 20 min: Tiere in ihrem Gebiet, Landtiere und Traktor nie in festen Hindernissen, Gebiete auf keiner Straße (Unit-Test); AK-BE1-4 deterministisch (Unit-Test); AK-BE1-5 Kuh ansprechbar im Browser, Traktor fährt, ohne `?verkehr=an` nichts davon (E2E `zahlenheim-leben.spec.ts`).

### 12.1 BE-2 Zug an der Ostseite
- **Regionalzug** (`src/leben/zug.ts`): Lok und drei Wagen (rund 280 px), 210 px/s, alle 90 s, erste Fahrt nach 15 s, abwechselnd nach Süden und nach Norden. Er fährt auf dem stadtseitigen (westlichen) Gleis, weil das östliche bei der festen Sichthöhe oft außerhalb des Bildes liegt. Im Norden und Süden verschwindet er im Wald (Darstellung auf die Gleisfläche beschnitten). Keine Kollision (Bahndamm ist fest).
- **Bahnübergang** am Ende der Bahnhofstraße (Sperre `sperre-ost`): je ein Andreaskreuz mit zwei Lampen nördlich und südlich der Fahrbahn; die Lampen blinken abwechselnd rot, sobald der Zug näher als 700 px ist, bis er den Übergang verlassen hat. Die Straße war schon vorher gesperrt, Autos wenden wie bisher an der Wendefläche.
- **Darstellung** `src/scenes/leben/zugView.ts`: Draufsicht als Canvas-Bilder, grün-cremefarben, ohne Marken.
- **Akzeptanzkriterien:** AK-BE2-1 Takt, Richtungswechsel, Warnlicht nur bei Annäherung und Durchfahrt (Unit-Test); AK-BE2-2 Zug fährt im Browser (E2E).

### 12.2 BE-3 Reaktionen der Welt (übernimmt LW-4)
- **Vogelschwärme** (`src/leben/voegel.ts`): 4 Schwärme zu je 5 Vögeln auf Marktplatz, Kirchplatz, Schulhof, Bibliotheksgarten, Stadtpark, Hinterhof oder Hügelwiese. Kommt die Spielfigur (auch im Fahrzeug) näher als 56 px, fliegt der Schwarm auf, steigt und verschwindet nach 3 s; nach 20–40 s landet er auf einem freien Platz, an dem gerade niemand ist. Keine Kollision.
- **Fische** springen im Weiher alle 3–8 s mit zwei Wellenringen.
- **Glitzern** auf Fluss, Weiher und Schwimmbecken (nur im sichtbaren Ausschnitt, rein aus den Simulationsschritten).
- **Fahnen** wehen auf den Rathaustürmen (über der bisherigen festen Fahne; Turmlage aus `turmRechteck`).
- **Spielplätze:** Drei Kinder schaukeln (zwei am Spielplatz, eins am Vereinsheim), dargestellt als verkleinerte Fußgängerfiguren, nicht ansprechbar.
- **Freibad:** Vier Schwimmerinnen und Schwimmer ziehen Bahnen.
- Darstellung `src/scenes/leben/reaktionenView.ts`, keine Asset-Dateien. Kinder und Schwimmende sind reine Darstellung und zählen nicht zu den 35 Personen (W-E1).
- **Akzeptanzkriterien:** AK-BE3-1 Schwarm fliegt bei Annäherung auf und landet auf einem anderen freien Platz (Unit-Test); AK-BE3-2 Fischsprünge regelmäßig und im Wasser (Unit-Test); AK-BE3-3 im Browser fliegt ein Schwarm auf (E2E).

### 12.3 BE-4 Kleine Begebenheiten
- **Sechs Begebenheiten ohne Mathematik** (`src/leben/begebenheiten.ts`, Texte in `docs/pruefung/PRUEFVORLAGE_BEGEBENHEITEN.md`, abgenommen BE-F1): Minka (Lena, Schulhof → alte Linde), Strolch (Herr Albers, Kirchplatz → Streuobstwiese), Ball (Tim, Fußballplatz → Weg am Freibad), Paket (Frau Eilig, Supermarkt → Hof der Autowerkstatt), Brief (Herr Stempel, Rathaus → Briefkasten am Bauernhof), Drachen (Ben, Weiher → Aussichtshügel).
- **Ablauf:** Person mit gelbem „!“ ansprechen → Ziel als Zielmarke in der Welt sowie auf Minimap und Entdeckerkarte → hingehen (zu Fuß oder im Fahrzeug, Radius 40 px) → bei Suchaufträgen zurück zur Person (Marke über der Person). Mehrere Begebenheiten dürfen gleichzeitig laufen. Erledigt: einmalig 20 XP (`completeBegebenheit`, wie ein Entdeckungsort), Einblendung und Eintrag im Abenteuerbuch („Begebenheiten · x von 6“). Der laufende Stand gilt nur für die Sitzung, erledigte Begebenheiten stehen im Spielstandscode (Version 3, Bits 84–89).
- **Darstellung** `src/scenes/leben/begebenheitenView.ts`: Personen als feste Fußgängerfiguren (Kinder verkleinert), Katze, Ball und Drachen am Ziel, Gefundenes über der Spielfigur, Strolch läuft hinterher. Die alte Linde bekommt eine Baumkrone als reine Darstellung ohne Kollision (Collider-Budget ausgeschöpft).
- Die sechs Personen sind feste Figuren wie die Marktverkäufer und zählen nicht zu den 35 Personen (W-E1). Im E2E-Build nur mit `?verkehr=an` (wie BE-1 bis BE-3).
- **Akzeptanzkriterien:** AK-BE4-1 Personen und Ziele frei, zu Fuß erreichbar, nicht an Türen oder Lehrkräften (Unit-Test); AK-BE4-2 Ablauf suchen/bringen, mehrere gleichzeitig, erledigte bleiben erledigt (Unit-Test); AK-BE4-3 20 XP einmalig, Spielstandscode verlustfrei, ohne Begebenheit weiter Version 2 (Unit-Test); AK-BE4-4 Ablauf im Browser bis zum Abenteuerbuch (E2E).

## 13. IM Welten 2 bis 4 immersiver (Game Director 23.12.2026)
### 13.1 IM-1 Bewegte Wahrzeichen
- **Termstadt:** Mühlrad (11 s je Umdrehung) mit Gischt; zwei Hafenkräne auf Sockeln im Hafenbecken nehmen am Kai eine Kiste auf, schwenken und setzen sie ab (19 s je Umlauf).
- **Achsenburg:** Karussell (14 s) mit acht Pferden und wechselnden Lampen; Förderband vom Förderturm zur Kieshalde.
- **Wurzelburg:** Riesenrad (48 s) mit zwölf senkrecht hängenden Gondeln; Karussell; neun Windräder (7 s) mit wanderndem Schatten; Steinbruchkran; Leuchtturm mit einem Lichtkegel (12 s wie im Ortstext).
- **Ableitung:** `src/leben/wahrzeichen.ts` liest Gebäudemerkmale (`rondell`, `riesenrad`, `windrad`, `kran`, `leuchtfeuer`, `foerderband`) und Ausstattung (`muehlrad`, `hafenkran`) aus der Kartenquelle. Kollision und Wege bleiben gleich; die Kransockel stehen im Wasser, das ohnehin fest ist.
- **Darstellung:** `src/scenes/leben/wahrzeichenView.ts`, Canvas-Bilder in doppelter Auflösung, Palette v2, keine Asset-Dateien. Nur sichtbare Wahrzeichen werden bewegt. Mit der Systemeinstellung „Bewegung reduzieren“ stehen sie still.
- **Akzeptanzkriterien:** AK-IM1-1 Anzahl je Welt, Lage auf der Karte (Unit-Test); AK-IM1-2 Drehung stetig, Last wechselt nur am Boden (Unit-Test); AK-IM1-3 (manuell, offen) Eindruck und Bildrate auf dem iPad.

### 13.2 IM-2 Termstadt: Fähre, Hafen, Badesee
- **Fähre:** pendelt bei x = 5312 zwischen Nord- und Südufer (44 px/s, 8 s Halt). Einstieg durch Draufgehen am Anleger; während der Fahrt ruhen Steuerung und Interaktion. Steht die Spielfigur am anderen Ufer, legt die Fähre nach 1,2 s ab. Sie fährt auch ohne belebte Welt.
- **Boote:** Frachtkahn ostwärts (30 px/s), Ausflugsboot westwärts (38 px/s) über die ganze Flussbreite. Unter den Brücken sind sie verdeckt. Die Fähre legt nur ab, wenn ihr Fahrwasser frei ist; fährt sie oder steigt jemand ein, warten die Boote davor.
- **Hafen:** Frachter unter den Kränen, sechs Möwen auf eigenen Bahnen, Vogelschwarm am Kai.
- **Badesee:** drei Ruderboote auf einem Oval, Bojenkette mit drei Badegästen am Südstrand, Enten im Nordwesten.
- **Technik:** `src/leben/fluss.ts` (Simulation, `GameCore.fluss`), `src/scenes/leben/flussView.ts` (Darstellung). `GameCore.faehrtMit` fasst Standseilbahn und Fähre zusammen. Wasser bleibt fest, neue Kollision gibt es nicht.
- **Akzeptanzkriterien:** AK-IM2-1 Anleger zu Fuß erreichbar, Überfahrt in beide Richtungen, kein sofortiger Wiedereinstieg (Unit-Test); AK-IM2-2 Boote und fahrende Fähre begegnen sich nie, beide bleiben in Bewegung (Unit-Test, zwölf Minuten Spielzeit); AK-IM2-3 (manuell, offen) Einstieg per Joystick auf dem iPad.

### 13.3 IM-3 Achsenburg und Wurzelburg
- **Festplätze:** Jahrmarkt mit 40, Kirmes mit 46 Personen, davon je 16 dicht an vier Marktständen. Lichterketten hängen von Dach zu Dach und blinken im Wechsel.
- **Achsenburg:** sechs Personen bei der Weinlese in den Rebgassen, Lesekörbe, sechs Schafe am Burgberg, zwei Ruderboote auf dem Südteil des Baggersees, Nebel am bewaldeten Westhang.
- **Wurzelburg:** acht Rehe (weichen ab 120 px aus), Laub im ganzen Wurzelwald, Nebel am Waldweiher und am Dickicht, vier Kühe auf der Hochebene, Traktor auf dem Südfeld, drei Segelboote, sechs Möwen am Leuchtturm, sechs Personen am Strand, Badezone mit Bojen.
- **Gärten und Höfe:** `StadtBau.block(…, { gaerten })` legt statt eines Hauses der Reihe nach Bauerngarten, Spielhof, Obstwiese oder Innenhof an; 16 Blöcke in Achsenburg, 20 in Wurzelburg.
- **Technik:** Orte und Mengen in `src/leben/stimmung.ts`, Personen als zweite `TierSim` (`LebenSim.personen`), Darstellung in `src/scenes/leben/stimmungView.ts`. „Bewegung reduzieren“ hält Boote, Nebel und Lampen an und lässt das Laub weg.
- **Akzeptanzkriterien:** AK-IM3-1 keine Person, kein Tier und kein Acker auf einer Fahrbahn; drei Minuten Bewegung ohne Verlassen des Gebiets und ohne Hindernis (Unit-Test); AK-IM3-2 jeder Garten zu Fuß erreichbar (Unit-Test); AK-IM3-3 Segelboote berühren weder Mole noch Stege (Unit-Test); AK-IM3-4 (manuell, offen) Bildrate auf dem iPad, besonders Kirmes und Wurzelwald.

### 13.4 IM-4 Begebenheiten der Welten 2 bis 4
- **Je sechs Begebenheiten ohne Mathematik** (`src/leben/begebenheitenWelten.ts`, Texte in `docs/pruefung/PRUEFVORLAGE_BEGEBENHEITEN.md`, abgenommen IM-F1), Ablauf und 20 XP wie in 12.3. Einige führen zu den neuen Schauplätzen: Fähre, Weinlese, Jahrmarkt, Kirmes, Badesteg.
- **Darstellung:** `begebenheitenView.ts` zeichnet zusätzlich Hut, Schlüssel, Krone, Fernglas, Laterne und Eimer. Je Welt gibt es höchstens einen Hund, der hinterherläuft.
- **Fortschritt:** Das Abenteuerbuch zählt die Begebenheiten aller sichtbaren Welten; Speicherung in `docs/spiel/SPIELSYSTEM.md` 4.2, Version 5.
- **Akzeptanzkriterien:** AK-IM4-1 Personen und Ziele frei, zu Fuß erreichbar, nicht an Türen oder Lehrkräften (Unit-Test); AK-IM4-2 jede Begebenheit lässt sich ansprechen und abschließen (Unit-Test); AK-IM4-3 Code verlustfrei, ohne solche Begebenheit bitgleich zum vorherigen Aufbau (Unit-Test).

## 14. WL Wurzelburg je Stadtabschnitt (Game Director 24.12.2026)
- **Kulissen (WL-1):** Ausstattungsart `kulisse` mit `motiv`. Maße und Platzsuche in `src/world/maps/wurzelburg/kulissen.ts`, Orte in `belebung.ts`, Bilder in `src/scenes/chunks/kulissen/`. Sie werden in die Kartenkacheln gemalt und kosten weder Zeichenaufrufe noch eigenen Grafikspeicher.
- **Bewegte Szenen (WL-1):** `src/scenes/leben/wurzelburg/`, Formeln in `src/leben/wurzelburg.ts`. Eine Szene entsteht erst, wenn sie zum ersten Mal ins Bild kommt, und läuft nur, solange sie sichtbar ist. „Bewegung reduzieren“ hält sie an. Keine Kollision, kein Zufall.
- **WL-1 Kirmesplatz:** Kettenkarussell mit Anfahren und Auslaufen (40 s), Autoscooter mit sechs Wagen, Schiffschaukel, Hau den Lukas, Entenangeln, Festzelt.
- **WL-2 Altstadt:** 13 Personen auf dem Wochenmarkt, Straßenmusik, Wimpel, Brunnen, Biergarten, Eisgarten, Wäscheleinen.
- **WL-3 Burg und Wurzelwald:** Ritterlager mit fünf Personen, Fackeln, Zugbrücke, Burggraben mit Enten, Lagerfeuer, Glühwürmchen, Fledermäuse; Rauch über etwa jedem dritten Haus mit Schornstein (höchstens 18 Bilder).
- **WL-4 Schlucht, Steinbruch, Windpark:** Wasserfall, zwei Loren, Baggerarm, drei Drachen, sechs Schafe, Felder.
- **WL-5 Seehafen und Strandbad:** Fischmarkt, Volleyball zu viert, drei Stehpaddler, Ausflugsdampfer (90 s je Umlauf), 26 Personen an Hafen und Strand.
- **WL-6 Neustadt und Höfe:** Bahnhofsplatz, Schulhof, sieben Hühner, Gärten mit Pool, Trampolin, Grill, Wäsche oder Beet.
- **Messung (WL-6, Desktop-Chromium mit Software-Grafik, alle Abschnitte gegen `main` @ `448d45a`):** Grafikspeicher nach einem Rundgang 114,7 statt 110,6 MB; Skriptzeit je Bild an acht Orten im Median 2,2 bis 6,9 ms (vorher 2,0 bis 6,3 ms), Wurzelplatz 5,6 statt 2,3 ms, Kirmes 6,9 statt 6,3 ms.
- **Nachbesserung (WL-6):** Wimpel und Brunnen am Wurzelplatz bestehen aus kleinen Einzelbildern statt großer Flächen und Vektorkreisen; der Platz hat keinen Vogelschwarm. Vorher kostete der Platz dort im Software-Renderer rund ein Drittel der Bildrate.
- **Akzeptanzkriterien (WL-1):** AK-WL-1 jedes Motiv hat Maße und Bild, die Karte ist gültig (Unit-Test); AK-WL-2 Bewegungen ohne Sprung (Unit-Test); AK-WL-3 Türen, Gärten und Begebenheiten bleiben erreichbar (bestehende Unit-Tests); AK-WL-4 (manuell, offen) Eindruck und Bildrate auf dem iPad.

## 15. ZB Zahlenheim behutsam weiter belebt (Game Director 24.12.2026)
- **Technik:** Lagen in `src/leben/akzente.ts`, abgeleitet aus Plätzen und Ausstattung der Karte; Darstellung in `src/scenes/leben/akzenteView.ts` (Canvas-Bilder, Palette v2, nur im Bildausschnitt). Keine Kollision, keine zusätzlichen Personen. „Bewegung reduzieren“ hält alles an. Wie BE-1 im E2E-Build nur mit `?verkehr=an`.

### 15.1 ZB-1 Altstadt
- **Marktplatz:** Obstkisten, Käselaibe, Schnittblumen, Honiggläser, Gewürzsäcke und Stoffballen neben dem jeweiligen Stand; Wasserspiel im Brunnen (nur glatter Stil, der Pixel-Stil hat ein eigenes Sprite); zwei Wimpelketten; zwei Sonnenschirme an der Marktseite der Eisdiele.
- **Kirchplatz:** Maibaum mit Kranz und Tafeln in einem Blumenbeet. Die Spielfigur geht hinter dem Stamm vorbei.
- **Akzeptanzkriterien:** AK-ZB1-1 je Stand die passende Ware, nichts auf Lehrkräften, Verkäufern oder dem Startpunkt (Unit-Test); AK-ZB1-2 (manuell, offen) Eindruck und Bildrate auf dem iPad.

### 15.2 ZB-2 Freizeit und Schulviertel
- **Stadtpark:** Teich (208 × 112 px, fest) nördlich des Entdeckungsorts, mit Steg, Seerosen und drei Enten.
- **Freibad:** Sprungturm mit drei Brettern am Beckenrand; alle zehn Sekunden ein Sprung vom Fünfmeterbrett (`turmsprung`). Wie die Schwimmenden reine Darstellung. Zwei Sonnenschirme.
- **Schulhof:** aufgemalte Hüpfkästchen von 1 bis 10.
- **Akzeptanzkriterien:** AK-ZB2-1 Teich im Park, Entdeckungsort frei; Sprung endet im Becken (Unit-Test); AK-ZB2-2 (manuell, offen) Eindruck auf dem iPad.

### 15.3 ZB-3 Gewerbegebiet und grüner Ortsrand
- **Weiher:** Schilf, Seerosen, ein Frosch springt alle sechs Sekunden aufs andere Blatt (`froschLage`). **Bauernhof:** vier Hühner picken auf dem Hofplatz (`huhn`), Strohballen. **Südhang und Hügel:** Grenzstein und Fernrohr an ihren Orten. **Supermarkt:** Einkaufswagen an der Hauswand.
- **Akzeptanzkriterien:** AK-ZB3-1 Frosch bleibt im Weiher, Hühner bleiben auf dem Hofplatz und außerhalb der Gebäude (Unit-Test); AK-ZB3-2 (manuell, offen) Eindruck auf dem iPad.

## 16. TB Termstadt spürbar beleben (Game Director 24.12.2026)
Sechs Pakete, je Stadtabschnitt ein eigener PR. Reine Kulisse: keine Aufgaben, keine XP, keine Änderung an Lehrkräften, Türen, Missionen oder Spielständen.

**Baustein Kulissen:** `src/leben/kulissen.ts` beschreibt Kulissen, Personen mit festem Platz („Statisten“) und Wimpelketten als Daten, je Welt eine Liste (Termstadt: `src/leben/kulissenTermstadt.ts`). Feste Kulissen stehen als Ausstattung `kulisse` in der Kartenquelle, damit Kollision und Erreichbarkeitsprüfungen sie kennen. `src/scenes/leben/kulissenView.ts` malt unbewegte Kulissen direkt in die Kartenkacheln, sie kosten danach keine Zeichenzeit; Schirme, Wimpel, Bewegtes und Personen sind Bilder, die nur im Ausschnitt gezeichnet werden. Statisten sind nicht ansprechbar.

### 16.1 TB-1 x-Platz und Altstadt
- **x-Platz:** Wochenmarkt mit sechs Ständen, zwölf Personen unterwegs, drei Cafétische mit Gästen, zwei Bücherkisten am Buchladen, Straßenmusik mit Geige und Akkordeon, zwei Wimpelketten, Wasserspiel im Brunnen. Das „x“ bilden jetzt acht statt zwölf Blumenkübel; drei Bänke weichen den Ständen und Tischen.
- **Kirchhof:** Trödelmarkt mit drei Decken, zwei Blumenbeete; der Kircheneingang bleibt frei.
- **Hinterhof:** Hofcafé mit fünf Biertischen unter Lichterketten.
- **Akzeptanzkriterien:** AK-TB-1 feste Kulissen stehen auf der Karte, alle Orte bleiben erreichbar; AK-TB-2 Statisten stehen nicht in Wänden, vor Türen, Lehrkräften oder Begebenheiten; AK-TB-3 umhergehende Personen meiden Fahrbahnen und Hindernisse (alle drei Unit-Test); AK-TB-4 (manuell, offen) Eindruck und Bildrate auf dem iPad.

### 16.2 TB-2 Volksfest im Auwaldpark
- **Ort:** Ostteil des Parks (`FESTPLATZ`), Zugang durch das Osttor; der Westteil mit der Lichtung bleibt Wald. Auf dem Festgelände stehen keine Parkbäume.
- **Fahrgeschäfte:** Riesenrad und Karussell (Technik aus 13.1), dazu Kettenkarussell (9 s je Umdrehung) und Schiffschaukel. Sie sind Kulisse und nicht betretbar.
- **Festweg:** vier Buden (Zuckerwatte, Lose, Ringwerfen, Lebkuchen), Festzelt mit Biertischen, Ballonverkauf, Lichterketten zwischen fünf Masten, 20 umhergehende Gäste und acht mit festem Platz.
- **Akzeptanzkriterien:** AK-TB-1 bis AK-TB-3 wie 16.1 (Unit-Test); AK-TB2-1 (manuell, offen) Bildrate am Riesenrad auf dem iPad.
- **Leistung:** Lichterketten-Kabel (`stimmungView.ts`) und Karussell-Lampen (`wahrzeichenView.ts`) sind jetzt Bilder statt Vektorgrafik; das entlastet auch Kirmes und Festplätze der Welten 3 und 4.

### 16.3 TB-3 Bahnhofsviertel
- **Bahnsteig:** zehn wartende Reisende mit Koffern, Rucksäcken und Taschen, fünf weitere unterwegs, zwei Fahrplantafeln, weiße Linie an der Bahnsteigkante.
- **Bahnhofplatz:** Kiosk mit Kundschaft, zwei Blumenbeete, vier Personen unterwegs. **Vorfeld:** Taxistand mit zwei Taxis (Kulisse, nicht fahrbar).
- **Bahnhofsgarten:** Gartenschach mit laufender Partie, zwei Picknickdecken, vier Blumenbeete, vier Personen unterwegs.
- **Akzeptanzkriterien:** AK-TB-1 bis AK-TB-3 wie 16.1 (Unit-Test); AK-TB3-1 (manuell, offen) Eindruck auf dem iPad.

### 16.4 TB-4 Badesee und Stadion
- **Badesee:** fünf Sonnenschirme und fünf Strandtücher zwischen den Liegen, zwei Sandburgen, Hochsitz der Wasserwacht, Eiswagen mit Schlange, Beachvolleyball zu viert mit fliegendem Ball, elf Personen unterwegs.
- **Stadion:** zwei Tribünen mit Publikum, zwei Fahnen, Imbiss am Eingang, Zaungäste. Spielfeld und Fußballer bleiben unverändert.
- **Akzeptanzkriterien:** AK-TB-1 bis AK-TB-3 wie 16.1; AK-TB4-1 der Volleyball springt nicht und bleibt im Feld (Unit-Test); AK-TB4-2 (manuell, offen) Eindruck auf dem iPad.

### 16.5 TB-5 Neubausiedlung
- **Baustelle:** Kran (Technik aus 13.1) zwischen Container und Paletten, Rohbau mit Gerüst, Bagger mit bewegtem Arm, Erdhaufen, Betonmischer, Absperrungen, vier Bauleute mit Helm. Der Ausleger schwenkt nicht über Frau Kehrwert.
- **Pausenhof:** Tischtennis mit fliegendem Ball, Hüpfkästchen mit den Zahlen 1 bis 10, Schülergruppen, fünf Personen unterwegs. **Spielplatz:** vier Kinder an Sandkasten und Wippe, drei Personen unterwegs.
- **Akzeptanzkriterien:** AK-TB-1 bis AK-TB-3 wie 16.1; AK-TB5-1 Arm und Ball bewegen sich ohne Sprung (Unit-Test); AK-TB5-2 (manuell, offen) Eindruck auf dem iPad.

### 16.6 TB-6 Gewerbehafen und Burgberg
- **Gewerbehafen:** Fischmarkt am Kai mit zwei Ständen, Fischkisten und Pollern, drei Gabelstapler mit blinkender Rundumleuchte, beladener Lastwagen, sechs Hafenarbeiter mit Helm, sechs Personen unterwegs.
- **Burgberg:** Ritterlager in der Ruine mit drei Zelten, Lagerfeuer, Wappenbannern, Tisch, Geigenspiel und zwei Personen mit Ritterhelm, vier Gäste unterwegs. Keine Waffen.
- **Akzeptanzkriterien:** AK-TB-1 bis AK-TB-3 wie 16.1 (Unit-Test); AK-TB6-1 (manuell, offen) Eindruck auf dem iPad.

### 16.7 TB-7 Flüssigkeit an belebten Orten
- **Shader:** Phaser zeichnet mit einer Textur je Aufruf (`maxTextures: 1` in `src/app.ts`). Am iPad ist das ohnehin die Voreinstellung von Phaser, der Gewinn gilt dort nicht.
- **Bildflächen:** Kabel der Lichterketten in kurzen Stücken, Radstützen und Schiffschaukel ohne leeren Rand.
- **Ausschnitt:** Fahrzeuge, Fußgänger und Fußballer werden nur im Bild gezeichnet; am Volksfest sinken die Zeichenaufrufe dadurch unter den Stand vor TB-1 (155 statt 165, bei einer Textur je Aufruf).
- **Messung** (Desktop-Chromium, Software-Grafik, Stand vor TB-1 gegen TB-7): Volksfest 47 gegen 49 Bilder/s, x-Platz 41 gegen 47, Strand 44 gegen 55, Kirmes Wurzelburg 42 gegen 52. iPad nicht gemessen.

## 17. AL Achsenburg je Stadtabschnitt (Game Director 24.12.2026)
### 17.1 Technik
- **Kulissen:** Lage und Standfläche stehen je Abschnitt in `src/world/maps/achsenburg/belebung/`. Feste Kulissen kommen als Ausstattung `kulisse` in die Kartenquelle und damit in Kollision und Wegeprüfung.
- **Darstellung:** `src/scenes/leben/kulissenAchsenburg.ts` mit je einer Malerei pro Art. Was am Boden steht, wird in die Chunk-Texturen gebacken und kostet je Bild nichts. Bewegte Teile sind Canvas-Bilder auf gemeinsamen Bögen und werden nur im Bildausschnitt gezeichnet. Palette v2, keine Asset-Dateien. „Bewegung reduzieren“ hält alles an.
- **Statisten:** Personen mit festem Platz und fester Blickrichtung (`TierSim`, Art `statist`) in Schlangen, an Tischen und als Publikum. Sie sind nicht ansprechbar.
- **Akzeptanzkriterien:** AK-AL-1 jede feste Kulisse steht an ihrem Platz, keine begehbare liegt auf einer Fahrbahn (Unit-Test); AK-AL-2 Statisten stehen frei und verstellen keinen Ort (Unit-Test); AK-AL-3 (manuell, offen) Eindruck und Bildrate auf dem iPad.

### 17.2 AL-1 Jahrmarkt und Messe
- **Fahrgeschäfte zum Zuschauen:** Riesenrad (Gebäude mit Merkmal `riesenrad`), Kettenkarussell, Schiffschaukel und Autoscooter mit fünf Wagen neben dem bisherigen Karussell.
- **Drumherum:** vier Kassen mit Schlangen, drei Imbisswagen mit Stehtischen, zwei Luftballonverkäufe, Torbogen am Südeingang.
- **Messevorplatz:** Torbogen, sechs wehende Fahnen, vier Pavillons, Drehbühne mit Solarmobil, Teppich, Getränkewagen und neun Besucherinnen und Besucher.

### 17.3 AL-2 Altstadt und Bahnhof
- **Ursprungsplatz:** Achsenstein als Obelisk im Nullpunkt, acht Marktstände mit eigener Auslage statt vier leerer Stände, zwölf Marktbesucherinnen und Marktbesucher, Straßenmusik mit aufsteigenden Noten, Wegweiser „x → ∞“ und „Burg“.
- **Gassen:** Terrassen mit sechs Tischen am Café und an der Bäckerei, je acht Wimpelketten über Zirkelgasse und Linealgasse.
- **Bahnhofplatz:** Wasserspiel im Brunnen, Kiosk, Uhr mit springendem Sekundenzeiger, Reisende mit Koffern, zwei Beete, drei Taxis am Bahnhof (Kulisse, nicht fahrbar).

### 17.4 AL-3 Burgberg und Weinberge
- **Burghof:** drei Ritterzelte, Schmiede mit Glut und Funken, Ziehbrunnen, Lagerfeuer mit Strohballen, eine Führung mit vier Gästen, Fahnen am Tor und am Burgweg.
- **Aussichtspunkt:** zwei Münzfernrohre, vier Picknickdecken und ein Papierdrachen auf der Wiese.
- **Weinberge:** Traubenfest am Winzerhof mit vier Festtischen, Saftstand und Torbogen, drei Traubenwagen, Fässer und zwei Vogelscheuchen.

### 17.5 AL-4 Park, Sport und Baggersee
- **Stadtpark:** Enten mit Küken, Seerosen, drei Picknickdecken, Eiswagen am Parkcafé, Kinder am Spielplatz. Auf der Freilichtbühne proben vier Personen vor Bühnenbild und Scheinwerfern, auf sieben Bänken sitzt Publikum.
- **Sportplatz:** zwei Tore, zwei Tribünen, Spielstandtafel (feste Anzeige), Fans am Zaun, Festtische am Sportheim.
- **Baggersee:** neun Sonnenschirme mit Badegästen, Wachturm, Volleyball mit fliegendem Ball, Sandburg, Eiswagen, vier Badende in der Bucht, Zelt und Lagerfeuer auf der Insel.
- **Kieswerk:** zwei Kieshaufen auf den bisherigen Sperrflächen, Bagger mit Schwenkbewegung zwischen Haufen und Kipper.

### 17.6 AL-5 Gitterviertel und Gewerbe
- **Schulzentrum:** Hüpfspiel mit den Zahlen −3 bis 3, Tischtennis mit springendem Ball, Kinder in der Pause.
- **Gitterviertel:** Vorgärten an zwölf Häusern, sechs Wäscheleinen in den Gassen, Freischach mit zwei Spielenden und Tischtennis am Wasserturm.
- **Gewerbe:** Fliesenhandel mit Würfelmosaik, Paletten und einem Gabelstapler, der seine Last hebt; Baumarkt mit Pflanzentischen, Einkaufswagen und Imbiss; zwölf Paletten an den Lagerhallen.

## Ansprechbare gemalte Personen in Wurzelburg (EZ-4)
`src/leben/statistenWurzelburg.ts` nennt den Platz jeder Person, die Teil einer Kulisse oder bewegten Szene ist. Kennzeichen `gezeichnet`: keine weitere Figur, kein Hindernis. Name und Sätze stehen in gleicher Reihenfolge als `feste` in `src/characters/gespraeche/wurzelburg.ts`. Wer Stände verschiebt, passt beide an; `tests/unit/gespraeche-wurzelburg.test.ts` prüft es.
