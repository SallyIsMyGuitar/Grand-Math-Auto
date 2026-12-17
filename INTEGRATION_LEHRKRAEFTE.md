# Integrationskonzept Lehrkräfte Zahlenheim (ZH-19)

Stand: 11.12.2026. Branch `feature/zahlenheim-characters` (entwickelt auf `main` @ `d8f50fe`, Merge von PR #34). Dieses Dokument ist das **vom Game Director freigegebene technische Integrationskonzept** (Entscheidungen G1 bis G11 mit Präzisierungen, siehe Abschnitt 6 und `DECISIONS.md`, Abschnitt „Lehrkraft-Integration Zahlenheim“). Es ist **keine Roadmap** (D25) und ändert kein Spielkonzept; Zielkonzept (`GDD.md`, `WORLD_ZAHLENHEIM.md`) und Ist-Stand sind getrennt zu lesen.

**Umsetzungsstand:** ZH-19 (Konzept) abgeschlossen; **ZH-20 bis ZH-23 implementiert und getestet** (Abschnitte 9 bis 12); ZH-24 (unabhängiges Gesamtreview) **nicht begonnen**. Kein unabhängiges Review, keine fachliche Abnahme, kein physischer iPad-Test; kein Merge, kein Deployment. Die Zwischenstände auf dem Branch sind **nicht deploybar**: Nach ZH-20 sind die Lehrkräfte bereits Anbieter (ansprechbar, in Minimap und Szene als Standardanbieter gezeichnet), die Minimap-Sichtbarkeit gilt seit ZH-21, die Figuren und das Entfernen der gebackenen Marker gelten seit ZH-22. Merge erst nach ZH-24 und Freigabe des Game Directors.

## 1. Ziel und Abgrenzung
Die acht Lehrkräfte von Zahlenheim (Z08, N43, N44, K-R) werden als ansprechbare Charaktere in die vorhandene Architektur eingebunden, unter Wiederverwendung von `WorldSpecV2`, `GameCore`, `GameScene` und HUD.

Nicht Gegenstand: Missionen und Spezialmissionen (K-C), Zuordnung von Generatorfamilien (K-J), Abenteuerbuch und Entdeckerkarte (K-A, K-B), Spielstand (K-E), Fußgänger (Z23 ff.), Audio (K-K), finale Grafik (Z50, K-K), weitere Welten (K-I). Mathematische Inhalte werden nicht berührt; es erfolgt keine fachliche Freigabe.

## 2. Befunde zum Ausgangsstand (belegt am Code, `main` @ `d8f50fe`)
| Nr. | Befund |
|---|---|
| B1 | Die acht Lehrkraftstandorte stehen als `places[kind='lehrkraft']` mit `ref` (z. B. `herr-ziffer`) in der Spec (`src/world/maps/zahlenheim/orte.ts`); sie sind kollisionsfrei und erreichbar (Tests ZH-16/R05). `spec.providers` ist in Zahlenheim leer. GameCore, Minimap, GameScene und die Erreichbarkeitsanalyse lesen ausschließlich `map.data.providers` (`deriveV1View`). Zahlenheim hatte daher keine ansprechbare Lehrkraft. |
| B2 | Die Marker der Orte stecken in der Schicht `marker` des Darstellungsmodells und werden in die Chunk-Texturen gebacken (`src/world/spec/render.ts`, `buildingPaint.ts`): ab Spielstart sichtbar, nicht ausblendbar, auch im Plan-Export. Für Lehrkräfte widerspricht das N16, N36 und N78. |
| B3 | Die Minimap zeichnet alle Anbieter (`src/ui/minimap.ts`); ohne Filter würden alle acht Standorte offenliegen. `GameScene` erzeugt für jeden Anbieter eine statische Standardgrafik (Tiefe 4; Fahrzeug 5, Spielfigur 10). |
| B4 | Entdeckung: `GameCore.discoveredTeacherIds` (nur laufende Sitzung, T39); das HUD zeigt „Neu entdeckt!“. Dauerhaft über den Spielstandscode (`SPIELSYSTEM.md`). |
| B5 | Die Anbieterprüfung verlangte `greeting` und ein Angebot mit `preview: true`. Das HUD fiel ohne Missionsdefinition auf die Vorschau des Angebots zurück („Hier erscheint später ein Auftrag …“); dieser Pfad war nur für Diedorf-Anbieter getestet. |
| B6 | `missionDefinitions` verweisen per `providerId` auf die Diedorf-Fixture (`lehrkraft-01`, `terminal-01`); für Zahlenheim gibt es keine Missionsdefinition (K-C, K-J nicht implementiert). |
| B7 | Messung (Scratchpad-Kopie, diskrete Näherung, keine Repo-Änderung): Alle acht Standorte sind zu Fuß und für die Interaktion (≤ 48 px, freie Strecke) vom Spielerstart erreichbar; Herr Winkel steht 168 px, Frau Bruchmann 245 px vom Start entfernt; beide liegen 136 px auseinander (keine Reichweitenüberlappung). **Fahrzeugerreichbarkeit** (Flutfüllung über den Fahrzeugkanal ab den 14 Spawns, Kreisradius 11 bzw. 24,6 px, 8-px-Raster): Herr Komma, Frau Maß (jeweils 24 px neben der Gewerbestraße), Frau Kubik und Frau Zufall stehen auf fahrzeugerreichbarer Fläche; Herr Ziffer, Frau Bruchmann, Herr Winkel und Herr Unbekannt (autofreie Bereiche) liegen mehr als 80 px davon entfernt. Lehrkräfte haben bisher keinen Collider; ein gesteuertes Fahrzeug fährt durch die Figur (K-H offen, siehe G6). |

## 3. Zielarchitektur
**Prinzipien:** (1) Der Standort steht **nur** in `places[kind='lehrkraft']` (Verweis `ref`); keine zweite Koordinatenquelle. (2) Charakterdaten sind **weltunabhängig** (N39); Standorte sind weltabhängig. (3) Die v1-Sicht (`MapData.providers`) bleibt der Vertrag für GameCore, HUD, Minimap und Analyse. (4) Sichtbarkeit ist ein reiner Lesezustand aus `discoveredTeacherIds`. (5) Lehrkraftfiguren sind dynamische Szenenobjekte und kein Teil des Chunk-Modells (F3). (6) Das Spezialgebiet ist **nicht** Teil des Katalogs (Quelle: `GDD.md` 14.2 und `CURRICULUM.md`; K-J nicht implementiert).

**Schnittstellen:**
- `src/characters/` (neu, ohne Phaser und DOM): `TeacherCharacter { id; displayName; greeting; quirk; hint?; look }`, `TEACHERS` (acht Einträge), `getTeacher`, `validateCharacterCatalog`. `id` = `PlaceSpec.ref` = `Provider.id`.
- `compileWorldSpec(raw, { characters })`, `analyzeWorldSpec`, `validateWorldSpec`, `loadWorld(raw, options)`: optionaler Charakterkatalog. `deriveTeacherProviders(spec, characters)` (`src/world/spec/teachers.ts`) erzeugt je Lehrkraftort einen `Provider` an derselben Position: `kind: 'teacher'`, `displayName` und `greeting` aus dem Katalog, `concealed: true`, **kein Angebot** (G9). Ohne Katalog entstehen keine Anbieter (bisheriges Verhalten).
- `Provider.offer` ist optional (nur Diedorf-Fixture trägt noch eine Vorschau); `Provider.concealed?: boolean` (fehlt = immer sichtbar). Die Diedorf-Fixture bleibt byteidentisch.
- `maps/index.ts`: Zahlenheim lädt mit `TEACHERS`.
- ZH-21: `GameCore.isRevealed(provider) = !provider.concealed || discoveredTeacherIds.has(provider.id)`.
- ZH-22: `src/scenes/teacherFigure.ts`, Idle-Animation aus `GameScene.simSteps` (deterministisch; steht bei Pause und Overlay still).

**Verworfene Alternativen:** Koordinaten zusätzlich in `providers` (redundant); Positionen im Katalog (bricht N39, dupliziert `places`); Text in `PlaceSpec` (vermischt Inhalt und Ort); Entfernen von `PROVIDER_ACTION_LABEL` o. Ä. (unnötiger Umbau).

**Sichtbarkeit (N16, N36, N78; G3, G4, G5):**
| Fläche | unentdeckt | entdeckt |
|---|---|---|
| Figur in der Welt | sichtbar, individuelles Aussehen (Z09: auffindbar; G4) | sichtbar |
| Namensschild über der Figur | keines | keines (N27: minimales HUD) |
| gebackener Marker im Chunk-Modell | entfällt für alle Lehrkräfte (ZH-22) | – |
| Minimap | nicht gezeichnet | Raute |
| Dialog | Name erst im Gespräch, mit „Neu entdeckt!“ | Name |
| Plan-Export (Entwicklungshilfe) | darf Orte zeigen (kein Spielinhalt) | – |
| Testschnittstelle (nur E2E-Build) | listet alle Anbieter und `discoveredTeacherIds` | – |
„Begegnung“ (N03) = Gespräch (T39, G5). Der rätselhafte Hinweis (N36) gehört zum Abenteuerbuch und ist noch nicht befüllt (`hint` leer).

## 4. Aufgabenplan
| ID | Inhalt | Modell (G11) |
|---|---|---|
| ZH-19 | Integrationskonzept (dieses Dokument) | Sonnet 5.5 |
| ZH-20 | Charakterkatalog, Provider-Ableitung, Validierung | Sonnet 5.5 |
| ZH-21 | Laufzeit: Sichtbarkeit und Interaktion (GameCore, Minimap, Testschnittstelle) | Sonnet 5.5 |
| ZH-22 | Darstellung: Figuren in der Szene, Entkopplung vom Chunk-Modell | DeepSeek V4.1 Flash |
| ZH-23 | Integration: H-1 Fahrzeugkollision, E2E, Dokumentation | Sonnet 5.5 |
| ZH-24 | Unabhängiges Review (Codex) | GPT-6.2 Sol / Codex |

### ZH-20 – Katalog, Ableitung, Validierung (umgesetzt)
Dateien: neu `src/characters/{types,teachers,validate,index}.ts`, `src/world/spec/teachers.ts`; geändert `src/world/types.ts`, `src/world/worldMap.ts`, `src/world/spec/compile.ts`, `src/world/spec/derive.ts`, `src/world/loadWorld.ts`, `src/world/maps/index.ts`, `src/ui/hud.ts` (Angebotsblock entfällt ohne Angebot, G9), `playwright.config.ts` (neue Spec in den Projektlisten); Tests siehe Abschnitt 9.
Abnahmekriterien:
- AK-20-1: Acht Anbieter, `id` gleich `ref`, Koordinaten identisch zu `places`; die Spec enthält keine eigenen Anbieter; der Katalog enthält weder Koordinaten noch Spezialgebiete (Schlüsseltest).
- AK-20-2: Fehlender, unbekannter oder doppelter `ref`, ungültiger Katalog, ID-Kollision mit einem manuellen Anbieter und Standort im Kollisionsobjekt ergeben kontrollierte Fehlermeldungen; nichts wirft.
- AK-20-3: Keine Anbieter ohne Katalog; Diedorf-SHA-256-Regression und alle bisherigen Tests bleiben grün.
- AK-20-4: `analyzePedestrianReach` meldet keine unerreichbare Lehrkraft; Gespräch über `GameCore` funktioniert für alle acht (erste Begegnung entdeckt, zweite nicht).
- AK-20-5 (G9): Anbieter tragen kein Angebot; der Dialog zeigt weder Angebotsblock noch „Annehmen“ noch ein Wort wie „Vorschau“ oder „Auftrag“ (E2E).

### ZH-21 – Laufzeit: Sichtbarkeit und Interaktion
Geändert: `src/game/core.ts` (`isRevealed`, additiv), `src/ui/minimap.ts` (Filter), `src/testing/e2eApi.ts` (`revealedProviderIds`). HUD ohne weitere Änderung.
- AK-21-1: Das Interaktionsziel hängt nicht von der Sichtbarkeit ab (TIE-Regel unverändert).
- AK-21-2: Minimap-Pixel am Standort leer vor, belegt nach der Entdeckung (Muster `providers.spec.ts`); die Diedorf-Fixture (ohne `concealed`) bleibt unverändert sichtbar.
- AK-21-3: Unit-Tests für `isRevealed` und die erste Begegnung.

### ZH-22 – Darstellung und Entkopplung vom Chunk-Modell
Neu: `src/scenes/teacherFigure.ts`; geändert: `src/scenes/GameScene.ts`, `src/world/spec/render.ts` (Lehrkraftorte aus dem gebackenen Marker-Layer nehmen), `src/world/analysis/planSvg.ts` (Option, Orte aus `spec.places`), `tests/unit/world/zahlenheim-bebauung.test.ts` (Zahl der Markerelemente: 63 → 39, also 13 verbleibende Orte × 3).
- AK-22-1: Vorläufige Vektorfigur je Lehrkraft (G8) aus `look`; keine Assets; Z50 bleibt Ziel. Form (Accessoire) unterscheidet die Figuren; Farbe nie einziges Merkmal.
- AK-22-2: Kein Marker an Lehrkraftkoordinaten im Darstellungsmodell; Chunk-Statistik und Cache-Budget unverändert (F3).
- AK-22-3: Idle-Animation aus `simSteps`; steht bei Pause und Overlay still; keine Wanduhr.
- AK-22-4: Figur über der Chunk-Ebene, unter Fahrzeug und Spielfigur (Tiefe 4).

### ZH-23 – Integration, H-1, E2E, Dokumentation
- **H-1 (G6):** Fahrzeuge werden vor Lehrkräften abgebremst bzw. gestoppt: kleiner Collider **nur im Fahrzeugkanal**, abgeleitet aus den Lehrkraftorten (keine zusätzlichen Koordinaten), Fußgängerkanal und Interaktion unverändert. Keine Verletzung, keine Bestrafung, kein Wegschleudern. Der Mechanismus wird als allgemeine „weiche Sperre“ je Figurenposition mit wählbarem Kanal gebaut, damit er später für Fußgänger wiederverwendet werden kann (Z18, Z20). Die vorhandene Kollisionsantwort lässt bei frontalem Kontakt über 20 px/s einen sanften Rückprall mit −25 % der Geschwindigkeit zu; ob das für Lehrkräfte „kein Wegschleudern“ erfüllt, ist in ZH-23 zu messen und ggf. durch eine eigene weiche Antwort zu ersetzen (Wert in ZH-23 festlegen und dokumentieren).
- AK-23-1: Fahrzeug stoppt vor jeder der acht Lehrkräfte (Replay in der Fahrphysik, vier betroffene Standorte zwingend: Komma, Maß, Kubik, Zufall); Rückprallgeschwindigkeit unter dem dokumentierten Grenzwert.
- AK-23-2: Erreichbarkeit der Straßen, 14 Fahrzeug-Ausfahrten, Wendeflächen, Rammtests und Fußgängererreichbarkeit unverändert grün; Fußgängerkanal weiterhin 441 Collider, Fahrzeugkanal 460 + 8.
- AK-23-3: E2E (Chromium Desktop, iPad-Emulation, Canvas-Fallback; WebKit nur in der CI): alle acht Lehrkräfte; Minimap vor und nach der Entdeckung; Produktionsbuild lädt ohne Fehler; `verify-prod-build` grün.
- AK-23-4: Dokumentation, Ist-Stand und Zielkonzept getrennt (README, TASKS, DECISIONS, ARCHITECTURE, TESTING, CHANGELOG).

### ZH-24 – Unabhängiges Review (Codex)
Review der Pakete ZH-20 bis ZH-23 am aktuellen PR-Head. Betriebsempfehlung (CI-Befund F3): ausschließlich den aktuellen Head erneut prüfen lassen; ein altes grünes Ergebnis gilt nie für einen anderen SHA.

## 5. Einordnung offener Punkte
- **K-H:** Für das gesteuerte Fahrzeug gegenüber Lehrkräften durch G6 (H-1) für Zahlenheim entschieden; Fußgänger folgen später. Kein Beschluss über andere Fahrzeugmechaniken.
- **K-K:** Pixelmaße, Palette, Fehlersounds und „Umgebung still“ bleiben offen. Die vorläufige Vektorgrafik (G8) trifft keine Entscheidung darüber; es gibt keine Assets und kein Audio (`noAudio` bleibt).
- **F3 (Paket 1):** Der Chunk-Renderer bleibt eine Erprobung; Figuren sind keine Chunk-Elemente.
- **K-I:** Entdeckung je Welt oder weltübergreifend bleibt offen; die Kennung der Lehrkraft ist weltunabhängig, die Sitzung hält nur `discoveredTeacherIds`.
- **Angrenzender Befund (nicht Teil von ZH-20 bis ZH-24):** Die Marker der besonderen Orte und Entdeckungsorte sind ebenfalls gebacken und ab Start sichtbar (N16). Eigener Auftrag mit Abenteuerbuch und Entdeckerkarte (G7).

## 6. Entscheidungen des Game Directors (11.12.2026)
| Nr. | Entscheidung |
|---|---|
| G1 | Positionsquelle `places`, Katalog in `src/characters`, Ableitung im Compiler, optionales `Provider.concealed`. |
| G2 | Platzhaltertexte (Begrüßungen, Kennzeichen) als Entwurf, ausdrücklich nicht freigegeben; Hinweise nach N36 folgen mit dem Abenteuerbuch. |
| G3 | Sichtbarkeit: Figur sichtbar, Minimap erst nach der Entdeckung, keine Marker. |
| G4 | Aussehen vor der Entdeckung individuell sichtbar; die neutrale Silhouette bleibt dem Buch vorbehalten (N78). |
| G5 | „Begegnung“ (N03) = Gespräch (T39). |
| G6 | **H-1:** Fahrzeuge werden vor Lehrkräften abgebremst bzw. gestoppt. Keine Verletzungen, Bestrafungen oder Wegschleudern. Später für Fußgänger wiederverwendbar. |
| G7 | Marker der besonderen Orte und Entdeckungsorte (N16): eigener späterer Auftrag, nicht in ZH-20 bis ZH-24. |
| G8 | Vorläufige Vektorgrafik erlaubt (ohne Pixelmaße, Palette, Assetregister); Z50 bleibt verbindliches Ziel. |
| G9 | **Reine Charakterdialoge ohne sichtbare provisorische Missionsangebote.** Zahlenheim-Lehrkräfte haben kein Angebot und keinen Angebotsblock; keine Diedorf-Missionen werden übertragen, bis K-C und K-J umgesetzt sind. |
| G10 | Aufteilung ZH-20 bis ZH-24, ein PR nach ZH-24; Zwischenstände nicht deploybar. |
| G11 | Modelle: Sonnet für ZH-20, ZH-21 und ZH-23; DeepSeek für ZH-22; Codex für ZH-24. |

## 7. Risiken und Gegenmaßnahmen
- Zwischenstand nach ZH-20 legt alle Standorte in der Minimap offen → nicht deploybar (G10); Gegenmaßnahme ZH-21.
- Der Test der gebackenen Markerzahl (`zahlenheim-bebauung.test.ts`) bricht mit ZH-22 absichtlich und wird dort angepasst.
- E2E-Hilfe `openGame` lädt standardmäßig Diedorf; Zahlenheim-Tests müssen `openGame(page, '', null)` verwenden.
- H-1 verändert die Fahrzeugkollisionsgeometrie (460 → 468 Collider): alle Rammtests, Wendeflächen- und Erreichbarkeitsnachweise laufen erneut (AK-23-2).
- Lehrkräfte an der Gewerbestraße (24 px Abstand zum Fahrbahnrand) dürfen durch den Collider die Fahrbahn nicht verengen (Collider klein, am Standortpunkt zentriert, ≥ 16 px vom Fahrbahnrand).

## 8. Prozess (AGENTS.md)
Kleine, nachvollziehbare Änderungen im Branch; Tests wahrheitsgemäß berichten; unabhängiges Review (ZH-24); Mathematik nicht berührt, daher keine fachliche Freigabe ausgesprochen; Dokumentation, Aufgabenstatus, Entscheidungen und Changelog mit den Änderungen aktualisieren; Integration erst nach Definition of Done und Freigabe. Die CI läuft für diesen Branch im Modus `full` (Anwendungscode betroffen).

## 9. Stand ZH-20 (Umsetzung)
Siehe `TESTING.md`, Abschnitt „Lehrkraft-Integration Zahlenheim: ZH-20“, für die tatsächlich ausgeführten Prüfungen und ihre Grenzen, sowie `CHANGELOG.md`. Platzhaltertexte und Kennzeichen sind Entwürfe (G2); nicht ausgeführt: WebKit lokal, physischer iPad-Test.

## 10. Stand ZH-21 (Umsetzung)
Umgesetzt wie in Abschnitt 4 geplant, ohne Abweichung:
- `GameCore.isRevealed(provider)` (`src/game/core.ts`, additiv): `!provider.concealed || discoveredTeacherIds.has(provider.id)`. Reiner Lesezustand; `canInteractWith`, `getInteractionTarget` und `getContextActions` lesen ihn nicht (AK-21-1). Die Entdeckung bleibt wie bisher das erste Gespräch (`beginInteraction`, T39, G5); sie wird nicht gespeichert und beginnt mit jedem neuen Spielkern von vorn.
- `src/ui/minimap.ts`: Anbieter, die nicht aufgedeckt sind, werden nicht gezeichnet. Die Diedorf-Fixture trägt kein `concealed` und bleibt unverändert von Beginn an sichtbar.
- `src/testing/e2eApi.ts` (nur E2E-Build): neues Feld `revealedProviderIds` im Snapshot; `providers` listet weiterhin alle Anbieter.
- HUD, Dialoge (reine Charakterdialoge, G9), Szene, Chunk-Renderer und Kollision sind unverändert. Die Figuren in der Welt bleiben wie nach ZH-20 gezeichnet (G4); ihre Neugestaltung und das Entfernen der gebackenen Marker sind ZH-22.
- Festlegung: `concealed` wirkt allgemein, aufgedeckt wird aber nur über `discoveredTeacherIds`, also nur für Lehrkräfte. Ein verborgenes Terminal würde nie aufgedeckt; das ist für die aktuellen Karten ohne Bedeutung (keine verborgenen Terminals) und wird im Test festgehalten, nicht als Funktion angeboten.
- Tests und Grenzen: `TESTING.md`, Abschnitt „Lehrkraft-Integration Zahlenheim: ZH-21“. Nicht ausgeführt: WebKit lokal, physischer iPad-Test, unabhängiges Review.

## 11. Stand ZH-22 (Umsetzung)
Umgesetzt wie in Abschnitt 4 geplant; Abweichungen und Festlegungen:
- **Neu:** `src/characters/figure.ts` (Formenbeschreibung der Figur aus `TeacherLook`, `idlePose`, `idleRhythm`; ohne Phaser und DOM), `src/characters/figureSvg.ts` (SVG-Ausgabe für die Abnahme-Übersicht), `src/scenes/teacherFigure.ts` (Zeichnung in Phaser). Die Figur ist eine Vorderansicht (Standort = Mitte, Füße bei y = +14); das Kennzeichen (`accessory`) hat je Lehrkraft eine eigene Silhouette (AK-22-1); die Farbe ist zusätzlich und nie das einzige Merkmal (Test: bei gleicher Farbe sind alle acht Figuren formverschieden).
- **Idle-Animation (AK-22-3):** Atmung des Oberkörpers (≤ 1,2 px), Pendeln des Kennzeichens (≤ 1,6 px), Lidschlag in den letzten beiden Posen; ein Posenwechsel alle 4 Simulationsschritte, Zykluslänge 30 bis 48 Posen je Kennung (FNV-Prüfsumme der Kennung, daher unabhängig von Katalogreihenfolge). Alles ist Funktion der Schrittzahl; keine Wanduhr, kein Zufall, keine Tweens (Quelltextprüfung). Die Szene ruft `update(simSteps)` auf; ohne neue Schritte wird nichts neu gezeichnet.
- **Marker (AK-22-2):** `deriveRenderModel` nimmt Orte der Art `lehrkraft` nicht mehr auf (Markerelemente 63 → 39); Cache- und Chunk-Logik sowie Budgets sind unverändert. `planSvg` zeichnet die Lehrkraftorte aus `spec.places` weiter ein (Option `teacherPlaces`, Standard an), sodass der Entwicklerplan unverändert bleibt.
- **Tiefe (AK-22-4):** 4, wie die übrigen Anbietergrafiken. Die Figur der Diedorf-Fixture bleibt `createProviderGraphic`; die Auswahl folgt dem Katalog (`getTeacher(provider.id)`), nicht einer Kartenkennung.
- **Testschnittstelle:** Snapshot-Feld `figures` (Kennung, Pose, Tiefe, Position; nur E2E-Build).
- **Modell:** G11 sieht DeepSeek für ZH-22 vor; die Umsetzung erfolgte auf ausdrücklichen Auftrag des Game Directors in dieser Sitzung durch Claude Sonnet 5.5.
- **Gestaltung:** Die Figuren sind eine Platzhalterlösung (G8). Die gestalterische Abnahme steht aus (Übersicht: `docs/zahlenheim/zh22-lehrkraefte-uebersicht.png`, `.svg`; Ausschnitt im Spiel: `docs/zahlenheim/zh22-ingame-marktplatz.png`). Die Übersicht zeigt auch die nicht freigegebenen Entwurfstexte (G2). Pixelmaße, Palette und Animationsraster bleiben offen (K-K).
- **Nicht ausgeführt:** WebKit lokal, physischer iPad-Test (Figurgröße auf dem Gerät), unabhängiges Review. Tests: `TESTING.md`, Abschnitt „Lehrkraft-Integration Zahlenheim: ZH-22“.

## 12. Stand ZH-23 (Umsetzung H-1)
Umgesetzt wie in Abschnitt 4 geplant; Festlegungen siehe `DECISIONS.md` ZD-22 bis ZD-25:
- **Mechanismus:** `src/world/softBarrier.ts` (`FigureBarrier` mit Kanalliste, `figureBarrierRects`, `FIGURE_BARRIER_HALF = 8`); Ableitung aus den Anbieterpositionen in `src/world/spec/teachers.ts` (`deriveTeacherBarriers`), Aufbau der Mengen im Compiler. Keine zusätzlichen Koordinaten.
- **Kollisionsmengen:** `vehicleHard` 460 (unverändert), `vehicleSoft` 8, `vehicleColliders` 468 (Gesamtsatz für Analysen), `playerColliders` 441 (unverändert). Ohne Katalog: wie zuvor (460, keine Sperren). Diedorf (v1-Fixture) ist davon nicht berührt und hat **33 Collider** (beide Kanäle verweisen auf dieselbe Liste, keine Sperren; Test `collision-channels.test.ts`); die Zahlen 441/460/468 gehören ausschließlich zur Karte Zahlenheim.
- **Physik:** `stepVehicle(…, soft?)`: harte Auflösung zuerst und unverändert, danach `resolveSoftBarriers`: Herausschieben ohne Durchdringung, bei Fahrt gegen die Sperre Geschwindigkeit 0, sonst unverändert; kein Rückprall (Grenzwert 0 px/s), keine Drehung. Seit der Nachbesserung ZH-R13 wird die Endpose bei Sperrenberührung gegen harte Collider und Sperren geprüft und notfalls auf eine gültige Pose zurückgeführt (`settleAfterSoft`). `GameCore` und die Replays (`runVehicleReplay`, `followPath`) nutzen dieselbe Aufteilung (`vehicleHardColliders`, `vehicleSoftColliders` in `worldMap.ts`).
- **Unverändert:** vorläufige Charaktergrafiken, Interaktion (Reichweite, Aktion „Sprechen“), Minimap-Regeln, Kartengeometrie, Rendering.
- **Nicht umgesetzt:** Verdrahtung des Fußgängerkanals (nur vorbereitet), automatischer Verkehr, sanftes Ausrollen vor der Figur (ZD-25).
- Tests und Grenzen: `TESTING.md`, Abschnitt „Lehrkraft-Integration Zahlenheim: ZH-23“. ZH-24 (Codex) prüft die Pakete ZH-20 bis ZH-23 am aktuellen Head des Pull Requests.

### Nachbesserung nach ZH-24 (12.12.2026, Codex: CHANGES REQUESTED zu PR #36, HEAD `8c902ba`)
Ausschließlich die Befunde ZH-R13 bis ZH-R17; Festlegungen `DECISIONS.md` ZD-26 bis ZD-29, Nachweise `TESTING.md`, Abschnitt „ZH-24-Nachbesserung“.
- **ZH-R13 (P1):** Endposenprüfung nach der weichen Auflösung (Engstelle Frau Kubik); harte Physik bei reinem Hartkontakt bitgleich.
- **ZH-R14 (P2):** Abnahmetests (Straßen, 14 Ausfahrten, neun Wendeflächen, Rammtests, Fußgängererreichbarkeit) laufen auf der Registerkarte mit acht aktiven Sperren; zusätzliche Wände und Negativkontrollen in den wirksamen Mengen (`vehicleHard`).
- **ZH-R15 (P2, durch EXT-01 behoben):** Am Stand `9252bb6` blieben mit realen Spielinputs 16 von 203 Sperrenkontakten blockiert (13 in Engstellen, 3 bei Anfahrt auf eine Sperrenecke; kein Rückwärtsgang im Spiel, Aussteigen funktionierte); 187 kamen mit Lenken frei. Der Game Director hat am 12.12.2026 den Rückwärtsgang mit drei Aktionstasten beschlossen (`DECISIONS.md` ZD-30): P beschleunigt, L bremst und fährt nach dem Stillstand weiter gehalten rückwärts, E steigt aus (nur bei Stillstand und freiem Ausstieg). Mit realen Spielinputs sind danach alle 203 Kontakte der unveränderten Messreihe (223 Anfahrten) lösbar, ohne Durchdringung und ohne Rückprall. Ältere Fassung dieses Absatzes: der Zwischenstand blieb nicht deploybar.
- **ZH-R16 (P3):** Katalogvalidierung meldet Listenlücken mit Index.
- **ZH-R17 (P3):** Aussagen zu Rückwärtsfahrt, „AK-23-2 unverändert grün“, Implementierungsstatus und Testzahlen berichtigt.
