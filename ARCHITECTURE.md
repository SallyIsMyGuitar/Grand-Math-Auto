# Technische Architektur
Status: Dokumentation der tatsächlich vorhandenen Architektur. Die Abschnitte „Module und Verantwortlichkeiten“, „Zustände und Verträge“ und „Speicherung“ sind Umsetzungsvorschläge aus der Konzeptbaseline vom 02.12.2026 (historisch, siehe unten).

## Abgrenzung: technisches Fundament und Zielkonzept (08.12.2026)
Mit der konzeptionellen Neuausrichtung (DECISIONS.md D25, N01–N100) beschreibt `GDD.md` ein neues Zielkonzept. Dieses Dokument trifft **keine** Festlegungen zur Zielarchitektur; die detaillierte Zielarchitektur und die Wiederverwendbarkeit einzelner Module sind offen und werden in einer gesonderten technischen Bestandsaufnahme geklärt.

**Tatsächlich vorhanden (Anwendungscode-Stand `f8782e8`, `0.9.0-prototype`, unverändert bis `main` @ `8e80c92`; P2.3 technisch freigegeben nach DECISIONS.md D26):** `src/world` (Karten: `maps/zahlenheim` als einziges Produktionsregister; Testfixture `src/testing/fixtures/diedorf-test.json` nur im E2E-Build; Kollision, Validierung), `src/entities` (Spielfigur, Fahrzeugphysik), `src/game` (`GameCore`, Kamera, Schleife), `src/input` (Tastatur, Joystick, Touch, `InputState`), `src/scenes` (Phaser-Szene, Renderer), `src/math` (Engine, 25 Generatorfamilien, Validierung), `src/geometry` (SVG-Abbildungen), `src/missions` (Missionsdefinitionen, Zustandsmodell, Generierung, `MissionController`), `src/ui` (HUD mit Minimap und Menü, Aufgabenoverlay mit Bildschirmtastatur), `src/testing` (E2E-Testschnittstelle, nur im E2E-Build). Nicht angelegt: `progress`, `persistence`, `audio`, `traffic`, `content`; keine Speicherung, kein XP-, Rang- oder Sternsystem.

**Bezüge des Zielkonzepts zum Bestand (ohne Vorentscheidung):**
- N74 sieht vor, Aufgabenoverlay und mathematische Bildschirmtastatur möglichst weiterzuverwenden; N57 die bestehende Top-down-Kamera.
- Auftragsterminals (`providerId`, Terminal in `src/testing/fixtures/diedorf-test.json`, Dialogtexte) sind implementiert, im Zielkonzept aber nicht mehr vorgesehen (N20). Der Code bleibt unverändert, bis ein gesonderter Auftrag vorliegt.
- Die vorhandenen Missionsdefinitionen (fünf Aufgaben, Variante B nach D24) entsprechen nicht den Missionsgrößen 3/5/10 und den drei Schwierigkeitsstufen je Lehrkraft (N11, N12).
- Der vorgeschlagene Speicheransatz (localStorage plus Exportcode, Abschnitt „Speicherung“) ist durch N21 überholt; das technische Format des Spielstandscodes ist offen.
- Die vorhandene Minimap im HUD ist im Zielkonzept nicht ausdrücklich vorgesehen (Klärungsbedarf K-B in DECISIONS.md).
- Die Spielweltkonzeption Zahlenheim (DECISIONS.md D28, Z01–Z67) ist nicht implementiert. Eine ausschließlich lesende Bestandsaufnahme des Prototyps (Kartenformat, Rendering, Kamera, Kollision, Fahrzeuge, Steuerung, Interaktion, Missionen, Minimap, Audio) mit Zuordnung der Anforderungen steht in `WORLD_ZAHLENHEIM.md`, Abschnitt 17. Sie ist keine Zielarchitektur; die Module `traffic` und `audio` sowie Fußgänger, Entdeckungen und Grafikassets existieren nicht.
- Das vorhandene Hilfesystem (Hilfestufe 1 und 2 als Hinweise, Hilfestufe 3 als Musterlösung, danach Überspringen) und die Validierungszustände (`correct`, `needs_form`, `incorrect`, `invalid_input`) entsprechen den durch D26 bestätigten Regeln (B05, B06). Die Statistik unterscheidet `solvedIndependently` (ohne Hinweis gelöst, auch nach Fehlversuch oder Formkorrektur) und die Teilmenge `solvedFirstAttempt` (zusätzlich ohne Fehlversuch und Formkorrektur); für Sterne nach N67 ist nur `solvedFirstAttempt` maßgeblich. Die Klammer „(Erstversuch ohne Fehlversuche und Formkorrekturen)“ im Abschnitt P2.3.1 unten beschreibt diese Teilmenge. XP, Sterne und Freischaltung sind nicht implementiert.
- Die Missionsdefinitionen kennen nur den Typ `math_challenge`; nach D26 sind wiederholbare Missionen ausschließlich Mathematikaufträge, die übrigen vier Typen gibt es nur in Spezialmissionen (nicht implementiert).
- Nach D27 (E-01, E-01a) werden die didaktischen Schwierigkeitsstufen über lehrkraftbezogene Aufgabenpools bzw. Rezeptdaten mit optionalem Variantenfilter gebildet. Der Bestand kennt das nicht: Die Missionserzeugung (`src/missions/generation.ts`) akzeptiert nur Missionsdefinitionen mit Generatorniveau 1 und hat keinen Variantenfilter. Wie Rezepte, Variantenfilter, strukturierte Eingaben (Lösungsmenge, Koordinaten, mehrere Felder) und die Gitterkomponente technisch umgesetzt werden, ist **nicht festgelegt**; die Anforderungen stehen ohne Architekturvorgabe in `REQUIREMENTS.md`.

Hinweis: Die Abschnitte „Stand …“ beschreiben den historischen Entwicklungsstand zum jeweils angegebenen Zeitpunkt und bleiben unverändert erhalten. Früherer Stand (07.12.2026 vor P2.3-Merge, historisch; inzwischen sind P2.3.1–P2.3.3 einschließlich PR #16 und #17 gemergt): P2.1 und P2.2.1 bis P2.2.6 sind abgeschlossen, gemergt (PR #4 bis PR #10) und deployed. Die Module `progress`, `persistence`, `audio` und `content` (eigenständiges Modul) sind weiterhin nicht angelegt. Das Modul `missions` (Missionskern P2.3.1-A bis F, PR #12) ist auf dem Branch `feature/p2-3-missions` implementiert, aber noch nicht gemergt, nicht unabhängig freigegeben und nicht in das Spiel integriert (Aufgabenoverlay P2.3.2 und Spielintegration P2.3.3 stehen aus). P2.3 – Missionssystem (GAME-04) ist in Umsetzung; für die erste spielbare Missionsintegration ist Variante B bestätigt (Lehrkraft mit fest zugeordnetem Thema, Terminal mit gemischten Mathematikaufgaben, jeweils fünf Aufgaben; DECISIONS.md D24). P2.5 – Spielstandssystem ist zurückgestellt, bis das Spiel in Grundzügen funktioniert; der neue Umsetzungszeitpunkt bleibt offen (D24).

## Stack
Phaser, TypeScript (strict), Vite, HTML/CSS, KaTeX, SVG, JSON, Vitest, Playwright, GitHub Actions/Pages. Versionen beim Setup auf Kompatibilität prüfen und per Lockfile festschreiben. Keine serverseitige Logik, Datenbank oder Laufzeit-KI. Assets lokal mit dem Build ausliefern; keine externen CDN-Abhängigkeiten zur Laufzeit.

## Module und Verantwortlichkeiten
| Modul | Aufgabe | Grenze |
|---|---|---|
| world | Karten, Kamera, Kollision, Innenräume | Keine Mathematiklogik |
| input | Touch und Tastatur auf gemeinsame Aktionen abbilden | Keine direkte XP-Änderung |
| traffic | Fahrzeuge, Fußgänger, Ampeln | Keine Missionslogik |
| missions | Zustandsautomat, Ziele, Aufgabenfolgen | Generatoren über Schnittstelle |
| math | Generierung, Validierung, Hinweise, Lösungen | Phaser-unabhängig |
| progress | XP, Ränge, Sterne, Entdeckungen | Keine UI-Abhängigkeit |
| persistence | Save-Schema, Import, Export, Migration | Keine personenbezogenen Daten |
| ui | HUD, Menüs, Aufgabenoverlay, Buch | Zustand über definierte Aktionen |
| audio | Umgebung und positive Effekte | Einstellungen beachten |
| content | Städte, Lehrkräfte, Terminals, Missionen | Daten statt Sonderlogik |

Vorgeschlagene Struktur: `src/{world,input,traffic,missions,math,progress,persistence,ui,audio,content}/`, `public/assets/`, `tests/`. Fachlogik als reine Funktionen, IDs stabil und eindeutig. JSON-Inhalte zur Buildzeit validieren. Phaser-Welt und DOM-Overlay trennen; ein zentraler Pausezustand verhindert Bewegung hinter Dialogen. Eingaben beim Fokusverlust zurücksetzen.

## Zustände und Verträge (Vorschlag)
Weltzustände: title, playing, menu, task, dialogue, map, book. Missionszustände: idle, offered, active, travelling, completed, abandoned. Höchstens eine aktive Mission global. Zustandsübergänge und Wiederaufnahme explizit testen. Stadtwechsel bei aktiver Mission noch zu entscheiden.

Karte: ID, Anzeige, Jahrgang, Kollisionslayer, Spawnpunkte, Straßen, Ampeln, NPC-/Terminal-/Zielreferenzen, Innenraumverweise. Mission: ID, Typ, Anbieter, Thema/Profil, Aufgabenanzahlbereich, optionale Zielreferenz. Generatorvertrag siehe TASK_GENERATORS.md.

## Speicherung
*(Historischer Vorschlag der Konzeptbaseline; durch N21/N86–N88 konzeptionell überholt, nicht umgesetzt.)* Vorgeschlagenes Schema: schemaVersion, cityId, cityPositions, profile, settings, xp, topicProgress, discoveredTeacherIds, discoveryIds, activeMission. Rang wird aus XP abgeleitet. Mission muss bei Wiederaufnahme konsistent sein; konkrete Speicherung der Aufgabenfolge bzw. Seed noch festlegen. Export als versionierter kompakter Textcode, ohne externe Datenreferenzen außer stabilen Inhalts-IDs; Prüfsumme optional gegen Übertragungsfehler, nicht als Manipulationsschutz. Import vollständig in temporären Zustand parsen, Schema und Werte prüfen, Migration durchführen, Überschreiben bestätigen, dann ersetzen. Ungültige Codes dürfen nichts verändern. Speichern nach wesentlichen Zustandsänderungen und bei geeigneten Lifecycle-Ereignissen. Storage-Ausnahmen sichtbar melden. Keine Garantie gegen Löschung durch Browser oder Geräteverwaltung.

## Veröffentlichung
Vite-Basispfad passend zum GitHub-Pages-Projektpfad; CI mit Installation aus Lockfile, Typprüfung, Tests und Build. Deployment nur geprüfter Versionen. Hostingbedingungen und tatsächliche Geräteleistung vor Freigabe prüfen. Keine echten Lehrkraftbilder vor Einwilligung in öffentliches Repository aufnehmen.

## Stand Phase 1 (03.12.2026)
Umgesetzte Struktur (weicht vom Vorschlag oben ab, weil nur Prototyp-Module existieren): `src/config.ts`; `src/world/` (Typen, Kollision, Kartenvalidierung, `maps/*.json`); `src/entities/` (Spielfigur, Fahrzeugphysik); `src/game/` (`GameCore` ohne Phaser, Kamerazoom); `src/input/` (`InputState`, Tastatur, Joystick, Touch); `src/ui/` (HUD, Minimap, CSS); `src/scenes/` (Phaser-Szene, Zeichnen der Testkarte). Tests unter `tests/unit` und `tests/e2e`. Module `traffic`, `missions`, `math`, `progress`, `persistence`, `audio`, `content` sind noch nicht angelegt. Entscheidungen siehe DECISIONS.md (T01–T11).
Bekannte Einschränkungen: Fahrzeuge sind für die Spielfigur und untereinander noch keine Hindernisse; Canvas rendert mit 1× CSS-Auflösung; Karte wird als eine statische Graphics-Ebene gezeichnet (für größere Karten später auf Texturen/Tilemap umstellen).

## Stand Phase 1.1 (Nachbesserung, 03.12.2026)
Änderungen an der Struktur: `src/app.ts` (`createApp()` → `AppInstance` mit `destroy()`; Lebenszyklus von Spiel, Szene, HUD, Tastatur), `src/main.ts` (nur Start), `src/game/loop.ts` (`FixedStepLoop`, phaserfrei: fester Schritt 1/60 s, Framezeit-Kappung 0,1 s, Flankenkonsum nur im ersten Schritt eines Bildes), `src/testing/e2eApi.ts` (Testschnittstelle, **nur im E2E-Build**), `src/env.d.ts` (`__GMA_E2E__`), `scripts/` (Build-Prüfung, Deployment-Gate).
- **Eingabe:** `InputState` ist die einzige Schreibstelle; Quellen melden sich per `registerSource()` an. `reset()` ist der einzige Reset-Pfad; `setLocked()` sperrt die Eingabe während der Pause. Einmalige Aktionen (`EDGE_ACTIONS`, `action1` = untere Taste L) haben zusätzlich vorgemerkte Flanken; kontinuierliche Aktionen (`action2` = obere Taste P) liefern den Gehalten-Zustand. Für P zählt `InputState` zusätzlich vollständige Freigaben über alle Quellen, auch zwischen Simulationsschritten. `getAxis()` bleibt die 2D-Achse zu Fuß (Tastatur vornormiert, Joystick radial, wie im Ausgangscommit). `setSteer()`/`getSteer()` führen die Fahrzeuglenkung getrennt (je Quelle ein horizontaler Wert, Summe auf -1…1): Tastatur roh (A/D voll, unabhängig von W/S), Joystick aus dem horizontalen Versatz `dx` allein (`joystickSteer`, eigene Totzone, `dy` ohne Einfluss). Im Fahrzeug: P gehalten = Gas, L gehalten = Bremse (Vorrang), L-Flanke bei `speed === 0` (`GameCore.isStopped()`) = Aussteigen; die Beschriftung der unteren Taste folgt derselben Bedingung. War P beim Einsteigen schon gehalten, bleibt das Gas gesperrt, bis P einmal vollständig losgelassen wurde (`GameCore.throttleLockedAt`, T34).
- **Lebenszyklus:** Alle globalen Listener (window/document) werden über Abmeldefunktionen gesammelt und in `teardown()`/`destroy()` entfernt. Die Szene räumt synchron auf, weil `Phaser.Game.destroy()` erst im nächsten Frame läuft.
- **Fahrzeugzugang:** Vier Zugangspunkte je Fahrzeug, Erreichbarkeit per Streckenprüfung (`segmentClear`) – einfache Geometrie, keine Wegfindung.
- **Kartenvalidierung:** `buildWorldMap(unknown)` prüft zuerst die Struktur (`validateMapShape`), dann die Geometrie mit derselben Fahrzeugform wie die Physik (`vehicleOverlapsAny`).
- **Build-Trennung:** Zwei Builds aus derselben Quelle. Regulär: `npm run build` → `dist/` (nur dieser wird veröffentlicht). Instrumentiert: `npm run build:e2e` (`--mode e2e`) → `dist-e2e/`, enthält `window.__gma` für Teleport, Neustart und Messungen. Der Touch-Pausentest erfasst den ersten Simulationsschritt über dieselbe Instrumentierung wie die Kollisionsstatistik. Im regulären Build ist `__GMA_E2E__` konstant `false`; der Test-Code ist nicht enthalten.
- **Deployment:** manuell, nur `main`, Gate prüft CI-Ergebnis des exakten Commits (siehe DECISIONS.md T16/T17, TESTING.md).

## Stand Phase 2 – P2.1 / GAME-03 (03.12.2026)
- **Anbieter (`content`-Anteil in der Kartendatei):** `MapData.providers` (`Provider`: `id`, `kind` `teacher`/`terminal`, `displayName`, `x`, `y`, `greeting`, `offer`). `offer` = `OfferPreview` (`id`, `title`, `description`, `preview: true`) – reine Vorschau, Schnittstelle für GAME-04 über die stabilen IDs. Validierung in `buildWorldMap`; kein eigenes `content`-Modul (T36).
- **Interaktion in `GameCore`:** `getInteractionTarget()` wählt zu Fuß zwischen einsteigbarem Fahrzeug und erreichbaren Anbietern (Reichweite `PROVIDER_REACH`, freie Strecke, nächstes Ziel, deterministischer Gleichstand; T37). `getContextActions()` und die Auslösung der unteren Taste nutzen diese eine Funktion. Eine ausgelöste Anbieterinteraktion liegt als `pendingInteraction` vor; bis `takeInteraction()` führt `step()` nichts aus. `discoveredTeacherIds` nur für die Sitzung (T39).
- **Dialog im HUD:** `Hud.openDialog()` und das Menü teilen `openOverlay`/`closeOverlay` (Sperre/Reset der Eingabe, `inert`, Fokus, Fokusrückgabe; T38). `GameScene.update` übergibt die Interaktion nach dem Simulationsschritt an das HUD; die Szene pausiert über denselben Rückruf wie beim Menü.
- **Darstellung:** `createProviderGraphic` (programmgesteuert), Minimap-Marker mit unterschiedlicher Form (Raute/Dreieck).
- **Bekannte Einschränkungen:** Anbieter sind nicht körperlich (die Spielfigur kann darüberlaufen); Dialoginhalte sind Platzhaltertexte; die Missionsangebote sind absichtlich ohne Zustand.

## Stand Phase 2.2 – P2.2.1 Mathematische Basisengine (04.12.2026)
Neues Modul `src/math/` gemäß Modultabelle (Phaser-unabhängig, keine UI-Abhängigkeit, kein Spielcode importiert es):
- `types.ts` – Generatorvertrag (`GeneratorDefinition`, `GeneratorRequest`, `MathTask`), Antwort- und Formtypen, JSON-kompatible Parameter- und Rationaldaten für spätere Speicherung.
- `random.ts` – deterministischer Seed-Zufall (xmur3 + mulberry32), `canonicalSeed` für Tests/Missionen.
- `rational.ts` – exakte rationale Arithmetik (kanonisch: ggT = 1, Nenner positiv; Grenze 10^9).
- *(P2.2.1.1)* `rational.ts` rechnet intern mit BigInt (kürzen, dann Grenzen prüfen; öffentlicher Typ `{n, d}` bleibt JSON-kompatibel); `validation.ts` bewahrt Eingabeart und Nennervorzeichen für die Formprüfung; `fingerprint.ts` hasht den präsentierten Inhalt (Text, Formel, Abbildung, Antwortform); `MathTask.figure` trägt deklarative Abbildungsdaten (`teilflaechen-raster`), ohne Renderer; `generators/helpers.ts` enthält `simplifySteps`.
- `formatting.ts` – sichtbare mathematische Darstellung nach Zeichenkatalog (typografisches Minus, Multiplikationspunkt, Divisionsdoppelpunkt, senkrechte Brüche als KaTeX-Strings).
- `fingerprint.ts` – kanonischer, seedunabhängiger Aufgabenfingerprint (16 Hex-Zeichen).
- `validation.ts` – Antwortvalidierung mit Zuständen correct/needs_form/incorrect/invalid_input und dokumentierten Parsergrenzen.
- `registry.ts` – Registrierung über stabile Generator-/Themen-IDs; `generateTask(generatorId, level, seed)`.
- `generators/` – Helfer und die fünf Familien M05-INT-01/02/03, M06-FRAC-01/02 (je drei Stufen, gestufte Hinweise, dynamische Musterlösungen).

Keine Änderungen an Welt, Eingabe, Fahrzeugen, HUD oder Szenen; kein Aufgabenoverlay, kein Missionssystem, kein Spielstandsystem (Datenvertrag vorbereitet, siehe DECISIONS.md T42–T48).

## Stand Phase 2.2 – P2.2.2 Größen (04.12.2026)
Erweiterung des Moduls `src/math/` (weiterhin Phaser-unabhängig, kein Spielcode importiert es):
- `units.ts` – zentrale, bewusst kleine Umrechnungstabelle (fünf Größenarten, 18 Einheiten, ganzzahlige Faktoren),
  exakte Umrechnung über die rationale Arithmetik, Formatierung von Größenangaben („Maßzahl Maßeinheit“).
- `types.ts` – Antworttyp `single_choice`, `choices`/`expectedChoiceId`, Abbildungsart `tabelle`.
- `validation.ts` – `validateChoiceAnswer` (Bewertung ausschließlich über die Antwort-ID); `validateAnswer` unverändert
  für `number`/`fraction`.
- `fingerprint.ts` – zusätzlich die Anzeigetexte der Antwortmöglichkeiten in Präsentationsreihenfolge.
- `generators/groHelpers.ts` und `generators/gro01.ts` … `gro05.ts` – fünf Familien zum Lernbereich 4 (RS-M5-LB4,
  Jahrgangsstufe 5) mit drei Stufen, gestuften Hinweisen und dynamischen Musterlösungen; `registry.ts` registriert
  zehn Familien.
- Tests: `tests/unit/mathReference.ts` (unabhängige Einheitentabelle, Größenparser, Erwartungswerte) und
  `tests/unit/math-generators-gro.test.ts` (15 000 Instanzen).

Keine Änderungen an Welt, Eingabe, Fahrzeugen, HUD, Szenen, Missionssystem oder Speicherung; kein Renderer für die
neuen Tabellen und Antwortmöglichkeiten (P2.3).

## Stand Phase 2.2 – P2.2.3 Geometrie und SVG-Abbildungen (05.12.2026)
Erweiterung des Moduls `src/math/` und neues, eigenständiges Modul `src/geometry/` (beide Phaser- und DOM-unabhängig; kein Spielcode importiert sie):
- `src/math/units.ts` – Größenart `flaeche` mit sieben Einheiten (mm² bis km²), exakte BigInt-Umrechnung.
- `src/math/types.ts` – `TaskFigure` erweitert um `ebene-figur` und `schraegbild` (deklarativ, JSON-kompatibel).
- `src/math/geometry.ts` – Figurenaufbau (`FigurBuilder`), Prüfungen (`pruefeEbeneFigur`, `pruefeNetz` mit Faltsimulation), Schrägbildgeometrie; exportiert über `src/math/index.ts`.
- `src/math/generators/geo01.ts` … `geo09.ts` mit Helfern (`geoHelpers.ts`, `geoFiguren.ts`, `geoViereck.ts`, `geoTripel.ts`); `registry.ts` registriert 19 Familien.
- `src/geometry/svgRenderer.ts` – `renderFigure(figur, { id })` erzeugt reines SVG (keine Skripte, keine externen Ressourcen). `src/geometry/report.ts` – Abnahmebericht (`baueAbnahmebericht`). **Build-Trennung:** weder Renderer noch Bericht werden von `src/main.ts`, den Szenen oder dem HUD importiert und sind damit nicht im Produktionsbuild (geprüft, siehe TESTING.md).
- `docs/abnahme/P2.2.3-geometrie-vorschau.html` – statische Beispielvorschau zur fachlichen Abnahme (aus dem Code erzeugt, vom Test `tests/unit/geometry-report.test.ts` auf Aktualität geprüft; Neuerzeugung mit `GMA_WRITE_REPORT=1 npx vitest run tests/unit/geometry-report.test.ts`).
- `scripts/geometry-visual-check.mjs` – Chromium-Sichtprüfung der Beispielabbildungen (nicht Teil der CI).

Keine Änderungen an Welt, Eingabe, Fahrzeugen, HUD, Szenen, Missionssystem oder Speicherung; Einbindung der Abbildungen in das Aufgabenoverlay ist Teil von P2.3.

## Stand Phase 2.2 – P2.2.4 Terme und Gleichungen (05.12.2026, 0.7.0-prototype)
Erweiterung des Moduls `src/math/` (Phaser- und DOM-unabhängig, keine Spielintegration):
- `src/math/generators/linTerm.ts` – kleine strukturierte Linearform { a, b } (exakt rational, keine allgemeine Algebraengine, kein eval).
- `src/math/generators/alg01.ts` – M06-ALG-01 Terme und Termwerte (number/single_choice, Wertetabellen nach dem `tabelle`-Vertrag).
- `src/math/generators/alg02.ts` – M06-ALG-02 Termumformungen und Termäquivalenz (ausschließlich Single Choice, strukturelle Normalformprüfung).
- `src/math/generators/alg03.ts` – M06-ALG-03 Gleichungen und Sachaufgaben: formale Äquivalenzumformungen (Umformungsstrich) nur bei x + b = c und a · x = c (a ≠ 0); mehrschrittige Formen a·x + b = c ausschließlich rückwärts; Grundmengen ℕ (ohne null), ℤ, ℚ; leere Lösungsmengen als Single Choice; strukturierte Metadaten `params.grundmenge`, `params.loesungsmenge` ('wert': Anzeige „L = { Eingabefeld }“, nur Werteingabe; 'leer': L = ∅).
- `src/math/types.ts` – `AnswerChoice.formula` (optional, rückwärtskompatibel; Renderer-Vertrag für P2.3 dokumentiert); `fingerprint.ts` hasst die Formel nur bei Vorhandensein (alle bisherigen Fingerprints unverändert).
- `registry.ts` registriert 22 Familien; Abnahmebeispiele unter `docs/abnahme/P2.2.4-terme-gleichungen.md`.

Keine Änderungen an Welt, Eingabe, Fahrzeugen, HUD, Szenen, Missionssystem oder Speicherung; keine neuen Abhängigkeiten.

## Stand Phase 2.2 – P2.2.5 Teil A Direkte Proportionalität (06.12.2026, 0.7.3-prototype)
Zwei Familien (M06-PROP-01/02, Thema `RS-M6-LB6`, Jahrgangsstufe 6, Profil „alle“, ohne Taschenrechner); Teil B (M06-PROP-03 Prozentrechnung) folgt auf demselben Branch.

- **Neue Abbildungsart `zuordnungsgraph`** in `TaskFigure` (`src/math/types.ts`): x- und y-Achse mit Bezeichnung, Einheit, Höchstwert und Anzahl der Abschnitte; Teilgraphen mit Kennung (A–D), Punkten (x, y, Kennzeichen, gesucht) und der Verbindungsart `ursprungshalbgerade` / `gerade` / `keine` sowie dem y-Achsenabschnitt. Vollständig aus den Aufgabenparametern abgeleitet, JSON-kompatibel, ohne Renderer-Logik. `src/math/types.ts` bleibt frei von Phaser-, DOM- und Rendererbezügen.
- **Datenprüfung `src/math/zuordnung.ts`**: `pruefeZuordnungsFigur` prüft Achsen (positiver Höchstwert, 2–10 Abschnitte, endlicher Teilungsschritt, ausreichender Platz für die Teilstrich-Beschriftung), Punktlagen innerhalb der Achsen, dass eine Ursprungshalbgerade wirklich durch den Ursprung geht und alle Punkte quotientengleich sind, dass eine Gerade einen Achsenabschnitt ≠ 0 hat und alle Punkte auf ihr liegen, dass diskrete Punktfolgen keine doppelten x-Werte haben und dass höchstens eine gesuchte Stelle je Abbildung existiert. `ursprungsHalbgeradeFaktor` liefert den Proportionalitätsfaktor oder `null`; bei x = 0 wird kein Quotient gebildet.
- **SVG-Renderer minimal erweitert** (`src/geometry/svgRenderer.ts`, Funktion `renderZuordnungsgraph`): Achsenkreuz mit Pfeilspitzen, mathematisch geteilten Achsen (jeder Teilstrich trägt seinen echten Wert), Ursprung O, optionalem Hilfsgitter, Teilgraphen mit unterschiedlichen Strichmustern und Kennungen A–D. Gesuchte Stellen erscheinen als Fragezeichen mit gestrichelter senkrechter Hilfslinie; der gesuchte y-Wert steht nirgends im Bild. Beschriftungen werden kollisionsfrei platziert und in `RenderErgebnis.beschriftungen` zurückgegeben. Keine neue Bibliothek, keine allgemeine Funktionsplotter-Engine.
- **Unverändert:** bestehende Abbildungsarten (`teilflaechen-raster`, `tabelle`, `ebene-figur`, `schraegbild`), Geometrie-Renderer, Algebra-Generatoren und alle bisherigen Fingerprints (330 Stichproben gegen den Stand von `main` geprüft). Die Abbildungen sind nicht in das Spiel eingebunden und nicht Teil des Produktionsbuilds (Build-Trennung unverändert; `npm run build` prüft weiterhin, dass `dist` keine Testschnittstelle enthält).

## Stand Phase 2.2 – P2.2.5 Teil B Prozentrechnung (06.12.2026, 0.8.0-prototype) (historischer Stand; Datumsbereinigung: Commit a050ce0 vom 06.12.2026, Merge PR #9 am 06.12.2026)
Dritte Familie des Lernbereichs 6 (M06-PROP-03, Thema `RS-M6-LB6`, Jahrgangsstufe 6, Profil „alle“, ohne Taschenrechner). Teil A (M06-PROP-01/02) bleibt unverändert; die Fingerprints der Teil-A-Beispiele im Abnahmebericht sind identisch.

- **Neue Abbildungsart `prozentstreifen`** in `TaskFigure` (`src/math/types.ts`): Abschnitte mit exaktem Anteil (`Rational`), sichtbarer Beschriftung und der Markierung `gesucht`; Gesamtbeschriftung („100 % ≙ 240,00 €“ bzw. „100 % ≙ ?“) und die Darstellung `massstaeblich` oder `schematisch`. Der Gesamtstreifen entspricht immer 100 %; die Summe der Anteile ist exakt 1. Vollständig aus den Aufgabenparametern abgeleitet, JSON-kompatibel, ohne Renderer-Logik.
- **Datenprüfung `src/math/prozent.ts`**: `pruefeProzentstreifenFigur` prüft 1–6 Abschnitte, positive Anteile ≤ 1, die exakte Summe 1, genau eine Markierung der gesuchten Größe (entweder ein Abschnitt mit „?“ oder die Gesamtbeschriftung mit „?“), dass jede Prozentangabe in einer Abschnittsbeschriftung zum Anteil passt, dass Beschriftungen nicht breiter als der Streifen sind und dass ein maßstäblicher Streifen mit gesuchtem Abschnitt dessen Prozentangabe zeigt (sonst würde die Fläche die Lösung verraten). Layoutmaße (Breite 300 px, Höhe 36 px, Schrift 13 px) liegen hier, damit Prüfung und Zeichnung nicht auseinanderlaufen.
- **SVG-Renderer minimal erweitert** (`src/geometry/svgRenderer.ts`, Funktion `renderProzentstreifen`): Rechtecke je Abschnitt (maßstäblich proportional, schematisch gleich breit), gestrichelter Rand und abweichende Füllung für den gesuchten Abschnitt, Beschriftung unter dem Streifen mit zeilenweiser Kollisionsvermeidung und Begrenzung auf die Streifenbreite, Gesamtbeschriftung darunter, bei schematischer Darstellung der sichtbare Zusatz „schematisch (nicht maßstäblich)“. Die Beschriftungen werden in `RenderErgebnis.beschriftungen` zurückgegeben und im Test gegen Überlappung und Überstand geprüft. Keine neue Bibliothek, keine Funktionsplotter-Engine.
- **Arithmetik:** ausschließlich exakte rationale Rechnung (`src/math/rational.ts`), keine Gleitkomma-Rundung; Geldbeträge centgenau, diskrete Anzahlen ganzzahlig, Prozentzahlen ganzzahlig. Prozent-Dreisatzzeilen nutzen das amtliche Schema `100 % ≙ Grundwert`, `1 % ≙ …`, `p % ≙ Prozentwert` (GI 6, S. 23); wo der 1-%-Schritt nicht exakt darstellbar ist, wird eine exakte Gleichungskette `Grundwert · p : 100 = Prozentwert` verwendet.
- **Unverändert:** bestehende Abbildungsarten, Geometrie-, Algebra- und Teil-A-Generatoren, Spielwelt, Eingabe, HUD, Missionssystem, Speicherung; keine neue Abhängigkeit. Die Abbildungen bleiben aus dem Produktionsbuild ausgeschlossen (`npm run build` prüft weiterhin, dass `dist` keine Testschnittstelle enthält).

## Stand Phase 2.3 – P2.3.1-A Missionsdaten und Zustandsmodell (06.12.2026, 0.8.3-prototype unverändert)
Neues Modul `src/missions/` (Branch `feature/p2-3-missions`, nicht gemergt; Phaser- und DOM-unabhängig, kein Spielcode importiert es):
- `types.ts` – `MissionDefinition` (ID, Typ `math_challenge`, Anbieter-ID, Thema oder null, Aufgabenanzahl, Stufe, zulässige Generator-IDs, `distinctGenerators`), `MissionState` (`idle` | `active` | `completed`), `ActiveMission` (Missions-ID, unveränderliche Aufgabenfolge aus `MathTask`, `currentIndex`), `TaskProgress` (Ergebnis `open`/`solved`/`skipped`, Hilfestufe 0–3, fachliche Fehlversuche, `needs_form`-Eingaben) und `MissionStatistics` (nur Typ).
- `definitions.ts` – die beiden Challenges aus D24: `mission-lehrkraft-01-brueche` (`lehrkraft-01`, RS-M6-LB1, M06-FRAC-01/02) und `mission-terminal-01-gemischt` (`terminal-01`, 25 freigegebene Familien, fünf verschiedene); jeweils fünf Aufgaben auf Stufe 1.
- `state.ts` – reine Übergänge `acceptMission` (idle → active, prüft die übergebene Aufgabenfolge mit `checkTaskSequence`), `completeMission` (active → completed, alle Aufgaben bearbeitet; historisch – seit P2.3.1.1 intern, Abschluss nur über `nextTask`), `abandonMission` (active → idle), `returnToWorld` (completed → idle). Ungültige Übergänge werfen einen Fehler.

Alle Daten sind JSON-kompatibel; es gibt keine Speicherung (Neuladen verwirft die Mission). Aufgabenerzeugung, Antwortverarbeitung, Hilfe/Skip, Statistikberechnung und UI folgen in den Schritten B–E (Entscheidungen T117–T120).

**P2.3.1-B:** `src/missions/generation.ts` – `generateMissionTasks(definition, missionSeed)` erzeugt die vollständige Aufgabenfolge (reine Funktion über `generateTask`, Missionsseed vom Aufrufer; Fehler als `MissionGenerationError`, nie eine Teilfolge). Die Folge erfüllt `checkTaskSequence` und damit `acceptMission`. Aufgaben werden ausschließlich in fester Reihenfolge bearbeitet (O17, entschieden). Entscheidungen T121–T123.

**P2.3.1-C:** `src/missions/state.ts` – `submitAnswer(state, input)` verarbeitet eine Antwort auf die aktuelle offene Aufgabe (Validierung nur über `src/math/validation.ts`) und liefert neuen Zustand plus `ValidationResult`; `missionStatistics(mission)` leitet `MissionStatistics` aus den Bearbeitungszuständen ab. Beide sind reine Funktionen; kein automatischer Aufgabenwechsel. Entscheidungen T124–T126.

**P2.3.1-D/E/F – Öffentliche Schnittstelle von `src/missions` (alle reinen Funktionen, JSON-kompatible Daten, kein Phaser/DOM):**
- Daten: `missionDefinitions`, `getMissionDefinition(id)`, Typen `MissionDefinition`, `MissionState`, `ActiveMission`, `MissionTask`, `TaskProgress`, `HelpLevel`, `TaskResult`, `MissionStatistics`.
- Erzeugung: `generateMissionTasks(definition, missionSeed)`, `maxMissionSeedLength(definition)` (199 Zeichen), `MissionGenerationError` (Gründe `invalid_definition`, `invalid_seed`, `space_exhausted`, `generator_failed`, `invalid_sequence`), `MAX_ATTEMPTS_PER_TASK`. `completeMission` ist intern (nur über `nextTask`).
- Zustand: `IDLE`, `checkTaskSequence`, `acceptMission`, `submitAnswer`, `requestHelp`, `skipTask`, `nextTask`, `abandonMission`, `returnToWorld`, `missionStatistics`.

| Übergang | Voraussetzung | Wirkung |
|---|---|---|
| `acceptMission` | `idle`; gültige Aufgabenfolge | → `active`, Index 0 |
| `submitAnswer` | `active`, aktuelle Aufgabe offen, Hilfestufe < 3 | correct → `solved`; sonst Zähler (incorrect/needs_form) bzw. unverändert (invalid_input) |
| `requestHelp` | `active`, aktuelle Aufgabe offen, Stufe < 3 | Stufe +1 |
| `skipTask` | `active`, aktuelle Aufgabe offen, Stufe 3 | `skipped` |
| `nextTask` | `active`, aktuelle Aufgabe `solved`/`skipped` | Index +1, nach der letzten Aufgabe → `completed` |
| `abandonMission` | `active` | → `idle` (alles verworfen, keine Strafe) |
| `returnToWorld` | `completed` | → `idle` |

Unzulässige Aufrufe werfen einen Fehler und lassen den Zustand unverändert. Statistikregeln: Hilfestufe 3 und bearbeitet → mit Musterlösung; `solved` ohne Hilfe → selbstständig (Erstversuch ohne Fehlversuche und Formkorrekturen); `solved` mit Hilfe 1/2 → mit Hilfe; offene und ohne Musterlösung übersprungene Aufgaben zählen nirgends. Entscheidungen T127–T130.

## Stand Phase 2.3 – P2.3.2 Aufgabenoverlay (07.12.2026, 0.8.3-prototype unverändert; nicht unabhängig freigegeben, nicht integriert)
`src/ui/taskOverlay/` (DOM, kein Framework): `overlay.ts` (Klasse `TaskOverlay`), `overlay.css`, `math.ts` (KaTeX-Kapsel), `figure.ts` (nutzt den bestehenden SVG-Renderer), `answer.ts` (Eingabezustand, Metadaten, Tastenzuordnung), `dom.ts`. Das Overlay hält den `MissionState`, ruft nur Funktionen aus `src/missions` auf und ändert weder GameCore, GameScene, HUD noch Generatoren/Validierung.
- **Schnittstelle für P2.3.3:** `new TaskOverlay({ parent?, onAbandoned(state), onReturnToWorld(state), onStateChange(state) })`; `open(state: MissionState, title: string)` (erwartet `active`), `close()`, `getState()`, `getRoot()`, `isOpen`. Nach bestätigtem Abbruch bzw. „Weiterspielen“ wird das Overlay geschlossen und der Zustand `idle` gemeldet.
- **KaTeX 0.19.1** (lokal, exakt gepinnt; Begründung T134). Schriften/CSS nur im Overlay-Chunk.
- **Anzeigevertrag:** Einheit, Maßstab (`1 : ?` / `? : 1`), Lösungsmenge `L = { … }`, Grundmenge, Euro/Prozent stammen aus `task.params` (T136). **Eingabevertrag:** number (Dezimalkomma, Minus), fraction (Zähler/Nenner), single_choice (Antwort-ID); Serialisierung wie `validateAnswer` erwartet.
- **Build-Trennung:** `overlay-test.html` und `src/testing/overlayTest.ts` nur mit `vite build --mode e2e` (`dist-e2e`, Port 4174) bzw. Dev-Server; Produktionsbuild (`dist`, Port 4173) enthält sie nicht (Prüfung in `verify-prod-build.mjs` und `prod.spec.ts`). Testansicht: `overlay-test.html?mode=task|mission-lehrkraft-01-brueche|mission-terminal-01-gemischt&generator=<ID>&level=1..3&seed=<Seed>`.
- **Darstellung (P2.3.2.1):** Auswahlantworten nach `choiceMode(generatorId, variant)` (T141(b)); Antwortfeld und Rückmeldung im unten haftenden Bereich `data-ov="dock"` der Aufgabenspalte; Enter-Autorepeat wird zentral verworfen; Sachgleichungen: Beschriftung „Maßzahl in …“, `L`/`G` getrennt; der Renderer übergibt TeX unverändert an KaTeX (Prozentzeichen im Datenvertrag als `\text{\%}`, T141(a)). P2.3.2.1: implementiert, bereit zur unabhängigen Nachprüfung.
- **Bekannte Grenzen:** beim Öffnen werden gehaltene Spieltasten nicht freigegeben (P2.3.3 muss Eingabe zurücksetzen und pausieren); der `event.detail > 1`-Schutz der Schaltflächen ist auf einem echten iPad ungeprüft; neue Single-Choice-Varianten benötigen einen Eintrag in `choiceMode`; ohne Eintrag gilt die familienweite Vorgabe (M06-ALG-01/ALG-03/PROP-02: Formel, M06-ALG-02 und M06-PROP-01 außer bekannten Varianten sowie alle übrigen Familien: Text; fehlende Formel → Text).

## Stand Phase 2.3 – P2.3.3-A Missionsangebot und Annahme (07.12.2026, Zwischenstand, 0.8.3-prototype unverändert)
- `src/missions/controller.ts`: `MissionController` ist der einzige Besitzer des `MissionState` (`state`), ohne Phaser/DOM. `accept(providerId)` (atomar, synchron), `onAccepted(listener)` (Ereignis `{ providerId, definition, seed, mission }`), `update(state)` (Paket B, nur aus `active`/`completed`), `getOffer(providerId)`. Seed: 128 Bit `crypto.getRandomValues` → 32 Hexzeichen (T147).
- Erzeugt in `createApp`, an `GameScene` und `Hud` übergeben (`AppInstance.missions`). Der Hud zeigt das Angebot und löst `accept` nur über die Schaltfläche „Annehmen“ aus.
- Übergabe an Paket B: siehe DECISIONS.md T149 (Overlay öffnen mit `controller.state`, Rückmeldungen per `update`). Noch keine Spielpause für das Overlay, kein Overlay-Aufruf.

## Stand Phase 2.3 – P2.3.3-B Overlay-Anbindung (07.12.2026, Zwischenstand, 0.8.3-prototype unverändert)
- **Overlay-Anbindung:** `Hud` besitzt genau eine `TaskOverlay`-Instanz (Elternelement: HUD-Wurzel, `pointer-events: auto`). Nach erfolgreicher `MissionController.accept` ruft `Hud.openMissionOverlay` `open(missions.state, definition.title)` auf; die fünf vorab erzeugten Aufgaben werden unverändert übernommen, keine erneute Generierung/Validierung.
- **Zustandsverantwortung:** `MissionController` bleibt einziger Besitzer des `MissionState`; `TaskOverlay.onStateChange` → `missions.update(state)`. Das Overlay hält nur eine Arbeitskopie.
- **Pauseverantwortung:** unverändert beim HUD (`paused`, `InputState.setLocked`, `onPauseChange` → `GameScene.paused`). Der Übergang Dialog → Overlay ruft weder `setPaused` noch `onPauseChange` auf; `paused` bleibt durchgehend `true`. `setPaused()` und Escape sind bei offenem Overlay wirkungslos; die Sichtbarkeitslogik (`setPaused(true)`) ist dadurch ein No-op.
- **Eingabe-Reset:** `InputState.setLocked(true)` (setzt Tastatur, Joystick, Touch, L/P, Flanken zurück; Sperre ignoriert danach neue Eingaben unabhängig vom DOM-Fokus). Die Sicherheit beruht auf Pause + Sperre + Reset, nicht auf `stopPropagation`.
- **Hintergrund:** alle HUD-Elemente außer dem Overlay sind `inert`; der Anbieterdialog wird ausgeblendet.
- **Schnittstelle für Paket C:** `Hud.closeOverlay()` (gibt Pause, Sperre, Inert und Fokus frei) hängt vorläufig an `onAbandoned`/`onReturnToWorld`, damit die Welt nie dauerhaft eingefroren bleibt; Paket C ergänzt Rückkehrdetails (Rückmeldung, Fokus, Position). `Hud.isMissionOverlayOpen`; Testschnittstelle `snapshot().mission`, `failGeneration()` (nur E2E-Build).

## Stand Phase 2.3 – P2.3.3-C Missionslebenszyklus (07.12.2026, Zwischenstand, 0.8.3-prototype unverändert)
- **Lebenszyklus:** Angebot → `accept` (Seed, Aufgaben, `active`) → Overlay (Pause, Eingabesperre) → fünf Aufgaben → „Weiter“ → Abschlussübersicht im Overlay (`completed`, Statistik aus `missionStatistics`) → „Weiterspielen“ (`returnToWorld` → `idle`) bzw. Abbruch mit Sicherheitsabfrage (`abandonMission` → `idle`) → Overlay schließt sich → `onReturnToWorld`/`onAbandoned` → `Hud.returnToWorld()`.
- **Gemeinsame Rückkehr:** `Hud.returnToWorld()` (nur wirksam bei Pause, geschlossenem Overlay und `idle`; doppelte Rückrufe sind wirkungslos) ruft `closeOverlay()`: Pause aus, `InputState.setLocked(false)` (setzt Tastatur, Joystick, Touch, L/P, Flanken zurück), Inert entfernt, Fokus zurück. Position, Ausrichtung und Spielobjekte werden nicht berührt; der Anbieterdialog öffnet sich nicht erneut.
- **Wiederholbarkeit:** `accept` ist nur aus `idle` möglich und vergibt je Annahme einen neuen Seed; kein Zähler, keine Sperre, kein Limit.
- Pausegründe: Menü, Anbieterdialog und Missionsoverlay teilen den einen HUD-Mechanismus und schließen sich gegenseitig aus; ein Abschluss/Abbruch gibt nur die Pause der Mission frei.

## Stand Phase 2.3 – Gesamtüberblick P2.3.3 (07.12.2026, 0.9.0-prototype, bereit zur unabhängigen Prüfung)
- **Zustandsverantwortung:** `MissionController` besitzt den `MissionState`; das Overlay meldet Änderungen (`onStateChange`), das HUD verdrahtet. **Pause und Eingabesperre:** nur `Hud` (`paused`, `InputState.setLocked`), durchgehend vom Anbieterdialog bis zur Rückkehr. **Seed:** 128 Bit `crypto.getRandomValues` je Annahme. **Anbieterzuordnung:** `MissionDefinition.providerId`.
- **Lebenszyklus:** siehe P2.3.3-B/C oben. Reload verwirft die Mission (keine Persistenz).
- **Bekannte Einschränkungen:** kein physischer iPad-Test; ASCII-Minuszeichen in älteren Generatorfamilien; Fokusziel nach der Rückkehr ist das zuvor fokussierte Element; Missionsfortschritt, XP, Ränge nicht vorhanden.

## Stand P2.3.3.1 (07.12.2026, 0.9.0-prototype unverändert)
- `MissionController.accept` erzeugt den Seed innerhalb des Fehlerpfads (Fehler → `generation_failed`, Zustand `idle`). `InputState`-Quellen (`VirtualJoystick`, `ActionButton`) geben beim Reset ein bestehendes Pointer-Capture frei (`freeCapture`). Die Fokusfalle des HUD berücksichtigt nur sichtbare Elemente; nach fehlgeschlagenem Overlay-Aufbau wird der Dialog samt Inert-Zustand der übrigen HUD-Elemente wiederhergestellt. Keine neuen Schnittstellen.

## CI/CD (Stand 10.12.2026, CI-01 bis CI-12, Korrekturen B01–B04)
`ci.yml`: `classify` → technische Jobs (nur bei vollständiger Prüfung) → `CI-Ergebnis`; Klassifizierung aus der Basisrevision mit streng geprüften GitHub-Metadaten und Raw-Diff, `main` immer vollständig (unmittelbar `mode=full`), Concurrency je PR bzw. je Commit. **Der Dokumentations-Schnellpfad ist aktiv** (`GMA_CI_DOCS_FAST: 'true'`, Aktivierungs-PR #27 gemergt; Ruleset-Umstellung am 10.12.2026 verifiziert; zuvor galt `'false'` als Migrationsschutz B01). `pages.yml` (manuell, Gate, Build, Freigabe im Environment) ist unverändert; das Gate verlangt sechs Pflicht-Jobs. Entscheidungen und Invarianten: `DECISIONS.md`, Ablauf, Migration und offene Prüfungen: `TESTING.md`. Stand 11.12.2026: Die CI/CD-Optimierung ist betrieblich freigegeben (technische Gesamtabnahme APPROVED WITH LIMITATIONS, `main` @ `2c7bfce` geprüft und veröffentlicht); offen bleibt der Nachweis IT-08b (Isolation PR-CI gegenüber Pages). Die Architektur der Workflows ist unverändert.


## Kartenarchitektur (Stand 11.12.2026, ZH-01 bis ZH-06, Paket 1; nicht unabhängig freigegeben)
- **Quelle und Ableitungen:** `src/world/spec/` – `WorldSpecV2` (JSON, `schemaVersion: 2`) → `analyzeWorldSpec` (Schema, IDs, Weltgrenzen, Straßenklassen/-breiten, Referenzen, Spawns je Kanal, Wendeflächen, Rasterhinweise) → `deriveGeometry` (Straßenflächen, Gehwege, Poller und Sperrlinien, Collider je Kanal) → `deriveV1View` (`MapData` für `GameCore`, Minimap, HUD) und `deriveRenderModel` (rendererunabhängiges Darstellungsmodell). `loadWorld` wählt anhand von `schemaVersion` zwischen v2-Compiler und dem unveränderten v1-Pfad (`buildWorldMap`, Diedorf).
- **Kollision:** `Colliders = Rect[] | ColliderSet`. `WorldMap` führt `colliders` (Kanal „beide“), `playerColliders` und `vehicleColliders`. `GameCore` verwendet je Abfrage den passenden Kanal. Der Spatial Index (`GridColliderSet`, 64 px) liefert Kandidaten stets in Originalreihenfolge; die Auflösung ist durch eine Verifikationsschleife äquivalent zur linearen Iteration.
- **Darstellung:** Karten mit `renderModel` nutzen `ChunkRenderer` (`src/scenes/chunks/`: reine Mathematik und Cache-Logik `chunkMath.ts`, Zeichner `chunkPainter.ts`, Phaser-Anbindung `chunkRenderer.ts`); Diedorf nutzt weiter die Legacy-Zeichnung. Der Chunk-Renderer ist eine **Erprobung** (F3); die endgültige Rendering-Architektur ist offen. Der Cache meldet neben `peakResident` auch den ungedeckelten Bedarf (`peakWanted`, `peakVisible`) und die tatsächliche Spitze gleichzeitig vorhandener Texturen einschließlich der Allokation vor der Verdrängung (`peakBeforeEviction`, `peakLiveTextures`). Phaser-Audio ist vorläufig deaktiviert (`audio.noAudio` in `src/app.ts`), bis eine Audioimplementierung beauftragt wird.
- **Kartenwahl:** `src/world/maps/index.ts` (`selectMap`). Der öffentliche Build wertet keinen URL-Parameter aus und lädt `DEFAULT_MAP_KEY` (`zahlenheim` seit Paket 2, F1-neu; Diedorf nur interne Testfixture). `?welt=` und synthetische Testwelten gibt es nur im E2E-Build (`__GMA_E2E__`).
- **Zahlenheim-Quelle (Paket 2):** `src/world/maps/zahlenheim/` baut eine einzige `WorldSpecV2` aus Teilmodulen (`gelaende.ts`, `strassen.ts`, `plaetze.ts`, `grundstuecke.ts`, `verkehr.ts`, Hilfen in `kit.ts`, Zusammenbau in `index.ts`); alle Darstellungs- und Kollisionsdaten werden daraus abgeleitet. Das Format kennt zusätzlich Grundstücke (`lots`), Geländeoberflächen und Platzoberflächen. Der Gesamtplan (`analysis/planSvg.ts`) wird aus denselben Daten erzeugt.
- **Zahlenheim-Bebauung (Paket 3):** `bebauung.ts` legt auf jedem Grundstück ein Gebäude mit semantischen Daten an (`buildings[].style`: Modul, Dachform, Farben, Gebäudeteile, Details, Beschriftung); der Grundriss entspricht dem Grundstück, sodass die Kollisionsgeometrie unverändert bleibt. `ausstattung.ts` erzeugt die rein darstellende Ausstattung (`decorations`, Kanal `keiner`), `orte.ts` die Ortsangaben (`places`: Lehrkraftstandorte, besondere Orte, Entdeckungsorte). Die Darstellung entsteht in `src/world/spec/buildingPaint.ts` (Dächer, Details, Ausstattung, Ortsmarkierungen, Sport- und Freibadmarkierungen) und wird über `deriveRenderModel` in das `RenderModel` übernommen (Schichten `detail`, `marker`; Elemente `poly`, `label`).
- **Analyse:** `src/world/analysis/` (nur Tests/Messungen, nicht im Spielbundle).
- **Lehrkräfte Zahlenheim (ZH-20, Branch `feature/zahlenheim-characters`, nicht gemergt):** Der weltunabhängige Charakterkatalog `src/characters/` (acht Lehrkräfte, ohne Koordinaten und ohne Spezialgebiete) und die Orte der Art `lehrkraft` (`places`, einzige Positionsquelle) ergeben beim Kompilieren (`compileWorldSpec(raw, { characters })`, `src/world/spec/teachers.ts`) je einen `Provider` in der v1-Sicht (`MapData.providers`: `kind: 'teacher'`, `id` = `ref`, ohne Angebot, `concealed: true`). GameCore, HUD, Minimap und Analyse nutzen unverändert `map.data.providers`; `Provider.offer` ist optional. Seit ZH-21 gilt `GameCore.isRevealed(provider)` (`!concealed` oder erstes Gespräch geführt, nur Lesezustand, ohne Einfluss auf Ansprechbarkeit und Interaktionsziel); die Minimap zeichnet nur aufgedeckte Anbieter, die Diedorf-Fixture bleibt unverändert sichtbar. Figuren in der Szene und das Entfernen der gebackenen Marker (ZH-22) sowie die Fahrzeugkollision (ZH-23) sind **nicht implementiert**; Konzept: `INTEGRATION_LEHRKRAEFTE.md`.
- **Erweiterbarkeit (technisch vorbereitet, nicht implementiert):** Lehrkräfte/Anbieter, Parkplätze und Fahrzeugspawns sind in der Spec vorgesehen; Entdeckungsorte, Verkehr und Fußgängerrouten sind noch nicht modelliert und brauchen die jeweilige konzeptionelle Freigabe.
