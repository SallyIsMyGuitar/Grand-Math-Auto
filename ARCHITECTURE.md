# Technische Architektur
Aufbau des Codes auf `main`. Konzept: `GDD.md`; Spielsystem, Missionen, Gebäude und lebendige Welt sind in ihren Teildokumenten genauer beschrieben.

## Stack
Phaser, TypeScript (strict), Vite, HTML/CSS, KaTeX, SVG, Vitest, Playwright, GitHub Actions und Pages. Keine serverseitige Logik, keine Datenbank, keine Laufzeit-KI. Assets werden mit dem Build ausgeliefert; keine externen CDN-Abhängigkeiten zur Laufzeit.

## Module
| Modul | Aufgabe | Grenze |
|---|---|---|
| `src/world` | Kartenformat `WorldSpecV2`, Ableitung von Geometrie, Kollision und Darstellung, Kartenregister (`maps/zahlenheim`, `maps/termstadt`, `maps/achsenburg`, `maps/wurzelburg`; Baukasten `maps/stadtbau.ts`) | keine Mathematiklogik |
| `src/entities` | Spielfigur, Fahrzeugphysik (`VEHICLE_PARAMS` je Fahrzeugart) | – |
| `src/game` | `GameCore` (Simulation, Interaktion, Türen, Entdeckung), Kamera, feste Zeitschritte, Navi der Spezialmissionen (`navi.ts`, `naviWelt.ts`: Wegnetz, Route, Türwahl) | Phaser-unabhängig |
| `src/input` | Tastatur, Joystick, Touch auf gemeinsame Aktionen (`InputState`) | Reset bei Fokusverlust |
| `src/traffic` | Verkehr, Ampeln, Fußgänger, Fußball | keine Missionslogik, deterministisch |
| `src/interiors` | Katalog der betretbaren Gebäude (17 plus drei besondere Räume), Raumgestaltung je Gebäude, Türseite, Aufgaben-NPCs | – |
| `src/characters` | Lehrkräfte-Katalog, Figuren, Passantensätze | keine Koordinaten |
| `src/markt` | Verkäuferinnen und Verkäufer des Wochenmarkts | – |
| `src/missions` | Rezepte (Lehrkräfte Stufe 1–3, NPCs, Markt), Generierung, Zustandsmodell, `MissionController`, Auswertung, Spezialmissionen und Zugangsrätsel | Generatoren nur über `src/math` |
| `src/math` | Generatorregister (150 Familien), Validierung, Denkanstöße (`rueckmeldung.ts`), Rechenkern gegen Wiederholungen, Hinweise, Musterlösungen | Phaser-unabhängig |
| `src/geometry` | SVG-Abbildungen | – |
| `src/progress` | XP, Ränge, Sterne, Entdeckungen, Spielstandscode, Tab-Sicherung | keine UI-Abhängigkeit |
| `src/ui` | HUD, Minimap, Zielmarken, Dialoge, Aufgabenoverlay, Abenteuerbuch, Entdeckerkarte, Weltenauswahl | Zustand über definierte Aktionen |
| `src/scenes` | Phaser-Szene, Pixel-Art-Schicht, Chunk-Renderer, Innenraumansicht | nur Darstellung |
| `src/testing` | Testschnittstelle `window.__gma`, Testkarten und Testaufträge | nur im E2E-Build |

Grundsätze: Fachlogik als reine Funktionen, stabile IDs, Phaser-Welt und DOM-Overlay getrennt, ein zentraler Pausezustand hält die Welt hinter Dialogen, Buch und Menü an.

Zeichenaufwand und Speicher (ST-1): Neue `Graphics` oder Container in der Welt mit `nurImAusschnitt` (`src/scenes/sichtpruefung.ts`) anmelden, zur Laufzeit gemalte Texturen über `canvasTextur`/`ausCanvas` (`src/scenes/canvasTextur.ts`) anlegen statt über `textures.createCanvas`. `src/ui/stillstand.ts` erkennt ein stehengebliebenes Spiel (ST-2).

Laden (LB-1): Im Build ersetzt `scripts/viteLadeanzeige.ts` das Modul-Skript in `index.html` durch ein kurzes Skript, das die Programmdateien mit `fetch` liest, den Balken in `#laden` nach Bytes füllt und das Modul danach aus dem Browser-Cache startet. Das `load`-Ereignis der Seite kommt deshalb vor dem Programmstart; Tests warten auf die Weltenauswahl. Beim Betreten einer Welt meldet `GameScene` den Fortschritt über `LadeMeldung` an `src/ui/ladebildschirm.ts`.

Ton (TO-1, TO-4): `src/ton` erzeugt alle Geräusche mit der Web-Audio-Schnittstelle, ohne Klangdateien und unabhängig von Phaser. `klaenge.ts` enthält Namen und Rangfolge, `geraeusche/` berechnet die Klänge, `tonwerk.ts` gibt sie aus (Busse für Bedienung und Welt, Richtung, Nachhall). `schauplatz.ts` bestimmt Untergrund und Klangquellen aus der Karte, `umgebung.ts` und `motor.ts` steuern Ortsgeräusche und Fahrzeuge. `anbindung.ts` hört auf Simulationsschritt, Missionen, Fortschritt und `core.klang`, `bedienung.ts` enthält die Schalter, `einstellungen.ts` die Ablage im Tab (Vorgabe aus, TO-5). Musik (TO-2, TO-3): `partituren.ts` enthält die Stücke als Noten und Schlagraster, `satz.ts` liest sie und setzt die Akkorde aus, `klangerzeuger.ts` berechnet die Instrumente, `mischpult.ts` mischt sie in Stereo mit Hall, Echo und Kompressor. Diese vier Dateien und `geraeusche/` sind reine Rechnung ohne Web Audio und laufen in `tonWorker.ts` (im Programm enthalten, keine eigene Datei; Aufruf über `rechenwerk.ts`). Die Geräusche belegen rund 32 MB Arbeitsspeicher. `musik.ts` spielt das Ergebnis als Schleife (rund 20 MB Arbeitsspeicher, immer nur ein Stück). Geräusche und Musik teilen sich den AudioContext in `ausgabe.ts` (einer je Seite, erst nach der ersten Bedienung). Steht die Simulation, verstummt der Motor von selbst.

## Karten

- **Quelle und Ableitungen:** `src/world/spec/` – `WorldSpecV2` (JSON, `schemaVersion: 2`) → `analyzeWorldSpec` (Schema, IDs, Weltgrenzen, Straßenklassen/-breiten, Referenzen, Spawns je Kanal, Wendeflächen, Rasterhinweise) → `deriveGeometry` (Straßenflächen, Gehwege, Poller und Sperrlinien, Collider je Kanal) → `deriveV1View` (`MapData` für `GameCore`, Minimap, HUD) und `deriveRenderModel` (rendererunabhängiges Darstellungsmodell). `loadWorld` wählt anhand von `schemaVersion` zwischen v2-Compiler und dem unveränderten v1-Pfad (`buildWorldMap`, Diedorf).
- **Kollision:** `Colliders = Rect[] | ColliderSet`. `WorldMap` führt `colliders` (Kanal „beide“), `playerColliders` und `vehicleColliders`. `GameCore` verwendet je Abfrage den passenden Kanal. Der Spatial Index (`GridColliderSet`, 64 px) liefert Kandidaten stets in Originalreihenfolge; die Auflösung ist durch eine Verifikationsschleife äquivalent zur linearen Iteration.
- **Darstellung:** Karten mit `renderModel` nutzen `ChunkRenderer` (`src/scenes/chunks/`: reine Mathematik und Cache-Logik `chunkMath.ts`, Zeichner `chunkPainter.ts`, Phaser-Anbindung `chunkRenderer.ts`); die Diedorf-Testfixture nutzt die einfache Zeichnung. Der Cache meldet neben `peakResident` auch den ungedeckelten Bedarf (`peakWanted`, `peakVisible`) und die tatsächliche Spitze gleichzeitig vorhandener Texturen einschließlich der Allokation vor der Verdrängung (`peakBeforeEviction`, `peakLiveTextures`). Phaser-Audio ist vorläufig deaktiviert (`audio.noAudio` in `src/app.ts`), bis eine Audioimplementierung beauftragt wird.
- **Kartenwahl:** `src/world/maps/index.ts` (`selectMap`). Der öffentliche Build wertet keinen URL-Parameter aus und lädt `DEFAULT_MAP_KEY` (`zahlenheim`; Diedorf ist nur interne Testfixture). `?welt=` und synthetische Testwelten gibt es nur im E2E-Build (`__GMA_E2E__`).
- **Zahlenheim-Quelle:** `src/world/maps/zahlenheim/` baut eine einzige `WorldSpecV2` aus Teilmodulen (`gelaende.ts`, `strassen.ts`, `plaetze.ts`, `grundstuecke.ts`, `verkehr.ts`, Hilfen in `kit.ts`, Zusammenbau in `index.ts`); alle Darstellungs- und Kollisionsdaten werden daraus abgeleitet. Das Format kennt zusätzlich Grundstücke (`lots`), Geländeoberflächen und Platzoberflächen. Der Gesamtplan (`analysis/planSvg.ts`) wird aus denselben Daten erzeugt.
- **Zahlenheim-Bebauung:** `bebauung.ts` legt auf jedem Grundstück ein Gebäude mit semantischen Daten an (`buildings[].style`: Modul, Dachform, Farben, Gebäudeteile, Details, Beschriftung); der Grundriss entspricht dem Grundstück, sodass die Kollisionsgeometrie unverändert bleibt. `ausstattung.ts` erzeugt die rein darstellende Ausstattung (`decorations`, Kanal `keiner`), `orte.ts` die Ortsangaben (`places`: Lehrkraftstandorte, besondere Orte, Entdeckungsorte). Die Darstellung entsteht in `src/world/spec/buildingPaint.ts` (Dächer, Details, Ausstattung, Ortsmarkierungen, Sport- und Freibadmarkierungen) und wird über `deriveRenderModel` in das `RenderModel` übernommen (Schichten `detail`, `marker`; Elemente `poly`, `label`).
- **Analyse:** `src/world/analysis/` (nur Tests/Messungen, nicht im Spielbundle).


## Missionen
- `types.ts`: `MissionRecipe` (ID, Typ, Anbieter-ID, Thema, Titel, Beschreibung, `stage` 1–3, `pool` aus `RecipeEntry { generatorId, generatorLevel }`, `distinctGenerators`, `offered`), `MissionDefinition = MissionRecipe + taskCount`, `MissionSize = 3 | 5 | 10`. `ActiveMission` trägt `stage`; die Größe ergibt sich aus `tasks.length`, die Rezept-ID ist `missionId`.
- `generation.ts`: Auswahl nach Aufgabentyp (Familie und Variante, AM-E1): je Aufgabe ein Typ, der im Auftrag am seltensten vorkam, aus dem am wenigsten genutzten Pooleintrag, der ihn liefern kann; erzeugt auf `generatorLevel` des Eintrags (Hybridmodell E-01). `typvorrat` bestimmt einmal je Eintrag aus festen Seeds, welche Typen er liefert. Aufgabenseed `<Missionsseed>#<Rezept-ID>#<Größe>#<Position>#<Versuch>`; `maxMissionSeedLength` aus Generatorlimit 233, ID-Länge und Größe. Die Generierung akzeptiert jede positive Anzahl (Overlay-Testansicht nutzt 1); die Größenregel 3/5/10 prüft der Controller.
- Wiederholungen (QM-E3, AM-E2, AM-E3): `rechenkern.ts` beschreibt eine Aufgabe ohne Einkleidung. Gemieden werden Rechnungen des laufenden Auftrags und der letzten 30 gestellten Aufgaben; diese merkt sich der `MissionController` im Arbeitsspeicher und übergibt sie der Generierung. Gibt der Pool keine neue Rechnung her, kommt die am längsten zurückliegende. Derselbe Typ steht nicht direkt nacheinander, solange die Mischung es zulässt.
- `state.ts`: `checkTaskSequence` prüft jede Aufgabe gegen einen Pooleintrag (Familie und Generatorniveau); `distinctGenerators` bezieht sich auf Pooleinträge.
- `src/missions/balancing.ts`: Werte (`XP_FACTOR`, `starThreshold(n) = ⌈0,8 · n⌉`). `src/missions/evaluation.ts`: `rateTask(progress)` (`first_attempt` | `after_correction` | `with_solution` | `none`), `evaluateMission(mission)` → `{ taskCount, firstAttemptCorrect, xp, starThreshold, star }`; XP = Faktor · Missionsstufe.
- `controller.ts`: `getOffers(providerId)` liefert nur Rezepte mit `offered: true`; `accept(providerId, { recipeId?, size? })`. Größe 3/5/10 und Stufe werden im Dialog gewählt; Stufe 2 und 3 werden über Sterne freigeschaltet.
- `npcRecipes.ts`, `marktRecipes.ts`: Aufträge der Aufgaben-NPCs und des Wochenmarkts (XP, kein Stern).
- `szenen/`: Einkleidung erzeugter Aufgaben passend zum Ort (`RecipeEntry.szene`, NS-1/NS-2; auch Schritte der Spezialmissionen); Generatoren bleiben unverändert.
- `kernaufgaben/`: feste Aufgaben mit den Zahlen der Handlung (QM-D1). Ein Pooleintrag mit `kern` liefert genau diese Aufgabe, die übrigen Einträge weiter Übungsaufgaben aus den Generatoren.
- `spezial.ts`, `spezialKatalog.ts`, `zugang.ts`, `ziele.ts`: Spezialmissionen als Schrittfolgen in der Welt, Zugangsrätsel, Zielmarken für Minimap und Entdeckerkarte.

## Spielstand
`src/progress` hält den Fortschritt der Sitzung außerhalb der Spielinstanz (`main.ts`), sodass er einen Neustart übersteht. Dauerhaft gesichert wird ausschließlich über den Spielstandscode (`code.ts`, kurz mit Prüfsumme); innerhalb eines Tabs zusätzlich im `sessionStorage`. Rang und Meisterabzeichen werden abgeleitet. `src/spielverdrahtung.ts` verbindet Spiellogik, Missionen, Spezialmissionen und Fortschritt ohne Phaser; `createApp` und der Durchspieltest nutzen dieselbe Verdrahtung. Details: `docs/spiel/SPIELSYSTEM.md`, `docs/betrieb/DATENSCHUTZ.md`.

## Lebendige Welt
`src/traffic/` (Phaser-unabhängig): `laneGraph.ts` leitet den Fahrspurgraphen aus `WorldSpecV2.roads` und `turnAreas` ab, `simulation.ts` (`TrafficSim`) bewegt die Fahrzeuge kinematisch entlang der Bahnen, `config.ts` hält die vorläufigen Werte. `GameCore` besitzt die Simulation (`traffic`, nur mit Option und nur für Karten mit `spec`), ruft sie am Ende jedes Simulationsschritts mit den Hindernissen (Spielfigur, Fahrzeuge, Lehrkräfte) auf und ergänzt die weichen Sperren des gesteuerten Fahrzeugs um die Hüllrechtecke der Verkehrsfahrzeuge. `GameScene` zeichnet die Verkehrsfahrzeuge. Einzelheiten: `docs/welten/LEBENDIGE_WELT.md`.

`src/traffic/walkGraph.ts` leitet das Gehwegnetz aus dem Fahrspurgraphen ab, `src/traffic/pedestrians.ts` (`PedestrianSim`) bewegt die Fußgänger (Phaser-unabhängig, deterministisch). `GameCore` besitzt die Simulation (`pedestrians`), ruft sie vor dem Verkehr auf und gibt dem Verkehr nur Fußgänger auf Überwegen als Hindernis. Die Darstellung färbt die Spielerbilder zur Laufzeit in Canvas-Texturen um (`src/scenes/pixelArt/passanten.ts`, `ensurePassantTextures`). Einzelheiten: `docs/welten/LEBENDIGE_WELT.md` Abschnitt 5.

## Veröffentlichung
Vite-Basispfad passend zum GitHub-Pages-Projektpfad. Veröffentlicht wird nur der reguläre Build (`dist/`, ohne Testschnittstelle) über den manuellen Pages-Workflow nach grüner CI. Der Workflow bestimmt die Version nach Datum (`scripts/spielversion.mjs`, VB-1) und gibt sie als `GMA_VERSION` an den Build; `version` in `package.json` hat keine Bedeutung. CI-Aufbau: `TESTING.md`.
