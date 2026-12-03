# Entscheidungsregister
Stand 02.12.2026. Konsolidierte Entscheidungen aus der Konzeptphase, keine wörtliche Rekonstruktion sämtlicher Kreativimpulse.

| ID | Entscheidung | Status |
|---|---|---|
| D01 | Gewaltfreie GTA-inspirierte Sandbox, Mathematik zentral, keine Storypflicht | bestätigt |
| D02 | Vier frei zugängliche Städte, komprimierte Realität, 5–9 | bestätigt |
| D03 | Fester Avatar, stationäre Lehrer, bewegte NPCs, Terminals | bestätigt |
| D04 | Fahrzeuge frei, harmlose Kollisionen, keine Besitz-/Geldmechanik | bestätigt |
| D05 | Drei Missionstypen, wiederholbar, höchstens eine aktiv, kein Zeitdruck | bestätigt |
| D06 | Drei Schwierigkeitsstufen, einfache adaptive Anpassung | bestätigt |
| D07 | Vollständiges offizielles Grundwissen I und II/III, Profilfilter | bestätigt |
| D08 | Regelbasierte Validierung, gestufte Hilfen, Skip nach Lösung, gekürzte Endbrüche | bestätigt |
| D09 | XP, sechs Ränge, Buch, keine Ranglisten/Überwachung | bestätigt |
| D10 | Lokale Speicherung und portabler Code, keine Konten | bestätigt |
| D11 | Tablet-first, Tastatur, minimalistische UI, nur Hochdeutsch | bestätigt |
| D12 | Hybridgrafik, natürliche Farben, statisches Panorama, funktionale Animationen | bestätigt |
| D13 | Keine Musik, Umgebung und positive Effekte separat schaltbar | bestätigt |
| D14 | Grand Math Auto als Arbeitstitel, Rechteprüfung vor Veröffentlichung | bestätigt / Prüfung offen |
| D15 | Phaser/TS/Vite und ergänzender Stack, modular, statisch | bestätigt |
| D16 | Schrittweise Roadmap, KI-Rollen, Reviews und Fachfreigabe | bestätigt |
| D17 | 14 Markdown-Dokumente, GitHub als Projektgedächtnis | bestätigt |
| D18 | Eigenverantwortliche Wiederholung, keine Lernplanung | bestätigt |

## Technische Entscheidungen Phase 1 (03.12.2026, Lead Developer; vom Game Director zu bestätigen)
| ID | Entscheidung | Begründung / Alternativen | Dateien |
|---|---|---|---|
| T01 | Phaser **3.90.0** statt 4.x (aktuell `latest` 4.2.1) | Ausgereifte, weit getestete Version; Phaser 4 ist neu. Spiellogik ist Phaser-unabhängig, Wechsel später möglich. | package.json |
| T02 | Vite 8.4.1, TypeScript 7.0.2, Vitest 5.1.2, Playwright 1.65.2, exakt gepinnt + `package-lock.json`; Node ≥ 22.12 | Zum Setup-Zeitpunkt jeweils `latest`; Kompatibilität durch Build/Tests geprüft. KaTeX noch nicht installiert (keine Mathematik in Phase 1). | package.json, .nvmrc |
| T03 | Spiellogik (`src/game`, `entities`, `world`, `input`) ohne Phaser; Phaser nur für Rendering/Kamera, DOM für HUD | Trennung gemäß ARCHITECTURE.md, gute Testbarkeit | src/ |
| T04 | Einheitliche Eingabe: Achse + zwei Aktionen. Zu Fuß = Bewegungsrichtung; im Fahrzeug Hoch = Gas, Runter = Bremse/Rückwärts, Seitlich = Lenken | Eine Abstraktion für Touch und Tastatur (Auftrag D/E) | src/input |
| T05 | E = Einsteigen/Aussteigen, F = Handbremse (nur im Fahrzeug); Aussteigen nur bei Tempo ≤ 60 und freier Austrittsfläche | Zwei kontextabhängige Tasten; F ist eine prototypische Belegung, nicht Teil des GDD | src/game/core.ts |
| T06 | Fester Simulationsschritt 1/60 s, Zoom je Bildschirmhöhe auf Viertelstufen (ca. 360 Welt-px Höhe sichtbar) | Bildratenunabhängig; konstante Sichtweite auf unterschiedlichen Geräten; vom Spieler nicht veränderbar | GameScene.ts, game/camera.ts |
| T07 | Vite `base: './'` (relativ) | Funktioniert unter jedem GitHub-Pages-Projektpfad ohne feste Pfadangabe | vite.config.ts |
| T08 | Pages-Workflow nur manuell (`workflow_dispatch`) | „Deployment nur geprüfter Versionen“; keine Veröffentlichung des Prototyps ohne Freigabe | .github/workflows/pages.yml |
| T09 | Kein ESLint/Prettier in Phase 1 | Keine zusätzlichen Abhängigkeiten ohne Freigabe; `tsc --strict` + Tests | – |
| T10 | Joystick nur auf Touchgeräten sichtbar (`pointer: coarse` oder `maxTouchPoints > 0`; `?touch=1/0` überschreibt) | Desktop bleibt aufgeräumt | src/input/touch.ts |
| T11 | ~~Testschnittstelle `window.__gma` nur im Dev-Modus oder mit `?e2e`~~ — **ersetzt durch T15** (Review GMA-P1-06) | war im regulären Build aktivierbar | src/main.ts |

## Phase 1.1 – Vorgaben für die Nachbesserung (Auftrag vom 03.12.2026)
Rahmenentscheidungen laut Auftrag, hier als verbindliche Vorgaben dokumentiert (vom Game Director gesetzt). Eine endgültige Freigabe der Entwicklungsphase 1 erfolgt separat durch den Game Director.

| ID | Vorgabe |
|---|---|
| V01 | Phaser 3.90.0 bleibt bestehen; kein Wechsel der Engine. |
| V02 | Modulare, datengetriebene Architektur bleibt; keine grundlegenden Refactorings. |
| V03 | Festgelegte Bibliotheksversionen bleiben, solange keine zwingenden technischen Gründe dagegen sprechen (in dieser Phase: keine Änderung). |
| V04 | Fester Simulationsschritt 1/60 s bleibt. |
| V05 | Gemeinsame `InputState`-Abstraktion bleibt. |
| V06 | Handbremse bleibt auf `F`. |
| V07 | Relativer Vite-Basispfad (`base: './'`) bleibt. |
| V08 | Manuelles Deployment bleibt, wird technisch abgesichert (T16). |
| V09 | Fehlende gegenseitige Fahrzeugkollisionen bleiben für Phase 1 akzeptabel. |
| V10 | Die Canvas-Auflösung wird erst nach dem tatsächlichen iPad-Test endgültig bewertet. |

## Phase 1.1 – Technische Entscheidungen (Lead Developer; vom Game Director zu bestätigen)
| ID | Entscheidung | Begründung / Alternativen | Befund | Dateien |
|---|---|---|---|---|
| T12 | **Ein einziger Reset-Pfad:** `InputState.reset()` verwirft gemeinsamen Zustand, vorgemerkte Flanken **und** den Zustand aller angemeldeten Quellen (`registerSource`: Tastatur, Joystick, Aktionstasten). Pause/Menü ruft `setLocked(true)`: Eingaben werden ignoriert, jeder Wechsel setzt zurück. Auch bei `visibilitychange` (verborgen **und** sichtbar) und `blur`. Eine nach dem Reset weiter gehaltene Taste wirkt erst nach erneutem Drücken (Auto-Repeat wird ignoriert). | Alternative „Quelle merkt sich Tasten über keyup nach“ scheitert genau am verlorenen keyup. Alternative globaler Eventbus: überdimensioniert. | GMA-P1-01 | src/input/*, src/ui/hud.ts, src/scenes/GameScene.ts |
| T13 | **Eine Fahrzeuggeometrie:** `vehicleOverlapsAny` (aus den Kollisionskreisen der Physik) wird für Spawnprüfung und Laufzeit verwendet. Kartenvalidierung ohne Bibliothek: erst Struktur (`validateMapShape`, alle Fehler gesammelt, deutsche Meldungen), dann Geometrie. | Eigene Schemabibliothek (zod/ajv) wäre eine neue Abhängigkeit (AGENTS.md Grenzen). | GMA-P1-02 | src/world/worldMap.ts, src/entities/vehicle.ts |
| T14 | **Fahrzeugzugang:** Vier Zugangspunkte pro Fahrzeug (links, rechts, hinten, vorn), identisch für Einsteigen und Aussteigen. Ein Punkt ist nutzbar, wenn er in der Karte liegt, für die Spielfigur frei ist **und** vom Fahrzeugmittelpunkt auf gerader Strecke erreichbar ist (`segmentClear`, Abtastung ≤ r/2). Einsteigen zusätzlich: Weg Spielfigur → Punkt frei, Punkt ≤ 36 px entfernt, Mittelpunktabstand ≤ 44. Aussteigen: erster nutzbarer Punkt in Vorzugsreihenfolge (Ausweichseite automatisch). | Einfache Geometrie statt Wegfindung (Auftrag). Der Test mit dünner Wand zeigte: Erreichbarkeit des Punktes vom Fahrzeug aus ist nötig, nicht nur der Weg des Spielers. | GMA-P1-03 | src/game/core.ts, src/world/collision.ts, src/config.ts |
| T15 | **Build-Trennung per Vite-Modus:** `__GMA_E2E__` (define) ist nur im Modus `e2e` wahr. Die Testschnittstelle liegt in `src/testing/e2eApi.ts` und wird nur über `if (__GMA_E2E__) import(...)` geladen – im regulären Build entfernt der Bundler Zweig und Modul. Ausgabeordner getrennt (`dist/` vs. `dist-e2e/`). `?e2e` hat keine Wirkung mehr. `scripts/verify-prod-build.mjs` bricht den regulären Build ab, wenn Markierungen (`__gma`, `teleport…`, …) vorkommen. | Einfacher Build-Schalter wie gefordert; kein Laufzeitschalter, der in Produktion aktivierbar wäre. | GMA-P1-06 | vite.config.ts, src/main.ts, src/testing/e2eApi.ts, scripts/verify-prod-build.mjs, package.json |
| T16 | **Deployment-Gate:** `pages.yml` bleibt `workflow_dispatch`; Gate-Job prüft Ref `refs/heads/main` und ruft `scripts/ci-gate.mjs` auf (CI-Push-Lauf für exakt `github.sha`, jüngster Lauf, Pflicht-Jobs `checks`, `e2e`, `e2e-canvas` müssen `success` sein). Build und Deploy checken exakt `github.sha` aus, bauen nur den regulären Build und laden nur `dist/` hoch. Rechte pro Job minimal (`permissions: {}` global). | Nur Workflow-Logik ist technisch erzwungen; die Environment-/Branch-Regeln im Repository kann nur der Game Director setzen (TESTING.md). | GMA-P1-07 | .github/workflows/*, scripts/ci-gate.mjs |
| T17 | **(ersetzt durch T24) Actions nicht auf SHA gepinnt:** Die Commit-SHAs der verwendeten Actions konnten in dieser Umgebung nicht ermittelt werden (Zugriff auf andere Repositories nicht erlaubt); SHAs werden nicht geraten. Aktuell Hauptversions-Tags (`@v4`, `@v3`); TODO-Kommentare markieren die Stellen. | Falsche SHAs würden Workflows brechen oder Supply-Chain-Risiken vortäuschen. Empfehlung: Game Director/Reviewer pinnt per Dependabot oder `gh api` auf geprüfte SHAs. | GMA-P1-07 | .github/workflows/* |
| T18 | **Test-Zeitbasis = Spielzeit:** `FixedStepLoop` (phaserfrei) zählt Simulationsschritte (`simSteps`); E2E-Tests warten auf Spielzeit (`simWait`) statt Echtzeit. Gehaltene Eingaben werden über Fixtures (`keys`, `touch`) auch nach Fehlern freigegeben. | Bei Framezeit-Kappung vergeht weniger Spielzeit als Echtzeit; feste `waitForTimeout` sind dann instabil. | GMA-P1-05 | src/game/loop.ts, tests/e2e/helpers.ts |
| T19 | **Testaufteilung:** `tests/e2e/cross/` + `touch/` browserübergreifend (Chromium, WebKit), `chromium/` nur Chromium (CDP), `prod.spec.ts` gegen den regulären Build. Projekte per `testMatch` zugewiesen, nicht per `test.skip`. Canvas-Fallback = Chromium ohne WebGL (`--disable-webgl`), Renderer wird im Test ausgewiesen. | WebKit darf nur kompatible Tests ausführen; Canvas-Läufe dürfen nicht als WebGL-Läufe gelten. | GMA-P1-04/05 | playwright.config.ts, tests/e2e/** |
| T20 | **Menüfokus:** Beim Öffnen merkt das HUD den Fokus, setzt den Hintergrund `inert`, fokussiert „Weiterspielen“ und fängt Tab/Shift+Tab ab; beim Schließen wird der Fokus zurückgegeben (sonst blur). `role="dialog"`, `aria-modal`, `aria-labelledby/-describedby`. | `inert` (Safari ≥ 15.5) ist einfacher und robuster als manuelle `tabindex`-Verwaltung. | GMA-P1-08 | src/ui/hud.ts, src/ui/styles.css |
| T21 | **Lebenszyklus:** `createApp()` (src/app.ts) gibt eine Instanz mit `destroy()` zurück. `GameScene.teardown()` (idempotent, synchron; auch bei SHUTDOWN/DESTROY) entfernt Szenen-Listener, HUD (`Hud.destroy()` mit gesammelten Abmeldefunktionen) und Eingabequellen. Synchron, weil `Phaser.Game.destroy()` erst im nächsten Frame ausgeführt wird. | Kein Lifecycle-Framework; bestehende Abmeldefunktionen werden gesammelt. **Bekannt:** Phaser 3.90 entfernt seinen eigenen `document`-`visibilitychange`-Listener (VisibilityHandler) nie (Upstream, harmlos; ein kleiner Closure je Instanz). | GMA-P1-09 | src/app.ts, src/scenes/GameScene.ts, src/ui/hud.ts |

## Phase 1.2 – Restbefunde (Lead Developer; vom Game Director zu bestätigen)
| ID | Entscheidung | Begründung / Alternativen | Befund | Dateien |
|---|---|---|---|---|
| T22 | **Flanken pro Quelle:** `InputState` merkt Aktionsflanken je Aktion **und Quelle**. `cancelAction(source, action)` lässt die Aktion los und verwirft nur die Flanke dieser Quelle. `ActionButton` trennt `pointerup` (regulär, Flanke bleibt) von `pointercancel`/`lostpointercapture` (Abbruch, Flanke verworfen). Nach regulärem `pointerup` ist `pointerId` bereits `null`, ein folgendes `lostpointercapture` wird ignoriert. `consumePressed` bleibt unverändert (einmal pro Druck). | Alternative „alle Flanken der Aktion löschen“ würde eine gültige Tastaturflanke mit löschen. Alternative Zeitfenster/Debounce: unnötig komplex. | R01 / GMA-P1-01 | src/input/InputState.ts, src/input/touch.ts |
| T23 | **Gate: jüngster Lauf zuerst.** Kandidaten = Läufe mit exaktem SHA, Branch `main`, Ereignis `push`, **jeder** Status. Reihenfolge nach `run_started_at` (ein Re-Run behält die ID, setzt aber `run_started_at` neu), dann ID. Danach: Status `completed` + `success`, alle Pflicht-Jobs `success` und – falls vorhanden – zum aktuellen `run_attempt` gehörig. Nicht bestimmbar (fehlender Zeitstempel, gleichzeitiger Start, fehlende Jobs, unvollständige Läuferliste) → blockiert. Pflicht-Jobs: Typprüfung/Unit/Build, **Audit**, Chromium, Canvas-Fallback, **WebKit**. | Ein neuerer ausstehender/fehlgeschlagener Lauf darf nie durch einen älteren grünen ersetzt werden. Audit als Pflicht-Job bedeutet: ein Lauf ist eine Momentaufnahme; für Neubewertung CI erneut ausführen. WebKit ist Pflicht, obwohl noch nie auf GitHub grün beobachtet – bis dahin blockiert das Gate bewusst. | R02 / GMA-P1-07 | scripts/ci-gate.mjs, .github/workflows/ci.yml |
| T24 | **Actions auf SHA gepinnt** (ersetzt T17): checkout v4.4.0 `11d5960a…`, setup-node v4.4.0 `49933ea5…`, upload-artifact v4.6.2 `ea165f8d…`, upload-pages-artifact v3.0.1 `56afc609…`, deploy-pages v4.0.5 `d6db9016…`. Hauptversionen unverändert (kein Upgrade); je letzte Patch-Version der bisher genutzten Hauptversion. SHAs per `git ls-remote` der Tags der offiziellen `actions/*`-Repositories ermittelt (alle Tags leichtgewichtig: Tag-SHA = Commit-SHA). Die Commit-Inhalte selbst wurden nicht geprüft. | Neuere Hauptversionen existieren (z. B. checkout v7); ein Upgrade ist eine eigene Entscheidung. | Pins | .github/workflows/*.yml |
| T25 | **E2E-Synchronisation:** Vor `boundingBox()` wird auf `toBeVisible()` gewartet; zusammengehörige Bedingungen (speed > 20 **und** Wegstrecke > 5) werden in einem Poll geprüft; Grenzwerte unverändert. Zeitbudget der CDP-Touch-Tests 90 s (Summe der längsten Wartekette). | Kein Lockern, keine Retries, keine Skips. | R03 / GMA-P1-05 | tests/e2e/chromium/touch-cdp.spec.ts, tests/e2e/touch/tap.spec.ts |

## Phase 1.3 – Letzte gezielte Korrekturen (Lead Developer; vom Game Director zu bestätigen)
| ID | Entscheidung | Begründung / Alternativen | Befund | Dateien |
|---|---|---|---|---|
| T26 | **Berührungssequenz als Quelle:** `ActionButton` vergibt je `pointerdown` einen eigenen Quellschlüssel (`touch#n`); `InputState` bleibt unverändert (Flanke je Quelle, `cancelAction`, einmaliges `consumePressed`, gemeinsamer `reset`). Ein Abbruch trifft nur die Flanke der eigenen Sequenz. | Alternative „vorläufige vs. bestätigte Flanke“ würde die Flanke erst bei `pointerup` freigeben und das Auslösen beim Drücken verzögern bzw. die bestehende Semantik ändern. Der Schlüssel löst das Problem ohne Warteschlange und ohne neues Framework. Ersetzt die Quellenbezeichnung aus T22 für Touch. | R01 | src/input/touch.ts |
| T27 | **Gate: vollständige, eindeutige Jobdaten.** Jobs kommen vom Endpunkt `GET /repos/{owner}/{repo}/actions/runs/{run_id}/attempts/{attempt_number}/jobs` (per_page ≤ 100, `page`; Antwort `total_count` + `jobs`; laut OpenAPI-Beschreibung von GitHub geprüft). `run_attempt` von Lauf und Jobs muss positiv ganzzahlig sein und übereinstimmen; Jobs müssen zu Lauf-ID und SHA gehören; keine doppelten Job-IDs; `jobs.length === total_count`; Pflicht-Jobs genau einmal und `success`. Jede Abweichung blockiert. | Prinzip: bei Unsicherheit keine Veröffentlichung. Bewusst keine allgemeine API-Abstraktion, nur `fetchAttemptJobs` (Pagination) und `evaluateGate`. Die Semantik wurde gegen die offizielle OpenAPI-Beschreibung geprüft, nicht gegen eine Live-Antwort; ein echter Lauf auf GitHub steht aus. | R02 | scripts/ci-gate.mjs |
| T28 | **E2E-Stabilität:** `workers: 1` unter `CI` (lokal Standard). Weder Assertions gelockert, noch Skips, noch mehr Retries, noch pauschal mehr Timeouts. Nur zustandsbasierte Wartebedingung im Test „Escape löst nach Beenden und Neustart …“ ergänzt. | Mit 1 Worker 89/89 (Desktop + iPad) und 39/39 (Canvas) ohne Retry. Einzelner Canvas-Test war mit 1 Worker instabil (ca. 4 von 15 ohne Retry): Ursache Testsynchronisation (Escape vor Abschluss des Neustarts), kein beobachteter Spielfehler; danach 30/30. Dass die Instabilität Folge einer realen Race im Neustart-Pfad ist, wurde nicht bewiesen, aber auch nicht widerlegt (nur in Testharness-Neustarts möglich). | Aufgabe 3 | playwright.config.ts, tests/e2e/cross/app.spec.ts |

## Phase 1.4 – Zwei gezielte Fehlerkorrekturen (Lead Developer; vom Game Director zu bestätigen)
| ID | Entscheidung | Begründung / Alternativen | Befund | Dateien |
|---|---|---|---|---|
| T29 | **Flanken nur für einmalige Aktionen:** `EDGE_ACTIONS = ['action1']` in `InputState`. Für andere Aktionen (action2, Handbremse) wird kein Flankenbestand angelegt; `setAction` merkt nichts vor, `consumePressed` liefert `false`. Gehalten-Zustand, `cancelAction` und `reset` unverändert. | Ursache zentral statt im Touch-Code behoben (jede Quelle/Sequenz profitiert). Alternative „Flanke bei pointerup/Tastenloslassen für action2 löschen“ hätte jede Quelle einzeln angepasst; Alternative „consumePressed(action2) im Loop aufrufen“ nur den Bestand geleert. Keine neue Architektur. | R01 | src/input/InputState.ts |
| T30 | **Gate: Status und Ergebnis gemeinsam.** Pflicht-Job gilt nur mit `status === 'completed'` **und** `conclusion === 'success'`; sonst blockiert. Jobdaten-Typ (JSDoc) um `status` ergänzt, Fixtures realistisch (`status: 'completed'`). | Widersprüchliche Daten (z. B. `in_progress` + `success`) dürfen nie als bestanden gelten. Übrige Prüfungen unverändert. | R02 | scripts/ci-gate.mjs, tests/unit/ci-gate.test.ts |

## Offene Entscheidungen
O01 Quellenkatalog und genaue fachliche Notation; O02 Generatorfamilien und Parameter; O03 XP-/Rang-/Sternwerte und adaptive Schwellen; O04 Codeknack-Mechanik; O05 aktive Mission bei Stadtwechsel/Neustart; O06 Karte, Fahrzeugwerte, konkrete Lehrer-/Missionszuordnung; O07 Assetrechte, Einwilligungen, Namensprüfung; O08 Gerätemessung und Versionen; O09 Speicherformat/Migration; O10 endgültiger Untertitel und Logo. Vorläufige Entwürfe in Fachdateien sind keine Freigabe. Neue Entscheidungen mit Datum, Begründung, Alternativen und betroffenen Dateien ergänzen.
